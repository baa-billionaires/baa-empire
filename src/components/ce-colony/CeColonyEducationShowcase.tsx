import React, { useState } from 'react';
import {
  Activity,
  ArrowDown,
  ArrowRight,
  Banknote,
  BookOpen,
  Bot,
  BrainCircuit,
  Briefcase,
  Building2,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Compass,
  Cpu,
  Database,
  FileScan,
  FileSpreadsheet,
  Globe2,
  GraduationCap,
  HardDrive,
  KeyRound,
  Layers,
  Laptop,
  Lock,
  Network,
  Recycle,
  Router,
  Scale,
  Server,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Store,
  TrendingUp,
  Users,
  Wifi,
  Wrench,
  Zap
} from 'lucide-react';
import { CeColonyId } from '../../types/ceColony';

interface CeColonyEducationShowcaseProps {
  onSelectColony: (colonyId: CeColonyId) => void;
  onOpenInstaller: () => void;
  onOpenOrchestrator: () => void;
  onOpenLedger: () => void;
  onNavigate?: (page: string) => void;
}

interface PillarSpec {
  id: string;
  number: string;
  title: string;
  colonyId: CeColonyId;
  icon: React.ComponentType<{ className?: string }>;
  image: string;
  imageAlt: string;
  summary: string;
  flowSteps: string[];
  examplesTitle: string;
  examples: string[];
  opportunity: string;
  governanceNote: string;
}

const SIX_CORE_PILLARS: PillarSpec[] = [
  {
    id: 'pillar-compute',
    number: '01',
    title: 'Pillar 1 — Monetize Workshop Compute',
    colonyId: 'compute',
    icon: Cpu,
    image: '/assets/classroom/kano_campus_lab.jpg',
    imageAlt: 'Computer workshop fitted with GPU workstations, server racks, and compute monitoring displays',
    summary:
      'Transform suitable workshop desktops, test rigs, and multi-GPU servers from idle repair benches into isolated local compute nodes serving authorized customer workloads.',
    flowSteps: [
      'IDLE COMPUTERS',
      'SECURE COMPUTING ENVIRONMENT',
      'CUSTOMER WORKLOADS',
      'SERVICE DELIVERY',
      'REVENUE'
    ],
    examplesTitle: 'Authorized Services Suitable Hardware Can Deliver',
    examples: [
      'AI inference tasks',
      'Document processing batches',
      'Image processing workflows',
      'Structured data organization',
      'Automated software testing',
      'Local business automation',
      'Authorized computing services'
    ],
    opportunity: 'Computing services, managed infrastructure, and pay-per-use local processing contracts.',
    governanceNote:
      'Commercial viability depends directly on hardware capacity, reliable electricity, workshop cooling, internet stability, and verified customer demand.'
  },
  {
    id: 'pillar-telemetry',
    number: '02',
    title: 'Pillar 2 — Router Telemetry',
    colonyId: 'connectivity',
    icon: Router,
    image: '/assets/ce-colony/router_telemetry.jpg',
    imageAlt: '3D studio illustration of enterprise wireless routers, managed switches, and network telemetry monitor',
    summary:
      'Equip authorized client and workshop routers with structured telemetry dashboards to measure real-world network health, pinpoint bottlenecks early, and deliver SLA clarity.',
    flowSteps: [
      'NETWORK UPTIME',
      'BANDWIDTH UTILIZATION',
      'SIGNAL STRENGTH',
      'DEVICE CONNECTIVITY',
      'PERFORMANCE ALERTS'
    ],
    examplesTitle: 'Live Network Monitoring Metrics',
    examples: [
      'Network uptime percentage & failover events',
      'Bandwidth utilization across peak hours',
      'Wireless signal strength & interference heat',
      'Connected client device inventory & health',
      'Automated latency & packet-drop performance alerts'
    ],
    opportunity: 'Managed network monitoring, monthly maintenance subscriptions, and executive network performance reporting.',
    governanceNote: 'Strict compliance rule: only monitor networks with explicit written customer authorization.'
  },
  {
    id: 'pillar-digitized',
    number: '03',
    title: 'Pillar 3 — Digitized Paper Records',
    colonyId: 'data_refinery',
    icon: FileScan,
    image: '/assets/ce-colony/digitized_ocr_scanner.jpg',
    imageAlt: 'High-speed document scanner converting stacked paper files and ledgers into structured database tables',
    summary:
      'Convert cabinets of handwritten invoices, school rosters, and institutional ledgers into clean, structured digital records ready for fast retrieval using Optical Character Recognition (OCR).',
    flowSteps: [
      'PAPER DOCUMENTS',
      'SCANNING',
      'OCR',
      'STRUCTURED DIGITAL RECORDS',
      'SEARCHABLE DATABASE',
      'PRIVATE AI ASSISTANT'
    ],
    examplesTitle: 'Who Needs OCR & Digital Archiving Most',
    examples: [
      'OCR converts scanned page images into machine-readable text',
      'Schools & vocational training academies',
      'Retail & wholesale commercial businesses',
      'Legal offices & compliance practices',
      'Professional associations & clinics'
    ],
    opportunity: 'Batch document scanning, structured digital archiving, searchable databases, and managed record indexing.',
    governanceNote:
      'Every digitization engagement requires documented customer permission, strict confidentiality handling, and end-to-end data protection.'
  },
  {
    id: 'pillar-intuition',
    number: '04',
    title: 'Pillar 4 — Master Repair Intuition',
    colonyId: 'ghost_engineer',
    icon: BrainCircuit,
    image: '/assets/ce-colony/repair_intuition_bench.jpg',
    imageAlt: 'Electronics engineer inspecting a motherboard under a stereo microscope with multimeter probes and schematic laptop',
    summary:
      'Turn hard-won diagnostic wisdom — fault symptoms, power-rail probe checks, and verified fixes — into structured technical libraries and private retrieval assistants.',
    flowSteps: [
      'REPAIR EXPERIENCE',
      'DOCUMENTED CASES',
      'TECHNICAL KNOWLEDGE BASE',
      'AI DIAGNOSTIC ASSISTANT',
      'REUSABLE DIGITAL INTELLIGENCE'
    ],
    examplesTitle: 'From Workbench Experience to Digital Asset',
    examples: [
      'Documented hardware fault trees and symptoms',
      'Step-by-step power rail measurement logs',
      'Searchable internal workshop repair library',
      'Private retrieval assistant for junior technicians',
      'Tested part-swap & schematic annotations'
    ],
    opportunity: 'Curated technical knowledge products, diagnostic consultation support, and AI-assisted repair workflows.',
    governanceNote:
      'AI supports technician judgment by surfacing past documented cases; it must never replace physical multimeter testing and bench verification.'
  },
  {
    id: 'pillar-refurbished',
    number: '05',
    title: 'Pillar 5 — Refurbished Hardware',
    colonyId: 'hardware_exchange',
    icon: Recycle,
    image: '/assets/ce-colony/refurbished_hardware_lab.jpg',
    imageAlt: 'Refurbished hardware workshop bench displaying cleaned laptops, NVMe storage upgrades, hard drives, and reconditioned routers',
    summary:
      'Extend the productive lifespan of serviceable computers, enterprise routers, and storage drives through disciplined inspection, cleaning, upgrades, and stress verification.',
    flowSteps: [
      'OLD HARDWARE',
      'INSPECTION',
      'REPAIR',
      'UPGRADE',
      'TESTING',
      'REDEPLOYMENT'
    ],
    examplesTitle: 'Circular Hardware Infrastructure Catalogue',
    examples: [
      'Refurbished business computer sales',
      'RAM & NVMe upgraded workstations',
      'Reconditioned dual-band & enterprise routers',
      'Repurposed multi-bay branch servers',
      'Verified storage expansion systems',
      'Dedicated local computing appliances'
    ],
    opportunity: 'Refurbished computer sales, upgraded workstations, reconditioned networking gear, and purpose-built local appliances.',
    governanceNote:
      'Mandatory circular standards: certified drive data wiping, multi-hour hardware stress testing, proper software licensing, and secure redeployment.'
  },
  {
    id: 'pillar-appliance',
    number: '06',
    title: 'Pillar 6 — Local Private AI Appliances',
    colonyId: 'edge_ai',
    icon: Server,
    image: '/assets/ce-colony/local_ai_appliance.jpg',
    imageAlt: 'Compact brushed metal mini-server local private AI appliance wired to dual office monitors running offline analytics',
    summary:
      'Assemble and configure self-contained mini-servers that run approved AI assistants directly inside a client organization’s private premises for stronger data sovereignty.',
    flowSteps: [
      'CUSTOMER DATA',
      'LOCAL AI APPLIANCE',
      'PRIVATE KNOWLEDGE BASE',
      'AI PROCESSING',
      'AUTHORIZED RESPONSE'
    ],
    examplesTitle: 'On-Premise Private AI Use Cases',
    examples: [
      'Private document retrieval assistants',
      'Technical repair knowledge assistants',
      'Fast internal business information search',
      'Local staff & customer support desks',
      'Automated office document classification',
      'Internal institutional research tools'
    ],
    opportunity: 'Turnkey appliance installation, private knowledge indexing, configuration retainers, and managed local AI support.',
    governanceNote:
      'Local execution improves data custody only when paired with strict role access controls, disk encryption, scheduled encrypted backups, and firewall hardening.'
  }
];

interface SandboxNode {
  id: string;
  label: string;
  role: string;
  controls: string[];
  cx: number;
  cy: number;
}

const SANDBOX_PERIMETER_NODES: SandboxNode[] = [
  {
    id: 'vm',
    label: 'Isolated VMs',
    role: 'Hardware-level kernel separation for external workloads',
    controls: ['Dedicated virtual memory pages', 'Zero raw host device passthrough', 'Snapshot rollback'],
    cx: 130,
    cy: 85
  },
  {
    id: 'containers',
    label: 'Restricted Containers',
    role: 'Scoped runtime namespaces for micro-services & AI tasks',
    controls: ['Read-only root filesystem', 'Non-root UID mapping', 'CPU/RAM cgroup hard caps'],
    cx: 470,
    cy: 85
  },
  {
    id: 'storage',
    label: 'Encrypted Storage',
    role: 'Volume-key isolation separating tenant and host data',
    controls: ['Per-tenant encrypted volumes', 'Zero raw disk access', 'Automated checksum backups'],
    cx: 130,
    cy: 275
  },
  {
    id: 'gateway',
    label: 'Controlled Network Gateways',
    role: 'Strict egress allowlists and segmented VLAN firewall policies',
    controls: ['Default-deny outbound firewall', 'Signed API identity tokens', 'Immutable audit logs'],
    cx: 470,
    cy: 275
  }
];

const SANDBOX_CHAIN = [
  { title: 'TRUSTED HOST', detail: 'Core workshop operating system, owner credentials, and private admin console remain shielded.' },
  { title: 'SECURE EXECUTION CONTROLLER', detail: 'Authenticates requests, checks role permissions, enforces resource quotas, and writes audit logs.' },
  { title: 'ISOLATED SANDBOXES', detail: 'Virtual machines and restricted containers spin up per job with strict filesystem and memory fences.' },
  { title: 'RESTRICTED WORKLOADS', detail: 'External applications, third-party scripts, and AI-generated code run exclusively inside fenced boundaries.' },
  { title: 'VERIFICATION AND MONITORING', detail: 'Outputs are inspected, hashes verified, telemetry logged, and temporary sandbox state cleanly recycled.' }
];

const EIGHT_SECURITY_CONTROLS = [
  'Virtual machines',
  'Restricted containers',
  'Network isolation',
  'Access permissions',
  'Encrypted storage',
  'Authentication',
  'Audit logs',
  'Secure backups'
];

const SYSTEM_STEPS = [
  {
    step: 1,
    title: 'Identify Resources',
    short: 'Computers, routers, storage, tools and technical expertise.',
    detail: 'Audit every PC, workstation, test bench, spare SSD/RAM module, router, and diagnostic skill already present in your workshop.',
    icon: Compass,
    colonyId: 'compute' as CeColonyId
  },
  {
    step: 2,
    title: 'Prepare Infrastructure',
    short: 'Test, upgrade, secure and configure suitable equipment.',
    detail: 'Perform thermal maintenance, stress tests, memory upgrades, encrypted partitions, and isolated hypervisor/container setups.',
    icon: Wrench,
    colonyId: 'hardware_exchange' as CeColonyId
  },
  {
    step: 3,
    title: 'Digitize Knowledge',
    short: 'Convert paper records and repair experience into organized digital resources.',
    detail: 'Document repeatable motherboard fault diagnostics and scan authorized paper archives into structured, searchable databases.',
    icon: FileSpreadsheet,
    colonyId: 'data_refinery' as CeColonyId
  },
  {
    step: 4,
    title: 'Develop Services',
    short: 'Create computing, AI, monitoring, refurbishment and data services.',
    detail: 'Package clear service offerings tailored for local shops, schools, law practices, clinics, and commercial offices.',
    icon: Layers,
    colonyId: 'edge_ai' as CeColonyId
  },
  {
    step: 5,
    title: 'Secure Deployment',
    short: 'Run workloads in properly isolated environments.',
    detail: 'Enforce Zero Untrusted Host Execution: virtual machines, restricted containers, VLAN segmentation, and routine backups.',
    icon: ShieldCheck,
    colonyId: 'managed_it' as CeColonyId
  },
  {
    step: 6,
    title: 'Acquire Customers',
    short: 'Identify businesses and individuals who need the services.',
    detail: 'Serve nearby businesses, schools, and partners seeking faster record lookup, reliable networks, and tested hardware.',
    icon: Users,
    colonyId: 'engineer_opportunity' as CeColonyId
  },
  {
    step: 7,
    title: 'Deliver and Monetize',
    short: 'Provide useful services and charge through appropriate commercial models.',
    detail: 'Bill transparently per batch, per hardware unit, per usage block, or via monthly service maintenance agreements.',
    icon: Banknote,
    colonyId: 'network_services' as CeColonyId
  },
  {
    step: 8,
    title: 'Expand',
    short: 'Reinvest into infrastructure, skills, equipment and new services.',
    detail: 'Reallocate commercial margins into stronger servers, backup power capacity, advanced training, and multi-workshop partnerships.',
    icon: TrendingUp,
    colonyId: 'research_innovation' as CeColonyId
  }
];

const TEN_BUSINESS_OPPORTUNITIES = [
  { id: 1, title: 'Computing services', model: 'Usage-based fees and service contracts', colonyId: 'compute' as CeColonyId },
  { id: 2, title: 'Router telemetry', model: 'Monthly monitoring subscriptions', colonyId: 'connectivity' as CeColonyId },
  { id: 3, title: 'Document digitization', model: 'Per-page and project pricing', colonyId: 'data_refinery' as CeColonyId },
  { id: 4, title: 'Repair intelligence', model: 'Technical support and knowledge products', colonyId: 'ghost_engineer' as CeColonyId },
  { id: 5, title: 'Refurbished hardware', model: 'Certified equipment sales & upgrades', colonyId: 'hardware_exchange' as CeColonyId },
  { id: 6, title: 'Local AI appliances', model: 'Installation and maintenance fees', colonyId: 'edge_ai' as CeColonyId },
  { id: 7, title: 'Private AI services', model: 'Subscriptions and managed services', colonyId: 'edge_ai' as CeColonyId },
  { id: 8, title: 'Data infrastructure', model: 'Local hosting and processing contracts', colonyId: 'compute' as CeColonyId },
  { id: 9, title: 'Network management', model: 'Monthly service agreements', colonyId: 'network_services' as CeColonyId },
  { id: 10, title: 'Technical support', model: 'Maintenance and preventive service fees', colonyId: 'managed_it' as CeColonyId }
];

const REAL_WORLD_GALLERY = [
  {
    image: '/assets/ce-colony/local_ai_appliance.jpg',
    title: 'Small Businesses Using Private AI',
    caption: 'Local offices querying contracts, inventory, and internal policies on air-gapped mini-servers.',
    alt: 'Compact local AI appliance connected to office monitors analyzing private business documents'
  },
  {
    image: '/assets/ce-colony/digitized_ocr_scanner.jpg',
    title: 'Schools Digitizing Paper Records',
    caption: 'Converting decades of student transcripts, attendance sheets, and exam files into searchable archives.',
    alt: 'Sheet-fed scanner digitizing ledger books and records into searchable digital tables'
  },
  {
    image: '/assets/ce-colony/router_telemetry.jpg',
    title: 'Technicians Monitoring Business Networks',
    caption: 'Tracking uptime, bandwidth utilization, and wireless coverage across authorized SME sites.',
    alt: 'Network racks, routers, and telemetry dashboard monitoring uptime and bandwidth'
  },
  {
    image: '/assets/ce-colony/refurbished_hardware_lab.jpg',
    title: 'Computer Workshops Refurbishing Hardware',
    caption: 'Inspecting, cleaning, wiping data, upgrading storage, and stress-testing enterprise laptops.',
    alt: 'Technician bench testing refurbished laptops, SSDs, and enterprise switches'
  },
  {
    image: '/assets/classroom/kano_campus_lab.jpg',
    title: 'Local AI Server Installations',
    caption: 'Deploying multi-GPU racks and isolated sandbox workloads cleanly inside supervised regional labs.',
    alt: 'Regional university computer lab fitted with server racks and AI workstation clusters'
  },
  {
    image: '/assets/classroom/fintech_kyc_lecture.jpg',
    title: 'Businesses Using Automated Document Processing',
    caption: 'Extracting structured fields from receipts, customer IDs, and commercial ledgers with human consent.',
    alt: 'Structured OCR document extraction and verification workflow displayed for business operators'
  },
  {
    image: '/assets/aistudio/autonomous_data_center_banner_main_8cbfd540.png',
    title: 'IT Teams Managing Computing Infrastructure',
    caption: 'Supervising virtual machines, backup verification, thermal envelopes, and access audit logs.',
    alt: 'Enterprise computing infrastructure corridor with servers and telemetry dashboards'
  },
  {
    image: '/assets/ce-colony/workshop_transformation.jpg',
    title: 'Technology Entrepreneurs Operating Service Centres',
    caption: 'Expanding everyday hardware repair shops into full-stack local data, AI, and network hubs.',
    alt: 'Traditional computer repair workbench upgraded with adjacent server racks and AI monitors'
  }
];

const ENTRY_LEVELS = [
  {
    level: 'Level 1',
    name: 'Beginner',
    image: '/assets/classroom/real_student_east_africa.jpg',
    imageAlt: 'Student learning foundational computer hardware, Linux, and networking skills',
    skills: [
      'Hardware fundamentals',
      'Networking essentials',
      'Linux basics',
      'Data digitization workflows',
      'AI fundamentals',
      'Cybersecurity hygiene'
    ],
    objective: 'Understand the core technology stack and accurately inventory available resources.',
    colonyTarget: 'skill_licensing' as CeColonyId
  },
  {
    level: 'Level 2',
    name: 'Workshop Converter',
    image: '/assets/ce-colony/workshop_transformation.jpg',
    imageAlt: 'Existing computer repair shop upgraded with servers, networking gear, and organized storage',
    skills: [
      'Audit existing workshop equipment',
      'Harden and isolate workshop computers',
      'Document structured repair knowledge',
      'Monitor authorized client networks',
      'Pilot local AI assistant workflows',
      'Launch digitization and refurbishment'
    ],
    objective: 'Methodically transform an existing repair bench into a multi-service digital centre.',
    colonyTarget: 'repair_intelligence' as CeColonyId
  },
  {
    level: 'Level 3',
    name: 'Infrastructure Entrepreneur',
    image: '/assets/ce-colony/local_ai_appliance.jpg',
    imageAlt: 'Technician managing local private AI servers and client infrastructure dashboard',
    skills: [
      'Private on-premise AI deployment',
      'Managed sandboxed computing services',
      'Structured private document intelligence',
      'Continuous authorized network monitoring',
      'Virtualization and container engineering',
      'Customer contract & SLA delivery'
    ],
    objective: 'Deliver reliable, recurring digital services and build long-term institutional clients.',
    colonyTarget: 'edge_ai' as CeColonyId
  },
  {
    level: 'Level 4',
    name: 'Colony Builder',
    image: '/assets/classroom/pan_africa_hubs.jpg',
    imageAlt: 'Multiple independent workshops connected across regional digital infrastructure hubs',
    skills: [
      'Multi-workshop technical partnerships',
      'Standardized service quality playbooks',
      'Shared service directories & marketplaces',
      'Coordinated distributed compute capacity',
      'Regional technology entrepreneur networks'
    ],
    objective: 'Expand beyond a single shop into a collaborative regional infrastructure ecosystem.',
    colonyTarget: 'engineer_opportunity' as CeColonyId
  }
];

const PARTICIPATION_BENEFITS = [
  { num: '01', title: 'Expand beyond traditional computer repair', desc: 'Move past one-off break-fix tickets into structured data, network, and AI capabilities.', icon: Wrench },
  { num: '02', title: 'Make existing equipment more productive', desc: 'Put tested idle PCs, spare storage, and diagnostic rigs to constructive authorized work.', icon: Cpu },
  { num: '03', title: 'Create new technology service businesses', desc: 'Serve SMEs, schools, clinics, and offices that lack in-house infrastructure engineering.', icon: Store },
  { num: '04', title: 'Convert practical knowledge into digital assets', desc: 'Turn years of motherboard troubleshooting and operational know-how into searchable libraries.', icon: BrainCircuit },
  { num: '05', title: 'Develop AI and infrastructure skills', desc: 'Gain hands-on fluency in Linux, virtualization, OCR pipelines, and local AI systems.', icon: GraduationCap },
  { num: '06', title: 'Explore recurring revenue models', desc: 'Pair project fees with ongoing maintenance, backup monitoring, and telemetry agreements.', icon: TrendingUp },
  { num: '07', title: 'Improve control over data and computing', desc: 'Deliver private local processing where sensitive records remain on organization premises.', icon: Lock },
  { num: '08', title: 'Build partnerships with other workshops', desc: 'Collaborate with complementary specialists for overflow compute, sourcing, and regional contracts.', icon: Users },
  { num: '09', title: 'Reduce electronic waste through refurbishment', desc: 'Extend useful hardware life via responsible cleaning, secure wiping, upgrades, and testing.', icon: Recycle },
  { num: '10', title: 'Build a scalable technology business', desc: 'Establish documented procedures and sandbox standards that grow systematically over time.', icon: Building2 }
];

const WHO_SHOULD_PARTICIPATE = [
  { role: 'Computer Repair Technicians', start: 'Workshop Converter Track', note: 'Turn diagnostic expertise and bench PCs into local infrastructure services.', image: '/assets/ce-colony/repair_intuition_bench.jpg' },
  { role: 'Laptop Engineers', start: 'Refurbish & Intelligence Track', note: 'Document board-level fixes and deploy certified refurbished business systems.', image: '/assets/ce-colony/refurbished_hardware_lab.jpg' },
  { role: 'Electronics Technicians', start: 'Diagnostic Knowledge Track', note: 'Build structured schematics, component testing logs, and bench assistants.', image: '/assets/classroom/african_engineer_portrait.jpg' },
  { role: 'Network Administrators', start: 'Telemetry & SLA Track', note: 'Deliver authorized network monitoring, router hardening, and coverage audits.', image: '/assets/ce-colony/router_telemetry.jpg' },
  { role: 'IT Support Businesses', start: 'Infrastructure Entrepreneur', note: 'Bundle local AI appliances, endpoint patching, and backup verification.', image: '/assets/aistudio/command_center_banner_085bcf55.png' },
  { role: 'Hardware Refurbishers', start: 'Circular Economy Track', note: 'Upgrade aging machines with NVMe drives and verified stress-test passports.', image: '/assets/ce-colony/refurbished_hardware_lab.jpg' },
  { role: 'AI Developers', start: 'Local AI & OCR Track', note: 'Deploy sandboxed inference runtimes, OCR extraction tools, and private RAG bots.', image: '/assets/ce-colony/local_ai_appliance.jpg' },
  { role: 'Students', start: 'Beginner Foundation Track', note: 'Build practical competence in hardware, Linux, networking, and sandbox security.', image: '/assets/classroom/real_student_east_africa.jpg' },
  { role: 'Technology Entrepreneurs', start: 'Colony Builder Track', note: 'Organize regional workshop standards, shared clearinghouses, and client pipelines.', image: '/assets/classroom/pan_africa_hubs.jpg' },
  { role: 'Small Business Owners', start: 'Operations Transformation', note: 'Adopt paper digitization and private on-premise assistants without cloud lock-in.', image: '/assets/ce-colony/digitized_ocr_scanner.jpg' }
];

export const CeColonyEducationShowcase: React.FC<CeColonyEducationShowcaseProps> = ({
  onSelectColony,
  onOpenInstaller,
  onOpenOrchestrator,
  onOpenLedger,
  onNavigate
}) => {
  const [heroBannerError, setHeroBannerError] = useState(false);
  const [expandedPillarIds, setExpandedPillarIds] = useState<Record<string, boolean>>({
    'pillar-compute': true
  });
  const [activeSandboxId, setActiveSandboxId] = useState<string>('vm');
  const [activeWorkflowStep, setActiveWorkflowStep] = useState<number>(1);

  // Interactive Self-Assessment ("DISCOVER YOUR CE COLONYV12 ENTRY LEVEL") — zero PII requested
  const [assessBackground, setAssessBackground] = useState<'student' | 'technician' | 'network_it' | 'multi_shop'>('technician');
  const [assessAssets, setAssessAssets] = useState<string[]>(['bench_pcs', 'repair_notes']);
  const [assessPriority, setAssessPriority] = useState<'learn' | 'convert' | 'ai_appliances' | 'ecosystem'>('convert');

  const scrollToId = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const togglePillarExpand = (id: string) => {
    setExpandedPillarIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleAssessAsset = (assetKey: string) => {
    setAssessAssets((prev) =>
      prev.includes(assetKey) ? prev.filter((item) => item !== assetKey) : [...prev, assetKey]
    );
  };

  const computeAssessmentResult = () => {
    let score = 0;
    if (assessBackground === 'technician') score += 2;
    if (assessBackground === 'network_it') score += 3;
    if (assessBackground === 'multi_shop') score += 4;
    score += Math.min(3, assessAssets.length);
    if (assessPriority === 'convert') score += 1;
    if (assessPriority === 'ai_appliances') score += 2;
    if (assessPriority === 'ecosystem') score += 4;

    if (assessBackground === 'student' && assessAssets.length <= 1 && assessPriority === 'learn') {
      return {
        levelTitle: 'Level 1 — Beginner Pathway',
        recommendedColony: 'skill_licensing' as CeColonyId,
        summary:
          'Start with structured foundations in computer hardware, Linux basics, networking, and sandboxed computing principles while mapping tools you can access.',
        nextSteps: [
          'Complete hardware, Linux, and network diagnostic fundamentals.',
          'Practice documenting repeatable faults and basic disk wiping procedures.',
          'Explore sandboxed virtual machines before running external workloads.'
        ]
      };
    }

    if (score >= 8 || assessBackground === 'multi_shop' || assessPriority === 'ecosystem') {
      return {
        levelTitle: 'Level 4 — Colony Builder Pathway',
        recommendedColony: 'engineer_opportunity' as CeColonyId,
        summary:
          'You have the infrastructure perspective to coordinate standardized workflows across partner workshops, shared client pipelines, and regional service directories.',
        nextSteps: [
          'Establish shared hardware testing, sandbox isolation, and SLA verification playbooks.',
          'Connect partner shops for overflow compute, digitization, and hardware sourcing.',
          'Review commercial tender coordination and multi-workshop service governance.'
        ]
      };
    }

    if (score >= 6 || assessBackground === 'network_it' || assessPriority === 'ai_appliances') {
      return {
        levelTitle: 'Level 3 — Infrastructure Entrepreneur Pathway',
        recommendedColony: 'edge_ai' as CeColonyId,
        summary:
          'Your background aligns with packaging private local AI appliances, managed network monitoring, and isolated computing infrastructure for business clients.',
        nextSteps: [
          'Deploy a reference isolated sandbox controller using VMs and strict firewall gateways.',
          'Assemble an internal local private AI appliance demo with role access and encrypted backups.',
          'Define transparent service scopes for nearby offices, schools, or professional practices.'
        ]
      };
    }

    return {
      levelTitle: 'Level 2 — Workshop Converter Pathway',
      recommendedColony: 'repair_intelligence' as CeColonyId,
      summary:
        'You are ideally positioned to convert existing workbench PCs, repair logs, and spare parts into structured refurbishment, digitization, and diagnostic services.',
      nextSteps: [
        'Audit workshop desktops, power backup, routers, and spare storage inventory.',
        'Begin documenting complex repair cases into a searchable technical knowledge library.',
        'Pilot secure data wiping, refurbished workstation packages, and permissioned OCR scanning.'
      ]
    };
  };

  const assessmentResult = computeAssessmentResult();
  const activeSandbox =
    SANDBOX_PERIMETER_NODES.find((n) => n.id === activeSandboxId) || SANDBOX_PERIMETER_NODES[0];
  const currentSystemStep =
    SYSTEM_STEPS.find((s) => s.step === activeWorkflowStep) || SYSTEM_STEPS[0];

  const heroQuickIcons: {
    label: string;
    targetId: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { label: 'Workshop Compute', targetId: 'pillar-compute', icon: Cpu },
    { label: 'Router Telemetry', targetId: 'pillar-telemetry', icon: Wifi },
    { label: 'Digitized Records', targetId: 'pillar-digitized', icon: FileScan },
    { label: 'Master Repair Intelligence', targetId: 'pillar-intuition', icon: BrainCircuit },
    { label: 'Refurbished Hardware', targetId: 'pillar-refurbished', icon: Recycle },
    { label: 'Local Private AI Appliances', targetId: 'pillar-appliance', icon: Server }
  ];

  return (
    <div className="space-y-14 pb-8">
      {/* PART 1: STICKY ACADEMY SUB-NAVIGATION (Clean 3-Zone Bar Contract with Official BAA Logo) */}
      <div className="sticky top-16 z-30 rounded-2xl bg-[#040a1a]/95 backdrop-blur-xl border border-[#00D4FF]/25 px-5 py-3 flex flex-wrap items-center justify-between gap-6">
        <div className="flex items-center gap-3 shrink-0">
          <img
            src="/assets/aistudio/baa_logo_a3de46ae.png"
            alt="Billionaire AI Academy Official Logo"
            referrerPolicy="no-referrer"
            className="w-9 h-9 object-contain shrink-0 drop-shadow-[0_0_12px_rgba(255,215,0,0.35)]"
          />
          <span className="font-heading font-black text-sm sm:text-base tracking-tight text-white whitespace-nowrap">
            Universal CE ColonyV12 Lab
          </span>
        </div>

        <nav className="hidden lg:flex items-center gap-6 text-xs font-medium text-slate-300">
          <button
            type="button"
            onClick={() => scrollToId('ce-six-pillars')}
            className="hover:text-[#FFD700] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Six Pillars
          </button>
          <button
            type="button"
            onClick={() => scrollToId('ce-zero-untrusted')}
            className="hover:text-[#FFD700] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Zero Untrusted Host
          </button>
          <button
            type="button"
            onClick={() => scrollToId('ce-workflow')}
            className="hover:text-[#FFD700] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            System Workflow
          </button>
          <button
            type="button"
            onClick={() => scrollToId('ce-business-models')}
            className="hover:text-[#FFD700] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Opportunities
          </button>
          <button
            type="button"
            onClick={() => scrollToId('ce-entry-levels')}
            className="hover:text-[#00D4FF] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Entry Assessment
          </button>
        </nav>

        <button
          type="button"
          onClick={() => scrollToId('ce-live-lab-workbench')}
          className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#FFD700] to-[#E5A800] text-black font-heading font-extrabold text-xs hover:brightness-110 transition whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5"
        >
          <span>Open Lab Console</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* PART 2: HERO SECTION WITH EXACT UPLOADED BANNER */}
      <section className="rounded-3xl overflow-hidden border border-[#FFD700]/45 bg-gradient-to-b from-[#06132e] via-[#040a18] to-[#02050c] shadow-2xl shadow-[#00D4FF]/10">
        <div className="relative w-full bg-[#020614] border-b border-[#00D4FF]/25">
          {!heroBannerError ? (
            <img
              src="/assets/aistudio/CE_COLONY_BANNER_40f130d4.png"
              alt="Universal CE ColonyV12 Lab — From Computer Repairer to Autonomous Data Infrastructure Entrepreneur"
              referrerPolicy="no-referrer"
              onError={() => setHeroBannerError(true)}
              className="w-full h-auto max-h-[700px] object-contain mx-auto block"
            />
          ) : (
            <div className="py-16 px-6 text-center bg-gradient-to-br from-[#071635] to-[#02050d] space-y-4">
              <img
                src="/assets/aistudio/baa_logo_a3de46ae.png"
                alt="Billionaire AI Academy Official Logo"
                referrerPolicy="no-referrer"
                className="w-20 h-20 object-contain mx-auto"
              />
              <div className="text-2xl sm:text-4xl font-heading font-black text-[#FFD700]">
                UNIVERSAL CE COLONYV12 LAB
              </div>
              <p className="text-sm text-[#00D4FF]">
                From Computer Repairer to Autonomous Data Infrastructure Entrepreneur.
              </p>
            </div>
          )}
        </div>

        <div className="p-6 sm:p-10 lg:p-12 space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-8 space-y-4">
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-cyan-300">
                <span>Powered by Billionaire AI Academy (BAA)</span>
                <span aria-hidden="true">·</span>
                <span className="text-[#FFD700]">
                  Zero Untrusted Host Execution — 100% Sandboxed, Sovereign Wealth
                </span>
              </div>

              <h1 className="text-3xl sm:text-5xl font-heading font-black tracking-tight leading-tight text-white [text-wrap:balance]">
                UNIVERSAL{' '}
                <span className="bg-gradient-to-r from-[#FFF275] via-[#FFD700] to-[#00D4FF] bg-clip-text text-transparent">
                  CE COLONYV12 LAB
                </span>
              </h1>

              <h2 className="text-lg sm:text-2xl font-heading font-bold text-[#00D4FF]">
                From Computer Repairer to Autonomous Data Infrastructure Entrepreneur.
              </h2>

              <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-3xl">
                Your workshop is more than a place where computers get repaired. It can become the foundation of a new digital infrastructure business. Explore how to transform technical skills, existing equipment, repair knowledge and local computing resources into productive digital services.
              </p>
            </div>

            <div className="lg:col-span-4 rounded-2xl bg-[#040d21]/90 border border-[#FFD700]/30 p-5 space-y-3">
              <div className="flex items-center gap-3">
                <img
                  src="/assets/aistudio/baa_logo_a3de46ae.png"
                  alt="Billionaire AI Academy Official Emblem"
                  referrerPolicy="no-referrer"
                  className="w-11 h-11 object-contain shrink-0"
                />
                <div>
                  <div className="text-xs font-semibold text-[#FFD700]">Core Philosophy</div>
                  <div className="text-xs text-slate-300">
                    Monetize six practical workshop infrastructure pillars inside isolated sandboxes.
                  </div>
                </div>
              </div>
              <div className="pt-2 border-t border-slate-800 text-xs text-slate-300 leading-relaxed">
                Security Principle:{' '}
                <span className="text-white font-semibold">
                  ZERO UNTRUSTED HOST EXECUTION — 100% SANDBOXED, SOVEREIGN WEALTH.
                </span>
              </div>
            </div>
          </div>

          {/* 6 Clickable Pillar Icons */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {heroQuickIcons.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.targetId}
                  type="button"
                  onClick={() => scrollToId(item.targetId)}
                  className="p-4 rounded-2xl bg-[#051029]/85 hover:bg-[#081a3d] border border-slate-800 hover:border-[#00D4FF]/60 text-left space-y-2.5 transition cursor-pointer group"
                >
                  <div className="w-9 h-9 rounded-xl bg-[#030917] border border-[#00D4FF]/35 flex items-center justify-center group-hover:border-[#FFD700] transition">
                    <Icon className="w-4 h-4 text-[#00D4FF] group-hover:text-[#FFD700]" />
                  </div>
                  <div className="text-xs font-heading font-bold text-white leading-snug">
                    {item.label}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Three Prominent Hero Buttons */}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => scrollToId('ce-live-lab-workbench')}
              className="px-6 py-3.5 rounded-xl bg-gradient-to-r from-[#FFD700] via-[#F3C200] to-[#E5A800] text-black font-heading font-black text-xs sm:text-sm tracking-wide hover:brightness-110 transition cursor-pointer flex items-center gap-2 whitespace-nowrap shadow-lg shadow-[#FFD700]/20"
            >
              <span>EXPLORE THE LAB</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => scrollToId('ce-entry-levels')}
              className="px-6 py-3.5 rounded-xl bg-[#071738] hover:bg-[#0a214f] border border-[#00D4FF]/50 text-white font-heading font-bold text-xs sm:text-sm tracking-wide transition cursor-pointer whitespace-nowrap"
            >
              HOW TO PARTICIPATE
            </button>

            <button
              type="button"
              onClick={() => scrollToId('ce-business-models')}
              className="px-6 py-3.5 rounded-xl bg-zinc-950 hover:bg-zinc-900 border border-slate-700 hover:border-[#FFD700]/60 text-slate-100 font-heading font-bold text-xs sm:text-sm tracking-wide transition cursor-pointer whitespace-nowrap"
            >
              BUSINESS OPPORTUNITIES
            </button>
          </div>
        </div>
      </section>

      {/* PART 3: INTRODUCTION — THE BIG IDEA */}
      <section className="rounded-3xl bg-gradient-to-br from-[#071432] via-[#040a19] to-[#030712] border border-slate-800 p-6 sm:p-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 space-y-4">
            <div className="text-xs font-semibold text-[#FFD700]">Introduction · The Big Idea</div>
            <h2 className="text-2xl sm:text-3xl font-heading font-black text-white tracking-tight [text-wrap:balance]">
              From Traditional Computer Repair Shop to Local Data Infrastructure Centre
            </h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Traditional computer repair businesses earn mainly through fixing computers, replacing components, installing software and maintaining networks.
            </p>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              CE ColonyV12 Lab introduces a bigger opportunity: transforming suitable workshop equipment, technical knowledge and existing resources into digital infrastructure services.
            </p>
            <p className="text-sm sm:text-base text-cyan-200 font-medium leading-relaxed">
              Instead of earning only from repairs, technicians can develop additional businesses around computing, digitization, networking, AI and refurbished hardware. The vision is to help technicians become autonomous data infrastructure entrepreneurs.
            </p>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-2xl overflow-hidden border border-[#00D4FF]/30 bg-[#030712]">
              <img
                src="/assets/ce-colony/workshop_transformation.jpg"
                alt="Computer repair technician repairing hardware alongside illuminated enterprise server racks and local AI workstations"
                referrerPolicy="no-referrer"
                className="w-full h-72 sm:h-80 object-cover"
              />
              <div className="px-4 py-3 bg-[#030816] border-t border-slate-800 text-xs text-slate-300">
                Bench diagnostics on the left seamlessly paired with isolated servers, gigabit networking, and private AI nodes on the right.
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* PART 4: THE SIX CORE PILLARS (Expandable Visual Cards) */}
      <section id="ce-six-pillars" className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2 max-w-3xl">
            <div className="text-xs font-semibold text-[#00D4FF]">Part 04 · Infrastructure Architecture</div>
            <h2 className="text-2xl sm:text-4xl font-heading font-black text-white tracking-tight">
              The Six Core Pillars of CE ColonyV12 Lab
            </h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Each pillar turns practical workshop hardware, network access, and engineering knowledge into structured digital services. Expand any card to inspect the technical pipeline and commercial model.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {SIX_CORE_PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            const isExpanded = Boolean(expandedPillarIds[pillar.id]);
            return (
              <article
                id={pillar.id}
                key={pillar.id}
                className="rounded-3xl bg-[#050d21]/95 border border-slate-800 hover:border-[#00D4FF]/45 overflow-hidden flex flex-col justify-between transition"
              >
                <div>
                  <div className="relative h-60 w-full bg-[#020611] overflow-hidden border-b border-slate-800">
                    <img
                      src={pillar.image}
                      alt={pillar.imageAlt}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#050d21] via-black/30 to-transparent" />
                    <div className="absolute bottom-4 left-5 right-5 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <div className="w-10 h-10 rounded-xl bg-[#040c1f]/90 border border-[#FFD700]/50 flex items-center justify-center">
                          <Icon className="w-5 h-5 text-[#FFD700]" />
                        </div>
                        <span className="text-xs font-mono font-bold text-[#00D4FF]">
                          PILLAR {pillar.number}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="p-6 space-y-4">
                    <h3 className="text-xl font-heading font-black text-white leading-snug">
                      {pillar.title}
                    </h3>
                    <p className="text-sm text-slate-300 leading-relaxed">{pillar.summary}</p>

                    {/* Process / Dashboard Diagram Strip */}
                    <div className="p-3.5 rounded-2xl bg-[#030713] border border-[#00D4FF]/25 space-y-2">
                      <div className="text-[11px] font-semibold text-[#00D4FF]">
                        {pillar.id === 'pillar-telemetry'
                          ? 'Network Telemetry Dashboard Indicators'
                          : 'System Process Flow'}
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-mono">
                        {pillar.flowSteps.map((stepLabel, idx) => (
                          <React.Fragment key={stepLabel}>
                            <span className="text-slate-100 font-semibold">{stepLabel}</span>
                            {idx < pillar.flowSteps.length - 1 && (
                              <span className="text-[#FFD700]" aria-hidden="true">
                                {pillar.id === 'pillar-telemetry' ? '·' : '→'}
                              </span>
                            )}
                          </React.Fragment>
                        ))}
                      </div>
                    </div>

                    {/* Expandable Deep Educational Details */}
                    {isExpanded && (
                      <div className="space-y-3 pt-1">
                        <div className="space-y-1.5">
                          <div className="text-xs font-semibold text-white">
                            {pillar.examplesTitle}
                          </div>
                          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs text-slate-300">
                            {pillar.examples.map((ex) => (
                              <li key={ex} className="flex items-start gap-2">
                                <CheckCircle2 className="w-3.5 h-3.5 text-[#00D4FF] shrink-0 mt-0.5" />
                                <span>{ex}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div className="p-3.5 rounded-xl bg-[#071530] border border-[#FFD700]/25 space-y-1">
                          <div className="text-xs font-bold text-[#FFD700]">Business Opportunity</div>
                          <p className="text-xs text-slate-200 leading-relaxed">{pillar.opportunity}</p>
                        </div>

                        <p className="text-xs text-amber-200/90 leading-relaxed">
                          Operational note: {pillar.governanceNote}
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="px-6 py-4 bg-[#030816] border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => togglePillarExpand(pillar.id)}
                    className="text-xs font-semibold text-[#00D4FF] hover:text-white flex items-center gap-1 cursor-pointer transition"
                  >
                    {isExpanded ? (
                      <>
                        <ChevronUp className="w-4 h-4" />
                        <span>Hide Technical Breakdown</span>
                      </>
                    ) : (
                      <>
                        <ChevronDown className="w-4 h-4" />
                        <span>Expand Process &amp; Business Opportunity</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      onSelectColony(pillar.colonyId);
                      scrollToId('ce-workspace-section');
                    }}
                    className="px-3.5 py-2 rounded-xl bg-zinc-900 hover:bg-[#FFD700] text-slate-200 hover:text-black border border-slate-700 hover:border-[#FFD700] text-xs font-bold cursor-pointer transition whitespace-nowrap flex items-center gap-1.5"
                  >
                    <span>Open Colony Workbench</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* PART 5: ZERO UNTRUSTED HOST EXECUTION */}
      <section
        id="ce-zero-untrusted"
        className="rounded-3xl bg-gradient-to-br from-[#071636] via-[#040a18] to-[#02050c] border border-[#00D4FF]/35 p-6 sm:p-10 space-y-8"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-6 space-y-5">
            <div className="text-xs font-semibold text-rose-300">
              Part 05 · Core Security Differentiation
            </div>
            <div className="space-y-2">
              <h2 className="text-2xl sm:text-4xl font-heading font-black text-white tracking-tight">
                ZERO UNTRUSTED HOST EXECUTION.
              </h2>
              <div className="text-base sm:text-xl font-heading font-extrabold bg-gradient-to-r from-[#FFD700] to-[#00D4FF] bg-clip-text text-transparent">
                100% SANDBOXED. SOVEREIGN WEALTH.
              </div>
            </div>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Untrusted applications, external workloads and AI-generated code should never execute directly on the trusted host environment. Instead, they must operate strictly inside appropriately isolated execution boundaries.
            </p>

            {/* 5-Stage Sandbox Execution Flow */}
            <div className="space-y-2">
              {SANDBOX_CHAIN.map((item, idx) => (
                <React.Fragment key={item.title}>
                  <div className="rounded-xl bg-[#030816]/90 border border-slate-800 px-4 py-3 space-y-0.5">
                    <div className="text-xs font-mono font-bold text-[#FFD700]">{item.title}</div>
                    <div className="text-xs text-slate-300">{item.detail}</div>
                  </div>
                  {idx < SANDBOX_CHAIN.length - 1 && (
                    <div className="flex justify-center">
                      <ArrowDown className="w-4 h-4 text-[#00D4FF]" />
                    </div>
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6 space-y-5">
            {/* Interactive Cybersecurity Topology SVG Diagram */}
            <div className="rounded-2xl bg-[#030713] border border-[#00D4FF]/30 p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-heading font-bold text-white">
                  Interactive Sandbox Isolation Topology (Click a boundary node)
                </span>
                <span className="text-[11px] font-mono text-[#00D4FF]">Host Fence Active</span>
              </div>

              <svg
                viewBox="0 0 600 350"
                className="w-full h-auto rounded-xl bg-[#02050e] border border-slate-800"
                role="img"
                aria-label="Cybersecurity isolation diagram showing protected host surrounded by virtual machines, restricted containers, encrypted storage, and controlled network gateways"
              >
                <defs>
                  <radialGradient id="hostGlow" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#00D4FF" stopOpacity="0.28" />
                    <stop offset="100%" stopColor="#02050e" stopOpacity="0" />
                  </radialGradient>
                </defs>
                <circle cx="300" cy="175" r="155" fill="url(#hostGlow)" />
                <circle
                  cx="300"
                  cy="175"
                  r="118"
                  fill="none"
                  stroke="#00D4FF"
                  strokeOpacity="0.28"
                  strokeDasharray="6 6"
                  strokeWidth="1.5"
                />

                {/* Connection Spokes */}
                {SANDBOX_PERIMETER_NODES.map((node) => {
                  const isSel = node.id === activeSandboxId;
                  return (
                    <line
                      key={`line-${node.id}`}
                      x1="300"
                      y1="175"
                      x2={node.cx}
                      y2={node.cy}
                      stroke={isSel ? '#FFD700' : '#38bdf8'}
                      strokeOpacity={isSel ? 0.95 : 0.4}
                      strokeWidth={isSel ? 2.6 : 1.5}
                      strokeDasharray={isSel ? undefined : '4 4'}
                    />
                  );
                })}

                {/* Protected Central Trusted Host */}
                <g>
                  <rect
                    x="220"
                    y="132"
                    width="160"
                    height="86"
                    rx="14"
                    fill="#071636"
                    stroke="#FFD700"
                    strokeWidth="2"
                  />
                  <text
                    x="300"
                    y="165"
                    textAnchor="middle"
                    fill="#FFD700"
                    fontSize="12"
                    fontWeight="bold"
                  >
                    PROTECTED HOST
                  </text>
                  <text x="300" y="185" textAnchor="middle" fill="#e2e8f0" fontSize="10">
                    Controller + Keys
                  </text>
                  <text x="300" y="201" textAnchor="middle" fill="#38bdf8" fontSize="9">
                    Zero Untrusted Execution
                  </text>
                </g>

                {/* Interactive Perimeter Nodes */}
                {SANDBOX_PERIMETER_NODES.map((node) => {
                  const isSel = node.id === activeSandboxId;
                  return (
                    <g
                      key={node.id}
                      onClick={() => setActiveSandboxId(node.id)}
                      className="cursor-pointer"
                    >
                      <rect
                        x={node.cx - 88}
                        y={node.cy - 28}
                        width="176"
                        height="56"
                        rx="12"
                        fill={isSel ? '#11224a' : '#050d20'}
                        stroke={isSel ? '#FFD700' : '#00D4FF'}
                        strokeWidth={isSel ? 2 : 1.2}
                      />
                      <text
                        x={node.cx}
                        y={node.cy - 3}
                        textAnchor="middle"
                        fill={isSel ? '#FFD700' : '#ffffff'}
                        fontSize="11"
                        fontWeight="bold"
                      >
                        {node.label}
                      </text>
                      <text
                        x={node.cx}
                        y={node.cy + 14}
                        textAnchor="middle"
                        fill="#94a3b8"
                        fontSize="9"
                      >
                        Click to inspect controls
                      </text>
                    </g>
                  );
                })}
              </svg>

              {/* Selected Sandbox Inspector */}
              <div className="p-4 rounded-xl bg-[#07142e] border border-slate-800 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-heading font-bold text-[#FFD700]">
                    {activeSandbox.label}
                  </span>
                  <ShieldCheck className="w-4 h-4 text-[#00D4FF]" />
                </div>
                <p className="text-xs text-slate-300">{activeSandbox.role}</p>
                <div className="flex flex-wrap gap-3 pt-1 text-xs text-cyan-200">
                  {activeSandbox.controls.map((ctrl) => (
                    <span key={ctrl} className="flex items-center gap-1.5">
                      <Lock className="w-3 h-3 text-[#FFD700]" />
                      {ctrl}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* 8 Safeguard Controls Grid + Candid Engineering Disclaimer */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {EIGHT_SECURITY_CONTROLS.map((ctrl) => (
                <div
                  key={ctrl}
                  className="p-3 rounded-xl bg-[#030816] border border-slate-800 text-xs font-medium text-slate-200 flex items-center gap-2"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-[#00D4FF] shrink-0" />
                  <span>{ctrl}</span>
                </div>
              ))}
            </div>

            <div className="p-4 rounded-2xl bg-amber-950/25 border border-amber-500/35 text-xs text-amber-100 leading-relaxed flex items-start gap-2.5">
              <ShieldAlert className="w-4 h-4 text-[#FFD700] shrink-0 mt-0.5" />
              <span>
                Security note: Sandboxing strongly reduces blast-radius risk across host hardware, but no single isolation layer guarantees perfect security without continuous patching, vulnerability testing, key rotation, and disciplined operator maintenance.
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* PART 6: HOW THE COMPLETE SYSTEM WORKS (Interactive 8-Step Visual Workflow) */}
      <section id="ce-workflow" className="space-y-6">
        <div className="space-y-2 max-w-3xl">
          <div className="text-xs font-semibold text-[#FFD700]">Part 06 · Interactive Workflow</div>
          <h2 className="text-2xl sm:text-3xl font-heading font-black text-white tracking-tight">
            How the Complete System Works
          </h2>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            Follow the eight-stage blueprint from auditing existing shop hardware to operating isolated client services and expanding capacity.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {SYSTEM_STEPS.map((st) => {
            const Icon = st.icon;
            const active = st.step === activeWorkflowStep;
            return (
              <button
                key={st.step}
                type="button"
                onClick={() => setActiveWorkflowStep(st.step)}
                className={`text-left rounded-2xl p-5 border transition cursor-pointer flex flex-col justify-between space-y-3 ${
                  active
                    ? 'bg-gradient-to-br from-[#0a1e47] to-[#040c1f] border-[#FFD700]'
                    : 'bg-[#050d20]/85 border-slate-800 hover:border-[#00D4FF]/55'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center border ${
                      active
                        ? 'bg-[#FFD700] text-black border-[#FFD700]'
                        : 'bg-[#030816] text-[#00D4FF] border-[#00D4FF]/30'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className="text-xs font-mono font-bold text-[#FFD700] tabular-nums">
                    STEP {st.step}
                  </span>
                </div>

                <div className="space-y-1">
                  <h3 className="text-sm font-heading font-bold text-white">{st.title}</h3>
                  <p className="text-xs text-slate-300 leading-relaxed">{st.short}</p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Interactive Step Deep-Dive Panel */}
        <div className="rounded-2xl bg-[#040d21] border border-[#00D4FF]/35 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5 max-w-3xl">
            <div className="text-xs font-mono font-bold text-[#00D4FF]">
              STAGE {currentSystemStep.step} OF 8 · {currentSystemStep.title.toUpperCase()}
            </div>
            <p className="text-sm text-slate-200 leading-relaxed">{currentSystemStep.detail}</p>
          </div>
          <button
            type="button"
            onClick={() => {
              onSelectColony(currentSystemStep.colonyId);
              scrollToId('ce-workspace-section');
            }}
            className="px-4 py-2.5 rounded-xl bg-[#FFD700] text-black font-heading font-bold text-xs whitespace-nowrap shrink-0 cursor-pointer hover:brightness-110 transition flex items-center gap-1.5"
          >
            <span>Inspect Matching Colony Module</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </section>

      {/* PART 7: BUSINESS OPPORTUNITIES AND MONETIZATION */}
      <section
        id="ce-business-models"
        className="rounded-3xl bg-gradient-to-br from-[#07132c] via-[#040a18] to-[#030712] border border-[#FFD700]/30 p-6 sm:p-10 space-y-8"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 space-y-4">
            <div className="text-xs font-semibold text-[#FFD700]">
              Part 07 · Commercial Pathways
            </div>
            <h2 className="text-2xl sm:text-3xl font-heading font-black text-white tracking-tight">
              Business Opportunities and Monetization
            </h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Independent workshops can combine project-based fees and recurring service contracts across computing, telemetry, digitization, AI, and hardware.
            </p>
            <p className="text-xs text-amber-200 leading-relaxed">
              Disclosure: These categories represent potential commercial service models rather than guaranteed income. Outcomes depend on local market demand, service reliability, and execution quality.
            </p>

            {/* Business Model Chain Diagram */}
            <div className="p-4 rounded-2xl bg-[#030816] border border-slate-800 space-y-2 text-center font-mono text-xs">
              <div className="text-[#FFD700] font-bold">
                RESOURCES + TECHNICAL SKILLS + INFRASTRUCTURE
              </div>
              <div className="text-[#00D4FF]">↓</div>
              <div className="text-white font-semibold">VALUABLE DIGITAL SERVICES</div>
              <div className="text-[#00D4FF]">↓</div>
              <div className="text-slate-200">CUSTOMERS &rarr; REVENUE</div>
              <div className="text-[#00D4FF]">↓</div>
              <div className="text-emerald-300 font-bold">REINVESTMENT AND EXPANSION</div>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-4">
            <div className="rounded-2xl overflow-hidden border border-[#00D4FF]/30 bg-[#020611]">
              <img
                src="/assets/aistudio/command_center_banner_085bcf55.png"
                alt="Technology entrepreneur monitoring multi-stream computing, networking, digitization, AI, and hardware service lines"
                referrerPolicy="no-referrer"
                className="w-full h-56 object-cover"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {TEN_BUSINESS_OPPORTUNITIES.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onSelectColony(item.colonyId);
                    scrollToId('ce-workspace-section');
                  }}
                  className="text-left rounded-xl bg-[#030917]/90 border border-slate-800 hover:border-[#FFD700]/55 px-4 py-3 flex items-start gap-3 transition cursor-pointer"
                >
                  <span className="text-xs font-mono font-bold text-[#FFD700] tabular-nums mt-0.5 shrink-0">
                    {item.id < 10 ? `0${item.id}` : item.id}
                  </span>
                  <div className="min-w-0">
                    <div className="text-sm font-heading font-bold text-white">{item.title}</div>
                    <div className="text-xs text-slate-400">{item.model}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* PART 8: REAL-WORLD APPLICATIONS GALLERY */}
      <section className="space-y-6">
        <div className="space-y-2 max-w-3xl">
          <div className="text-xs font-semibold text-[#00D4FF]">Part 08 · In-the-Field Scenarios</div>
          <h2 className="text-2xl sm:text-3xl font-heading font-black text-white tracking-tight">
            Real-World Applications Gallery
          </h2>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            Practical environments where converted workshops deliver measurable reliability, privacy, and infrastructure value.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {REAL_WORLD_GALLERY.map((card) => (
            <div
              key={card.title}
              className="rounded-2xl bg-[#050c1f] border border-slate-800 hover:border-[#00D4FF]/50 overflow-hidden flex flex-col transition"
            >
              <div className="h-44 bg-[#020612] overflow-hidden border-b border-slate-800">
                <img
                  src={card.image}
                  alt={card.alt}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-4 space-y-1.5 flex-1">
                <h3 className="text-sm font-heading font-bold text-white leading-snug">
                  {card.title}
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed">{card.caption}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* PART 9 & PART 14: HOW TO ENTER + INTERACTIVE ENTRY SELF-ASSESSMENT */}
      <section id="ce-entry-levels" className="space-y-8">
        <div className="space-y-2 max-w-3xl">
          <div className="text-xs font-semibold text-[#FFD700]">
            Part 09 · Four Structured Pathways
          </div>
          <h2 className="text-2xl sm:text-3xl font-heading font-black text-white tracking-tight">
            How to Enter CE ColonyV12 Lab
          </h2>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            Each stage represents a clear learning and capability progression — never an automatic rank promotion or guaranteed financial result.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {ENTRY_LEVELS.map((lvl) => (
            <div
              key={lvl.level}
              className="rounded-2xl bg-[#050d21] border border-slate-800 hover:border-[#FFD700]/55 overflow-hidden flex flex-col justify-between transition"
            >
              <div>
                <div className="relative h-44 bg-[#020611] border-b border-slate-800 overflow-hidden">
                  <img
                    src={lvl.image}
                    alt={lvl.imageAlt}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-top"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#050d21] via-black/35 to-transparent" />
                  <div className="absolute bottom-3 left-4 right-4 text-xs font-mono font-bold text-[#FFD700]">
                    {lvl.level.toUpperCase()} — {lvl.name.toUpperCase()}
                  </div>
                </div>

                <div className="p-5 space-y-3">
                  <ul className="space-y-1.5 text-xs text-slate-300">
                    {lvl.skills.map((sk) => (
                      <li key={sk} className="flex items-start gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#00D4FF] shrink-0 mt-0.5" />
                        <span>{sk}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="px-5 py-4 bg-[#030816] border-t border-slate-800 space-y-3">
                <p className="text-xs text-slate-200 leading-relaxed">
                  <span className="font-semibold text-[#FFD700]">Objective:</span> {lvl.objective}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    onSelectColony(lvl.colonyTarget);
                    scrollToId('ce-workspace-section');
                  }}
                  className="w-full py-2 px-3 rounded-xl bg-zinc-900 hover:bg-[#00D4FF] text-slate-200 hover:text-black border border-slate-700 hover:border-[#00D4FF] text-xs font-bold transition cursor-pointer"
                >
                  Inspect Related Lab Track
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Interactive Self-Assessment: DISCOVER YOUR CE COLONYV12 ENTRY LEVEL */}
        <div className="rounded-3xl bg-gradient-to-br from-[#071635] via-[#040a18] to-[#020610] border border-[#00D4FF]/40 p-6 sm:p-8 space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-800 pb-4">
            <div className="space-y-1">
              <div className="text-xs font-semibold text-[#00D4FF]">
                Interactive Self-Assessment · No Personal Data Required
              </div>
              <h3 className="text-xl sm:text-2xl font-heading font-black text-white">
                DISCOVER YOUR CE COLONYV12 ENTRY LEVEL
              </h3>
              <p className="text-xs sm:text-sm text-slate-300">
                Select your current experience, available workshop tools, and goal to view a suggested starting pathway.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7 space-y-5">
              <div className="space-y-2">
                <div className="text-xs font-semibold text-[#FFD700]">
                  1. Current Background
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {[
                    { id: 'student', label: 'Student / Beginner Learner' },
                    { id: 'technician', label: 'Computer / Laptop Repair Technician' },
                    { id: 'network_it', label: 'Network Admin / IT Support Team' },
                    { id: 'multi_shop', label: 'Multi-Workshop Coordinator / Builder' }
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setAssessBackground(opt.id as typeof assessBackground)}
                      className={`px-3.5 py-2.5 rounded-xl border text-xs font-semibold text-left transition cursor-pointer ${
                        assessBackground === opt.id
                          ? 'bg-[#FFD700] text-black border-[#FFD700]'
                          : 'bg-[#030816] text-slate-200 border-slate-800 hover:border-[#00D4FF]/60'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-semibold text-[#FFD700]">
                  2. Available Equipment &amp; Knowledge Assets (Select all that apply)
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {[
                    { id: 'bench_pcs', label: 'Desktop / GPU Bench PCs' },
                    { id: 'routers', label: 'Managed Routers & Stable Internet' },
                    { id: 'scanner', label: 'Document Scanner & Archiving Tools' },
                    { id: 'repair_notes', label: 'Practical Motherboard / Repair Notes' }
                  ].map((asset) => {
                    const checked = assessAssets.includes(asset.id);
                    return (
                      <button
                        key={asset.id}
                        type="button"
                        onClick={() => toggleAssessAsset(asset.id)}
                        className={`px-3.5 py-2.5 rounded-xl border text-xs font-semibold text-left flex items-center gap-2 transition cursor-pointer ${
                          checked
                            ? 'bg-cyan-950/50 text-cyan-200 border-[#00D4FF]'
                            : 'bg-[#030816] text-slate-300 border-slate-800 hover:border-slate-600'
                        }`}
                      >
                        <CheckCircle2
                          className={`w-4 h-4 shrink-0 ${checked ? 'text-[#00D4FF]' : 'text-slate-600'}`}
                        />
                        <span>{asset.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-semibold text-[#FFD700]">
                  3. Immediate Priority Objective
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {[
                    { id: 'learn', label: 'Build Linux, Hardware & AI Skills' },
                    { id: 'convert', label: 'Convert Repair Workshop Services' },
                    { id: 'ai_appliances', label: 'Deploy Local Private AI & Telemetry' },
                    { id: 'ecosystem', label: 'Connect Partner Shops & Standards' }
                  ].map((goal) => (
                    <button
                      key={goal.id}
                      type="button"
                      onClick={() => setAssessPriority(goal.id as typeof assessPriority)}
                      className={`px-3.5 py-2.5 rounded-xl border text-xs font-semibold text-left transition cursor-pointer ${
                        assessPriority === goal.id
                          ? 'bg-[#00D4FF] text-black border-[#00D4FF]'
                          : 'bg-[#030816] text-slate-200 border-slate-800 hover:border-[#00D4FF]/60'
                      }`}
                    >
                      {goal.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 rounded-2xl bg-[#030816] border border-[#FFD700]/40 p-6 space-y-4">
              <div className="text-xs font-mono text-[#00D4FF]">SUGGESTED STARTING PATHWAY</div>
              <h4 className="text-xl font-heading font-black text-[#FFD700]">
                {assessmentResult.levelTitle}
              </h4>
              <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                {assessmentResult.summary}
              </p>

              <div className="space-y-2 pt-1">
                <div className="text-xs font-semibold text-white">Recommended Next Milestones</div>
                {assessmentResult.nextSteps.map((stepText) => (
                  <div key={stepText} className="flex items-start gap-2 text-xs text-slate-300">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#00D4FF] shrink-0 mt-0.5" />
                    <span>{stepText}</span>
                  </div>
                ))}
              </div>

              <div className="pt-2 flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    onSelectColony(assessmentResult.recommendedColony);
                    scrollToId('ce-workspace-section');
                  }}
                  className="px-4 py-2.5 rounded-xl bg-[#FFD700] text-black font-heading font-bold text-xs cursor-pointer hover:brightness-110 transition flex items-center gap-1.5"
                >
                  <span>Open Recommended Module</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={onOpenInstaller}
                  className="px-4 py-2.5 rounded-xl bg-zinc-900 border border-slate-700 hover:border-[#00D4FF] text-white font-semibold text-xs cursor-pointer transition"
                >
                  Connect Shop Hardware Node
                </button>
              </div>

              <div className="text-[11px] text-slate-400 pt-1">
                Enrollment Placeholder: Official schedule dates, tuition structure, and credential enrollment details are confirmed only through authorized BAA announcements.
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* PART 10: BENEFITS OF PARTICIPATION */}
      <section className="space-y-6">
        <div className="space-y-2 max-w-3xl">
          <div className="text-xs font-semibold text-[#00D4FF]">Part 10 · Long-Term Advantages</div>
          <h2 className="text-2xl sm:text-3xl font-heading font-black text-white tracking-tight">
            Benefits of Participation
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {PARTICIPATION_BENEFITS.map((ben) => {
            const Icon = ben.icon;
            return (
              <div
                key={ben.num}
                className="rounded-2xl bg-[#050d20]/90 border border-slate-800 hover:border-[#00D4FF]/50 p-5 space-y-2.5 transition"
              >
                <div className="flex items-center justify-between">
                  <div className="w-9 h-9 rounded-xl bg-[#030816] border border-[#00D4FF]/30 flex items-center justify-center">
                    <Icon className="w-4 h-4 text-[#FFD700]" />
                  </div>
                  <span className="text-xs font-mono text-slate-500 tabular-nums">{ben.num}</span>
                </div>
                <h3 className="text-sm font-heading font-bold text-white leading-snug">
                  {ben.title}
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed">{ben.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* PART 11: WHO SHOULD PARTICIPATE? (10-Role Gallery) */}
      <section className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2 max-w-3xl">
            <div className="text-xs font-semibold text-[#FFD700]">Part 11 · Community &amp; Roles</div>
            <h2 className="text-2xl sm:text-3xl font-heading font-black text-white tracking-tight">
              Who Should Participate?
            </h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Beginners can start by building strong fundamentals in hardware, Linux, and security, while experienced technicians can begin immediately by auditing and converting existing workshop equipment.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {WHO_SHOULD_PARTICIPATE.map((person) => (
            <div
              key={person.role}
              className="rounded-2xl bg-[#050c1f] border border-slate-800 overflow-hidden flex flex-col"
            >
              <div className="h-32 bg-[#020612] overflow-hidden border-b border-slate-800">
                <img
                  src={person.image}
                  alt={person.role}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-top"
                />
              </div>
              <div className="p-4 space-y-1 flex-1">
                <div className="text-[11px] font-mono text-[#00D4FF]">{person.start}</div>
                <h3 className="text-sm font-heading font-bold text-white">{person.role}</h3>
                <p className="text-xs text-slate-300 leading-relaxed">{person.note}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* PART 12: THE BIGGER VISION */}
      <section className="rounded-3xl overflow-hidden border border-[#00D4FF]/35 bg-[#040b1d]">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-6 relative min-h-[280px] bg-[#020612]">
            <img
              src="/assets/classroom/pan_africa_hubs.jpg"
              alt="Multiple independent technology workshops linked across a distributed global infrastructure network"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-black/50 via-transparent to-[#040b1d]/85 hidden lg:block" />
          </div>

          <div className="lg:col-span-6 p-6 sm:p-10 space-y-4 flex flex-col justify-center">
            <div className="text-xs font-semibold text-[#00D4FF]">Part 12 · Distributed Ecosystem</div>
            <h2 className="text-2xl sm:text-3xl font-heading font-black text-white tracking-tight">
              The Bigger Vision: Connected Independent Infrastructure Hubs
            </h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Imagine thousands of independent technology workshops developing into modern digital infrastructure centres.
            </p>
            <p className="text-sm text-slate-300 leading-relaxed">
              One workshop specializes in private local AI services. Another digitizes institutional paper records. Another delivers authorized network management. Another supplies sandboxed computing capacity, while another specializes in certified hardware refurbishment.
            </p>
            <p className="text-sm text-cyan-200 font-medium leading-relaxed">
              With suitable operational standards and secure sandboxed connections, these independent local businesses can cooperate through a wider service ecosystem — building enduring technical infrastructure for the digital economy.
            </p>
          </div>
        </div>
      </section>

      {/* PART 13: FINAL CALL TO ACTION */}
      <section className="relative rounded-3xl overflow-hidden border border-[#FFD700]/45 bg-[#020611] shadow-2xl">
        <div className="relative w-full min-h-[500px] sm:min-h-[560px] flex items-center">
          <img
            src="/assets/ce-colony/workshop_transformation.jpg"
            alt="Confident computer technician inside a modern AI infrastructure workshop surrounded by servers, workstations, routers, and global network infrastructure"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#02050d] via-[#040b1c]/88 to-[#030916]/55" />

          <div className="relative z-10 w-full px-6 sm:px-12 py-12 text-center max-w-5xl mx-auto space-y-6">
            <div className="space-y-2">
              <h2 className="text-2xl sm:text-4xl lg:text-5xl font-heading font-black text-white tracking-tight leading-tight">
                YOUR WORKSHOP IS MORE THAN A REPAIR CENTRE.
              </h2>
              <h3 className="text-xl sm:text-3xl lg:text-4xl font-heading font-black bg-gradient-to-r from-[#FFF275] via-[#FFD700] to-[#00D4FF] bg-clip-text text-transparent tracking-tight leading-tight">
                IT CAN BECOME A DATA INFRASTRUCTURE BUSINESS.
              </h3>
            </div>

            <div className="space-y-1.5 text-xs sm:text-sm font-mono">
              <div className="text-[#FFD700] font-bold">UNIVERSAL CE COLONYV12 LAB</div>
              <div className="text-white font-semibold">
                FROM COMPUTER REPAIRER TO AUTONOMOUS DATA INFRASTRUCTURE ENTREPRENEUR.
              </div>
              <div className="text-[#00D4FF] tracking-wider">
                REPAIR • REFURBISH • DIGITIZE • COMPUTE • AUTOMATE • MONETIZE
              </div>
              <div className="text-slate-200 pt-1">
                ZERO UNTRUSTED HOST EXECUTION. 100% SANDBOXED. SOVEREIGN WEALTH.
              </div>
              <div className="text-white font-bold pt-1">
                BUILD WEALTH. GROW LOCALLY. SCALE GLOBALLY.
              </div>
            </div>

            <div className="pt-2 flex flex-col items-center gap-3">
              <img
                src="/assets/aistudio/baa_logo_a3de46ae.png"
                alt="Billionaire AI Academy Official Logo"
                referrerPolicy="no-referrer"
                className="w-16 h-16 object-contain drop-shadow-[0_0_20px_rgba(255,215,0,0.45)]"
              />
              <div className="space-y-0.5">
                <div className="text-sm sm:text-base font-heading font-black text-[#FFD700] tracking-wider">
                  BILLIONAIRE AI ACADEMY
                </div>
                <div className="text-xs sm:text-sm font-semibold text-white tracking-widest">
                  EMPOWER. ELEVATE. EXCEL.
                </div>
              </div>
            </div>

            <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={onOpenInstaller}
                className="px-7 py-4 rounded-xl bg-gradient-to-r from-[#FFD700] via-[#F3C200] to-[#E5A800] text-black font-heading font-black text-xs sm:text-sm tracking-wide hover:brightness-110 transition shadow-xl shadow-[#FFD700]/25 cursor-pointer flex items-center gap-2 whitespace-nowrap"
              >
                <span>START YOUR CE COLONYV12 JOURNEY</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => scrollToId('ce-entry-levels')}
                className="px-6 py-4 rounded-xl bg-[#071636]/90 border border-[#00D4FF]/50 hover:border-[#00D4FF] text-white font-heading font-bold text-xs sm:text-sm cursor-pointer transition whitespace-nowrap"
              >
                Check Suggested Entry Level
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* PART 14: OFFICIAL BAA EDUCATIONAL FOOTER & PLACEHOLDER NOTICE */}
      <footer className="rounded-2xl bg-[#030816] border border-slate-800 px-6 py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-slate-400">
        <div className="flex items-center gap-3">
          <img
            src="/assets/aistudio/baa_logo_a3de46ae.png"
            alt="Billionaire AI Academy Footer Logo"
            referrerPolicy="no-referrer"
            className="w-8 h-8 object-contain shrink-0"
          />
          <div>
            <div className="font-heading font-bold text-white">
              Billionaire AI Academy · Universal CE ColonyV12 Lab
            </div>
            <div>
              Educational pathway materials. Membership fees, intake dates, and official contacts remain clearly labeled placeholders unless announced directly by BAA.
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 shrink-0">
          <button
            type="button"
            onClick={onOpenOrchestrator}
            className="text-slate-300 hover:text-[#FFD700] cursor-pointer transition"
          >
            12-Agent Orchestrator
          </button>
          <button
            type="button"
            onClick={onOpenLedger}
            className="text-slate-300 hover:text-[#FFD700] cursor-pointer transition"
          >
            Financial Ledger
          </button>
          {onNavigate && (
            <button
              type="button"
              onClick={() => onNavigate('academy')}
              className="text-[#00D4FF] hover:text-white cursor-pointer transition font-semibold"
            >
              BAA Academy Courses
            </button>
          )}
        </div>
      </footer>
    </div>
  );
};

export default CeColonyEducationShowcase;
