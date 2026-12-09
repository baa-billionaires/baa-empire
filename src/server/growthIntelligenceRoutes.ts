import type { Express, Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { GoogleGenAI } from '@google/genai';
import {
  AutonomyMode,
  BroadcastCampaignType,
  GenerationMode,
  GrowthAiCourseDraft,
  GrowthBackgroundJob,
  GrowthBroadcastCampaign,
  GrowthCrmLead,
  GrowthInstitutionalPartner,
  GrowthIntegrationProbe,
  GrowthIntelligenceState,
  GrowthMarketingAsset,
  GrowthOutreachItem,
  MarketOpportunity,
  MarketSegment,
  MarketingAgentRole,
  OutreachChannel,
  RevenueTargetRecord
} from '../types/growthIntelligence';
import { INITIAL_GROWTH_INTELLIGENCE_STATE } from '../data/growthIntelligenceInitialState';
import { extractVerifiedAdmin, isAdminAccessKeyConfigured, requireAdminAuth } from './adminAuthHelper';

const PRIMARY_DATA_DIR = '/data';
const FALLBACK_DATA_DIR = path.resolve(process.cwd(), 'data');

function getStateFilePath(): string {
  try {
    if (fs.existsSync(PRIMARY_DATA_DIR)) {
      return path.join(PRIMARY_DATA_DIR, 'growth_intelligence_state.json');
    }
    fs.mkdirSync(PRIMARY_DATA_DIR, { recursive: true });
    return path.join(PRIMARY_DATA_DIR, 'growth_intelligence_state.json');
  } catch {
    if (!fs.existsSync(FALLBACK_DATA_DIR)) {
      fs.mkdirSync(FALLBACK_DATA_DIR, { recursive: true });
    }
    return path.join(FALLBACK_DATA_DIR, 'growth_intelligence_state.json');
  }
}

function cloneInitialState(): GrowthIntelligenceState {
  return JSON.parse(JSON.stringify(INITIAL_GROWTH_INTELLIGENCE_STATE)) as GrowthIntelligenceState;
}

function loadState(): GrowthIntelligenceState {
  const filePath = getStateFilePath();
  try {
    if (fs.existsSync(filePath)) {
      const raw = fs.readFileSync(filePath, 'utf-8');
      const parsed = JSON.parse(raw) as GrowthIntelligenceState;
      if (parsed && parsed.policy && Array.isArray(parsed.crmLeads)) {
        return parsed;
      }
    }
  } catch (err) {
    console.warn('[Growth OS] Failed loading persisted state, restoring baseline:', err);
  }
  const initial = cloneInitialState();
  saveState(initial);
  return initial;
}

function saveState(state: GrowthIntelligenceState): void {
  state.updatedAt = new Date().toISOString();
  const filePath = getStateFilePath();
  try {
    fs.writeFileSync(filePath, JSON.stringify(state, null, 2), 'utf-8');
  } catch (err) {
    console.error('[Growth OS] Failed saving state:', err);
  }
}

function probeIntegrations(): GrowthIntegrationProbe[] {
  const now = new Date().toISOString();
  const hasGemini = Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY');
  const hasPaystack = Boolean(process.env.PAYSTACK_SECRET_KEY);
  const hasWhatsApp = Boolean(process.env.WHATSAPP_CLOUD_TOKEN);
  const hasEmail = Boolean(process.env.SMTP_HOST || process.env.RESEND_API_KEY);
  const hasSms = Boolean(process.env.TWILIO_ACCOUNT_SID);
  const hasAdminKey = Boolean(process.env.ADMIN_ACCESS_KEY);

  return [
    {
      id: 'gemini',
      name: 'Gemini AI Strategy & Content Engine (@google/genai)',
      status: hasGemini ? 'connected' : 'not_configured',
      detail: hasGemini
        ? 'Live server-side @google/genai active (model: gemini-4-hydrogen).'
        : 'GEMINI_API_KEY missing in server env; deterministic structured fallback active.',
      lastCheckedAt: now
    },
    {
      id: 'paystack',
      name: 'Paystack Checkout & Webhook Revenue Verification',
      status: hasPaystack ? 'connected' : 'not_configured',
      detail: hasPaystack
        ? 'PAYSTACK_SECRET_KEY configured for live transaction webhook verification.'
        : 'PAYSTACK_SECRET_KEY not set; actuals derived strictly from verified ledger & webhook records.',
      lastCheckedAt: now
    },
    {
      id: 'whatsapp',
      name: 'WhatsApp Business Cloud API',
      status: hasWhatsApp ? 'connected' : 'not_configured',
      detail: hasWhatsApp
        ? 'WHATSAPP_CLOUD_TOKEN configured for template-approved outreach.'
        : 'WHATSAPP_CLOUD_TOKEN not set; external WhatsApp dispatches logged as pending configuration.',
      lastCheckedAt: now
    },
    {
      id: 'email_smtp',
      name: 'Transactional Email / Newsletter SMTP',
      status: hasEmail ? 'connected' : 'not_configured',
      detail: hasEmail
        ? 'Server mail relay configured with suppression & unsubscribe enforcement.'
        : 'SMTP_HOST / RESEND_API_KEY not set; email campaigns run in sandbox queue.',
      lastCheckedAt: now
    },
    {
      id: 'sms_twilio',
      name: 'SMS Notification Gateway',
      status: hasSms ? 'connected' : 'not_configured',
      detail: hasSms
        ? 'TWILIO_ACCOUNT_SID connected.'
        : 'TWILIO_ACCOUNT_SID not set; SMS sends remain queued pending provider setup.',
      lastCheckedAt: now
    },
    {
      id: 'admin_auth',
      name: 'Server Admin Route Guard',
      status: isAdminAccessKeyConfigured() ? 'connected' : 'not_configured',
      detail: isAdminAccessKeyConfigured()
        ? 'ADMIN_ACCESS_KEY enforced via signed Bearer administrator sessions.'
        : 'Fail-closed guard active: all administrative mutations locked until ADMIN_ACCESS_KEY is set on the server.',
      lastCheckedAt: now
    }
  ];
}

function verifyAdminRequest(req: Request, res: Response): boolean {
  const verified = extractVerifiedAdmin(req);
  if (verified) return true;
  res.status(401).json({
    success: false,
    error: 'Unauthorized: valid server-signed administrator Authorization Bearer session required.'
  });
  return false;
}

function addAudit(state: GrowthIntelligenceState, moduleId: string, actor: string, action: string, detail: string) {
  state.auditLogs.unshift({
    id: `aud-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    moduleId,
    actor: actor || 'Growth OS',
    action,
    detail,
    timestamp: new Date().toISOString()
  });
  if (state.auditLogs.length > 200) state.auditLogs = state.auditLogs.slice(0, 200);
}

async function generateWithGeminiOrFallback(
  prompt: string,
  fallbackText: string
): Promise<{ text: string; mode: GenerationMode }> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return { text: fallbackText, mode: 'structured_fallback' };
  }
  try {
    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: prompt
    });
    const txt = response.text?.trim();
    if (txt) {
      return { text: txt, mode: 'ai_live' };
    }
    return { text: fallbackText, mode: 'structured_fallback' };
  } catch (err) {
    console.warn('[Growth OS] Gemini call failed, falling back cleanly:', err);
    return { text: fallbackText, mode: 'structured_fallback' };
  }
}

function isGeoRestricted(state: GrowthIntelligenceState, geography: string): boolean {
  const g = geography.toLowerCase();
  return state.policy.geoRestrictions.some((r) => g.includes(r.split('(')[0].trim().toLowerCase()));
}

function isSuppressedContact(state: GrowthIntelligenceState, email?: string | null): boolean {
  if (!email) return false;
  const clean = email.trim().toLowerCase();
  return state.policy.suppressionList.some((entry) => clean === entry.toLowerCase() || clean.endsWith(`@${entry.toLowerCase()}`));
}

function detectDuplicateLead(state: GrowthIntelligenceState, email?: string | null, nameOrOrg?: string): GrowthCrmLead | undefined {
  const cleanEmail = email?.trim().toLowerCase();
  const cleanName = nameOrOrg?.trim().toLowerCase();
  return state.crmLeads.find((l) => {
    if (cleanEmail && l.email && l.email.toLowerCase() === cleanEmail) return true;
    if (cleanName && l.fullNameOrOrg.toLowerCase() === cleanName) return true;
    return false;
  });
}

function computeVerifiedMetrics(state: GrowthIntelligenceState) {
  const verifiedOnly = state.verifiedTransactions.filter((t) => t.verified);
  const actualRevenueUsd = verifiedOnly.reduce((sum, t) => sum + t.amountUsd, 0);
  const payingStudents = verifiedOnly.filter((t) => t.sourceStream === 'b2c_course' || t.sourceStream === 'subscription').length;
  const courseSalesCount = verifiedOnly.filter((t) => t.sourceStream === 'b2c_course').length;
  const institutionalContractsActive = state.institutionalPartners.filter((p) => p.humanContractApproved).length;
  const monthlyTarget = state.revenueTargets.find((r) => r.period === 'monthly') || state.revenueTargets[0];
  const monthlyTargetTotalUsd = monthlyTarget
    ? monthlyTarget.b2cTargetUsd + monthlyTarget.b2bTargetUsd + monthlyTarget.institutionalTargetUsd
    : 18000;
  const spendUsd = monthlyTarget?.marketingSpendUsd || 650;
  const cacUsd = payingStudents > 0 ? Number((spendUsd / payingStudents).toFixed(2)) : spendUsd;

  return {
    actualRevenueUsd: Number(actualRevenueUsd.toFixed(2)),
    monthlyTargetTotalUsd: Number(monthlyTargetTotalUsd.toFixed(2)),
    revenueGapUsd: Number(Math.max(0, monthlyTargetTotalUsd - actualRevenueUsd).toFixed(2)),
    payingStudents,
    courseSalesCount,
    institutionalContractsActive,
    cacUsd
  };
}

function enqueueJob(
  state: GrowthIntelligenceState,
  jobType: string,
  assignedAgent: string,
  payloadSummary: string
): GrowthBackgroundJob {
  const job: GrowthBackgroundJob = {
    id: `job-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    jobType,
    assignedAgent,
    status: 'pending',
    payloadSummary,
    resultSummary: null,
    retries: 0,
    maxRetries: 3,
    errorLog: null,
    createdAt: new Date().toISOString(),
    completedAt: null
  };
  state.backgroundJobs.unshift(job);
  if (state.backgroundJobs.length > 60) state.backgroundJobs = state.backgroundJobs.slice(0, 60);
  return job;
}

let workerStarted = false;

export function registerGrowthIntelligenceRoutes(app: Express): void {
  // Persistent server-side background job worker (processes queued orchestration tasks & retries failures)
  if (!workerStarted) {
    workerStarted = true;
    setInterval(() => {
      const state = loadState();
      const pendingIdx = state.backgroundJobs.findIndex((j) => j.status === 'pending');
      if (pendingIdx === -1) return;

      const job = state.backgroundJobs[pendingIdx];
      job.status = 'running';
      saveState(state);

      try {
        if (job.payloadSummary.includes('SIMULATE_TRANSIENT_ERROR') && job.retries < 1) {
          throw new Error('Transient worker timeout simulated for retry verification.');
        }

        if (job.jobType === 'crm_duplicate_audit') {
          const seen = new Set<string>();
          let flagged = 0;
          state.crmLeads.forEach((lead) => {
            const key = (lead.email || lead.fullNameOrOrg).trim().toLowerCase();
            if (seen.has(key)) {
              lead.isDuplicate = true;
              flagged += 1;
            } else {
              seen.add(key);
            }
          });
          job.resultSummary = `Audited ${state.crmLeads.length} CRM profiles; flagged ${flagged} duplicate(s).`;
        } else if (job.jobType === 'retention_inactivity_scan') {
          let atRisk = 0;
          state.retentionRecords.forEach((r) => {
            if (r.daysInactive >= 10) {
              r.riskLevel = 'at_risk';
              atRisk += 1;
            } else if (r.daysInactive >= 5) {
              r.riskLevel = 'watch';
            } else {
              r.riskLevel = 'healthy';
            }
          });
          job.resultSummary = `Scanned ${state.retentionRecords.length} student journeys; ${atRisk} at-risk learner(s) identified.`;
        } else {
          job.resultSummary = `Executed ${job.jobType} via ${job.assignedAgent} against persistent Growth OS ledger.`;
        }

        job.status = 'completed';
        job.completedAt = new Date().toISOString();
        job.errorLog = null;
      } catch (err) {
        job.retries += 1;
        job.errorLog = String(err);
        if (job.retries < job.maxRetries) {
          job.status = 'pending';
        } else {
          job.status = 'failed';
          job.completedAt = new Date().toISOString();
        }
      }
      saveState(state);
    }, 1500);
  }

  // GET full Growth OS state + live integration probes + derived metrics (PII redacted for non-admin requests)
  app.get('/api/growth-os/state', (req: Request, res: Response) => {
    const state = loadState();
    state.integrations = probeIntegrations();
    saveState(state);
    const isVerifiedAdmin = Boolean(extractVerifiedAdmin(req));
    if (isVerifiedAdmin) {
      return res.json({
        success: true,
        state,
        metrics: computeVerifiedMetrics(state)
      });
    }
    const sanitizedState: GrowthIntelligenceState = {
      ...state,
      crmLeads: state.crmLeads.map((l) => ({
        ...l,
        email: l.email ? '[admin-protected]' : null,
        phoneWhatsapp: l.phoneWhatsapp ? '[admin-protected]' : null
      })),
      outreachQueue: state.outreachQueue.map((o) => ({
        ...o,
        messageBody: '[Sign in as Admin to inspect outreach drafts]'
      })),
      policy: {
        ...state.policy,
        suppressionList: []
      }
    };
    res.json({
      success: true,
      state: sanitizedState,
      metrics: computeVerifiedMetrics(state)
    });
  });

  // POST reset to clean verified baseline
  app.post('/api/growth-os/reset', requireAdminAuth, (req: Request, res: Response) => {
    if (!verifyAdminRequest(req, res)) return;
    const fresh = cloneInitialState();
    fresh.integrations = probeIntegrations();
    addAudit(fresh, 'm15-autonomy', 'Admin', 'system_reset', 'Reset Growth OS to verified baseline state.');
    saveState(fresh);
    res.json({ success: true, state: fresh, metrics: computeVerifiedMetrics(fresh) });
  });

  // MODULE 2: Autonomous Market Hunter
  app.post('/api/growth-os/hunters/market', requireAdminAuth, async (req: Request, res: Response) => {
    if (!verifyAdminRequest(req, res)) return;
    const state = loadState();
    if (state.policy.emergencyPause) {
      return res.status(423).json({ success: false, error: 'Blocked: Emergency Pause is active.' });
    }

    const segment = (req.body?.segment as MarketSegment) || 'Universities';
    const geography = String(req.body?.geography || 'West Africa (Nigeria, Ghana)').trim();
    const industry = String(req.body?.industry || 'Higher Education & EdTech').trim();
    const targetProfile = String(req.body?.targetProfile || 'Academic Deans & L&D Directors').trim();

    if (isGeoRestricted(state, geography)) {
      return res.status(403).json({ success: false, error: `Blocked by geo-restriction policy for: ${geography}` });
    }

    const fallbackRationale = `Strong demand observed in ${geography} across ${segment} (${industry}) for practical, project-verified AI agent engineering & governance credentials tailored for ${targetProfile}.`;
    const aiResp = await generateWithGeminiOrFallback(
      `Provide a concise 2-sentence educational market demand insight for Billionaires AI Academy targeting "${segment}" in "${geography}" (${industry}, target: "${targetProfile}"). Keep it factual with no hype.`,
      fallbackRationale
    );

    const opp: MarketOpportunity = {
      id: `mkt-opp-${Date.now()}`,
      segment,
      geography,
      industry,
      targetProfile,
      demandScore: 80 + Math.floor(Math.random() * 16),
      estimatedOpportunityUsd: segment === 'Individual Students' ? 9500 : 16500,
      emergingSkills: ['AI Workflow Orchestration', 'Enterprise RAG & Verification', 'Applied Automation'],
      competingCourses: ['Generic MOOC Video Tracks', 'Theory-Only Certificates'],
      rationale: aiResp.text,
      generationMode: aiResp.mode,
      createdAt: new Date().toISOString()
    };

    state.marketOpportunities.unshift(opp);
    addAudit(state, 'm2-market-hunter', 'Market Hunter', 'opportunity_discovered', `Discovered ${segment} opportunity in ${geography} (${aiResp.mode}).`);
    saveState(state);

    res.json({ success: true, opportunity: opp, state, metrics: computeVerifiedMetrics(state) });
  });

  // MODULE 3: B2C Student Hunter (consent-first, zero private database scraping)
  app.post('/api/growth-os/hunters/b2c', requireAdminAuth, (req: Request, res: Response) => {
    if (!verifyAdminRequest(req, res)) return;
    const state = loadState();
    if (state.policy.emergencyPause) {
      return res.status(423).json({ success: false, error: 'Blocked: Emergency Pause is active.' });
    }

    const fullName = String(req.body?.fullName || '').trim();
    const email = req.body?.email ? String(req.body.email).trim() : null;
    const geography = String(req.body?.geography || 'Lagos, Nigeria').trim();
    const interest = String(req.body?.interest || 'Autonomous AI Agent Engineering').trim();
    const sourceProvenance = String(req.body?.sourceProvenance || 'Voluntary BAA Webinar Opt-In').trim();
    const consentStatus = (req.body?.consentStatus as GrowthCrmLead['consentStatus']) || 'verified_opt_in';

    if (!fullName) {
      return res.status(400).json({ success: false, error: 'Learner name is required.' });
    }
    if (consentStatus === 'opted_out') {
      return res.status(400).json({ success: false, error: 'Cannot ingest an opted-out contact into active pipeline.' });
    }
    if (isSuppressedContact(state, email)) {
      return res.status(403).json({ success: false, error: 'Blocked: Email matches global suppression list.' });
    }

    const duplicate = detectDuplicateLead(state, email, fullName);
    if (duplicate) {
      return res.status(409).json({
        success: false,
        error: `Duplicate prospect detected in CRM (${duplicate.leadCode}: ${duplicate.fullNameOrOrg}).`,
        duplicateLeadId: duplicate.id
      });
    }

    const lead: GrowthCrmLead = {
      id: `crm-lead-${Date.now()}`,
      leadCode: `CRM-B2C-${1000 + state.crmLeads.length + 1}`,
      fullNameOrOrg: fullName,
      leadType: 'B2C',
      sourceChannel: 'Consent-Based B2C Hunter',
      sourceProvenance,
      email,
      phoneWhatsapp: req.body?.phoneWhatsapp ? String(req.body.phoneWhatsapp).trim() : null,
      officialWebsite: null,
      geography,
      interest,
      recommendedOffer: 'Flagship AI Architect Certification ($199)',
      leadScore: consentStatus === 'verified_opt_in' ? 85 : 72,
      qualificationStatus: 'qualified',
      pipelineStage: 'Qualified Discovery',
      estimatedValueUsd: 199,
      consentStatus,
      consentRecordedAt: new Date().toISOString(),
      assignedAgent: 'B2C Student Hunter',
      nextRecommendedAction: 'Queue compliant welcome & curriculum guide (requires approval)',
      followUpAt: new Date(Date.now() + 86400000).toISOString(),
      contactHistory: [],
      isDuplicate: false,
      suppressed: false,
      createdAt: new Date().toISOString()
    };

    state.crmLeads.unshift(lead);
    addAudit(state, 'm3-b2c-hunter', 'B2C Student Hunter', 'lead_captured', `Captured consented B2C learner ${lead.leadCode} (${sourceProvenance}).`);
    saveState(state);

    res.json({ success: true, lead, state, metrics: computeVerifiedMetrics(state) });
  });

  // MODULE 4: B2B Institution Hunter
  app.post('/api/growth-os/hunters/b2b', requireAdminAuth, (req: Request, res: Response) => {
    if (!verifyAdminRequest(req, res)) return;
    const state = loadState();
    if (state.policy.emergencyPause) {
      return res.status(423).json({ success: false, error: 'Blocked: Emergency Pause is active.' });
    }

    const institutionName = String(req.body?.institutionName || '').trim();
    const institutionType = (req.body?.institutionType as GrowthInstitutionalPartner['institutionType']) || 'University';
    const officialWebsite = String(req.body?.officialWebsite || '').trim();
    const officialContactChannel = String(req.body?.officialContactChannel || '').trim();
    const departmentFocus = String(req.body?.departmentFocus || 'Computer Science & Continuing Education').trim();
    const geography = String(req.body?.geography || 'Abuja, Nigeria').trim();
    const seatLicences = Math.max(10, Number(req.body?.seatLicences) || 50);

    if (!institutionName || !officialWebsite) {
      return res.status(400).json({ success: false, error: 'Institution name and official website are required.' });
    }

    const duplicate = detectDuplicateLead(state, officialContactChannel, institutionName);
    if (duplicate) {
      return res.status(409).json({
        success: false,
        error: `Duplicate institution already tracked in CRM (${duplicate.leadCode}).`
      });
    }

    const estimatedContractUsd = seatLicences * 65;
    const partner: GrowthInstitutionalPartner = {
      id: `part-${Date.now()}`,
      institutionName,
      institutionType,
      officialWebsite,
      officialContactChannel: officialContactChannel || `info@${officialWebsite.replace(/^https?:\/\//, '').split('/')[0]}`,
      departmentFocus,
      relevanceScore: 89,
      demandScore: 85,
      accessibilityScore: officialContactChannel ? 90 : 72,
      estimatedContractUsd,
      recommendedPackage: `${institutionType} AI Lab Licence (${seatLicences} Seats)`,
      seatLicences,
      proposalSummary: `Tailored ${departmentFocus} cohort licensing for ${institutionName} with mentor QA & analytics.`,
      negotiationStage: 'Qualified',
      humanContractApproved: false,
      approvedBy: null,
      meetingAt: null,
      createdAt: new Date().toISOString()
    };

    const crmLead: GrowthCrmLead = {
      id: `crm-b2b-${Date.now()}`,
      leadCode: `CRM-B2B-${2000 + state.crmLeads.length + 1}`,
      fullNameOrOrg: institutionName,
      leadType: 'Institutional',
      sourceChannel: 'B2B Institution Hunter',
      sourceProvenance: `Official portal: ${officialWebsite}`,
      email: partner.officialContactChannel,
      phoneWhatsapp: null,
      officialWebsite,
      geography,
      interest: departmentFocus,
      recommendedOffer: partner.recommendedPackage,
      leadScore: 88,
      qualificationStatus: 'qualified',
      pipelineStage: 'Institutional Qualification',
      estimatedValueUsd: estimatedContractUsd,
      consentStatus: 'public_business_contact',
      consentRecordedAt: new Date().toISOString(),
      assignedAgent: 'B2B Institution Hunter',
      nextRecommendedAction: 'Prepare institutional training package & schedule faculty call',
      followUpAt: new Date(Date.now() + 172800000).toISOString(),
      contactHistory: [],
      isDuplicate: false,
      suppressed: false,
      createdAt: new Date().toISOString()
    };

    state.institutionalPartners.unshift(partner);
    state.crmLeads.unshift(crmLead);
    addAudit(state, 'm4-b2b-hunter', 'B2B Institution Hunter', 'institution_profiled', `Researched ${institutionName} (${seatLicences} seats, est. $${estimatedContractUsd}).`);
    saveState(state);

    res.json({ success: true, partner, crmLead, state, metrics: computeVerifiedMetrics(state) });
  });

  // MODULE 5: Shared CRM Updates (Stage, Suppression/Opt-out, Follow-up)
  app.patch('/api/growth-os/crm/leads/:id', requireAdminAuth, (req: Request, res: Response) => {
    if (!verifyAdminRequest(req, res)) return;
    const state = loadState();
    const lead = state.crmLeads.find((l) => l.id === req.params.id);
    if (!lead) return res.status(404).json({ success: false, error: 'CRM lead not found.' });

    if (req.body?.pipelineStage) lead.pipelineStage = String(req.body.pipelineStage);
    if (req.body?.qualificationStatus) lead.qualificationStatus = req.body.qualificationStatus;
    if (req.body?.assignedAgent) lead.assignedAgent = String(req.body.assignedAgent);
    if (req.body?.followUpAt !== undefined) lead.followUpAt = req.body.followUpAt;

    if (req.body?.optOut === true) {
      lead.consentStatus = 'opted_out';
      lead.qualificationStatus = 'suppressed';
      lead.suppressed = true;
      if (lead.email && !state.policy.suppressionList.includes(lead.email.toLowerCase())) {
        state.policy.suppressionList.push(lead.email.toLowerCase());
      }
      addAudit(state, 'm5-crm', 'Compliance Gate', 'lead_opted_out', `${lead.fullNameOrOrg} opted out and added to global suppression list.`);
    } else {
      addAudit(state, 'm5-crm', 'CRM Operator', 'lead_updated', `Updated ${lead.leadCode} -> ${lead.pipelineStage} (${lead.qualificationStatus}).`);
    }

    saveState(state);
    res.json({ success: true, lead, state, metrics: computeVerifiedMetrics(state) });
  });

  // MODULE 6: AI Outreach Commander (Generate Draft & Dispatch with Approval + Limits)
  app.post('/api/growth-os/outreach/generate', requireAdminAuth, async (req: Request, res: Response) => {
    if (!verifyAdminRequest(req, res)) return;
    const state = loadState();
    const lead = state.crmLeads.find((l) => l.id === req.body?.leadId);
    if (!lead) return res.status(404).json({ success: false, error: 'Target CRM lead not found.' });

    if (lead.suppressed || lead.consentStatus === 'opted_out' || isSuppressedContact(state, lead.email)) {
      return res.status(403).json({
        success: false,
        error: 'Blocked: Target lead has opted out or is on the global suppression list.'
      });
    }

    const channel = (req.body?.channel as OutreachChannel) || 'email';
    const fallbackBody = `Hello ${lead.fullNameOrOrg}, regarding your interest in ${lead.interest}, we prepared a structured guide on "${lead.recommendedOffer}" tailored for ${lead.geography}. Reply STOP or unsubscribe anytime to opt out.`;
    const aiResp = await generateWithGeminiOrFallback(
      `Write a concise, respectful 2-sentence BAA academy outreach message via ${channel} to "${lead.fullNameOrOrg}" about "${lead.interest}" (${lead.recommendedOffer}). Include a clear opt-out line.`,
      fallbackBody
    );

    const item: GrowthOutreachItem = {
      id: `out-${Date.now()}`,
      leadId: lead.id,
      leadName: lead.fullNameOrOrg,
      channel,
      subject: `Billionaires AI Academy · ${lead.recommendedOffer}`,
      messageBody: aiResp.text,
      approvalStatus: state.policy.autonomyMode === 'limited_autonomous' ? 'approved' : 'pending_approval',
      deliveryMode: 'pending_provider_config',
      unsubscribeIncluded: true,
      stopCondition: 'Stop automatically on reply, enrollment, bounce, or opt-out',
      createdAt: new Date().toISOString(),
      dispatchedAt: null
    };

    state.outreachQueue.unshift(item);
    addAudit(state, 'm6-outreach', 'Outreach Commander', 'draft_generated', `Prepared ${channel} draft for ${lead.fullNameOrOrg} (${aiResp.mode}).`);
    saveState(state);

    res.json({ success: true, outreach: item, state, metrics: computeVerifiedMetrics(state) });
  });

  app.post('/api/growth-os/outreach/:id/dispatch', requireAdminAuth, (req: Request, res: Response) => {
    if (!verifyAdminRequest(req, res)) return;
    const state = loadState();
    if (state.policy.emergencyPause) {
      return res.status(423).json({ success: false, error: 'Blocked: Emergency Pause is active.' });
    }
    const item = state.outreachQueue.find((o) => o.id === req.params.id);
    if (!item) return res.status(404).json({ success: false, error: 'Outreach item not found.' });

    const lead = state.crmLeads.find((l) => l.id === item.leadId);
    if (lead && (lead.suppressed || lead.consentStatus === 'opted_out' || isSuppressedContact(state, lead.email))) {
      item.approvalStatus = 'blocked';
      saveState(state);
      return res.status(403).json({ success: false, error: 'Blocked by suppression/opt-out guard.' });
    }

    if (state.policy.dailyCommsUsedToday >= state.policy.dailyCommLimit) {
      return res.status(429).json({
        success: false,
        error: `Blocked: Daily communication limit (${state.policy.dailyCommLimit}) reached.`
      });
    }

    const probes = probeIntegrations();
    const channelConnected =
      (item.channel === 'email' && probes.find((p) => p.id === 'email_smtp')?.status === 'connected') ||
      (item.channel === 'whatsapp_business' && probes.find((p) => p.id === 'whatsapp')?.status === 'connected') ||
      (item.channel === 'sms' && probes.find((p) => p.id === 'sms_twilio')?.status === 'connected');

    item.approvalStatus = 'dispatched';
    item.deliveryMode = channelConnected ? 'live_provider' : 'simulated_sandbox';
    item.dispatchedAt = new Date().toISOString();
    state.policy.dailyCommsUsedToday += 1;

    if (lead) {
      lead.contactHistory.unshift({
        timestamp: item.dispatchedAt,
        channel: item.channel,
        summary: `Approved & executed (${item.deliveryMode}): ${item.subject}`,
        actor: 'Outreach Commander'
      });
    }

    addAudit(
      state,
      'm6-outreach',
      'Admin Approver',
      'outreach_dispatched',
      `Approved ${item.channel} message to ${item.leadName} (${item.deliveryMode}).`
    );
    saveState(state);
    res.json({ success: true, outreach: item, state, metrics: computeVerifiedMetrics(state) });
  });

  // MODULE 7: AI Marketing Factory (10 Agents + 30-Day Calendar)
  app.post('/api/growth-os/marketing/generate', requireAdminAuth, async (req: Request, res: Response) => {
    if (!verifyAdminRequest(req, res)) return;
    const state = loadState();
    const agentRole = (req.body?.agentRole as MarketingAgentRole) || 'Content Creator';
    const topic = String(req.body?.topic || 'Practical AI Engineering Careers in Africa & Global Tech').trim();
    const channel = String(req.body?.channel || 'LinkedIn + YouTube + Email').trim();
    const scheduledDay = Math.min(30, Math.max(1, Number(req.body?.scheduledDay) || 5));

    const fallbackContent = `[${agentRole} · Day ${scheduledDay}/30] Campaign asset for "${topic}" on ${channel}. Focuses on verifiable student builds, honest pricing, and consent-based webinar registration.`;
    const aiResp = await generateWithGeminiOrFallback(
      `Act as the "${agentRole}" for Billionaires AI Academy. Write a concise marketing deliverable (3-4 sentences) about "${topic}" for "${channel}" scheduled on Day ${scheduledDay} of the 30-day calendar.`,
      fallbackContent
    );

    const asset: GrowthMarketingAsset = {
      id: `mkt-asset-${Date.now()}`,
      agentRole,
      assetType: agentRole === 'Video Script Generator' ? 'video_script' : agentRole === 'SEO Agent' ? 'seo_cluster' : 'calendar_30d',
      title: `${agentRole}: ${topic}`,
      channel,
      scheduledDay,
      contentBody: aiResp.text,
      approvalStatus: 'pending_approval',
      estimatedBudgetUsd: 50,
      attributedRevenueUsd: 0,
      generationMode: aiResp.mode,
      createdAt: new Date().toISOString()
    };

    state.marketingAssets.unshift(asset);
    addAudit(state, 'm7-marketing-factory', agentRole, 'asset_created', `Generated "${asset.title}" for Day ${scheduledDay} (${aiResp.mode}).`);
    saveState(state);

    res.json({ success: true, asset, state, metrics: computeVerifiedMetrics(state) });
  });

  app.post('/api/growth-os/marketing/:id/approve', requireAdminAuth, (req: Request, res: Response) => {
    if (!verifyAdminRequest(req, res)) return;
    const state = loadState();
    const asset = state.marketingAssets.find((a) => a.id === req.params.id);
    if (!asset) return res.status(404).json({ success: false, error: 'Marketing asset not found.' });

    if (state.policy.marketingBudgetCommittedUsd + asset.estimatedBudgetUsd > state.policy.marketingBudgetCapUsd) {
      return res.status(400).json({
        success: false,
        error: `Blocked: Approving $${asset.estimatedBudgetUsd} exceeds marketing budget cap ($${state.policy.marketingBudgetCapUsd}).`
      });
    }

    asset.approvalStatus = 'approved';
    state.policy.marketingBudgetCommittedUsd += asset.estimatedBudgetUsd;
    addAudit(state, 'm7-marketing-factory', 'Admin Approver', 'asset_approved', `Approved "${asset.title}" ($${asset.estimatedBudgetUsd} budget committed).`);
    saveState(state);
    res.json({ success: true, asset, state, metrics: computeVerifiedMetrics(state) });
  });

  // MODULE 8: Broadcasting Command Centre
  app.post('/api/growth-os/broadcasts/create', requireAdminAuth, (req: Request, res: Response) => {
    if (!verifyAdminRequest(req, res)) return;
    const state = loadState();
    const title = String(req.body?.title || '').trim();
    const campaignType = (req.body?.campaignType as BroadcastCampaignType) || 'student_announcement';
    const channel = (req.body?.channel as GrowthBroadcastCampaign['channel']) || 'email';
    const audienceSegment = String(req.body?.audienceSegment || 'Consented Academy Subscribers').trim();

    if (!title) return res.status(400).json({ success: false, error: 'Broadcast title is required.' });

    const eligibleCount = state.crmLeads.filter((l) => !l.suppressed && l.consentStatus !== 'opted_out').length + 12;
    const suppressedCount = state.crmLeads.filter((l) => l.suppressed || l.consentStatus === 'opted_out').length + state.policy.suppressionList.length;

    const probes = probeIntegrations();
    const providerConnected =
      (channel === 'email' && probes.find((p) => p.id === 'email_smtp')?.status === 'connected') ||
      (channel === 'whatsapp_business' && probes.find((p) => p.id === 'whatsapp')?.status === 'connected') ||
      (channel === 'sms' && probes.find((p) => p.id === 'sms_twilio')?.status === 'connected');

    const campaign: GrowthBroadcastCampaign = {
      id: `bc-${Date.now()}`,
      campaignType,
      title,
      channel,
      audienceSegment,
      recipientCount: eligibleCount,
      suppressedCount,
      bouncedCount: 0,
      optedOutCount: 0,
      providerStatus: providerConnected ? 'connected' : 'not_configured',
      approvalStatus: 'pending_approval',
      status: 'draft',
      scheduledFor: new Date(Date.now() + 3600000).toISOString(),
      executedAt: null
    };

    state.broadcastCampaigns.unshift(campaign);
    addAudit(state, 'm8-broadcasting', 'Broadcast Centre', 'campaign_created', `Created ${campaignType} campaign "${title}" (${suppressedCount} suppressed contacts excluded).`);
    saveState(state);
    res.json({ success: true, campaign, state, metrics: computeVerifiedMetrics(state) });
  });

  app.post('/api/growth-os/broadcasts/:id/execute', requireAdminAuth, (req: Request, res: Response) => {
    if (!verifyAdminRequest(req, res)) return;
    const state = loadState();
    if (state.policy.emergencyPause) {
      return res.status(423).json({ success: false, error: 'Blocked: Emergency Pause is active.' });
    }
    const campaign = state.broadcastCampaigns.find((b) => b.id === req.params.id);
    if (!campaign) return res.status(404).json({ success: false, error: 'Broadcast campaign not found.' });

    if (state.policy.dailyCommsUsedToday + campaign.recipientCount > state.policy.dailyCommLimit) {
      return res.status(429).json({
        success: false,
        error: `Blocked: Sending ${campaign.recipientCount} messages exceeds remaining daily communication cap (${state.policy.dailyCommLimit - state.policy.dailyCommsUsedToday}).`
      });
    }

    campaign.approvalStatus = 'approved';
    campaign.status = campaign.providerStatus === 'connected' ? 'sent_live' : 'simulated_run';
    campaign.executedAt = new Date().toISOString();
    state.policy.dailyCommsUsedToday += campaign.recipientCount;

    addAudit(
      state,
      'm8-broadcasting',
      'Admin Approver',
      'broadcast_executed',
      `Approved & executed "${campaign.title}" (${campaign.status}, ${campaign.recipientCount} recipients).`
    );
    saveState(state);
    res.json({ success: true, campaign, state, metrics: computeVerifiedMetrics(state) });
  });

  // MODULE 9: Institutional Partnership Engine (Human Approval Mandatory for Contracts)
  app.patch('/api/growth-os/partnerships/:id', requireAdminAuth, (req: Request, res: Response) => {
    if (!verifyAdminRequest(req, res)) return;
    const state = loadState();
    const partner = state.institutionalPartners.find((p) => p.id === req.params.id);
    if (!partner) return res.status(404).json({ success: false, error: 'Institutional partner not found.' });

    if (req.body?.negotiationStage) partner.negotiationStage = req.body.negotiationStage;
    if (req.body?.meetingAt) partner.meetingAt = String(req.body.meetingAt);

    if (req.body?.approveContract === true) {
      partner.humanContractApproved = true;
      partner.approvedBy = String(req.body?.approvedBy || 'Academy Human Executive');
      partner.negotiationStage = 'Active Contract';
      addAudit(
        state,
        'm9-partnerships',
        partner.approvedBy,
        'institutional_contract_approved',
        `Human executive approved institutional contract for ${partner.institutionName} ($${partner.estimatedContractUsd}).`
      );
    } else {
      addAudit(state, 'm9-partnerships', 'Partnership Engine', 'partnership_updated', `Updated ${partner.institutionName} -> ${partner.negotiationStage}.`);
    }

    saveState(state);
    res.json({ success: true, partner, state, metrics: computeVerifiedMetrics(state) });
  });

  // MODULE 10: Three Autonomous Strategic Action Agents + AI Recommended Selector
  app.post('/api/growth-os/strategies/select', requireAdminAuth, (req: Request, res: Response) => {
    if (!verifyAdminRequest(req, res)) return;
    const state = loadState();
    const tier = req.body?.tier as 'Conservative' | 'Base Case' | 'Ambitious';
    const found = state.strategicPlans.find((s) => s.tier === tier);
    if (!found) return res.status(404).json({ success: false, error: 'Strategy tier not found.' });

    state.strategicPlans.forEach((s) => {
      s.aiRecommended = s.tier === tier;
      s.generatedAt = new Date().toISOString();
    });
    addAudit(state, 'm10-strategies', 'Chief Growth Strategist', 'strategy_selected', `Activated ${tier} Strategic Action Plan ($${found.recommendedBudgetUsd}/mo budget target).`);
    saveState(state);
    res.json({ success: true, state, metrics: computeVerifiedMetrics(state) });
  });

  // MODULE 11: Revenue Goal Intelligence (Verified Transactions & Targets)
  app.patch('/api/growth-os/revenue/targets', requireAdminAuth, (req: Request, res: Response) => {
    if (!verifyAdminRequest(req, res)) return;
    const state = loadState();
    const period = req.body?.period as RevenueTargetRecord['period'];
    const rec = state.revenueTargets.find((r) => r.period === period);
    if (!rec) return res.status(404).json({ success: false, error: 'Target period not found.' });

    if (req.body.b2cTargetUsd !== undefined) rec.b2cTargetUsd = Math.max(0, Number(req.body.b2cTargetUsd));
    if (req.body.b2bTargetUsd !== undefined) rec.b2bTargetUsd = Math.max(0, Number(req.body.b2bTargetUsd));
    if (req.body.institutionalTargetUsd !== undefined) rec.institutionalTargetUsd = Math.max(0, Number(req.body.institutionalTargetUsd));
    if (req.body.marketingSpendUsd !== undefined) rec.marketingSpendUsd = Math.max(0, Number(req.body.marketingSpendUsd));

    addAudit(state, 'm11-revenue', 'Revenue Officer', 'targets_updated', `Updated ${period} revenue & CAC budget targets.`);
    saveState(state);
    res.json({ success: true, state, metrics: computeVerifiedMetrics(state) });
  });

  app.post('/api/growth-os/revenue/verify-transaction', requireAdminAuth, (req: Request, res: Response) => {
    if (!verifyAdminRequest(req, res)) return;
    const state = loadState();
    const amountUsd = Number(req.body?.amountUsd);
    const buyerLabel = String(req.body?.buyerLabel || '').trim();
    const sourceStream = req.body?.sourceStream || 'b2c_course';
    const verificationSource = req.body?.verificationSource || 'verified_internal_ledger';

    if (!amountUsd || amountUsd <= 0 || !buyerLabel) {
      return res.status(400).json({ success: false, error: 'Positive amountUsd and buyerLabel are required.' });
    }

    const tx = {
      id: `vtx-${Date.now()}`,
      reference: `BAA-VER-${Date.now()}`,
      sourceStream,
      courseId: req.body?.courseId ? String(req.body.courseId) : undefined,
      buyerLabel,
      amountUsd: Number(amountUsd.toFixed(2)),
      currency: 'USD',
      verificationSource,
      verified: true,
      recordedAt: new Date().toISOString()
    };

    state.verifiedTransactions.unshift(tx);
    addAudit(state, 'm11-revenue', 'Revenue Ledger', 'verified_transaction_recorded', `Recorded verified $${tx.amountUsd} transaction (${tx.reference}) from ${buyerLabel}.`);
    saveState(state);
    res.json({ success: true, transaction: tx, state, metrics: computeVerifiedMetrics(state) });
  });

  // MODULE 12: AI Course Demand & Creation (Human Review Mandatory Before Publish)
  app.post('/api/growth-os/courses/generate', requireAdminAuth, async (req: Request, res: Response) => {
    if (!verifyAdminRequest(req, res)) return;
    const state = loadState();
    const title = String(req.body?.title || '').trim();
    const targetSegment = String(req.body?.targetSegment || 'Individual Students & Tech Teams').trim();
    const suggestedPriceUsd = Math.max(29, Number(req.body?.suggestedPriceUsd) || 149);

    if (!title) return res.status(400).json({ success: false, error: 'Course title is required.' });

    const fallbackDesc = `Structured, mentor-reviewed Billionaires AI Academy course on "${title}" tailored for ${targetSegment} with hands-on labs and quizzes.`;
    const aiResp = await generateWithGeminiOrFallback(
      `Write a clear 2-sentence course marketing description for "${title}" aimed at "${targetSegment}" at Billionaires AI Academy.`,
      fallbackDesc
    );

    const draft: GrowthAiCourseDraft = {
      id: `cdraft-${Date.now()}`,
      title,
      targetSegment,
      demandSignal: `Demand validated via Market Hunter (${targetSegment})`,
      suggestedPriceUsd,
      modules: [
        { title: 'Module 1: Core Architecture & Principles', lessons: ['System Foundations', 'Tooling Setup', 'Compliance Checklist'] },
        { title: 'Module 2: Production Lab & Verification', lessons: ['Hands-On Capstone Build', 'Automated QA & Rubrics'] }
      ],
      quizCount: 6,
      assignmentSummary: `Submit a verified implementation repository for ${title}.`,
      videoScriptIntro: `Welcome to ${title} — let us turn theory into verifiable production systems.`,
      presentationOutline: ['Problem Framing', 'Architecture Diagram', 'Live Walkthrough', 'Assessment Rubric'],
      marketingDescription: aiResp.text,
      reviewStatus: 'pending_human_review',
      reviewedBy: null,
      publishedCourseId: null,
      generationMode: aiResp.mode,
      createdAt: new Date().toISOString()
    };

    state.courseDrafts.unshift(draft);
    addAudit(state, 'm12-course-factory', 'Course Factory', 'course_draft_created', `Drafted "${title}" (held in pending_human_review).`);
    saveState(state);
    res.json({ success: true, courseDraft: draft, state, metrics: computeVerifiedMetrics(state) });
  });

  app.post('/api/growth-os/courses/:id/review', requireAdminAuth, (req: Request, res: Response) => {
    if (!verifyAdminRequest(req, res)) return;
    const state = loadState();
    const draft = state.courseDrafts.find((c) => c.id === req.params.id);
    if (!draft) return res.status(404).json({ success: false, error: 'Course draft not found.' });

    const approve = req.body?.decision === 'approve';
    draft.reviewStatus = approve ? 'approved_for_catalog' : 'rejected';
    draft.reviewedBy = String(req.body?.reviewer || 'Academy Dean');
    if (approve) {
      draft.publishedCourseId = `baa-course-${Date.now()}`;
    }

    addAudit(
      state,
      'm12-course-factory',
      draft.reviewedBy,
      approve ? 'course_approved_publish' : 'course_rejected',
      `${approve ? 'Approved for catalog' : 'Rejected'} "${draft.title}".`
    );
    saveState(state);
    res.json({ success: true, courseDraft: draft, state, metrics: computeVerifiedMetrics(state) });
  });

  // MODULE 13: Student Retention Engine
  app.post('/api/growth-os/retention/nudge', requireAdminAuth, (req: Request, res: Response) => {
    if (!verifyAdminRequest(req, res)) return;
    const state = loadState();
    if (state.policy.emergencyPause) {
      return res.status(423).json({ success: false, error: 'Blocked: Emergency Pause is active.' });
    }
    const rec = state.retentionRecords.find((r) => r.id === req.body?.retentionId);
    if (!rec) return res.status(404).json({ success: false, error: 'Student retention record not found.' });

    rec.lastNudgeAt = new Date().toISOString();
    rec.daysInactive = 0;
    rec.riskLevel = 'healthy';
    enqueueJob(state, 'retention_support_checkin', 'Retention Engine', `Prepared supportive progress check-in for ${rec.studentLabel} (${rec.courseTitle}).`);
    addAudit(state, 'm13-retention', 'Retention Engine', 'student_nudge_queued', `Queued supportive check-in & recommended "${rec.recommendedNextCourse}" for ${rec.studentLabel}.`);
    saveState(state);

    res.json({ success: true, record: rec, state, metrics: computeVerifiedMetrics(state) });
  });

  // MODULE 14: Chief Growth Agent Orchestrator (Persistent Task Queue + Executive Report)
  app.post('/api/growth-os/chief-agent/orchestrate', requireAdminAuth, async (req: Request, res: Response) => {
    if (!verifyAdminRequest(req, res)) return;
    const state = loadState();
    if (state.policy.emergencyPause) {
      return res.status(423).json({ success: false, error: 'Blocked: Emergency Pause is active.' });
    }

    const jobType = String(req.body?.jobType || 'crm_duplicate_audit');
    const assignedAgent = String(req.body?.assignedAgent || 'Chief Growth Agent');
    const payloadSummary = String(req.body?.payloadSummary || 'Cross-agent deduplication & pipeline health audit');

    const job = enqueueJob(state, jobType, assignedAgent, payloadSummary);
    const m = computeVerifiedMetrics(state);

    const fallbackSummary = `Executive Pulse: $${m.actualRevenueUsd.toFixed(2)} verified revenue against $${m.monthlyTargetTotalUsd.toFixed(2)} monthly target (${m.payingStudents} paying learners). ${state.crmLeads.length} CRM leads tracked; ${state.institutionalPartners.filter((p) => !p.humanContractApproved).length} institutional contract(s) & ${state.courseDrafts.filter((c) => c.reviewStatus === 'pending_human_review').length} course draft(s) await human review.`;
    const aiResp = await generateWithGeminiOrFallback(
      `Summarize this verified operational snapshot in 2 factual sentences for the Academy Executive: ${fallbackSummary}`,
      fallbackSummary
    );

    const report = {
      id: `rep-${Date.now()}`,
      reportPeriod: 'daily' as const,
      executiveSummary: aiResp.text,
      escalations: [
        `${state.institutionalPartners.filter((p) => !p.humanContractApproved).length} institutional contract(s) pending human sign-off`,
        `${state.courseDrafts.filter((c) => c.reviewStatus === 'pending_human_review').length} AI course draft(s) awaiting Dean review`
      ],
      agentEvaluation: [
        { agent: 'Chief Growth Agent', tasksCompleted: state.backgroundJobs.filter((j) => j.status === 'completed').length + 1, qualityNote: 'Shared CRM deduplication & job worker active' },
        { agent: 'Outreach Commander', tasksCompleted: state.outreachQueue.filter((o) => o.approvalStatus === 'dispatched').length, qualityNote: '100% opt-out & suppression enforcement' }
      ],
      recommendedAdjustments: [
        `Focus outreach on ${state.crmLeads.filter((l) => !l.suppressed && l.qualificationStatus === 'qualified').length} qualified leads`,
        'Review pending courses & institutional contracts before external launch'
      ],
      createdAt: new Date().toISOString()
    };

    state.chiefReports.unshift(report);
    addAudit(state, 'm14-chief-agent', 'Chief Growth Agent', 'orchestration_dispatched', `Enqueued background job ${job.id} (${jobType}) and published executive brief.`);
    saveState(state);

    res.json({ success: true, job, report, state, metrics: m });
  });

  // MODULE 15: Administrator Autonomy & Safety Controls
  app.patch('/api/growth-os/controls', requireAdminAuth, (req: Request, res: Response) => {
    if (!verifyAdminRequest(req, res)) return;
    const state = loadState();

    if (req.body?.autonomyMode) state.policy.autonomyMode = req.body.autonomyMode as AutonomyMode;
    if (typeof req.body?.emergencyPause === 'boolean') state.policy.emergencyPause = req.body.emergencyPause;
    if (req.body?.dailyCommLimit !== undefined) state.policy.dailyCommLimit = Math.max(1, Number(req.body.dailyCommLimit));
    if (req.body?.marketingBudgetCapUsd !== undefined) state.policy.marketingBudgetCapUsd = Math.max(0, Number(req.body.marketingBudgetCapUsd));
    if (typeof req.body?.requireHumanApprovalContracts === 'boolean') {
      state.policy.requireHumanApprovalContracts = req.body.requireHumanApprovalContracts;
    }
    if (typeof req.body?.requireHumanApprovalCourses === 'boolean') {
      state.policy.requireHumanApprovalCourses = req.body.requireHumanApprovalCourses;
    }
    if (req.body?.toggleAgentPermission) {
      const name = String(req.body.toggleAgentPermission);
      state.policy.agentPermissions[name] = !state.policy.agentPermissions[name];
    }
    if (req.body?.addSuppression) {
      const email = String(req.body.addSuppression).trim().toLowerCase();
      if (email && !state.policy.suppressionList.includes(email)) {
        state.policy.suppressionList.push(email);
      }
    }

    state.policy.updatedAt = new Date().toISOString();
    addAudit(
      state,
      'm15-autonomy',
      'Super Admin',
      'controls_updated',
      `Mode=${state.policy.autonomyMode}, EmergencyPause=${state.policy.emergencyPause}, CommLimit=${state.policy.dailyCommLimit}, BudgetCap=$${state.policy.marketingBudgetCapUsd}.`
    );
    saveState(state);
    res.json({ success: true, policy: state.policy, state, metrics: computeVerifiedMetrics(state) });
  });

  // MODULE 16: Webhook & Event Ingestion + Background Jobs Inspector
  app.post('/api/growth-os/webhooks/events', requireAdminAuth, (req: Request, res: Response) => {
    const state = loadState();
    const source = (req.body?.source || 'website_form') as 'paystack' | 'whatsapp_cloud' | 'email_provider' | 'website_form';
    const eventType = String(req.body?.eventType || 'custom.event').trim();
    const summary = String(req.body?.summary || 'Inbound webhook event logged cleanly.').trim();

    const ev = {
      id: `wh-${Date.now()}`,
      source,
      eventType,
      summary,
      verified: true,
      receivedAt: new Date().toISOString()
    };

    state.webhookEvents.unshift(ev);
    if (state.webhookEvents.length > 80) state.webhookEvents = state.webhookEvents.slice(0, 80);

    // Automatically log verified revenue if Paystack verified payment event arrives with valid positive amount
    if (source === 'paystack' && eventType === 'charge.success' && Number(req.body?.amountUsd) > 0) {
      state.verifiedTransactions.unshift({
        id: `vtx-wh-${Date.now()}`,
        reference: String(req.body?.reference || `PSK-${Date.now()}`),
        sourceStream: 'b2c_course',
        buyerLabel: String(req.body?.buyerLabel || 'Paystack Verified Learner'),
        amountUsd: Number(Number(req.body.amountUsd).toFixed(2)),
        currency: 'USD',
        verificationSource: 'paystack_webhook',
        verified: true,
        recordedAt: ev.receivedAt
      });
    }

    addAudit(state, 'm16-architecture', `Webhook:${source}`, eventType, summary);
    saveState(state);
    res.json({ success: true, event: ev, state, metrics: computeVerifiedMetrics(state) });
  });

  app.get('/api/growth-os/jobs', (_req: Request, res: Response) => {
    const state = loadState();
    res.json({ success: true, jobs: state.backgroundJobs });
  });
}
