import { GrowthIntelligenceState } from '../types/growthIntelligence';

const NOW = '2026-11-27T12:00:00.000Z';

export const INITIAL_GROWTH_INTELLIGENCE_STATE: GrowthIntelligenceState = {
  policy: {
    autonomyMode: 'approval_based',
    emergencyPause: false,
    dailyCommLimit: 120,
    dailyCommsUsedToday: 2,
    marketingBudgetCapUsd: 1500,
    marketingBudgetCommittedUsd: 240,
    geoRestrictions: ['North Korea (KP)', 'OFAC Sanctioned Jurisdictions'],
    agentPermissions: {
      'Market Hunter': true,
      'B2C Student Hunter': true,
      'B2B Institution Hunter': true,
      'Outreach Commander': true,
      'Marketing Factory': true,
      'Broadcasting Engine': false,
      'Partnership Engine': true,
      'Course Factory': true,
      'Retention Engine': true,
      'Chief Growth Agent': true
    },
    requireHumanApprovalContracts: true,
    requireHumanApprovalCourses: true,
    requireHumanApprovalBroadcasts: true,
    suppressionList: ['do-not-contact@example.com', 'unsubscribed.domain.test'],
    updatedBy: 'Academy Super Admin',
    updatedAt: NOW
  },
  integrations: [
    {
      id: 'gemini',
      name: 'Gemini AI Strategy & Content Engine (@google/genai)',
      status: 'not_configured',
      detail: 'Checking GEMINI_API_KEY in server environment.',
      lastCheckedAt: NOW
    },
    {
      id: 'paystack',
      name: 'Paystack Checkout & Webhook Revenue Verification',
      status: 'not_configured',
      detail: 'PAYSTACK_SECRET_KEY not detected; verified internal ledger active.',
      lastCheckedAt: NOW
    },
    {
      id: 'whatsapp',
      name: 'WhatsApp Business Cloud API',
      status: 'not_configured',
      detail: 'WHATSAPP_CLOUD_TOKEN not detected; compliant drafts require manual dispatch.',
      lastCheckedAt: NOW
    },
    {
      id: 'email_smtp',
      name: 'Transactional Email / Newsletter SMTP',
      status: 'not_configured',
      detail: 'SMTP_HOST / RESEND_API_KEY not detected; queue & approval sandbox active.',
      lastCheckedAt: NOW
    },
    {
      id: 'sms_twilio',
      name: 'SMS Notification Gateway',
      status: 'not_configured',
      detail: 'TWILIO_ACCOUNT_SID not detected; SMS sends held in compliance queue.',
      lastCheckedAt: NOW
    },
    {
      id: 'admin_auth',
      name: 'Server Admin Route Guard',
      status: 'connected',
      detail: 'Strict input validation, suppression gate, and audit logging active.',
      lastCheckedAt: NOW
    }
  ],
  marketOpportunities: [
    {
      id: 'mkt-opp-01',
      segment: 'Universities',
      geography: 'West Africa (Nigeria, Ghana)',
      industry: 'Higher Education & STEM Faculties',
      targetProfile: 'Computer Science & Entrepreneurship Deans seeking industry-ready AI agent labs',
      demandScore: 91,
      estimatedOpportunityUsd: 18500,
      emergingSkills: ['Autonomous AI Agents', 'Solidity & Base L2 Auditing', 'Applied Python MLOps'],
      competingCourses: ['Generic Coursera Python Intro', 'Theory-only University AI Electives'],
      rationale: 'Universities report high student demand for practical AI commercialization portfolios rather than theory-only slides.',
      generationMode: 'structured_fallback',
      createdAt: NOW
    },
    {
      id: 'mkt-opp-02',
      segment: 'Individual Students',
      geography: 'Pan-African & Diaspora (Lagos, Nairobi, London)',
      industry: 'Career Switchers & Solo Founders',
      targetProfile: 'Early-career software builders & analysts targeting AI engineering income',
      demandScore: 88,
      estimatedOpportunityUsd: 14200,
      emergingSkills: ['Prompt Engineering Monetization', 'No-Code Automation Swarms', 'Multilingual AI Localization'],
      competingCourses: ['Self-paced YouTube bootcamps without mentor verification'],
      rationale: 'High conversion potential from free orientation tier into structured certificate tracks when paired with Paystack installment options.',
      generationMode: 'structured_fallback',
      createdAt: NOW
    },
    {
      id: 'mkt-opp-03',
      segment: 'Corporate Organisations',
      geography: 'Nigeria & UK Fintech Corridor',
      industry: 'Financial Services & Operations',
      targetProfile: 'L&D and Risk Compliance Directors needing practical AI workflow governance',
      demandScore: 84,
      estimatedOpportunityUsd: 24000,
      emergingSkills: ['Enterprise AI Governance', 'RAG Knowledge Pipelines', 'Human-in-the-Loop QA'],
      competingCourses: ['High-cost US executive bootcamps ($3,500+/seat)'],
      rationale: 'Mid-market fintech and telecom teams seek localized training under $450/seat with verifiable completion metrics.',
      generationMode: 'structured_fallback',
      createdAt: NOW
    }
  ],
  crmLeads: [
    {
      id: 'crm-lead-01',
      leadCode: 'CRM-B2C-1001',
      fullNameOrOrg: 'Adebayo Ogunleye',
      leadType: 'B2C',
      sourceChannel: 'Academy Free Orientation',
      sourceProvenance: 'Voluntary registration on BAA Free Starter Portal',
      email: 'adebayo.ogunleye@example.org',
      phoneWhatsapp: '+2348000001001',
      officialWebsite: null,
      geography: 'Lagos, Nigeria',
      interest: 'Autonomous AI Agent Engineering & Sovereign Wealth Systems',
      recommendedOffer: 'Flagship AI Billionaire Architect Track ($199)',
      leadScore: 86,
      qualificationStatus: 'qualified',
      pipelineStage: 'Qualified Discovery',
      estimatedValueUsd: 199,
      consentStatus: 'voluntary_registration',
      consentRecordedAt: NOW,
      assignedAgent: 'B2C Student Hunter',
      nextRecommendedAction: 'Send curriculum syllabus & orientation invite (requires approval)',
      followUpAt: '2026-11-29T10:00:00.000Z',
      contactHistory: [
        {
          timestamp: NOW,
          channel: 'website_enquiry',
          summary: 'Voluntary starter track opt-in recorded via BAA portal',
          actor: 'Website Form'
        }
      ],
      isDuplicate: false,
      suppressed: false,
      createdAt: NOW
    },
    {
      id: 'crm-lead-02',
      leadCode: 'CRM-B2B-2001',
      fullNameOrOrg: 'Pan-Atlantic Tech Innovation Centre',
      leadType: 'Institutional',
      sourceChannel: 'Public Institutional Directory',
      sourceProvenance: 'Official institutional enquiry desk listed on public faculty portal',
      email: 'partnerships@patech-example.edu.ng',
      phoneWhatsapp: null,
      officialWebsite: 'https://patech-example.edu.ng',
      geography: 'Lagos, Nigeria',
      interest: 'Faculty & Final-Year Cohort AI Infrastructure Curriculum',
      recommendedOffer: 'University Cohort Licence (100 Seats · $6,500)',
      leadScore: 92,
      qualificationStatus: 'proposal_sent',
      pipelineStage: 'Proposal Review',
      estimatedValueUsd: 6500,
      consentStatus: 'public_business_contact',
      consentRecordedAt: NOW,
      assignedAgent: 'B2B Institution Hunter',
      nextRecommendedAction: 'Schedule Dean curriculum walkthrough; obtain human contract sign-off',
      followUpAt: '2026-11-30T14:00:00.000Z',
      contactHistory: [
        {
          timestamp: NOW,
          channel: 'email',
          summary: 'Draft institutional syllabus prepared for Dean review',
          actor: 'Partnership Engine'
        }
      ],
      isDuplicate: false,
      suppressed: false,
      createdAt: NOW
    },
    {
      id: 'crm-lead-03',
      leadCode: 'CRM-B2B-2002',
      fullNameOrOrg: 'Kano Digital Skills & Vocational Hub',
      leadType: 'B2B',
      sourceChannel: 'Approved Partner Referral',
      sourceProvenance: 'Voluntary partner coalition application',
      email: 'programs@kanohub-example.org',
      phoneWhatsapp: '+2348000002002',
      officialWebsite: 'https://kanohub-example.org',
      geography: 'Kano, Nigeria',
      interest: 'Hausa & English Multilingual AI Literacy Fellowship',
      recommendedOffer: 'Vocational Hub Co-Branded Track (50 Seats · $2,800)',
      leadScore: 81,
      qualificationStatus: 'nurturing',
      pipelineStage: 'Needs Assessment',
      estimatedValueUsd: 2800,
      consentStatus: 'verified_opt_in',
      consentRecordedAt: NOW,
      assignedAgent: 'B2B Institution Hunter',
      nextRecommendedAction: 'Send bilingual Hausa/English sample course module',
      followUpAt: '2026-12-01T09:30:00.000Z',
      contactHistory: [],
      isDuplicate: false,
      suppressed: false,
      createdAt: NOW
    }
  ],
  outreachQueue: [
    {
      id: 'out-01',
      leadId: 'crm-lead-01',
      leadName: 'Adebayo Ogunleye',
      channel: 'email',
      subject: 'Your BAA AI Architect Orientation & Scholarship Guide',
      messageBody:
        'Hello Adebayo, thank you for registering for the Billionaires AI Academy Starter Orientation. Attached is your personalized roadmap for building practical autonomous AI workflows. Reply STOP or click unsubscribe below at any time to opt out.',
      approvalStatus: 'pending_approval',
      deliveryMode: 'pending_provider_config',
      unsubscribeIncluded: true,
      stopCondition: 'Halt immediately on opt-out, bounce, or enrolled status',
      createdAt: NOW,
      dispatchedAt: null
    }
  ],
  marketingAssets: [
    {
      id: 'mkt-asset-01',
      agentRole: 'Marketing Strategist',
      assetType: 'strategy',
      title: 'Q4 Pan-African Practical AI Enrollment Strategy',
      channel: 'Multi-Channel (Email, YouTube, University Webinars)',
      scheduledDay: 1,
      contentBody:
        'Anchor messaging on verified student portfolios, transparent curriculum outcomes, and hybrid Naira/USD access. Focus 60% effort on direct campus partnerships and 40% on consent-driven orientation webinars.',
      approvalStatus: 'approved',
      estimatedBudgetUsd: 240,
      attributedRevenueUsd: 398,
      generationMode: 'structured_fallback',
      createdAt: NOW
    },
    {
      id: 'mkt-asset-02',
      agentRole: 'Video Script Generator',
      assetType: 'video_script',
      title: '60-Sec Explainer: Build Verified AI Systems Without Hype',
      channel: 'YouTube Shorts / LinkedIn Video',
      scheduledDay: 3,
      contentBody:
        'HOOK (0-5s): Why do 80% of AI tutorials leave learners unable to ship real client software? BODY (5-45s): Show real workflow architecture, governance checks, and mentor-reviewed capstones at Billionaires AI Academy. CTA (45-60s): Join the free orientation workshop today.',
      approvalStatus: 'pending_approval',
      estimatedBudgetUsd: 0,
      attributedRevenueUsd: 0,
      generationMode: 'structured_fallback',
      createdAt: NOW
    }
  ],
  broadcastCampaigns: [
    {
      id: 'bc-01',
      campaignType: 'abandoned_checkout_recovery',
      title: 'Starter-to-Full Track Checkout Assistance Reminder',
      channel: 'email',
      audienceSegment: 'Consented Incomplete Enrollees (Opted-In)',
      recipientCount: 18,
      suppressedCount: 2,
      bouncedCount: 0,
      optedOutCount: 0,
      providerStatus: 'not_configured',
      approvalStatus: 'pending_approval',
      status: 'draft',
      scheduledFor: '2026-11-28T09:00:00.000Z',
      executedAt: null
    }
  ],
  institutionalPartners: [
    {
      id: 'part-01',
      institutionName: 'Pan-Atlantic Tech Innovation Centre',
      institutionType: 'University',
      officialWebsite: 'https://patech-example.edu.ng',
      officialContactChannel: 'partnerships@patech-example.edu.ng',
      departmentFocus: 'Computer Science & Entrepreneurship Incubation',
      relevanceScore: 94,
      demandScore: 90,
      accessibilityScore: 88,
      estimatedContractUsd: 6500,
      recommendedPackage: 'University Cohort Licence (100 Seats + Faculty Co-Teaching)',
      seatLicences: 100,
      proposalSummary:
        'Full 12-week applied AI engineering & verification curriculum with dedicated lab environment and cohort analytics.',
      negotiationStage: 'Contract Pending Human Approval',
      humanContractApproved: false,
      approvedBy: null,
      meetingAt: '2026-12-03T11:00:00.000Z',
      createdAt: NOW
    }
  ],
  strategicPlans: [
    {
      id: 'strat-conservative',
      tier: 'Conservative',
      aiRecommended: false,
      recommendedBudgetUsd: 250,
      confidencePct: 86,
      dailyActions: [
        'Follow up with consented orientation registrants within 24 hours',
        'Verify 2 official university department contact channels per day',
        'Send inactivity check-ins to students inactive >7 days'
      ],
      weeklyTargets: ['15 qualified B2C opt-ins', '2 institutional meetings booked', '4 B2C course enrollments'],
      monthlyCampaigns: ['Organic LinkedIn faculty series', 'Alumni referral spotlight'],
      expectedRevenueRange: '$1,200 – $2,400 / month',
      riskNotes: 'Minimal paid ad exposure; relies strictly on organic conversion & warm institutional outreach.',
      generatedAt: NOW
    },
    {
      id: 'strat-base',
      tier: 'Base Case',
      aiRecommended: true,
      recommendedBudgetUsd: 650,
      confidencePct: 78,
      dailyActions: [
        'Run targeted Market Hunter checks across Nigeria, Ghana, Kenya & UK Diaspora',
        'Produce 1 SEO technical breakdown + 1 short video script per day',
        'Track abandoned checkouts & route warm leads to WhatsApp Closer'
      ],
      weeklyTargets: ['40 qualified B2C opt-ins', '5 institutional proposals sent', '10 paying student enrollments'],
      monthlyCampaigns: ['Practical AI Career Bootcamp Webinar', 'Campus AI Co-Lab Partnership Drive'],
      expectedRevenueRange: '$3,500 – $7,800 / month',
      riskNotes: 'Balanced CAC discipline with approval gates on external broadcasts and partnerships.',
      generatedAt: NOW
    },
    {
      id: 'strat-ambitious',
      tier: 'Ambitious',
      aiRecommended: false,
      recommendedBudgetUsd: 1450,
      confidencePct: 62,
      dailyActions: [
        'Deploy multi-language Yoruba/Hausa/Igbo/French content clusters',
        'Accelerate corporate L&D licensing & NGO grant consortium bids',
        'Launch scholarship challenge cohort with automated partner co-marketing'
      ],
      weeklyTargets: ['90 qualified opt-ins', '10 institutional proposals', '25 enrollments + 1 B2B deal'],
      monthlyCampaigns: ['Pan-African AI Workforce Summit', 'Corporate AI Compliance Sprint'],
      expectedRevenueRange: '$9,000 – $19,500 / month',
      riskNotes: 'Higher marketing budget requires close CAC monitoring and human approval before scaling spend.',
      generatedAt: NOW
    }
  ],
  revenueTargets: [
    {
      period: 'daily',
      b2cTargetUsd: 250,
      b2bTargetUsd: 150,
      institutionalTargetUsd: 200,
      courseSalesTargetUsd: 450,
      subscriptionTargetUsd: 150,
      marketingSpendUsd: 25
    },
    {
      period: 'weekly',
      b2cTargetUsd: 1750,
      b2bTargetUsd: 1050,
      institutionalTargetUsd: 1400,
      courseSalesTargetUsd: 3150,
      subscriptionTargetUsd: 1050,
      marketingSpendUsd: 175
    },
    {
      period: 'monthly',
      b2cTargetUsd: 7500,
      b2bTargetUsd: 4500,
      institutionalTargetUsd: 6000,
      courseSalesTargetUsd: 13500,
      subscriptionTargetUsd: 4500,
      marketingSpendUsd: 650
    },
    {
      period: 'quarterly',
      b2cTargetUsd: 22500,
      b2bTargetUsd: 13500,
      institutionalTargetUsd: 18000,
      courseSalesTargetUsd: 40500,
      subscriptionTargetUsd: 13500,
      marketingSpendUsd: 1950
    },
    {
      period: 'annual',
      b2cTargetUsd: 90000,
      b2bTargetUsd: 54000,
      institutionalTargetUsd: 72000,
      courseSalesTargetUsd: 162000,
      subscriptionTargetUsd: 54000,
      marketingSpendUsd: 7800
    }
  ],
  verifiedTransactions: [
    {
      id: 'vtx-001',
      reference: 'BAA-VER-2026-001',
      sourceStream: 'b2c_course',
      courseId: 'course-1',
      buyerLabel: 'Verified Student Cohort #104',
      amountUsd: 199,
      currency: 'USD',
      verificationSource: 'verified_internal_ledger',
      verified: true,
      recordedAt: '2026-11-26T15:30:00.000Z'
    },
    {
      id: 'vtx-002',
      reference: 'BAA-VER-2026-002',
      sourceStream: 'b2c_course',
      courseId: 'course-2',
      buyerLabel: 'Verified Student Cohort #108',
      amountUsd: 199,
      currency: 'USD',
      verificationSource: 'verified_internal_ledger',
      verified: true,
      recordedAt: '2026-11-27T08:45:00.000Z'
    }
  ],
  courseDrafts: [
    {
      id: 'cdraft-01',
      title: 'Enterprise AI Governance & Production Agent Verification',
      targetSegment: 'Corporate Organisations & Universities',
      demandSignal: '84/100 market demand score in FinTech & L&D segments',
      suggestedPriceUsd: 299,
      modules: [
        {
          title: 'Module 1: Trustworthy Agent Architecture & Human Approval Gates',
          lessons: ['Bounded Autonomy Design', 'Audit Logs & Kill Switches', 'Prompt Injection Defense']
        },
        {
          title: 'Module 2: Verifying Outputs & Revenue Attribution',
          lessons: ['Cryptographic Evidence Hashes', 'Escrow & SLA Guardrails', 'Enterprise ROI Measurement']
        }
      ],
      quizCount: 8,
      assignmentSummary: 'Design & audit a compliant human-approved workflow with server-side RBAC.',
      videoScriptIntro: 'Welcome to Enterprise AI Governance — where autonomy meets verifiable accountability.',
      presentationOutline: ['Slide 1: Risk Surface', 'Slide 2: Approval Gates', 'Slide 3: Production Audit Trails'],
      marketingDescription:
        'A practical governance & verification course for engineering leaders deploying autonomous workflows.',
      reviewStatus: 'pending_human_review',
      reviewedBy: null,
      publishedCourseId: null,
      generationMode: 'structured_fallback',
      createdAt: NOW
    }
  ],
  retentionRecords: [
    {
      id: 'ret-01',
      studentLabel: 'Chidinma Okafor',
      studentEmail: 'chidinma.okafor@example.org',
      courseId: 'course-1',
      courseTitle: 'AI Wealth & Autonomous Agent Engineering',
      progressPct: 72,
      daysInactive: 2,
      riskLevel: 'healthy',
      recommendedNextCourse: 'Enterprise AI Governance & Verification',
      certificateStatus: 'in_progress',
      alumniReferralCode: 'BAA-CHIDI-10',
      lastNudgeAt: null
    },
    {
      id: 'ret-02',
      studentLabel: 'Tunde Bakare',
      studentEmail: 'tunde.bakare@example.org',
      courseId: 'course-2',
      courseTitle: 'Sovereign Web3 & Base L2 Deployment',
      progressPct: 34,
      daysInactive: 11,
      riskLevel: 'at_risk',
      recommendedNextCourse: 'Prompt Engineering Monetization Sprint',
      certificateStatus: 'in_progress',
      alumniReferralCode: 'BAA-TUNDE-10',
      lastNudgeAt: null
    }
  ],
  backgroundJobs: [
    {
      id: 'job-init-01',
      jobType: 'integration_health_probe',
      assignedAgent: 'Chief Growth Agent',
      status: 'completed',
      payloadSummary: 'Verify server secrets, suppression rules, and verified transaction ledger',
      resultSummary: 'Probed all 6 gateway connectors cleanly with zero secret exposure.',
      retries: 0,
      maxRetries: 3,
      errorLog: null,
      createdAt: NOW,
      completedAt: NOW
    }
  ],
  chiefReports: [
    {
      id: 'rep-01',
      reportPeriod: 'daily',
      executiveSummary:
        'Verified baseline live: $398.00 recorded across 2 verified transactions ($7,500 monthly B2C target). 1 institutional contract ($6,500) awaiting human sign-off; 1 AI course draft awaiting curriculum review.',
      escalations: [
        'Human approval needed on Pan-Atlantic Tech Innovation Centre contract ($6,500)',
        'Human curriculum review needed on Enterprise AI Governance course draft',
        'External email/WhatsApp providers currently unconfigured — configure server env keys for live sends'
      ],
      agentEvaluation: [
        { agent: 'Market Hunter', tasksCompleted: 3, qualityNote: 'High signal quality across Universities & B2C segments' },
        { agent: 'B2C Student Hunter', tasksCompleted: 1, qualityNote: '100% consent-verified sourcing' },
        { agent: 'Chief Growth Agent', tasksCompleted: 1, qualityNote: 'Zero duplicate CRM records detected' }
      ],
      recommendedAdjustments: [
        'Prioritize Base Case strategy ($650/mo budget) until Paystack live webhook verification is enabled',
        'Trigger supportive retention check-in for Tunde Bakare (11 days inactive)'
      ],
      createdAt: NOW
    }
  ],
  webhookEvents: [
    {
      id: 'wh-01',
      source: 'website_form',
      eventType: 'student.starter_registered',
      summary: 'Recorded voluntary starter intake for Adebayo Ogunleye',
      verified: true,
      receivedAt: NOW
    }
  ],
  auditLogs: [
    {
      id: 'aud-01',
      moduleId: 'm16-architecture',
      actor: 'System Boot',
      action: 'growth_os_initialized',
      detail: 'Loaded persistent Autonomous Growth Intelligence state with strict verification & consent gates.',
      timestamp: NOW
    }
  ],
  updatedAt: NOW
};
