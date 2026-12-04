import React, { useEffect, useRef, useState } from 'react';
import { Maximize2, PictureInPicture2, ZoomIn, ZoomOut, RotateCcw } from 'lucide-react';
import { SupportedLanguage } from './LanguageChip';

export type VisualInfographicKind =
  | 'royalty_donut'
  | 'agent_pipeline'
  | 'multilingual_globe'
  | 'escrow_bar_shield'
  | 'hydro_mesh_cluster'
  | 'kyc_zero_pii_flow';

export type SmartboardMotionFx =
  | 'hydro_flow'
  | 'sensor_beacon'
  | 'server_pulse'
  | 'hub_arcs'
  | 'vault_orbit'
  | 'scan_beam'
  | 'person_spotlight'
  | 'default_sweep';

export interface CustomTopicSlideOverride {
  url: string;
  caption: string;
  tag?: string;
  motionFx?: SmartboardMotionFx;
}

export interface PreviewChapter {
  title: string;
  keyPoint: string;
  spokenScript: string;
  boardLines: string[];
  classQuestion: string;
  codeOrFormula: string;
  highlightMetric: string;
  visualType?: VisualInfographicKind;
  slideImages?: string[];
  slideCaptions?: string[];
}

export interface TutorProfileInfo {
  id: string;
  name: string;
  gender: 'female' | 'male';
  role: string;
  department: string;
  stagePhotoUrl: string;
  bio: string;
  credentials: string[];
  languagesSpoken: string;
  rating: string;
  totalStudentsTaught: number;
}

export interface LivePreviewClassSession {
  id: string;
  title: string;
  topicTag: string;
  category: string;
  tutorProfile: TutorProfileInfo;
  coHostDeanName: string;
  coHostDeanRole: string;
  durationSec: number;
  humanStudentsCount: number;
  aiStudentsCount: number;
  chapters: PreviewChapter[];
}

export interface ActiveQuestionSpotlight {
  studentName: string;
  city: string;
  studentType: 'Human Student' | 'AI Student';
  question: string;
  tutorAnswer: string;
  visualType?: VisualInfographicKind;
  slideImage?: string;
}

interface InternalLiveClassVideoStageProps {
  session: LivePreviewClassSession;
  tutorGender: 'female' | 'male';
  language: SupportedLanguage;
  activeSpeechText: string;
  isPlaying: boolean;
  isMuted: boolean;
  isSpeakingAudio: boolean;
  speechBoundaryTick: number;
  elapsedSec: number;
  tutorAskingClass: boolean;
  raisedHandSeatIndices: number[];
  activeSpotlight: ActiveQuestionSpotlight | null;
  activeSlideIndex?: number;
  customTopicSlide?: CustomTopicSlideOverride | null;
  zoomScale?: number;
  zoomPan?: { x: number; y: number };
  onZoomChange?: (nextZoom: number) => void;
  onPanChange?: (nextPan: { x: number; y: number }) => void;
  onCanvasReady?: (canvas: HTMLCanvasElement | null) => void;
  onTogglePlay: () => void;
}

interface FacialRigCalibration {
  mouthNormX: number;
  mouthNormY: number;
  mouthNormW: number;
  mouthNormH: number;
  maxJawDropFrac: number;
  eyeLeftNormX: number;
  eyeRightNormX: number;
  eyeNormY: number;
  eyeRadiusFrac: number;
  skinHex: string;
  shoeBottomFrac?: number;
}

export interface CulturalTutorAttireInfo {
  language: SupportedLanguage;
  countryLabel: string;
  flag: string;
  attireTitle: string;
  cutoutPath?: string;
  stoleColors?: [string, string, string];
}

export const CULTURAL_TUTOR_ATTIRES: Record<SupportedLanguage, CulturalTutorAttireInfo> = {
  en: {
    language: 'en',
    countryLabel: 'United Kingdom / Commonwealth',
    flag: '🇬🇧',
    attireTitle: 'British Royal Blue & Gold Academic Stole Attire',
    stoleColors: ['#1e3a8a', '#dc2626', '#FFD700']
  },
  sw: {
    language: 'sw',
    countryLabel: 'East Africa (Kenya & Tanzania)',
    flag: '🇰🇪',
    attireTitle: 'Swahili Emerald Kitenge Dashiki & Maasai Beaded Collar',
    cutoutPath: '/assets/classroom/tutor_sw.jpg'
  },
  fr: {
    language: 'fr',
    countryLabel: 'France',
    flag: '🇫🇷',
    attireTitle: 'French Parisian Navy Beret, Tricolor Silk Cravat & Tweed Blazer',
    cutoutPath: '/assets/classroom/tutor_fr.jpg'
  },
  es: {
    language: 'es',
    countryLabel: 'Spain & Hispanic World',
    flag: '🇪🇸',
    attireTitle: 'Spanish Crimson & Gold Beca Academic Sash Attire',
    stoleColors: ['#b91c1c', '#facc15', '#7f1d1d']
  },
  zh: {
    language: 'zh',
    countryLabel: 'China',
    flag: '🇨🇳',
    attireTitle: 'Traditional Chinese Crimson & Gold Silk Tangzhuang Attire',
    cutoutPath: '/assets/classroom/tutor_zh.jpg'
  },
  yo: {
    language: 'yo',
    countryLabel: 'Yoruba (Nigeria & West Africa)',
    flag: '🇳🇬',
    attireTitle: 'Yoruba Royal Blue & Gold Aso-Oke Agbada & Fila Cap',
    cutoutPath: '/assets/classroom/tutor_yo.jpg'
  },
  ar: {
    language: 'ar',
    countryLabel: 'Arab League & North Africa',
    flag: '🇸🇦',
    attireTitle: 'Arab Ceremonial Gold-Trimmed Bisht, Thobe & Ghutra',
    cutoutPath: '/assets/classroom/tutor_ar.jpg'
  },
  ha: {
    language: 'ha',
    countryLabel: 'Hausa (Northern Nigeria & Sahel)',
    flag: '🇳🇬',
    attireTitle: 'Hausa Ivory & Gold Embroidered Babban Riga & Zanna Bukar Cap',
    cutoutPath: '/assets/classroom/tutor_ha.jpg'
  },
  pt: {
    language: 'pt',
    countryLabel: 'Portugal & Lusophone World',
    flag: '🇵🇹',
    attireTitle: 'Portuguese Coimbra Emerald & Crimson Scholar Sash Attire',
    stoleColors: ['#15803d', '#b91c1c', '#facc15']
  }
};

type CulturalCutoutKey = 'sw' | 'fr' | 'zh' | 'yo' | 'ar' | 'ha';

const CULTURAL_FULL_RIGS: Record<CulturalCutoutKey, FacialRigCalibration> = {
  zh: {
    mouthNormX: 0.501,
    mouthNormY: 0.172,
    mouthNormW: 0.044,
    mouthNormH: 0.015,
    maxJawDropFrac: 0.014,
    eyeLeftNormX: 0.478,
    eyeRightNormX: 0.522,
    eyeNormY: 0.141,
    eyeRadiusFrac: 0.01,
    skinHex: '#d5aa8c',
    shoeBottomFrac: 0.945
  },
  sw: {
    mouthNormX: 0.5,
    mouthNormY: 0.181,
    mouthNormW: 0.044,
    mouthNormH: 0.016,
    maxJawDropFrac: 0.015,
    eyeLeftNormX: 0.48,
    eyeRightNormX: 0.52,
    eyeNormY: 0.148,
    eyeRadiusFrac: 0.011,
    skinHex: '#744830',
    shoeBottomFrac: 0.935
  },
  yo: {
    mouthNormX: 0.5,
    mouthNormY: 0.176,
    mouthNormW: 0.044,
    mouthNormH: 0.016,
    maxJawDropFrac: 0.015,
    eyeLeftNormX: 0.48,
    eyeRightNormX: 0.52,
    eyeNormY: 0.144,
    eyeRadiusFrac: 0.011,
    skinHex: '#72462f',
    shoeBottomFrac: 0.948
  },
  ha: {
    mouthNormX: 0.5,
    mouthNormY: 0.172,
    mouthNormW: 0.044,
    mouthNormH: 0.016,
    maxJawDropFrac: 0.015,
    eyeLeftNormX: 0.479,
    eyeRightNormX: 0.521,
    eyeNormY: 0.14,
    eyeRadiusFrac: 0.011,
    skinHex: '#754932',
    shoeBottomFrac: 0.962
  },
  ar: {
    mouthNormX: 0.501,
    mouthNormY: 0.163,
    mouthNormW: 0.043,
    mouthNormH: 0.015,
    maxJawDropFrac: 0.014,
    eyeLeftNormX: 0.481,
    eyeRightNormX: 0.522,
    eyeNormY: 0.132,
    eyeRadiusFrac: 0.01,
    skinHex: '#b98360',
    shoeBottomFrac: 0.945
  },
  fr: {
    mouthNormX: 0.5,
    mouthNormY: 0.189,
    mouthNormW: 0.044,
    mouthNormH: 0.015,
    maxJawDropFrac: 0.014,
    eyeLeftNormX: 0.48,
    eyeRightNormX: 0.521,
    eyeNormY: 0.155,
    eyeRadiusFrac: 0.01,
    skinHex: '#d8aa90',
    shoeBottomFrac: 0.944
  }
};

function drawCulturalAcademicStoleOverlay(
  ctx: CanvasRenderingContext2D,
  leftX: number,
  topY: number,
  tutorW: number,
  tutorH: number,
  colors: [string, string, string]
) {
  const [primary, secondary, gold] = colors;
  const cx = leftX + tutorW * 0.5;
  const neckY = topY + tutorH * 0.215;
  const hemY = topY + tutorH * 0.53;
  const shoulderSpread = tutorW * 0.095;
  const strapW = tutorW * 0.042;

  ctx.save();
  // Left & right traditional embroidered academic stoles following blazer contours
  [-1, 1].forEach((side) => {
    const sxTop = cx + side * (shoulderSpread * 0.65);
    const sxBot = cx + side * shoulderSpread;

    ctx.beginPath();
    ctx.moveTo(sxTop - strapW * 0.45, neckY);
    ctx.lineTo(sxTop + strapW * 0.45, neckY);
    ctx.lineTo(sxBot + strapW * 0.55, hemY);
    ctx.lineTo(sxBot - strapW * 0.55, hemY);
    ctx.closePath();

    const grad = ctx.createLinearGradient(sxTop, neckY, sxBot, hemY);
    grad.addColorStop(0, primary);
    grad.addColorStop(0.7, secondary);
    grad.addColorStop(1, primary);
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.strokeStyle = gold;
    ctx.lineWidth = Math.max(1.2, tutorW * 0.008);
    ctx.stroke();

    // Cultural horizontal motif bars near sash hem
    ctx.fillStyle = gold;
    ctx.fillRect(sxBot - strapW * 0.45, hemY - tutorH * 0.032, strapW * 0.9, Math.max(2, tutorH * 0.006));
  });

  // Cultural chest rosette emblem on left lapel
  ctx.beginPath();
  ctx.arc(cx + tutorW * 0.075, neckY + tutorH * 0.078, Math.max(3, tutorW * 0.022), 0, Math.PI * 2);
  ctx.fillStyle = secondary;
  ctx.fill();
  ctx.strokeStyle = gold;
  ctx.lineWidth = Math.max(1, tutorW * 0.006);
  ctx.stroke();
  ctx.restore();
}

const FULL_TUTOR_RIGS: Record<'female' | 'male', FacialRigCalibration> = {
  female: {
    mouthNormX: 0.502,
    mouthNormY: 0.181,
    mouthNormW: 0.046,
    mouthNormH: 0.017,
    maxJawDropFrac: 0.016,
    eyeLeftNormX: 0.483,
    eyeRightNormX: 0.521,
    eyeNormY: 0.14,
    eyeRadiusFrac: 0.011,
    skinHex: '#8b5a3c',
    shoeBottomFrac: 0.962
  },
  male: {
    mouthNormX: 0.504,
    mouthNormY: 0.165,
    mouthNormW: 0.045,
    mouthNormH: 0.016,
    maxJawDropFrac: 0.015,
    eyeLeftNormX: 0.485,
    eyeRightNormX: 0.523,
    eyeNormY: 0.125,
    eyeRadiusFrac: 0.011,
    skinHex: '#6c422c',
    shoeBottomFrac: 0.962
  }
};

const CLOSEUP_TUTOR_RIGS: Record<'female' | 'male', FacialRigCalibration> = {
  female: {
    mouthNormX: 0.506,
    mouthNormY: 0.342,
    mouthNormW: 0.125,
    mouthNormH: 0.044,
    maxJawDropFrac: 0.048,
    eyeLeftNormX: 0.448,
    eyeRightNormX: 0.562,
    eyeNormY: 0.252,
    eyeRadiusFrac: 0.028,
    skinHex: '#8d5b3e'
  },
  male: {
    mouthNormX: 0.506,
    mouthNormY: 0.328,
    mouthNormW: 0.122,
    mouthNormH: 0.042,
    maxJawDropFrac: 0.045,
    eyeLeftNormX: 0.45,
    eyeRightNormX: 0.564,
    eyeNormY: 0.236,
    eyeRadiusFrac: 0.028,
    skinHex: '#6c432d'
  }
};

const LECTURE_VISUAL_SLIDE_URLS = [
  '/assets/aistudio/dual_prompt_and_product_marketplace_banner_1a307613.png',
  '/assets/aistudio/baa_banner_for_courses_2a9e71cc.png',
  '/assets/aistudio/command_center_banner_085bcf55.png',
  '/assets/aistudio/entangled_device_banner_f61d8db3.png',
  '/assets/aistudio/multi_liqua_tutor_8feaaab3.png',
  '/assets/aistudio/africa_blockchain_university_4dedecab.png',
  '/assets/aistudio/baa_main_banner_262533cb.png',
  '/assets/aistudio/autonomous_data_center_banner_main_8cbfd540.png',
  '/assets/aistudio/autononmous_data_center_main_preview_43fb07f4.png',
  '/assets/classroom/cocoa_oracle_lecture.jpg',
  '/assets/classroom/hydro_gpu_lecture.jpg',
  '/assets/classroom/fintech_kyc_lecture.jpg',
  '/assets/classroom/kainji_dam_hydro.jpg',
  '/assets/classroom/pan_africa_hubs.jpg',
  '/assets/classroom/kano_campus_lab.jpg',
  '/assets/classroom/african_engineer_portrait.jpg',
  '/assets/classroom/agro_farmer_cooperative.jpg',
  '/assets/classroom/smart_contract_vault.jpg',
  '/assets/aistudio/m2m_banner_8f6c85ec.png',
  '/assets/aistudio/the_future_is_autonomous_69fb2bcc.jpg',
  '/assets/aistudio/CE_COLONY_BANNER_40f130d4.png',
  '/assets/ce-colony/workshop_transformation.jpg',
  '/assets/ce-colony/router_telemetry.jpg',
  '/assets/ce-colony/digitized_ocr_scanner.jpg',
  '/assets/ce-colony/repair_intuition_bench.jpg',
  '/assets/ce-colony/refurbished_hardware_lab.jpg',
  '/assets/ce-colony/local_ai_appliance.jpg'
];

function resolveSpeechMatchedCue(
  spokenText: string,
  chapterTitle: string,
  fallbackUrl: string,
  fallbackCaption: string
): { url: string; caption: string; tag: string; motionFx: SmartboardMotionFx } {
  const combined = `${spokenText} ${chapterTitle}`.toLowerCase();

  if (
    combined.includes('ce colony') ||
    combined.includes('colonyv12') ||
    combined.includes('colony v12') ||
    combined.includes('computer repair') ||
    combined.includes('workshop compute') ||
    combined.includes('untrusted host')
  ) {
    return {
      url: '/assets/aistudio/CE_COLONY_BANNER_40f130d4.png',
      caption: 'Universal CE ColonyV12 Lab · Zero Untrusted Host Execution, Sovereign Wealth',
      tag: 'CE COLONY V12 · LIVE BANNER',
      motionFx: 'hub_arcs'
    };
  }

  if (
    combined.includes('router telemetry') ||
    combined.includes('packet') ||
    combined.includes('bandwidth') ||
    combined.includes('latency')
  ) {
    return {
      url: '/assets/ce-colony/router_telemetry.jpg',
      caption: 'Router Telemetry & Connectivity Signal Intelligence · CE ColonyV12',
      tag: 'ROUTER TELEMETRY · LIVE',
      motionFx: 'sensor_beacon'
    };
  }

  if (
    combined.includes('digitized') ||
    combined.includes('paper record') ||
    combined.includes('archive') ||
    combined.includes('scanner')
  ) {
    return {
      url: '/assets/ce-colony/digitized_ocr_scanner.jpg',
      caption: 'Paper Archives to Searchable Structured Records · OCR Workflow',
      tag: 'DIGITIZED RECORDS · LIVE',
      motionFx: 'scan_beam'
    };
  }

  if (
    combined.includes('repair intuition') ||
    combined.includes('motherboard') ||
    combined.includes('oscilloscope') ||
    combined.includes('diagnostic tree')
  ) {
    return {
      url: '/assets/ce-colony/repair_intuition_bench.jpg',
      caption: 'Master Repair Intuition & Diagnostic Fault Tree Capture',
      tag: 'REPAIR INTELLIGENCE · LIVE',
      motionFx: 'person_spotlight'
    };
  }

  if (
    combined.includes('refurbish') ||
    combined.includes('reclaimed') ||
    combined.includes('certified station')
  ) {
    return {
      url: '/assets/ce-colony/refurbished_hardware_lab.jpg',
      caption: 'Refurbished Hardware Tested, Certified & Telemetry-Ready',
      tag: 'REFURBISHED LAB · LIVE',
      motionFx: 'server_pulse'
    };
  }

  if (
    combined.includes('local private ai') ||
    combined.includes('private ai appliance') ||
    combined.includes('edge appliance') ||
    combined.includes('workshop node')
  ) {
    return {
      url: '/assets/ce-colony/local_ai_appliance.jpg',
      caption: 'Local Private AI Appliance · Zero Untrusted Cloud Exposure',
      tag: 'PRIVATE AI APPLIANCE · LIVE',
      motionFx: 'vault_orbit'
    };
  }

  if (
    combined.includes('m2m') ||
    combined.includes('machine-to-machine') ||
    combined.includes('machine swarm') ||
    combined.includes('clearinghouse') ||
    combined.includes('ua-aidc')
  ) {
    return {
      url: '/assets/aistudio/m2m_banner_8f6c85ec.png',
      caption: 'Autonomous Machine-to-Machine Service Economy · Swarm, Escrow & Clearinghouse',
      tag: 'M2M TOPIC · LIVE BANNER',
      motionFx: 'hub_arcs'
    };
  }

  if (
    combined.includes('future is autonomous') ||
    combined.includes('humanoid') ||
    combined.includes('smart city') ||
    combined.includes('drones')
  ) {
    return {
      url: '/assets/aistudio/the_future_is_autonomous_69fb2bcc.jpg',
      caption: 'The Future Is Autonomous · Humanoid Robots & Drones Collaborating',
      tag: 'AUTONOMOUS CITY · LIVE',
      motionFx: 'person_spotlight'
    };
  }

  if (
    combined.includes('kainji') ||
    combined.includes('kanji') ||
    combined.includes('dam') ||
    combined.includes('hydro') ||
    combined.includes('1.08') ||
    combined.includes('renewable') ||
    combined.includes('turbine')
  ) {
    return {
      url: '/assets/classroom/kainji_dam_hydro.jpg',
      caption: 'Kainji Dam Hydroelectric Spillway & Green GPU Power (1.08 PUE)',
      tag: 'KAINJI DAM · LIVE ANIMATION',
      motionFx: 'hydro_flow'
    };
  }

  if (
    combined.includes('kano') ||
    combined.includes('port harcourt') ||
    combined.includes('overnight') ||
    combined.includes('ten pm') ||
    combined.includes('gvisor') ||
    combined.includes('workstation') ||
    combined.includes('campus lab') ||
    combined.includes('sandbox')
  ) {
    return {
      url: '/assets/classroom/kano_campus_lab.jpg',
      caption: 'Kano & Port Harcourt University Night GPU Lab & gVisor Mesh',
      tag: 'CAMPUS GPU LAB · LIVE',
      motionFx: 'server_pulse'
    };
  }

  if (
    combined.includes('cocoa') ||
    combined.includes('tea') ||
    combined.includes('moisture') ||
    combined.includes('farmer') ||
    combined.includes('kofi') ||
    combined.includes('accra') ||
    combined.includes('cooperative')
  ) {
    return {
      url: '/assets/classroom/agro_farmer_cooperative.jpg',
      caption: 'Ghanaian Cocoa Farmers Checking IoT Moisture -> Base L2 Payout',
      tag: 'COCOA CO-OP · LIVE DEMO',
      motionFx: 'sensor_beacon'
    };
  }

  if (
    combined.includes('lagos') ||
    combined.includes('nairobi') ||
    combined.includes('cairo') ||
    combined.includes('kigali') ||
    combined.includes('nine language') ||
    combined.includes('9-language') ||
    combined.includes('swahili') ||
    combined.includes('hausa') ||
    combined.includes('arabic') ||
    combined.includes('bilingual')
  ) {
    return {
      url: '/assets/classroom/pan_africa_hubs.jpg',
      caption: 'Pan-African Scholars Connected Across Lagos, Nairobi, Accra & Cairo',
      tag: 'AFRICA HUBS · LIVE',
      motionFx: 'hub_arcs'
    };
  }

  if (
    combined.includes('kyc') ||
    combined.includes('ocr') ||
    combined.includes('pii') ||
    combined.includes('164ms') ||
    combined.includes('164 milliseconds') ||
    combined.includes('merchant') ||
    combined.includes('grace') ||
    combined.includes('kenya')
  ) {
    return {
      url: '/assets/classroom/fintech_kyc_lecture.jpg',
      caption: 'Zero-Retention Mobile Merchant KYC OCR Scanner (164ms p95)',
      tag: 'FINTECH OCR · LIVE',
      motionFx: 'scan_beam'
    };
  }

  if (
    combined.includes('escrow') ||
    combined.includes('solidity') ||
    combined.includes('reentrancy') ||
    combined.includes('reserve') ||
    combined.includes('ten times') ||
    combined.includes('10x') ||
    combined.includes('adaora') ||
    combined.includes('vault') ||
    combined.includes('enclave')
  ) {
    return {
      url: '/assets/classroom/smart_contract_vault.jpg',
      caption: 'Base L2 Cryptographic Escrow Vault & 10x Tuition Reserve Lock',
      tag: 'BASE L2 VAULT · LIVE',
      motionFx: 'vault_orbit'
    };
  }

  if (
    combined.includes('royalty') ||
    combined.includes('sixty percent') ||
    combined.includes('60%') ||
    combined.includes('marketplace') ||
    combined.includes('chinedu') ||
    combined.includes('amara') ||
    combined.includes('agent')
  ) {
    return {
      url: '/assets/classroom/african_engineer_portrait.jpg',
      caption: 'African AI Builder Publishing 60/40 Agent Workflows Live',
      tag: 'AI BUILDER · LIVE',
      motionFx: 'person_spotlight'
    };
  }

  return {
    url: fallbackUrl,
    caption: fallbackCaption,
    tag: 'LECTURE VISUAL SLIDE',
    motionFx: 'default_sweep'
  };
}

const SEAT_PORTRAITS = [
  '/assets/classroom/ai_student_male.jpg',
  '/assets/classroom/real_student_east_africa.jpg',
  '/assets/classroom/ai_student_female.jpg',
  '/assets/classroom/real_student_north_africa.jpg',
  '/assets/aistudio/Titowise_host_Pic_16b5ffb7.png',
  '/assets/classroom/ai_student_female.jpg',
  '/assets/classroom/ai_student_male.jpg'
];

const SEAT_LABELS = [
  'Kofi · Human',
  'Grace · Human',
  'Ada · AI Student',
  'Tarek · Human',
  'Chinedu · Human',
  'Amina · Human',
  'Musa · AI Student'
];

/**
 * Removes the clean dark studio backdrop AND any studio ground shadows/halos around the entire
 * head-to-shoes human figure via 4-edge gradient-smooth BFS flood fill + edge shadow cleanup.
 */
function buildFullBodyTutorCutout(img: HTMLImageElement): HTMLCanvasElement {
  const off = document.createElement('canvas');
  const cw = 420;
  const ch = 752;
  off.width = cw;
  off.height = ch;
  const octx = off.getContext('2d');
  if (!octx) return off;

  octx.drawImage(img, 0, 0, cw, ch);

  try {
    const imgData = octx.getImageData(0, 0, cw, ch);
    const d = imgData.data;
    const total = cw * ch;
    const isBg = new Uint8Array(total);
    const visited = new Uint8Array(total);
    const queue = new Int32Array(total);
    let qHead = 0;
    let qTail = 0;

    // Sample corner studio background color
    const seedIdx = (6 * cw + 6) * 4;
    const bgR = d[seedIdx];
    const bgG = d[seedIdx + 1];
    const bgB = d[seedIdx + 2];

    const matchesStudioBg = (pixelIdx: number) => {
      const i4 = pixelIdx * 4;
      const r = d[i4];
      const g = d[i4 + 1];
      const b = d[i4 + 2];
      const maxChan = Math.max(r, g, b);
      const minChan = Math.min(r, g, b);
      const sat = maxChan - minChan;
      const coolBias = b - r;
      const py = (pixelIdx / cw) | 0;

      // Cool navy studio gradient backdrop
      const dr = Math.abs(r - bgR);
      const dg = Math.abs(g - bgG);
      const db = Math.abs(b - bgB);
      if (maxChan < 96 && coolBias >= 6 && dr < 48 && dg < 52 && db < 58) {
        return true;
      }
      // Subtle floor/wall studio shadows near image margins
      if (py > ch * 0.87 && maxChan < 62 && sat < 24 && coolBias >= 3) {
        return true;
      }
      return false;
    };

    const enqueue = (idx: number) => {
      if (visited[idx]) return;
      visited[idx] = 1;
      if (matchesStudioBg(idx)) {
        isBg[idx] = 1;
        queue[qTail++] = idx;
      }
    };

    // Seed all 4 borders
    for (let x = 0; x < cw; x++) {
      enqueue(x);
      enqueue((ch - 1) * cw + x);
    }
    for (let y = 0; y < ch; y++) {
      enqueue(y * cw);
      enqueue(y * cw + (cw - 1));
    }

    while (qHead < qTail) {
      const curr = queue[qHead++];
      const cx = curr % cw;
      const cy = (curr - cx) / cw;
      const c4 = curr * 4;
      const cr = d[c4];
      const cg = d[c4 + 1];
      const cb = d[c4 + 2];

      const neighbors: number[] = [];
      if (cx > 0) neighbors.push(curr - 1);
      if (cx < cw - 1) neighbors.push(curr + 1);
      if (cy > 0) neighbors.push(curr - cw);
      if (cy < ch - 1) neighbors.push(curr + cw);

      for (let k = 0; k < neighbors.length; k++) {
        const nIdx = neighbors[k];
        if (visited[nIdx]) continue;
        visited[nIdx] = 1;
        const n4 = nIdx * 4;
        const stepDiff =
          Math.abs(d[n4] - cr) + Math.abs(d[n4 + 1] - cg) + Math.abs(d[n4 + 2] - cb);
        if (stepDiff < 24 && matchesStudioBg(nIdx)) {
          isBg[nIdx] = 1;
          queue[qTail++] = nIdx;
        }
      }
    }

    // Apply transparent background + perimeter halo shadow cleanup (zero dark border fringe!)
    for (let y = 0; y < ch; y++) {
      for (let x = 0; x < cw; x++) {
        const idx = y * cw + x;
        const i4 = idx * 4;
        if (isBg[idx]) {
          d[i4 + 3] = 0;
        } else {
          let bgTouch = 0;
          if (x > 0 && isBg[idx - 1]) bgTouch++;
          if (x < cw - 1 && isBg[idx + 1]) bgTouch++;
          if (y > 0 && isBg[idx - cw]) bgTouch++;
          if (y < ch - 1 && isBg[idx + cw]) bgTouch++;
          if (bgTouch >= 2) {
            d[i4 + 3] = 110;
            d[i4 + 2] = Math.min(d[i4 + 2], Math.max(d[i4], d[i4 + 1]) + 2);
          } else if (bgTouch === 1) {
            d[i4 + 3] = 195;
            d[i4 + 2] = Math.min(d[i4 + 2], Math.max(d[i4], d[i4 + 1]) + 4);
          }
        }
      }
    }

    octx.putImageData(imgData, 0, 0);
  } catch {
    // Fallback if pixel reading fails
  }

  return off;
}

/**
 * Animates natural human mouth opening (oral cavity + teeth arch + jaw/lower-lip drop)
 * and gentle natural eye blinks directly onto the drawn human image.
 */
function drawHumanMouthAndBlink(
  ctx: CanvasRenderingContext2D,
  sourceImage: CanvasImageSource,
  srcW: number,
  srcH: number,
  dx: number,
  dy: number,
  dw: number,
  dh: number,
  rig: FacialRigCalibration,
  mouthOpen: number,
  animTime: number
) {
  const mx = dx + rig.mouthNormX * dw;
  const my = dy + rig.mouthNormY * dh;
  const mw = rig.mouthNormW * dw;
  const mh = rig.mouthNormH * dh;
  const drop = Math.max(0, Math.min(1, mouthOpen)) * rig.maxJawDropFrac * dh;

  if (drop > 0.35) {
    // 1. Move real lower lip + chin photograph smoothly downward to open the jaw
    const jawTopFrac = rig.mouthNormY + 0.002;
    const jawBotFrac = Math.min(0.95, rig.mouthNormY + 0.085);
    const jawLeftFrac = rig.mouthNormX - rig.mouthNormW * 1.15;
    const jawWFrac = rig.mouthNormW * 2.3;
    const jawHFrac = jawBotFrac - jawTopFrac;

    ctx.save();
    ctx.beginPath();
    ctx.ellipse(
      mx,
      my + drop + (jawHFrac * dh) * 0.45,
      (jawWFrac * dw) * 0.5,
      (jawHFrac * dh) * 0.54,
      0,
      0,
      Math.PI * 2
    );
    ctx.clip();
    ctx.drawImage(
      sourceImage,
      jawLeftFrac * srcW,
      jawTopFrac * srcH,
      jawWFrac * srcW,
      jawHFrac * srcH,
      dx + jawLeftFrac * dw,
      dy + jawTopFrac * dh + drop,
      jawWFrac * dw,
      jawHFrac * dh
    );
    ctx.restore();

    // 2. Render realistic shaded inner mouth aperture + subtle upper teeth + warm lower lip shadow
    const openRx = mw * (0.43 + mouthOpen * 0.07);
    const openRy = Math.max(1.2, mh * 0.22 + drop * 0.62);
    const cavityCy = my + drop * 0.42;

    ctx.save();
    ctx.beginPath();
    ctx.ellipse(mx, cavityCy, openRx, openRy, 0, 0, Math.PI * 2);
    ctx.clip();

    const cavGrad = ctx.createRadialGradient(
      mx,
      cavityCy,
      openRx * 0.1,
      mx,
      cavityCy,
      Math.max(openRx, openRy)
    );
    cavGrad.addColorStop(0, '#1f0708');
    cavGrad.addColorStop(0.72, '#3b1113');
    cavGrad.addColorStop(1, '#582121');
    ctx.fillStyle = cavGrad;
    ctx.fillRect(mx - openRx - 2, cavityCy - openRy - 2, openRx * 2 + 4, openRy * 2 + 4);

    // Subtle upper teeth highlight right behind upper lip
    if (mouthOpen > 0.16) {
      ctx.fillStyle = 'rgba(244, 238, 228, 0.88)';
      ctx.beginPath();
      ctx.ellipse(
        mx,
        cavityCy - openRy * 0.52,
        openRx * 0.72,
        Math.max(1, openRy * 0.34),
        0,
        0,
        Math.PI * 2
      );
      ctx.fill();
    }

    // Subtle warm tongue depth when mouth opens wide
    if (mouthOpen > 0.42) {
      ctx.fillStyle = 'rgba(148, 62, 62, 0.65)';
      ctx.beginPath();
      ctx.ellipse(
        mx,
        cavityCy + openRy * 0.48,
        openRx * 0.54,
        Math.max(1, openRy * 0.3),
        0,
        0,
        Math.PI * 2
      );
      ctx.fill();
    }
    ctx.restore();

    // 3. Re-anchor crisp natural upper lip edge cleanly on top of oral cavity
    const uLeftFrac = rig.mouthNormX - rig.mouthNormW * 0.65;
    const uTopFrac = rig.mouthNormY - rig.mouthNormH * 0.72;
    const uWFrac = rig.mouthNormW * 1.3;
    const uHFrac = rig.mouthNormH * 0.78;
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(mx, my - (uHFrac * dh) * 0.35, (uWFrac * dw) * 0.48, (uHFrac * dh) * 0.55, 0, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(
      sourceImage,
      uLeftFrac * srcW,
      uTopFrac * srcH,
      uWFrac * srcW,
      uHFrac * srcH,
      dx + uLeftFrac * dw,
      dy + uTopFrac * dh,
      uWFrac * dw,
      uHFrac * dh
    );
    ctx.restore();
  }

  // 4. Natural human blinking every ~4.4s
  const blinkCycle = animTime % 4.4;
  if (blinkCycle > 4.24) {
    const blinkProgress = Math.sin(((blinkCycle - 4.24) / 0.16) * Math.PI);
    const eyeRx = rig.eyeRadiusFrac * dw * 1.15;
    const eyeRy = rig.eyeRadiusFrac * dw * 0.55 * blinkProgress;
    if (eyeRy > 0.6) {
      ctx.save();
      ctx.fillStyle = rig.skinHex;
      ctx.globalAlpha = 0.9;
      [rig.eyeLeftNormX, rig.eyeRightNormX].forEach((exNorm) => {
        ctx.beginPath();
        ctx.ellipse(dx + exNorm * dw, dy + rig.eyeNormY * dh, eyeRx, eyeRy, 0, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();
    }
  }
}

export const SpeakingTutorPortraitCanvas: React.FC<{
  tutorGender: 'female' | 'male';
  language?: SupportedLanguage;
  isPlaying: boolean;
  isMuted: boolean;
  isSpeakingAudio: boolean;
  speechBoundaryTick: number;
  alt: string;
  className?: string;
}> = ({
  tutorGender,
  language = 'en',
  isPlaying,
  isMuted,
  isSpeakingAudio,
  speechBoundaryTick,
  alt,
  className = ''
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imgsRef = useRef<{
    female: HTMLImageElement | null;
    male: HTMLImageElement | null;
    cultural: Partial<Record<CulturalCutoutKey, HTMLImageElement>>;
  }>({
    female: null,
    male: null,
    cultural: {}
  });
  const lipImpulseRef = useRef<number>(0);

  useEffect(() => {
    if (isSpeakingAudio && !isMuted) {
      lipImpulseRef.current = 1.0;
    }
  }, [speechBoundaryTick, isSpeakingAudio, isMuted]);

  const propsRef = useRef({ tutorGender, language, isPlaying, isMuted, isSpeakingAudio });
  propsRef.current = { tutorGender, language, isPlaying, isMuted, isSpeakingAudio };

  useEffect(() => {
    const f = new Image();
    f.src = '/assets/classroom/real_female_ai_tutor.jpg';
    imgsRef.current.female = f;
    const m = new Image();
    m.src = '/assets/classroom/real_male_ai_tutor.jpg';
    imgsRef.current.male = m;

    const culturalKeys: CulturalCutoutKey[] = ['sw', 'fr', 'zh', 'yo', 'ar', 'ha'];
    culturalKeys.forEach((key) => {
      const path = CULTURAL_TUTOR_ATTIRES[key]?.cutoutPath;
      if (path) {
        const cImg = new Image();
        cImg.src = path;
        imgsRef.current.cultural[key] = cImg;
      }
    });
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    let t = 0;

    const tick = () => {
      const {
        tutorGender: gender,
        language: lang,
        isPlaying: playing,
        isMuted: muted,
        isSpeakingAudio: speaking
      } = propsRef.current;

      if (playing) t += 1 / 30;
      lipImpulseRef.current = Math.max(0, lipImpulseRef.current - 0.11);

      const cw = canvas.width;
      const ch = canvas.height;
      ctx.clearRect(0, 0, cw, ch);

      const culturalImg = imgsRef.current.cultural[lang as CulturalCutoutKey];
      const useCultural =
        Boolean(culturalImg && culturalImg.complete && culturalImg.naturalWidth > 0) &&
        lang in CULTURAL_FULL_RIGS;

      const activeSpeak = playing && !muted && speaking;
      const syllableWave =
        0.35 +
        0.4 * Math.abs(Math.sin(t * 14.5)) +
        0.25 * Math.abs(Math.cos(t * 9.2));
      const mouthOpen = activeSpeak
        ? Math.min(1, Math.max(lipImpulseRef.current * 0.95, syllableWave * 0.78))
        : 0;

      if (useCultural && culturalImg) {
        const rig = CULTURAL_FULL_RIGS[lang as CulturalCutoutKey];
        const zoomW = cw * 2.28;
        const zoomH = (zoomW / culturalImg.naturalWidth) * culturalImg.naturalHeight;
        const dx = (cw - zoomW) / 2;
        const targetFaceY = ch * 0.42;
        const dy =
          targetFaceY - rig.eyeNormY * zoomH + (playing ? Math.sin(t * 2.2) * 1.4 : 0);

        ctx.drawImage(culturalImg, dx, dy, zoomW, zoomH);
        drawHumanMouthAndBlink(
          ctx,
          culturalImg,
          culturalImg.naturalWidth,
          culturalImg.naturalHeight,
          dx,
          dy,
          zoomW,
          zoomH,
          rig,
          mouthOpen,
          t
        );
      } else {
        const img = gender === 'male' ? imgsRef.current.male : imgsRef.current.female;
        if (img && img.complete && img.naturalWidth > 0) {
          const zoomW = cw * 1.42;
          const zoomH = (zoomW / img.naturalWidth) * img.naturalHeight;
          const dx = (cw - zoomW) / 2;
          const dy = -zoomH * 0.04 + (playing ? Math.sin(t * 2.2) * 1.5 : 0);

          ctx.drawImage(img, dx, dy, zoomW, zoomH);
          const attire = CULTURAL_TUTOR_ATTIRES[lang];
          if (attire?.stoleColors) {
            drawCulturalAcademicStoleOverlay(
              ctx,
              dx - zoomW * 0.3,
              dy - zoomH * 0.14,
              zoomW * 1.6,
              zoomH * 2.1,
              attire.stoleColors
            );
          }
          drawHumanMouthAndBlink(
            ctx,
            img,
            img.naturalWidth,
            img.naturalHeight,
            dx,
            dy,
            zoomW,
            zoomH,
            CLOSEUP_TUTOR_RIGS[gender],
            mouthOpen,
            t
          );
        } else {
          ctx.fillStyle = '#0f172a';
          ctx.fillRect(0, 0, cw, ch);
        }
      }

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <canvas
      ref={canvasRef}
      width={280}
      height={280}
      aria-label={alt}
      className={className}
    />
  );
};

export const InternalLiveClassVideoStage: React.FC<InternalLiveClassVideoStageProps> = ({
  session,
  tutorGender,
  language,
  activeSpeechText,
  isPlaying,
  isMuted,
  isSpeakingAudio,
  speechBoundaryTick,
  elapsedSec,
  tutorAskingClass,
  raisedHandSeatIndices,
  activeSpotlight,
  activeSlideIndex,
  customTopicSlide = null,
  zoomScale = 1,
  zoomPan = { x: 0, y: 0 },
  onZoomChange,
  onPanChange,
  onCanvasReady,
  onTogglePlay
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const stageContainerRef = useRef<HTMLDivElement | null>(null);

  const femaleFullCutoutRef = useRef<HTMLCanvasElement | null>(null);
  const maleFullCutoutRef = useRef<HTMLCanvasElement | null>(null);
  const culturalCutoutsRef = useRef<Partial<Record<CulturalCutoutKey, HTMLCanvasElement>>>({});
  const seatImgsRef = useRef<HTMLImageElement[]>([]);
  const slideCacheRef = useRef<Record<string, HTMLImageElement>>({});
  const [streamAttached, setStreamAttached] = useState(false);

  const dragStateRef = useRef<{
    active: boolean;
    didDrag: boolean;
    startClientX: number;
    startClientY: number;
    startPanX: number;
    startPanY: number;
  }>({
    active: false,
    didDrag: false,
    startClientX: 0,
    startClientY: 0,
    startPanX: 0,
    startPanY: 0
  });

  const lipImpulseRef = useRef<number>(0);
  useEffect(() => {
    if (isSpeakingAudio && !isMuted) {
      lipImpulseRef.current = 1.0;
    }
  }, [speechBoundaryTick, isSpeakingAudio, isMuted]);

  const stateRef = useRef({
    session,
    tutorGender,
    language,
    activeSpeechText,
    isPlaying,
    isMuted,
    isSpeakingAudio,
    elapsedSec,
    tutorAskingClass,
    raisedHandSeatIndices,
    activeSpotlight,
    activeSlideIndex,
    customTopicSlide,
    zoomScale,
    zoomPan
  });
  stateRef.current = {
    session,
    tutorGender,
    language,
    activeSpeechText,
    isPlaying,
    isMuted,
    isSpeakingAudio,
    elapsedSec,
    tutorAskingClass,
    raisedHandSeatIndices,
    activeSpotlight,
    activeSlideIndex,
    customTopicSlide,
    zoomScale,
    zoomPan
  };

  useEffect(() => {
    onCanvasReady?.(canvasRef.current);
    return () => onCanvasReady?.(null);
  }, [onCanvasReady]);

  // Preload full-body head-to-shoes Female, Male, and Cultural Attire AI Tutors, student portraits & lecture slides
  useEffect(() => {
    const fImg = new Image();
    fImg.src = '/assets/classroom/full_female_ai_tutor.jpg';
    fImg.onload = () => {
      femaleFullCutoutRef.current = buildFullBodyTutorCutout(fImg);
    };

    const mImg = new Image();
    mImg.src = '/assets/classroom/full_male_ai_tutor.jpg';
    mImg.onload = () => {
      maleFullCutoutRef.current = buildFullBodyTutorCutout(mImg);
    };

    const culturalKeys: CulturalCutoutKey[] = ['sw', 'fr', 'zh', 'yo', 'ar', 'ha'];
    culturalKeys.forEach((key) => {
      const path = CULTURAL_TUTOR_ATTIRES[key]?.cutoutPath;
      if (!path) return;
      const cImg = new Image();
      cImg.src = path;
      cImg.onload = () => {
        culturalCutoutsRef.current[key] = buildFullBodyTutorCutout(cImg);
      };
    });

    seatImgsRef.current = SEAT_PORTRAITS.map((src) => {
      const img = new Image();
      img.src = src;
      return img;
    });

    const cache: Record<string, HTMLImageElement> = {};
    LECTURE_VISUAL_SLIDE_URLS.forEach((src) => {
      const img = new Image();
      img.src = src;
      cache[src] = img;
    });
    slideCacheRef.current = cache;
  }, []);

  // Attach internal MediaStream to <video>
  useEffect(() => {
    const canvas = canvasRef.current;
    const video = videoRef.current;
    if (!canvas || !video) return;

    let stream: MediaStream | null = null;
    try {
      const cap = (canvas as HTMLCanvasElement & { captureStream?: (fps?: number) => MediaStream })
        .captureStream;
      if (typeof cap === 'function') {
        stream = cap.call(canvas, 30);
        video.srcObject = stream;
        video
          .play()
          .then(() => setStreamAttached(true))
          .catch(() => setStreamAttached(true));
      }
    } catch {
      setStreamAttached(false);
    }

    return () => {
      if (stream) stream.getTracks().forEach((t) => t.stop());
      if (video) video.srcObject = null;
    };
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !streamAttached) return;
    if (isPlaying) {
      video.play().catch(() => {});
    } else {
      video.pause();
    }
  }, [isPlaying, streamAttached]);

  // 30fps Full-Body Real Human Lecture Hall Renderer
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let animTime = 0;
    let prevTutorX = 240;
    let smoothZoom = 1;
    let smoothPanX = 0;
    let smoothPanY = 0;

    const drawRoundRect = (x: number, y: number, w: number, h: number, r: number) => {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r);
      ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
    };

    const drawFrame = () => {
      const {
        session: activeSession,
        tutorGender: gender,
        language: lang,
        activeSpeechText: spokenSpeechText = '',
        isPlaying: playing,
        isMuted: muted,
        isSpeakingAudio: speaking,
        elapsedSec: currentSec,
        tutorAskingClass: askingClass,
        raisedHandSeatIndices: raisedSeats,
        activeSpotlight: spotlight,
        activeSlideIndex: pinnedSlideIdx,
        customTopicSlide: customSlide,
        zoomScale: targetZoomRaw = 1,
        zoomPan: targetPanRaw = { x: 0, y: 0 }
      } = stateRef.current;

      if (playing) {
        animTime += 1 / 30;
      }

      lipImpulseRef.current = Math.max(0, lipImpulseRef.current - 0.1);
      const activeAudioSpeaking = playing && !muted && speaking;
      const syllableWave =
        0.35 +
        0.4 * Math.abs(Math.sin(animTime * 14.5)) +
        0.25 * Math.abs(Math.cos(animTime * 9.2));
      const mouthOpen = activeAudioSpeaking
        ? Math.min(1, Math.max(lipImpulseRef.current * 0.95, syllableWave * 0.8))
        : 0;

      const w = canvas.width;
      const h = canvas.height;

      // Smooth lecture-screen camera zoom & bounded pan (keeps crisp vector text & graphics!)
      const targetZoom = Math.max(1, Math.min(3.0, targetZoomRaw));
      const maxPanX = (w / 2) * (1 - 1 / targetZoom);
      const maxPanY = (h / 2) * (1 - 1 / targetZoom);
      const clampedTargetPanX = Math.max(-maxPanX, Math.min(maxPanX, targetPanRaw.x));
      const clampedTargetPanY = Math.max(-maxPanY, Math.min(maxPanY, targetPanRaw.y));

      smoothZoom += (targetZoom - smoothZoom) * 0.22;
      smoothPanX += (clampedTargetPanX - smoothPanX) * 0.22;
      smoothPanY += (clampedTargetPanY - smoothPanY) * 0.22;

      const chapterCount = activeSession.chapters.length;
      const chapterSpan = activeSession.durationSec / Math.max(1, chapterCount);
      const localChapterTime = currentSec % chapterSpan;
      const chapterIdx = Math.min(
        chapterCount - 1,
        Math.floor((currentSec % activeSession.durationSec) / chapterSpan)
      );
      const activeChapter = activeSession.chapters[chapterIdx] || activeSession.chapters[0];
      const boardRevealProgress = Math.min(1, (localChapterTime + 2) / (chapterSpan * 0.72));

      ctx.save();
      ctx.fillStyle = '#070b14';
      ctx.fillRect(0, 0, w, h);

      if (smoothZoom > 1.002) {
        ctx.translate(w / 2, h / 2);
        ctx.scale(smoothZoom, smoothZoom);
        ctx.translate(-(w / 2 + smoothPanX), -(h / 2 + smoothPanY));
      }

      // 1. Warm University Auditorium Backdrop
      const wallGrad = ctx.createLinearGradient(0, 0, 0, h);
      wallGrad.addColorStop(0, '#0b1120');
      wallGrad.addColorStop(0.68, '#131d33');
      wallGrad.addColorStop(1, '#070b14');
      ctx.fillStyle = wallGrad;
      ctx.fillRect(0, 0, w, h);

      // Acoustic timber hall pillars
      ctx.fillStyle = 'rgba(120, 53, 15, 0.24)';
      ctx.fillRect(0, 0, 62, 460);
      ctx.fillRect(w - 62, 0, 62, 460);
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.14)';
      for (let py = 18; py < 445; py += 26) {
        ctx.beginPath();
        ctx.moveTo(10, py);
        ctx.lineTo(52, py);
        ctx.moveTo(w - 52, py);
        ctx.lineTo(w - 10, py);
        ctx.stroke();
      }

      // 2. MASSIVE INTERACTIVE CLASSROOM SMARTBOARD (Positioned cleanly for full-body walker foreground)
      const boardX = 76;
      const boardY = 14;
      const boardW = w - 152;
      const boardH = 342;

      drawRoundRect(boardX - 6, boardY - 6, boardW + 12, boardH + 12, 16);
      ctx.fillStyle = '#334155';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 215, 0, 0.45)';
      ctx.lineWidth = 2;
      ctx.stroke();

      drawRoundRect(boardX, boardY, boardW, boardH, 12);
      const boardGrad = ctx.createLinearGradient(boardX, boardY, boardX, boardY + boardH);
      boardGrad.addColorStop(0, '#071426');
      boardGrad.addColorStop(1, '#040b16');
      ctx.fillStyle = boardGrad;
      ctx.fill();

      // Subtle board grid
      ctx.strokeStyle = 'rgba(0, 212, 255, 0.05)';
      ctx.lineWidth = 1;
      for (let gx = boardX + 40; gx < boardX + boardW; gx += 48) {
        ctx.beginPath();
        ctx.moveTo(gx, boardY);
        ctx.lineTo(gx, boardY + boardH);
        ctx.stroke();
      }
      for (let gy = boardY + 40; gy < boardY + boardH; gy += 48) {
        ctx.beginPath();
        ctx.moveTo(boardX, gy);
        ctx.lineTo(boardX + boardW, gy);
        ctx.stroke();
      }

      const writeX = boardX + 32;
      let cursorBoardX = writeX + 260;
      let cursorBoardY = boardY + 150;

      ctx.fillStyle = '#FFD700';
      ctx.font = 'bold 13px monospace';
      ctx.fillText(
        `${activeSession.topicTag}  ·  MODULE ${chapterIdx + 1}/${chapterCount}`,
        writeX,
        boardY + 30
      );

      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 24px sans-serif';
      ctx.fillText(activeChapter.title, writeX, boardY + 60, boardW - 64);

      ctx.strokeStyle = 'rgba(255, 215, 0, 0.35)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(writeX, boardY + 74);
      ctx.lineTo(boardX + boardW - 32, boardY + 74);
      ctx.stroke();

      const resolveVisualKind = (): VisualInfographicKind => {
        if (spotlight?.visualType) return spotlight.visualType;
        if (activeChapter.visualType) return activeChapter.visualType;
        const t = `${activeChapter.title} ${activeSession.title}`.toLowerCase();
        if (t.includes('language') || t.includes('script') || t.includes('edge model')) {
          return 'multilingual_globe';
        }
        if (t.includes('hydro') || t.includes('gpu') || t.includes('campus')) {
          return 'hydro_mesh_cluster';
        }
        if (t.includes('kyc') || t.includes('ocr') || t.includes('pii')) {
          return 'kyc_zero_pii_flow';
        }
        if (t.includes('escrow') || t.includes('collateral') || t.includes('reentrancy')) {
          return 'escrow_bar_shield';
        }
        if (t.includes('tool') || t.includes('oracle') || t.includes('sla')) {
          return 'agent_pipeline';
        }
        return 'royalty_donut';
      };

      const drawSmartboardPhotoBanner = (
        bx: number,
        by: number,
        bw: number,
        bh: number,
        slideUrl: string,
        captionText: string,
        slideTag: string,
        motionFx: SmartboardMotionFx = 'default_sweep'
      ): { focusX: number; focusY: number } => {
        drawRoundRect(bx, by, bw, bh, 12);
        ctx.fillStyle = '#050b16';
        ctx.fill();

        let img = slideCacheRef.current[slideUrl];
        if (!img && slideUrl) {
          img = new Image();
          img.src = slideUrl;
          slideCacheRef.current[slideUrl] = img;
        }

        ctx.save();
        drawRoundRect(bx, by, bw, bh, 12);
        ctx.clip();

        if (img && img.complete && img.naturalWidth > 0) {
          // Smooth animated Ken Burns slow zoom + gentle drift so lecture pictures feel like live video!
          const kenScale = 1.05 + 0.08 * (0.5 + 0.5 * Math.sin(animTime * 0.6));
          const panX = Math.sin(animTime * 0.45) * 14;
          const panY = Math.cos(animTime * 0.36) * 8;

          const imgAspect = img.naturalWidth / Math.max(1, img.naturalHeight);
          const boxAspect = bw / Math.max(1, bh);
          let dw = bw * kenScale;
          let dh = dw / imgAspect;
          if (boxAspect < imgAspect) {
            dh = bh * kenScale;
            dw = dh * imgAspect;
          }
          ctx.drawImage(
            img,
            bx + (bw - dw) / 2 + panX,
            by + (bh - dh) / 2 + panY,
            dw,
            dh
          );

          // Live Video-Like Topic Motion Overlay matching what the tutor is explaining!
          if (motionFx === 'hydro_flow') {
            // Animated waterfall droplets over Kainji Dam spillway + green power grid sparks
            for (let d = 0; d < 18; d++) {
              const dropProg = ((animTime * 0.9 + d * 0.19) % 1);
              const dx = bx + bw * (0.14 + (d % 5) * 0.055) + Math.sin(animTime * 4 + d) * 3;
              const dy = by + bh * (0.34 + dropProg * 0.42);
              ctx.fillStyle = `rgba(224, 242, 254, ${0.75 - dropProg * 0.45})`;
              ctx.beginPath();
              ctx.arc(dx, dy, 2.2, 0, Math.PI * 2);
              ctx.fill();
            }
            const sparkT = (animTime * 0.75) % 1;
            const sparkX = bx + bw * (0.35 + sparkT * 0.48);
            const sparkY = by + bh * (0.42 + Math.sin(sparkT * Math.PI) * 0.14);
            ctx.fillStyle = '#00FF88';
            ctx.beginPath();
            ctx.arc(sparkX, sparkY, 4.5, 0, Math.PI * 2);
            ctx.fill();
          } else if (motionFx === 'sensor_beacon') {
            const r = 10 + ((animTime * 28) % 34);
            ctx.strokeStyle = `rgba(0, 255, 136, ${Math.max(0.1, 1 - r / 44)})`;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(bx + bw * 0.46, by + bh * 0.62, r, 0, Math.PI * 2);
            ctx.stroke();
          } else if (motionFx === 'server_pulse') {
            for (let b = 0; b < 6; b++) {
              const lx = bx + bw * (0.12 + b * 0.14);
              const ly = by + bh * (0.28 + (b % 2) * 0.12);
              const blink = Math.sin(animTime * 6 + b * 1.3) > 0;
              ctx.fillStyle = blink ? '#00FF88' : '#00D4FF';
              ctx.fillRect(lx, ly, 5, 5);
            }
          } else if (motionFx === 'hub_arcs') {
            const pT = (animTime * 0.6) % 1;
            const ax = bx + bw * 0.25 + pT * bw * 0.5;
            const ay = by + bh * 0.65 - Math.sin(pT * Math.PI) * 52;
            ctx.strokeStyle = 'rgba(0, 212, 255, 0.55)';
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.moveTo(bx + bw * 0.25, by + bh * 0.65);
            ctx.quadraticCurveTo(bx + bw * 0.5, by + bh * 0.3, bx + bw * 0.75, by + bh * 0.65);
            ctx.stroke();
            ctx.fillStyle = '#FFD700';
            ctx.beginPath();
            ctx.arc(ax, ay, 4, 0, Math.PI * 2);
            ctx.fill();
          } else if (motionFx === 'vault_orbit') {
            const ang = animTime * 2.1;
            const ox = bx + bw * 0.5 + Math.cos(ang) * (bw * 0.28);
            const oy = by + bh * 0.48 + Math.sin(ang) * (bh * 0.16);
            ctx.fillStyle = '#00FF88';
            ctx.beginPath();
            ctx.arc(ox, oy, 4.5, 0, Math.PI * 2);
            ctx.fill();
          } else if (motionFx === 'scan_beam') {
            const scanY = by + 28 + ((animTime * 75) % (bh - 78));
            ctx.strokeStyle = 'rgba(0, 255, 136, 0.85)';
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            ctx.moveTo(bx + 18, scanY);
            ctx.lineTo(bx + bw - 18, scanY);
            ctx.stroke();
          } else if (motionFx === 'person_spotlight') {
            const ringR = 26 + Math.sin(animTime * 4) * 3;
            ctx.strokeStyle = 'rgba(255, 215, 0, 0.65)';
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.arc(bx + bw * 0.68, by + bh * 0.44, ringR, 0, Math.PI * 2);
            ctx.stroke();
          }

          // Animated diagonal lecture light sweep across the banner/picture
          const sweepX = bx - bw * 0.4 + ((animTime * 95) % (bw * 1.9));
          const sweepGrad = ctx.createLinearGradient(sweepX, by, sweepX + 70, by + bh);
          sweepGrad.addColorStop(0, 'rgba(255,255,255,0)');
          sweepGrad.addColorStop(0.5, 'rgba(255, 215, 0, 0.12)');
          sweepGrad.addColorStop(1, 'rgba(255,255,255,0)');
          ctx.fillStyle = sweepGrad;
          ctx.fillRect(bx, by, bw, bh);
        } else {
          ctx.fillStyle = '#0f172a';
          ctx.fillRect(bx, by, bw, bh);
        }

        // Top slide tag badge
        drawRoundRect(bx + 10, by + 10, Math.min(bw - 20, 178), 22, 6);
        ctx.fillStyle = 'rgba(2, 6, 23, 0.88)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(255, 215, 0, 0.65)';
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.fillStyle = '#FFD700';
        ctx.font = 'bold 10px monospace';
        ctx.fillText(slideTag, bx + 18, by + 24, Math.min(bw - 36, 162));

        // Bottom caption bar cleanly legible over image bottom edge
        const capGrad = ctx.createLinearGradient(bx, by + bh - 56, bx, by + bh);
        capGrad.addColorStop(0, 'rgba(2, 6, 23, 0)');
        capGrad.addColorStop(0.45, 'rgba(2, 6, 23, 0.85)');
        capGrad.addColorStop(1, 'rgba(2, 6, 23, 0.96)');
        ctx.fillStyle = capGrad;
        ctx.fillRect(bx, by + bh - 56, bw, 56);

        ctx.fillStyle = '#00FF88';
        ctx.font = 'bold 11px sans-serif';
        ctx.fillText(captionText, bx + 12, by + bh - 14, bw - 24);
        ctx.restore();

        // Crisp golden interactive frame around slide
        drawRoundRect(bx, by, bw, bh, 12);
        ctx.strokeStyle = 'rgba(255, 215, 0, 0.55)';
        ctx.lineWidth = 1.8;
        ctx.stroke();

        return { focusX: bx + bw * 0.5, focusY: by + bh * 0.48 };
      };

      const drawSmartboardInfographic = (
        kind: VisualInfographicKind,
        bx: number,
        by: number,
        bw: number,
        bh: number,
        highlightTitle: string
      ): { focusX: number; focusY: number } => {
        drawRoundRect(bx, by, bw, bh, 12);
        ctx.fillStyle = '#030a18';
        ctx.fill();
        ctx.strokeStyle = 'rgba(0, 212, 255, 0.45)';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.fillStyle = '#00D4FF';
        ctx.font = 'bold 10px monospace';
        ctx.fillText(highlightTitle, bx + 12, by + 20, bw - 24);

        let fx = bx + bw * 0.5;
        let fy = by + bh * 0.52;
        const pulse = 0.5 + 0.5 * Math.sin(animTime * 3.4);

        if (kind === 'royalty_donut') {
          const cx = bx + bw * 0.28;
          const cy = by + bh * 0.54;
          const rad = Math.min(bw, bh) * 0.21;
          const segs = [
            { frac: 0.6, color: '#00FF88' },
            { frac: 0.25, color: '#00D4FF' },
            { frac: 0.15, color: '#FFD700' }
          ];
          let angle = -Math.PI / 2 + (playing ? Math.sin(animTime * 0.8) * 0.08 : 0);
          segs.forEach((sg) => {
            const span = Math.PI * 2 * sg.frac;
            ctx.beginPath();
            ctx.arc(cx, cy, rad, angle, angle + span - 0.06);
            ctx.strokeStyle = sg.color;
            ctx.lineWidth = 13;
            ctx.stroke();
            angle += span;
          });
          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 15px sans-serif';
          ctx.fillText('60%', cx - 15, cy + 5);

          const steps = [
            { lbl: '1. Query Solved', col: '#38bdf8' },
            { lbl: '2. Score >= 92%', col: '#FFD700' },
            { lbl: '3. Minted SKU', col: '#00FF88' }
          ];
          const nx = bx + bw * 0.54;
          const nw = bw * 0.42;
          steps.forEach((st, idx) => {
            const ny = by + 38 + idx * 52;
            drawRoundRect(nx, ny, nw, 34, 7);
            ctx.fillStyle = 'rgba(15, 23, 42, 0.95)';
            ctx.fill();
            ctx.strokeStyle = st.col;
            ctx.lineWidth = 1.4;
            ctx.stroke();

            ctx.fillStyle = st.col;
            ctx.font = 'bold 10px monospace';
            ctx.fillText(st.lbl, nx + 8, ny + 21, nw - 16);

            if (idx < steps.length - 1) {
              ctx.strokeStyle = '#64748b';
              ctx.beginPath();
              ctx.moveTo(nx + nw * 0.5, ny + 34);
              ctx.lineTo(nx + nw * 0.5, ny + 52);
              ctx.stroke();
              const dotY = ny + 36 + ((animTime * 28 + idx * 9) % 14);
              ctx.fillStyle = '#00FF88';
              ctx.beginPath();
              ctx.arc(nx + nw * 0.5, dotY, 3, 0, Math.PI * 2);
              ctx.fill();
            }
          });
          ctx.fillStyle = '#00FF88';
          ctx.font = 'bold 9px monospace';
          ctx.fillText('■ 60% Scholar  ■ 25% Mesh  ■ 15% Audit', bx + 12, by + bh - 12, bw - 24);
          fx = cx + 18;
          fy = cy;
        } else if (kind === 'agent_pipeline') {
          const nodes = [
            { title: '1. INPUT', sub: 'Sensor/Prompt', col: '#38bdf8' },
            { title: '2. AGENT', sub: 'Verify Tools', col: '#c084fc' },
            { title: '3. GUARD', sub: 'Human Gate', col: '#FFD700' },
            { title: '4. BASE L2', sub: 'Escrow Pay', col: '#00FF88' }
          ];
          const nW = (bw - 36) / 2;
          const nH = 54;
          const pkt = Math.floor(animTime * 1.1) % 4;

          nodes.forEach((nd, i) => {
            const colI = i % 2;
            const rowI = Math.floor(i / 2);
            const xPos = bx + 12 + colI * (nW + 12);
            const yPos = by + 38 + rowI * (nH + 14);
            const isActiveNode = pkt === i;

            drawRoundRect(xPos, yPos, nW, nH, 8);
            ctx.fillStyle = isActiveNode ? 'rgba(0, 255, 136, 0.14)' : '#0b1426';
            ctx.fill();
            ctx.strokeStyle = isActiveNode ? '#00FF88' : nd.col;
            ctx.lineWidth = isActiveNode ? 2.2 : 1.3;
            ctx.stroke();

            ctx.fillStyle = nd.col;
            ctx.font = 'bold 11px monospace';
            ctx.fillText(nd.title, xPos + 10, yPos + 22, nW - 20);
            ctx.fillStyle = '#e2e8f0';
            ctx.font = '10px sans-serif';
            ctx.fillText(nd.sub, xPos + 10, yPos + 40, nW - 20);
          });

          const barY = by + 178;
          ctx.fillStyle = '#94a3b8';
          ctx.font = 'bold 9px monospace';
          ctx.fillText('POLICY GUARDRAIL AUDIT: 99.4%', bx + 12, barY, bw - 24);
          drawRoundRect(bx + 12, barY + 6, bw - 24, 12, 6);
          ctx.fillStyle = '#0f172a';
          ctx.fill();
          drawRoundRect(bx + 12, barY + 6, (bw - 24) * (0.86 + 0.1 * pulse), 12, 6);
          ctx.fillStyle = '#00FF88';
          ctx.fill();

          ctx.fillStyle = '#FFD700';
          ctx.font = 'bold 9px monospace';
          ctx.fillText(`▶ ${activeChapter.highlightMetric}`, bx + 12, by + bh - 12, bw - 24);
          fx = bx + 12 + (pkt % 2) * (nW + 12) + nW * 0.5;
          fy = by + 38 + Math.floor(pkt / 2) * (nH + 14) + nH * 0.5;
        } else if (kind === 'multilingual_globe') {
          const gx = bx + bw * 0.28;
          const gy = by + bh * 0.52;
          const gr = Math.min(36, bw * 0.12);

          [1, 1.35, 1.65].forEach((m, idx) => {
            ctx.beginPath();
            ctx.arc(gx, gy, gr * m + ((animTime * 10 + idx * 12) % 14), 0, Math.PI * 2);
            ctx.strokeStyle = 'rgba(0, 212, 255, 0.22)';
            ctx.lineWidth = 1.2;
            ctx.stroke();
          });

          const gGrad = ctx.createRadialGradient(gx - 10, gy - 10, 4, gx, gy, gr);
          gGrad.addColorStop(0, '#0ea5e9');
          gGrad.addColorStop(1, '#082f49');
          ctx.fillStyle = gGrad;
          ctx.beginPath();
          ctx.arc(gx, gy, gr, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#00FF88';
          ctx.lineWidth = 2;
          ctx.stroke();

          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 10px monospace';
          ctx.fillText('9-LANG', gx - 19, gy - 2);
          ctx.fillStyle = '#00FF88';
          ctx.fillText('SYNC', gx - 14, gy + 12);

          const langs = ['EN', 'SW', 'FR', 'YO', 'HA', 'AR', 'ES', 'ZH', 'PT'];
          const cellW = Math.min(44, (bw * 0.44) / 3);
          langs.forEach((lg, idx) => {
            const colIdx = idx % 3;
            const rowIdx = Math.floor(idx / 3);
            const px = bx + bw * 0.52 + colIdx * (cellW + 6);
            const py = by + 44 + rowIdx * 46;
            const isCurr = lg.toLowerCase() === stateRef.current.language;

            drawRoundRect(px, py, cellW, 30, 7);
            ctx.fillStyle = isCurr ? '#FFD700' : '#0f172a';
            ctx.fill();
            ctx.strokeStyle = isCurr ? '#ffffff' : '#00D4FF';
            ctx.lineWidth = 1.4;
            ctx.stroke();

            ctx.fillStyle = isCurr ? '#000000' : '#ffffff';
            ctx.font = 'bold 11px monospace';
            ctx.fillText(lg, px + cellW * 0.3, py + 19);
          });
          ctx.fillStyle = '#00FF88';
          ctx.font = 'bold 9px monospace';
          ctx.fillText('LAGOS · NAIROBI · ACCRA · CAIRO · KIGALI', bx + 12, by + bh - 12, bw - 24);
          fx = gx;
          fy = gy;
        } else if (kind === 'escrow_bar_shield') {
          const barAreaX = bx + 14;
          const barAreaW = bw - 28;
          const bars = [
            { lbl: 'Tuition 1x', pct: 0.26, col: '#38bdf8' },
            { lbl: '10x Reserve', pct: 0.94, col: '#FFD700' },
            { lbl: '80% Unlock', pct: 0.78 + pulse * 0.08, col: '#00FF88' }
          ];
          bars.forEach((br, idx) => {
            const ry = by + 34 + idx * 32;
            ctx.fillStyle = '#cbd5e1';
            ctx.font = 'bold 9px monospace';
            ctx.fillText(br.lbl, barAreaX, ry + 8);
            drawRoundRect(barAreaX, ry + 12, barAreaW, 11, 5);
            ctx.fillStyle = '#0f172a';
            ctx.fill();
            drawRoundRect(barAreaX, ry + 12, barAreaW * br.pct, 11, 5);
            ctx.fillStyle = br.col;
            ctx.fill();
          });

          const dcx = bx + bw * 0.5;
          const dcy = by + bh - 34;
          const dr = 38;
          ctx.beginPath();
          ctx.arc(dcx, dcy, dr, Math.PI, Math.PI * 2);
          ctx.strokeStyle = '#1e293b';
          ctx.lineWidth = 11;
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(dcx, dcy, dr, Math.PI, Math.PI + Math.PI * (0.82 + 0.08 * pulse));
          ctx.strokeStyle = '#00FF88';
          ctx.lineWidth = 11;
          ctx.stroke();

          ctx.fillStyle = '#FFFFFF';
          ctx.font = 'bold 14px sans-serif';
          ctx.fillText('100% SAFE', dcx - 34, dcy - 4);

          ctx.fillStyle = '#FFD700';
          ctx.font = 'bold 9px monospace';
          ctx.fillText(`▶ ${activeChapter.highlightMetric}`, bx + 12, by + bh - 10, bw - 24);
          fx = dcx;
          fy = dcy - 18;
        } else if (kind === 'hydro_mesh_cluster') {
          const rackX = bx + 14;
          const rackY = by + 38;
          const rackW = bw - 28;

          for (let s = 0; s < 3; s++) {
            const sy = rackY + s * 28;
            drawRoundRect(rackX, sy, rackW, 22, 6);
            ctx.fillStyle = '#0f172a';
            ctx.fill();
            ctx.strokeStyle = '#00D4FF';
            ctx.lineWidth = 1.2;
            ctx.stroke();

            const ledOn = (Math.floor(animTime * 4) + s) % 2 === 0;
            ctx.fillStyle = ledOn ? '#00FF88' : '#0284c7';
            ctx.beginPath();
            ctx.arc(rackX + 12, sy + 11, 3.5, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = '#e2e8f0';
            ctx.font = 'bold 10px monospace';
            ctx.fillText(`Hydro GPU-L40S Pod #0${s + 1} · gVisor OK`, rackX + 24, sy + 14, rackW - 32);
          }

          const cmpY = rackY + 94;
          ctx.fillStyle = '#cbd5e1';
          ctx.font = 'bold 9px monospace';
          ctx.fillText('POWER EFFICIENCY BENCHMARK:', rackX, cmpY);

          drawRoundRect(rackX, cmpY + 8, rackW * 0.62, 22, 5);
          ctx.fillStyle = '#00FF88';
          ctx.fill();
          ctx.fillStyle = '#000000';
          ctx.font = 'bold 10px monospace';
          ctx.fillText('1.08 PUE HYDRO', rackX + 8, cmpY + 23);

          drawRoundRect(rackX, cmpY + 35, rackW * 0.94, 22, 5);
          ctx.fillStyle = '#ef4444';
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 10px monospace';
          ctx.fillText('1.65 PUE LEGACY CLOUD', rackX + 8, cmpY + 50);

          ctx.fillStyle = '#FFD700';
          ctx.font = 'bold 9px monospace';
          ctx.fillText('▶ 68% BANDWIDTH SAVED · TEE ATTESTED', rackX, by + bh - 12, rackW);
          fx = rackX + rackW * 0.5;
          fy = rackY + 42;
        } else {
          // 'kyc_zero_pii_flow'
          const cardX = bx + 14;
          const cardY = by + 38;
          const cardW = bw * 0.44;
          const cardH = 68;

          drawRoundRect(cardX, cardY, cardW, cardH, 8);
          ctx.fillStyle = '#1e293b';
          ctx.fill();
          ctx.strokeStyle = '#38bdf8';
          ctx.lineWidth = 1.5;
          ctx.stroke();

          drawRoundRect(cardX + 8, cardY + 10, 26, 32, 4);
          ctx.fillStyle = '#475569';
          ctx.fill();
          ctx.fillStyle = '#94a3b8';
          ctx.fillRect(cardX + 40, cardY + 14, Math.max(20, cardW - 48), 5);
          ctx.fillRect(cardX + 40, cardY + 24, Math.max(18, cardW - 56), 5);
          ctx.fillStyle = '#00FF88';
          ctx.font = 'bold 9px monospace';
          ctx.fillText('KYC SCAN', cardX + 12, cardY + 58);

          const scanY = cardY + 6 + ((animTime * 44) % (cardH - 12));
          ctx.strokeStyle = '#00FF88';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(cardX + 4, scanY);
          ctx.lineTo(cardX + cardW - 4, scanY);
          ctx.stroke();

          const ramX = cardX + cardW + 12;
          const ramW = bw - (ramX - bx) - 14;
          drawRoundRect(ramX, cardY, ramW, cardH, 8);
          ctx.fillStyle = '#0f172a';
          ctx.fill();
          ctx.strokeStyle = '#00FF88';
          ctx.stroke();
          ctx.fillStyle = '#00FF88';
          ctx.font = 'bold 10px monospace';
          ctx.fillText('IN-RAM ONLY', ramX + 10, cardY + 26, ramW - 20);
          ctx.fillStyle = '#FFD700';
          ctx.fillText('0ms DISK PII', ramX + 10, cardY + 46, ramW - 20);

          const latY = cardY + 84;
          drawRoundRect(bx + 14, latY, bw - 28, 56, 8);
          ctx.fillStyle = 'rgba(0, 212, 255, 0.11)';
          ctx.fill();
          ctx.strokeStyle = '#00D4FF';
          ctx.stroke();
          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 16px sans-serif';
          ctx.fillText('164ms p95  ·  99.4% ACC', bx + 26, latY + 34, bw - 52);

          ctx.fillStyle = '#FFD700';
          ctx.font = 'bold 9px monospace';
          ctx.fillText('▶ ON-CONTINENT EDGE OCR · CBK COMPLIANT', bx + 14, by + bh - 12, bw - 28);
          fx = cardX + cardW * 0.5;
          fy = scanY;
        }

        return { focusX: fx, focusY: fy };
      };

      const activeVisualKind = resolveVisualKind();
      const chapterSlides =
        activeChapter.slideImages && activeChapter.slideImages.length > 0
          ? activeChapter.slideImages
          : [LECTURE_VISUAL_SLIDE_URLS[chapterIdx % LECTURE_VISUAL_SLIDE_URLS.length]];
      const chapterCaptions =
        activeChapter.slideCaptions && activeChapter.slideCaptions.length > 0
          ? activeChapter.slideCaptions
          : [activeChapter.highlightMetric];

      const effectiveSlideIdx =
        typeof pinnedSlideIdx === 'number'
          ? pinnedSlideIdx % chapterSlides.length
          : Math.floor(localChapterTime / 8) % chapterSlides.length;

      const baseSlideUrl = spotlight?.slideImage || chapterSlides[effectiveSlideIdx];
      const baseSlideCaption = spotlight
        ? `Visualizing: ${spotlight.studentName}'s Question`
        : chapterCaptions[effectiveSlideIdx % chapterCaptions.length] || activeChapter.highlightMetric;

      // Auto-match what the tutor or student Q&A is actively talking about (e.g., Kainji Dam, Kano Lab, Cocoa Co-op, Scholars)
      const speechContextText = spotlight
        ? `${spotlight.question} ${spotlight.tutorAnswer}`
        : askingClass
        ? `${activeChapter.classQuestion} ${activeChapter.title}`
        : `${spokenSpeechText} ${activeChapter.spokenScript} ${activeChapter.title}`;

      const speechMatchedCue = resolveSpeechMatchedCue(
        speechContextText,
        activeChapter.title,
        baseSlideUrl,
        baseSlideCaption
      );

      let activeSlideUrl = baseSlideUrl;
      let activeSlideCaption = baseSlideCaption;
      let activeSlideTag = `VISUAL SLIDE ${effectiveSlideIdx + 1}/${chapterSlides.length}`;
      let activeMotionFx: SmartboardMotionFx = speechMatchedCue.motionFx;

      if (customSlide && customSlide.url) {
        activeSlideUrl = customSlide.url;
        activeSlideCaption = customSlide.caption;
        activeSlideTag = customSlide.tag || 'INSTANT GENERATED VISUAL';
        activeMotionFx =
          customSlide.motionFx ||
          resolveSpeechMatchedCue(
            customSlide.caption,
            activeChapter.title,
            customSlide.url,
            customSlide.caption
          ).motionFx;
      } else if (typeof pinnedSlideIdx === 'number') {
        activeSlideUrl = chapterSlides[effectiveSlideIdx];
        activeSlideCaption =
          chapterCaptions[effectiveSlideIdx % chapterCaptions.length] || activeChapter.highlightMetric;
        activeSlideTag = `PINNED SLIDE ${effectiveSlideIdx + 1}/${chapterSlides.length}`;
        activeMotionFx = resolveSpeechMatchedCue(
          activeSlideCaption,
          activeChapter.title,
          activeSlideUrl,
          activeSlideCaption
        ).motionFx;
      } else if (speechMatchedCue.motionFx !== 'default_sweep') {
        activeSlideUrl = speechMatchedCue.url;
        activeSlideCaption = speechMatchedCue.caption;
        activeSlideTag = speechMatchedCue.tag;
        activeMotionFx = speechMatchedCue.motionFx;
      }

      if (spotlight) {
        // 3-COLUMN VISUAL Q&A MODE: Question & Answer on Left | Animated Slide Picture in Center | Infographic on Right
        const leftW = boardW * 0.42;
        const midX = boardX + boardW * 0.45;
        const midW = boardW * 0.27;
        const rightX = boardX + boardW * 0.735;
        const rightW = boardW * 0.25;

        drawRoundRect(writeX, boardY + 86, leftW, 84, 10);
        ctx.fillStyle = 'rgba(255, 215, 0, 0.12)';
        ctx.fill();
        ctx.strokeStyle = '#FFD700';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.fillStyle = '#FFD700';
        ctx.font = 'bold 10px monospace';
        ctx.fillText(
          `✋ QUESTION · ${spotlight.studentName.toUpperCase()} (${spotlight.studentType.toUpperCase()}):`,
          writeX + 10,
          boardY + 104,
          leftW - 20
        );

        ctx.fillStyle = '#fef08a';
        ctx.font = 'bold 13px sans-serif';
        const qWords = spotlight.question.split(' ');
        let qLine = '';
        let qY = boardY + 124;
        for (const wd of qWords) {
          const test = qLine ? `${qLine} ${wd}` : wd;
          if (ctx.measureText(test).width > leftW - 22) {
            ctx.fillText(qLine, writeX + 10, qY);
            qLine = wd;
            qY += 17;
          } else {
            qLine = test;
          }
        }
        if (qLine) ctx.fillText(qLine, writeX + 10, qY);

        drawRoundRect(writeX, boardY + 178, leftW, 148, 10);
        ctx.fillStyle = 'rgba(0, 255, 136, 0.08)';
        ctx.fill();
        ctx.strokeStyle = '#00FF88';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.fillStyle = '#00FF88';
        ctx.font = 'bold 10px monospace';
        ctx.fillText('🎙 TUTOR LIVE EXPLANATION:', writeX + 10, boardY + 198);

        ctx.fillStyle = '#ffffff';
        ctx.font = '13px sans-serif';
        const aWords = spotlight.tutorAnswer.split(' ');
        let aLine = '';
        let aY = boardY + 218;
        for (const wd of aWords) {
          const test = aLine ? `${aLine} ${wd}` : wd;
          if (ctx.measureText(test).width > leftW - 22) {
            ctx.fillText(aLine, writeX + 10, aY);
            aLine = wd;
            aY += 18;
          } else {
            aLine = test;
          }
        }
        if (aLine) ctx.fillText(aLine, writeX + 10, aY);

        drawSmartboardPhotoBanner(
          midX,
          boardY + 86,
          midW,
          240,
          activeSlideUrl,
          activeSlideCaption,
          customSlide ? activeSlideTag : 'Q&A VISUAL PICTURE',
          activeMotionFx
        );

        const focus = drawSmartboardInfographic(
          activeVisualKind,
          rightX,
          boardY + 86,
          rightW,
          240,
          'LIVE ANSWER DIAGRAM'
        );
        cursorBoardX = focus.focusX;
        cursorBoardY = focus.focusY;
      } else if (askingClass) {
        const leftW = boardW * 0.42;
        const midX = boardX + boardW * 0.45;
        const midW = boardW * 0.27;
        const rightX = boardX + boardW * 0.735;
        const rightW = boardW * 0.25;

        drawRoundRect(writeX, boardY + 88, leftW, 210, 12);
        ctx.fillStyle = 'rgba(255, 215, 0, 0.11)';
        ctx.fill();
        ctx.strokeStyle = '#FFD700';
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.fillStyle = '#FFD700';
        ctx.font = 'bold 11px monospace';
        ctx.fillText(
          '✋ TUTOR ASKING CLASS — HANDS UP:',
          writeX + 14,
          boardY + 114,
          leftW - 28
        );

        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 17px sans-serif';
        const cqWords = activeChapter.classQuestion.split(' ');
        let cLine = '';
        let cY = boardY + 146;
        for (const wd of cqWords) {
          const test = cLine ? `${cLine} ${wd}` : wd;
          if (ctx.measureText(test).width > leftW - 30) {
            ctx.fillText(cLine, writeX + 14, cY);
            cLine = wd;
            cY += 23;
          } else {
            cLine = test;
          }
        }
        if (cLine) ctx.fillText(cLine, writeX + 14, cY);

        ctx.fillStyle = '#00FF88';
        ctx.font = 'bold 11px monospace';
        ctx.fillText(
          `${raisedSeats.length} Human & AI Scholars Raised Hands!`,
          writeX + 14,
          boardY + 276
        );

        drawSmartboardPhotoBanner(
          midX,
          boardY + 88,
          midW,
          210,
          activeSlideUrl,
          activeSlideCaption,
          customSlide ? activeSlideTag : 'TOPIC VISUAL SLIDE',
          activeMotionFx
        );

        const focus = drawSmartboardInfographic(
          activeVisualKind,
          rightX,
          boardY + 88,
          rightW,
          210,
          'TOPIC INFOGRAPHIC'
        );
        cursorBoardX = focus.focusX;
        cursorBoardY = focus.focusY;
      } else {
        // 3-ZONE VIRTUAL VISUAL SMARTBOARD:
        // Zone 1 (Left 33%): Written Bullets + Formula | Zone 2 (Center 33%): Animated Banner/Photo | Zone 3 (Right 31%): Infographic Chart
        const lines = activeChapter.boardLines;
        const totalChars = lines.reduce((acc, l) => acc + l.length, 0);
        let charsAllowed = Math.floor(totalChars * boardRevealProgress);
        const maxLeftColW = boardW * 0.31;

        let lineY = boardY + 106;
        for (let i = 0; i < lines.length; i++) {
          const full = lines[i];
          const take = Math.max(0, Math.min(full.length, charsAllowed));
          const partial = full.slice(0, take);
          charsAllowed -= take;

          ctx.fillStyle = i === 0 ? '#00FF88' : '#e2e8f0';
          ctx.font = i === 0 ? 'bold 15px sans-serif' : '14px sans-serif';
          ctx.fillText(partial, writeX, lineY, maxLeftColW);

          if (take > 0 && take < full.length) {
            cursorBoardX = writeX + Math.min(maxLeftColW, ctx.measureText(partial).width) + 8;
            cursorBoardY = lineY - 6;
            ctx.fillStyle = '#FFD700';
            ctx.beginPath();
            ctx.arc(cursorBoardX, cursorBoardY, 5, 0, Math.PI * 2);
            ctx.fill();
          }
          lineY += 32;
        }

        // Compact Logic/Formula Box below written steps
        const codeStripY = boardY + 214;
        drawRoundRect(writeX, codeStripY, maxLeftColW, 74, 8);
        ctx.fillStyle = 'rgba(2, 6, 23, 0.9)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(0, 255, 136, 0.35)';
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.fillStyle = '#38bdf8';
        ctx.font = 'bold 9px monospace';
        ctx.fillText('KEY FORMULA / SMART CONTRACT:', writeX + 8, codeStripY + 16, maxLeftColW - 16);
        ctx.fillStyle = '#00FF88';
        ctx.font = 'bold 10px monospace';
        const codeRows = activeChapter.codeOrFormula.split('\n').slice(0, 2);
        codeRows.forEach((cr, rIdx) => {
          ctx.fillText(cr.slice(0, 44), writeX + 8, codeStripY + 34 + rIdx * 17, maxLeftColW - 16);
        });

        // Zone 2 (Center): Animated Photo / Lecture Banner Slide
        const slideX = boardX + boardW * 0.35;
        const slideY = boardY + 86;
        const slideW = boardW * 0.32;
        const slideH = 240;

        const slideFocus = drawSmartboardPhotoBanner(
          slideX,
          slideY,
          slideW,
          slideH,
          activeSlideUrl,
          activeSlideCaption,
          activeSlideTag,
          activeMotionFx
        );

        // Zone 3 (Right): Live Data Infographic Chart
        const boxX = boardX + boardW * 0.685;
        const boxY = boardY + 86;
        const boxW = boardW * 0.3;
        const boxH = 240;

        const infoFocus = drawSmartboardInfographic(
          activeVisualKind,
          boxX,
          boxY,
          boxW,
          boxH,
          'LIVE INFOGRAPHIC DIAGRAM'
        );

        if (boardRevealProgress > 0.45 && boardRevealProgress < 0.72) {
          cursorBoardX = slideFocus.focusX + Math.sin(animTime * 1.2) * 35;
          cursorBoardY = slideFocus.focusY;
        } else if (boardRevealProgress >= 0.72) {
          cursorBoardX = infoFocus.focusX;
          cursorBoardY = infoFocus.focusY;
        }
      }

      // Chalk Tray
      ctx.fillStyle = '#475569';
      ctx.fillRect(boardX + 20, boardY + boardH - 4, boardW - 40, 8);

      // 3. Polished Wooden Auditorium Stage Floor (Wide Walking Runway so full shoes stand cleanly!)
      const floorTopY = 456;
      const floorBotY = 516;
      const shoeBaselineY = 498;

      const floorGrad = ctx.createLinearGradient(0, floorTopY, 0, floorBotY);
      floorGrad.addColorStop(0, '#592809');
      floorGrad.addColorStop(0.55, '#3b1904');
      floorGrad.addColorStop(1, '#1a0900');
      ctx.fillStyle = floorGrad;
      ctx.fillRect(0, floorTopY, w, floorBotY - floorTopY);

      // Floor plank perspective lines
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.18)';
      ctx.lineWidth = 1;
      for (let fx = 80; fx < w; fx += 120) {
        ctx.beginPath();
        ctx.moveTo(fx, floorTopY);
        ctx.lineTo(fx + (fx - w / 2) * 0.18, floorBotY);
        ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(255, 215, 0, 0.3)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, floorTopY);
      ctx.lineTo(w, floorTopY);
      ctx.stroke();

      // Timber Lecture Podium on far-left wing
      ctx.fillStyle = '#271306';
      ctx.fillRect(72, shoeBaselineY - 122, 46, 122);
      ctx.fillStyle = '#78350f';
      ctx.fillRect(62, shoeBaselineY - 128, 66, 10);

      // 4. FULL-BODY REAL HUMAN AI TUTOR (COMPLETE CLOTHES, TROUSERS & SHOES) WALKING & SPEAKING
      // Walks smoothly across left -> center -> right on the wooden stage floor without crowding board text
      const pacePhase = animTime * 0.34;
      const walkWave = Math.sin(pacePhase);
      const targetTutorX =
        spotlight || askingClass
          ? w * 0.5 + Math.sin(animTime * 0.32) * 180
          : boardRevealProgress < 0.72
          ? 210 + boardRevealProgress * 420
          : w * 0.5 + walkWave * 370;

      const tutorX = prevTutorX + (targetTutorX - prevTutorX) * 0.042;
      const walkVel = tutorX - prevTutorX;
      prevTutorX = tutorX;

      const walkSpeedNorm = Math.min(1, Math.abs(walkVel) / 1.45);
      const culturalCutout = culturalCutoutsRef.current[lang as CulturalCutoutKey];
      const activeCutout =
        culturalCutout ||
        (gender === 'male' ? maleFullCutoutRef.current : femaleFullCutoutRef.current);
      const activeRig = culturalCutout
        ? CULTURAL_FULL_RIGS[lang as CulturalCutoutKey]
        : FULL_TUTOR_RIGS[gender];
      const attireInfo = CULTURAL_TUTOR_ATTIRES[lang];

      // Full-body proportions matching 420x752 studio cutout with clean unshadowed floor stance
      const tutorW = 224;
      const tutorH = 402;
      const shoeBottomOffset = tutorH * (activeRig.shoeBottomFrac ?? 0.962);
      const stridePhase = animTime * 6.2;
      const strideBob = playing ? Math.abs(Math.sin(stridePhase)) * 5.2 * walkSpeedNorm : 0;
      const breathScaleY = 1 + Math.sin(animTime * 2.1) * 0.006;
      const walkTilt = playing ? Math.max(-0.024, Math.min(0.024, walkVel * 0.009)) : 0;
      const facingLeft = walkVel < -0.35;

      const leftFootStepX = Math.sin(stridePhase) * 8 * walkSpeedNorm;
      const rightFootStepX = -leftFootStepX;

      if (activeCutout) {
        const cw = activeCutout.width;
        const ch = activeCutout.height;
        const topY = shoeBaselineY - shoeBottomOffset - strideBob;
        const leftX = tutorX - tutorW / 2;

        ctx.save();
        ctx.translate(tutorX, shoeBaselineY - strideBob);
        ctx.rotate(walkTilt);
        ctx.scale(facingLeft ? -1 : 1, breathScaleY);
        ctx.translate(-tutorX, -(shoeBaselineY - strideBob));

        // A) Upper Body & Cultural Attire + Head (0% .. 58% height, zero overlap)
        const splitNorm = 0.58;
        ctx.drawImage(
          activeCutout,
          0,
          0,
          cw,
          ch * splitNorm,
          leftX,
          topY,
          tutorW,
          tutorH * splitNorm
        );

        // B) Lower Trousers / Robe Skirt & Shoes — Animated Two-Leg Stride Swing (Zero floor shadow)
        const leftLift = playing ? Math.max(0, Math.sin(stridePhase)) * 5.5 * walkSpeedNorm : 0;
        const rightLift = playing ? Math.max(0, -Math.sin(stridePhase)) * 5.5 * walkSpeedNorm : 0;

        // Left Leg + Left Shoe
        ctx.drawImage(
          activeCutout,
          0,
          ch * splitNorm,
          cw * 0.5,
          ch * (1 - splitNorm),
          leftX + leftFootStepX * 0.65,
          topY + tutorH * splitNorm - leftLift,
          tutorW * 0.5,
          tutorH * (1 - splitNorm)
        );

        // Right Leg + Right Shoe
        ctx.drawImage(
          activeCutout,
          cw * 0.5,
          ch * splitNorm,
          cw * 0.5,
          ch * (1 - splitNorm),
          leftX + tutorW * 0.5 + rightFootStepX * 0.65,
          topY + tutorH * splitNorm - rightLift,
          tutorW * 0.5,
          tutorH * (1 - splitNorm)
        );

        // Traditional cultural academic sash accent for English, Spanish & Portuguese
        if (!culturalCutout && attireInfo?.stoleColors) {
          drawCulturalAcademicStoleOverlay(
            ctx,
            leftX,
            topY,
            tutorW,
            tutorH,
            attireInfo.stoleColors
          );
        }

        // C) Real Human Mouth Opening & Eye Blinking Directly on the Tutor's Face
        drawHumanMouthAndBlink(
          ctx,
          activeCutout,
          cw,
          ch,
          leftX,
          topY,
          tutorW,
          tutorH,
          activeRig,
          mouthOpen,
          animTime
        );

        ctx.restore();
      }

      // Laser demonstration beam connecting Tutor's hand to the active Smartboard formula
      if (playing && !spotlight && !askingClass) {
        const handWorldX = tutorX + (facingLeft ? -34 : 34);
        const handWorldY = shoeBaselineY - tutorH * 0.56 - strideBob;
        ctx.save();
        ctx.strokeStyle = 'rgba(0, 255, 136, 0.42)';
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.moveTo(handWorldX, handWorldY);
        ctx.lineTo(cursorBoardX, cursorBoardY);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = '#00FF88';
        ctx.beginPath();
        ctx.arc(cursorBoardX, cursorBoardY, 5 + mouthOpen * 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Clean Live Voice Equalizer beside the podium/floor edge when Tutor speaks
      if (activeAudioSpeaking) {
        const eqStartX = tutorX + 86;
        const eqBaseY = shoeBaselineY - 22;
        for (let b = 0; b < 6; b++) {
          const bh = 6 + Math.abs(Math.sin(animTime * 11 + b * 0.9)) * (12 + mouthOpen * 16);
          ctx.fillStyle = '#00FF88';
          ctx.fillRect(eqStartX + b * 6, eqBaseY - bh, 4, bh);
        }
      }

      // 5. PHOTOREALISTIC HUMAN & AI STUDENTS SITTING AT LECTURE DESKS (Front Row Watching & Raising Hands!)
      ctx.fillStyle = '#070b14';
      ctx.fillRect(0, floorBotY, w, h - floorBotY);

      const seatCount = SEAT_PORTRAITS.length;
      const seatSpacing = (w - 84) / seatCount;

      for (let i = 0; i < seatCount; i++) {
        const sx = 42 + i * seatSpacing + seatSpacing / 2;
        const sy = h - 38;
        const isHandUp = raisedSeats.includes(i);
        const isStudentActive =
          spotlight &&
          SEAT_LABELS[i].toLowerCase().includes(spotlight.studentName.split(' ')[0].toLowerCase());

        const headBob = playing ? Math.sin(animTime * 2.0 + i * 1.4) * 1.6 : 0;
        const portraitImg = seatImgsRef.current[i];

        const frameW = 104;
        const frameH = 74;
        const frameX = sx - frameW / 2;
        const frameY = sy - frameH + 6 + headBob;

        ctx.save();
        drawRoundRect(frameX, frameY, frameW, frameH, 12);
        ctx.clip();
        if (portraitImg && portraitImg.complete) {
          const pAspect = portraitImg.width / Math.max(1, portraitImg.height);
          let dw = frameW;
          let dh = frameW / pAspect;
          if (dh < frameH) {
            dh = frameH;
            dw = frameH * pAspect;
          }
          ctx.drawImage(
            portraitImg,
            frameX + (frameW - dw) / 2,
            frameY + (frameH - dh) * 0.25,
            dw,
            dh
          );
        } else {
          ctx.fillStyle = '#1e293b';
          ctx.fillRect(frameX, frameY, frameW, frameH);
        }
        ctx.restore();

        drawRoundRect(frameX, frameY, frameW, frameH, 12);
        ctx.strokeStyle = isStudentActive
          ? '#00FF88'
          : isHandUp
          ? '#FFD700'
          : i === 2 || i === 6
          ? 'rgba(192, 132, 252, 0.7)'
          : 'rgba(56, 189, 248, 0.55)';
        ctx.lineWidth = isHandUp || isStudentActive ? 2.5 : 1.5;
        ctx.stroke();

        if (isStudentActive) {
          drawRoundRect(sx - 56, frameY - 26, 112, 21, 8);
          ctx.fillStyle = '#00FF88';
          ctx.fill();
          ctx.fillStyle = '#000000';
          ctx.font = 'bold 10px monospace';
          ctx.fillText('💬 ASKING TUTOR', sx - 47, frameY - 11);
        } else if (isHandUp) {
          const wave = Math.sin(animTime * 5.2 + i) * 3.5;
          // Raised hand visual arm + golden hand badge popping clearly above seat
          ctx.strokeStyle = '#FFD700';
          ctx.lineWidth = 4;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(sx + 46, frameY + 24);
          ctx.lineTo(sx + 50 + wave * 0.4, frameY - 8);
          ctx.stroke();

          drawRoundRect(sx - 48 + wave * 0.4, frameY - 26, 96, 21, 8);
          ctx.fillStyle = '#FFD700';
          ctx.fill();
          ctx.fillStyle = '#000000';
          ctx.font = 'bold 10px monospace';
          ctx.fillText('✋ QUESTION!', sx - 38 + wave * 0.4, frameY - 12);
        }

        drawRoundRect(sx - 66, sy + 2, 132, 32, 8);
        ctx.fillStyle = '#291709';
        ctx.fill();
        ctx.strokeStyle = isHandUp ? '#FFD700' : 'rgba(245, 158, 11, 0.28)';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.fillStyle = isHandUp ? '#FFD700' : '#e2e8f0';
        ctx.font = 'bold 10px monospace';
        const lblW = ctx.measureText(SEAT_LABELS[i]).width;
        ctx.fillText(SEAT_LABELS[i], sx - lblW / 2, sy + 22);
      }

      ctx.restore();
      rafId = requestAnimationFrame(drawFrame);
    };

    rafId = requestAnimationFrame(drawFrame);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const handleTogglePiP = async () => {
    const video = videoRef.current as (HTMLVideoElement & {
      requestPictureInPicture?: () => Promise<void>;
    }) | null;
    if (!video) return;
    try {
      if (document.pictureInPictureElement) {
        await document.exitPictureInPicture();
      } else if (typeof video.requestPictureInPicture === 'function') {
        await video.requestPictureInPicture();
      }
    } catch {
      // ignore PiP restrictions
    }
  };

  const handleFullscreen = () => {
    const el = stageContainerRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else if (el.requestFullscreen) {
      el.requestFullscreen().catch(() => {});
    }
  };

  const clampPanForZoom = (panX: number, panY: number, z: number) => {
    const w = 1280;
    const h = 640;
    const maxPanX = (w / 2) * (1 - 1 / Math.max(1, z));
    const maxPanY = (h / 2) * (1 - 1 / Math.max(1, z));
    return {
      x: Math.max(-maxPanX, Math.min(maxPanX, panX)),
      y: Math.max(-maxPanY, Math.min(maxPanY, panY))
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (zoomScale <= 1.01) {
      dragStateRef.current.active = false;
      dragStateRef.current.didDrag = false;
      return;
    }
    dragStateRef.current = {
      active: true,
      didDrag: false,
      startClientX: e.clientX,
      startClientY: e.clientY,
      startPanX: zoomPan.x,
      startPanY: zoomPan.y
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStateRef.current.active || zoomScale <= 1.01 || !onPanChange) return;
    const dx = e.clientX - dragStateRef.current.startClientX;
    const dy = e.clientY - dragStateRef.current.startClientY;
    if (Math.hypot(dx, dy) > 4) {
      dragStateRef.current.didDrag = true;
    }
    const containerW = stageContainerRef.current?.clientWidth || 1280;
    const worldScale = 1280 / (containerW * zoomScale);
    const next = clampPanForZoom(
      dragStateRef.current.startPanX - dx * worldScale,
      dragStateRef.current.startPanY - dy * worldScale,
      zoomScale
    );
    onPanChange(next);
  };

  const handlePointerUp = () => {
    dragStateRef.current.active = false;
  };

  const handleStageClick = () => {
    if (dragStateRef.current.didDrag) {
      dragStateRef.current.didDrag = false;
      return;
    }
    onTogglePlay();
  };

  const stepZoom = (delta: number) => {
    if (!onZoomChange) return;
    const next = Math.max(1, Math.min(3.0, Number((zoomScale + delta).toFixed(2))));
    onZoomChange(next);
    if (onPanChange) {
      if (next <= 1.01) {
        onPanChange({ x: 0, y: 0 });
      } else {
        onPanChange(clampPanForZoom(zoomPan.x, zoomPan.y, next));
      }
    }
  };

  return (
    <div
      ref={stageContainerRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
      className={`relative rounded-3xl bg-zinc-950 border border-zinc-800 overflow-hidden shadow-2xl group select-none ${
        zoomScale > 1.01 ? 'cursor-grab active:cursor-grabbing' : 'cursor-pointer'
      }`}
    >
      <canvas
        ref={canvasRef}
        width={1280}
        height={640}
        onClick={handleStageClick}
        className={`w-full h-auto aspect-[2/1] block ${
          streamAttached ? 'hidden' : 'block'
        }`}
      />

      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        onClick={handleStageClick}
        className={`w-full h-auto aspect-[2/1] block ${
          streamAttached ? 'block' : 'hidden'
        }`}
      />

      <div
        onClick={(e) => e.stopPropagation()}
        className="absolute top-2.5 right-2.5 z-20 flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition"
      >
        {onZoomChange && (
          <div className="flex items-center gap-1 bg-black/80 border border-zinc-700 rounded-lg p-0.5">
            <button
              type="button"
              onClick={() => stepZoom(-0.25)}
              disabled={zoomScale <= 1}
              className="p-1.5 rounded-md text-zinc-200 hover:text-white hover:bg-zinc-800 disabled:opacity-40 cursor-pointer"
              title="Zoom Out Lecture Screen"
              aria-label="Zoom Out Lecture Screen"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="px-1.5 text-[10px] font-bold text-[#FFD700] tabular-nums">
              {Math.round(zoomScale * 100)}%
            </span>
            <button
              type="button"
              onClick={() => stepZoom(0.25)}
              disabled={zoomScale >= 3}
              className="p-1.5 rounded-md text-zinc-200 hover:text-white hover:bg-zinc-800 disabled:opacity-40 cursor-pointer"
              title="Zoom In Lecture Screen"
              aria-label="Zoom In Lecture Screen"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            {zoomScale > 1 && (
              <button
                type="button"
                onClick={() => {
                  onZoomChange(1);
                  onPanChange?.({ x: 0, y: 0 });
                }}
                className="p-1.5 rounded-md text-cyan-300 hover:text-white hover:bg-zinc-800 cursor-pointer"
                title="Reset Zoom (100%)"
                aria-label="Reset Zoom"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}
        {streamAttached && (
          <button
            type="button"
            onClick={handleTogglePiP}
            className="p-1.5 rounded-lg bg-black/75 hover:bg-black border border-zinc-700 text-zinc-200 hover:text-white cursor-pointer"
            title="Picture-in-Picture"
          >
            <PictureInPicture2 className="w-3.5 h-3.5" />
          </button>
        )}
        <button
          type="button"
          onClick={handleFullscreen}
          className="p-1.5 rounded-lg bg-black/75 hover:bg-black border border-zinc-700 text-zinc-200 hover:text-white cursor-pointer"
          title="Fullscreen Lecture Room"
        >
          <Maximize2 className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
