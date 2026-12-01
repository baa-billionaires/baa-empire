import React, { useState } from 'react';
import {
  Activity,
  ArrowDown,
  ArrowRight,
  Banknote,
  Bot,
  Building2,
  CheckCircle2,
  Code2,
  Cpu,
  Factory,
  FileCheck2,
  GraduationCap,
  HeartPulse,
  KeyRound,
  Layers,
  Lock,
  Megaphone,
  Network,
  Scale,
  Search,
  Server,
  ShieldAlert,
  ShieldCheck,
  Sprout,
  Store,
  Truck,
  Wallet,
  Workflow,
  Zap
} from 'lucide-react';
import { M2MWorkspaceId } from '../../types/m2mOre';

interface M2MEconomyEducationShowcaseProps {
  onJumpToWorkspace: (ws: M2MWorkspaceId) => void;
  onNavigate?: (page: string) => void;
}

const SWARM_AGENTS = [
  {
    role: 'Discovery Agents',
    summary: 'Scan registered directories and clearinghouses to locate capable AI services and connected devices.',
    icon: Search,
    accent: 'text-cyan-300'
  },
  {
    role: 'Negotiation Agents',
    summary: 'Compare pricing tiers, latency targets, and service conditions across competing machine providers.',
    icon: Scale,
    accent: 'text-[#FFD700]'
  },
  {
    role: 'Execution Agents',
    summary: 'Perform specialized tasks across analytics, software generation, inspection, or logistics routing.',
    icon: Cpu,
    accent: 'text-emerald-300'
  },
  {
    role: 'Verification Agents',
    summary: 'Evaluate completed deliverables against predefined quality checks and agreed acceptance criteria.',
    icon: FileCheck2,
    accent: 'text-cyan-300'
  },
  {
    role: 'Payment Agents',
    summary: 'Coordinate authorized settlements and trigger escrow releases strictly after verified completion.',
    icon: Wallet,
    accent: 'text-[#FFD700]'
  },
  {
    role: 'Monitoring Agents',
    summary: 'Track operational uptime, reliability benchmarks, and adherence to safety thresholds continuously.',
    icon: Activity,
    accent: 'text-emerald-300'
  }
];

const ESCROW_STEPS = [
  {
    step: 1,
    title: 'Service Request Initiated',
    detail: 'A buyer AI agent identifies an operational need and broadcasts a structured service specification.',
    target: 'job-board' as M2MWorkspaceId
  },
  {
    step: 2,
    title: 'Terms & Pricing Agreed',
    detail: 'Both machine parties agree on unit pricing, turnaround requirements, and objective delivery conditions.',
    target: 'contracts' as M2MWorkspaceId
  },
  {
    step: 3,
    title: 'Escrow Payment Secured',
    detail: 'Authorized funds are locked inside a programmable escrow contract before task execution starts.',
    target: 'ledger' as M2MWorkspaceId
  },
  {
    step: 4,
    title: 'Provider Performs Task',
    detail: 'The selected machine provider or specialized sub-swarm executes the contracted workload autonomously.',
    target: 'registry' as M2MWorkspaceId
  },
  {
    step: 5,
    title: 'Delivery Independently Verified',
    detail: 'Verification logic checks outputs, cryptographic hashes, or service telemetry against agreed rules.',
    target: 'approvals' as M2MWorkspaceId
  },
  {
    step: 6,
    title: 'Automated Settlement Released',
    detail: 'Once requirements are satisfied, payment is released to the provider with immutable ledger records.',
    target: 'ledger' as M2MWorkspaceId
  }
];

const CLEARINGHOUSE_FUNCTIONS = [
  { title: 'Service Discovery & Registration', desc: 'Maintain structured catalogs of verified machine capabilities and service endpoints.' },
  { title: 'AI-Powered Provider Matching', desc: 'Pair incoming demand with optimal providers based on cost, latency, and track record.' },
  { title: 'Automated Service Requests', desc: 'Route standardized machine-readable RFPs across authorized network participants.' },
  { title: 'Contract & Transaction Coordination', desc: 'Synchronize multi-party state transitions from bid acceptance through delivery.' },
  { title: 'Service Verification', desc: 'Attach objective validation proofs and deliverable checks before settlement.' },
  { title: 'Payment Settlement', desc: 'Clear authorized balances cleanly across segmented accounts and settlement rails.' },
  { title: 'Reputation & Performance Tracking', desc: 'Update historical reliability profiles from verified completed transactions.' },
  { title: 'Dispute Management', desc: 'Provide structured escalation paths and human-supervised arbitration when checks fail.' }
];

type IndustryFilter = 'all' | 'commerce' | 'physical' | 'knowledge';

const INDUSTRY_APPLICATIONS: {
  id: number;
  title: string;
  desc: string;
  sector: IndustryFilter;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: 1,
    title: 'Finance & Digital Commerce',
    desc: 'Automated service purchases, treasury checks, and policy-authorized digital transactions.',
    sector: 'commerce',
    icon: Banknote
  },
  {
    id: 2,
    title: 'Logistics & Transportation',
    desc: 'Route coordination between autonomous vehicles, delivery drones, and warehouse dispatch systems.',
    sector: 'physical',
    icon: Truck
  },
  {
    id: 3,
    title: 'Manufacturing',
    desc: 'Intelligent production line scheduling, predictive maintenance, and industrial automation.',
    sector: 'physical',
    icon: Factory
  },
  {
    id: 4,
    title: 'Agriculture',
    desc: 'Smart soil moisture sensing, precision irrigation coordination, and automated farm machinery.',
    sector: 'physical',
    icon: Sprout
  },
  {
    id: 5,
    title: 'Healthcare',
    desc: 'Diagnostic equipment monitoring, supply inventory coordination, and administrative automation.',
    sector: 'knowledge',
    icon: HeartPulse
  },
  {
    id: 6,
    title: 'Information Technology',
    desc: 'On-demand compute procurement, cloud infrastructure scaling, and cybersecurity monitoring.',
    sector: 'knowledge',
    icon: Server
  },
  {
    id: 7,
    title: 'Education',
    desc: 'Adaptive AI tutors, multilingual curriculum agents, and interactive learning service platforms.',
    sector: 'knowledge',
    icon: GraduationCap
  },
  {
    id: 8,
    title: 'Digital Marketing',
    desc: 'Automated market research, creative production workflows, and live campaign performance analysis.',
    sector: 'commerce',
    icon: Megaphone
  },
  {
    id: 9,
    title: 'Energy & Smart Cities',
    desc: 'Intelligent grid balancing, renewable load routing, and municipal infrastructure telemetry.',
    sector: 'physical',
    icon: Building2
  },
  {
    id: 10,
    title: 'Robotics',
    desc: 'Connected autonomous machines providing inspection, delivery, and specialized field services.',
    sector: 'physical',
    icon: Bot
  }
];

const BUSINESS_OPPORTUNITIES = [
  'AI research and intelligence services',
  'Automated customer support agents',
  'AI marketing and content services',
  'Autonomous data processing',
  'Cloud computing and infrastructure services',
  'Robotic inspection and maintenance',
  'Specialized AI business agents'
];

const CORE_TECHNOLOGIES = [
  {
    title: 'Artificial Intelligence & Autonomous Agents',
    desc: 'Goal-directed reasoning models capable of planning multi-step service workflows and tool execution.',
    icon: Bot
  },
  {
    title: 'Blockchain & Distributed Ledgers',
    desc: 'Tamper-evident shared ledgers providing transparent audit trails across independent machine operators.',
    icon: Layers
  },
  {
    title: 'Smart Contracts',
    desc: 'Programmable agreement logic that holds escrow funds and enforces settlement rules deterministically.',
    icon: Code2
  },
  {
    title: 'Digital Machine Identity',
    desc: 'Verifiable cryptographic credentials binding each agent or device to an accountable owner and capability profile.',
    icon: KeyRound
  },
  {
    title: 'APIs & Interoperability',
    desc: 'Standardized machine-readable protocols enabling heterogeneous agents and platforms to transact cleanly.',
    icon: Network
  },
  {
    title: 'Cryptographic Security',
    desc: 'End-to-end signatures, attestation hashes, and key isolation protecting machine communications.',
    icon: Lock
  },
  {
    title: 'AI Orchestration Systems',
    desc: 'Supervisory coordination engines managing task handoffs, retries, budgets, and swarm collaboration.',
    icon: Workflow
  },
  {
    title: 'Digital Payment & Settlement Infrastructure',
    desc: 'Low-latency programmable payment rails supporting micro-transactions, escrow splits, and recurring usage.',
    icon: Wallet
  }
];

const SAFEGUARD_PILLARS = [
  {
    title: 'Cybersecurity',
    desc: 'Hardened sandboxes, rate controls, and anomaly detection defending connected agent networks.'
  },
  {
    title: 'Identity Verification',
    desc: 'Clear machine-to-owner provenance preventing unauthorized or spoofed service nodes.'
  },
  {
    title: 'Privacy & Data Boundaries',
    desc: 'Strict minimization and zero-PII exposure policies across cross-machine service calls.'
  },
  {
    title: 'Reliable Service Verification',
    desc: 'Deterministic quality checks ensuring outputs meet agreed metrics prior to settlement.'
  },
  {
    title: 'Smart Contract Security',
    desc: 'Audited escrow templates with reentrancy protections and bounded spending limits.'
  },
  {
    title: 'Regulatory Compliance',
    desc: 'Alignment with regional financial, commercial, and digital asset governance requirements.'
  },
  {
    title: 'Clear Accountability',
    desc: 'Immutable audit logs tracing every automated agreement back to authorized operators.'
  },
  {
    title: 'Human Oversight',
    desc: 'Policy guardrails, budget caps, and manual kill-switches keeping humans firmly in control.'
  }
];

const ACADEMY_CURRICULUM_PILLARS = [
  'AI Agent Development',
  'Autonomous Business Automation',
  'Machine-to-Machine Communication',
  'Smart Contracts & Digital Transactions',
  'AI-Powered Service Marketplaces',
  'Digital Entrepreneurship',
  'AI Business Monetization',
  'Intelligent Infrastructure'
];

export const M2MEconomyEducationShowcase: React.FC<M2MEconomyEducationShowcaseProps> = ({
  onJumpToWorkspace,
  onNavigate
}) => {
  const [activeEscrowStep, setActiveEscrowStep] = useState<number>(3);
  const [industryFilter, setIndustryFilter] = useState<IndustryFilter>('all');
  const [heroBannerError, setHeroBannerError] = useState(false);
  const [closingBannerError, setClosingBannerError] = useState(false);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const filteredIndustries =
    industryFilter === 'all'
      ? INDUSTRY_APPLICATIONS
      : INDUSTRY_APPLICATIONS.filter((item) => item.sector === industryFilter);

  return (
    <div className="space-y-14 pb-8">
      {/* ACADEMY SUB-NAVIGATION HEADER (Clean 3-Zone Top Bar Contract with Official BAA Logo) */}
      <div className="rounded-2xl bg-[#04091a]/95 backdrop-blur-xl border border-[#00D4FF]/25 px-5 py-3.5 flex flex-wrap items-center justify-between gap-6">
        <div className="flex items-center gap-3 shrink-0">
          <img
            src="/assets/aistudio/baa_logo_a3de46ae.png"
            alt="Billionaire AI Academy Official Logo"
            referrerPolicy="no-referrer"
            className="w-10 h-10 object-contain shrink-0 drop-shadow-[0_0_12px_rgba(255,215,0,0.35)]"
          />
          <span className="font-heading font-black text-sm sm:text-base tracking-tight text-white whitespace-nowrap">
            Billionaire AI Academy
          </span>
        </div>

        <nav className="hidden lg:flex items-center gap-6 text-xs font-medium text-slate-300">
          <button
            type="button"
            onClick={() => scrollToSection('m2m-swarm')}
            className="hover:text-[#FFD700] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Machine Swarm
          </button>
          <button
            type="button"
            onClick={() => scrollToSection('m2m-escrow')}
            className="hover:text-[#FFD700] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Escrow Contracts
          </button>
          <button
            type="button"
            onClick={() => scrollToSection('m2m-clearinghouse')}
            className="hover:text-[#FFD700] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Clearinghouse
          </button>
          <button
            type="button"
            onClick={() => scrollToSection('m2m-applications')}
            className="hover:text-[#FFD700] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Applications
          </button>
          <button
            type="button"
            onClick={() => scrollToSection('m2m-live-console')}
            className="hover:text-[#00D4FF] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Live Console
          </button>
        </nav>

        <button
          type="button"
          onClick={() => scrollToSection('m2m-live-console')}
          className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#FFD700] to-[#E5A800] text-black font-heading font-extrabold text-xs hover:brightness-110 transition whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5"
        >
          <span>Open Live Protocol</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* HERO SECTION: EXACT UPLOADED BANNER + TITLE + CTA */}
      <section className="rounded-3xl overflow-hidden border border-[#FFD700]/45 bg-gradient-to-b from-[#040b1d] via-[#030712] to-[#02050d] shadow-2xl shadow-[#00D4FF]/10">
        {/* Exact Uncropped Banner Across the Top */}
        <div className="relative w-full bg-[#020614] border-b border-[#00D4FF]/25">
          {!heroBannerError ? (
            <img
              src="/assets/aistudio/m2m_banner_8f6c85ec.png"
              alt="Billionaire AI Academy — Autonomous Machine-to-Machine Service Economy: UA-AIDC Machine Swarm, Escrow Contracts & Service Clearinghouse"
              referrerPolicy="no-referrer"
              onError={() => setHeroBannerError(true)}
              className="w-full h-auto max-h-[680px] object-contain mx-auto block"
            />
          ) : (
            <div className="py-20 px-6 text-center bg-gradient-to-br from-[#06122c] to-black space-y-4">
              <img
                src="/assets/aistudio/baa_logo_a3de46ae.png"
                alt="Billionaire AI Academy Logo"
                referrerPolicy="no-referrer"
                className="w-20 h-20 object-contain mx-auto"
              />
              <h2 className="text-2xl sm:text-4xl font-heading font-black text-[#FFD700]">
                AUTONOMOUS MACHINE-TO-MACHINE SERVICE ECONOMY
              </h2>
              <p className="text-sm text-cyan-300">
                UA-AIDC Machine Swarm, Escrow Contracts &amp; Service Clearinghouse
              </p>
            </div>
          )}
        </div>

        {/* Hero Copy & Call-To-Action Directly Below Banner */}
        <div className="px-6 sm:px-10 py-8 sm:py-10 text-center max-w-4xl mx-auto space-y-5">
          <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-cyan-300 font-medium">
            <span>Billionaire AI Academy Curriculum</span>
            <span className="text-slate-600" aria-hidden="true">·</span>
            <span className="text-[#FFD700]">Module 6 Briefing</span>
            <span className="text-slate-600" aria-hidden="true">·</span>
            <span>Autonomous Digital Commerce</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-heading font-black tracking-tight text-white leading-[1.12] [text-wrap:balance]">
            <span className="bg-gradient-to-r from-[#FFF275] via-[#FFD700] to-[#F59E0B] bg-clip-text text-transparent">
              AUTONOMOUS MACHINE-TO-MACHINE
            </span>{' '}
            <span className="text-white">SERVICE ECONOMY</span>
          </h1>

          <p className="text-base sm:text-xl font-heading font-semibold text-[#00D4FF]">
            UA-AIDC Machine Swarm, Escrow Contracts &amp; Service Clearinghouse.
          </p>

          <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-3xl mx-auto">
            Discover the emerging economy where intelligent machines communicate, collaborate, exchange services, execute agreements and create economic value with increasing levels of autonomy.
          </p>

          <div className="pt-2 flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => scrollToSection('m2m-intro')}
              className="px-7 py-3.5 rounded-xl bg-gradient-to-r from-[#FFD700] via-[#F3C200] to-[#E5A800] text-black font-heading font-black text-xs sm:text-sm tracking-wide hover:brightness-110 transition shadow-lg shadow-[#FFD700]/25 flex items-center gap-2 whitespace-nowrap cursor-pointer"
            >
              <span>EXPLORE THE FUTURE OF AI ECONOMY</span>
              <ArrowDown className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => onJumpToWorkspace('overview')}
              className="px-6 py-3.5 rounded-xl bg-[#07142b] border border-[#00D4FF]/45 hover:border-[#00D4FF] text-cyan-200 hover:text-white font-heading font-bold text-xs sm:text-sm transition flex items-center gap-2 whitespace-nowrap cursor-pointer"
            >
              <Cpu className="w-4 h-4 text-[#00D4FF]" />
              <span>Launch Live M2M Console</span>
            </button>
          </div>
        </div>
      </section>

      {/* INTRODUCTION: THE NEXT EVOLUTION OF DIGITAL COMMERCE */}
      <section
        id="m2m-intro"
        className="rounded-3xl bg-gradient-to-br from-[#061128]/90 via-[#040917] to-[#030712] border border-[#00D4FF]/25 p-6 sm:p-10"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <div className="text-xs font-semibold text-[#FFD700] tracking-wide">
              Introduction
            </div>
            <h2 className="text-2xl sm:text-3xl font-heading font-black text-white tracking-tight [text-wrap:balance]">
              The Next Evolution of Digital Commerce
            </h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              The world is moving beyond artificial intelligence as a simple tool for answering questions and performing isolated tasks. We are entering an era where intelligent AI agents, autonomous machines, robotics and digital platforms can communicate, coordinate activities, exchange services and execute transactions with minimal human intervention.
            </p>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              This emerging model is called the <span className="text-white font-semibold">Autonomous Machine-to-Machine Service Economy</span>. Imagine an AI agent identifying a business need, finding another AI agent capable of providing the service, negotiating the terms, securing payment through an escrow arrangement, supervising delivery and completing the transaction.
            </p>
          </div>

          <div className="lg:col-span-5 rounded-2xl bg-[#030918]/90 border border-[#FFD700]/30 p-6 space-y-4">
            <div className="flex items-center gap-3">
              <img
                src="/assets/aistudio/baa_logo_a3de46ae.png"
                alt="Billionaire AI Academy Badge"
                referrerPolicy="no-referrer"
                className="w-12 h-12 object-contain shrink-0"
              />
              <div>
                <div className="text-sm font-heading font-bold text-white">
                  From Passive Tools to Economic Participants
                </div>
                <div className="text-xs text-cyan-300">
                  Billionaire AI Academy Educational Focus
                </div>
              </div>
            </div>
            <p className="text-sm text-slate-300 leading-relaxed">
              Machines are becoming more than tools. They are increasingly capable of becoming service providers, service purchasers and economic participants.
            </p>
            <p className="text-sm text-slate-300 leading-relaxed">
              Billionaire AI Academy is focused on helping people understand, develop and participate responsibly in this emerging economic transformation.
            </p>
          </div>
        </div>
      </section>

      {/* SECTION 1: UA-AIDC MACHINE SWARM */}
      <section id="m2m-swarm" className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-800/80 pb-5">
          <div className="space-y-2 max-w-3xl">
            <div className="text-xs font-semibold text-[#00D4FF]">Section 01</div>
            <h2 className="text-2xl sm:text-3xl font-heading font-black text-white tracking-tight">
              01. UA-AIDC Machine Swarm
            </h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              A machine swarm is a coordinated network of specialized AI agents, autonomous software and connected intelligent devices working together to accomplish shared objectives. Rather than depending on one AI system to do everything, specialized agents execute distinct responsibilities.
            </p>
          </div>

          <button
            type="button"
            onClick={() => onJumpToWorkspace('colonies')}
            className="px-4 py-2.5 rounded-xl bg-[#07142b] border border-[#00D4FF]/40 hover:border-[#00D4FF] text-cyan-200 hover:text-white text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-2 transition"
          >
            <Bot className="w-4 h-4 text-[#00D4FF]" />
            <span>Inspect Live Swarm Colonies</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {SWARM_AGENTS.map((agent) => {
            const Icon = agent.icon;
            return (
              <div
                key={agent.role}
                className="rounded-2xl bg-[#060f24]/75 backdrop-blur-md border border-slate-800 hover:border-[#00D4FF]/50 p-5 space-y-2.5 transition"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[#040917] border border-slate-700/80 flex items-center justify-center shrink-0">
                    <Icon className={`w-4 h-4 ${agent.accent}`} />
                  </div>
                  <h3 className="text-base font-heading font-bold text-white">{agent.role}</h3>
                </div>
                <p className="text-sm text-slate-300 leading-relaxed">{agent.summary}</p>
              </div>
            );
          })}
        </div>

        {/* Practical Example Callout */}
        <div className="rounded-2xl bg-gradient-to-r from-[#071530] via-[#050d20] to-[#071530] border border-[#FFD700]/35 p-6 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-1.5 max-w-3xl">
            <div className="text-xs font-semibold text-[#FFD700]">Practical Example</div>
            <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
              An entrepreneur can deploy a coordinating business AI agent that handles market research, website development, marketing, customer service, and business analytics by connecting to specialized AI service providers—creating a coordinated digital workforce across industries.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onJumpToWorkspace('deploy-mother')}
            className="px-4 py-2.5 rounded-xl bg-[#FFD700] text-black font-heading font-extrabold text-xs whitespace-nowrap shrink-0 cursor-pointer hover:brightness-110 transition"
          >
            Deploy Coordinator Agent
          </button>
        </div>
      </section>

      {/* SECTION 2: ESCROW CONTRACTS */}
      <section
        id="m2m-escrow"
        className="rounded-3xl bg-[#040a1a] border border-slate-800/90 p-6 sm:p-10 space-y-7"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2 max-w-3xl">
            <div className="text-xs font-semibold text-[#FFD700]">Section 02</div>
            <h2 className="text-2xl sm:text-3xl font-heading font-black text-white tracking-tight">
              02. Escrow Contracts
            </h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Autonomous commerce requires trust. Escrow contracts provide a mechanism for securing payments until agreed service conditions are satisfied, enabling smart contracts to automate predefined transaction rules with reliable verification and dispute resolution.
            </p>
          </div>

          <button
            type="button"
            onClick={() => onJumpToWorkspace('ledger')}
            className="px-4 py-2.5 rounded-xl bg-zinc-900 border border-[#FFD700]/45 hover:border-[#FFD700] text-[#FFD700] text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-2 transition"
          >
            <Lock className="w-4 h-4" />
            <span>Inspect Live Escrow Ledger</span>
          </button>
        </div>

        {/* Interactive 6-Step Transaction Walkthrough */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3">
            {ESCROW_STEPS.map((item) => {
              const isSelected = activeEscrowStep === item.step;
              return (
                <button
                  key={item.step}
                  type="button"
                  onClick={() => setActiveEscrowStep(item.step)}
                  className={`p-4 rounded-2xl border text-left transition cursor-pointer space-y-1.5 ${
                    isSelected
                      ? 'bg-[#081736] border-[#FFD700]/70 text-white'
                      : 'bg-[#030712] border-slate-800 text-slate-300 hover:border-slate-600'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className={isSelected ? 'text-[#FFD700] font-bold' : 'text-cyan-400'}>
                      Step 0{item.step}
                    </span>
                    {isSelected && <span className="text-[#00D4FF] font-semibold">Active</span>}
                  </div>
                  <div className="text-sm font-heading font-bold text-white">{item.title}</div>
                </button>
              );
            })}
          </div>

          {/* Active Escrow Step Detail Card */}
          <div className="lg:col-span-5 rounded-2xl bg-gradient-to-br from-[#07142e] to-[#030816] border border-[#00D4FF]/35 p-6 space-y-4">
            {(() => {
              const current = ESCROW_STEPS.find((s) => s.step === activeEscrowStep) || ESCROW_STEPS[0];
              return (
                <>
                  <div className="text-xs font-mono text-[#FFD700] font-semibold tabular-nums">
                    Stage {current.step} of 6 · Transaction Rule
                  </div>
                  <h3 className="text-xl font-heading font-bold text-white">{current.title}</h3>
                  <p className="text-sm text-slate-300 leading-relaxed">{current.detail}</p>
                  <div className="pt-2 border-t border-slate-800 space-y-2 text-xs text-slate-400">
                    <p>
                      Security, independent output verification, and structured dispute-resolution mechanisms remain essential before releasing escrow reserves.
                    </p>
                    <button
                      type="button"
                      onClick={() => onJumpToWorkspace(current.target)}
                      className="text-[#00D4FF] hover:text-white font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <span>View corresponding console workspace</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </>
              );
            })()}
          </div>
        </div>
      </section>

      {/* SECTION 3: SERVICE CLEARINGHOUSE */}
      <section id="m2m-clearinghouse" className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-800/80 pb-5">
          <div className="space-y-2 max-w-3xl">
            <div className="text-xs font-semibold text-[#00D4FF]">Section 03</div>
            <h2 className="text-2xl sm:text-3xl font-heading font-black text-white tracking-tight">
              03. Service Clearinghouse
            </h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              The Service Clearinghouse is the marketplace and coordination layer connecting autonomous service providers and buyers. Think of it as a structured digital marketplace where machines discover capabilities, submit requests, and settle completed work.
            </p>
          </div>

          <button
            type="button"
            onClick={() => onJumpToWorkspace('marketplace')}
            className="px-4 py-2.5 rounded-xl bg-[#07142b] border border-[#00D4FF]/40 hover:border-[#00D4FF] text-cyan-200 hover:text-white text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-2 transition"
          >
            <Store className="w-4 h-4 text-[#00D4FF]" />
            <span>Open Service Marketplace</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {CLEARINGHOUSE_FUNCTIONS.map((fn, idx) => (
            <div
              key={fn.title}
              className="rounded-2xl bg-[#050d20]/80 border border-slate-800 hover:border-[#FFD700]/45 p-5 space-y-2 transition"
            >
              <div className="text-xs font-mono text-[#FFD700] tabular-nums">
                0{idx + 1}
              </div>
              <h3 className="text-sm font-heading font-bold text-white leading-snug">
                {fn.title}
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{fn.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 4: HOW THE THREE SYSTEMS WORK TOGETHER (Interactive Visual Architecture Flow) */}
      <section className="rounded-3xl bg-gradient-to-b from-[#06132c] via-[#040a19] to-[#030712] border border-[#FFD700]/35 p-6 sm:p-10 space-y-8">
        <div className="text-center max-w-3xl mx-auto space-y-2">
          <div className="text-xs font-semibold text-[#FFD700]">Section 04</div>
          <h2 className="text-2xl sm:text-3xl font-heading font-black text-white tracking-tight">
            04. How the Three Systems Work Together
          </h2>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            These three coordinated components—autonomous workforce, programmable escrow, and digital clearinghouse—form the architectural foundation of an emerging autonomous service economy.
          </p>
        </div>

        <div className="max-w-2xl mx-auto flex flex-col items-center space-y-3">
          {/* Layer 1 */}
          <button
            type="button"
            onClick={() => onJumpToWorkspace('registry')}
            className="w-full rounded-2xl bg-[#071838]/90 border border-[#00D4FF]/55 hover:border-[#00D4FF] p-5 text-left transition cursor-pointer flex items-center justify-between gap-4"
          >
            <div className="space-y-1">
              <div className="text-xs font-mono font-bold text-[#00D4FF]">
                LAYER 01 · WORKFORCE
              </div>
              <div className="text-lg font-heading font-black text-white">
                UA-AIDC MACHINE SWARM
              </div>
              <p className="text-sm text-slate-300">
                The intelligent workforce that discovers, coordinates and performs tasks.
              </p>
            </div>
            <Bot className="w-8 h-8 text-[#00D4FF] shrink-0" />
          </button>

          <div className="flex flex-col items-center py-1 text-[#FFD700]" aria-hidden="true">
            <div className="w-0.5 h-5 bg-gradient-to-b from-[#00D4FF] to-[#FFD700]" />
            <ArrowDown className="w-5 h-5" />
          </div>

          {/* Layer 2 */}
          <button
            type="button"
            onClick={() => onJumpToWorkspace('contracts')}
            className="w-full rounded-2xl bg-[#081529]/95 border border-[#FFD700]/55 hover:border-[#FFD700] p-5 text-left transition cursor-pointer flex items-center justify-between gap-4"
          >
            <div className="space-y-1">
              <div className="text-xs font-mono font-bold text-[#FFD700]">
                LAYER 02 · TRUST &amp; SETTLEMENT SECURITY
              </div>
              <div className="text-lg font-heading font-black text-white">
                ESCROW CONTRACTS
              </div>
              <p className="text-sm text-slate-300">
                The trust, agreement and payment security layer.
              </p>
            </div>
            <Lock className="w-8 h-8 text-[#FFD700] shrink-0" />
          </button>

          <div className="flex flex-col items-center py-1 text-[#00D4FF]" aria-hidden="true">
            <div className="w-0.5 h-5 bg-gradient-to-b from-[#FFD700] to-[#00D4FF]" />
            <ArrowDown className="w-5 h-5" />
          </div>

          {/* Layer 3 */}
          <button
            type="button"
            onClick={() => onJumpToWorkspace('marketplace')}
            className="w-full rounded-2xl bg-[#071838]/90 border border-[#00D4FF]/55 hover:border-[#00D4FF] p-5 text-left transition cursor-pointer flex items-center justify-between gap-4"
          >
            <div className="space-y-1">
              <div className="text-xs font-mono font-bold text-[#00D4FF]">
                LAYER 03 · MARKETPLACE &amp; COORDINATION
              </div>
              <div className="text-lg font-heading font-black text-white">
                SERVICE CLEARINGHOUSE
              </div>
              <p className="text-sm text-slate-300">
                The marketplace connecting buyers, providers and services.
              </p>
            </div>
            <Store className="w-8 h-8 text-[#00D4FF] shrink-0" />
          </button>

          <div className="flex flex-col items-center py-1 text-emerald-400" aria-hidden="true">
            <div className="w-0.5 h-5 bg-gradient-to-b from-[#00D4FF] to-emerald-400" />
            <ArrowDown className="w-5 h-5" />
          </div>

          {/* Layer 4 */}
          <button
            type="button"
            onClick={() => onJumpToWorkspace('ledger')}
            className="w-full rounded-2xl bg-emerald-950/35 border border-emerald-400/55 hover:border-emerald-300 p-5 text-left transition cursor-pointer flex items-center justify-between gap-4"
          >
            <div className="space-y-1">
              <div className="text-xs font-mono font-bold text-emerald-300">
                OUTCOME · VERIFIED COMPLETION
              </div>
              <div className="text-lg font-heading font-black text-white">
                COMPLETED TRANSACTION
              </div>
              <p className="text-sm text-slate-200">
                Verified service delivery, payment settlement and performance records.
              </p>
            </div>
            <CheckCircle2 className="w-8 h-8 text-emerald-400 shrink-0" />
          </button>
        </div>
      </section>

      {/* SECTION 5: REAL-WORLD APPLICATIONS (10 Industries) */}
      <section id="m2m-applications" className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <div className="text-xs font-semibold text-[#FFD700]">Section 05</div>
            <h2 className="text-2xl sm:text-3xl font-heading font-black text-white tracking-tight">
              05. Real-World Applications
            </h2>
            <p className="text-sm sm:text-base text-slate-300">
              Explore ten key sectors where autonomous coordination, escrow rules, and clearinghouse workflows apply.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1 p-1 bg-[#071127] border border-slate-800 rounded-xl">
            {[
              { id: 'all', label: 'All 10 Sectors' },
              { id: 'commerce', label: 'Commerce & Finance' },
              { id: 'physical', label: 'Industry & Energy' },
              { id: 'knowledge', label: 'IT, Health & Learning' }
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setIndustryFilter(tab.id as IndustryFilter)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer whitespace-nowrap ${
                  industryFilter === tab.id
                    ? 'bg-[#FFD700] text-black'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {filteredIndustries.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.id}
                className="rounded-2xl bg-[#050d20]/85 border border-slate-800 hover:border-[#00D4FF]/55 p-5 space-y-3 transition"
              >
                <div className="flex items-center justify-between">
                  <div className="w-9 h-9 rounded-xl bg-[#030816] border border-[#00D4FF]/30 flex items-center justify-center">
                    <Icon className="w-4 h-4 text-[#00D4FF]" />
                  </div>
                  <span className="text-xs font-mono text-slate-500 tabular-nums">
                    {item.id < 10 ? `0${item.id}` : item.id}
                  </span>
                </div>
                <h3 className="text-sm font-heading font-bold text-white leading-snug">
                  {item.title}
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* SECTION 6: THE NEW BUSINESS OPPORTUNITY */}
      <section className="rounded-3xl bg-gradient-to-br from-[#07132b] via-[#040a18] to-[#030712] border border-[#FFD700]/30 p-6 sm:p-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 space-y-4">
            <div className="text-xs font-semibold text-[#FFD700]">Section 06</div>
            <h2 className="text-2xl sm:text-3xl font-heading font-black text-white tracking-tight">
              06. The New Business Opportunity
            </h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              The autonomous service economy opens opportunities for entrepreneurs to build, own, operate and monetize specialized AI-powered services supporting usage-based payments, subscriptions and recurring business models.
            </p>
            <p className="text-sm text-cyan-200 font-medium leading-relaxed">
              The opportunity is not simply to use AI. It is to develop valuable AI-powered services that other people, businesses and machines can purchase.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <button
                type="button"
                onClick={() => onJumpToWorkspace('marketplace')}
                className="px-4 py-2.5 rounded-xl bg-[#FFD700] text-black font-heading font-bold text-xs whitespace-nowrap cursor-pointer hover:brightness-110 transition"
              >
                Explore Service Offerings
              </button>
              <button
                type="button"
                onClick={() => onJumpToWorkspace('royalties')}
                className="px-4 py-2.5 rounded-xl bg-zinc-900 border border-slate-700 hover:border-[#00D4FF] text-slate-200 text-xs font-semibold whitespace-nowrap cursor-pointer transition"
              >
                Review Revenue &amp; Royalties
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3">
            {BUSINESS_OPPORTUNITIES.map((opp, idx) => (
              <div
                key={opp}
                className="rounded-xl bg-[#030917]/90 border border-slate-800 px-4 py-3.5 flex items-center gap-3"
              >
                <span className="text-xs font-mono font-bold text-[#FFD700] tabular-nums shrink-0">
                  0{idx + 1}
                </span>
                <span className="text-sm text-slate-200 font-medium">{opp}</span>
              </div>
            ))}
            <div className="rounded-xl bg-[#071835]/70 border border-[#00D4FF]/35 px-4 py-3.5 flex items-center gap-3">
              <Zap className="w-4 h-4 text-[#00D4FF] shrink-0" />
              <span className="text-sm text-cyan-200 font-medium">
                Usage-based, subscription &amp; recurring contracts
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 7: TECHNOLOGIES POWERING THE ECONOMY */}
      <section className="space-y-6">
        <div className="space-y-2 max-w-3xl">
          <div className="text-xs font-semibold text-[#00D4FF]">Section 07</div>
          <h2 className="text-2xl sm:text-3xl font-heading font-black text-white tracking-tight">
            07. Technologies Powering the Economy
          </h2>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            Together, these eight technical foundations provide machine identity, interoperable communication, orchestration, and verifiable transaction settlement.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {CORE_TECHNOLOGIES.map((tech) => {
            const Icon = tech.icon;
            return (
              <div
                key={tech.title}
                className="rounded-2xl bg-[#050c1f]/90 border border-slate-800 hover:border-[#00D4FF]/50 p-5 space-y-2.5 transition"
              >
                <div className="w-9 h-9 rounded-xl bg-[#030712] border border-slate-700 flex items-center justify-center">
                  <Icon className="w-4 h-4 text-[#FFD700]" />
                </div>
                <h3 className="text-sm font-heading font-bold text-white leading-snug">
                  {tech.title}
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed">{tech.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* SECTION 8: CHALLENGES AND RESPONSIBLE DEVELOPMENT */}
      <section className="rounded-3xl bg-[#050914] border border-slate-800 p-6 sm:p-10 space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2 max-w-3xl">
            <div className="text-xs font-semibold text-amber-300">Section 08</div>
            <h2 className="text-2xl sm:text-3xl font-heading font-black text-white tracking-tight">
              08. Challenges and Responsible Development
            </h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Autonomous agent networks remain an evolving technical frontier. Real-world deployment requires strict security engineering, legal compliance, clear accountability, and human oversight at every critical boundary.
            </p>
          </div>

          <button
            type="button"
            onClick={() => onJumpToWorkspace('security')}
            className="px-4 py-2.5 rounded-xl bg-zinc-900 border border-rose-500/40 hover:border-rose-400 text-rose-200 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-2 transition"
          >
            <ShieldAlert className="w-4 h-4 text-rose-400" />
            <span>Inspect Safeguards &amp; Kill Switch</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {SAFEGUARD_PILLARS.map((item) => (
            <div
              key={item.title}
              className="rounded-2xl bg-[#03060f] border border-slate-800/90 p-4 space-y-1.5"
            >
              <div className="flex items-center gap-2 text-sm font-heading font-bold text-white">
                <ShieldCheck className="w-4 h-4 text-[#00D4FF] shrink-0" />
                <span>{item.title}</span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 9: THE BILLIONAIRE AI ACADEMY VISION */}
      <section className="rounded-3xl bg-gradient-to-br from-[#061430] via-[#040a1a] to-[#030712] border border-[#00D4FF]/35 p-6 sm:p-10 space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-6 space-y-4">
            <div className="text-xs font-semibold text-[#00D4FF]">Section 09</div>
            <h2 className="text-2xl sm:text-3xl font-heading font-black text-white tracking-tight">
              09. The Billionaire AI Academy Vision
            </h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              At Billionaire AI Academy, our vision is to empower the next generation of AI entrepreneurs, innovators, developers and digital economy leaders. We help learners move beyond simply using AI tools to building intelligent systems, connecting autonomous agents, creating digital service businesses, and participating meaningfully in the emerging global AI economy.
            </p>
            <p className="text-sm text-slate-300 leading-relaxed">
              Our goal is to prepare people to become capable builders and responsible operators in the next generation of digital commerce.
            </p>
          </div>

          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
            {ACADEMY_CURRICULUM_PILLARS.map((pillar, idx) => (
              <div
                key={pillar}
                className="rounded-xl bg-[#030816]/90 border border-slate-800 px-4 py-3 flex items-center gap-3"
              >
                <span className="text-xs font-mono text-[#00D4FF] font-bold tabular-nums">
                  0{idx + 1}
                </span>
                <span className="text-sm font-medium text-white">{pillar}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FINAL CINEMATIC CLOSING SECTION (Uses exact uploaded futuristic smart city image) */}
      <section className="relative rounded-3xl overflow-hidden border border-[#FFD700]/45 bg-[#02050e] shadow-2xl">
        <div className="relative w-full min-h-[520px] sm:min-h-[580px] flex items-end">
          {!closingBannerError ? (
            <img
              src="/assets/aistudio/the_future_is_autonomous_69fb2bcc.jpg"
              alt="Autonomous humanoid robots, AI drones and intelligent machines collaborating in a futuristic global smart city"
              referrerPolicy="no-referrer"
              onError={() => setClosingBannerError(true)}
              className="absolute inset-0 w-full h-full object-cover object-center"
            />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-br from-[#081b44] via-[#040a1a] to-black" />
          )}

          {/* Measured Dark Midnight Scrim for High-Contrast Readability */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#02050d] via-[#030918]/80 to-[#030918]/30" />

          <div className="relative z-10 w-full px-6 sm:px-12 py-10 sm:py-14 text-center max-w-4xl mx-auto space-y-6">
            <div className="space-y-2">
              <h2 className="text-3xl sm:text-5xl font-heading font-black text-white tracking-tight leading-tight">
                THE FUTURE IS AUTONOMOUS.
              </h2>
              <h3 className="text-2xl sm:text-4xl font-heading font-black bg-gradient-to-r from-[#FFF275] via-[#FFD700] to-[#00D4FF] bg-clip-text text-transparent tracking-tight leading-tight">
                THE ECONOMY IS MACHINE-POWERED.
              </h3>
            </div>

            <p className="text-sm sm:text-lg font-heading font-bold text-slate-100 tracking-wide">
              WILL YOU BUILD IT OR JUST WATCH IT HAPPEN?
            </p>

            {/* Official Academy Identity Lockup */}
            <div className="pt-2 flex flex-col items-center gap-3">
              <img
                src="/assets/aistudio/baa_logo_a3de46ae.png"
                alt="Billionaire AI Academy Official Emblem"
                referrerPolicy="no-referrer"
                className="w-16 h-16 object-contain drop-shadow-[0_0_20px_rgba(255,215,0,0.45)]"
              />
              <div className="space-y-1">
                <div className="text-sm sm:text-base font-heading font-black text-[#FFD700] tracking-wider">
                  BILLIONAIRE AI ACADEMY
                </div>
                <div className="text-xs sm:text-sm font-semibold text-white tracking-widest">
                  EMPOWER. ELEVATE. EXCEL.
                </div>
                <div className="text-xs font-mono text-[#00D4FF] tracking-[0.2em]">
                  BUILD • DEPLOY • MONETIZE • GROW
                </div>
              </div>
            </div>

            <div className="pt-2 flex flex-wrap items-center justify-center gap-4">
              <button
                type="button"
                onClick={() => {
                  if (onNavigate) {
                    onNavigate('academy');
                  } else {
                    onJumpToWorkspace('overview');
                  }
                }}
                className="px-8 py-4 rounded-xl bg-gradient-to-r from-[#FFD700] via-[#F3C200] to-[#E5A800] text-black font-heading font-black text-sm tracking-wider hover:brightness-110 transition shadow-xl shadow-[#FFD700]/30 cursor-pointer flex items-center gap-2 whitespace-nowrap"
              >
                <span>BEGIN YOUR AI JOURNEY</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default M2MEconomyEducationShowcase;
