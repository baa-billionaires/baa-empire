import type {
  AcademicCourse,
  AcademicSchool,
  AcademicSchoolId,
  CertificationTier,
  CourseLevel,
  InnovationChallenge
} from '../types/futureTechAcademy';

export const ACADEMIC_SCHOOLS: AcademicSchool[] = [
  {
    id: 'school-ai-gen',
    code: 'SAAI',
    name: 'Artificial Intelligence & Generative Systems',
    shortName: 'AI & Generative Systems',
    tagline: 'Foundation models, multimodal engineering, retrieval systems & applied African NLP',
    description:
      'Trains engineers and applied scientists to design, evaluate, fine-tune, and deploy production generative AI systems, multimodal pipelines, and grounded retrieval architectures.',
    deanName: 'Dr. Chukwuma Sterling',
    aiTutorName: 'BAA Aria-Gen AI Tutor',
    focusAreas: [
      'Applied Transformer & LLM Engineering',
      'Multimodal Audio, Vision & Video Systems',
      'Retrieval-Augmented Generation & Evaluation',
      'African Language NLP & Speech Tokenization',
      'Enterprise AI Safety & Deployment Ops'
    ],
    accentColor: '#38BDF8'
  },
  {
    id: 'school-agents-cog',
    code: 'SACI',
    name: 'Autonomous Agents & Cognitive Intelligence',
    shortName: 'Autonomous Agents',
    tagline: 'Goal-directed agents, tool orchestration, memory graphs & human-in-the-loop oversight',
    description:
      'Specializes in multi-agent coordination, reasoning loops, planning protocols, memory persistence, and verifiable safety controls for autonomous enterprise workflows.',
    deanName: 'Prof. Zainab Bello',
    aiTutorName: 'BAA Kestrel-Agent Tutor',
    focusAreas: [
      'Multi-Agent Planning & Tool Use',
      'Episodic & Semantic Agent Memory',
      'Policy-Constrained Decision Systems',
      'Human-in-the-Loop Escalation Design',
      'Autonomous Evaluation & Red-Teaming'
    ],
    accentColor: '#FFD700'
  },
  {
    id: 'school-blockchain-web3',
    code: 'SBWE',
    name: 'Blockchain, Web3 & Decentralized Economies',
    shortName: 'Blockchain & Web3',
    tagline: 'Smart contract engineering, cryptographic verification, settlement rails & DeFi security',
    description:
      'Equips protocol developers and financial architects to build audited smart contracts, Layer-2 verification systems, decentralized asset registries, and transparent settlement infrastructure.',
    deanName: 'Prof. Adaeze Obi',
    aiTutorName: 'BAA Ledger-ZK Tutor',
    focusAreas: [
      'Solidity & Smart Contract Auditing',
      'Zero-Knowledge Verification & Layer-2 Rails',
      'Decentralized Identity & Credential Proofs',
      'Tokenomics & On-Chain Treasury Controls',
      'Cross-Border Settlement Architecture'
    ],
    accentColor: '#10B981'
  },
  {
    id: 'school-uadc-eng',
    code: 'SUAD',
    name: 'Universal Autonomous Data Center Engineering',
    shortName: 'UADC Engineering',
    tagline: 'Authorized distributed compute meshes, Edge AI scheduling, isolation & DePIN infrastructure',
    description:
      'Dedicated engineering faculty for distributed computing inside sandboxed environments, test networks, and explicitly authorized partner hardware nodes.',
    deanName: 'Engr. Tariq Al-Mansoor',
    aiTutorName: 'BAA Node-Mesh Tutor',
    focusAreas: [
      'Authorized Device Mesh & Consent Protocols',
      'CPU/GPU Telemetry & Workload Scheduling',
      'Federated Learning & Edge AI Inference',
      'Container Isolation & Fault Recovery',
      'DePIN & Compute Marketplace Engineering'
    ],
    accentColor: '#38BDF8'
  },
  {
    id: 'school-iot-robotics',
    code: 'SIOT',
    name: 'IoT, Robotics & Intelligent Infrastructure',
    shortName: 'IoT & Robotics',
    tagline: 'Embedded telemetry, precision agriculture sensors, autonomous robotics & smart grids',
    description:
      'Focuses on physical-digital integration: microcontroller fleets, computer-vision field robotics, renewable microgrid controllers, and low-bandwidth industrial telemetry.',
    deanName: 'Engr. Kofi Mensah',
    aiTutorName: 'BAA Mecha-Edge Tutor',
    focusAreas: [
      'Embedded Linux & Edge Microcontroller AI',
      'Autonomous Field Robotics & Vision',
      'Solar & Hydro Microgrid Optimization',
      'LoRaWAN & Industrial Sensor Telemetry',
      'Predictive Maintenance & Digital Twins'
    ],
    accentColor: '#F59E0B'
  },
  {
    id: 'school-regenerative-frontier',
    code: 'SRFI',
    name: 'Regenerative, Symbiotic & Frontier Intelligence',
    shortName: 'Regenerative & Frontier',
    tagline: 'Climate intelligence, precision bio-informatics, circular systems & long-horizon AI governance',
    description:
      'Explores frontier computing for ecological restoration, food security modeling, clean-energy analytics, and human-centered symbiotic intelligence.',
    deanName: 'Dr. Amina Diallo',
    aiTutorName: 'BAA Gaia-Symbiosis Tutor',
    focusAreas: [
      'Climate & Watershed Digital Twins',
      'Precision Agro-Ecological AI Systems',
      'Circular Economy Supply Traceability',
      'AI for Public Health & Bio-Data Ethics',
      'Symbiotic Human-AI Policy Architecture'
    ],
    accentColor: '#34D399'
  }
];

interface CourseSeedSpec {
  id: string;
  code: string;
  schoolId: AcademicSchoolId;
  specialization: string;
  title: string;
  description: string;
  level: CourseLevel;
  durationWeeks: number;
  learningHours: number;
  instructorName: string;
  certificationId: string;
  certificationTitle: string;
  certificationTier: CertificationTier;
  tuitionUsd: number;
  objectives: [string, string, string];
  outcomes: [string, string, string];
  prerequisites: string[];
  labTitle: string;
  labDeliverables: [string, string];
  capstoneTitle: string;
  capstoneBrief: string;
  careers: [string, string];
}

const COURSE_SEEDS: CourseSeedSpec[] = [
  // =========================================================================
  // SCHOOL 1: Artificial Intelligence & Generative Systems (5 Flagship Certs)
  // =========================================================================
  {
    id: 'ftc-ai-01',
    code: 'SAAI-101',
    schoolId: 'school-ai-gen',
    specialization: 'Applied Generative Systems',
    title: 'Foundations of Applied Generative AI & Prompt Engineering',
    description:
      'Build reliable, structured Generative AI workflows using system prompting, schema-enforced JSON outputs, evaluation rubrics, and cost-aware inference patterns.',
    level: 'beginner',
    durationWeeks: 6,
    learningHours: 48,
    instructorName: 'Dr. Chukwuma Sterling',
    certificationId: 'BAA-CERT-01',
    certificationTitle: 'BAA Foundation Certificate in Applied Generative AI',
    certificationTier: 'Foundation Certificate',
    tuitionUsd: 99,
    objectives: [
      'Design deterministic prompt templates with schema validation',
      'Evaluate hallucination rates using repeatable benchmark test sets',
      'Deploy cost-monitored REST endpoints wrapping server-side models'
    ],
    outcomes: [
      'Production-tested structured extraction API',
      'Automated prompt regression test suite',
      'Operational understanding of token latency and cost budgets'
    ],
    prerequisites: ['Basic programming literacy or spreadsheet logic', 'Command-line fundamentals'],
    labTitle: 'Structured JSON Prompt Verification Sandbox',
    labDeliverables: [
      'Prompt specification with strict JSON output parser',
      '20-case accuracy benchmark log'
    ],
    capstoneTitle: 'Domain Assistant with Grounded Citation Checker',
    capstoneBrief:
      'Construct a single-domain knowledge assistant that refuses ungrounded assertions and passes an automated evaluation suite.',
    careers: ['Applied AI Developer', 'Prompt Systems Specialist']
  },
  {
    id: 'ftc-ai-02',
    code: 'SAAI-202',
    schoolId: 'school-ai-gen',
    specialization: 'Knowledge Retrieval Systems',
    title: 'Enterprise RAG, Vector Databases & Grounded Search Systems',
    description:
      'Engineer high-precision Retrieval-Augmented Generation architectures combining chunking strategies, hybrid lexical-semantic search, and attribution auditing.',
    level: 'intermediate',
    durationWeeks: 8,
    learningHours: 72,
    instructorName: 'Dr. Tunde Olawale',
    certificationId: 'BAA-CERT-02',
    certificationTitle: 'BAA Professional Certificate in Retrieval & Knowledge Engineering',
    certificationTier: 'Professional Certificate',
    tuitionUsd: 149,
    objectives: [
      'Compare semantic chunking and hybrid BM25 + embedding retrieval',
      'Implement inline citation tracing and source freshness policies',
      'Measure retrieval recall@k and faithfulness under real queries'
    ],
    outcomes: [
      'Document ingestion and indexing microservice',
      'Citation-verified enterprise QA service',
      'Quantitative retrieval benchmark report'
    ],
    prerequisites: ['SAAI-101 or equivalent Python/TypeScript experience', 'HTTP & REST API basics'],
    labTitle: 'Hybrid Vector + Keyword Indexing Lab',
    labDeliverables: [
      'Chunking & metadata tagging pipeline',
      'Precision/Recall comparison matrix across 3 chunk sizes'
    ],
    capstoneTitle: 'Institutional Policy & Legal Research Engine',
    capstoneBrief:
      'Deploy an indexed document engine returning section-cited answers with zero fabricated references.',
    careers: ['RAG Systems Engineer', 'Search & Knowledge Architect']
  },
  {
    id: 'ftc-ai-03',
    code: 'SAAI-303',
    schoolId: 'school-ai-gen',
    specialization: 'Multimodal Systems',
    title: 'Multimodal Vision, Speech & Video Intelligence Engineering',
    description:
      'Develop unified applications processing images, acoustic speech streams, OCR documents, and educational video frames with strict latency SLAs.',
    level: 'intermediate',
    durationWeeks: 10,
    learningHours: 90,
    instructorName: 'Engr. Amara Nwosu',
    certificationId: 'BAA-CERT-03',
    certificationTitle: 'BAA Advanced Professional Diploma in Multimodal AI Systems',
    certificationTier: 'Advanced Professional Diploma',
    tuitionUsd: 249,
    objectives: [
      'Process visual inspection images and document scans reliably',
      'Design bilingual audio transcription and TTS educational pipelines',
      'Synchronize structured storyboard visuals with narration scripts'
    ],
    outcomes: [
      'End-to-end multimodal ingestion workflow',
      'Low-latency speech-to-feedback learning service',
      'Automated media validation & mime-type sanitizer'
    ],
    prerequisites: ['SAAI-101', 'Intermediate TypeScript or Python'],
    labTitle: 'Multimodal Document & Audio Inspection Lab',
    labDeliverables: [
      'OCR + structured field validator pipeline',
      'Audio quality & transcript alignment test report'
    ],
    capstoneTitle: 'Interactive Bilingual Lecture & Visual Analyzer',
    capstoneBrief:
      'Build a multimodal tutoring workbench that analyzes uploaded diagrams and produces step-by-step study notes.',
    careers: ['Multimodal AI Engineer', 'EdTech Media Architect']
  },
  {
    id: 'ftc-ai-04',
    code: 'SAAI-404',
    schoolId: 'school-ai-gen',
    specialization: 'Fine-Tuning & Inference Optimization',
    title: 'Domain Adaptation, LoRA Fine-Tuning & Quantized Serving',
    description:
      'Master dataset curation, LoRA parameter-efficient fine-tuning, INT4/FP8 quantization, and throughput benchmarking for sovereign AI deployments.',
    level: 'advanced',
    durationWeeks: 12,
    learningHours: 120,
    instructorName: 'Dr. Chukwuma Sterling',
    certificationId: 'BAA-CERT-04',
    certificationTitle: 'BAA Specialist Architect Certification in Model Optimization',
    certificationTier: 'Specialist Architect Certification',
    tuitionUsd: 349,
    objectives: [
      'Curate deduplicated, license-compliant instruction tuning datasets',
      'Execute LoRA adaptation runs and detect catastrophic forgetting',
      'Benchmark quantized serving latency vs perplexity trade-offs'
    ],
    outcomes: [
      'Reproducible dataset filtering pipeline',
      'Evaluated fine-tuned model checkpoint',
      'Serving latency & VRAM sizing blueprint'
    ],
    prerequisites: ['Linear algebra & ML foundations', 'SAAI-202 or production ML experience'],
    labTitle: 'Quantization & LoRA Evaluation Benchmark Lab',
    labDeliverables: [
      'Training loss & held-out validation curve analysis',
      'Throughput (tokens/sec) comparison across precision modes'
    ],
    capstoneTitle: 'Low-Resource Domain Specialist Adapter',
    capstoneBrief:
      'Curate a clean agricultural/healthcare Q&A corpus and validate a fine-tuned adapter against a zero-shot baseline.',
    careers: ['ML Infrastructure Architect', 'Model Optimization Lead']
  },
  {
    id: 'ftc-ai-05',
    code: 'SAAI-505',
    schoolId: 'school-ai-gen',
    specialization: 'African Language AI',
    title: 'Low-Resource African NLP, Tokenization & Speech Research',
    description:
      'Conduct original engineering research on tonal speech recognition, subword tokenizers, and cross-lingual evaluation for Yoruba, Hausa, Igbo, Swahili, and Wolof.',
    level: 'advanced',
    durationWeeks: 14,
    learningHours: 140,
    instructorName: 'Dr. Amina Diallo',
    certificationId: 'BAA-CERT-05',
    certificationTitle: 'BAA Research and Innovation Fellowship in African Language AI',
    certificationTier: 'Research and Innovation Fellowship',
    tuitionUsd: 399,
    objectives: [
      'Measure tokenizer fertility penalties on African orthographies',
      'Design diacritic-preserving text normalization pipelines',
      'Publish reproducible human-evaluated translation benchmarks'
    ],
    outcomes: [
      'Open-methodology language benchmark suite',
      'Peer-reviewed BAA research paper draft',
      'Multilingual evaluation dataset card'
    ],
    prerequisites: ['SAAI-404 or graduate-level NLP background'],
    labTitle: 'Diacritic-Aware Subword Tokenizer Lab',
    labDeliverables: [
      'Token fertility comparison report across 4 African languages',
      'Error taxonomy for tonal speech transcripts'
    ],
    capstoneTitle: 'Publishable African NLP Evaluation Monograph',
    capstoneBrief:
      'Produce a reproducible benchmark paper and open test harness evaluated by the School Research Committee.',
    careers: ['AI Research Fellow', 'Multilingual NLP Lead']
  },

  // =========================================================================
  // SCHOOL 2: Autonomous Agents & Cognitive Intelligence (5 Flagship Certs)
  // =========================================================================
  {
    id: 'ftc-ag-01',
    code: 'SACI-101',
    schoolId: 'school-agents-cog',
    specialization: 'Agent Fundamentals',
    title: 'Foundations of Tool-Using AI Agents & State Machines',
    description:
      'Understand deterministic state machines, typed tool schemas, bounded retry loops, and human approval checkpoints for reliable single-agent workflows.',
    level: 'beginner',
    durationWeeks: 6,
    learningHours: 48,
    instructorName: 'Prof. Zainab Bello',
    certificationId: 'BAA-CERT-06',
    certificationTitle: 'BAA Foundation Certificate in Autonomous Agent Design',
    certificationTier: 'Foundation Certificate',
    tuitionUsd: 99,
    objectives: [
      'Distinguish brittle prompt chains from explicit finite-state agents',
      'Implement strict JSON Schema tool parameter validation',
      'Enforce step budgets and safe termination conditions'
    ],
    outcomes: [
      'Tool-calling research agent with step limit guards',
      'Typed tool registry with validation tests',
      'Execution trace logger for debugging agent failures'
    ],
    prerequisites: ['Introductory JavaScript/TypeScript or Python'],
    labTitle: 'Bounded ReAct Loop & Schema Guard Lab',
    labDeliverables: [
      'Finite-state agent controller diagram & implementation',
      'Malformed tool-call recovery test suite'
    ],
    capstoneTitle: 'Verified Support Triage Agent with Escalation Gate',
    capstoneBrief:
      'Build an agent that classifies tickets, invokes read-only lookup tools, and routes write actions for human sign-off.',
    careers: ['Junior Agent Engineer', 'Automation Workflow Builder']
  },
  {
    id: 'ftc-ag-02',
    code: 'SACI-202',
    schoolId: 'school-agents-cog',
    specialization: 'Memory & Planning',
    title: 'Cognitive Memory Graphs, Planning & Context Engineering',
    description:
      'Architect episodic, semantic, and working-memory stores with hierarchical task decomposition and conflict-free state updates.',
    level: 'intermediate',
    durationWeeks: 8,
    learningHours: 76,
    instructorName: 'Dr. Sani Abdullahi',
    certificationId: 'BAA-CERT-07',
    certificationTitle: 'BAA Professional Certificate in Cognitive Memory & Planning',
    certificationTier: 'Professional Certificate',
    tuitionUsd: 159,
    objectives: [
      'Model episodic vs semantic vs procedural agent memory tiers',
      'Prevent stale-context poisoning via time-decay and provenance tags',
      'Design DAG task planners that replan cleanly upon sub-task failure'
    ],
    outcomes: [
      'Persistent knowledge-graph memory service',
      'DAG planner with checkpoint resume capability',
      'Memory conflict resolution harness'
    ],
    prerequisites: ['SACI-101', 'Relational or graph database basics'],
    labTitle: 'Multi-Session Memory Consistency Lab',
    labDeliverables: [
      'Memory retrieval precision test over 50 simulated sessions',
      'Provenance-tagged fact update log'
    ],
    capstoneTitle: 'Long-Horizon Study & Project Coach Agent',
    capstoneBrief:
      'Implement a stateful academic planning agent tracking prerequisites, quiz history, and schedule constraints.',
    careers: ['Cognitive Systems Engineer', 'Agent Platform Developer']
  },
  {
    id: 'ftc-ag-03',
    code: 'SACI-303',
    schoolId: 'school-agents-cog',
    specialization: 'Multi-Agent Systems',
    title: 'Multi-Agent Orchestration, Consensus & Swarm Verification',
    description:
      'Coordinate specialized planner, executor, critic, and verifier agents using typed message protocols, idempotent queues, and deadlock avoidance.',
    level: 'intermediate',
    durationWeeks: 10,
    learningHours: 96,
    instructorName: 'Prof. Zainab Bello',
    certificationId: 'BAA-CERT-08',
    certificationTitle: 'BAA Advanced Professional Diploma in Multi-Agent Orchestration',
    certificationTier: 'Advanced Professional Diploma',
    tuitionUsd: 249,
    objectives: [
      'Implement supervisor-worker and critic-refiner agent topologies',
      'Design idempotent message buses preventing duplicate side effects',
      'Monitor per-agent latency, token spend, and disagreement metrics'
    ],
    outcomes: [
      'Typed multi-agent orchestrator runtime',
      'Automated critic verification gate',
      'Distributed trace visualization report'
    ],
    prerequisites: ['SACI-202', 'Asynchronous queues or REST APIs'],
    labTitle: 'Planner–Executor–Verifier Handshake Lab',
    labDeliverables: [
      'Deadlock & infinite-loop prevention test suite',
      'Multi-agent trace cost breakdown'
    ],
    capstoneTitle: 'Autonomous Software Code-Review & QA Triad',
    capstoneBrief:
      'Coordinate three independent agents to propose patches, execute tests, and produce a human-ready sign-off dossier.',
    careers: ['Multi-Agent Systems Engineer', 'AI Operations Lead']
  },
  {
    id: 'ftc-ag-04',
    code: 'SACI-404',
    schoolId: 'school-agents-cog',
    specialization: 'Agent Safety & Governance',
    title: 'Policy-Constrained Agents, Sandboxing & Adversarial Defense',
    description:
      'Harden autonomous agents against prompt injection, indirect data exfiltration, privilege escalation, and unauthorized tool execution.',
    level: 'advanced',
    durationWeeks: 12,
    learningHours: 112,
    instructorName: 'Engr. Chidi Okafor',
    certificationId: 'BAA-CERT-09',
    certificationTitle: 'BAA Specialist Architect Certification in Agent Security & Oversight',
    certificationTier: 'Specialist Architect Certification',
    tuitionUsd: 349,
    objectives: [
      'Enforce capability-based least-privilege tokens per agent invocation',
      'Isolate untrusted retrieval payloads from privileged tool execution',
      'Run automated red-team adversarial suites prior to release'
    ],
    outcomes: [
      'Zero-trust agent capability proxy',
      'Adversarial prompt-injection regression harness',
      'Cryptographic audit log for human governance review'
    ],
    prerequisites: ['SACI-303', 'Application security fundamentals'],
    labTitle: 'Indirect Prompt Injection Containment Lab',
    labDeliverables: [
      '25-vector red-team attack & mitigation matrix',
      'Policy enforcement middleware test coverage'
    ],
    capstoneTitle: 'Audited Enterprise Agent Constitution & Firewall',
    capstoneBrief:
      'Build a policy enforcement layer blocking unapproved financial or external network actions with full audit trails.',
    careers: ['AI Security Architect', 'Autonomous Governance Engineer']
  },
  {
    id: 'ftc-ag-05',
    code: 'SACI-505',
    schoolId: 'school-agents-cog',
    specialization: 'Cognitive Architectures',
    title: 'Neuro-Symbolic Reasoning & Verifiable Cognitive Systems',
    description:
      'Investigate formal logic verifiers paired with neural planners, formal specification synthesis, and provable constraint satisfaction in cognitive agents.',
    level: 'advanced',
    durationWeeks: 14,
    learningHours: 144,
    instructorName: 'Prof. Zainab Bello',
    certificationId: 'BAA-CERT-10',
    certificationTitle: 'BAA Research and Innovation Fellowship in Cognitive Systems',
    certificationTier: 'Research and Innovation Fellowship',
    tuitionUsd: 399,
    objectives: [
      'Combine LLM hypothesis generation with formal constraint solvers',
      'Evaluate neuro-symbolic verification accuracy on multi-step logic tasks',
      'Author formal safety invariants for autonomous scheduling agents'
    ],
    outcomes: [
      'Neuro-symbolic constraint verifier prototype',
      'Formal experimental benchmark paper',
      'Open-source solver integration toolkit'
    ],
    prerequisites: ['SACI-404', 'Discrete mathematics & formal logic'],
    labTitle: 'Neural Planner + SAT/SMT Constraint Solver Lab',
    labDeliverables: [
      'Counterexample-guided refinement benchmark',
      'Failure mode ablation study'
    ],
    capstoneTitle: 'Formal Verification Monograph for Autonomous Planners',
    capstoneBrief:
      'Submit an original research implementation demonstrating provable constraint compliance over unconstrained neural planning.',
    careers: ['Cognitive AI Researcher', 'Principal Autonomy Scientist']
  },

  // =========================================================================
  // SCHOOL 3: Blockchain, Web3 & Decentralized Economies (5 Flagship Certs)
  // =========================================================================
  {
    id: 'ftc-bc-01',
    code: 'SBWE-101',
    schoolId: 'school-blockchain-web3',
    specialization: 'Decentralized Foundations',
    title: 'Applied Cryptography, Ledgers & Web3 Architecture',
    description:
      'Master cryptographic hashing, Merkle trees, digital signatures, key custody hygiene, and Layer-2 transaction lifecycles.',
    level: 'beginner',
    durationWeeks: 6,
    learningHours: 50,
    instructorName: 'Prof. Adaeze Obi',
    certificationId: 'BAA-CERT-11',
    certificationTitle: 'BAA Foundation Certificate in Blockchain & Cryptography',
    certificationTier: 'Foundation Certificate',
    tuitionUsd: 99,
    objectives: [
      'Implement SHA-256 Merkle inclusion proofs and signature checks',
      'Compare consensus finality across L1 and optimistic/ZK L2 rollups',
      'Establish non-custodial key handling and anti-phishing hygiene'
    ],
    outcomes: [
      'Interactive Merkle credential proof verifier',
      'Signed transaction inspection utility',
      'Threat model checklist for wallet workflows'
    ],
    prerequisites: ['Basic programming skills'],
    labTitle: 'Merkle Tree & Ed25519 Signature Verification Lab',
    labDeliverables: [
      'Working proof generator & verifier CLI',
      'Tamper-detection unit test suite'
    ],
    capstoneTitle: 'Tamper-Evident Academic Document Notary',
    capstoneBrief:
      'Create a hashing and signature registry allowing anyone to verify document integrity offline.',
    careers: ['Junior Blockchain Engineer', 'Web3 Security Analyst']
  },
  {
    id: 'ftc-bc-02',
    code: 'SBWE-202',
    schoolId: 'school-blockchain-web3',
    specialization: 'Smart Contracts',
    title: 'Solidity Engineering, EVM Standards & Automated Testing',
    description:
      'Write gas-efficient Solidity smart contracts using Foundry/Hardhat, ERC-20/721/1155 patterns, access control, and invariant fuzzing.',
    level: 'intermediate',
    durationWeeks: 8,
    learningHours: 80,
    instructorName: 'Engr. Emeka Eze',
    certificationId: 'BAA-CERT-12',
    certificationTitle: 'BAA Professional Certificate in Smart Contract Engineering',
    certificationTier: 'Professional Certificate',
    tuitionUsd: 169,
    objectives: [
      'Author modular EVM contracts with checks-effects-interactions',
      'Write comprehensive unit, fork, and invariant fuzz tests',
      'Design role-gated escrow and milestone release contracts'
    ],
    outcomes: [
      'Audited milestone escrow contract suite',
      '95%+ branch test coverage report',
      'Gas profiling optimization log'
    ],
    prerequisites: ['SBWE-101', 'Object-oriented or TypeScript programming'],
    labTitle: 'Escrow & Access-Control Invariant Fuzzing Lab',
    labDeliverables: [
      'Reentrancy exploit test & patch demonstration',
      'Gas cost before/after optimization report'
    ],
    capstoneTitle: 'Verified Milestone Grant Disbursement Contract',
    capstoneBrief:
      'Deploy a testnet escrow contract requiring multi-party milestone sign-off before releasing funds.',
    careers: ['Smart Contract Developer', 'DeFi Protocol Engineer']
  },
  {
    id: 'ftc-bc-03',
    code: 'SBWE-303',
    schoolId: 'school-blockchain-web3',
    specialization: 'Smart Contract Security',
    title: 'Smart Contract Auditing, DeFi Economics & Settlement Systems',
    description:
      'Perform deep security audits covering oracle manipulation, flash-loan vectors, upgradeability hazards, and stable settlement invariants.',
    level: 'intermediate',
    durationWeeks: 10,
    learningHours: 96,
    instructorName: 'Prof. Adaeze Obi',
    certificationId: 'BAA-CERT-13',
    certificationTitle: 'BAA Advanced Professional Diploma in Web3 Security & Auditing',
    certificationTier: 'Advanced Professional Diploma',
    tuitionUsd: 269,
    objectives: [
      'Run static analysis, symbolic checks, and manual line-by-line audits',
      'Model TWAP and Chainlink-style oracle price resilience',
      'Draft executive audit reports with severity classification and fixes'
    ],
    outcomes: [
      'Formal smart contract audit report',
      'Exploit proof-of-concept & remediation test suite',
      'Circuit-breaker governance specification'
    ],
    prerequisites: ['SBWE-202'],
    labTitle: 'Vulnerability Discovery & Remediation Audit Lab',
    labDeliverables: [
      'Annotated security findings across 3 target contracts',
      'Verified regression patch test suite'
    ],
    capstoneTitle: 'Full Institutional Protocol Security Audit',
    capstoneBrief:
      'Audit a multi-contract lending/settlement codebase and defend remediation recommendations before an assessor panel.',
    careers: ['Smart Contract Auditor', 'Protocol Risk Lead']
  },
  {
    id: 'ftc-bc-04',
    code: 'SBWE-404',
    schoolId: 'school-blockchain-web3',
    specialization: 'Zero-Knowledge & L2 Scaling',
    title: 'Zero-Knowledge Proofs, Rollup Architecture & Sovereign Identity',
    description:
      'Build privacy-preserving credential proofs and verifiable off-chain computation pipelines using modern ZK circuits and L2 verification contracts.',
    level: 'advanced',
    durationWeeks: 12,
    learningHours: 124,
    instructorName: 'Prof. Adaeze Obi',
    certificationId: 'BAA-CERT-14',
    certificationTitle: 'BAA Specialist Architect Certification in ZK & L2 Infrastructure',
    certificationTier: 'Specialist Architect Certification',
    tuitionUsd: 359,
    objectives: [
      'Design arithmetic circuits for selective-disclosure credential proofs',
      'Analyze prover time, proof size, and verifier gas costs',
      'Architect sovereign identity registries without leaking learner PII'
    ],
    outcomes: [
      'Working ZK selective-disclosure circuit & verifier',
      'Prover benchmark dossier',
      'Privacy-preserving credential schema'
    ],
    prerequisites: ['SBWE-303', 'Modular arithmetic & cryptography'],
    labTitle: 'Selective-Disclosure Credential Circuit Lab',
    labDeliverables: [
      'Circom/Noir-style constraint circuit & verifier test',
      'Proof generation latency benchmark'
    ],
    capstoneTitle: 'Zero-Knowledge Academic Eligibility Verifier',
    capstoneBrief:
      'Prove a candidate holds a valid credential tier without revealing private personal details publicly.',
    careers: ['ZK Protocol Architect', 'Cryptography Infrastructure Lead']
  },
  {
    id: 'ftc-bc-05',
    code: 'SBWE-505',
    schoolId: 'school-blockchain-web3',
    specialization: 'Decentralized Economies',
    title: 'Mechanism Design, Cross-Border Rails & Sovereign Digital Finance',
    description:
      'Research incentive-compatible settlement protocols, compliant digital treasury mechanisms, and resilient continental payment corridors.',
    level: 'advanced',
    durationWeeks: 14,
    learningHours: 140,
    instructorName: 'Dr. Ibrahim Musa',
    certificationId: 'BAA-CERT-15',
    certificationTitle: 'BAA Research and Innovation Fellowship in Decentralized Economies',
    certificationTier: 'Research and Innovation Fellowship',
    tuitionUsd: 399,
    objectives: [
      'Simulate agent-based stress tests on liquidity and reserve pegs',
      'Evaluate regulatory compliance boundaries across African payment zones',
      'Publish mathematically grounded mechanism design specifications'
    ],
    outcomes: [
      'Agent-based economic stress simulation',
      'Peer-reviewed mechanism specification paper',
      'Cross-border compliance architecture matrix'
    ],
    prerequisites: ['SBWE-303 or quantitative finance background'],
    labTitle: 'Reserve Stress & Liquidity Shock Simulation Lab',
    labDeliverables: [
      'Monte Carlo liquidity drawdown report',
      'Parameter sensitivity visualization'
    ],
    capstoneTitle: 'Pan-African Settlement Mechanism Monograph',
    capstoneBrief:
      'Defend an economic simulation and regulatory boundary model before the BAA Fellowship Board.',
    careers: ['Protocol Economist', 'Decentralized Finance Fellow']
  },

  // =========================================================================
  // SCHOOL 4: Universal Autonomous Data Center Engineering (5 Flagship Certs)
  // =========================================================================
  {
    id: 'ftc-uadc-01',
    code: 'SUAD-101',
    schoolId: 'school-uadc-eng',
    specialization: 'Distributed Compute Foundations',
    title: 'UADC Architecture, Consented Device Mesh & Linux Telemetry',
    description:
      'Learn distributed systems foundations, explicit opt-in node registration protocols, CPU/GPU/memory telemetry collection, and sandboxed execution boundaries.',
    level: 'beginner',
    durationWeeks: 6,
    learningHours: 54,
    instructorName: 'Engr. Tariq Al-Mansoor',
    certificationId: 'BAA-CERT-16',
    certificationTitle: 'BAA Foundation Certificate in UADC Distributed Systems',
    certificationTier: 'Foundation Certificate',
    tuitionUsd: 99,
    objectives: [
      'Implement explicit informed-consent enrollment for authorized lab devices',
      'Collect hardware telemetry (CPU, GPU VRAM, thermal headroom, disk IOPS)',
      'Verify strict read/write boundaries inside sandboxed test environments'
    ],
    outcomes: [
      'Consent-gated node registration service',
      'Structured telemetry heartbeat collector',
      'Sandbox policy checklist blocking unauthorized host access'
    ],
    prerequisites: ['Basic Linux command line & networking concepts'],
    labTitle: 'Authorized Sandbox Node Registration & Heartbeat Lab',
    labDeliverables: [
      'Consent manifest schema enforcing zero unconsented execution',
      'Live telemetry collector script for test emulator'
    ],
    capstoneTitle: 'Local Lab Cluster Telemetry Inspector',
    capstoneBrief:
      'Register three sandboxed emulator nodes with explicit consent tokens and display real-time health metrics.',
    careers: ['Junior Infrastructure Engineer', 'Distributed Systems Operator']
  },
  {
    id: 'ftc-uadc-02',
    code: 'SUAD-202',
    schoolId: 'school-uadc-eng',
    specialization: 'Edge AI & Workload Scheduling',
    title: 'Edge AI Inference, Workload Scheduling & Distributed Storage',
    description:
      'Design capability-aware schedulers that route AI inference and storage shards across heterogeneous authorized workstations, SBCs, and GPU racks.',
    level: 'intermediate',
    durationWeeks: 8,
    learningHours: 84,
    instructorName: 'Engr. Tariq Al-Mansoor',
    certificationId: 'BAA-CERT-17',
    certificationTitle: 'BAA Professional Certificate in UADC Scheduling & Storage',
    certificationTier: 'Professional Certificate',
    tuitionUsd: 169,
    objectives: [
      'Build resource-discovery matching between job manifests and node GPUs',
      'Implement erasure-coded or replicated distributed storage shards',
      'Run quantized Edge AI models within thermal and memory budgets'
    ],
    outcomes: [
      'Capability-aware compute job scheduler',
      'Content-addressed distributed shard validator',
      'Edge AI latency vs power benchmark report'
    ],
    prerequisites: ['SUAD-101', 'Docker/container fundamentals'],
    labTitle: 'Capability-Aware Workload Scheduler & Shard Lab',
    labDeliverables: [
      'Scheduler unit tests proving GPU/VRAM constraint enforcement',
      'Erasure shard reconstruction verification log'
    ],
    capstoneTitle: 'Heterogeneous Edge AI Inference Router',
    capstoneBrief:
      'Route simulated inference payloads across sandboxed CPU and GPU emulator nodes while meeting latency targets.',
    careers: ['Edge Compute Engineer', 'Distributed Storage Developer']
  },
  {
    id: 'ftc-uadc-03',
    code: 'SUAD-303',
    schoolId: 'school-uadc-eng',
    specialization: 'Federated Learning & Isolation',
    title: 'Federated Learning, Container Isolation & Fault Recovery',
    description:
      'Train privacy-preserving federated learning rounds across consented institutional nodes with gVisor/rootless container isolation and checkpoint fault recovery.',
    level: 'intermediate',
    durationWeeks: 10,
    learningHours: 100,
    instructorName: 'Dr. Bello Danjuma',
    certificationId: 'BAA-CERT-18',
    certificationTitle: 'BAA Advanced Professional Diploma in Federated UADC Engineering',
    certificationTier: 'Advanced Professional Diploma',
    tuitionUsd: 259,
    objectives: [
      'Orchestrate FedAvg gradient aggregation without raw data leaving nodes',
      'Isolate untrusted compute payloads via strict network & filesystem namespaces',
      'Execute automated node health checks and deterministic job failover'
    ],
    outcomes: [
      'Multi-round federated training coordinator',
      'Rootless sandbox container profile',
      'Automated fault-injection & recovery test log'
    ],
    prerequisites: ['SUAD-202', 'Python ML basics'],
    labTitle: 'Fault-Tolerant Federated Aggregation & Isolation Lab',
    labDeliverables: [
      'Simulated node drop recovery under mid-round checkpointing',
      'Namespace isolation security audit log'
    ],
    capstoneTitle: 'Resilient Multi-Clinic Federated Diagnostic Sandbox',
    capstoneBrief:
      'Run a 5-round federated training loop across synthetic node partitions with automatic failover on node loss.',
    careers: ['Federated Learning Engineer', 'Cloud & Edge Reliability Engineer']
  },
  {
    id: 'ftc-uadc-04',
    code: 'SUAD-404',
    schoolId: 'school-uadc-eng',
    specialization: 'DePIN & Compute Markets',
    title: 'DePIN Infrastructure, Verifiable Compute & Marketplaces',
    description:
      'Architect decentralized physical infrastructure networks with cryptographic proof-of-compute verification, SLA accounting, and transparent compute marketplace clearing.',
    level: 'advanced',
    durationWeeks: 12,
    learningHours: 120,
    instructorName: 'Engr. Tariq Al-Mansoor',
    certificationId: 'BAA-CERT-19',
    certificationTitle: 'BAA Specialist Architect Certification in DePIN & Compute Markets',
    certificationTier: 'Specialist Architect Certification',
    tuitionUsd: 349,
    objectives: [
      'Prevent Sybil and spoofing attacks in distributed compute metering',
      'Design transparent bid/ask clearing for authorized GPU capacity',
      'Implement verifiable workload receipts tied to node telemetry'
    ],
    outcomes: [
      'Signed proof-of-compute receipt verifier',
      'DePIN marketplace matching engine',
      'PUE & green-energy grid telemetry dashboard spec'
    ],
    prerequisites: ['SUAD-303', 'SBWE-101'],
    labTitle: 'Verifiable Compute Metering & Sybil Defense Lab',
    labDeliverables: [
      'Challenge-response hardware attestation simulator',
      'Marketplace SLA penalty & escrow release ruleset'
    ],
    capstoneTitle: 'Authorized Partner Compute Marketplace Engine',
    capstoneBrief:
      'Deliver an end-to-end sandbox compute marketplace linking verified partner racks with metered job receipts.',
    careers: ['DePIN Systems Architect', 'Compute Marketplace Lead']
  },
  {
    id: 'ftc-uadc-05',
    code: 'SUAD-505',
    schoolId: 'school-uadc-eng',
    specialization: 'Autonomous Data Center Research',
    title: 'Thermal-Aware Hydro/Solar Cluster Scheduling & Self-Healing Fabrics',
    description:
      'Advance frontier research in renewable-coupled GPU clusters, liquid-cooling PUE optimization, and autonomous self-healing cluster control planes.',
    level: 'advanced',
    durationWeeks: 14,
    learningHours: 144,
    instructorName: 'Engr. Tariq Al-Mansoor',
    certificationId: 'BAA-CERT-20',
    certificationTitle: 'BAA Research and Innovation Fellowship in Autonomous Data Centers',
    certificationTier: 'Research and Innovation Fellowship',
    tuitionUsd: 399,
    objectives: [
      'Co-schedule AI training loads with solar/hydro availability curves',
      'Model thermal throttling and liquid-loop PUE efficiency bounds',
      'Publish formal self-healing cluster controller evaluations'
    ],
    outcomes: [
      'Carbon- and hydro-aware cluster trace simulator',
      'Peer-reviewed infrastructure fellowship paper',
      'Fault-recovery SLA formal model'
    ],
    prerequisites: ['SUAD-404'],
    labTitle: 'Renewable-Coupled Job Migration Simulator Lab',
    labDeliverables: [
      '24-hour solar/hydro trace workload migration experiment',
      'PUE & thermal headroom comparative study'
    ],
    capstoneTitle: 'Self-Healing Green Compute Cluster Monograph',
    capstoneBrief:
      'Present a validated scheduling algorithm reducing carbon/thermal waste across distributed partner data centers.',
    careers: ['Data Center Research Fellow', 'Principal Sovereign Infrastructure Architect']
  },

  // =========================================================================
  // SCHOOL 5: IoT, Robotics & Intelligent Infrastructure (5 Flagship Certs)
  // =========================================================================
  {
    id: 'ftc-iot-01',
    code: 'SIOT-101',
    schoolId: 'school-iot-robotics',
    specialization: 'Embedded & Telemetry Foundations',
    title: 'Embedded IoT Systems, Sensor Buses & MQTT Telemetry',
    description:
      'Connect real and emulated microcontrollers (ESP32/ARM) over I2C/SPI/UART and secure MQTT/TLS telemetry pipelines.',
    level: 'beginner',
    durationWeeks: 6,
    learningHours: 52,
    instructorName: 'Engr. Kofi Mensah',
    certificationId: 'BAA-CERT-21',
    certificationTitle: 'BAA Foundation Certificate in IoT & Embedded Telemetry',
    certificationTier: 'Foundation Certificate',
    tuitionUsd: 99,
    objectives: [
      'Interface environmental & power sensors using clean driver abstractions',
      'Publish TLS-encrypted, schema-validated MQTT telemetry streams',
      'Design offline ring buffers for intermittent rural connectivity'
    ],
    outcomes: [
      'Simulated/hardware sensor node firmware',
      'Telemetry schema & anomaly alert dashboard',
      'Power-budget calculation sheet'
    ],
    prerequisites: ['Basic C/C++ or MicroPython familiarity'],
    labTitle: 'Intermittent-Link MQTT Ring Buffer Lab',
    labDeliverables: [
      'Firmware state machine handling offline reconnection',
      'JSON/CBOR payload byte-efficiency benchmark'
    ],
    capstoneTitle: 'Solar Cold-Chain Storage Telemetry Node',
    capstoneBrief:
      'Monitor simulated vaccine/produce cold-room temperature and battery voltage with tamper-evident alert logs.',
    careers: ['IoT Firmware Developer', 'Field Telemetry Technician']
  },
  {
    id: 'ftc-iot-02',
    code: 'SIOT-202',
    schoolId: 'school-iot-robotics',
    specialization: 'TinyML & Edge Vision',
    title: 'TinyML, Embedded Vision & Low-Power Edge Intelligence',
    description:
      'Compress acoustic, vibration, and camera models onto constrained edge boards for offline fault detection and agricultural diagnostics.',
    level: 'intermediate',
    durationWeeks: 8,
    learningHours: 80,
    instructorName: 'Engr. Kofi Mensah',
    certificationId: 'BAA-CERT-22',
    certificationTitle: 'BAA Professional Certificate in TinyML & Edge Robotics Vision',
    certificationTier: 'Professional Certificate',
    tuitionUsd: 169,
    objectives: [
      'Quantize and profile neural networks under 512KB–8MB RAM limits',
      'Deploy real-time vibration anomaly classifiers on edge MCUs',
      'Evaluate illumination and occlusion robustness in field camera streams'
    ],
    outcomes: [
      'Quantized edge anomaly detector binary',
      'FPS & milliwatt power benchmark log',
      'Confusion matrix under noisy field inputs'
    ],
    prerequisites: ['SIOT-101', 'Basic ML classification concepts'],
    labTitle: 'INT8 Microcontroller Model Profiling Lab',
    labDeliverables: [
      'Model size & inference latency profiling sheet',
      'False-positive suppression threshold calibration'
    ],
    capstoneTitle: 'Offline Crop-Leaf & Motor-Fault Edge Inspector',
    capstoneBrief:
      'Run offline visual or vibration classification on an edge simulator with sub-120ms inference latency.',
    careers: ['TinyML Engineer', 'Embedded Vision Developer']
  },
  {
    id: 'ftc-iot-03',
    code: 'SIOT-303',
    schoolId: 'school-iot-robotics',
    specialization: 'Autonomous Robotics',
    title: 'ROS 2 Autonomous Navigation, SLAM & Mechatronic Control',
    description:
      'Program autonomous mobile robots using ROS 2 middleware, sensor fusion, SLAM mapping, path planning, and physical safety interlocks.',
    level: 'intermediate',
    durationWeeks: 10,
    learningHours: 104,
    instructorName: 'Dr. Ngozi Eke',
    certificationId: 'BAA-CERT-23',
    certificationTitle: 'BAA Advanced Professional Diploma in Autonomous Robotics Engineering',
    certificationTier: 'Advanced Professional Diploma',
    tuitionUsd: 269,
    objectives: [
      'Construct ROS 2 nodes for LiDAR, IMU, and wheel-odometry fusion',
      'Implement occupancy-grid SLAM and obstacle-avoiding local planners',
      'Enforce hardware watchdog and emergency-stop safety invariants'
    ],
    outcomes: [
      'Simulated warehouse/farm rover navigation stack',
      'EKF sensor fusion validation plots',
      'Emergency-stop failover verification log'
    ],
    prerequisites: ['SIOT-202', 'Linear algebra & Linux CLI'],
    labTitle: 'ROS 2 EKF Localization & Obstacle Avoidance Lab',
    labDeliverables: [
      '2D occupancy map generated inside simulation environment',
      'Collision-free path tracking telemetry'
    ],
    capstoneTitle: 'Autonomous Greenhouse Inspection Rover',
    capstoneBrief:
      'Navigate a simulated multi-aisle greenhouse map, capture plant telemetry waypoints, and dock safely.',
    careers: ['Robotics Software Engineer', 'Autonomous Systems Integrator']
  },
  {
    id: 'ftc-iot-04',
    code: 'SIOT-404',
    schoolId: 'school-iot-robotics',
    specialization: 'Smart Grids & Digital Twins',
    title: 'Intelligent Microgrids, LoRaWAN Fleets & Infrastructure Twins',
    description:
      'Design resilient microgrid controllers, municipal water/power sensor networks, and real-time digital twins for African urban and industrial infrastructure.',
    level: 'advanced',
    durationWeeks: 12,
    learningHours: 120,
    instructorName: 'Engr. Kofi Mensah',
    certificationId: 'BAA-CERT-24',
    certificationTitle: 'BAA Specialist Architect Certification in Smart Infrastructure',
    certificationTier: 'Specialist Architect Certification',
    tuitionUsd: 349,
    objectives: [
      'Model solar-battery-hydro load shedding and frequency stabilization',
      'Manage OTA cryptographic firmware updates across LoRaWAN/LTE fleets',
      'Synchronize live telemetry into predictive-maintenance digital twins'
    ],
    outcomes: [
      'Signed OTA firmware rollout controller',
      'Microgrid dispatch optimization engine',
      'Predictive transformer fault alert system'
    ],
    prerequisites: ['SIOT-303 or industrial control engineering'],
    labTitle: 'Signed OTA Rollout & Microgrid Load Balancing Lab',
    labDeliverables: [
      'Cryptographic firmware rollback resilience test',
      '24-hour battery state-of-charge dispatch curve'
    ],
    capstoneTitle: 'Campus Solar-Hydro Microgrid Digital Twin',
    capstoneBrief:
      'Architect a synchronized digital twin balancing simulated lab compute loads with renewable battery reserves.',
    careers: ['Smart Infrastructure Architect', 'Energy Systems AI Lead']
  },
  {
    id: 'ftc-iot-05',
    code: 'SIOT-505',
    schoolId: 'school-iot-robotics',
    specialization: 'Field Robotics Research',
    title: 'Swarm Robotics, Resilient Cyber-Physical Control & Research',
    description:
      'Investigate multi-robot task allocation under GPS-denied conditions, fault-tolerant swarm coordination, and verifiable cyber-physical safety.',
    level: 'advanced',
    durationWeeks: 14,
    learningHours: 144,
    instructorName: 'Dr. Ngozi Eke',
    certificationId: 'BAA-CERT-25',
    certificationTitle: 'BAA Research and Innovation Fellowship in Cyber-Physical Robotics',
    certificationTier: 'Research and Innovation Fellowship',
    tuitionUsd: 399,
    objectives: [
      'Design decentralized consensus algorithms for field robot teams',
      'Validate control barrier functions ensuring collision-free trajectories',
      'Author publishable cyber-physical resilience benchmarks'
    ],
    outcomes: [
      'Multi-agent robotic simulation testbed',
      'Control barrier safety proof notes',
      'Peer-reviewed fellowship manuscript'
    ],
    prerequisites: ['SIOT-404'],
    labTitle: 'GPS-Denied Swarm Coordination & Safety Barrier Lab',
    labDeliverables: [
      'Minimum-separation invariant trace over 10 agents',
      'Packet-drop tolerance benchmark'
    ],
    capstoneTitle: 'Decentralized Agricultural Drone/Rover Swarm Paper',
    capstoneBrief:
      'Submit and defend a simulation-verified swarm coordination paper for BAA Research Publication review.',
    careers: ['Robotics Research Fellow', 'Principal Cyber-Physical Engineer']
  },

  // =========================================================================
  // SCHOOL 6: Regenerative, Symbiotic & Frontier Intelligence (5 Flagship Certs)
  // =========================================================================
  {
    id: 'ftc-reg-01',
    code: 'SRFI-101',
    schoolId: 'school-regenerative-frontier',
    specialization: 'Regenerative Intelligence Foundations',
    title: 'Climate Intelligence, Geospatial Earth Data & Ecological AI',
    description:
      'Analyze satellite imagery, rainfall series, soil moisture sensors, and watershed data to support climate adaptation and ecological restoration.',
    level: 'beginner',
    durationWeeks: 6,
    learningHours: 48,
    instructorName: 'Dr. Amina Diallo',
    certificationId: 'BAA-CERT-26',
    certificationTitle: 'BAA Foundation Certificate in Regenerative & Climate AI',
    certificationTier: 'Foundation Certificate',
    tuitionUsd: 99,
    objectives: [
      'Process GeoTIFF/NDVI vegetation and surface-water satellite layers',
      'Build drought and flood early-warning time-series baselines',
      'Communicate uncertainty honestly to agricultural and civic stakeholders'
    ],
    outcomes: [
      'Regional vegetation & moisture change explorer',
      'Calibration report for flood-risk baselines',
      'Transparent uncertainty scorecard'
    ],
    prerequisites: ['Data literacy & introductory Python/notebooks'],
    labTitle: 'NDVI Vegetation & Rainfall Anomaly Mapping Lab',
    labDeliverables: [
      'Multi-season geospatial time-series notebook',
      'False-alarm vs missed-event risk matrix'
    ],
    capstoneTitle: 'Community Watershed Drought Early-Warning Brief',
    capstoneBrief:
      'Produce an interactive geospatial anomaly monitor and actionable advisory brief for a selected basin.',
    careers: ['Climate Data Analyst', 'Geospatial AI Associate']
  },
  {
    id: 'ftc-reg-02',
    code: 'SRFI-202',
    schoolId: 'school-regenerative-frontier',
    specialization: 'Precision Agro-Ecology',
    title: 'Precision Agriculture, Soil Carbon & Food Security Systems',
    description:
      'Combine crop modeling, post-harvest logistics optimization, and verifiable traceability ledgers to reduce spoilage and regenerate soil health.',
    level: 'intermediate',
    durationWeeks: 8,
    learningHours: 76,
    instructorName: 'Dr. Amina Diallo',
    certificationId: 'BAA-CERT-27',
    certificationTitle: 'BAA Professional Certificate in Regenerative Agri-Tech Systems',
    certificationTier: 'Professional Certificate',
    tuitionUsd: 159,
    objectives: [
      'Forecast regional crop yields and post-harvest cold-storage demand',
      'Design transparent cooperative produce-traceability records',
      'Evaluate regenerative agroforestry interventions quantitatively'
    ],
    outcomes: [
      'Post-harvest spoilage reduction optimizer',
      'Cooperative lot-traceability schema',
      'Soil moisture & yield forecast pipeline'
    ],
    prerequisites: ['SRFI-101'],
    labTitle: 'Cold-Chain Routing & Yield Forecast Lab',
    labDeliverables: [
      'Transport route optimization reducing spoilage window',
      'Forecast error breakdown across rainfall scenarios'
    ],
    capstoneTitle: 'Cooperative Harvest Intelligence & Traceability Platform',
    capstoneBrief:
      'Deliver a working decision tool linking soil/weather forecasts with verified cooperative cold-chain dispatch.',
    careers: ['Agri-Tech Systems Engineer', 'Supply Sustainability Analyst']
  },
  {
    id: 'ftc-reg-03',
    code: 'SRFI-303',
    schoolId: 'school-regenerative-frontier',
    specialization: 'Public Health & Bio-Ethics',
    title: 'Symbiotic Public Health AI, Privacy & Bio-Data Governance',
    description:
      'Engineer epidemiological forecasting and clinical decision-support tools anchored in patient consent, differential privacy, and bias auditing.',
    level: 'intermediate',
    durationWeeks: 10,
    learningHours: 96,
    instructorName: 'Dr. Fatima Lawal',
    certificationId: 'BAA-CERT-28',
    certificationTitle: 'BAA Advanced Professional Diploma in Symbiotic Health & Bio-AI',
    certificationTier: 'Advanced Professional Diploma',
    tuitionUsd: 249,
    objectives: [
      'Audit clinical risk models for demographic and regional calibration drift',
      'Apply de-identification and differential privacy to health telemetry',
      'Preserve mandatory human clinician authority over all triage outputs'
    ],
    outcomes: [
      'Subgroup calibration & fairness audit toolkit',
      'Consent-first health data pipeline',
      'Clinician-in-the-loop safety protocol'
    ],
    prerequisites: ['SRFI-101', 'Statistics fundamentals'],
    labTitle: 'Demographic Calibration & Privacy Budget Lab',
    labDeliverables: [
      'Calibration curve across rural vs urban subgroups',
      'Epsilon-privacy utility trade-off measurement'
    ],
    capstoneTitle: 'Epidemic Clinic Resource Allocation & Ethics System',
    capstoneBrief:
      'Build a clinic supply forecasting tool passing strict privacy, bias, and clinician-override evaluations.',
    careers: ['Health AI Governance Engineer', 'Bio-Informatics Systems Lead']
  },
  {
    id: 'ftc-reg-04',
    code: 'SRFI-404',
    schoolId: 'school-regenerative-frontier',
    specialization: 'Circular Infrastructure',
    title: 'Circular Economy Twins, Clean Tech & Regenerative Architecture',
    description:
      'Architect material-passport ledgers, e-waste recovery logistics, and closed-loop industrial symbiosis networks powered by transparent telemetry.',
    level: 'advanced',
    durationWeeks: 12,
    learningHours: 118,
    instructorName: 'Dr. Amina Diallo',
    certificationId: 'BAA-CERT-29',
    certificationTitle: 'BAA Specialist Architect Certification in Circular & Symbiotic Systems',
    certificationTier: 'Specialist Architect Certification',
    tuitionUsd: 339,
    objectives: [
      'Design verifiable hardware & e-waste material recovery passports',
      'Model industrial byproduct exchange networks across regional hubs',
      'Quantify lifecycle emissions and circularity KPIs without greenwashing'
    ],
    outcomes: [
      'Lifecycle audit & material passport engine',
      'Industrial symbiosis matching simulator',
      'Anti-greenwashing verification rubric'
    ],
    prerequisites: ['SRFI-202 or systems engineering experience'],
    labTitle: 'Hardware E-Waste Material Passport & Recovery Lab',
    labDeliverables: [
      'Component recovery yield ledger',
      'Lifecycle boundary audit specification'
    ],
    capstoneTitle: 'Regional Electronics Refurbishment & Circular Grid Blueprint',
    capstoneBrief:
      'Combine traceable component passports with energy-verified refurbishment routing for partner workshops.',
    careers: ['Circular Systems Architect', 'Clean-Tech Platform Lead']
  },
  {
    id: 'ftc-reg-05',
    code: 'SRFI-505',
    schoolId: 'school-regenerative-frontier',
    specialization: 'Frontier Governance & Symbiosis',
    title: 'Frontier AI Alignment, Symbiotic Civilization & Policy Research',
    description:
      'Conduct frontier research on human-AI institutional co-governance, global compute equity, and verifiable alignment mechanisms for socio-technical systems.',
    level: 'advanced',
    durationWeeks: 14,
    learningHours: 144,
    instructorName: 'Dr. Fatima Lawal',
    certificationId: 'BAA-CERT-30',
    certificationTitle: 'BAA Research and Innovation Fellowship in Frontier Symbiotic Intelligence',
    certificationTier: 'Research and Innovation Fellowship',
    tuitionUsd: 399,
    objectives: [
      'Evaluate socio-technical failure modes of autonomous public-sector AI',
      'Design accountable audit-trail and human-veto institutional architectures',
      'Publish open policy-engineering research with reproducible simulations'
    ],
    outcomes: [
      'Institutional AI governance simulation',
      'Peer-reviewed Frontier Fellowship monograph',
      'Auditable human-veto policy standard'
    ],
    prerequisites: ['SRFI-404 or graduate research experience'],
    labTitle: 'Socio-Technical Policy Twin & Veto Stress Lab',
    labDeliverables: [
      'Multi-stakeholder agent incentive misalignment simulation',
      'Auditability & human-override latency analysis'
    ],
    capstoneTitle: 'Sovereign Human-AI Symbiosis Governance Monograph',
    capstoneBrief:
      'Present a rigorous technical & institutional fellowship paper reviewed by the Academic Directorate.',
    careers: ['Frontier Alignment Fellow', 'Principal AI Policy Architect']
  }
];

function buildCourseFromSeed(seed: CourseSeedSpec, index: number): AcademicCourse {
  const school = ACADEMIC_SCHOOLS.find((s) => s.id === seed.schoolId)!;
  const related = COURSE_SEEDS.filter((c) => c.schoolId === seed.schoolId && c.id !== seed.id)
    .slice(0, 2)
    .map((c) => c.id);

  const moduleHoursBase = Math.max(8, Math.floor(seed.learningHours / 4));
  const remHours = seed.learningHours - moduleHoursBase * 3;

  return {
    id: seed.id,
    code: seed.code,
    schoolId: seed.schoolId,
    specialization: seed.specialization,
    title: seed.title,
    description: seed.description,
    learningObjectives: seed.objectives,
    learningOutcomes: seed.outcomes,
    entryRequirements: [
      'Active BAA learner profile & commitment to verified practical completion',
      ...seed.prerequisites
    ],
    prerequisites: seed.prerequisites,
    level: seed.level,
    durationWeeks: seed.durationWeeks,
    learningHours: seed.learningHours,
    instructorName: seed.instructorName,
    aiTutorName: school.aiTutorName,
    modules: [
      {
        id: `${seed.id}-m1`,
        title: `Module 1: Core Foundations & Architecture of ${seed.specialization}`,
        estimatedHours: moduleHoursBase,
        summary: 'Theoretical framing, architecture boundaries, and safety invariants.',
        lessons: [
          {
            id: `${seed.id}-m1-l1`,
            title: `${seed.code} Orientation & System Boundaries`,
            durationMinutes: 35,
            lessonType: 'video',
            summary: 'Recorded walkthrough covering objectives, grading rubric, and engineering setup.',
            videoUrl: '/api/explainers/stream-demo',
            downloadableMaterialTitle: `${seed.code}_Syllabus_and_Architecture_Guide.txt`
          },
          {
            id: `${seed.id}-m1-l2`,
            title: 'Core Technical Specifications & Design Patterns',
            durationMinutes: 45,
            lessonType: 'reading',
            summary: 'Primary engineering specifications, trade-offs, and reference diagrams.',
            downloadableMaterialTitle: `${seed.code}_Module1_Reference_Workbook.txt`
          }
        ]
      },
      {
        id: `${seed.id}-m2`,
        title: 'Module 2: Practical Engineering & Applied Implementation',
        estimatedHours: moduleHoursBase,
        summary: 'Guided builds, testing strategies, and structured assessments.',
        lessons: [
          {
            id: `${seed.id}-m2-l1`,
            title: 'Hands-On Build Walkthrough & Reference Patterns',
            durationMinutes: 50,
            lessonType: 'video',
            summary: 'Step-by-step engineering build and debugging workshop.',
            downloadableMaterialTitle: `${seed.code}_Starter_Lab_Blueprint.txt`
          },
          {
            id: `${seed.id}-m2-l2`,
            title: 'Formative Assessment & Verification Checkpoint',
            durationMinutes: 30,
            lessonType: 'quiz_check',
            summary: 'Scenario-based formative quiz reinforcing core engineering constraints.'
          }
        ]
      },
      {
        id: `${seed.id}-m3`,
        title: `Module 3: Laboratory Execution — ${seed.labTitle}`,
        estimatedHours: moduleHoursBase,
        summary: 'Execution inside controlled sandbox / lab infrastructure.',
        lessons: [
          {
            id: `${seed.id}-m3-l1`,
            title: seed.labTitle,
            durationMinutes: 65,
            lessonType: 'lab_brief',
            summary: `Deliverables: ${seed.labDeliverables.join(' · ')}`,
            downloadableMaterialTitle: `${seed.code}_Lab_Rubric_and_Checklist.txt`
          }
        ]
      },
      {
        id: `${seed.id}-m4`,
        title: `Module 4: Capstone Synthesis & Verified Examination`,
        estimatedHours: remHours,
        summary: 'Capstone project build, assessor rubric defense, and final examination.',
        lessons: [
          {
            id: `${seed.id}-m4-l1`,
            title: `Capstone Specification: ${seed.capstoneTitle}`,
            durationMinutes: 60,
            lessonType: 'reading',
            summary: seed.capstoneBrief,
            downloadableMaterialTitle: `${seed.code}_Capstone_Defense_Guide.txt`
          },
          {
            id: `${seed.id}-m4-l2`,
            title: 'Final Institutional Competency Examination Prep',
            durationMinutes: 40,
            lessonType: 'quiz_check',
            summary: 'Verification prep aligned with the official BAA Assessor Rubric.'
          }
        ]
      }
    ],
    interactiveAssessmentSummary:
      'Formative module checkpoints, graded practical laboratory submission, capstone artifact review, and human-verified final competency examination.',
    practicalLab: {
      title: seed.labTitle,
      environment:
        seed.schoolId === 'school-uadc-eng'
          ? 'UADC Authorized Sandbox & Consent-Gated Node Emulator'
          : 'BAA Controlled Cloud / Local Engineering Sandbox',
      deliverables: seed.labDeliverables
    },
    capstoneProject: {
      title: seed.capstoneTitle,
      brief: seed.capstoneBrief,
      evaluationFocus: [
        'Technical correctness and reproducible execution',
        'Security, privacy, and informed-consent compliance',
        'Clear architectural documentation and test evidence'
      ]
    },
    examRubric: {
      passingScore: 75,
      maxScore: 100,
      format: 'Written technical defense + practical artifact evaluation by verified BAA Assessor',
      criteria: [
        { label: 'Architectural & Technical Accuracy', weightPercent: 40 },
        { label: 'Practical Lab & Test Verification', weightPercent: 30 },
        { label: 'Security, Ethics & Constraint Compliance', weightPercent: 20 },
        { label: 'Documentation & Clarity', weightPercent: 10 }
      ]
    },
    certificationId: seed.certificationId,
    certificationTitle: seed.certificationTitle,
    certificationTier: seed.certificationTier,
    eligibilityRequirements: [
      'Complete 100% of required course modules and lessons',
      `Complete practical lab: ${seed.labTitle}`,
      `Submit capstone project: ${seed.capstoneTitle}`,
      'Achieve verified score >= 75/100 from an authorized BAA Assessor (AI tutors cannot bypass or auto-issue credentials)'
    ],
    careerPathways: seed.careers,
    relatedCourseIds: related,
    tuitionUsd: seed.tuitionUsd,
    lifecycleState: 'published',
    isCurriculumTemplate: true,
    createdBy: 'BAA Academic Directorate',
    approvedBy: 'BAA Academic Governance Board',
    publishedAt: `2026-01-${String((index % 28) + 1).padStart(2, '0')}T09:00:00.000Z`,
    updatedAt: '2026-03-01T09:00:00.000Z'
  };
}

export const INITIAL_FLAGSHIP_COURSES: AcademicCourse[] = COURSE_SEEDS.map((seed, idx) =>
  buildCourseFromSeed(seed, idx)
);

export const INITIAL_INNOVATION_CHALLENGES: InnovationChallenge[] = [
  {
    id: 'chal-african-rag',
    title: 'Grounded Multilingual Civic Information Assistant',
    schoolId: 'school-ai-gen',
    brief:
      'Design a citation-verified assistant helping citizens query public municipal procedures in two or more African languages with zero ungrounded claims.',
    status: 'open',
    submissionCount: 0,
    createdAt: '2026-03-01T00:00:00.000Z'
  },
  {
    id: 'chal-uadc-hydro',
    title: 'Green-Energy Aware Sandbox Workload Scheduler',
    schoolId: 'school-uadc-eng',
    brief:
      'Build an open scheduler matching non-urgent AI batch workloads to authorized solar/hydro sandbox clusters during surplus generation windows.',
    status: 'open',
    submissionCount: 0,
    createdAt: '2026-03-01T00:00:00.000Z'
  },
  {
    id: 'chal-coldchain-iot',
    title: 'Intermittent-Connectivity Cold-Chain Telemetry Integrity',
    schoolId: 'school-iot-robotics',
    brief:
      'Demonstrate a tamper-evident edge sensor buffer and alert ledger protecting agricultural produce storage during 48-hour network outages.',
    status: 'open',
    submissionCount: 0,
    createdAt: '2026-03-01T00:00:00.000Z'
  }
];

export const EXECUTIVE_LEADERSHIP_TRACKS = [
  {
    id: 'exec-gov-ai',
    title: 'National & Municipal AI Strategy and Digital Infrastructure',
    audience: 'Ministers, Permanent Secretaries, Regulators & Public Sector Directors',
    duration: '4 Weeks · Executive Briefing Cohort',
    outcomes: [
      'Sovereign compute planning & procurement guardrails',
      'Public-sector human-in-the-loop AI governance',
      'Workforce transition & NYAIE regional capacity scaling'
    ]
  },
  {
    id: 'exec-enterprise-roi',
    title: 'Enterprise AI Transformation, Risk Controls & Unit Economics',
    audience: 'CEOs, CTOs, Bank Executives & Institutional Founders',
    duration: '4 Weeks · Executive Advisory Cohort',
    outcomes: [
      'Auditing genuine AI ROI vs hype projects',
      'Data sovereignty, model vendor independence & security compliance',
      'Structured upskilling of technical & non-technical departments'
    ]
  },
  {
    id: 'exec-academic-deans',
    title: 'Academic Leadership: Modernizing Universities & Technical Institutes',
    audience: 'Vice Chancellors, Rectors, School Deans & Curriculum Directors',
    duration: '4 Weeks · Institutional Transformation Track',
    outcomes: [
      'Integrating applied laboratories & verified competency rubrics',
      'Deploying AI learning assistants with strict assessment integrity',
      'Establishing student innovation & ethical commercialization pathways'
    ]
  }
];

export const UADC_CURRICULUM_TOPICS: {
  id: string;
  topic: string;
  description: string;
  workloadType:
    | 'edge_ai_inference'
    | 'federated_learning_round'
    | 'distributed_storage_shard'
    | 'depin_telemetry_check'
    | 'fault_recovery_drill';
}[] = [
  {
    id: 'uadc-t1',
    topic: 'Distributed Computing Primitives',
    description: 'Task partitioning, deterministic messaging, and consensus boundaries in test networks.',
    workloadType: 'depin_telemetry_check'
  },
  {
    id: 'uadc-t2',
    topic: 'Authorized Device Mesh & Informed Consent',
    description: 'Explicit opt-in handshakes, cryptographic node registration, and revocation rights.',
    workloadType: 'depin_telemetry_check'
  },
  {
    id: 'uadc-t3',
    topic: 'CPU / GPU Resource Discovery',
    description: 'Capability manifests tracking cores, VRAM, memory headroom, and power budgets.',
    workloadType: 'depin_telemetry_check'
  },
  {
    id: 'uadc-t4',
    topic: 'Edge AI Inference Pipelines',
    description: 'Quantized local inference routing across constrained authorized edge nodes.',
    workloadType: 'edge_ai_inference'
  },
  {
    id: 'uadc-t5',
    topic: 'Federated Learning Coordination',
    description: 'Keeping raw datasets local while aggregating verified model updates across nodes.',
    workloadType: 'federated_learning_round'
  },
  {
    id: 'uadc-t6',
    topic: 'Workload Scheduling & Queues',
    description: 'Constraint-driven placement matching job manifests to healthy node capacity.',
    workloadType: 'edge_ai_inference'
  },
  {
    id: 'uadc-t7',
    topic: 'Distributed Storage & Sharding',
    description: 'Content-addressed replication and erasure recovery across sandbox storage volumes.',
    workloadType: 'distributed_storage_shard'
  },
  {
    id: 'uadc-t8',
    topic: 'Infrastructure Monitoring & Observability',
    description: 'Heartbeat intervals, latency histograms, and anomaly alerting without PII exposure.',
    workloadType: 'depin_telemetry_check'
  },
  {
    id: 'uadc-t9',
    topic: 'Secure Workload Isolation',
    description: 'Rootless containers, seccomp namespaces, and read-only host filesystem enforcement.',
    workloadType: 'fault_recovery_drill'
  },
  {
    id: 'uadc-t10',
    topic: 'Node Health & Fault Recovery',
    description: 'Checkpointing, graceful draining, and automatic failover during simulated outages.',
    workloadType: 'fault_recovery_drill'
  },
  {
    id: 'uadc-t11',
    topic: 'DePIN Architecture & Attestation',
    description: 'Anti-spoofing compute verification and hardware-bound capability attestations.',
    workloadType: 'depin_telemetry_check'
  },
  {
    id: 'uadc-t12',
    topic: 'Compute Marketplace Engineering',
    description: 'Transparent metering, escrow clearing, and partner SLA accountability.',
    workloadType: 'edge_ai_inference'
  }
];
