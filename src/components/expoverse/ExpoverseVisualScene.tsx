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
  },
  'prog-05-energy-battery': {
    bgA: '#081C14',
    bgB: '#0E3323',
    accent: '#10B981',
    secondary: '#FACC15',
    title: 'WORLD ENERGY, BATTERY & CLEAN TECHNOLOGY SUMMIT',
    subtitle: 'Solid-State Storage · Solar Microgrids · Green Hydrogen · Zero-Carbon Industry',
    code: 'PROGRAMME 05 · ENERGY & CLEAN TECH'
  },
  'prog-06-quantum': {
    bgA: '#120C28',
    bgB: '#1F1545',
    accent: '#A78BFA',
    secondary: '#38BDF8',
    title: 'QUANTUM COMPUTING & NEXT-GENERATION TECHNOLOGY EXPO',
    subtitle: 'Fault-Tolerant Qubits · Cryogenic Control · Post-Quantum Cryptography',
    code: 'PROGRAMME 06 · QUANTUM SYSTEMS'
  },
  'prog-07-semiconductor': {
    bgA: '#0D1422',
    bgB: '#18243D',
    accent: '#38BDF8',
    secondary: '#F59E0B',
    title: 'GLOBAL SEMICONDUCTOR, CHIP & ADVANCED ELECTRONICS EXPO',
    subtitle: 'RISC-V Open Silicon · Custom AI ASICs · Chiplet Packaging · EDA Verification',
    code: 'PROGRAMME 07 · SILICON & CHIPS'
  },
  'prog-08-cybersecurity': {
    bgA: '#07171B',
    bgB: '#0F2B33',
    accent: '#2DD4BF',
    secondary: '#F43F5E',
    title: 'WORLD CYBERSECURITY, DIGITAL TRUST & IDENTITY SUMMIT',
    subtitle: 'Zero-Trust Architectures · Autonomous Threat Defence · Verifiable Digital Identity',
    code: 'PROGRAMME 08 · CYBER & DIGITAL TRUST'
  },
  'prog-09-biotech': {
    bgA: '#081822',
    bgB: '#0E2D3D',
    accent: '#34D399',
    secondary: '#60A5FA',
    title: 'GLOBAL BIOTECHNOLOGY, HEALTH & MEDICAL INNOVATION EXPO',
    subtitle: 'Computational Biology · Point-of-Care Diagnostics · Medical Robotics · Genomics',
    code: 'PROGRAMME 09 · BIOTECH & HEALTH'
  },
  'prog-10-agritech': {
    bgA: '#0E1C0E',
    bgB: '#1A3418',
    accent: '#84CC16',
    secondary: '#FACC15',
    title: 'WORLD AGRITECH, FOOD SECURITY & FUTURE FARMING EXPO',
    subtitle: 'Precision Irrigation · Soil Analytics · Solar Cold-Chain Logistics · Climate Seeds',
    code: 'PROGRAMME 10 · AGRITECH & FOOD'
  },
  'prog-11-minerals': {
    bgA: '#1B140B',
    bgB: '#2E2212',
    accent: '#F59E0B',
    secondary: '#2DD4BF',
    title: 'GLOBAL MINING, CRITICAL MINERALS & RESOURCE TECHNOLOGY EXPO',
    subtitle: 'Geological AI Exploration · Ethical Provenance · Automated Mine Safety · Beneficiation',
    code: 'PROGRAMME 11 · CRITICAL MINERALS'
  },
  'prog-13-mobility': {
    bgA: '#0A1624',
    bgB: '#122A42',
    accent: '#38BDF8',
    secondary: '#10B981',
    title: 'GLOBAL FUTURE MOBILITY & AUTONOMOUS TRANSPORT EXPO',
    subtitle: 'Electric Fleets · Battery-Swap Corridors · V2X Perception · Smart Urban Transit',
    code: 'PROGRAMME 13 · FUTURE MOBILITY'
  },
  'prog-14-fintech': {
    bgA: '#08181A',
    bgB: '#0E2D30',
    accent: '#10B981',
    secondary: '#FFD700',
    title: 'WORLD FINTECH, DIGITAL BANKING & PAYMENT INNOVATION SUMMIT',
    subtitle: 'Instant Payment Switches · Cross-Border FX Liquidity · Fraud Telemetry · Inclusive Banking',
    code: 'PROGRAMME 14 · FINTECH & PAYMENTS'
  },
  'prog-15-tokenization': {
    bgA: '#17120A',
    bgB: '#292011',
    accent: '#FFD700',
    secondary: '#A78BFA',
    title: 'GLOBAL TOKENIZATION, NFT & DIGITAL OWNERSHIP EXPO',
    subtitle: 'Verifiable Credentials · IP Provenance · Compliant Registries · Programmable Licensing',
    code: 'PROGRAMME 15 · DIGITAL OWNERSHIP'
  },
  'prog-16-education': {
    bgA: '#091628',
    bgB: '#132B4C',
    accent: '#38BDF8',
    secondary: '#FFD700',
    title: 'WORLD EDUCATION, FUTURE SKILLS & AI LEARNING SUMMIT',
    subtitle: 'Universities · Technical Academies · Adaptive AI Tutoring · Verifiable Certifications',
    code: 'PROGRAMME 16 · EDUCATION & SKILLS'
  },
  'prog-18-startup': {
    bgA: '#141122',
    bgB: '#241D3D',
    accent: '#F59E0B',
    secondary: '#38BDF8',
    title: 'GLOBAL STARTUP, ENTREPRENEURSHIP & INVESTMENT EXPO',
    subtitle: 'Structured Diligence Showcases · Technical Demo Theatres · Venture Studios',
    code: 'PROGRAMME 18 · STARTUPS & CAPITAL'
  },
  'prog-19-creator': {
    bgA: '#1B0E1E',
    bgB: '#301736',
    accent: '#EC4899',
    secondary: '#FFD700',
    title: 'WORLD CREATOR ECONOMY, FILM & IMMERSIVE MEDIA EXPO',
    subtitle: 'Virtual Production Stages · Multilingual Dubbing · Interactive Books · Fair Creator Royalties',
    code: 'PROGRAMME 19 · CREATOR & FILM'
  },
  'prog-20-smart-cities': {
    bgA: '#0A1520',
    bgB: '#14293D',
    accent: '#38BDF8',
    secondary: '#2DD4BF',
    title: 'GLOBAL SMART CITIES, IoT & INTELLIGENT INFRASTRUCTURE SUMMIT',
    subtitle: 'Digital Urban Twins · LoRaWAN & 5G Sensors · Smart Water Grids · Predictive Maintenance',
    code: 'PROGRAMME 20 · SMART CITIES & IoT'
  },
  'prog-21-climate-water': {
    bgA: '#071B1A',
    bgB: '#0D3330',
    accent: '#06B6D4',
    secondary: '#34D399',
    title: 'WORLD CLIMATE, WATER & ENVIRONMENTAL RESILIENCE EXPO',
    subtitle: 'Atmospheric Water Harvesting · Desalination · Flood AI · Circular Recovery',
    code: 'PROGRAMME 21 · CLIMATE & WATER'
  },
  'prog-22-manufacturing': {
    bgA: '#12131E',
    bgB: '#1F2233',
    accent: '#F97316',
    secondary: '#38BDF8',
    title: 'GLOBAL ADVANCED MANUFACTURING & INDUSTRY 5.0 EXPO',
    subtitle: '3D Metal Printing · Human-Centric Cobots · Vision QA · Predictive Factory Twins',
    code: 'PROGRAMME 22 · INDUSTRY 5.0'
  },
  'prog-23-logistics': {
    bgA: '#0B1624',
    bgB: '#14273F',
    accent: '#38BDF8',
    secondary: '#F59E0B',
    title: 'WORLD LOGISTICS, SUPPLY CHAIN & GLOBAL TRADE EXPO',
    subtitle: 'Automated Port Terminals · Electronic Bills of Lading · Customs Digitization · Cold-Chain IoT',
    code: 'PROGRAMME 23 · LOGISTICS & TRADE'
  },
  'prog-24-digital-gov': {
    bgA: '#0D1323',
    bgB: '#182442',
    accent: '#FFD700',
    secondary: '#10B981',
    title: 'GLOBAL DIGITAL GOVERNMENT, SOVEREIGN AI & PUBLIC INNOVATION SUMMIT',
    subtitle: 'Digital Public Infrastructure · Open Standards · AI Governance · Multilingual Citizen Delivery',
    code: 'PROGRAMME 24 · SOVEREIGN PUBLIC AI'
  },
  'prog-custom-global': {
    bgA: '#0D1322',
    bgB: '#19233D',
    accent: '#FFD700',
    secondary: '#38BDF8',
    title: 'BAA GLOBAL EXHIBITION & INNOVATION SUMMIT',
    subtitle: 'Owner-Configured International Exhibition & Summit Programme',
    code: 'PROGRAMME · GLOBAL SUMMIT'
  }
};

export const ExpoverseArchitecturalSvg: React.FC<{
  sceneId?: string;
  label?: string;
  className?: string;
}> = ({ sceneId = 'ai-nexus', label, className = 'w-full h-full' }) => {
  const palette = SCENE_PALETTES[sceneId] || SCENE_PALETTES['ai-nexus'];
  const hashNum = sceneId.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const motifType = hashNum % 4;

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

      {/* Architectural Pavilion Skylight & Domain-Distinct Motif */}
      <polygon points="640,85 1140,480 140,480" fill={`url(#beam-${sceneId})`} />
      <g fill="none" stroke={palette.accent} strokeOpacity="0.48" strokeWidth="2">
        {motifType === 0 && (
          <>
            <path d="M180 510 Q640 115 1100 510" />
            <path d="M270 510 Q640 205 1010 510" stroke={palette.secondary} strokeOpacity="0.45" />
          </>
        )}
        {motifType === 1 && (
          <>
            <circle cx="640" cy="310" r="195" strokeOpacity="0.38" />
            <circle cx="640" cy="310" r="135" stroke={palette.secondary} strokeDasharray="10 8" strokeOpacity="0.55" />
          </>
        )}
        {motifType === 2 && (
          <>
            <polygon points="640,120 940,310 940,490 340,490 340,310" strokeOpacity="0.42" />
            <polygon points="640,175 860,320 860,490 420,490 420,320" stroke={palette.secondary} strokeOpacity="0.45" />
          </>
        )}
        {motifType === 3 && (
          <>
            <path d="M140 500 L420 220 L640 340 L860 190 L1140 500" strokeOpacity="0.5" />
            <path d="M240 500 L480 280 L640 390 L800 260 L1040 500" stroke={palette.secondary} strokeOpacity="0.45" />
          </>
        )}
        <line x1="120" y1="510" x2="1160" y2="510" stroke="#94A3B8" strokeOpacity="0.3" />
      </g>

      {/* Geometric Pavilion Nodes */}
      <g>
        <rect x="240" y="345" width="165" height="165" rx="6" fill="#0B111E" stroke={palette.secondary} strokeWidth="2" />
        <rect x="465" y="270" width="350" height="240" rx="8" fill="#0E1525" stroke={palette.accent} strokeWidth="2.5" />
        <rect x="875" y="345" width="165" height="165" rx="6" fill="#0B111E" stroke={palette.secondary} strokeWidth="2" />

        {/* Central Exhibition Hall Detail Lines */}
        <line x1="510" y1="322" x2="770" y2="322" stroke={palette.accent} strokeWidth="4" />
        <line x1="510" y1="364" x2="725" y2="364" stroke="#CBD5E1" strokeOpacity="0.55" strokeWidth="3" />
        <line x1="510" y1="398" x2="685" y2="398" stroke="#CBD5E1" strokeOpacity="0.38" strokeWidth="3" />
        <circle cx="640" cy="205" r="34" fill="#0A0F1B" stroke={palette.accent} strokeWidth="3" />
        <circle cx="640" cy="205" r="14" fill={palette.secondary} />
        <circle cx="322" cy="426" r="24" fill="#0A0F1B" stroke={palette.secondary} strokeWidth="2" />
        <circle cx="957" cy="426" r="24" fill="#0A0F1B" stroke={palette.secondary} strokeWidth="2" />
      </g>

      {/* Architectural Plinth Copy */}
      <text
        x="84"
        y="104"
        fill={palette.accent}
        fontFamily="monospace"
        fontSize="19"
        fontWeight="700"
        letterSpacing="3"
      >
        {palette.code}
      </text>
      <text x="84" y="602" fill="#FFFFFF" fontFamily="sans-serif" fontSize="31" fontWeight="800">
        {label || palette.title}
      </text>
      <text x="84" y="648" fill="#94A3B8" fontFamily="sans-serif" fontSize="19" fontWeight="500">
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
