import React, { useState } from 'react';

const SCENE_PALETTES: Record<
  string,
  { bgA: string; bgB: string; accent: string; secondary: string; title: string; subtitle: string; code: string }
> = {
  'fintech-exchange': {
    bgA: '#081523',
    bgB: '#0E2438',
    accent: '#10B981',
    secondary: '#38BDF8',
    title: 'FINTECH & GLOBAL COMMERCE EXCHANGE',
    subtitle: 'Server-Verified Multi-Currency Settlement · HMAC Webhooks · Invoicing',
    code: 'CITY 06 · COMMERCE'
  },
  'robotics-telemetry': {
    bgA: '#0B1324',
    bgB: '#162038',
    accent: '#38BDF8',
    secondary: '#FFD700',
    title: 'ROBOTICS, IOT & INTELLIGENT INFRASTRUCTURE',
    subtitle: 'Articulated Automation · Agri-Drones · Edge Telemetry Sensors',
    code: 'CITY 07 · ROBOTICS'
  },
  'polyglot-stage': {
    bgA: '#131024',
    bgB: '#1D1836',
    accent: '#FFD700',
    secondary: '#38BDF8',
    title: 'POLYGLOT INTERPRETATION AUDITORIUM',
    subtitle: 'EN · YO · HA · IG · SW · FR · AR · ZH — Multilingual Visitor Guidance',
    code: 'STORY 17 · POLYGLOT'
  },
  'aegis-observatory': {
    bgA: '#0A1618',
    bgB: '#11262B',
    accent: '#10B981',
    secondary: '#F59E0B',
    title: 'AEGIS NEXUS & VITALIS SENTINEL DOME',
    subtitle: 'Owner Moderation · Hash-Chained Audit · Asset & Payment Verification',
    code: 'STORY 18 · SECURITY'
  },
  'education-campus': {
    bgA: '#091528',
    bgB: '#122645',
    accent: '#38BDF8',
    secondary: '#FFD700',
    title: 'GLOBAL EDUCATION CITY',
    subtitle: '6 Academic Schools · 30 Certifications · NYAIE Workforce Labs',
    code: 'CITY 01 · ACADEMY'
  },
  'ai-nexus': {
    bgA: '#141222',
    bgB: '#231D3A',
    accent: '#FFD700',
    secondary: '#38BDF8',
    title: 'AI INNOVATION CITY',
    subtitle: 'Autonomous Agents · Cognitive Intelligence · Human Escalation Safety',
    code: 'CITY 02 · COGNITIVE AI'
  },
  'web3-citadel': {
    bgA: '#081829',
    bgB: '#0F2A44',
    accent: '#38BDF8',
    secondary: '#10B981',
    title: 'BLOCKCHAIN & WEB3 CITY',
    subtitle: 'Audited Smart Contracts · L2 Protocols · International Regulatory Observatory',
    code: 'CITY 03 · WEB3'
  },
  'compute-foundry': {
    bgA: '#071B19',
    bgB: '#0F302B',
    accent: '#10B981',
    secondary: '#38BDF8',
    title: 'MINING & AUTONOMOUS COMPUTING CITY',
    subtitle: 'Hydro-Cooled GPU Racks · Consented Edge Fleet · 1.08 PUE Telemetry',
    code: 'CITY 04 · UADC COMPUTE'
  },
  'minting-vault': {
    bgA: '#18140C',
    bgB: '#2A2212',
    accent: '#F59E0B',
    secondary: '#38BDF8',
    title: 'MINTING & DIGITAL ASSETS CITY',
    subtitle: 'Educational Testnet Credentials · Origin DNA Provenance · Tamper-Evident Proofs',
    code: 'CITY 05 · PROVENANCE'
  },
  'green-grid': {
    bgA: '#071A13',
    bgB: '#0E2E21',
    accent: '#10B981',
    secondary: '#FFD700',
    title: 'GREEN TECHNOLOGY CITY',
    subtitle: 'Solar Microgrids · Hydro Data Centers · Circular Hardware Recovery',
    code: 'CITY 08 · GREEN TECH'
  },
  'africa-pavilion': {
    bgA: '#171309',
    bgB: '#29200E',
    accent: '#FFD700',
    secondary: '#10B981',
    title: 'AFRICAN INNOVATION CITY',
    subtitle: 'Lagos · Port Harcourt · Nairobi · Accra · Kigali Continental Builders',
    code: 'CITY 09 · AFRICA'
  },
  'enterprise-concours': {
    bgA: '#0B1220',
    bgB: '#162238',
    accent: '#38BDF8',
    secondary: '#FFD700',
    title: 'GLOBAL ENTERPRISE CITY',
    subtitle: 'Institutional Procurement · Deal Room Mandates · Private Briefings',
    code: 'CITY 10 · ENTERPRISE'
  },
  'creator-studio': {
    bgA: '#18111D',
    bgB: '#281B30',
    accent: '#F59E0B',
    secondary: '#38BDF8',
    title: 'CREATOR ECONOMY CITY',
    subtitle: 'BAA AI TV 24/7 · 4D Knowledge Library · 60/40 Creator IP Marketplace',
    code: 'CITY 11 · CREATORS'
  },
  'science-dome': {
    bgA: '#091622',
    bgB: '#10273B',
    accent: '#38BDF8',
    secondary: '#10B981',
    title: 'SCIENCE & FUTURE RESEARCH CITY',
    subtitle: 'Biotech Screening · Climate Computing · Symbiotic Engineering Labs',
    code: 'CITY 12 · RESEARCH'
  }
};

export const ExpoverseArchitecturalSvg: React.FC<{
  sceneId?: string;
  label?: string;
  className?: string;
}> = ({ sceneId = 'ai-nexus', label, className = 'w-full h-full' }) => {
  const palette = SCENE_PALETTES[sceneId] || SCENE_PALETTES['ai-nexus'];

  return (
    <svg
      viewBox="0 0 1280 720"
      className={className}
      role="img"
      aria-label={label || palette.title}
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <linearGradient id={`bg-${sceneId}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={palette.bgA} />
          <stop offset="55%" stopColor={palette.bgB} />
          <stop offset="100%" stopColor="#07090F" />
        </linearGradient>
        <linearGradient id={`beam-${sceneId}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={palette.accent} stopOpacity="0.32" />
          <stop offset="100%" stopColor={palette.accent} stopOpacity="0" />
        </linearGradient>
      </defs>

      <rect width="1280" height="720" fill={`url(#bg-${sceneId})`} />

      {/* Architectural Horizon Grid */}
      <g stroke="#ffffff" strokeOpacity="0.06" strokeWidth="1">
        <line x1="0" y1="160" x2="1280" y2="160" />
        <line x1="0" y1="320" x2="1280" y2="320" />
        <line x1="0" y1="480" x2="1280" y2="480" />
        <line x1="256" y1="0" x2="256" y2="720" />
        <line x1="512" y1="0" x2="512" y2="720" />
        <line x1="768" y1="0" x2="768" y2="720" />
        <line x1="1024" y1="0" x2="1024" y2="720" />
      </g>

      {/* Architectural Pavilion Skylight & Columns */}
      <polygon points="640,95 1120,470 160,470" fill={`url(#beam-${sceneId})`} />
      <g fill="none" stroke={palette.accent} strokeOpacity="0.45" strokeWidth="2">
        <path d="M180 510 Q640 120 1100 510" />
        <path d="M270 510 Q640 205 1010 510" stroke={palette.secondary} strokeOpacity="0.4" />
        <line x1="120" y1="510" x2="1160" y2="510" stroke="#94A3B8" strokeOpacity="0.3" />
      </g>

      {/* Geometric Pavilion Nodes */}
      <g>
        <rect x="250" y="340" width="160" height="170" rx="6" fill="#0B111E" stroke={palette.secondary} strokeWidth="2" />
        <rect x="470" y="275" width="340" height="235" rx="8" fill="#0E1525" stroke={palette.accent} strokeWidth="2.5" />
        <rect x="870" y="340" width="160" height="170" rx="6" fill="#0B111E" stroke={palette.secondary} strokeWidth="2" />

        {/* Central Exhibition Hall Windows */}
        <line x1="510" y1="325" x2="770" y2="325" stroke={palette.accent} strokeWidth="4" />
        <line x1="510" y1="365" x2="720" y2="365" stroke="#CBD5E1" strokeOpacity="0.5" strokeWidth="3" />
        <line x1="510" y1="395" x2="680" y2="395" stroke="#CBD5E1" strokeOpacity="0.35" strokeWidth="3" />
        <circle cx="640" cy="215" r="34" fill="#0A0F1B" stroke={palette.accent} strokeWidth="3" />
        <circle cx="640" cy="215" r="14" fill={palette.secondary} />
      </g>

      {/* Architectural Plinth Copy */}
      <text
        x="84"
        y="108"
        fill={palette.accent}
        fontFamily="monospace"
        fontSize="20"
        fontWeight="700"
        letterSpacing="3"
      >
        {palette.code}
      </text>
      <text x="84" y="608" fill="#FFFFFF" fontFamily="sans-serif" fontSize="34" fontWeight="800">
        {label || palette.title}
      </text>
      <text x="84" y="652" fill="#94A3B8" fontFamily="sans-serif" fontSize="20" fontWeight="500">
        {palette.subtitle}
      </text>
    </svg>
  );
};

export const ExpoverseMediaFrame: React.FC<{
  src?: string;
  svgSceneId?: string;
  alt: string;
  className?: string;
  aspectClass?: string;
}> = ({ src, svgSceneId = 'ai-nexus', alt, className = '', aspectClass = 'aspect-video' }) => {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div
      className={`relative w-full overflow-hidden bg-[#090D16] border border-[#1E273B] ${aspectClass} ${className}`}
    >
      {src && !imgFailed ? (
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover object-center"
        />
      ) : (
        <ExpoverseArchitecturalSvg sceneId={svgSceneId} label={alt} className="w-full h-full" />
      )}
    </div>
  );
};
