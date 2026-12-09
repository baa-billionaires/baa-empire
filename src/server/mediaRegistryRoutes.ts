import express, { type Express, type Request, type Response } from 'express';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { execFile } from 'child_process';
import { promisify } from 'util';
import { GoogleGenAI } from '@google/genai';
import {
  extractVerifiedAdmin,
  isGeminiConfigured,
  requireAdminAuth,
  verifyAdminToken,
  verifyPaystackTransactionServer,
  sanitizeAssetOrExternalUrl
} from './adminAuthHelper';
import type {
  AdminMediaRegistryPayload,
  MediaAccessTier,
  MediaApprovalStatus,
  MediaFailureReport,
  MediaModuleOrigin,
  MediaPlaylistRecord,
  MediaProcessingStatus,
  MediaRegistryItem,
  MediaSubtitleCue,
  MediaSubtitleTrack,
  MediaUploadSessionRecord,
  MediaWatchProgressRecord,
  PublicMediaRegistryPayload
} from '../types/mediaRegistry';
import type { ExplainerVideo } from '../types/explainerVideo';

const execFileAsync = promisify(execFile);

const PRIMARY_DATA_DIR = '/data';
const FALLBACK_DATA_DIR = path.resolve(process.cwd(), 'data');
const PUBLIC_ASSETS_DIR = path.resolve(process.cwd(), 'public', 'assets');
const MEDIA_UPLOADS_DIR = path.resolve(PUBLIC_ASSETS_DIR, 'uploads', 'media');
const FFMPEG_BIN = '/usr/bin/ffmpeg';
const FFPROBE_BIN = '/usr/bin/ffprobe';

interface StoredMediaRegistryState {
  items: MediaRegistryItem[];
  playlists: MediaPlaylistRecord[];
  watchlistsByViewer: Record<string, string[]>;
  watchProgressByViewer: Record<string, Record<string, MediaWatchProgressRecord>>;
  unlockedByViewer: Record<string, string[]>;
  uploadSessions: MediaUploadSessionRecord[];
  failureReports: MediaFailureReport[];
  uniqueViewersByMedia: Record<string, string[]>;
  playSessionDedups: Record<string, number>; // `${mediaId}::${viewerId}::${sessionId}` -> timestampMs
  updatedAt: string;
}

function resolveDataDir(): string {
  try {
    if (!fs.existsSync(PRIMARY_DATA_DIR)) {
      fs.mkdirSync(PRIMARY_DATA_DIR, { recursive: true });
    }
    fs.accessSync(PRIMARY_DATA_DIR, fs.constants.W_OK);
    return PRIMARY_DATA_DIR;
  } catch {
    if (!fs.existsSync(FALLBACK_DATA_DIR)) {
      fs.mkdirSync(FALLBACK_DATA_DIR, { recursive: true });
    }
    return FALLBACK_DATA_DIR;
  }
}

function getMediaStateFilePath(): string {
  return path.join(resolveDataDir(), 'media_registry_state.json');
}

function getExplainerStateFilePath(): string {
  return path.join(resolveDataDir(), 'explainer_intelligence_state.json');
}

function ensureMediaDirs(): void {
  if (!fs.existsSync(MEDIA_UPLOADS_DIR)) {
    fs.mkdirSync(MEDIA_UPLOADS_DIR, { recursive: true });
  }
}

function safeId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, '');
}

function isFfmpegInstalled(): boolean {
  return fs.existsSync(FFMPEG_BIN) && fs.existsSync(FFPROBE_BIN);
}

function getExternalSynthesisConfig(): { configured: boolean; note: string } {
  const url = process.env.VIDEO_SYNTHESIS_PROVIDER_URL?.trim();
  const key = process.env.VIDEO_SYNTHESIS_API_KEY?.trim();
  if (url && key) {
    return {
      configured: true,
      note: process.env.VIDEO_SYNTHESIS_PROVIDER_NAME?.trim() || 'External MP4 Synthesis Connected'
    };
  }
  return {
    configured: false,
    note: 'External AI MP4 synthesis provider not_configured (Gemini script/subtitles/TTS WAV & real MP4 uploads active).'
  };
}

function resolveConfinedAssetFile(relativeAssetPath: string): string | null {
  if (!relativeAssetPath) return null;
  let clean = relativeAssetPath.trim();
  if (clean.startsWith('/assets/')) {
    clean = clean.slice('/assets/'.length);
  }
  if (!clean || clean.includes('..') || path.isAbsolute(clean)) return null;
  const resolved = path.resolve(PUBLIC_ASSETS_DIR, clean);
  if (!resolved.startsWith(PUBLIC_ASSETS_DIR + path.sep)) {
    return null;
  }
  return resolved;
}

function formatVttTimestamp(sec: number): string {
  const s = Math.max(0, sec);
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = Math.floor(s % 60);
  const ms = Math.round((s - Math.floor(s)) * 1000);
  return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${String(ms).padStart(3, '0')}`;
}

function cuesToVtt(cues: MediaSubtitleCue[]): string {
  const lines = ['WEBVTT', ''];
  for (const c of cues) {
    lines.push(`${formatVttTimestamp(c.startSec)} --> ${formatVttTimestamp(c.endSec)}`);
    lines.push(c.text);
    lines.push('');
  }
  return lines.join('\n');
}

function hasAdminBearerToken(req: Request): boolean {
  const auth = req.headers.authorization || '';
  if (!auth.startsWith('Bearer ')) return false;
  return Boolean(verifyAdminToken(auth.slice(7).trim()));
}

function detectVideoMagicBytes(filePath: string): { valid: boolean; detectedType?: string; reason?: string } {
  try {
    const fd = fs.openSync(filePath, 'r');
    const buf = Buffer.alloc(64);
    const bytesRead = fs.readSync(fd, buf, 0, 64, 0);
    fs.closeSync(fd);
    if (bytesRead < 12) {
      return { valid: false, reason: 'File too small to be a valid video container.' };
    }
    // MP4 / MOV: 'ftyp' at offset 4
    if (buf.subarray(4, 8).toString('ascii') === 'ftyp') {
      return { valid: true, detectedType: 'video/mp4' };
    }
    // WebM / Matroska: 1A 45 DF A3
    if (buf[0] === 0x1a && buf[1] === 0x45 && buf[2] === 0xdf && buf[3] === 0xa3) {
      return { valid: true, detectedType: 'video/webm' };
    }
    // Ogg: 'OggS'
    if (buf.subarray(0, 4).toString('ascii') === 'OggS') {
      return { valid: true, detectedType: 'video/ogg' };
    }
    return {
      valid: false,
      reason: 'Unrecognized video container signature. Upload a valid MP4, WebM, MOV, or Ogg video file.'
    };
  } catch (err) {
    return {
      valid: false,
      reason: err instanceof Error ? err.message : 'Unable to inspect file header.'
    };
  }
}

async function probeVideoMetadata(filePath: string): Promise<{
  ok: boolean;
  durationSeconds: number;
  width: number;
  height: number;
  hasVideoStream: boolean;
  error?: string;
}> {
  if (!isFfmpegInstalled()) {
    return { ok: true, durationSeconds: 15, width: 1280, height: 720, hasVideoStream: true };
  }
  try {
    const { stdout } = await execFileAsync(FFPROBE_BIN, [
      '-v',
      'error',
      '-show_format',
      '-show_streams',
      '-of',
      'json',
      filePath
    ]);
    const parsed = JSON.parse(stdout || '{}') as {
      format?: { duration?: string };
      streams?: Array<{ codec_type?: string; width?: number; height?: number }>;
    };
    const videoStream = (parsed.streams || []).find((s) => s.codec_type === 'video');
    if (!videoStream) {
      return {
        ok: false,
        durationSeconds: 0,
        width: 0,
        height: 0,
        hasVideoStream: false,
        error: 'No valid video stream detected inside file.'
      };
    }
    const dur = Math.max(1, Math.round(Number(parsed.format?.duration || 0)));
    return {
      ok: true,
      durationSeconds: dur,
      width: Number(videoStream.width || 1280),
      height: Number(videoStream.height || 720),
      hasVideoStream: true
    };
  } catch (err) {
    return {
      ok: false,
      durationSeconds: 0,
      width: 0,
      height: 0,
      hasVideoStream: false,
      error: err instanceof Error ? err.message : 'Video metadata probe failed.'
    };
  }
}

async function generatePosterFrame(videoFilePath: string, outputJpgPath: string): Promise<boolean> {
  if (!isFfmpegInstalled()) return false;
  try {
    await execFileAsync(FFMPEG_BIN, [
      '-y',
      '-ss',
      '00:00:01',
      '-i',
      videoFilePath,
      '-vframes',
      '1',
      '-q:v',
      '4',
      outputJpgPath
    ]);
    return fs.existsSync(outputJpgPath) && fs.statSync(outputJpgPath).size > 0;
  } catch {
    try {
      await execFileAsync(FFMPEG_BIN, [
        '-y',
        '-ss',
        '00:00:00',
        '-i',
        videoFilePath,
        '-vframes',
        '1',
        '-q:v',
        '4',
        outputJpgPath
      ]);
      return fs.existsSync(outputJpgPath) && fs.statSync(outputJpgPath).size > 0;
    } catch {
      return false;
    }
  }
}

function parseYouTubeOrVimeo(rawUrl: string): {
  type: 'youtube_embed' | 'vimeo_embed' | 'external_url';
  embedUrl?: string;
} {
  try {
    const u = new URL(rawUrl);
    const host = u.hostname.toLowerCase();
    if (host.includes('youtube.com') || host === 'youtu.be') {
      let vid = '';
      if (host === 'youtu.be') {
        vid = u.pathname.replace(/^\//, '').split('/')[0];
      } else if (u.pathname.startsWith('/embed/')) {
        vid = u.pathname.split('/embed/')[1]?.split('/')[0] || '';
      } else {
        vid = u.searchParams.get('v') || '';
      }
      if (vid && /^[a-zA-Z0-9_-]{6,20}$/.test(vid)) {
        return {
          type: 'youtube_embed',
          embedUrl: `https://www.youtube-nocookie.com/embed/${vid}?rel=0&modestbranding=1`
        };
      }
    }
    if (host.includes('vimeo.com')) {
      const m = u.pathname.match(/\/(\d+)/);
      if (m?.[1]) {
        return {
          type: 'vimeo_embed',
          embedUrl: `https://player.vimeo.com/video/${m[1]}`
        };
      }
    }
  } catch {
    // Not parseable
  }
  return { type: 'external_url' };
}

async function verifyExternalVideoUrl(url: string): Promise<{ ok: boolean; mimeType?: string; sizeBytes?: number; error?: string }> {
  const parsed = parseYouTubeOrVimeo(url);
  if (parsed.type === 'youtube_embed' || parsed.type === 'vimeo_embed') {
    return { ok: true, mimeType: 'text/html' };
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 6500);
  try {
    let res = await fetch(url, { method: 'HEAD', signal: controller.signal });
    if (res.status === 405 || res.status === 501) {
      res = await fetch(url, {
        method: 'GET',
        headers: { Range: 'bytes=0-1023' },
        signal: controller.signal
      });
    }
    if (!res.ok) {
      return { ok: false, error: `External video returned HTTP ${res.status}` };
    }
    const contentType = (res.headers.get('content-type') || '').toLowerCase();
    if (
      contentType &&
      !contentType.includes('video/') &&
      !contentType.includes('application/octet-stream') &&
      !contentType.includes('mpegurl') &&
      !contentType.includes('mp2t')
    ) {
      return {
        ok: false,
        error: `External link returned non-video MIME type (${contentType})`
      };
    }
    const len = Number(res.headers.get('content-length') || 0);
    return {
      ok: true,
      mimeType: contentType || 'video/mp4',
      sizeBytes: Number.isFinite(len) ? len : 0
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? `External source unreachable: ${err.message}` : 'External source unreachable'
    };
  } finally {
    clearTimeout(timer);
  }
}

function buildSeedMediaItems(): MediaRegistryItem[] {
  const now = new Date().toISOString();
  const baseAssetStats = (rel: string): number => {
    const f = resolveConfinedAssetFile(rel);
    if (f && fs.existsSync(f)) {
      return fs.statSync(f).size;
    }
    return 0;
  };

  return [
    {
      id: 'vid-baa-intro',
      slug: 'baa-sovereign-institution-overview',
      title: 'Welcome to Billionaires AI Academy & Africa Blockchain University',
      subtitle: 'Institution Overview · Sovereign AI & Blockchain Education',
      description:
        'Explore the complete Billionaires AI Academy & Africa Blockchain University ecosystem—100 AI Masterclasses, UADC distributed compute, Global Solution Factory, AI TV, and Global Deal Room.',
      moduleOrigin: 'explainer',
      category: 'featured',
      tags: ['Institution', 'Onboarding', 'Sovereign AI', 'Africa Blockchain University'],
      sourceType: 'uploaded_file',
      storagePath: '/assets/videos/baa_institution_intro.mp4',
      streamUrl: '/api/media/stream/vid-baa-intro',
      thumbnailUrl: '/assets/explainers/explainer_baa_intro.jpg',
      mimeType: 'video/mp4',
      fileSizeBytes: baseAssetStats('/assets/videos/baa_institution_intro.mp4'),
      durationSeconds: 12,
      width: 1280,
      height: 720,
      qualities: [
        { label: '720p HD', url: '/api/media/stream/vid-baa-intro', width: 1280, height: 720, bitrateKbps: 450 }
      ],
      chapters: [
        { id: 'ch-1', title: 'BAA Institutional Mission', timestampSec: 0 },
        { id: 'ch-2', title: 'Academy & University Tracks', timestampSec: 4 },
        { id: 'ch-3', title: 'UADC & Global Opportunity Exchange', timestampSec: 8 }
      ],
      subtitles: [
        {
          languageCode: 'en',
          languageLabel: 'English',
          vttUrl: '/api/media/subtitles/vid-baa-intro/en.vtt',
          cues: [
            { startSec: 0, endSec: 4, text: 'Welcome to Billionaires AI Academy and Africa Blockchain University.' },
            { startSec: 4, endSec: 8, text: 'Master applied Artificial Intelligence, smart contracts, and autonomous systems.' },
            { startSec: 8, endSec: 12, text: 'Build real solutions, contribute compute, and connect with global institutional partners.' }
          ]
        }
      ],
      processingStatus: 'ready',
      approvalStatus: 'published',
      accessTier: 'free_public',
      isPaid: false,
      priceUsd: 0,
      previewDurationSeconds: 12,
      isFeatured: true,
      isLive: false,
      presenterName: 'Amara Okafor',
      presenterAvatarUrl: '/assets/explainers/presenter_amara_lead.jpg',
      uploaderId: 'system-baa',
      uploaderName: 'BAA Broadcast & Curriculum Desk',
      aiGenerated: false,
      analytics: { plays: 0, uniqueViewers: 0, totalWatchSeconds: 0, completions: 0, failures: 0 },
      createdAt: now,
      updatedAt: now,
      publishedAt: now
    },
    {
      id: 'vid-uadc-universe',
      slug: 'uadc-universal-autonomous-data-center',
      title: 'Universal Autonomous Data Center (UADC) — Distributed Compute Mesh',
      subtitle: 'UADC Engineering & Renewable Sovereign Infrastructure',
      description:
        'Technical walkthrough of how authorized smartphones, laptops, and solar-hydro GPU racks collaborate securely inside sandboxed WebAssembly compute clusters.',
      moduleOrigin: 'uadc',
      category: 'uadc-tech',
      tags: ['UADC', 'GPU Clusters', 'Distributed Compute', 'CE ColonyV12'],
      sourceType: 'uploaded_file',
      storagePath: '/assets/videos/uadc_autonomous_universe.mp4',
      streamUrl: '/api/media/stream/vid-uadc-universe',
      thumbnailUrl: '/assets/explainers/explainer_uadc_compute.jpg',
      mimeType: 'video/mp4',
      fileSizeBytes: baseAssetStats('/assets/videos/uadc_autonomous_universe.mp4'),
      durationSeconds: 12,
      width: 1280,
      height: 720,
      qualities: [
        { label: '720p HD', url: '/api/media/stream/vid-uadc-universe', width: 1280, height: 720, bitrateKbps: 450 }
      ],
      chapters: [
        { id: 'u1', title: 'Sandboxed Edge Architecture', timestampSec: 0 },
        { id: 'u2', title: 'Workload Verification & Payouts', timestampSec: 6 }
      ],
      subtitles: [
        {
          languageCode: 'en',
          languageLabel: 'English',
          vttUrl: '/api/media/subtitles/vid-uadc-universe/en.vtt',
          cues: [
            { startSec: 0, endSec: 6, text: 'The Universal Autonomous Data Center connects authorized edge nodes with cryptographic proofs.' },
            { startSec: 6, endSec: 12, text: 'Thermal caps, WebAssembly sandboxing, and renewable routing protect device owners continuously.' }
          ]
        }
      ],
      processingStatus: 'ready',
      approvalStatus: 'published',
      accessTier: 'free_public',
      isPaid: false,
      priceUsd: 0,
      previewDurationSeconds: 12,
      isFeatured: true,
      isLive: false,
      presenterName: 'Kofi Mensah',
      presenterAvatarUrl: '/assets/explainers/presenter_kofi_architect.jpg',
      uploaderId: 'system-baa',
      uploaderName: 'UADC Engineering Desk',
      aiGenerated: false,
      analytics: { plays: 0, uniqueViewers: 0, totalWatchSeconds: 0, completions: 0, failures: 0 },
      createdAt: now,
      updatedAt: now,
      publishedAt: now
    },
    {
      id: 'vid-solution-factory',
      slug: 'global-solution-factory-blueprint',
      title: 'Global Solution Factory — From Verified Problem to Commercial Product',
      subtitle: 'Venture Synthesis & Institutional Solution Blueprint',
      description:
        'See how BAA learners and AI engineering teams discover verified market needs, build deployable systems, and launch into the global marketplace and Deal Room.',
      moduleOrigin: 'solution_factory',
      category: 'product-demos',
      tags: ['Solution Factory', 'Venture Foundry', 'Marketplace', 'Deal Room'],
      sourceType: 'uploaded_file',
      storagePath: '/assets/videos/global_solution_factory.mp4',
      streamUrl: '/api/media/stream/vid-solution-factory',
      thumbnailUrl: '/assets/explainers/explainer_solution_factory.jpg',
      mimeType: 'video/mp4',
      fileSizeBytes: baseAssetStats('/assets/videos/global_solution_factory.mp4'),
      durationSeconds: 12,
      width: 1280,
      height: 720,
      qualities: [
        { label: '720p HD', url: '/api/media/stream/vid-solution-factory', width: 1280, height: 720, bitrateKbps: 450 }
      ],
      chapters: [
        { id: 's1', title: 'Discovering Real-World Needs', timestampSec: 0 },
        { id: 's2', title: 'Packaging Solutions for Enterprise Buyers', timestampSec: 6 }
      ],
      subtitles: [
        {
          languageCode: 'en',
          languageLabel: 'English',
          vttUrl: '/api/media/subtitles/vid-solution-factory/en.vtt',
          cues: [
            { startSec: 0, endSec: 6, text: 'Global Solution Factory transforms validated challenges into modular AI architectures.' },
            { startSec: 6, endSec: 12, text: 'Publish solutions to the Marketplace and pitch enterprise partnerships via BAA Deal Room.' }
          ]
        }
      ],
      processingStatus: 'ready',
      approvalStatus: 'published',
      accessTier: 'free_public',
      isPaid: false,
      priceUsd: 0,
      previewDurationSeconds: 12,
      isFeatured: true,
      isLive: false,
      presenterName: 'Amara Okafor',
      presenterAvatarUrl: '/assets/explainers/presenter_amara_lead.jpg',
      uploaderId: 'system-baa',
      uploaderName: 'Solution Factory Foundry',
      aiGenerated: false,
      analytics: { plays: 0, uniqueViewers: 0, totalWatchSeconds: 0, completions: 0, failures: 0 },
      createdAt: now,
      updatedAt: now,
      publishedAt: now
    },
    {
      id: 'vid-deal-room-brief',
      slug: 'baa-executive-deal-room-walkthrough',
      title: 'BAA Executive Deal Room — Strategic Partnerships & Governance Walkthrough',
      subtitle: 'Institutional Capital, Approvals & Audit Architecture',
      description:
        'Walkthrough of BAA Deal Room workflow: opportunity qualification, 10-stage pipeline governance, executive approvals, document room, and partner outreach controls.',
      moduleOrigin: 'deal_room',
      category: 'interactive',
      tags: ['Deal Room', 'Partnerships', 'Governance', 'Grants & Contracts'],
      sourceType: 'uploaded_file',
      storagePath: '/assets/videos/deal_room_institutional_brief.mp4',
      streamUrl: '/api/media/stream/vid-deal-room-brief',
      thumbnailUrl: '/assets/aistudio/command_center_banner_085bcf55.png',
      mimeType: 'video/mp4',
      fileSizeBytes: baseAssetStats('/assets/videos/deal_room_institutional_brief.mp4'),
      durationSeconds: 12,
      width: 1280,
      height: 720,
      qualities: [
        { label: '720p HD', url: '/api/media/stream/vid-deal-room-brief', width: 1280, height: 720, bitrateKbps: 450 }
      ],
      chapters: [
        { id: 'd1', title: '10-Stage Governance Pipeline', timestampSec: 0 },
        { id: 'd2', title: 'Human-Approved Institutional Sign-Off', timestampSec: 6 }
      ],
      subtitles: [
        {
          languageCode: 'en',
          languageLabel: 'English',
          vttUrl: '/api/media/subtitles/vid-deal-room-brief/en.vtt',
          cues: [
            { startSec: 0, endSec: 6, text: 'The BAA Deal Room centralizes partnerships, institutional grants, and enterprise tenders.' },
            { startSec: 6, endSec: 12, text: 'Every external approval, document share, and milestone transition is governed with audit trails.' }
          ]
        }
      ],
      processingStatus: 'ready',
      approvalStatus: 'published',
      accessTier: 'free_public',
      isPaid: false,
      priceUsd: 0,
      previewDurationSeconds: 12,
      isFeatured: true,
      isLive: false,
      uploaderId: 'system-baa',
      uploaderName: 'BAA Deal Room Desk',
      aiGenerated: false,
      analytics: { plays: 0, uniqueViewers: 0, totalWatchSeconds: 0, completions: 0, failures: 0 },
      createdAt: now,
      updatedAt: now,
      publishedAt: now
    },
    {
      id: 'vid-academy-university',
      slug: 'africa-blockchain-university-masterclass-series',
      title: 'Africa Blockchain University — Applied Cryptography & AI Engineering Track',
      subtitle: 'Academy Masterclasses & Learn-to-Mine Lab Walkthrough',
      description:
        'Overview of structured university tracks, hands-on smart contract security labs, multilingual AI tutors, and verifiable Base L2 credential issuance.',
      moduleOrigin: 'academy',
      category: 'academy-courses',
      tags: ['Academy', 'Blockchain University', 'Masterclasses', 'Cryptography'],
      sourceType: 'uploaded_file',
      storagePath: '/assets/videos/academy_blockchain_university.mp4',
      streamUrl: '/api/media/stream/vid-academy-university',
      thumbnailUrl: '/assets/aistudio/africa_blockchain_university_4dedecab.png',
      mimeType: 'video/mp4',
      fileSizeBytes: baseAssetStats('/assets/videos/academy_blockchain_university.mp4'),
      durationSeconds: 12,
      width: 1280,
      height: 720,
      qualities: [
        { label: '720p HD', url: '/api/media/stream/vid-academy-university', width: 1280, height: 720, bitrateKbps: 450 }
      ],
      chapters: [
        { id: 'a1', title: '100 AI Masterclasses Curriculum', timestampSec: 0 },
        { id: 'a2', title: 'Applied Cryptography & Certificates', timestampSec: 6 }
      ],
      subtitles: [
        {
          languageCode: 'en',
          languageLabel: 'English',
          vttUrl: '/api/media/subtitles/vid-academy-university/en.vtt',
          cues: [
            { startSec: 0, endSec: 6, text: 'Africa Blockchain University combines applied cryptography labs with 100 AI masterclasses.' },
            { startSec: 6, endSec: 12, text: 'Complete project milestones to unlock verifiable on-chain certificates.' }
          ]
        }
      ],
      processingStatus: 'ready',
      approvalStatus: 'published',
      accessTier: 'free_public',
      isPaid: false,
      priceUsd: 0,
      previewDurationSeconds: 12,
      isFeatured: false,
      isLive: false,
      courseId: 'course-1',
      uploaderId: 'system-baa',
      uploaderName: 'BAA Academic Senate',
      aiGenerated: false,
      analytics: { plays: 0, uniqueViewers: 0, totalWatchSeconds: 0, completions: 0, failures: 0 },
      createdAt: now,
      updatedAt: now,
      publishedAt: now
    },
    {
      id: 'vid-sovereign-doc-film',
      slug: 'sovereign-ai-billionaires-documentary-film',
      title: 'The Autonomous Continent: Sovereign AI & Compute Wealth (Documentary)',
      subtitle: 'Flagship Institutional Documentary · 20s Free Preview',
      description:
        'Full-length documentary feature exploring hydroelectric AI compute corridors, sovereign digital capital, and Africa’s emergence as a net exporter of machine intelligence.',
      moduleOrigin: 'library',
      category: 'ai-presentations',
      tags: ['Documentary', 'Film', 'Sovereign Compute', 'Library Film'],
      sourceType: 'uploaded_file',
      storagePath: '/assets/videos/documentary_sovereign_wealth.mp4',
      streamUrl: '/api/media/stream/vid-sovereign-doc-film',
      thumbnailUrl: '/assets/explainers/explainer_film_preview.jpg',
      mimeType: 'video/mp4',
      fileSizeBytes: baseAssetStats('/assets/videos/documentary_sovereign_wealth.mp4'),
      durationSeconds: 30,
      width: 1280,
      height: 720,
      qualities: [
        { label: '720p HD', url: '/api/media/stream/vid-sovereign-doc-film', width: 1280, height: 720, bitrateKbps: 450 }
      ],
      chapters: [
        { id: 'f1', title: 'Prologue: Compute Is the New Grid (Free Preview)', timestampSec: 0 },
        { id: 'f2', title: 'Chapter 1: Hydroelectric AI Nodes', timestampSec: 12 },
        { id: 'f3', title: 'Chapter 2: Sovereign Wealth Protocols (Full Access)', timestampSec: 21 }
      ],
      subtitles: [
        {
          languageCode: 'en',
          languageLabel: 'English',
          vttUrl: '/api/media/subtitles/vid-sovereign-doc-film/en.vtt',
          cues: [
            { startSec: 0, endSec: 10, text: 'Across the continent, renewable energy corridors are becoming sovereign intelligence factories.' },
            { startSec: 10, endSec: 20, text: 'Preview ends at 20 seconds unless unlocked in BAA Digital Library.' },
            { startSec: 20, endSec: 30, text: 'Full documentary access unlocked: sovereign capital architectures in production.' }
          ]
        }
      ],
      processingStatus: 'ready',
      approvalStatus: 'published',
      accessTier: 'paid_film',
      isPaid: true,
      priceUsd: 19,
      previewDurationSeconds: 20,
      isFeatured: true,
      isLive: false,
      uploaderId: 'system-baa',
      uploaderName: 'BAA Documentary Studio',
      aiGenerated: false,
      analytics: { plays: 0, uniqueViewers: 0, totalWatchSeconds: 0, completions: 0, failures: 0 },
      createdAt: now,
      updatedAt: now,
      publishedAt: now
    },
    {
      id: 'show-1',
      slug: 'tv-ai-governor-sovereign-compute-shift',
      title: 'AI Governor Live: The Trillion Dollar Sovereign Compute Shift',
      subtitle: 'BAA TV 24/7 Flagship Broadcast · Human + AI Co-Hosted',
      description:
        'Live broadcast examining sovereign hydroelectric AI data centers, distributed compute markets, and how scholars monetize verified technical outputs.',
      moduleOrigin: 'tv',
      category: 'news',
      tags: ['AI TV', 'Live Broadcast', 'Sovereign Compute'],
      sourceType: 'uploaded_file',
      storagePath: '/assets/videos/baa_ai_tv_broadcast.mp4',
      streamUrl: '/api/media/stream/show-1',
      thumbnailUrl: '/assets/aistudio/ai_tv_22777be1.png',
      mimeType: 'video/mp4',
      fileSizeBytes: baseAssetStats('/assets/videos/baa_ai_tv_broadcast.mp4'),
      durationSeconds: 12,
      width: 1280,
      height: 720,
      qualities: [
        { label: '720p Broadcast', url: '/api/media/stream/show-1', width: 1280, height: 720, bitrateKbps: 450 }
      ],
      chapters: [
        { id: 'tv1', title: 'Live Studio Desk Opening', timestampSec: 0 },
        { id: 'tv2', title: 'Hydro Compute Corridor Breakdown', timestampSec: 6 }
      ],
      subtitles: [
        {
          languageCode: 'en',
          languageLabel: 'English',
          vttUrl: '/api/media/subtitles/show-1/en.vtt',
          cues: [
            { startSec: 0, endSec: 6, text: 'Good evening scholars. Welcome to BAA AI TV Network 24/7 Live.' },
            { startSec: 6, endSec: 12, text: 'Tonight we inspect low-cost sovereign compute nodes operating across Africa.' }
          ]
        }
      ],
      processingStatus: 'ready',
      approvalStatus: 'published',
      accessTier: 'free_public',
      isPaid: false,
      priceUsd: 0,
      previewDurationSeconds: 12,
      isFeatured: true,
      isLive: true,
      channelId: 'chan-1',
      uploaderId: 'system-tv',
      uploaderName: 'BAA AI TV Network Desk',
      aiGenerated: true,
      analytics: { plays: 0, uniqueViewers: 0, totalWatchSeconds: 0, completions: 0, failures: 0 },
      createdAt: now,
      updatedAt: now,
      publishedAt: now
    },
    {
      id: 'show-2',
      slug: 'tv-scaling-ai-saas-in-global-marketplace',
      title: 'Builder Case Study: Deploying Cash-Flowing AI Prompts & Micro-SaaS',
      subtitle: 'BAA TV Business & Wealth Creation',
      description:
        'Practical architectural breakdown of how BAA graduates structure prompt automation kits and commercial deliverables.',
      moduleOrigin: 'tv',
      category: 'education',
      tags: ['AI TV', 'Case Study', 'Marketplace'],
      sourceType: 'uploaded_file',
      storagePath: '/assets/videos/global_solution_factory.mp4',
      streamUrl: '/api/media/stream/show-2',
      thumbnailUrl: '/assets/explainers/explainer_solution_factory.jpg',
      mimeType: 'video/mp4',
      fileSizeBytes: baseAssetStats('/assets/videos/global_solution_factory.mp4'),
      durationSeconds: 12,
      width: 1280,
      height: 720,
      qualities: [
        { label: '720p HD', url: '/api/media/stream/show-2', width: 1280, height: 720, bitrateKbps: 450 }
      ],
      chapters: [{ id: 'tv2-1', title: 'Micro-SaaS Packaging', timestampSec: 0 }],
      subtitles: [],
      processingStatus: 'ready',
      approvalStatus: 'published',
      accessTier: 'free_public',
      isPaid: false,
      priceUsd: 0,
      previewDurationSeconds: 12,
      isFeatured: false,
      isLive: false,
      channelId: 'chan-1',
      uploaderId: 'system-tv',
      uploaderName: 'BAA Creator Studio',
      aiGenerated: false,
      analytics: { plays: 0, uniqueViewers: 0, totalWatchSeconds: 0, completions: 0, failures: 0 },
      createdAt: now,
      updatedAt: now,
      publishedAt: now
    },
    {
      id: 'show-3',
      slug: 'tv-smart-contract-security-audit-lab',
      title: 'Smart Contract Security Audit Lab: Inspecting Mint & Access Hooks',
      subtitle: 'Blockchain TV Africa · Engineering Show',
      description:
        'Walkthrough of automated Solidity fuzzing, role-based access control checks, and verifiable on-chain audit trails.',
      moduleOrigin: 'tv',
      category: 'education',
      tags: ['AI TV', 'Blockchain', 'Security Audit'],
      sourceType: 'uploaded_file',
      storagePath: '/assets/videos/academy_blockchain_university.mp4',
      streamUrl: '/api/media/stream/show-3',
      thumbnailUrl: '/assets/aistudio/africa_blockchain_university_4dedecab.png',
      mimeType: 'video/mp4',
      fileSizeBytes: baseAssetStats('/assets/videos/academy_blockchain_university.mp4'),
      durationSeconds: 12,
      width: 1280,
      height: 720,
      qualities: [
        { label: '720p HD', url: '/api/media/stream/show-3', width: 1280, height: 720, bitrateKbps: 450 }
      ],
      chapters: [{ id: 'tv3-1', title: 'Access Control & Reentrancy Inspection', timestampSec: 0 }],
      subtitles: [],
      processingStatus: 'ready',
      approvalStatus: 'published',
      accessTier: 'free_public',
      isPaid: false,
      priceUsd: 0,
      previewDurationSeconds: 12,
      isFeatured: false,
      isLive: true,
      channelId: 'chan-2',
      uploaderId: 'system-tv',
      uploaderName: 'Prof. Adaeze AI',
      aiGenerated: true,
      analytics: { plays: 0, uniqueViewers: 0, totalWatchSeconds: 0, completions: 0, failures: 0 },
      createdAt: now,
      updatedAt: now,
      publishedAt: now
    }
  ];
}

function buildSeedPlaylists(): MediaPlaylistRecord[] {
  const now = new Date().toISOString();
  return [
    {
      id: 'pl-institutional-core',
      ownerId: 'system',
      title: 'BAA Core Institutional Orientation',
      description: 'Essential briefings covering the Academy, UADC, Solution Factory, and Deal Room.',
      isSystem: true,
      mediaIds: ['vid-baa-intro', 'vid-uadc-universe', 'vid-solution-factory', 'vid-deal-room-brief'],
      createdAt: now,
      updatedAt: now
    },
    {
      id: 'pl-ai-tv-highlights',
      ownerId: 'system',
      title: 'AI TV Network 24/7 Broadcast Highlights',
      description: 'Live & recorded flagship episodes across BAA TV and Blockchain TV Africa.',
      isSystem: true,
      mediaIds: ['show-1', 'show-2', 'show-3'],
      createdAt: now,
      updatedAt: now
    }
  ];
}

function loadOrInitState(): StoredMediaRegistryState {
  ensureMediaDirs();
  const statePath = getMediaStateFilePath();
  if (fs.existsSync(statePath)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(statePath, 'utf-8')) as StoredMediaRegistryState;
      if (parsed && Array.isArray(parsed.items)) {
        return {
          items: parsed.items,
          playlists: Array.isArray(parsed.playlists) ? parsed.playlists : buildSeedPlaylists(),
          watchlistsByViewer: parsed.watchlistsByViewer || {},
          watchProgressByViewer: parsed.watchProgressByViewer || {},
          unlockedByViewer: parsed.unlockedByViewer || {},
          uploadSessions: Array.isArray(parsed.uploadSessions) ? parsed.uploadSessions : [],
          failureReports: Array.isArray(parsed.failureReports) ? parsed.failureReports : [],
          uniqueViewersByMedia: parsed.uniqueViewersByMedia || {},
          playSessionDedups: parsed.playSessionDedups || {},
          updatedAt: parsed.updatedAt || new Date().toISOString()
        };
      }
    } catch {
      // Rebuild cleanly if corrupt
    }
  }

  const initial: StoredMediaRegistryState = {
    items: buildSeedMediaItems(),
    playlists: buildSeedPlaylists(),
    watchlistsByViewer: {},
    watchProgressByViewer: {},
    unlockedByViewer: {},
    uploadSessions: [],
    failureReports: [],
    uniqueViewersByMedia: {},
    playSessionDedups: {},
    updatedAt: new Date().toISOString()
  };
  fs.writeFileSync(statePath, JSON.stringify(initial, null, 2), 'utf-8');
  return initial;
}

function saveState(state: StoredMediaRegistryState): void {
  state.updatedAt = new Date().toISOString();
  fs.writeFileSync(getMediaStateFilePath(), JSON.stringify(state, null, 2), 'utf-8');
}

function syncExplainerVideosIntoMedia(state: StoredMediaRegistryState): void {
  const explainerPath = getExplainerStateFilePath();
  if (!fs.existsSync(explainerPath)) return;
  try {
    const raw = JSON.parse(fs.readFileSync(explainerPath, 'utf-8')) as {
      videos?: ExplainerVideo[];
      viewerEngagements?: Record<string, { unlockedItemIds?: string[] }>;
    };
    if (Array.isArray(raw.videos)) {
      for (const ev of raw.videos) {
        const existing = state.items.find((m) => m.id === ev.id);
        const defaultVideoMap: Record<string, string> = {
          'vid-baa-intro': '/assets/videos/baa_institution_intro.mp4',
          'vid-uadc-universe': '/assets/videos/uadc_autonomous_universe.mp4',
          'vid-solution-factory': '/assets/videos/global_solution_factory.mp4',
          'vid-sovereign-doc-film': '/assets/videos/documentary_sovereign_wealth.mp4'
        };
        const candidateStoragePath = ev.videoUrl?.startsWith('/assets/')
          ? ev.videoUrl
          : defaultVideoMap[ev.id];
        const hasRealFile = candidateStoragePath ? Boolean(resolveConfinedAssetFile(candidateStoragePath)) : false;
        const hasExternal = Boolean(ev.videoUrl && /^https?:\/\//i.test(ev.videoUrl));

        if (!existing && (hasRealFile || hasExternal)) {
          state.items.push({
            id: ev.id,
            slug: ev.slug,
            title: ev.title,
            subtitle: ev.subtitle,
            description: ev.description,
            moduleOrigin: 'explainer',
            category: ev.category,
            tags: ev.tags || [],
            sourceType: hasRealFile ? 'uploaded_file' : 'external_url',
            storagePath: hasRealFile ? candidateStoragePath : undefined,
            externalUrl: hasExternal ? ev.videoUrl : undefined,
            streamUrl: hasRealFile ? `/api/media/stream/${ev.id}` : ev.videoUrl,
            audioUrl: ev.audioUrl,
            thumbnailUrl: ev.thumbnailUrl,
            mimeType: 'video/mp4',
            fileSizeBytes: 0,
            durationSeconds: ev.durationSeconds || 12,
            width: 1280,
            height: 720,
            qualities: [
              {
                label: '720p HD',
                url: hasRealFile ? `/api/media/stream/${ev.id}` : String(ev.videoUrl || ''),
                width: 1280,
                height: 720
              }
            ],
            chapters: (ev.chapters || []).map((c) => ({
              id: c.id,
              title: c.title,
              timestampSec: c.timestampSec,
              summary: c.summary
            })),
            subtitles: Object.entries(ev.subtitles || {}).map(([lang, cues]) => ({
              languageCode: lang,
              languageLabel: lang.toUpperCase(),
              vttUrl: `/api/media/subtitles/${ev.id}/${lang}.vtt`,
              cues: cues || []
            })),
            processingStatus: 'ready',
            approvalStatus: ev.status === 'published' ? 'published' : 'draft',
            accessTier: ev.isPaid ? 'paid_film' : 'free_public',
            isPaid: Boolean(ev.isPaid),
            priceUsd: Number(ev.priceUsd || 0),
            previewDurationSeconds: ev.previewDurationSeconds || 20,
            isFeatured: Boolean(ev.isFeatured),
            isLive: false,
            uploaderId: 'system-explainer-sync',
            uploaderName: 'Explainer Intelligence System',
            aiGenerated: Boolean(ev.aiGenerated),
            analytics: { plays: 0, uniqueViewers: 0, totalWatchSeconds: 0, completions: 0, failures: 0 },
            createdAt: ev.createdAt,
            updatedAt: ev.updatedAt,
            publishedAt: ev.publishedAt
          });
        }
      }
    }
    if (raw.viewerEngagements) {
      for (const [viewerKey, eng] of Object.entries(raw.viewerEngagements)) {
        if (Array.isArray(eng.unlockedItemIds) && eng.unlockedItemIds.length > 0) {
          const prevSet = new Set(state.unlockedByViewer[viewerKey] || []);
          for (const itemId of eng.unlockedItemIds) prevSet.add(itemId);
          state.unlockedByViewer[viewerKey] = Array.from(prevSet);
        }
      }
    }
  } catch {
    // Non-fatal cross-sync
  }
}

function computeDiskUsedBytes(state: StoredMediaRegistryState): number {
  let total = 0;
  for (const item of state.items) {
    if (item.storagePath) {
      const f = resolveConfinedAssetFile(item.storagePath);
      if (f && fs.existsSync(f)) {
        total += fs.statSync(f).size;
      }
    }
  }
  return total;
}

function buildPublicPayload(state: StoredMediaRegistryState, viewerId: string): PublicMediaRegistryPayload {
  const readyPublished = state.items.filter(
    (m) => m.processingStatus === 'ready' && m.approvalStatus === 'published'
  );
  const systemPlaylists = state.playlists.filter((p) => p.isSystem);
  const personalPlaylists = state.playlists.filter((p) => !p.isSystem && p.ownerId === viewerId);
  const synth = getExternalSynthesisConfig();

  const totalPlays = state.items.reduce((acc, m) => acc + (m.analytics?.plays || 0), 0);
  const totalCompletions = state.items.reduce((acc, m) => acc + (m.analytics?.completions || 0), 0);
  const totalFailures = state.items.reduce((acc, m) => acc + (m.analytics?.failures || 0), 0);

  return {
    items: readyPublished,
    playlists: systemPlaylists,
    personalPlaylists,
    watchlistIds: state.watchlistsByViewer[viewerId] || [],
    watchProgress: state.watchProgressByViewer[viewerId] || {},
    unlockedItemIds: state.unlockedByViewer[viewerId] || [],
    status: {
      totalMediaItems: state.items.length,
      readyCount: state.items.filter((m) => m.processingStatus === 'ready').length,
      processingCount: state.items.filter(
        (m) => m.processingStatus === 'uploading' || m.processingStatus === 'processing' || m.processingStatus === 'queued'
      ).length,
      failedCount: state.items.filter((m) => m.processingStatus === 'failed').length,
      publishedCount: readyPublished.length,
      diskUsedBytes: computeDiskUsedBytes(state),
      totalRecordedPlays: totalPlays,
      totalRecordedCompletions: totalCompletions,
      totalRecordedFailures: totalFailures,
      ffmpegAvailable: isFfmpegInstalled(),
      geminiConfigured: isGeminiConfigured(),
      externalVideoSynthesisConfigured: synth.configured,
      externalVideoSynthesisNote: synth.note
    }
  };
}

function buildAdminPayload(state: StoredMediaRegistryState, viewerId: string): AdminMediaRegistryPayload {
  const pub = buildPublicPayload(state, viewerId);
  return {
    ...pub,
    allItems: state.items,
    uploadSessions: state.uploadSessions.slice(-40).reverse(),
    failureReports: state.failureReports.slice(-60).reverse()
  };
}

export function registerMediaRegistryRoutes(app: Express): void {
  ensureMediaDirs();

  // Public discovery & library state
  app.get('/api/media/public', (req: Request, res: Response) => {
    const state = loadOrInitState();
    syncExplainerVideosIntoMedia(state);

    const viewerId = String(req.query.viewerId || req.headers['x-baa-viewer-id'] || 'guest');
    const payload = buildPublicPayload(state, viewerId);

    const moduleFilter = String(req.query.module || '').trim();
    const categoryFilter = String(req.query.category || '').trim();
    const q = String(req.query.q || '').trim().toLowerCase();
    const sort = String(req.query.sort || '').trim();

    let items = payload.items;
    if (moduleFilter && moduleFilter !== 'all') {
      items = items.filter((m) => m.moduleOrigin === moduleFilter);
    }
    if (categoryFilter && categoryFilter !== 'all') {
      items = items.filter((m) => m.category === categoryFilter);
    }
    if (q) {
      items = items.filter(
        (m) =>
          m.title.toLowerCase().includes(q) ||
          m.subtitle.toLowerCase().includes(q) ||
          m.description.toLowerCase().includes(q) ||
          m.tags.some((t) => t.toLowerCase().includes(q))
      );
    }
    if (sort === 'popular') {
      items = [...items].sort((a, b) => (b.analytics?.plays || 0) - (a.analytics?.plays || 0));
    } else if (sort === 'recent') {
      items = [...items].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    }

    res.status(200).json({ ...payload, items });
  });

  // Fetch single media metadata safely (including status for upload polling)
  app.get('/api/media/items/:id', (req: Request, res: Response) => {
    const state = loadOrInitState();
    syncExplainerVideosIntoMedia(state);
    const id = safeId(req.params.id || '');
    const item = state.items.find((m) => m.id === id);
    if (!item) {
      res.status(404).json({ error: 'Media item not found.' });
      return;
    }
    const isAdmin = hasAdminBearerToken(req);
    if (item.approvalStatus !== 'published' && !isAdmin) {
      res.status(403).json({ error: 'Media item is pending approval or restricted.' });
      return;
    }
    res.status(200).json({ item });
  });

  // Real HTTP Byte-Range video streaming endpoint (206 Partial Content)
  app.get('/api/media/stream/:id', (req: Request, res: Response) => {
    const state = loadOrInitState();
    syncExplainerVideosIntoMedia(state);
    const id = safeId(req.params.id || '');
    const item = state.items.find((m) => m.id === id);

    if (!item) {
      res.status(404).json({ error: 'Video not found in Media Registry.' });
      return;
    }

    const isAdmin = hasAdminBearerToken(req);
    if (item.processingStatus !== 'ready') {
      res.status(409).json({
        error: `Video is currently ${item.processingStatus}.`,
        processingStatus: item.processingStatus,
        processingError: item.processingError
      });
      return;
    }

    if (item.approvalStatus !== 'published' && !isAdmin) {
      res.status(403).json({ error: 'Video is not published for public playback.' });
      return;
    }

    if (!item.storagePath) {
      if (item.externalUrl) {
        res.redirect(302, item.externalUrl);
        return;
      }
      res.status(404).json({ error: 'No local video stream available for this entry.' });
      return;
    }

    const filePath = resolveConfinedAssetFile(item.storagePath);
    if (!filePath || !fs.existsSync(filePath)) {
      res.status(404).json({ error: 'Underlying video file missing on disk.' });
      return;
    }

    const stat = fs.statSync(filePath);
    const fileSize = stat.size;
    const rangeHeader = req.headers.range;
    const contentType = item.mimeType || 'video/mp4';

    if (rangeHeader) {
      const match = /^bytes=(\d*)-(\d*)$/.exec(rangeHeader.trim());
      if (!match) {
        res.status(416).setHeader('Content-Range', `bytes */${fileSize}`).end();
        return;
      }
      const start = match[1] ? parseInt(match[1], 10) : 0;
      const requestedEnd = match[2] ? parseInt(match[2], 10) : Math.min(start + 1024 * 1024 * 2 - 1, fileSize - 1);
      const end = Math.min(requestedEnd, fileSize - 1);

      if (Number.isNaN(start) || Number.isNaN(end) || start >= fileSize || start > end) {
        res.status(416).setHeader('Content-Range', `bytes */${fileSize}`).end();
        return;
      }

      const chunkSize = end - start + 1;
      res.writeHead(206, {
        'Content-Range': `bytes ${start}-${end}/${fileSize}`,
        'Accept-Ranges': 'bytes',
        'Content-Length': chunkSize,
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=3600'
      });
      fs.createReadStream(filePath, { start, end }).pipe(res);
      return;
    }

    res.writeHead(200, {
      'Accept-Ranges': 'bytes',
      'Content-Length': fileSize,
      'Content-Type': contentType,
      'Cache-Control': 'public, max-age=3600'
    });
    fs.createReadStream(filePath).pipe(res);
  });

  // Serve WebVTT subtitles natively for `<track kind="subtitles" />`
  app.get('/api/media/subtitles/:id/:lang.vtt', (req: Request, res: Response) => {
    const state = loadOrInitState();
    const id = safeId(req.params.id || '');
    const lang = safeId(req.params.lang || 'en').toLowerCase();
    const item = state.items.find((m) => m.id === id);
    if (!item) {
      res.status(404).type('text/plain').send('WEBVTT\n');
      return;
    }
    const track =
      item.subtitles.find((s) => s.languageCode.toLowerCase() === lang) || item.subtitles[0];
    const vtt = cuesToVtt(track?.cues || []);
    res.setHeader('Content-Type', 'text/vtt; charset=utf-8');
    res.status(200).send(vtt);
  });

  // Upload Pipeline Step 1: Initialize Upload Session (Admin Auth Required)
  app.post('/api/media/upload/init', requireAdminAuth, (req: Request, res: Response) => {
    const {
      fileName,
      mimeType,
      fileSizeBytes,
      totalChunks,
      title,
      subtitle,
      description,
      moduleOrigin,
      category,
      accessTier,
      isPaid,
      priceUsd,
      uploaderId,
      uploaderName,
      thumbnailUrl,
      channelId,
      courseId,
      dealId,
      publishImmediately
    } = req.body as {
      fileName?: string;
      mimeType?: string;
      fileSizeBytes?: number;
      totalChunks?: number;
      title?: string;
      subtitle?: string;
      description?: string;
      moduleOrigin?: MediaModuleOrigin;
      category?: string;
      accessTier?: MediaAccessTier;
      isPaid?: boolean;
      priceUsd?: number;
      uploaderId?: string;
      uploaderName?: string;
      thumbnailUrl?: string;
      channelId?: string;
      courseId?: string;
      dealId?: string;
      publishImmediately?: boolean;
    };

    const rawName = String(fileName || 'video.mp4');
    const ext = path.extname(rawName).toLowerCase();
    const allowedExts = ['.mp4', '.webm', '.ogg', '.ogv', '.mov', '.m4v'];
    const allowedMimes = ['video/mp4', 'video/webm', 'video/ogg', 'video/quicktime', 'application/octet-stream'];
    const resolvedMime = String(mimeType || 'video/mp4').toLowerCase();

    if (!allowedExts.includes(ext) && !allowedMimes.some((m) => resolvedMime.includes(m.split('/')[1]))) {
      res.status(400).json({ error: 'Unsupported video format. Please upload MP4, WebM, MOV, or Ogg.' });
      return;
    }

    const sizeNum = Number(fileSizeBytes || 0);
    if (!Number.isFinite(sizeNum) || sizeNum <= 0 || sizeNum > 500 * 1024 * 1024) {
      res.status(400).json({ error: 'Video file size must be between 1 byte and 500 MB.' });
      return;
    }

    ensureMediaDirs();
    const state = loadOrInitState();
    const uploadId = `upl_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
    const mediaId = `med_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
    const isAdmin = hasAdminBearerToken(req);

    // Non-admin uploads can go live for creator studio/deal room workspace when publishImmediately isn't restricted,
    // or enter pending_approval if desired; admin uploads can publish immediately once processed.
    const approvalStatus: MediaApprovalStatus =
      isAdmin || publishImmediately === true ? 'published' : 'pending_approval';

    const cleanTitle = String(title || rawName.replace(/\.[^.]+$/, '')).trim().slice(0, 140) || 'Uploaded Video';
    const cleanThumb = sanitizeAssetOrExternalUrl(thumbnailUrl, true) || '/assets/explainers/explainer_baa_intro.jpg';
    const now = new Date().toISOString();

    const newItem: MediaRegistryItem = {
      id: mediaId,
      slug: `${cleanTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 48)}-${mediaId.slice(-4)}`,
      title: cleanTitle,
      subtitle: String(subtitle || 'Uploaded Platform Video').trim().slice(0, 200),
      description: String(description || 'Uploaded via BAA Media Upload Pipeline.').trim().slice(0, 1500),
      moduleOrigin: moduleOrigin || 'creator',
      category: category || 'feature-walkthroughs',
      tags: ['Uploaded', moduleOrigin || 'creator'],
      sourceType: 'uploaded_file',
      thumbnailUrl: cleanThumb,
      mimeType: ext === '.webm' ? 'video/webm' : ext === '.ogg' || ext === '.ogv' ? 'video/ogg' : 'video/mp4',
      fileSizeBytes: sizeNum,
      durationSeconds: 0,
      width: 1280,
      height: 720,
      qualities: [],
      chapters: [],
      subtitles: [],
      processingStatus: 'uploading',
      approvalStatus,
      accessTier: accessTier || (isPaid ? 'paid_film' : 'free_public'),
      isPaid: Boolean(isPaid),
      priceUsd: Boolean(isPaid) ? Number(priceUsd || 19) : 0,
      previewDurationSeconds: 20,
      isFeatured: false,
      isLive: false,
      channelId: channelId || undefined,
      courseId: courseId || undefined,
      dealId: dealId || undefined,
      uploaderId: String(uploaderId || 'member').slice(0, 80),
      uploaderName: String(uploaderName || 'BAA Creator').slice(0, 80),
      aiGenerated: false,
      analytics: { plays: 0, uniqueViewers: 0, totalWatchSeconds: 0, completions: 0, failures: 0 },
      createdAt: now,
      updatedAt: now,
      publishedAt: approvalStatus === 'published' ? now : undefined
    };

    const session: MediaUploadSessionRecord = {
      uploadId,
      mediaId,
      fileName: rawName,
      mimeType: newItem.mimeType,
      expectedSizeBytes: sizeNum,
      receivedBytes: 0,
      totalChunks: Math.max(1, Number(totalChunks || 1)),
      receivedChunks: 0,
      status: 'uploading',
      uploaderId: newItem.uploaderId,
      createdAt: now,
      updatedAt: now
    };

    // Create empty staging file safely inside MEDIA_UPLOADS_DIR
    const stagingPath = path.resolve(MEDIA_UPLOADS_DIR, `.tmp_${uploadId}.bin`);
    if (!stagingPath.startsWith(MEDIA_UPLOADS_DIR + path.sep)) {
      res.status(400).json({ error: 'Invalid upload identifier.' });
      return;
    }
    fs.writeFileSync(stagingPath, Buffer.alloc(0));

    state.items.unshift(newItem);
    state.uploadSessions.push(session);
    saveState(state);

    res.status(200).json({
      success: true,
      uploadId,
      mediaId,
      item: newItem,
      session
    });
  });

  // Upload Pipeline Step 2: Receive binary chunk (Admin Auth Required)
  app.post(
    '/api/media/upload/chunk/:uploadId',
    requireAdminAuth,
    express.raw({ type: 'application/octet-stream', limit: '25mb' }),
    (req: Request, res: Response) => {
      const uploadId = safeId(req.params.uploadId || '');
      if (!uploadId) {
        res.status(400).json({ error: 'Invalid uploadId.' });
        return;
      }

      const state = loadOrInitState();
      const session = state.uploadSessions.find((s) => s.uploadId === uploadId);
      if (!session) {
        res.status(404).json({ error: 'Upload session not found.' });
        return;
      }

      const chunkBuf = Buffer.isBuffer(req.body) ? req.body : Buffer.alloc(0);
      if (chunkBuf.length === 0) {
        res.status(400).json({ error: 'Empty upload chunk rejected.' });
        return;
      }

      const stagingPath = path.resolve(MEDIA_UPLOADS_DIR, `.tmp_${uploadId}.bin`);
      if (!stagingPath.startsWith(MEDIA_UPLOADS_DIR + path.sep)) {
        res.status(400).json({ error: 'Unsafe staging path.' });
        return;
      }

      fs.appendFileSync(stagingPath, chunkBuf);
      session.receivedBytes += chunkBuf.length;
      session.receivedChunks += 1;
      session.updatedAt = new Date().toISOString();
      saveState(state);

      res.status(200).json({
        success: true,
        uploadId,
        receivedBytes: session.receivedBytes,
        expectedSizeBytes: session.expectedSizeBytes,
        receivedChunks: session.receivedChunks,
        totalChunks: session.totalChunks
      });
    }
  );

  // Upload Pipeline Step 3: Validate magic bytes, ffprobe duration/dimensions, extract poster frame & mark ready
  app.post('/api/media/upload/:uploadId/complete', requireAdminAuth, async (req: Request, res: Response) => {
    const uploadId = safeId(req.params.uploadId || '');
    const state = loadOrInitState();
    const session = state.uploadSessions.find((s) => s.uploadId === uploadId);
    if (!session) {
      res.status(404).json({ error: 'Upload session not found.' });
      return;
    }

    const item = state.items.find((m) => m.id === session.mediaId);
    if (!item) {
      res.status(404).json({ error: 'Associated media record not found.' });
      return;
    }

    const stagingPath = path.resolve(MEDIA_UPLOADS_DIR, `.tmp_${uploadId}.bin`);
    if (!stagingPath.startsWith(MEDIA_UPLOADS_DIR + path.sep) || !fs.existsSync(stagingPath)) {
      item.processingStatus = 'failed';
      item.processingError = 'Uploaded staging file missing on server.';
      session.status = 'failed';
      session.errorMessage = item.processingError;
      saveState(state);
      res.status(400).json({ error: item.processingError, item });
      return;
    }

    item.processingStatus = 'processing';
    session.status = 'processing';
    saveState(state);

    const magic = detectVideoMagicBytes(stagingPath);
    if (!magic.valid) {
      try {
        fs.unlinkSync(stagingPath);
      } catch {
        // Ignore
      }
      item.processingStatus = 'failed';
      item.processingError = magic.reason || 'Invalid video binary.';
      session.status = 'failed';
      session.errorMessage = item.processingError;
      saveState(state);
      res.status(400).json({ error: item.processingError, item });
      return;
    }

    const finalExt = magic.detectedType === 'video/webm' ? '.webm' : magic.detectedType === 'video/ogg' ? '.ogv' : '.mp4';
    const finalFileName = `${safeId(item.id)}${finalExt}`;
    const finalPath = path.resolve(MEDIA_UPLOADS_DIR, finalFileName);
    if (!finalPath.startsWith(MEDIA_UPLOADS_DIR + path.sep)) {
      res.status(400).json({ error: 'Unsafe destination path.' });
      return;
    }
    fs.renameSync(stagingPath, finalPath);

    const probe = await probeVideoMetadata(finalPath);
    if (!probe.ok) {
      try {
        fs.unlinkSync(finalPath);
      } catch {
        // Ignore
      }
      item.processingStatus = 'failed';
      item.processingError = probe.error || 'Video stream failed ffprobe verification.';
      session.status = 'failed';
      session.errorMessage = item.processingError;
      saveState(state);
      res.status(400).json({ error: item.processingError, item });
      return;
    }

    // Generate poster frame from real video if still using default placeholder image
    const posterFileName = `${safeId(item.id)}_poster.jpg`;
    const posterPath = path.resolve(MEDIA_UPLOADS_DIR, posterFileName);
    const hasRealPoster = await generatePosterFrame(finalPath, posterPath);

    const finalStat = fs.statSync(finalPath);
    item.mimeType = magic.detectedType || item.mimeType;
    item.fileSizeBytes = finalStat.size;
    item.durationSeconds = probe.durationSeconds;
    item.width = probe.width;
    item.height = probe.height;
    item.storagePath = `/assets/uploads/media/${finalFileName}`;
    item.streamUrl = `/api/media/stream/${item.id}`;
    if (hasRealPoster && item.thumbnailUrl === '/assets/explainers/explainer_baa_intro.jpg') {
      item.thumbnailUrl = `/assets/uploads/media/${posterFileName}`;
    }
    item.qualities = [
      {
        label: `${probe.height}p Source`,
        url: item.streamUrl,
        width: probe.width,
        height: probe.height
      }
    ];
    item.processingStatus = 'ready';
    item.processingError = undefined;
    item.updatedAt = new Date().toISOString();

    session.status = 'ready';
    session.updatedAt = item.updatedAt;
    saveState(state);

    res.status(200).json({
      success: true,
      item,
      session
    });
  });

  // Register & verify external video / embed / live stream URL (Admin Auth Required)
  app.post('/api/media/register-url', requireAdminAuth, async (req: Request, res: Response) => {
    const {
      url,
      title,
      subtitle,
      description,
      moduleOrigin,
      category,
      isLive,
      thumbnailUrl,
      uploaderId,
      uploaderName,
      dealId,
      channelId,
      courseId,
      publishImmediately
    } = req.body as {
      url?: string;
      title?: string;
      subtitle?: string;
      description?: string;
      moduleOrigin?: MediaModuleOrigin;
      category?: string;
      isLive?: boolean;
      thumbnailUrl?: string;
      uploaderId?: string;
      uploaderName?: string;
      dealId?: string;
      channelId?: string;
      courseId?: string;
      publishImmediately?: boolean;
    };

    const sanitized = sanitizeAssetOrExternalUrl(url, true);
    if (!sanitized) {
      res.status(400).json({ error: 'Valid http://, https://, or /assets/ URL is required.' });
      return;
    }

    const parsed = parseYouTubeOrVimeo(sanitized);
    const probe = sanitized.startsWith('/assets/')
      ? (() => {
          const f = resolveConfinedAssetFile(sanitized);
          return f && fs.existsSync(f)
            ? { ok: true, mimeType: 'video/mp4', sizeBytes: fs.statSync(f).size }
            : { ok: false, error: 'Local asset file does not exist.' };
        })()
      : await verifyExternalVideoUrl(sanitized);

    const state = loadOrInitState();
    const isAdmin = hasAdminBearerToken(req);
    const mediaId = `ext_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
    const now = new Date().toISOString();
    const approvalStatus: MediaApprovalStatus =
      isAdmin || publishImmediately === true ? 'published' : 'pending_approval';

    const processingStatus: MediaProcessingStatus = probe.ok ? 'ready' : 'failed';
    const canonicalStream =
      parsed.embedUrl ||
      (sanitized.startsWith('/assets/') ? `/api/media/stream/${mediaId}` : sanitized);

    const newItem: MediaRegistryItem = {
      id: mediaId,
      slug: `${String(title || 'external-video').toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 44)}-${mediaId.slice(-4)}`,
      title: String(title || 'Linked Video Resource').trim().slice(0, 140),
      subtitle: String(subtitle || 'External Hosted Video').trim().slice(0, 200),
      description: String(description || 'Registered external video source verified via Media Registry.').trim(),
      moduleOrigin: moduleOrigin || 'creator',
      category: category || 'feature-walkthroughs',
      tags: ['External', parsed.type],
      sourceType: isLive ? 'live_stream' : parsed.type,
      storagePath: sanitized.startsWith('/assets/') ? sanitized : undefined,
      externalUrl: canonicalStream,
      streamUrl: canonicalStream,
      thumbnailUrl: sanitizeAssetOrExternalUrl(thumbnailUrl, true) || '/assets/explainers/explainer_baa_intro.jpg',
      mimeType: probe.mimeType || 'video/mp4',
      fileSizeBytes: probe.sizeBytes || 0,
      durationSeconds: 60,
      width: 1280,
      height: 720,
      qualities: [{ label: 'Source', url: canonicalStream, width: 1280, height: 720 }],
      chapters: [],
      subtitles: [],
      processingStatus,
      processingError: probe.ok ? undefined : probe.error || 'Video URL verification failed.',
      approvalStatus,
      accessTier: 'free_public',
      isPaid: false,
      priceUsd: 0,
      previewDurationSeconds: 20,
      isFeatured: false,
      isLive: Boolean(isLive),
      dealId: dealId || undefined,
      channelId: channelId || undefined,
      courseId: courseId || undefined,
      uploaderId: String(uploaderId || 'member').slice(0, 80),
      uploaderName: String(uploaderName || 'BAA Contributor').slice(0, 80),
      aiGenerated: false,
      analytics: { plays: 0, uniqueViewers: 0, totalWatchSeconds: 0, completions: 0, failures: 0 },
      createdAt: now,
      updatedAt: now,
      publishedAt: approvalStatus === 'published' && probe.ok ? now : undefined
    };

    state.items.unshift(newItem);
    saveState(state);

    if (!probe.ok) {
      res.status(422).json({
        success: false,
        error: newItem.processingError,
        item: newItem
      });
      return;
    }

    res.status(200).json({
      success: true,
      item: newItem
    });
  });

  // Deduplicated play recording
  app.post('/api/media/analytics/play', (req: Request, res: Response) => {
    const { mediaId, viewerId, sessionId } = req.body as {
      mediaId?: string;
      viewerId?: string;
      sessionId?: string;
    };
    if (!mediaId) {
      res.status(400).json({ error: 'mediaId is required.' });
      return;
    }
    const state = loadOrInitState();
    const item = state.items.find((m) => m.id === mediaId);
    if (!item) {
      res.status(404).json({ error: 'Media item not found.' });
      return;
    }

    const vId = String(viewerId || 'guest').slice(0, 80);
    const sId = String(sessionId || `${vId}-${Math.floor(Date.now() / (1000 * 60 * 5))}`).slice(0, 120);
    const dedupKey = `${mediaId}::${vId}::${sId}`;
    const lastTs = state.playSessionDedups[dedupKey] || 0;
    const nowMs = Date.now();
    let countedPlay = false;

    if (nowMs - lastTs > 1000 * 60 * 5) {
      state.playSessionDedups[dedupKey] = nowMs;
      item.analytics.plays += 1;
      item.analytics.lastPlayedAt = new Date().toISOString();
      countedPlay = true;
    }

    const viewers = new Set(state.uniqueViewersByMedia[mediaId] || []);
    viewers.add(vId);
    state.uniqueViewersByMedia[mediaId] = Array.from(viewers);
    item.analytics.uniqueViewers = viewers.size;

    saveState(state);
    res.status(200).json({
      success: true,
      countedPlay,
      analytics: item.analytics
    });
  });

  // Watch progress & strict >= 90% completion verification
  app.post('/api/media/watch/progress', (req: Request, res: Response) => {
    const { mediaId, viewerId, positionSec, durationSec, watchedDeltaSec } = req.body as {
      mediaId?: string;
      viewerId?: string;
      positionSec?: number;
      durationSec?: number;
      watchedDeltaSec?: number;
    };
    if (!mediaId) {
      res.status(400).json({ error: 'mediaId is required.' });
      return;
    }
    const state = loadOrInitState();
    const item = state.items.find((m) => m.id === mediaId);
    if (!item) {
      res.status(404).json({ error: 'Media item not found.' });
      return;
    }

    const vId = String(viewerId || 'guest').slice(0, 80);
    const pos = Math.max(0, Number(positionSec || 0));
    const totalDur = Math.max(1, Number(durationSec || item.durationSeconds || 1));
    const delta = Math.max(0, Math.min(60, Number(watchedDeltaSec || 0)));

    if (!state.watchProgressByViewer[vId]) {
      state.watchProgressByViewer[vId] = {};
    }

    const existing = state.watchProgressByViewer[vId][mediaId];
    const pct = Math.min(100, Number(((pos / totalDur) * 100).toFixed(2)));
    const newlyCompleted = pct >= 90 && !(existing?.completed);
    const completed = Boolean(existing?.completed || pct >= 90);

    const updatedRecord: MediaWatchProgressRecord = {
      viewerId: vId,
      mediaId,
      lastPositionSec: Number(pos.toFixed(2)),
      totalWatchedSec: Number(((existing?.totalWatchedSec || 0) + delta).toFixed(2)),
      completionPercent: Math.max(existing?.completionPercent || 0, pct),
      completed,
      lastWatchedAt: new Date().toISOString()
    };

    state.watchProgressByViewer[vId][mediaId] = updatedRecord;
    item.analytics.totalWatchSeconds = Number((item.analytics.totalWatchSeconds + delta).toFixed(2));
    if (newlyCompleted) {
      item.analytics.completions += 1;
    }

    saveState(state);
    res.status(200).json({
      success: true,
      progress: updatedRecord,
      analytics: item.analytics,
      newlyCompleted
    });
  });

  // Real playback failure logging
  app.post('/api/media/analytics/failure', (req: Request, res: Response) => {
    const { mediaId, viewerId, errorCode, errorDetail } = req.body as {
      mediaId?: string;
      viewerId?: string;
      errorCode?: string;
      errorDetail?: string;
    };
    if (!mediaId) {
      res.status(400).json({ error: 'mediaId is required.' });
      return;
    }
    const state = loadOrInitState();
    const item = state.items.find((m) => m.id === mediaId);
    if (item) {
      item.analytics.failures = (item.analytics.failures || 0) + 1;
    }
    const report: MediaFailureReport = {
      id: `fail_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`,
      mediaId,
      viewerId: String(viewerId || 'guest').slice(0, 80),
      errorCode: String(errorCode || 'PLAYBACK_ERROR').slice(0, 60),
      errorDetail: String(errorDetail || 'Browser reported playback error').slice(0, 400),
      createdAt: new Date().toISOString()
    };
    state.failureReports.push(report);
    if (state.failureReports.length > 200) {
      state.failureReports = state.failureReports.slice(-200);
    }
    saveState(state);
    res.status(200).json({ success: true, report });
  });

  // Watchlist toggle
  app.post('/api/media/watchlist/toggle', (req: Request, res: Response) => {
    const { viewerId, mediaId } = req.body as { viewerId?: string; mediaId?: string };
    if (!mediaId) {
      res.status(400).json({ error: 'mediaId is required.' });
      return;
    }
    const vId = String(viewerId || 'guest').slice(0, 80);
    const state = loadOrInitState();
    const list = new Set(state.watchlistsByViewer[vId] || []);
    if (list.has(mediaId)) list.delete(mediaId);
    else list.add(mediaId);
    state.watchlistsByViewer[vId] = Array.from(list);
    saveState(state);
    res.status(200).json({ success: true, watchlistIds: state.watchlistsByViewer[vId] });
  });

  // Personal playlists CRUD
  app.post('/api/media/playlists', (req: Request, res: Response) => {
    const { viewerId, title, description, mediaIds } = req.body as {
      viewerId?: string;
      title?: string;
      description?: string;
      mediaIds?: string[];
    };
    if (!title?.trim()) {
      res.status(400).json({ error: 'Playlist title is required.' });
      return;
    }
    const vId = String(viewerId || 'guest').slice(0, 80);
    const state = loadOrInitState();
    const now = new Date().toISOString();
    const pl: MediaPlaylistRecord = {
      id: `pl_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`,
      ownerId: vId,
      title: title.trim().slice(0, 100),
      description: String(description || '').trim().slice(0, 300),
      isSystem: false,
      mediaIds: Array.isArray(mediaIds) ? mediaIds.slice(0, 50) : [],
      createdAt: now,
      updatedAt: now
    };
    state.playlists.unshift(pl);
    saveState(state);
    res.status(200).json({
      success: true,
      playlist: pl,
      personalPlaylists: state.playlists.filter((p) => !p.isSystem && p.ownerId === vId)
    });
  });

  app.post('/api/media/playlists/:id/items', (req: Request, res: Response) => {
    const { viewerId, mediaId, action } = req.body as {
      viewerId?: string;
      mediaId?: string;
      action?: 'add' | 'remove';
    };
    const vId = String(viewerId || 'guest').slice(0, 80);
    const state = loadOrInitState();
    const pl = state.playlists.find((p) => p.id === req.params.id && !p.isSystem && p.ownerId === vId);
    if (!pl) {
      res.status(404).json({ error: 'Personal playlist not found.' });
      return;
    }
    if (!mediaId) {
      res.status(400).json({ error: 'mediaId is required.' });
      return;
    }
    const set = new Set(pl.mediaIds);
    if (action === 'remove') set.delete(mediaId);
    else set.add(mediaId);
    pl.mediaIds = Array.from(set);
    pl.updatedAt = new Date().toISOString();
    saveState(state);
    res.status(200).json({ success: true, playlist: pl });
  });

  // Unlock paid item via Media Registry (Fail-closed: requires verified payment, receipt, or admin auth)
  app.post('/api/media/unlock', async (req: Request, res: Response) => {
    const { viewerId, mediaId, paymentReference } = req.body as {
      viewerId?: string;
      mediaId?: string;
      paymentReference?: string;
    };
    if (!mediaId) {
      res.status(400).json({ error: 'mediaId is required.' });
      return;
    }
    const vId = String(viewerId || 'guest').slice(0, 80);
    const state = loadOrInitState();
    const item = state.items.find((m) => m.id === mediaId);
    if (!item) {
      res.status(404).json({ error: 'Media item not found.' });
      return;
    }

    const adminActor = extractVerifiedAdmin(req);
    if (item.isPaid && !adminActor) {
      let hasSettledReceipt = false;
      try {
        const expPath = getExplainerStateFilePath();
        if (fs.existsSync(expPath)) {
          const expData = JSON.parse(fs.readFileSync(expPath, 'utf-8')) as {
            purchases?: Array<{ viewerId?: string; itemId?: string; status?: string }>;
          };
          hasSettledReceipt = Boolean(
            expData.purchases?.some(
              (p) => p.viewerId === vId && p.itemId === mediaId && p.status === 'settled'
            )
          );
        }
      } catch {
        hasSettledReceipt = false;
      }

      if (!hasSettledReceipt) {
        const payCheck = await verifyPaystackTransactionServer({
          reference: String(paymentReference || ''),
          expectedAmountUsd: Math.max(1, Number(item.priceUsd || 19)),
          purpose: 'media_registry_unlock',
          targetId: item.id
        });
        if (!payCheck.verified) {
          res.status(payCheck.httpStatus || 402).json({
            error:
              payCheck.error ||
              'Verified payment receipt is required to unlock paid media.'
          });
          return;
        }
      }
    }

    const set = new Set(state.unlockedByViewer[vId] || []);
    set.add(mediaId);
    state.unlockedByViewer[vId] = Array.from(set);
    saveState(state);
    res.status(200).json({ success: true, unlockedItemIds: state.unlockedByViewer[vId] });
  });

  // =========================================================================
  // ADMIN MEDIA MANAGEMENT ROUTES (RBAC PROTECTED)
  // =========================================================================

  app.get('/api/media/admin/state', requireAdminAuth, (req: Request, res: Response) => {
    const state = loadOrInitState();
    syncExplainerVideosIntoMedia(state);
    const viewerId = String(req.query.viewerId || 'admin');
    res.status(200).json(buildAdminPayload(state, viewerId));
  });

  app.put('/api/media/admin/items/:id', requireAdminAuth, (req: Request, res: Response) => {
    const state = loadOrInitState();
    const idx = state.items.findIndex((m) => m.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Media item not found.' });
      return;
    }
    const cur = state.items[idx];
    const body = req.body as Partial<MediaRegistryItem>;
    state.items[idx] = {
      ...cur,
      title: typeof body.title === 'string' && body.title.trim() ? body.title.trim() : cur.title,
      subtitle: typeof body.subtitle === 'string' ? body.subtitle : cur.subtitle,
      description: typeof body.description === 'string' ? body.description : cur.description,
      moduleOrigin: body.moduleOrigin || cur.moduleOrigin,
      category: body.category || cur.category,
      accessTier: body.accessTier || cur.accessTier,
      isPaid: typeof body.isPaid === 'boolean' ? body.isPaid : cur.isPaid,
      priceUsd: typeof body.priceUsd === 'number' ? Math.max(0, body.priceUsd) : cur.priceUsd,
      isFeatured: typeof body.isFeatured === 'boolean' ? body.isFeatured : cur.isFeatured,
      thumbnailUrl: sanitizeAssetOrExternalUrl(body.thumbnailUrl, true) || cur.thumbnailUrl,
      updatedAt: new Date().toISOString()
    };
    saveState(state);
    res.status(200).json(buildAdminPayload(state, 'admin'));
  });

  app.post('/api/media/admin/items/:id/decision', requireAdminAuth, (req: Request, res: Response) => {
    const { decision } = req.body as { decision?: MediaApprovalStatus };
    if (!decision || !['draft', 'pending_approval', 'published', 'rejected', 'archived'].includes(decision)) {
      res.status(400).json({ error: 'Valid approval decision required.' });
      return;
    }
    const state = loadOrInitState();
    const item = state.items.find((m) => m.id === req.params.id);
    if (!item) {
      res.status(404).json({ error: 'Media item not found.' });
      return;
    }
    if (decision === 'published' && item.processingStatus !== 'ready') {
      res.status(409).json({
        error: `Cannot publish video while processing status is "${item.processingStatus}".`
      });
      return;
    }
    item.approvalStatus = decision;
    item.updatedAt = new Date().toISOString();
    if (decision === 'published' && !item.publishedAt) {
      item.publishedAt = item.updatedAt;
    }
    saveState(state);
    res.status(200).json(buildAdminPayload(state, 'admin'));
  });

  app.delete('/api/media/admin/items/:id', requireAdminAuth, (req: Request, res: Response) => {
    const state = loadOrInitState();
    const idx = state.items.findIndex((m) => m.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Media item not found.' });
      return;
    }
    const [removed] = state.items.splice(idx, 1);
    if (removed.storagePath && removed.storagePath.startsWith('/assets/uploads/media/')) {
      const f = resolveConfinedAssetFile(removed.storagePath);
      if (f && fs.existsSync(f)) {
        try {
          fs.unlinkSync(f);
        } catch {
          // Non-fatal unlink error
        }
      }
    }
    saveState(state);
    res.status(200).json(buildAdminPayload(state, 'admin'));
  });

  // AI Video Preparation Pipeline (real Gemini script/chapters/subtitles + honest synthesis status)
  app.post('/api/media/admin/ai-prepare', requireAdminAuth, async (req: Request, res: Response) => {
    const { topic, moduleOrigin, category } = req.body as {
      topic?: string;
      moduleOrigin?: MediaModuleOrigin;
      category?: string;
    };
    if (!topic?.trim()) {
      res.status(400).json({ error: 'Topic is required.' });
      return;
    }
    const synth = getExternalSynthesisConfig();
    if (!isGeminiConfigured()) {
      res.status(503).json({
        configured: false,
        externalVideoSynthesisConfigured: synth.configured,
        error: 'GEMINI_API_KEY is not configured in server environment.'
      });
      return;
    }

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Generate an educational video production blueprint in strict JSON for Billionaires AI Academy about: "${topic.trim()}".
JSON schema:
{
  "title": string,
  "subtitle": string,
  "description": string,
  "chapters": [{"title": string, "timestampSec": number}],
  "subtitles": [{"startSec": number, "endSec": number, "text": string}]
}`,
        config: { responseMimeType: 'application/json' }
      });

      const parsed = JSON.parse(response.text || '{}') as {
        title?: string;
        subtitle?: string;
        description?: string;
        chapters?: Array<{ title: string; timestampSec: number }>;
        subtitles?: MediaSubtitleCue[];
      };

      const cues: MediaSubtitleCue[] = Array.isArray(parsed.subtitles) ? parsed.subtitles : [];
      const subtitleTracks: MediaSubtitleTrack[] = cues.length
        ? [
            {
              languageCode: 'en',
              languageLabel: 'English (AI Scripted)',
              cues
            }
          ]
        : [];

      res.status(200).json({
        success: true,
        configured: true,
        externalVideoSynthesisConfigured: synth.configured,
        externalVideoSynthesisNote: synth.note,
        blueprint: {
          title: parsed.title || topic.trim(),
          subtitle: parsed.subtitle || 'AI Prepared Educational Script',
          description: parsed.description || '',
          moduleOrigin: moduleOrigin || 'academy',
          category: category || 'academy-courses',
          chapters: parsed.chapters || [],
          subtitles: subtitleTracks
        }
      });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'AI media preparation failed.'
      });
    }
  });
}
