import dns from 'dns/promises';
import net from 'net';
import { GoogleGenAI } from '@google/genai';
import {
  ACQUISITION_EXHIBITOR_INDUSTRIES,
  ACQUISITION_SPONSOR_SECTORS,
  OUTREACH_TYPE_LABELS,
  PARTICIPANT_AUDIENCE_ROLES,
  SPONSORSHIP_PACKAGE_TYPES
} from '../data/expoverseAcquisitionCatalog';
import { isGeminiConfigured, sanitizeAssetOrExternalUrl } from './adminAuthHelper';
import { recordSecuritySignal } from './aegisNexusEngine';
import { listGlobalProgrammes } from './expoverseDb';
import {
  buildProgrammeGapReports,
  completeAgentJobRun,
  createAgentJobRun,
  createCampaignPlanRecord,
  createOutreachDraft,
  createSponsorCommercialRecord,
  evaluateOutreachCompliance,
  failAgentJobRun,
  getAcquisitionAgent,
  getOutreachDraftById,
  getProspectById,
  listProspects,
  recordOutreachSendOutcome,
  updateProspectVerificationAndCuration,
  upsertDiscoveredProspect
} from './expoverseAcquisitionDb';
import type {
  AcquisitionAgentId,
  AcquisitionCampaignPlan,
  AcquisitionJobRun,
  AcquisitionProspect,
  AcquisitionProspectKind,
  CurationScoreBreakdown,
  OutreachCommunicationType,
  OutreachDraftRecord,
  ParticipantAudienceRole,
  ProspectVerificationStatus,
  SponsorCommercialRecord,
  SponsorshipPackageType
} from '../types/expoverseAcquisition';
import type { GlobalExhibitionProgramme } from '../types/expoverse';

// ============================================================================
// SSRF GUARD & SAFE PUBLIC ORGANIZATION WEBSITE INSPECTOR
// ============================================================================
function isPrivateOrReservedIp(ip: string): boolean {
  if (net.isIPv4(ip)) {
    const parts = ip.split('.').map(Number);
    if (parts.length !== 4 || parts.some((n) => Number.isNaN(n))) return true;
    const [a, b] = parts;
    if (a === 0 || a === 10 || a === 127) return true;
    if (a === 169 && b === 254) return true; // Cloud metadata & link-local
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a >= 224) return true; // Multicast / reserved
    return false;
  }
  if (net.isIPv6(ip)) {
    const low = ip.toLowerCase();
    if (low === '::1' || low === '::') return true;
    if (low.startsWith('fc') || low.startsWith('fd')) return true; // Unique local
    if (low.startsWith('fe80')) return true; // Link local
    if (low.startsWith('::ffff:')) {
      const mapped = low.replace('::ffff:', '');
      if (net.isIPv4(mapped)) return isPrivateOrReservedIp(mapped);
    }
    return false;
  }
  return true;
}

export async function validatePublicHttpUrlSsrfSafe(rawUrl: string): Promise<{
  safe: boolean;
  normalizedUrl?: string;
  reason?: string;
}> {
  const sanitized = sanitizeAssetOrExternalUrl(rawUrl, false);
  if (!sanitized) {
    return { safe: false, reason: 'URL must be a valid public http:// or https:// web address.' };
  }

  let parsed: URL;
  try {
    parsed = new URL(sanitized);
  } catch {
    return { safe: false, reason: 'Malformed URL.' };
  }

  const hostname = parsed.hostname.toLowerCase();
  if (
    hostname === 'localhost' ||
    hostname.endsWith('.localhost') ||
    hostname.endsWith('.local') ||
    hostname.endsWith('.internal') ||
    hostname === 'metadata.google.internal'
  ) {
    return { safe: false, reason: `Blocked private or internal hostname (${hostname}).` };
  }

  if (net.isIP(hostname) !== 0 && isPrivateOrReservedIp(hostname)) {
    return { safe: false, reason: `Blocked loopback/private IP literal (${hostname}).` };
  }

  try {
    const records = await dns.lookup(hostname, { all: true });
    if (!records || records.length === 0) {
      return { safe: false, reason: `DNS lookup returned no addresses for ${hostname}.` };
    }
    for (const rec of records) {
      if (isPrivateOrReservedIp(rec.address)) {
        return {
          safe: false,
          reason: `DNS resolved to private or metadata IP range (${rec.address}); blocked by SSRF policy.`
        };
      }
    }
  } catch {
    return { safe: false, reason: `Unable to resolve public DNS for ${hostname}.` };
  }

  return { safe: true, normalizedUrl: parsed.toString() };
}

export async function inspectPublicOrganizationWebsite(rawUrl: string): Promise<{
  ok: boolean;
  url: string;
  pageTitle?: string;
  metaDescription?: string;
  publicEmails?: string[];
  textSnippet?: string;
  error?: string;
  ssrfBlocked?: boolean;
}> {
  const check = await validatePublicHttpUrlSsrfSafe(rawUrl);
  if (!check.safe || !check.normalizedUrl) {
    return {
      ok: false,
      url: rawUrl,
      ssrfBlocked: true,
      error: check.reason || 'Blocked by SSRF validation.'
    };
  }

  try {
    const resp = await fetch(check.normalizedUrl, {
      method: 'GET',
      redirect: 'manual',
      headers: {
        'User-Agent': 'BAA-Expoverse-PublicResearchBot/1.0 (+https://billionairesai.academy)',
        Accept: 'text/html,application/xhtml+xml'
      },
      signal: AbortSignal.timeout(7000)
    });

    if (resp.status >= 300 && resp.status < 400) {
      return {
        ok: false,
        url: check.normalizedUrl,
        error: `Redirect (${resp.status}) not followed automatically by SSRF-strict inspector. Supply canonical destination URL.`
      };
    }

    if (!resp.ok) {
      return { ok: false, url: check.normalizedUrl, error: `HTTP status ${resp.status}` };
    }

    const html = (await resp.text()).slice(0, 120_000);
    const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
    const descMatch =
      html.match(/<meta[^>]*name=["']description["'][^>]*content=["']([\s\S]*?)["'][^>]*>/i) ||
      html.match(/<meta[^>]*content=["']([\s\S]*?)["'][^>]*name=["']description["'][^>]*>/i);

    const pageTitle = titleMatch ? titleMatch[1].replace(/\s+/g, ' ').trim().slice(0, 180) : '';
    const metaDescription = descMatch ? descMatch[1].replace(/\s+/g, ' ').trim().slice(0, 360) : '';

    // Strictly extract explicit public business mailto/contact emails on the public homepage
    const mailMatches = Array.from(html.matchAll(/mailto:([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/gi)).map(
      (m) => m[1].toLowerCase()
    );
    const strippedText = html
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 800);

    return {
      ok: true,
      url: check.normalizedUrl,
      pageTitle,
      metaDescription,
      publicEmails: Array.from(new Set(mailMatches)).slice(0, 3),
      textSnippet: strippedText
    };
  } catch (err) {
    return {
      ok: false,
      url: check.normalizedUrl,
      error: err instanceof Error ? err.message : 'Unable to reach public URL.'
    };
  }
}

// ============================================================================
// PROGRAMME MATCHING & TRANSPARENT CURATION ENGINE (OPPORTUNITY CURATOR AI)
// ============================================================================
export function matchProgrammesByKeywords(
  text: string,
  allProgrammes: GlobalExhibitionProgramme[],
  limit = 4
): string[] {
  const hay = text.toLowerCase();
  const tokens = hay
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length >= 3);

  const scored = allProgrammes.map((prog) => {
    const target = `${prog.title} ${prog.category} ${prog.shortDescription} ${prog.fullDescription}`.toLowerCase();
    let score = 0;
    for (const tok of tokens) {
      if (target.includes(tok)) {
        score += tok.length >= 6 ? 3 : 2;
      }
    }
    if (hay.includes('africa') && prog.slug.includes('africa')) score += 4;
    if ((hay.includes('ai') || hay.includes('agent')) && prog.slug.includes('ai')) score += 3;
    if ((hay.includes('blockchain') || hay.includes('web3') || hay.includes('token')) && prog.slug.includes('blockchain')) {
      score += 3;
    }
    return { slug: prog.slug, score };
  });

  scored.sort((a, b) => b.score - a.score);
  const matched = scored.filter((s) => s.score > 0).slice(0, limit).map((s) => s.slug);
  if (matched.length > 0) return matched;
  return allProgrammes.slice(0, Math.min(2, allProgrammes.length)).map((p) => p.slug);
}

const SUSPICIOUS_DOMAIN_MARKERS = ['bit.ly', 'tinyurl.com', 'free-money', 'guaranteed-roi', 'double-crypto', 'ponzi'];

export function evaluateProspectCuration(input: {
  organizationName: string;
  websiteUrl: string;
  country: string;
  industryOrCategory: string;
  productsOrServices: string;
  publicContactChannel: string;
  sourceUrls: string[];
  verificationStatus: ProspectVerificationStatus;
  prospectKind: AcquisitionProspectKind;
  matchedProgrammeSlugs: string[];
}): CurationScoreBreakdown {
  const flags: string[] = [];
  const lowerUrl = (input.websiteUrl || '').toLowerCase();
  const lowerProducts = (input.productsOrServices || '').toLowerCase();

  let risk = 10;
  if (!input.websiteUrl) {
    risk += 25;
    flags.push('Missing official organization website URL');
  } else if (SUSPICIOUS_DOMAIN_MARKERS.some((m) => lowerUrl.includes(m))) {
    risk += 55;
    flags.push('Suspicious URL shortener or high-risk domain indicator detected');
  }

  if (input.sourceUrls.length === 0) {
    risk += 20;
    flags.push('No public source evidence URL attached');
  }
  if (!input.publicContactChannel) {
    risk += 10;
    flags.push('No public business contact channel recorded yet');
  }
  if (input.verificationStatus === 'flagged_suspicious') {
    risk = Math.max(risk, 80);
    flags.push('Explicitly flagged for human Owner verification review');
  }
  if (lowerProducts.length < 15) {
    risk += 15;
    flags.push('Insufficient public product/service summary');
  }

  const industryKnown = ACQUISITION_EXHIBITOR_INDUSTRIES.some((ind) =>
    ind.toLowerCase().includes(input.industryOrCategory.toLowerCase().split(' ')[0] || '___')
  ) || ACQUISITION_SPONSOR_SECTORS.some((sec) =>
    sec.toLowerCase().includes(input.industryOrCategory.toLowerCase().split(' ')[0] || '___')
  );

  const industryRelevance = industryKnown ? 88 : 66;
  const productRelevance = Math.min(95, 50 + Math.min(45, Math.floor(lowerProducts.length / 4)));
  const innovationValue =
    /(ai|robot|quantum|semiconductor|blockchain|renewable|biotech|space|clean|fintech|autonomous)/i.test(
      `${input.industryOrCategory} ${input.productsOrServices}`
    )
      ? 86
      : 68;
  const institutionalCredibility =
    input.verificationStatus === 'human_verified'
      ? 92
      : input.verificationStatus === 'url_verified'
      ? 78
      : 54;
  const publicEvidenceQuality =
    input.sourceUrls.length >= 2 && input.websiteUrl
      ? 85
      : input.sourceUrls.length === 1 && input.websiteUrl
      ? 70
      : 42;
  const geographicRelevance = input.country ? 82 : 52;
  const potentialContribution = input.matchedProgrammeSlugs.length >= 2 ? 84 : 68;
  const sponsorshipSuitability =
    input.prospectKind === 'sponsor' ? 84 : input.prospectKind === 'partner' ? 76 : 62;

  const rawPositive =
    industryRelevance * 0.16 +
    productRelevance * 0.16 +
    innovationValue * 0.14 +
    institutionalCredibility * 0.14 +
    publicEvidenceQuality * 0.14 +
    geographicRelevance * 0.1 +
    potentialContribution * 0.08 +
    sponsorshipSuitability * 0.08;

  const overallScore = Math.max(5, Math.min(99, Math.round(rawPositive - risk * 0.35)));
  const confidenceLevel: CurationScoreBreakdown['confidenceLevel'] =
    risk >= 55 || input.verificationStatus === 'unverified'
      ? 'low'
      : input.verificationStatus === 'human_verified' || overallScore >= 78
      ? 'high'
      : 'medium';

  const rationale = [
    `Matched ${input.matchedProgrammeSlugs.length} exhibition programme(s) across ${input.industryOrCategory || 'general technology'}.`,
    `Public evidence score ${publicEvidenceQuality}/100; risk indicator ${risk}/100.`,
    'Advisory AI score only — final legitimacy and commercial approval require Owner human verification.'
  ].join(' ');

  return {
    industryRelevance,
    productRelevance,
    innovationValue,
    institutionalCredibility,
    publicEvidenceQuality,
    geographicRelevance,
    potentialContribution,
    sponsorshipSuitability,
    riskOrConflictIndicators: Math.min(100, risk),
    overallScore,
    confidenceLevel,
    rationale,
    flags,
    scoredAt: new Date().toISOString()
  };
}

// ============================================================================
// REAL DISCOVERY WORKFLOWS (GEMINI GOOGLE SEARCH GROUNDING OR PUBLIC URL INTAKE)
// ============================================================================
function getGeminiClient(): GoogleGenAI | null {
  if (!isGeminiConfigured()) return null;
  return new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY!.trim(),
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } }
  });
}

function estimateGeminiCostUsd(inputTokens: number, outputTokens: number): number {
  return Number((inputTokens * 0.0000003 + outputTokens * 0.0000012).toFixed(6));
}

export async function runDiscoveryAction(input: {
  agentId: 'exhibitor-scout' | 'sponsor-magnet-acq' | 'participant-scout';
  mode: 'gemini_search' | 'public_url_inspect' | 'operator_intake';
  industryOrSector: string;
  countryOrRegion: string;
  programmeSlug?: string;
  websiteUrl?: string;
  organizationName?: string;
  productsOrServices?: string;
  publicContactChannel?: string;
  sponsorshipType?: SponsorshipPackageType;
  actor: string;
}): Promise<{
  ok: boolean;
  blockedReason?: string;
  job: AcquisitionJobRun;
  prospects: AcquisitionProspect[];
  sponsorRecords: SponsorCommercialRecord[];
  duplicatesMerged: number;
}> {
  const agent = getAcquisitionAgent(input.agentId);
  if (!agent) {
    throw new Error('ACQUISITION_AGENT_NOT_FOUND');
  }
  if (agent.paused) {
    throw new Error(`ACQUISITION_AGENT_PAUSED:${agent.codeName}`);
  }

  const allProgrammes = listGlobalProgrammes(false);
  const targetProg = input.programmeSlug ? allProgrammes.find((p) => p.slug === input.programmeSlug) : undefined;
  const prospectKind: AcquisitionProspectKind =
    input.agentId === 'sponsor-magnet-acq' ? 'sponsor' : 'exhibitor';

  const job = createAgentJobRun({
    agentId: input.agentId,
    actionType: `${input.mode}:${input.industryOrSector}`,
    programmeSlug: targetProg?.slug || null,
    summary: `${agent.codeName} running ${input.mode} for ${input.industryOrSector}`
  });

  // MODE 1: SSRF-Safe Live Public Website Inspection
  if (input.mode === 'public_url_inspect') {
    const rawUrl = String(input.websiteUrl || '').trim();
    const inspection = await inspectPublicOrganizationWebsite(rawUrl);
    if (!inspection.ok) {
      if (inspection.ssrfBlocked) {
        recordSecuritySignal({
          endpoint: '/api/expoverse/owner/acquisition/discover',
          legion: 'SENTINEL',
          category: 'ssrf_probe',
          severity: 'high',
          indicators: ['ssrf_blocked_acquisition_url', rawUrl.slice(0, 120)],
          subjectIdentifier: input.actor
        });
      }
      const failedJob = failAgentJobRun({
        jobId: job.id,
        errorMessage: inspection.error || 'Public website inspection failed.'
      })!;
      return {
        ok: false,
        blockedReason: inspection.error,
        job: failedJob,
        prospects: [],
        sponsorRecords: [],
        duplicatesMerged: 0
      };
    }

    const derivedName =
      (input.organizationName || '').trim() ||
      (inspection.pageTitle ? inspection.pageTitle.split(/[|\-–]/)[0].trim() : new URL(inspection.url).hostname);
    const derivedServices =
      (input.productsOrServices || '').trim() ||
      inspection.metaDescription ||
      inspection.textSnippet?.slice(0, 260) ||
      `Public organization profile inspected at ${inspection.url}`;
    const contactChannel =
      (input.publicContactChannel || '').trim() || (inspection.publicEmails?.[0] || '');

    const matchedProgrammeSlugs = targetProg
      ? [targetProg.slug]
      : matchProgrammesByKeywords(`${input.industryOrSector} ${derivedServices}`, allProgrammes, 3);

    const scores = evaluateProspectCuration({
      organizationName: derivedName,
      websiteUrl: inspection.url,
      country: input.countryOrRegion || 'Global',
      industryOrCategory: input.industryOrSector,
      productsOrServices: derivedServices,
      publicContactChannel: contactChannel,
      sourceUrls: [inspection.url],
      verificationStatus: 'url_verified',
      prospectKind,
      matchedProgrammeSlugs
    });

    const saved = upsertDiscoveredProspect({
      prospectKind,
      organizationName: derivedName,
      websiteUrl: inspection.url,
      country: input.countryOrRegion || 'Global',
      cityOrLocation: '',
      industryOrCategory: input.industryOrSector,
      productsOrServices: derivedServices,
      researchOrFocusArea: targetProg?.title || input.industryOrSector,
      publicContactChannel: contactChannel,
      sourceUrls: [inspection.url],
      discoveryMethod: 'ssrf_public_url_inspection',
      matchedProgrammeSlugs,
      suggestedBoothCategory: input.industryOrSector,
      sponsorshipFitType: input.sponsorshipType || (prospectKind === 'sponsor' ? 'Technology Sponsorship' : ''),
      suitabilityAssessment: scores.rationale,
      verificationStatus: 'url_verified',
      curationScores: scores,
      createdByAgent: input.agentId,
      actor: input.actor
    });

    const sponsorRecords: SponsorCommercialRecord[] = [];
    if (prospectKind === 'sponsor') {
      sponsorRecords.push(
        createSponsorCommercialRecord({
          prospectId: saved.prospect.id,
          organizationName: saved.prospect.organizationName,
          sponsorSectorCategory: input.industryOrSector,
          recommendedTier: input.sponsorshipType || 'Technology Sponsorship',
          targetProgrammeSlug: matchedProgrammeSlugs[0] || '',
          fitAssessment: scores.rationale,
          proposedScopeSummary: `Prospective ${input.sponsorshipType || 'Technology Sponsorship'} discussion subject to Owner review.`,
          actor: input.actor
        })
      );
    }

    const doneJob = completeAgentJobRun({
      jobId: job.id,
      summary: `Inspected public site ${inspection.url} for "${saved.prospect.organizationName}" (score ${scores.overallScore}/100).`,
      result: { prospectId: saved.prospect.id, duplicateDetected: saved.duplicateDetected }
    })!;

    return {
      ok: true,
      job: doneJob,
      prospects: [saved.prospect],
      sponsorRecords,
      duplicatesMerged: saved.duplicateDetected ? 1 : 0
    };
  }

  // MODE 2: Owner-Verified / Partner Directory Structured Intake
  if (input.mode === 'operator_intake') {
    const orgName = String(input.organizationName || '').trim();
    if (!orgName) {
      const failed = failAgentJobRun({
        jobId: job.id,
        errorMessage: 'Organization name is required for verified intake.'
      })!;
      return {
        ok: false,
        blockedReason: 'Organization name is required.',
        job: failed,
        prospects: [],
        sponsorRecords: [],
        duplicatesMerged: 0
      };
    }

    let safeUrl = '';
    if (input.websiteUrl?.trim()) {
      const urlCheck = await validatePublicHttpUrlSsrfSafe(input.websiteUrl);
      if (!urlCheck.safe) {
        const failed = failAgentJobRun({
          jobId: job.id,
          errorMessage: urlCheck.reason || 'Invalid or unsafe URL.'
        })!;
        return {
          ok: false,
          blockedReason: urlCheck.reason,
          job: failed,
          prospects: [],
          sponsorRecords: [],
          duplicatesMerged: 0
        };
      }
      safeUrl = urlCheck.normalizedUrl!;
    }

    const matchedProgrammeSlugs = targetProg
      ? [targetProg.slug]
      : matchProgrammesByKeywords(
          `${input.industryOrSector} ${input.productsOrServices || ''}`,
          allProgrammes,
          3
        );
    const verificationStatus: ProspectVerificationStatus = safeUrl ? 'url_verified' : 'unverified';
    const scores = evaluateProspectCuration({
      organizationName: orgName,
      websiteUrl: safeUrl,
      country: input.countryOrRegion || 'Global',
      industryOrCategory: input.industryOrSector,
      productsOrServices: input.productsOrServices || input.industryOrSector,
      publicContactChannel: input.publicContactChannel || '',
      sourceUrls: safeUrl ? [safeUrl] : [],
      verificationStatus,
      prospectKind,
      matchedProgrammeSlugs
    });

    const saved = upsertDiscoveredProspect({
      prospectKind,
      organizationName: orgName,
      websiteUrl: safeUrl,
      country: input.countryOrRegion || 'Global',
      cityOrLocation: '',
      industryOrCategory: input.industryOrSector,
      productsOrServices: input.productsOrServices || input.industryOrSector,
      researchOrFocusArea: targetProg?.title || input.industryOrSector,
      publicContactChannel: input.publicContactChannel || '',
      sourceUrls: safeUrl ? [safeUrl] : [],
      discoveryMethod: 'owner_verified_intake',
      matchedProgrammeSlugs,
      suggestedBoothCategory: input.industryOrSector,
      sponsorshipFitType: input.sponsorshipType || (prospectKind === 'sponsor' ? 'Gold Sponsorship' : ''),
      suitabilityAssessment: scores.rationale,
      verificationStatus,
      curationScores: scores,
      createdByAgent: input.agentId,
      actor: input.actor
    });

    const sponsorRecords: SponsorCommercialRecord[] = [];
    if (prospectKind === 'sponsor') {
      sponsorRecords.push(
        createSponsorCommercialRecord({
          prospectId: saved.prospect.id,
          organizationName: saved.prospect.organizationName,
          sponsorSectorCategory: input.industryOrSector,
          recommendedTier: input.sponsorshipType || 'Gold Sponsorship',
          targetProgrammeSlug: matchedProgrammeSlugs[0] || '',
          fitAssessment: scores.rationale,
          proposedScopeSummary: `Prospective ${input.sponsorshipType || 'Gold Sponsorship'} assessment pending Owner sign-off.`,
          actor: input.actor
        })
      );
    }

    const doneJob = completeAgentJobRun({
      jobId: job.id,
      summary: `Registered verified intake prospect "${saved.prospect.organizationName}".`,
      result: { prospectId: saved.prospect.id, duplicateDetected: saved.duplicateDetected }
    })!;

    return {
      ok: true,
      job: doneJob,
      prospects: [saved.prospect],
      sponsorRecords,
      duplicatesMerged: saved.duplicateDetected ? 1 : 0
    };
  }

  // MODE 3: Real Web Search Discovery via Gemini Search Grounding (Fail-closed when unconfigured — ZERO fabrication!)
  const ai = getGeminiClient();
  if (!ai) {
    const failedJob = failAgentJobRun({
      jobId: job.id,
      errorMessage:
        'GEMINI_API_KEY is not configured on the server. Live web search discovery is blocked rather than fabricating sample companies.'
    })!;
    return {
      ok: false,
      blockedReason:
        'GEMINI_API_KEY is not configured on the server. Configure GEMINI_API_KEY for live Google Search grounding, or use Public URL Inspection / Verified Intake.',
      job: failedJob,
      prospects: [],
      sponsorRecords: [],
      duplicatesMerged: 0
    };
  }

  try {
    const prompt = [
      `Use Google Search to identify up to 4 real, publicly established organizations operating in "${input.industryOrSector}" in "${input.countryOrRegion || 'Global'}".`,
      targetProg
        ? `They should be relevant as prospective ${prospectKind}s for "${targetProg.title}" (${targetProg.shortDescription}).`
        : `They should be relevant to global technology, infrastructure, academic, or innovation exhibitions.`,
      'Collect strictly public business information: organizationName, officialWebsite, country, cityOrLocation, productsOrServices, publicContactChannel (only if publicly listed, otherwise empty string), and concise suitabilityReason.',
      'Return ONLY a JSON array of objects with those keys. Never invent organizations or emails.'
    ].join('\n');

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }]
      }
    });

    const inputTokens = Number(response.usageMetadata?.promptTokenCount || 0);
    const outputTokens = Number(response.usageMetadata?.candidatesTokenCount || 0);
    const estimatedCostUsd = estimateGeminiCostUsd(inputTokens, outputTokens);

    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    const groundingUrls = chunks
      .map((c) => c.web?.uri)
      .filter((u): u is string => Boolean(u && u.startsWith('http')));

    const raw = (response.text || '').trim().replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
    const parsed = JSON.parse(raw) as Array<{
      organizationName?: string;
      officialWebsite?: string;
      country?: string;
      cityOrLocation?: string;
      productsOrServices?: string;
      publicContactChannel?: string;
      suitabilityReason?: string;
    }>;

    if (!Array.isArray(parsed) || groundingUrls.length === 0) {
      const failedJob = failAgentJobRun({
        jobId: job.id,
        apiCalls: 1,
        inputTokens,
        outputTokens,
        estimatedCostUsd,
        errorMessage: 'Search grounding returned no verifiable web sources or invalid structure.'
      })!;
      return {
        ok: false,
        blockedReason: 'Search grounding returned insufficient verifiable source URLs.',
        job: failedJob,
        prospects: [],
        sponsorRecords: [],
        duplicatesMerged: 0
      };
    }

    const savedProspects: AcquisitionProspect[] = [];
    const savedSponsors: SponsorCommercialRecord[] = [];
    let duplicatesMerged = 0;

    for (const item of parsed.slice(0, 4)) {
      const name = String(item.organizationName || '').trim();
      const site = sanitizeAssetOrExternalUrl(item.officialWebsite, false) || '';
      if (!name || !site) continue;

      const matchedSlugs = targetProg
        ? [targetProg.slug]
        : matchProgrammesByKeywords(`${input.industryOrSector} ${item.productsOrServices || ''}`, allProgrammes, 3);
      const sourceUrls = Array.from(new Set([site, ...groundingUrls.slice(0, 3)]));
      const scores = evaluateProspectCuration({
        organizationName: name,
        websiteUrl: site,
        country: String(item.country || input.countryOrRegion || ''),
        industryOrCategory: input.industryOrSector,
        productsOrServices: String(item.productsOrServices || ''),
        publicContactChannel: String(item.publicContactChannel || ''),
        sourceUrls,
        verificationStatus: 'url_verified',
        prospectKind,
        matchedProgrammeSlugs: matchedSlugs
      });

      const saved = upsertDiscoveredProspect({
        prospectKind,
        organizationName: name,
        websiteUrl: site,
        country: String(item.country || input.countryOrRegion || ''),
        cityOrLocation: String(item.cityOrLocation || ''),
        industryOrCategory: input.industryOrSector,
        productsOrServices: String(item.productsOrServices || ''),
        researchOrFocusArea: targetProg?.title || input.industryOrSector,
        publicContactChannel: String(item.publicContactChannel || ''),
        sourceUrls,
        discoveryMethod: 'gemini_web_search_grounding',
        matchedProgrammeSlugs: matchedSlugs,
        suggestedBoothCategory: input.industryOrSector,
        sponsorshipFitType: input.sponsorshipType || (prospectKind === 'sponsor' ? 'Technology Sponsorship' : ''),
        suitabilityAssessment: String(item.suitabilityReason || scores.rationale),
        verificationStatus: 'url_verified',
        curationScores: scores,
        createdByAgent: input.agentId,
        actor: input.actor
      });

      if (saved.duplicateDetected) duplicatesMerged += 1;
      savedProspects.push(saved.prospect);

      if (prospectKind === 'sponsor') {
        savedSponsors.push(
          createSponsorCommercialRecord({
            prospectId: saved.prospect.id,
            organizationName: saved.prospect.organizationName,
            sponsorSectorCategory: input.industryOrSector,
            recommendedTier: input.sponsorshipType || 'Technology Sponsorship',
            targetProgrammeSlug: matchedSlugs[0] || '',
            fitAssessment: String(item.suitabilityReason || scores.rationale),
            proposedScopeSummary: `Prospective ${input.sponsorshipType || 'Technology Sponsorship'} proposal drafted for Owner review.`,
            actor: input.actor
          })
        );
      }
    }

    const doneJob = completeAgentJobRun({
      jobId: job.id,
      summary: `Grounded search discovered/merged ${savedProspects.length} organizations in ${input.industryOrSector}.`,
      result: { count: savedProspects.length, duplicatesMerged, groundingUrlsCount: groundingUrls.length },
      apiCalls: 1,
      inputTokens,
      outputTokens,
      estimatedCostUsd
    })!;

    return {
      ok: true,
      job: doneJob,
      prospects: savedProspects,
      sponsorRecords: savedSponsors,
      duplicatesMerged
    };
  } catch (err) {
    const failedJob = failAgentJobRun({
      jobId: job.id,
      apiCalls: 1,
      errorMessage: err instanceof Error ? err.message : 'Gemini search grounding failed.'
    })!;
    return {
      ok: false,
      blockedReason: failedJob.errorMessage || 'Discovery failed.',
      job: failedJob,
      prospects: [],
      sponsorRecords: [],
      duplicatesMerged: 0
    };
  }
}

// ============================================================================
// PARTICIPANT PROGRAMME RECOMMENDATIONS (GLOBAL PARTICIPANT SCOUT AI)
// ============================================================================
export function computeParticipantRecommendations(input: {
  audienceRole: ParticipantAudienceRole;
  interests: string[];
}): {
  recommendedProgrammes: GlobalExhibitionProgramme[];
  statusDisclaimer: string;
} {
  const all = listGlobalProgrammes(false);
  const query = `${input.audienceRole} ${input.interests.join(' ')}`;
  const slugs = matchProgrammesByKeywords(query, all, 5);
  const bySlug = new Map(all.map((p) => [p.slug, p]));
  const recommendedProgrammes = slugs
    .map((s) => bySlug.get(s))
    .filter((p): p is GlobalExhibitionProgramme => Boolean(p));

  return {
    recommendedProgrammes,
    statusDisclaimer:
      'All programmes marked Coming Soon represent future global editions. Submitting a participant pass or proposal records your pre-launch alert & review preference only — not a confirmed venue seat.'
  };
}

// ============================================================================
// OUTREACH INTELLIGENCE (RELATIONSHIP BUILDER AI + PRE-SEND GATES)
// ============================================================================
export async function generateTailoredOutreachDraft(input: {
  prospectId: string;
  programmeSlug: string;
  communicationType: OutreachCommunicationType;
  recipientEmail?: string;
  actor: string;
}): Promise<{ ok: boolean; draft?: OutreachDraftRecord; error?: string; job: AcquisitionJobRun }> {
  const agent = getAcquisitionAgent('relationship-builder');
  if (!agent) throw new Error('RELATIONSHIP BUILDER AI missing.');
  if (agent.paused) {
    throw new Error('ACQUISITION_AGENT_PAUSED:RELATIONSHIP BUILDER AI');
  }

  const prospect = getProspectById(input.prospectId);
  if (!prospect) {
    throw new Error('Prospect not found.');
  }

  const targetEmail = (input.recipientEmail || prospect.publicContactChannel || '').trim().toLowerCase();
  const programme =
    listGlobalProgrammes(false).find((p) => p.slug === input.programmeSlug) ||
    listGlobalProgrammes(false)[0];

  const job = createAgentJobRun({
    agentId: 'relationship-builder',
    actionType: `draft_outreach:${input.communicationType}`,
    programmeSlug: programme.slug,
    requiresOwnerApproval: true,
    summary: `Drafting ${OUTREACH_TYPE_LABELS[input.communicationType]} for ${prospect.organizationName}`
  });

  if (!targetEmail || !targetEmail.includes('@')) {
    const failed = failAgentJobRun({
      jobId: job.id,
      errorMessage: 'No valid public or consented business email channel recorded for this organization.'
    })!;
    return {
      ok: false,
      error: 'A public or consented business email address is required before drafting outreach.',
      job: failed
    };
  }

  const typeLabel = OUTREACH_TYPE_LABELS[input.communicationType];
  let subject = `${programme.title} — ${typeLabel} for ${prospect.organizationName}`;
  let bodyText = [
    `Dear ${prospect.organizationName} Partnerships & Innovation Team,`,
    '',
    `We are writing from Billionaires AI Academy & Africa Blockchain University (BAA EXPOVERSE) regarding our upcoming global programme: ${programme.title} (Current Status: Coming Soon).`,
    '',
    `Why we reached out: Your work in ${prospect.industryOrCategory || 'emerging technology'} (${prospect.productsOrServices.slice(0, 180) || 'public technical showcase'}) aligns directly with this exhibition track.`,
    '',
    `Invitation Type: ${typeLabel}. We invite your team to review our Coming Soon programme roadmap, indicate exhibitor/sponsor/speaker interest, or opt out immediately if this topic is not relevant.`,
    '',
    'Respectfully,',
    'BAA EXPOVERSE Global Programme Desk',
    'autonomousagentscommerce@gmail.com | Reply or use the BAA EXPOVERSE opt-out link anytime to stop notices.'
  ].join('\n');

  let apiCalls = 0;
  let inTok = 0;
  let outTok = 0;
  let cost = 0;

  const ai = getGeminiClient();
  if (ai) {
    try {
      const prompt = [
        `Compose a concise, respectful, factual B2B outreach message (${typeLabel}) from BAA EXPOVERSE.`,
        `Recipient Organization: ${prospect.organizationName} (${prospect.country})`,
        `Industry & Public Focus: ${prospect.industryOrCategory} — ${prospect.productsOrServices}`,
        `Exact Target Programme: ${programme.title} (Status: ${programme.status} — explicitly mention Coming Soon status and do NOT pretend confirmed dates or prior meetings).`,
        'Return JSON only: { "subject": string, "bodyText": string }. Include a clear opt-out line at the bottom.'
      ].join('\n');

      const resp = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt
      });
      apiCalls = 1;
      inTok = Number(resp.usageMetadata?.promptTokenCount || 0);
      outTok = Number(resp.usageMetadata?.candidatesTokenCount || 0);
      cost = estimateGeminiCostUsd(inTok, outTok);

      const cleaned = (resp.text || '').trim().replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
      const parsed = JSON.parse(cleaned) as { subject?: string; bodyText?: string };
      if (parsed.subject) subject = String(parsed.subject).slice(0, 160);
      if (parsed.bodyText) bodyText = String(parsed.bodyText).slice(0, 3500);
    } catch {
      // Fall back gracefully to verified structured template
    }
  }

  const draft = createOutreachDraft({
    prospectId: prospect.id,
    recipientEmail: targetEmail,
    recipientOrg: prospect.organizationName,
    communicationType: input.communicationType,
    programmeSlug: programme.slug,
    programmeTitle: programme.title,
    subject,
    bodyText,
    rationale: `Aligned ${prospect.industryOrCategory} capabilities with ${programme.title}.`,
    consentBasis:
      prospect.discoveryMethod === 'inbound_participant_registration'
        ? 'Explicit inbound user request'
        : 'Public organizational B2B partnership enquiry pending Owner review',
    createdByAgent: 'relationship-builder'
  });

  const doneJob = completeAgentJobRun({
    jobId: job.id,
    summary: `Prepared ${typeLabel} draft ${draft.id} awaiting Owner approval.`,
    result: { draftId: draft.id, complianceSnapshot: draft.complianceChecks },
    apiCalls,
    inputTokens: inTok,
    outputTokens: outTok,
    estimatedCostUsd: cost
  })!;

  return { ok: true, draft, job: doneJob };
}

export async function dispatchOwnerApprovedOutreach(input: {
  draftId: string;
  actor: string;
}): Promise<{ ok: boolean; draft: OutreachDraftRecord; error?: string }> {
  const existing = getOutreachDraftById(input.draftId);
  if (!existing) {
    throw new Error('Outreach draft not found.');
  }

  const liveChecks = evaluateOutreachCompliance({
    recipientEmail: existing.recipientEmail,
    ownerApproved: existing.ownerApprovalStatus === 'approved',
    programmeSlug: existing.programmeSlug
  });

  if (!liveChecks.passedAllPreSendChecks) {
    const reasons: string[] = [];
    if (!liveChecks.ownerApproved) reasons.push('Owner approval required');
    if (!liveChecks.notOnSuppressionList) reasons.push('Recipient is on suppression/opt-out list');
    if (!liveChecks.notDuplicateRecentSend) reasons.push('Duplicate recent outreach within 14 days blocked');
    if (!liveChecks.withinRateCap) reasons.push('Hourly send rate cap reached');
    if (!liveChecks.hasPublicOrConsentedContact) reasons.push('Invalid contact email');

    if (!liveChecks.notOnSuppressionList) {
      recordSecuritySignal({
        endpoint: '/api/expoverse/owner/acquisition/outreach/send',
        legion: 'TITAN',
        category: 'unauthorised_admin_access',
        severity: 'medium',
        indicators: ['blocked_send_to_opted_out_recipient', existing.recipientEmail],
        subjectIdentifier: input.actor
      });
    }

    const updated = recordOutreachSendOutcome({
      draftId: existing.id,
      sendStatus: 'blocked_compliance',
      complianceChecks: liveChecks,
      errorMessage: reasons.join('; '),
      actor: input.actor
    })!;

    return { ok: false, draft: updated, error: reasons.join('; ') };
  }

  const resendKey = process.env.RESEND_API_KEY?.trim();
  if (!resendKey) {
    const updated = recordOutreachSendOutcome({
      draftId: existing.id,
      sendStatus: 'blocked_no_email_provider',
      complianceChecks: liveChecks,
      errorMessage: 'RESEND_API_KEY is not configured on the server; email delivery disabled.',
      actor: input.actor
    })!;
    return {
      ok: false,
      draft: updated,
      error: 'RESEND_API_KEY is not configured on the server. Outbound dispatch cannot proceed without a real provider.'
    };
  }

  const fromEmail =
    process.env.EXPOVERSE_OUTREACH_FROM?.trim() || 'BAA EXPOVERSE <onboarding@resend.dev>';

  try {
    const resp = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [existing.recipientEmail],
        subject: existing.subject,
        text: existing.bodyText
      })
    });
    const data = (await resp.json()) as { id?: string; message?: string; error?: string };
    if (!resp.ok || !data.id) {
      const updated = recordOutreachSendOutcome({
        draftId: existing.id,
        sendStatus: 'failed',
        complianceChecks: liveChecks,
        errorMessage: data?.message || data?.error || `Resend returned HTTP ${resp.status}`,
        actor: input.actor
      })!;
      return { ok: false, draft: updated, error: updated.sendError || 'Email send failed.' };
    }

    const updated = recordOutreachSendOutcome({
      draftId: existing.id,
      sendStatus: 'sent_via_resend',
      complianceChecks: liveChecks,
      providerMessageId: data.id,
      actor: input.actor
    })!;
    return { ok: true, draft: updated };
  } catch (err) {
    const updated = recordOutreachSendOutcome({
      draftId: existing.id,
      sendStatus: 'failed',
      complianceChecks: liveChecks,
      errorMessage: err instanceof Error ? err.message : 'Outbound email request failed.',
      actor: input.actor
    })!;
    return { ok: false, draft: updated, error: updated.sendError || 'Outbound email request failed.' };
  }
}

// ============================================================================
// SOVEREIGN CAMPAIGN PLANNER (EXPO GROWTH SOVEREIGN AI)
// ============================================================================
export function runSovereignCoveragePlanner(input: {
  programmeSlug?: string;
  actor: string;
}): {
  campaign: AcquisitionCampaignPlan;
  job: AcquisitionJobRun;
  gapSummary: ReturnType<typeof buildProgrammeGapReports>;
} {
  const agent = getAcquisitionAgent('expo-growth-sovereign');
  if (!agent) throw new Error('EXPO GROWTH SOVEREIGN AI not found.');
  if (agent.paused) {
    throw new Error('ACQUISITION_AGENT_PAUSED:EXPO GROWTH SOVEREIGN AI');
  }

  const job = createAgentJobRun({
    agentId: 'expo-growth-sovereign',
    actionType: 'analyze_coverage_and_plan_campaign',
    programmeSlug: input.programmeSlug || null,
    requiresOwnerApproval: true,
    summary: 'Analyzing live 24-programme coverage gaps and generating Owner-gated campaign plan.'
  });

  const gaps = buildProgrammeGapReports();
  const targetGap =
    (input.programmeSlug ? gaps.find((g) => g.programmeSlug === input.programmeSlug) : undefined) ||
    [...gaps].sort((a, b) => a.totalProspects - b.totalProspects)[0] ||
    gaps[0];

  const targetIndustries =
    targetGap.uncoveredIndustries.length > 0
      ? targetGap.uncoveredIndustries.slice(0, 4)
      : [...ACQUISITION_EXHIBITOR_INDUSTRIES.slice(0, 4)];

  const targetSponsorTypes: SponsorshipPackageType[] = [
    SPONSORSHIP_PACKAGE_TYPES[4], // Technology Sponsorship
    SPONSORSHIP_PACKAGE_TYPES[5], // Innovation Pavilion Sponsorship
    SPONSORSHIP_PACKAGE_TYPES[8] // Education Sponsorship
  ];

  const targetCountries = ['Nigeria', 'Kenya', 'South Africa', 'United Kingdom', 'Singapore', 'United States'];

  const rationale = [
    `Live database audit of ${targetGap.programmeTitle}: ${targetGap.totalProspects} total prospects (${targetGap.exhibitorProspects} exhibitors, ${targetGap.sponsorProspects} sponsor candidates, ${targetGap.signedSponsors} signed sponsors, ${targetGap.participantLeads} participant alert leads, ${targetGap.countriesCoveredCount} countries covered).`,
    `Recommends prioritized scout sweeps across uncovered sectors (${targetIndustries.join(', ')}) while holding Coming Soon programme governance under Owner control.`
  ].join(' ');

  const campaign = createCampaignPlanRecord({
    title: `${targetGap.programmeTitle} — Global Expansion Plan`,
    programmeSlug: targetGap.programmeSlug,
    programmeTitle: targetGap.programmeTitle,
    targetKinds: ['exhibitor', 'sponsor', 'participant'],
    targetIndustries,
    targetCountries,
    targetSponsorTypes,
    targetParticipantRoles: PARTICIPANT_AUDIENCE_ROLES.slice(0, 6),
    assignedAgents: [
      'exhibitor-scout',
      'sponsor-magnet-acq',
      'participant-scout',
      'opportunity-curator',
      'relationship-builder'
    ],
    rationale,
    recommendedDailyOutreachCap: 15,
    actor: input.actor
  });

  const doneJob = completeAgentJobRun({
    jobId: job.id,
    summary: `Proposed Owner-gated campaign "${campaign.title}" based on live gap audit.`,
    result: { campaignId: campaign.id, targetProgrammeSlug: targetGap.programmeSlug }
  })!;

  return { campaign, job: doneJob, gapSummary: gaps };
}

export function rescoreProspectWithCurator(prospectId: string, actor: string): {
  prospect: AcquisitionProspect;
  job: AcquisitionJobRun;
} {
  const agent = getAcquisitionAgent('opportunity-curator');
  if (!agent) throw new Error('OPPORTUNITY CURATOR AI not found.');
  if (agent.paused) throw new Error('ACQUISITION_AGENT_PAUSED:OPPORTUNITY CURATOR AI');

  const prospect = getProspectById(prospectId);
  if (!prospect) throw new Error('Prospect not found.');

  const job = createAgentJobRun({
    agentId: 'opportunity-curator',
    actionType: 'rescore_prospect',
    programmeSlug: prospect.matchedProgrammeSlugs[0] || null,
    summary: `Re-evaluating ${prospect.organizationName}`
  });

  const scores = evaluateProspectCuration({
    organizationName: prospect.organizationName,
    websiteUrl: prospect.websiteUrl,
    country: prospect.country,
    industryOrCategory: prospect.industryOrCategory,
    productsOrServices: prospect.productsOrServices,
    publicContactChannel: prospect.publicContactChannel,
    sourceUrls: prospect.sourceUrls,
    verificationStatus: prospect.verificationStatus,
    prospectKind: prospect.prospectKind,
    matchedProgrammeSlugs: prospect.matchedProgrammeSlugs
  });

  const updated = updateProspectVerificationAndCuration({
    prospectId: prospect.id,
    verificationStatus:
      scores.riskOrConflictIndicators >= 65 && prospect.verificationStatus !== 'human_verified'
        ? 'flagged_suspicious'
        : prospect.verificationStatus,
    curationScores: scores,
    actor,
    note: `OPPORTUNITY CURATOR AI scored ${scores.overallScore}/100 (confidence ${scores.confidenceLevel})`
  })!;

  const doneJob = completeAgentJobRun({
    jobId: job.id,
    summary: `Scored ${prospect.organizationName} at ${scores.overallScore}/100 (risk ${scores.riskOrConflictIndicators}/100).`,
    result: scores
  })!;

  return { prospect: updated, job: doneJob };
}

export function listAllAcquisitionIndustryChoices() {
  return {
    exhibitorIndustries: [...ACQUISITION_EXHIBITOR_INDUSTRIES],
    sponsorSectors: [...ACQUISITION_SPONSOR_SECTORS],
    sponsorshipPackageTypes: [...SPONSORSHIP_PACKAGE_TYPES],
    participantRoles: [...PARTICIPANT_AUDIENCE_ROLES],
    allProspectCount: listProspects().length
  };
}
