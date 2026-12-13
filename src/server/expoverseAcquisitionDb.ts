import crypto from 'crypto';
import type { DatabaseSync } from 'node:sqlite';
import {
  ACQUISITION_EXHIBITOR_INDUSTRIES,
  ACQUISITION_SPONSOR_SECTORS,
  SIX_ACQUISITION_AGENTS_SEED
} from '../data/expoverseAcquisitionCatalog';
import {
  isGeminiConfigured,
  isPaystackConfigured,
  sanitizeAssetOrExternalUrl
} from './adminAuthHelper';
import {
  createExpoverseDbBackup,
  getExpoverseDb,
  getOptOutEmails,
  getOwnerOverviewSnapshot,
  listGlobalProgrammes
} from './expoverseDb';
import type {
  AcquisitionAgentId,
  AcquisitionAgentProfile,
  AcquisitionAuditEntry,
  AcquisitionCampaignPlan,
  AcquisitionJobRun,
  AcquisitionPipelineStage,
  AcquisitionProspect,
  AcquisitionProspectKind,
  ConsentSuppressionEntry,
  CurationScoreBreakdown,
  DiscoverySourceMethod,
  GlobalAcquisitionOverview,
  OutreachCommunicationType,
  OutreachDraftRecord,
  ParticipantAcquisitionProfile,
  ParticipantAudienceRole,
  PipelineTransitionRecord,
  ProgrammeGapReportItem,
  ProspectVerificationStatus,
  SponsorCommercialRecord,
  SponsorshipPackageType
} from '../types/expoverseAcquisition';

let acqSchemaInitializedForDb: DatabaseSync | null = null;

export function normalizeOrgKey(name: string): string {
  return name
    .toLowerCase()
    .replace(/\b(ltd|llc|inc|corp|corporation|limited|plc|gmbh|group|technologies|tech)\b/g, ' ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .replace(/\s+/g, '-');
}

export function normalizeDomain(websiteUrl: string): string {
  const cleaned = sanitizeAssetOrExternalUrl(websiteUrl, false);
  if (!cleaned) return '';
  try {
    const host = new URL(cleaned).hostname.toLowerCase();
    return host.replace(/^www\./, '');
  } catch {
    return '';
  }
}

export function resetAcquisitionSchemaState(): void {
  acqSchemaInitializedForDb = null;
}

function getAcqDb(): DatabaseSync {
  const db = getExpoverseDb();
  if (acqSchemaInitializedForDb === db) {
    return db;
  }

  const hasAcqTable = db
    .prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='acq_agents'")
    .get();
  if (!hasAcqTable) {
    createExpoverseDbBackup('pre_phase2_acquisition_migration');
  }

  initAcquisitionSchemaAndSeedAgents(db);
  acqSchemaInitializedForDb = db;
  return db;
}

function initAcquisitionSchemaAndSeedAgents(db: DatabaseSync): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS acq_agents (
      id TEXT PRIMARY KEY,
      code_name TEXT NOT NULL,
      title TEXT NOT NULL,
      responsibilities_json TEXT NOT NULL,
      permitted_actions_json TEXT NOT NULL,
      approval_requirements TEXT NOT NULL,
      paused INTEGER NOT NULL DEFAULT 0,
      health_status TEXT NOT NULL DEFAULT 'healthy',
      last_run_at TEXT,
      next_run_at TEXT,
      tasks_completed INTEGER NOT NULL DEFAULT 0,
      tasks_failed INTEGER NOT NULL DEFAULT 0,
      total_api_calls INTEGER NOT NULL DEFAULT 0,
      total_input_tokens INTEGER NOT NULL DEFAULT 0,
      total_output_tokens INTEGER NOT NULL DEFAULT 0,
      tracked_cost_usd REAL NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS acq_prospects (
      id TEXT PRIMARY KEY,
      prospect_kind TEXT NOT NULL,
      organization_name TEXT NOT NULL,
      normalized_org_key TEXT NOT NULL,
      website_url TEXT NOT NULL DEFAULT '',
      normalized_domain TEXT NOT NULL DEFAULT '',
      country TEXT NOT NULL DEFAULT '',
      city_or_location TEXT NOT NULL DEFAULT '',
      industry_or_category TEXT NOT NULL DEFAULT '',
      products_or_services TEXT NOT NULL DEFAULT '',
      research_or_focus_area TEXT NOT NULL DEFAULT '',
      public_contact_channel TEXT NOT NULL DEFAULT '',
      source_urls_json TEXT NOT NULL DEFAULT '[]',
      discovery_method TEXT NOT NULL,
      discovered_at TEXT NOT NULL,
      matched_programme_slugs_json TEXT NOT NULL DEFAULT '[]',
      suggested_booth_category TEXT NOT NULL DEFAULT '',
      sponsorship_fit_type TEXT NOT NULL DEFAULT '',
      suitability_assessment TEXT NOT NULL DEFAULT '',
      verification_status TEXT NOT NULL DEFAULT 'unverified',
      curation_scores_json TEXT NOT NULL,
      pipeline_stage TEXT NOT NULL DEFAULT 'DISCOVERED',
      duplicate_of_prospect_id TEXT,
      appeal_status TEXT NOT NULL DEFAULT 'none',
      appeal_note TEXT NOT NULL DEFAULT '',
      consent_status TEXT NOT NULL DEFAULT 'pending_outreach_consent',
      retention_expires_at TEXT NOT NULL,
      created_by_agent TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_acq_prospects_orgkey ON acq_prospects(normalized_org_key);
    CREATE INDEX IF NOT EXISTS idx_acq_prospects_domain ON acq_prospects(normalized_domain);
    CREATE INDEX IF NOT EXISTS idx_acq_prospects_stage ON acq_prospects(pipeline_stage);
    CREATE INDEX IF NOT EXISTS idx_acq_prospects_kind ON acq_prospects(prospect_kind);

    CREATE TABLE IF NOT EXISTS acq_pipeline_transitions (
      id TEXT PRIMARY KEY,
      prospect_id TEXT NOT NULL,
      from_stage TEXT NOT NULL,
      to_stage TEXT NOT NULL,
      actor TEXT NOT NULL,
      actor_type TEXT NOT NULL,
      reason TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (prospect_id) REFERENCES acq_prospects(id) ON DELETE CASCADE
    );
    CREATE INDEX IF NOT EXISTS idx_acq_transitions_prospect ON acq_pipeline_transitions(prospect_id);

    CREATE TABLE IF NOT EXISTS acq_sponsor_records (
      id TEXT PRIMARY KEY,
      prospect_id TEXT NOT NULL,
      organization_name TEXT NOT NULL,
      sponsor_sector_category TEXT NOT NULL,
      recommended_tier TEXT NOT NULL,
      target_programme_slug TEXT NOT NULL DEFAULT '',
      fit_assessment TEXT NOT NULL DEFAULT '',
      proposed_scope_summary TEXT NOT NULL DEFAULT '',
      approval_status TEXT NOT NULL DEFAULT 'pending_owner',
      agreement_status TEXT NOT NULL DEFAULT 'prospect_only',
      invoice_status TEXT NOT NULL DEFAULT 'not_issued',
      contracted_amount_usd REAL NOT NULL DEFAULT 0,
      paid_amount_usd REAL NOT NULL DEFAULT 0,
      meeting_scheduled_at TEXT,
      agreement_reference TEXT NOT NULL DEFAULT '',
      owner_notes TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (prospect_id) REFERENCES acq_prospects(id) ON DELETE CASCADE
    );
    CREATE INDEX IF NOT EXISTS idx_acq_sponsors_prospect ON acq_sponsor_records(prospect_id);

    CREATE TABLE IF NOT EXISTS acq_participant_profiles (
      id TEXT PRIMARY KEY,
      full_name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      organization_name TEXT NOT NULL DEFAULT '',
      country TEXT NOT NULL DEFAULT '',
      audience_role TEXT NOT NULL,
      interests_json TEXT NOT NULL DEFAULT '[]',
      recommended_programme_slugs_json TEXT NOT NULL DEFAULT '[]',
      registration_track TEXT NOT NULL,
      group_size INTEGER NOT NULL DEFAULT 1,
      programme_status_notice TEXT NOT NULL,
      consent_reminder_emails INTEGER NOT NULL DEFAULT 0,
      opted_out INTEGER NOT NULL DEFAULT 0,
      verified_email_notice TEXT NOT NULL DEFAULT 'unverified',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_acq_participants_role ON acq_participant_profiles(audience_role);

    CREATE TABLE IF NOT EXISTS acq_outreach_drafts (
      id TEXT PRIMARY KEY,
      prospect_id TEXT NOT NULL,
      recipient_email TEXT NOT NULL,
      recipient_org TEXT NOT NULL,
      communication_type TEXT NOT NULL,
      programme_slug TEXT NOT NULL,
      programme_title TEXT NOT NULL,
      subject TEXT NOT NULL,
      body_text TEXT NOT NULL,
      rationale TEXT NOT NULL,
      consent_basis TEXT NOT NULL,
      compliance_checks_json TEXT NOT NULL,
      owner_approval_status TEXT NOT NULL DEFAULT 'pending_owner',
      approved_by TEXT,
      approved_at TEXT,
      send_status TEXT NOT NULL DEFAULT 'draft',
      send_provider_message_id TEXT,
      send_error TEXT,
      created_by_agent TEXT NOT NULL,
      created_at TEXT NOT NULL,
      sent_at TEXT,
      FOREIGN KEY (prospect_id) REFERENCES acq_prospects(id) ON DELETE CASCADE
    );
    CREATE INDEX IF NOT EXISTS idx_acq_outreach_prospect ON acq_outreach_drafts(prospect_id);
    CREATE INDEX IF NOT EXISTS idx_acq_outreach_recipient ON acq_outreach_drafts(recipient_email);

    CREATE TABLE IF NOT EXISTS acq_suppression_consent (
      id TEXT PRIMARY KEY,
      email_or_domain TEXT NOT NULL UNIQUE,
      kind TEXT NOT NULL,
      reason TEXT NOT NULL,
      source TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS acq_campaigns (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      programme_slug TEXT NOT NULL,
      programme_title TEXT NOT NULL,
      target_kinds_json TEXT NOT NULL DEFAULT '[]',
      target_industries_json TEXT NOT NULL DEFAULT '[]',
      target_countries_json TEXT NOT NULL DEFAULT '[]',
      target_sponsor_types_json TEXT NOT NULL DEFAULT '[]',
      target_participant_roles_json TEXT NOT NULL DEFAULT '[]',
      assigned_agents_json TEXT NOT NULL DEFAULT '[]',
      rationale TEXT NOT NULL,
      recommended_daily_outreach_cap INTEGER NOT NULL DEFAULT 15,
      status TEXT NOT NULL DEFAULT 'recommended',
      sovereign_boundary_note TEXT NOT NULL,
      approved_by TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_acq_campaigns_prog ON acq_campaigns(programme_slug);

    CREATE TABLE IF NOT EXISTS acq_agent_jobs (
      id TEXT PRIMARY KEY,
      agent_id TEXT NOT NULL,
      action_type TEXT NOT NULL,
      programme_slug TEXT,
      campaign_id TEXT,
      status TEXT NOT NULL DEFAULT 'queued',
      retry_count INTEGER NOT NULL DEFAULT 0,
      max_retries INTEGER NOT NULL DEFAULT 3,
      next_retry_at TEXT,
      api_calls INTEGER NOT NULL DEFAULT 0,
      input_tokens INTEGER NOT NULL DEFAULT 0,
      output_tokens INTEGER NOT NULL DEFAULT 0,
      estimated_cost_usd REAL NOT NULL DEFAULT 0,
      requires_owner_approval INTEGER NOT NULL DEFAULT 0,
      summary TEXT NOT NULL DEFAULT '',
      result_json TEXT NOT NULL DEFAULT '{}',
      error_message TEXT,
      started_at TEXT,
      completed_at TEXT,
      created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_acq_jobs_agent ON acq_agent_jobs(agent_id, status);

    CREATE TABLE IF NOT EXISTS acq_audit_logs (
      id TEXT PRIMARY KEY,
      actor TEXT NOT NULL,
      action TEXT NOT NULL,
      target_type TEXT NOT NULL,
      target_id TEXT NOT NULL,
      details TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
  `);

  const now = new Date().toISOString();
  const insertAgent = db.prepare(`
    INSERT OR IGNORE INTO acq_agents (
      id, code_name, title, responsibilities_json, permitted_actions_json, approval_requirements,
      paused, health_status, last_run_at, next_run_at, tasks_completed, tasks_failed,
      total_api_calls, total_input_tokens, total_output_tokens, tracked_cost_usd, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, 0, 'healthy', NULL, NULL, 0, 0, 0, 0, 0, 0, ?)
  `);

  for (const seed of SIX_ACQUISITION_AGENTS_SEED) {
    insertAgent.run(
      seed.id,
      seed.codeName,
      seed.title,
      JSON.stringify(seed.responsibilities),
      JSON.stringify(seed.permittedActions),
      seed.approvalRequirements,
      now
    );
  }
}

function appendAcqAuditInternal(
  db: DatabaseSync,
  actor: string,
  action: string,
  targetType: string,
  targetId: string,
  details: string
): AcquisitionAuditEntry {
  const id = `aaud-${crypto.randomUUID().slice(0, 12)}`;
  const now = new Date().toISOString();
  db.prepare(`
    INSERT INTO acq_audit_logs (id, actor, action, target_type, target_id, details, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(id, actor, action, targetType, targetId, details.slice(0, 1200), now);
  return { id, actor, action, targetType, targetId, details, createdAt: now };
}

export function appendAcquisitionAudit(
  actor: string,
  action: string,
  targetType: string,
  targetId: string,
  details: string
): AcquisitionAuditEntry {
  return appendAcqAuditInternal(getAcqDb(), actor, action, targetType, targetId, details);
}

// ============================================================================
// ROW MAPPERS
// ============================================================================
function parseJsonArray<T = string>(raw: unknown, fallback: T[] = []): T[] {
  try {
    const parsed = JSON.parse(String(raw || '[]'));
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function mapProspectRow(row: Record<string, unknown>): AcquisitionProspect {
  let scores: CurationScoreBreakdown;
  try {
    scores = JSON.parse(String(row.curation_scores_json)) as CurationScoreBreakdown;
  } catch {
    scores = {
      industryRelevance: 0,
      productRelevance: 0,
      innovationValue: 0,
      institutionalCredibility: 0,
      publicEvidenceQuality: 0,
      geographicRelevance: 0,
      potentialContribution: 0,
      sponsorshipSuitability: 0,
      riskOrConflictIndicators: 0,
      overallScore: 0,
      confidenceLevel: 'low',
      rationale: 'Not yet scored.',
      flags: [],
      scoredAt: String(row.discovered_at || '')
    };
  }
  return {
    id: String(row.id),
    prospectKind: row.prospect_kind as AcquisitionProspectKind,
    organizationName: String(row.organization_name),
    normalizedOrgKey: String(row.normalized_org_key),
    websiteUrl: String(row.website_url || ''),
    normalizedDomain: String(row.normalized_domain || ''),
    country: String(row.country || ''),
    cityOrLocation: String(row.city_or_location || ''),
    industryOrCategory: String(row.industry_or_category || ''),
    productsOrServices: String(row.products_or_services || ''),
    researchOrFocusArea: String(row.research_or_focus_area || ''),
    publicContactChannel: String(row.public_contact_channel || ''),
    sourceUrls: parseJsonArray<string>(row.source_urls_json),
    discoveryMethod: row.discovery_method as DiscoverySourceMethod,
    discoveredAt: String(row.discovered_at),
    matchedProgrammeSlugs: parseJsonArray<string>(row.matched_programme_slugs_json),
    suggestedBoothCategory: String(row.suggested_booth_category || ''),
    sponsorshipFitType: (String(row.sponsorship_fit_type || '') as SponsorshipPackageType) || '',
    suitabilityAssessment: String(row.suitability_assessment || ''),
    verificationStatus: row.verification_status as ProspectVerificationStatus,
    curationScores: scores,
    pipelineStage: row.pipeline_stage as AcquisitionPipelineStage,
    duplicateOfProspectId: row.duplicate_of_prospect_id ? String(row.duplicate_of_prospect_id) : null,
    appealStatus: (String(row.appeal_status || 'none') as AcquisitionProspect['appealStatus']),
    appealNote: String(row.appeal_note || ''),
    consentStatus: (String(row.consent_status || 'pending_outreach_consent') as AcquisitionProspect['consentStatus']),
    retentionExpiresAt: String(row.retention_expires_at),
    createdByAgent: row.created_by_agent as AcquisitionProspect['createdByAgent'],
    updatedAt: String(row.updated_at)
  };
}

function mapSponsorRecordRow(row: Record<string, unknown>): SponsorCommercialRecord {
  return {
    id: String(row.id),
    prospectId: String(row.prospect_id),
    organizationName: String(row.organization_name),
    sponsorSectorCategory: String(row.sponsor_sector_category),
    recommendedTier: row.recommended_tier as SponsorshipPackageType,
    targetProgrammeSlug: String(row.target_programme_slug || ''),
    fitAssessment: String(row.fit_assessment || ''),
    proposedScopeSummary: String(row.proposed_scope_summary || ''),
    approvalStatus: row.approval_status as SponsorCommercialRecord['approvalStatus'],
    agreementStatus: row.agreement_status as SponsorCommercialRecord['agreementStatus'],
    invoiceStatus: row.invoice_status as SponsorCommercialRecord['invoiceStatus'],
    contractedAmountUsd: Number(row.contracted_amount_usd || 0),
    paidAmountUsd: Number(row.paid_amount_usd || 0),
    meetingScheduledAt: row.meeting_scheduled_at ? String(row.meeting_scheduled_at) : null,
    agreementReference: String(row.agreement_reference || ''),
    ownerNotes: String(row.owner_notes || ''),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at)
  };
}

function mapParticipantRow(row: Record<string, unknown>): ParticipantAcquisitionProfile {
  return {
    id: String(row.id),
    fullName: String(row.full_name),
    email: String(row.email),
    organizationName: String(row.organization_name || ''),
    country: String(row.country || ''),
    audienceRole: row.audience_role as ParticipantAudienceRole,
    interests: parseJsonArray<string>(row.interests_json),
    recommendedProgrammeSlugs: parseJsonArray<string>(row.recommended_programme_slugs_json),
    registrationTrack: row.registration_track as ParticipantAcquisitionProfile['registrationTrack'],
    groupSize: Number(row.group_size || 1),
    programmeStatusNotice: String(row.programme_status_notice),
    consentReminderEmails: Boolean(row.consent_reminder_emails),
    optedOut: Boolean(row.opted_out),
    verifiedEmailNotice: String(row.verified_email_notice || 'unverified'),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at)
  };
}

function mapOutreachDraftRow(row: Record<string, unknown>): OutreachDraftRecord {
  let checks: OutreachDraftRecord['complianceChecks'];
  try {
    checks = JSON.parse(String(row.compliance_checks_json)) as OutreachDraftRecord['complianceChecks'];
  } catch {
    checks = {
      hasPublicOrConsentedContact: false,
      notOnSuppressionList: false,
      notDuplicateRecentSend: false,
      withinRateCap: false,
      ownerApproved: false,
      passedAllPreSendChecks: false
    };
  }
  return {
    id: String(row.id),
    prospectId: String(row.prospect_id),
    recipientEmail: String(row.recipient_email),
    recipientOrg: String(row.recipient_org),
    communicationType: row.communication_type as OutreachCommunicationType,
    programmeSlug: String(row.programme_slug),
    programmeTitle: String(row.programme_title),
    subject: String(row.subject),
    bodyText: String(row.body_text),
    rationale: String(row.rationale),
    consentBasis: String(row.consent_basis),
    complianceChecks: checks,
    ownerApprovalStatus: row.owner_approval_status as OutreachDraftRecord['ownerApprovalStatus'],
    approvedBy: row.approved_by ? String(row.approved_by) : null,
    approvedAt: row.approved_at ? String(row.approved_at) : null,
    sendStatus: row.send_status as OutreachDraftRecord['sendStatus'],
    sendProviderMessageId: row.send_provider_message_id ? String(row.send_provider_message_id) : null,
    sendError: row.send_error ? String(row.send_error) : null,
    createdByAgent: row.created_by_agent as AcquisitionAgentId,
    createdAt: String(row.created_at),
    sentAt: row.sent_at ? String(row.sent_at) : null
  };
}

function mapCampaignRow(row: Record<string, unknown>): AcquisitionCampaignPlan {
  return {
    id: String(row.id),
    title: String(row.title),
    programmeSlug: String(row.programme_slug),
    programmeTitle: String(row.programme_title),
    targetKinds: parseJsonArray<AcquisitionProspectKind>(row.target_kinds_json),
    targetIndustries: parseJsonArray<string>(row.target_industries_json),
    targetCountries: parseJsonArray<string>(row.target_countries_json),
    targetSponsorTypes: parseJsonArray<SponsorshipPackageType>(row.target_sponsor_types_json),
    targetParticipantRoles: parseJsonArray<ParticipantAudienceRole>(row.target_participant_roles_json),
    assignedAgents: parseJsonArray<AcquisitionAgentId>(row.assigned_agents_json),
    rationale: String(row.rationale),
    recommendedDailyOutreachCap: Number(row.recommended_daily_outreach_cap || 15),
    status: row.status as AcquisitionCampaignPlan['status'],
    sovereignBoundaryNote: String(row.sovereign_boundary_note),
    approvedBy: row.approved_by ? String(row.approved_by) : null,
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at)
  };
}

function mapJobRow(row: Record<string, unknown>): AcquisitionJobRun {
  return {
    id: String(row.id),
    agentId: row.agent_id as AcquisitionAgentId,
    actionType: String(row.action_type),
    programmeSlug: row.programme_slug ? String(row.programme_slug) : null,
    campaignId: row.campaign_id ? String(row.campaign_id) : null,
    status: row.status as AcquisitionJobRun['status'],
    retryCount: Number(row.retry_count || 0),
    maxRetries: Number(row.max_retries || 3),
    nextRetryAt: row.next_retry_at ? String(row.next_retry_at) : null,
    apiCalls: Number(row.api_calls || 0),
    inputTokens: Number(row.input_tokens || 0),
    outputTokens: Number(row.output_tokens || 0),
    estimatedCostUsd: Number(row.estimated_cost_usd || 0),
    requiresOwnerApproval: Boolean(row.requires_owner_approval),
    summary: String(row.summary || ''),
    resultJson: String(row.result_json || '{}'),
    errorMessage: row.error_message ? String(row.error_message) : null,
    startedAt: row.started_at ? String(row.started_at) : null,
    completedAt: row.completed_at ? String(row.completed_at) : null,
    createdAt: String(row.created_at)
  };
}

// ============================================================================
// AGENTS, JOBS & COST LEDGER
// ============================================================================
export function listAcquisitionAgents(): AcquisitionAgentProfile[] {
  const db = getAcqDb();
  const rows = db.prepare('SELECT * FROM acq_agents ORDER BY rowid ASC').all() as Array<Record<string, unknown>>;
  const pendingDraftsRows = db
    .prepare(
      `SELECT created_by_agent as agent_id, COUNT(*) as cnt
       FROM acq_outreach_drafts
       WHERE owner_approval_status = 'pending_owner'
       GROUP BY created_by_agent`
    )
    .all() as Array<{ agent_id: string; cnt: number }>;
  const pendingCampaignsCount = (
    db.prepare(`SELECT COUNT(*) as cnt FROM acq_campaigns WHERE status = 'recommended'`).get() as { cnt: number }
  ).cnt;
  const pendingSponsorsCount = (
    db.prepare(`SELECT COUNT(*) as cnt FROM acq_sponsor_records WHERE approval_status = 'pending_owner'`).get() as {
      cnt: number;
    }
  ).cnt;

  const pendingByAgent = new Map<string, number>();
  for (const r of pendingDraftsRows) {
    pendingByAgent.set(r.agent_id, Number(r.cnt || 0));
  }
  pendingByAgent.set(
    'expo-growth-sovereign',
    (pendingByAgent.get('expo-growth-sovereign') || 0) + Number(pendingCampaignsCount || 0)
  );
  pendingByAgent.set(
    'sponsor-magnet-acq',
    (pendingByAgent.get('sponsor-magnet-acq') || 0) + Number(pendingSponsorsCount || 0)
  );

  return rows.map((r) => {
    const id = String(r.id) as AcquisitionAgentId;
    const paused = Boolean(r.paused);
    return {
      id,
      codeName: String(r.code_name),
      title: String(r.title),
      responsibilities: parseJsonArray<string>(r.responsibilities_json),
      permittedActions: parseJsonArray<string>(r.permitted_actions_json),
      approvalRequirements: String(r.approval_requirements),
      paused,
      healthStatus: paused
        ? 'paused'
        : (String(r.health_status) as 'healthy' | 'degraded' | 'paused'),
      lastRunAt: r.last_run_at ? String(r.last_run_at) : null,
      nextRunAt: r.next_run_at ? String(r.next_run_at) : null,
      tasksCompleted: Number(r.tasks_completed || 0),
      tasksFailed: Number(r.tasks_failed || 0),
      pendingApprovals: pendingByAgent.get(id) || 0,
      totalApiCalls: Number(r.total_api_calls || 0),
      totalInputTokens: Number(r.total_input_tokens || 0),
      totalOutputTokens: Number(r.total_output_tokens || 0),
      trackedCostUsd: Number(Number(r.tracked_cost_usd || 0).toFixed(6)),
      updatedAt: String(r.updated_at)
    };
  });
}

export function getAcquisitionAgent(agentId: AcquisitionAgentId): AcquisitionAgentProfile | null {
  return listAcquisitionAgents().find((a) => a.id === agentId) || null;
}

export function toggleAcquisitionAgentPaused(
  agentId: AcquisitionAgentId,
  paused: boolean,
  actor: string
): AcquisitionAgentProfile | null {
  const db = getAcqDb();
  const existing = db.prepare('SELECT id FROM acq_agents WHERE id = ?').get(agentId);
  if (!existing) return null;
  const now = new Date().toISOString();
  db.prepare(
    `UPDATE acq_agents SET paused = ?, health_status = ?, updated_at = ? WHERE id = ?`
  ).run(paused ? 1 : 0, paused ? 'paused' : 'healthy', now, agentId);
  appendAcqAuditInternal(
    db,
    actor,
    paused ? 'acq_agent.paused' : 'acq_agent.resumed',
    'acq_agent',
    agentId,
    `${agentId} ${paused ? 'paused' : 'resumed'} by ${actor}`
  );
  return getAcquisitionAgent(agentId);
}

export function createAgentJobRun(input: {
  agentId: AcquisitionAgentId;
  actionType: string;
  programmeSlug?: string | null;
  campaignId?: string | null;
  requiresOwnerApproval?: boolean;
  summary?: string;
  maxRetries?: number;
}): AcquisitionJobRun {
  const db = getAcqDb();
  const id = `ajob-${crypto.randomUUID().slice(0, 12)}`;
  const now = new Date().toISOString();
  db.prepare(`
    INSERT INTO acq_agent_jobs (
      id, agent_id, action_type, programme_slug, campaign_id, status,
      retry_count, max_retries, next_retry_at, api_calls, input_tokens, output_tokens,
      estimated_cost_usd, requires_owner_approval, summary, result_json, error_message,
      started_at, completed_at, created_at
    ) VALUES (?, ?, ?, ?, ?, 'running', 0, ?, NULL, 0, 0, 0, 0, ?, ?, '{}', NULL, ?, NULL, ?)
  `).run(
    id,
    input.agentId,
    input.actionType,
    input.programmeSlug || null,
    input.campaignId || null,
    input.maxRetries ?? 3,
    input.requiresOwnerApproval ? 1 : 0,
    input.summary || input.actionType,
    now,
    now
  );
  const row = db.prepare('SELECT * FROM acq_agent_jobs WHERE id = ?').get(id) as Record<string, unknown>;
  return mapJobRow(row);
}

export function completeAgentJobRun(input: {
  jobId: string;
  summary: string;
  result?: unknown;
  apiCalls?: number;
  inputTokens?: number;
  outputTokens?: number;
  estimatedCostUsd?: number;
}): AcquisitionJobRun | null {
  const db = getAcqDb();
  const job = db.prepare('SELECT * FROM acq_agent_jobs WHERE id = ?').get(input.jobId) as
    | Record<string, unknown>
    | undefined;
  if (!job) return null;
  const now = new Date().toISOString();
  const nextRun = new Date(Date.now() + 1000 * 60 * 60 * 6).toISOString();
  const apiCalls = Number(input.apiCalls || 0);
  const inTok = Number(input.inputTokens || 0);
  const outTok = Number(input.outputTokens || 0);
  const cost = Number(input.estimatedCostUsd || 0);

  db.exec('BEGIN');
  try {
    db.prepare(`
      UPDATE acq_agent_jobs
      SET status = 'completed',
          summary = ?,
          result_json = ?,
          api_calls = api_calls + ?,
          input_tokens = input_tokens + ?,
          output_tokens = output_tokens + ?,
          estimated_cost_usd = estimated_cost_usd + ?,
          error_message = NULL,
          next_retry_at = NULL,
          completed_at = ?
      WHERE id = ?
    `).run(
      input.summary.slice(0, 600),
      JSON.stringify(input.result ?? {}),
      apiCalls,
      inTok,
      outTok,
      cost,
      now,
      input.jobId
    );

    db.prepare(`
      UPDATE acq_agents
      SET last_run_at = ?,
          next_run_at = ?,
          health_status = CASE WHEN paused = 1 THEN 'paused' ELSE 'healthy' END,
          tasks_completed = tasks_completed + 1,
          total_api_calls = total_api_calls + ?,
          total_input_tokens = total_input_tokens + ?,
          total_output_tokens = total_output_tokens + ?,
          tracked_cost_usd = tracked_cost_usd + ?,
          updated_at = ?
      WHERE id = ?
    `).run(now, nextRun, apiCalls, inTok, outTok, cost, now, String(job.agent_id));
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }

  return mapJobRow(db.prepare('SELECT * FROM acq_agent_jobs WHERE id = ?').get(input.jobId) as Record<string, unknown>);
}

export function failAgentJobRun(input: {
  jobId: string;
  errorMessage: string;
  apiCalls?: number;
  inputTokens?: number;
  outputTokens?: number;
  estimatedCostUsd?: number;
}): AcquisitionJobRun | null {
  const db = getAcqDb();
  const job = db.prepare('SELECT * FROM acq_agent_jobs WHERE id = ?').get(input.jobId) as
    | Record<string, unknown>
    | undefined;
  if (!job) return null;
  const now = new Date().toISOString();
  const retryCount = Number(job.retry_count || 0) + 1;
  const maxRetries = Number(job.max_retries || 3);
  const nextRetry =
    retryCount <= maxRetries
      ? new Date(Date.now() + Math.min(60, Math.pow(2, retryCount) * 2) * 60_000).toISOString()
      : null;

  const apiCalls = Number(input.apiCalls || 0);
  const inTok = Number(input.inputTokens || 0);
  const outTok = Number(input.outputTokens || 0);
  const cost = Number(input.estimatedCostUsd || 0);

  db.exec('BEGIN');
  try {
    db.prepare(`
      UPDATE acq_agent_jobs
      SET status = 'failed',
          retry_count = ?,
          next_retry_at = ?,
          error_message = ?,
          api_calls = api_calls + ?,
          input_tokens = input_tokens + ?,
          output_tokens = output_tokens + ?,
          estimated_cost_usd = estimated_cost_usd + ?,
          completed_at = ?
      WHERE id = ?
    `).run(
      retryCount,
      nextRetry,
      input.errorMessage.slice(0, 600),
      apiCalls,
      inTok,
      outTok,
      cost,
      now,
      input.jobId
    );

    db.prepare(`
      UPDATE acq_agents
      SET last_run_at = ?,
          health_status = CASE WHEN paused = 1 THEN 'paused' ELSE 'degraded' END,
          tasks_failed = tasks_failed + 1,
          total_api_calls = total_api_calls + ?,
          total_input_tokens = total_input_tokens + ?,
          total_output_tokens = total_output_tokens + ?,
          tracked_cost_usd = tracked_cost_usd + ?,
          updated_at = ?
      WHERE id = ?
    `).run(now, apiCalls, inTok, outTok, cost, now, String(job.agent_id));
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }

  return mapJobRow(db.prepare('SELECT * FROM acq_agent_jobs WHERE id = ?').get(input.jobId) as Record<string, unknown>);
}

export function requeueFailedJobRun(jobId: string, actor: string): AcquisitionJobRun | null {
  const db = getAcqDb();
  const row = db.prepare('SELECT * FROM acq_agent_jobs WHERE id = ?').get(jobId) as
    | Record<string, unknown>
    | undefined;
  if (!row) return null;
  db.prepare(
    `UPDATE acq_agent_jobs SET status = 'queued', next_retry_at = NULL, error_message = NULL WHERE id = ?`
  ).run(jobId);
  appendAcqAuditInternal(db, actor, 'acq_job.requeued', 'acq_agent_job', jobId, `Job ${jobId} requeued by ${actor}`);
  return mapJobRow(db.prepare('SELECT * FROM acq_agent_jobs WHERE id = ?').get(jobId) as Record<string, unknown>);
}

export function listAgentJobs(limit = 60): AcquisitionJobRun[] {
  const db = getAcqDb();
  const rows = db
    .prepare('SELECT * FROM acq_agent_jobs ORDER BY created_at DESC LIMIT ?')
    .all(limit) as Array<Record<string, unknown>>;
  return rows.map(mapJobRow);
}

// ============================================================================
// PROSPECTS, DEDUPLICATION, APPEALS & 14-STAGE LIFECYCLE
// ============================================================================
export function findDuplicateProspect(organizationName: string, websiteUrl: string): AcquisitionProspect | null {
  const db = getAcqDb();
  const orgKey = normalizeOrgKey(organizationName);
  const domain = normalizeDomain(websiteUrl);

  if (domain) {
    const byDomain = db
      .prepare(
        `SELECT * FROM acq_prospects
         WHERE normalized_domain = ? AND duplicate_of_prospect_id IS NULL
         ORDER BY discovered_at ASC LIMIT 1`
      )
      .get(domain) as Record<string, unknown> | undefined;
    if (byDomain) return mapProspectRow(byDomain);
  }

  if (orgKey) {
    const byOrg = db
      .prepare(
        `SELECT * FROM acq_prospects
         WHERE normalized_org_key = ? AND duplicate_of_prospect_id IS NULL
         ORDER BY discovered_at ASC LIMIT 1`
      )
      .get(orgKey) as Record<string, unknown> | undefined;
    if (byOrg) return mapProspectRow(byOrg);
  }

  return null;
}

export function upsertDiscoveredProspect(input: {
  prospectKind: AcquisitionProspectKind;
  organizationName: string;
  websiteUrl: string;
  country: string;
  cityOrLocation: string;
  industryOrCategory: string;
  productsOrServices: string;
  researchOrFocusArea: string;
  publicContactChannel: string;
  sourceUrls: string[];
  discoveryMethod: DiscoverySourceMethod;
  matchedProgrammeSlugs: string[];
  suggestedBoothCategory: string;
  sponsorshipFitType?: SponsorshipPackageType | '';
  suitabilityAssessment: string;
  verificationStatus: ProspectVerificationStatus;
  curationScores: CurationScoreBreakdown;
  createdByAgent: AcquisitionProspect['createdByAgent'];
  actor: string;
}): { prospect: AcquisitionProspect; duplicateDetected: boolean; mergedIntoId: string | null } {
  const db = getAcqDb();
  const now = new Date().toISOString();
  const retentionExpiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24 * 365).toISOString();
  const orgKey = normalizeOrgKey(input.organizationName);
  const domain = normalizeDomain(input.websiteUrl);
  const existing = findDuplicateProspect(input.organizationName, input.websiteUrl);

  if (existing) {
    // Merge non-destructively into existing canonical prospect record
    const mergedSources = Array.from(new Set([...existing.sourceUrls, ...input.sourceUrls])).slice(0, 12);
    const mergedProgrammes = Array.from(
      new Set([...existing.matchedProgrammeSlugs, ...input.matchedProgrammeSlugs])
    );
    const upgradedStatus: ProspectVerificationStatus =
      existing.verificationStatus === 'human_verified'
        ? 'human_verified'
        : input.verificationStatus === 'url_verified'
        ? 'url_verified'
        : existing.verificationStatus;

    db.prepare(`
      UPDATE acq_prospects
      SET source_urls_json = ?,
          matched_programme_slugs_json = ?,
          curation_scores_json = ?,
          verification_status = ?,
          suitability_assessment = ?,
          public_contact_channel = CASE WHEN public_contact_channel = '' THEN ? ELSE public_contact_channel END,
          updated_at = ?
      WHERE id = ?
    `).run(
      JSON.stringify(mergedSources),
      JSON.stringify(mergedProgrammes),
      JSON.stringify(input.curationScores),
      upgradedStatus,
      input.suitabilityAssessment || existing.suitabilityAssessment,
      input.publicContactChannel.trim(),
      now,
      existing.id
    );

    appendAcqAuditInternal(
      db,
      input.actor,
      'prospect.duplicate_merged',
      'acq_prospect',
      existing.id,
      `Deduplicated discovery for "${input.organizationName}" merged into canonical record ${existing.id}`
    );

    return {
      prospect: getProspectById(existing.id)!,
      duplicateDetected: true,
      mergedIntoId: existing.id
    };
  }

  const id = `pros-${crypto.randomUUID().slice(0, 12)}`;
  const initialStage: AcquisitionPipelineStage =
    input.curationScores.overallScore >= 68 && input.verificationStatus !== 'flagged_suspicious'
      ? 'QUALIFIED'
      : 'RESEARCHED';

  db.exec('BEGIN');
  try {
    db.prepare(`
      INSERT INTO acq_prospects (
        id, prospect_kind, organization_name, normalized_org_key, website_url, normalized_domain,
        country, city_or_location, industry_or_category, products_or_services, research_or_focus_area,
        public_contact_channel, source_urls_json, discovery_method, discovered_at,
        matched_programme_slugs_json, suggested_booth_category, sponsorship_fit_type,
        suitability_assessment, verification_status, curation_scores_json, pipeline_stage,
        duplicate_of_prospect_id, appeal_status, appeal_note, consent_status,
        retention_expires_at, created_by_agent, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, 'none', '', 'pending_outreach_consent', ?, ?, ?)
    `).run(
      id,
      input.prospectKind,
      input.organizationName.trim(),
      orgKey,
      sanitizeAssetOrExternalUrl(input.websiteUrl, false) || '',
      domain,
      input.country.trim(),
      input.cityOrLocation.trim(),
      input.industryOrCategory.trim(),
      input.productsOrServices.trim(),
      input.researchOrFocusArea.trim(),
      input.publicContactChannel.trim(),
      JSON.stringify(input.sourceUrls.slice(0, 12)),
      input.discoveryMethod,
      now,
      JSON.stringify(input.matchedProgrammeSlugs),
      input.suggestedBoothCategory.trim(),
      input.sponsorshipFitType || '',
      input.suitabilityAssessment.trim(),
      input.verificationStatus,
      JSON.stringify(input.curationScores),
      initialStage,
      retentionExpiresAt,
      input.createdByAgent,
      now
    );

    db.prepare(`
      INSERT INTO acq_pipeline_transitions (id, prospect_id, from_stage, to_stage, actor, actor_type, reason, created_at)
      VALUES (?, ?, 'NEW', ?, ?, ?, ?, ?)
    `).run(
      `ptrans-${crypto.randomUUID().slice(0, 10)}`,
      id,
      initialStage,
      input.actor,
      input.createdByAgent === 'owner' ? 'owner' : 'agent',
      `Initial discovery via ${input.discoveryMethod} (score ${input.curationScores.overallScore}/100)`,
      now
    );

    appendAcqAuditInternal(
      db,
      input.actor,
      'prospect.created',
      'acq_prospect',
      id,
      `Discovered ${input.prospectKind}: ${input.organizationName} (${input.country || 'Global'})`
    );
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }

  return {
    prospect: getProspectById(id)!,
    duplicateDetected: false,
    mergedIntoId: null
  };
}

export function getProspectById(prospectId: string): AcquisitionProspect | null {
  const db = getAcqDb();
  const row = db.prepare('SELECT * FROM acq_prospects WHERE id = ?').get(prospectId) as
    | Record<string, unknown>
    | undefined;
  return row ? mapProspectRow(row) : null;
}

export function listProspects(filter?: {
  kind?: AcquisitionProspectKind;
  stage?: AcquisitionPipelineStage;
  programmeSlug?: string;
}): AcquisitionProspect[] {
  const db = getAcqDb();
  let query = 'SELECT * FROM acq_prospects WHERE 1=1';
  const params: string[] = [];
  if (filter?.kind) {
    query += ' AND prospect_kind = ?';
    params.push(filter.kind);
  }
  if (filter?.stage) {
    query += ' AND pipeline_stage = ?';
    params.push(filter.stage);
  }
  query += ' ORDER BY updated_at DESC';
  const rows = db.prepare(query).all(...params) as Array<Record<string, unknown>>;
  const mapped = rows.map(mapProspectRow);
  if (filter?.programmeSlug) {
    return mapped.filter((p) => p.matchedProgrammeSlugs.includes(filter.programmeSlug!));
  }
  return mapped;
}

export function listProspectTransitions(prospectId: string): PipelineTransitionRecord[] {
  const db = getAcqDb();
  const rows = db
    .prepare('SELECT * FROM acq_pipeline_transitions WHERE prospect_id = ? ORDER BY created_at ASC')
    .all(prospectId) as Array<Record<string, unknown>>;
  return rows.map((r) => ({
    id: String(r.id),
    prospectId: String(r.prospect_id),
    fromStage: r.from_stage as PipelineTransitionRecord['fromStage'],
    toStage: r.to_stage as AcquisitionPipelineStage,
    actor: String(r.actor),
    actorType: r.actor_type as PipelineTransitionRecord['actorType'],
    reason: String(r.reason),
    createdAt: String(r.created_at)
  }));
}

export function transitionProspectStage(input: {
  prospectId: string;
  toStage: AcquisitionPipelineStage;
  actor: string;
  actorType: PipelineTransitionRecord['actorType'];
  reason: string;
}): { ok: boolean; prospect?: AcquisitionProspect; error?: string } {
  const db = getAcqDb();
  const current = getProspectById(input.prospectId);
  if (!current) return { ok: false, error: 'Prospect not found.' };

  if (current.pipelineStage === 'OPTED_OUT' && input.toStage !== 'OPTED_OUT') {
    return {
      ok: false,
      error: 'Opted-out organizations cannot be re-entered into active outreach without fresh explicit consent.'
    };
  }

  const now = new Date().toISOString();
  db.exec('BEGIN');
  try {
    db.prepare(
      `UPDATE acq_prospects
       SET pipeline_stage = ?,
           consent_status = CASE WHEN ? = 'OPTED_OUT' THEN 'opted_out' ELSE consent_status END,
           updated_at = ?
       WHERE id = ?`
    ).run(input.toStage, input.toStage, now, input.prospectId);

    db.prepare(`
      INSERT INTO acq_pipeline_transitions (id, prospect_id, from_stage, to_stage, actor, actor_type, reason, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      `ptrans-${crypto.randomUUID().slice(0, 10)}`,
      input.prospectId,
      current.pipelineStage,
      input.toStage,
      input.actor,
      input.actorType,
      input.reason.slice(0, 500),
      now
    );

    appendAcqAuditInternal(
      db,
      input.actor,
      'prospect.stage_transition',
      'acq_prospect',
      input.prospectId,
      `${current.pipelineStage} -> ${input.toStage} (${input.reason})`
    );
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }

  return { ok: true, prospect: getProspectById(input.prospectId)! };
}

export function updateProspectVerificationAndCuration(input: {
  prospectId: string;
  verificationStatus: ProspectVerificationStatus;
  curationScores?: CurationScoreBreakdown;
  actor: string;
  note?: string;
}): AcquisitionProspect | null {
  const db = getAcqDb();
  const current = getProspectById(input.prospectId);
  if (!current) return null;
  const now = new Date().toISOString();
  db.prepare(`
    UPDATE acq_prospects
    SET verification_status = ?,
        curation_scores_json = COALESCE(?, curation_scores_json),
        updated_at = ?
    WHERE id = ?
  `).run(
    input.verificationStatus,
    input.curationScores ? JSON.stringify(input.curationScores) : null,
    now,
    input.prospectId
  );
  appendAcqAuditInternal(
    db,
    input.actor,
    'prospect.verification_updated',
    'acq_prospect',
    input.prospectId,
    `Verification set to ${input.verificationStatus}${input.note ? `: ${input.note}` : ''}`
  );
  return getProspectById(input.prospectId);
}

export function submitProspectAppeal(input: {
  organizationOrEmail: string;
  appealNote: string;
}): { ok: boolean; prospectId?: string; error?: string } {
  const db = getAcqDb();
  const needle = input.organizationOrEmail.trim().toLowerCase();
  if (!needle || !input.appealNote.trim()) {
    return { ok: false, error: 'Organization/email identifier and appeal rationale are required.' };
  }
  const rows = db.prepare('SELECT * FROM acq_prospects').all() as Array<Record<string, unknown>>;
  const match = rows.find(
    (r) =>
      String(r.organization_name || '').toLowerCase() === needle ||
      String(r.normalized_org_key || '').toLowerCase() === normalizeOrgKey(needle) ||
      String(r.normalized_domain || '').toLowerCase() === needle ||
      String(r.public_contact_channel || '').toLowerCase() === needle
  );
  if (!match) {
    return { ok: false, error: 'No matching organization record found for appeal.' };
  }
  const now = new Date().toISOString();
  db.prepare(`
    UPDATE acq_prospects
    SET appeal_status = 'requested',
        appeal_note = ?,
        verification_status = 'appeal_pending',
        updated_at = ?
    WHERE id = ?
  `).run(input.appealNote.trim().slice(0, 1000), now, String(match.id));

  appendAcqAuditInternal(
    db,
    needle,
    'prospect.appeal_submitted',
    'acq_prospect',
    String(match.id),
    `Human verification appeal requested: ${input.appealNote.trim().slice(0, 240)}`
  );
  return { ok: true, prospectId: String(match.id) };
}

export function decideProspectAppeal(input: {
  prospectId: string;
  decision: 'upheld' | 'denied';
  actor: string;
  note?: string;
}): AcquisitionProspect | null {
  const db = getAcqDb();
  const current = getProspectById(input.prospectId);
  if (!current) return null;
  const now = new Date().toISOString();
  const nextVerification: ProspectVerificationStatus =
    input.decision === 'upheld' ? 'human_verified' : 'rejected';
  db.prepare(`
    UPDATE acq_prospects
    SET appeal_status = ?,
        verification_status = ?,
        updated_at = ?
    WHERE id = ?
  `).run(input.decision, nextVerification, now, input.prospectId);

  appendAcqAuditInternal(
    db,
    input.actor,
    'prospect.appeal_decided',
    'acq_prospect',
    input.prospectId,
    `Appeal ${input.decision} by ${input.actor}${input.note ? ` · ${input.note}` : ''}`
  );
  return getProspectById(input.prospectId);
}

// ============================================================================
// SPONSOR COMMERCIAL INTELLIGENCE (SEPARATES PROSPECT VS SIGNED COMMITMENT)
// ============================================================================
export function createSponsorCommercialRecord(input: {
  prospectId: string;
  organizationName: string;
  sponsorSectorCategory: string;
  recommendedTier: SponsorshipPackageType;
  targetProgrammeSlug: string;
  fitAssessment: string;
  proposedScopeSummary: string;
  actor: string;
}): SponsorCommercialRecord {
  const db = getAcqDb();
  const existing = db
    .prepare('SELECT * FROM acq_sponsor_records WHERE prospect_id = ? LIMIT 1')
    .get(input.prospectId) as Record<string, unknown> | undefined;
  const now = new Date().toISOString();
  if (existing) {
    db.prepare(`
      UPDATE acq_sponsor_records
      SET sponsor_sector_category = ?,
          recommended_tier = ?,
          target_programme_slug = ?,
          fit_assessment = ?,
          proposed_scope_summary = ?,
          updated_at = ?
      WHERE id = ?
    `).run(
      input.sponsorSectorCategory,
      input.recommendedTier,
      input.targetProgrammeSlug,
      input.fitAssessment,
      input.proposedScopeSummary,
      now,
      String(existing.id)
    );
    return mapSponsorRecordRow(
      db.prepare('SELECT * FROM acq_sponsor_records WHERE id = ?').get(String(existing.id)) as Record<
        string,
        unknown
      >
    );
  }

  const id = `sponc-${crypto.randomUUID().slice(0, 10)}`;
  db.prepare(`
    INSERT INTO acq_sponsor_records (
      id, prospect_id, organization_name, sponsor_sector_category, recommended_tier,
      target_programme_slug, fit_assessment, proposed_scope_summary,
      approval_status, agreement_status, invoice_status, contracted_amount_usd,
      paid_amount_usd, meeting_scheduled_at, agreement_reference, owner_notes, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'pending_owner', 'prospect_only', 'not_issued', 0, 0, NULL, '', '', ?, ?)
  `).run(
    id,
    input.prospectId,
    input.organizationName,
    input.sponsorSectorCategory,
    input.recommendedTier,
    input.targetProgrammeSlug,
    input.fitAssessment,
    input.proposedScopeSummary,
    now,
    now
  );
  appendAcqAuditInternal(
    db,
    input.actor,
    'sponsor_record.created',
    'acq_sponsor_record',
    id,
    `Created pending sponsor fit assessment for ${input.organizationName} (${input.recommendedTier})`
  );
  return mapSponsorRecordRow(
    db.prepare('SELECT * FROM acq_sponsor_records WHERE id = ?').get(id) as Record<string, unknown>
  );
}

export function updateSponsorCommercialRecordByOwner(
  recordId: string,
  patch: {
    approvalStatus?: SponsorCommercialRecord['approvalStatus'];
    agreementStatus?: SponsorCommercialRecord['agreementStatus'];
    invoiceStatus?: SponsorCommercialRecord['invoiceStatus'];
    contractedAmountUsd?: number;
    paidAmountUsd?: number;
    meetingScheduledAt?: string | null;
    agreementReference?: string;
    ownerNotes?: string;
  },
  actor: string
): { ok: boolean; record?: SponsorCommercialRecord; error?: string } {
  const db = getAcqDb();
  const row = db.prepare('SELECT * FROM acq_sponsor_records WHERE id = ?').get(recordId) as
    | Record<string, unknown>
    | undefined;
  if (!row) return { ok: false, error: 'Sponsor commercial record not found.' };
  const current = mapSponsorRecordRow(row);

  const nextApproval = patch.approvalStatus ?? current.approvalStatus;
  const nextAgreement = patch.agreementStatus ?? current.agreementStatus;
  const nextRef = patch.agreementReference !== undefined ? patch.agreementReference.trim() : current.agreementReference;

  if (nextAgreement === 'signed_committed') {
    if (nextApproval !== 'approved_for_discussion') {
      return {
        ok: false,
        error: 'Sponsor agreement cannot be marked signed/secured without prior Owner approval.'
      };
    }
    if (!nextRef) {
      return {
        ok: false,
        error: 'A signed agreement reference ID is required before marking a sponsor as secured.'
      };
    }
  }

  const now = new Date().toISOString();
  db.prepare(`
    UPDATE acq_sponsor_records
    SET approval_status = ?,
        agreement_status = ?,
        invoice_status = ?,
        contracted_amount_usd = ?,
        paid_amount_usd = ?,
        meeting_scheduled_at = ?,
        agreement_reference = ?,
        owner_notes = ?,
        updated_at = ?
    WHERE id = ?
  `).run(
    nextApproval,
    nextAgreement,
    patch.invoiceStatus ?? current.invoiceStatus,
    patch.contractedAmountUsd !== undefined ? Math.max(0, Number(patch.contractedAmountUsd)) : current.contractedAmountUsd,
    patch.paidAmountUsd !== undefined ? Math.max(0, Number(patch.paidAmountUsd)) : current.paidAmountUsd,
    patch.meetingScheduledAt !== undefined ? patch.meetingScheduledAt : current.meetingScheduledAt,
    nextRef,
    patch.ownerNotes !== undefined ? patch.ownerNotes.trim() : current.ownerNotes,
    now,
    recordId
  );

  appendAcqAuditInternal(
    db,
    actor,
    'sponsor_record.owner_updated',
    'acq_sponsor_record',
    recordId,
    `Updated ${current.organizationName}: approval=${nextApproval}, agreement=${nextAgreement}`
  );

  const updated = mapSponsorRecordRow(
    db.prepare('SELECT * FROM acq_sponsor_records WHERE id = ?').get(recordId) as Record<string, unknown>
  );
  return { ok: true, record: updated };
}

export function listSponsorCommercialRecords(): SponsorCommercialRecord[] {
  const db = getAcqDb();
  const rows = db.prepare('SELECT * FROM acq_sponsor_records ORDER BY updated_at DESC').all() as Array<
    Record<string, unknown>
  >;
  return rows.map(mapSponsorRecordRow);
}

// ============================================================================
// PARTICIPANT ACQUISITION & COMING SOON RECOMMENDATIONS
// ============================================================================
export function registerParticipantAcquisitionProfile(input: {
  fullName: string;
  email: string;
  organizationName?: string;
  country: string;
  audienceRole: ParticipantAudienceRole;
  interests: string[];
  recommendedProgrammeSlugs: string[];
  registrationTrack: ParticipantAcquisitionProfile['registrationTrack'];
  groupSize?: number;
  consentReminderEmails: boolean;
}): { profile: ParticipantAcquisitionProfile; suppressed: boolean } {
  const db = getAcqDb();
  const emailNorm = input.email.trim().toLowerCase();
  const suppressed = isEmailOrDomainSuppressed(emailNorm);
  const now = new Date().toISOString();
  const noticeText =
    'Recorded as Coming Soon Pre-Launch Registration / Alert Subscription. Official opening dates and confirmed seats await Platform Owner programme activation.';

  const existing = db.prepare('SELECT * FROM acq_participant_profiles WHERE email = ?').get(emailNorm) as
    | Record<string, unknown>
    | undefined;

  if (existing) {
    db.prepare(`
      UPDATE acq_participant_profiles
      SET full_name = ?,
          organization_name = ?,
          country = ?,
          audience_role = ?,
          interests_json = ?,
          recommended_programme_slugs_json = ?,
          registration_track = ?,
          group_size = ?,
          consent_reminder_emails = ?,
          opted_out = ?,
          updated_at = ?
      WHERE id = ?
    `).run(
      input.fullName.trim(),
      (input.organizationName || '').trim(),
      input.country.trim(),
      input.audienceRole,
      JSON.stringify(input.interests.slice(0, 12)),
      JSON.stringify(input.recommendedProgrammeSlugs.slice(0, 10)),
      input.registrationTrack,
      Math.max(1, Number(input.groupSize || 1)),
      !suppressed && input.consentReminderEmails ? 1 : 0,
      suppressed ? 1 : 0,
      now,
      String(existing.id)
    );
    return {
      profile: mapParticipantRow(
        db.prepare('SELECT * FROM acq_participant_profiles WHERE id = ?').get(String(existing.id)) as Record<
          string,
          unknown
        >
      ),
      suppressed
    };
  }

  const id = `part-${crypto.randomUUID().slice(0, 12)}`;
  db.prepare(`
    INSERT INTO acq_participant_profiles (
      id, full_name, email, organization_name, country, audience_role,
      interests_json, recommended_programme_slugs_json, registration_track,
      group_size, programme_status_notice, consent_reminder_emails, opted_out,
      verified_email_notice, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending_confirmation', ?, ?)
  `).run(
    id,
    input.fullName.trim(),
    emailNorm,
    (input.organizationName || '').trim(),
    input.country.trim(),
    input.audienceRole,
    JSON.stringify(input.interests.slice(0, 12)),
    JSON.stringify(input.recommendedProgrammeSlugs.slice(0, 10)),
    input.registrationTrack,
    Math.max(1, Number(input.groupSize || 1)),
    noticeText,
    !suppressed && input.consentReminderEmails ? 1 : 0,
    suppressed ? 1 : 0,
    now,
    now
  );

  appendAcqAuditInternal(
    db,
    emailNorm,
    'participant.registered_notice',
    'acq_participant',
    id,
    `Role=${input.audienceRole}, track=${input.registrationTrack}, consent=${input.consentReminderEmails}`
  );

  return {
    profile: mapParticipantRow(
      db.prepare('SELECT * FROM acq_participant_profiles WHERE id = ?').get(id) as Record<string, unknown>
    ),
    suppressed
  };
}

export function listParticipantAcquisitionProfiles(): ParticipantAcquisitionProfile[] {
  const db = getAcqDb();
  const rows = db.prepare('SELECT * FROM acq_participant_profiles ORDER BY created_at DESC').all() as Array<
    Record<string, unknown>
  >;
  return rows.map(mapParticipantRow);
}

// ============================================================================
// CONSENT, SUPPRESSION LIST & OUTREACH COMPLIANCE LEDGER
// ============================================================================
export function isEmailOrDomainSuppressed(emailOrDomain: string): boolean {
  const db = getAcqDb();
  const norm = emailOrDomain.trim().toLowerCase();
  if (!norm) return false;
  const legacyOptOuts = getOptOutEmails();
  if (legacyOptOuts.has(norm)) return true;

  const domain = norm.includes('@') ? norm.split('@')[1] : norm;
  const match = db
    .prepare(`SELECT id FROM acq_suppression_consent WHERE email_or_domain = ? OR email_or_domain = ? LIMIT 1`)
    .get(norm, domain);
  return Boolean(match);
}

export function addSuppressionEntry(input: {
  emailOrDomain: string;
  reason: string;
  source: ConsentSuppressionEntry['source'];
  actor: string;
}): ConsentSuppressionEntry {
  const db = getAcqDb();
  const norm = input.emailOrDomain.trim().toLowerCase();
  const kind: 'email' | 'domain' = norm.includes('@') ? 'email' : 'domain';
  const now = new Date().toISOString();
  const existing = db
    .prepare('SELECT * FROM acq_suppression_consent WHERE email_or_domain = ?')
    .get(norm) as Record<string, unknown> | undefined;

  if (!existing) {
    const id = `supp-${crypto.randomUUID().slice(0, 10)}`;
    db.prepare(`
      INSERT INTO acq_suppression_consent (id, email_or_domain, kind, reason, source, created_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(id, norm, kind, input.reason.slice(0, 300), input.source, now);
  }

  // Cascade suppression to matching participant profiles and prospects
  if (kind === 'email') {
    db.prepare(
      `UPDATE acq_participant_profiles SET opted_out = 1, consent_reminder_emails = 0, updated_at = ? WHERE email = ?`
    ).run(now, norm);
  }
  const prospects = db.prepare('SELECT * FROM acq_prospects').all() as Array<Record<string, unknown>>;
  for (const row of prospects) {
    const contact = String(row.public_contact_channel || '').toLowerCase();
    const dom = String(row.normalized_domain || '').toLowerCase();
    if (contact === norm || (kind === 'domain' && dom === norm) || (kind === 'email' && contact.endsWith(`@${norm.split('@')[1] || ''}`) && dom === norm.split('@')[1])) {
      if (String(row.pipeline_stage) !== 'OPTED_OUT') {
        transitionProspectStage({
          prospectId: String(row.id),
          toStage: 'OPTED_OUT',
          actor: input.actor,
          actorType: 'system',
          reason: `Suppressed via ${input.source}: ${input.reason}`
        });
      }
    }
  }

  appendAcqAuditInternal(
    db,
    input.actor,
    'compliance.suppressed',
    'acq_suppression',
    norm,
    `${kind} added to suppression ledger (${input.source}): ${input.reason}`
  );

  const row = db
    .prepare('SELECT * FROM acq_suppression_consent WHERE email_or_domain = ?')
    .get(norm) as Record<string, unknown>;
  return {
    id: String(row.id),
    emailOrDomain: String(row.email_or_domain),
    kind: row.kind as 'email' | 'domain',
    reason: String(row.reason),
    source: row.source as ConsentSuppressionEntry['source'],
    createdAt: String(row.created_at)
  };
}

export function listSuppressionEntries(): ConsentSuppressionEntry[] {
  const db = getAcqDb();
  const rows = db.prepare('SELECT * FROM acq_suppression_consent ORDER BY created_at DESC').all() as Array<
    Record<string, unknown>
  >;
  return rows.map((r) => ({
    id: String(r.id),
    emailOrDomain: String(r.email_or_domain),
    kind: r.kind as 'email' | 'domain',
    reason: String(r.reason),
    source: r.source as ConsentSuppressionEntry['source'],
    createdAt: String(r.created_at)
  }));
}

export function evaluateOutreachCompliance(input: {
  recipientEmail: string;
  ownerApproved: boolean;
  programmeSlug: string;
}): OutreachDraftRecord['complianceChecks'] {
  const db = getAcqDb();
  const emailNorm = input.recipientEmail.trim().toLowerCase();
  const hasPublicOrConsentedContact = Boolean(emailNorm && emailNorm.includes('@') && emailNorm.includes('.'));
  const notOnSuppressionList = !isEmailOrDomainSuppressed(emailNorm);

  // Deduplication check: no draft or sent outreach to same recipient + programme within 14 days
  const fourteenDaysAgo = new Date(Date.now() - 1000 * 60 * 60 * 24 * 14).toISOString();
  const recentDup = db
    .prepare(
      `SELECT id FROM acq_outreach_drafts
       WHERE recipient_email = ? AND programme_slug = ? AND send_status = 'sent_via_resend' AND sent_at >= ?
       LIMIT 1`
    )
    .get(emailNorm, input.programmeSlug, fourteenDaysAgo);
  const notDuplicateRecentSend = !recentDup;

  // Global hourly rate cap across outbound sends (max 25/hour)
  const oneHourAgo = new Date(Date.now() - 1000 * 60 * 60).toISOString();
  const sentLastHour = (
    db
      .prepare(`SELECT COUNT(*) as cnt FROM acq_outreach_drafts WHERE send_status = 'sent_via_resend' AND sent_at >= ?`)
      .get(oneHourAgo) as { cnt: number }
  ).cnt;
  const withinRateCap = Number(sentLastHour || 0) < 25;

  const passedAllPreSendChecks =
    hasPublicOrConsentedContact &&
    notOnSuppressionList &&
    notDuplicateRecentSend &&
    withinRateCap &&
    input.ownerApproved;

  return {
    hasPublicOrConsentedContact,
    notOnSuppressionList,
    notDuplicateRecentSend,
    withinRateCap,
    ownerApproved: input.ownerApproved,
    passedAllPreSendChecks
  };
}

export function createOutreachDraft(input: {
  prospectId: string;
  recipientEmail: string;
  recipientOrg: string;
  communicationType: OutreachCommunicationType;
  programmeSlug: string;
  programmeTitle: string;
  subject: string;
  bodyText: string;
  rationale: string;
  consentBasis: string;
  createdByAgent: AcquisitionAgentId;
}): OutreachDraftRecord {
  const db = getAcqDb();
  const id = `outd-${crypto.randomUUID().slice(0, 12)}`;
  const now = new Date().toISOString();
  const checks = evaluateOutreachCompliance({
    recipientEmail: input.recipientEmail,
    ownerApproved: false,
    programmeSlug: input.programmeSlug
  });

  db.prepare(`
    INSERT INTO acq_outreach_drafts (
      id, prospect_id, recipient_email, recipient_org, communication_type,
      programme_slug, programme_title, subject, body_text, rationale, consent_basis,
      compliance_checks_json, owner_approval_status, approved_by, approved_at,
      send_status, send_provider_message_id, send_error, created_by_agent, created_at, sent_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending_owner', NULL, NULL, 'draft', NULL, NULL, ?, ?, NULL)
  `).run(
    id,
    input.prospectId,
    input.recipientEmail.trim().toLowerCase(),
    input.recipientOrg.trim(),
    input.communicationType,
    input.programmeSlug,
    input.programmeTitle,
    input.subject.trim(),
    input.bodyText.trim(),
    input.rationale.trim(),
    input.consentBasis.trim(),
    JSON.stringify(checks),
    input.createdByAgent,
    now
  );

  // Move prospect to APPROVAL_PENDING if currently QUALIFIED/RESEARCHED
  const pros = getProspectById(input.prospectId);
  if (pros && (pros.pipelineStage === 'DISCOVERED' || pros.pipelineStage === 'RESEARCHED' || pros.pipelineStage === 'QUALIFIED')) {
    transitionProspectStage({
      prospectId: input.prospectId,
      toStage: 'APPROVAL_PENDING',
      actor: input.createdByAgent,
      actorType: 'agent',
      reason: `Outreach draft ${id} queued for Owner approval`
    });
  }

  return getOutreachDraftById(id)!;
}

export function getOutreachDraftById(draftId: string): OutreachDraftRecord | null {
  const db = getAcqDb();
  const row = db.prepare('SELECT * FROM acq_outreach_drafts WHERE id = ?').get(draftId) as
    | Record<string, unknown>
    | undefined;
  return row ? mapOutreachDraftRow(row) : null;
}

export function listOutreachDrafts(): OutreachDraftRecord[] {
  const db = getAcqDb();
  const rows = db.prepare('SELECT * FROM acq_outreach_drafts ORDER BY created_at DESC').all() as Array<
    Record<string, unknown>
  >;
  return rows.map(mapOutreachDraftRow);
}

export function decideOutreachDraftApproval(
  draftId: string,
  decision: 'approved' | 'rejected',
  actor: string
): OutreachDraftRecord | null {
  const db = getAcqDb();
  const draft = getOutreachDraftById(draftId);
  if (!draft) return null;
  const now = new Date().toISOString();
  const nextChecks = evaluateOutreachCompliance({
    recipientEmail: draft.recipientEmail,
    ownerApproved: decision === 'approved',
    programmeSlug: draft.programmeSlug
  });

  db.prepare(`
    UPDATE acq_outreach_drafts
    SET owner_approval_status = ?,
        approved_by = ?,
        approved_at = ?,
        compliance_checks_json = ?,
        send_status = ?
    WHERE id = ?
  `).run(
    decision,
    actor,
    now,
    JSON.stringify(nextChecks),
    decision === 'approved'
      ? nextChecks.passedAllPreSendChecks
        ? 'ready_to_send'
        : 'blocked_compliance'
      : 'blocked_compliance',
    draftId
  );

  if (decision === 'approved') {
    transitionProspectStage({
      prospectId: draft.prospectId,
      toStage: 'INVITATION_APPROVED',
      actor,
      actorType: 'owner',
      reason: `Outreach draft ${draftId} approved by Owner`
    });
  }

  appendAcqAuditInternal(
    db,
    actor,
    `outreach_draft.${decision}`,
    'acq_outreach_draft',
    draftId,
    `Draft for ${draft.recipientOrg} (${draft.programmeTitle}) ${decision}`
  );
  return getOutreachDraftById(draftId);
}

export function recordOutreachSendOutcome(input: {
  draftId: string;
  sendStatus: OutreachDraftRecord['sendStatus'];
  complianceChecks: OutreachDraftRecord['complianceChecks'];
  providerMessageId?: string | null;
  errorMessage?: string | null;
  actor: string;
}): OutreachDraftRecord | null {
  const db = getAcqDb();
  const draft = getOutreachDraftById(input.draftId);
  if (!draft) return null;
  const now = new Date().toISOString();
  db.prepare(`
    UPDATE acq_outreach_drafts
    SET send_status = ?,
        compliance_checks_json = ?,
        send_provider_message_id = ?,
        send_error = ?,
        sent_at = CASE WHEN ? = 'sent_via_resend' THEN ? ELSE sent_at END
    WHERE id = ?
  `).run(
    input.sendStatus,
    JSON.stringify(input.complianceChecks),
    input.providerMessageId || null,
    input.errorMessage || null,
    input.sendStatus,
    now,
    input.draftId
  );

  if (input.sendStatus === 'sent_via_resend') {
    transitionProspectStage({
      prospectId: draft.prospectId,
      toStage: 'INVITATION_SENT',
      actor: input.actor,
      actorType: 'owner',
      reason: `Dispatched verified email (Resend ID: ${input.providerMessageId || 'recorded'})`
    });
  }

  appendAcqAuditInternal(
    db,
    input.actor,
    'outreach_draft.send_attempt',
    'acq_outreach_draft',
    input.draftId,
    `Send status=${input.sendStatus}${input.errorMessage ? ` · ${input.errorMessage}` : ''}`
  );
  return getOutreachDraftById(input.draftId);
}

// ============================================================================
// SOVEREIGN CAMPAIGNS & 24-PROGRAMME COVERAGE INTELLIGENCE
// ============================================================================
export function createCampaignPlanRecord(input: {
  title: string;
  programmeSlug: string;
  programmeTitle: string;
  targetKinds: AcquisitionProspectKind[];
  targetIndustries: string[];
  targetCountries: string[];
  targetSponsorTypes: SponsorshipPackageType[];
  targetParticipantRoles: ParticipantAudienceRole[];
  assignedAgents: AcquisitionAgentId[];
  rationale: string;
  recommendedDailyOutreachCap?: number;
  actor: string;
}): AcquisitionCampaignPlan {
  const db = getAcqDb();
  const id = `camp-${crypto.randomUUID().slice(0, 12)}`;
  const now = new Date().toISOString();
  const boundaryNote =
    'Sovereign Campaign Plan Boundary: Cannot sign legal/financial contracts, override Owner pricing, promise exclusive sponsorships, or alter programme Coming Soon status without explicit Owner action.';

  db.prepare(`
    INSERT INTO acq_campaigns (
      id, title, programme_slug, programme_title, target_kinds_json,
      target_industries_json, target_countries_json, target_sponsor_types_json,
      target_participant_roles_json, assigned_agents_json, rationale,
      recommended_daily_outreach_cap, status, sovereign_boundary_note, approved_by, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'recommended', ?, NULL, ?, ?)
  `).run(
    id,
    input.title.trim(),
    input.programmeSlug,
    input.programmeTitle,
    JSON.stringify(input.targetKinds),
    JSON.stringify(input.targetIndustries),
    JSON.stringify(input.targetCountries),
    JSON.stringify(input.targetSponsorTypes),
    JSON.stringify(input.targetParticipantRoles),
    JSON.stringify(input.assignedAgents),
    input.rationale.trim(),
    Math.min(50, Math.max(1, Number(input.recommendedDailyOutreachCap || 15))),
    boundaryNote,
    now,
    now
  );

  appendAcqAuditInternal(
    db,
    input.actor,
    'campaign.recommended',
    'acq_campaign',
    id,
    `Proposed campaign "${input.title}" for ${input.programmeTitle}`
  );
  return mapCampaignRow(db.prepare('SELECT * FROM acq_campaigns WHERE id = ?').get(id) as Record<string, unknown>);
}

export function updateCampaignPlanStatus(
  campaignId: string,
  status: AcquisitionCampaignPlan['status'],
  actor: string
): AcquisitionCampaignPlan | null {
  const db = getAcqDb();
  const existing = db.prepare('SELECT * FROM acq_campaigns WHERE id = ?').get(campaignId) as
    | Record<string, unknown>
    | undefined;
  if (!existing) return null;
  const now = new Date().toISOString();
  db.prepare(`
    UPDATE acq_campaigns
    SET status = ?,
        approved_by = CASE WHEN ? IN ('owner_approved', 'active') THEN ? ELSE approved_by END,
        updated_at = ?
    WHERE id = ?
  `).run(status, status, actor, now, campaignId);

  appendAcqAuditInternal(
    db,
    actor,
    `campaign.${status}`,
    'acq_campaign',
    campaignId,
    `Campaign "${String(existing.title)}" set to ${status}`
  );
  return mapCampaignRow(db.prepare('SELECT * FROM acq_campaigns WHERE id = ?').get(campaignId) as Record<string, unknown>);
}

export function listCampaignPlans(): AcquisitionCampaignPlan[] {
  const db = getAcqDb();
  const rows = db.prepare('SELECT * FROM acq_campaigns ORDER BY created_at DESC').all() as Array<Record<string, unknown>>;
  return rows.map(mapCampaignRow);
}

// ============================================================================
// GDPR / LEGAL EXPORT, DELETION & RETENTION SWEEP
// ============================================================================
export function exportProspectDataPackage(prospectId: string, actor: string): Record<string, unknown> | null {
  const db = getAcqDb();
  const prospect = getProspectById(prospectId);
  if (!prospect) return null;
  const transitions = listProspectTransitions(prospectId);
  const sponsorRecords = listSponsorCommercialRecords().filter((s) => s.prospectId === prospectId);
  const outreachDrafts = listOutreachDrafts().filter((d) => d.prospectId === prospectId);
  appendAcqAuditInternal(db, actor, 'compliance.gdpr_export', 'acq_prospect', prospectId, `Exported record for ${prospect.organizationName}`);
  return {
    exportedAt: new Date().toISOString(),
    prospect,
    pipelineTransitions: transitions,
    sponsorCommercialRecords: sponsorRecords,
    outreachDrafts
  };
}

export function deleteProspectDataRecord(
  prospectId: string,
  actor: string,
  addToSuppression = true
): { ok: boolean; suppressedIdentifier?: string } {
  const db = getAcqDb();
  const prospect = getProspectById(prospectId);
  if (!prospect) return { ok: false };

  const contact = prospect.publicContactChannel;
  const domain = prospect.normalizedDomain;

  db.prepare('DELETE FROM acq_prospects WHERE id = ?').run(prospectId);
  appendAcqAuditInternal(
    db,
    actor,
    'compliance.gdpr_delete',
    'acq_prospect',
    prospectId,
    `Deleted prospect ${prospect.organizationName} (${prospect.normalizedDomain || 'no-domain'})`
  );

  let suppressedIdentifier: string | undefined;
  if (addToSuppression && (contact.includes('@') || domain)) {
    const target = contact.includes('@') ? contact : domain;
    addSuppressionEntry({
      emailOrDomain: target,
      reason: 'Deleted under legal/privacy erasure control',
      source: 'gdpr_erasure',
      actor
    });
    suppressedIdentifier = target;
  }

  return { ok: true, suppressedIdentifier };
}

export function runAcquisitionRetentionSweep(actor: string): { deletedExpiredProspects: number } {
  const db = getAcqDb();
  const now = new Date().toISOString();
  // Delete only expired unengaged unverified raw prospect drafts (never delete active/verified/commercial entities)
  const res = db
    .prepare(
      `DELETE FROM acq_prospects
       WHERE retention_expires_at < ?
         AND verification_status IN ('unverified', 'flagged_suspicious')
         AND pipeline_stage IN ('DISCOVERED', 'RESEARCHED', 'UNRESPONSIVE', 'REJECTED')`
    )
    .run(now);
  const deleted = Number(res.changes || 0);
  if (deleted > 0) {
    appendAcqAuditInternal(
      db,
      actor,
      'compliance.retention_sweep',
      'acq_prospects',
      'retention-policy',
      `Purged ${deleted} expired unengaged/unverified prospect records`
    );
  }
  return { deletedExpiredProspects: deleted };
}

// ============================================================================
// COVERAGE GAP ANALYZER & FULL OWNER COMMAND OVERVIEW
// ============================================================================
export function buildProgrammeGapReports(): ProgrammeGapReportItem[] {
  const programmes = listGlobalProgrammes(true);
  const prospects = listProspects();
  const sponsorRecords = listSponsorCommercialRecords();
  const participants = listParticipantAcquisitionProfiles();
  const campaigns = listCampaignPlans();

  return programmes.map((prog) => {
    const progProspects = prospects.filter((p) => p.matchedProgrammeSlugs.includes(prog.slug));
    const exhibitorProspects = progProspects.filter((p) => p.prospectKind === 'exhibitor' || p.prospectKind === 'partner');
    const sponsorProspects = progProspects.filter((p) => p.prospectKind === 'sponsor');
    const progSponsors = sponsorRecords.filter((s) => s.targetProgrammeSlug === prog.slug);
    const signedSponsors = progSponsors.filter((s) => s.agreementStatus === 'signed_committed').length;
    const participantLeads = participants.filter((pt) => pt.recommendedProgrammeSlugs.includes(prog.slug)).length;

    const coveredIndustries = new Set(
      progProspects.map((p) => p.industryOrCategory.toLowerCase()).filter(Boolean)
    );
    const uncoveredIndustries = ACQUISITION_EXHIBITOR_INDUSTRIES.filter(
      (ind) => !coveredIndustries.has(ind.toLowerCase()) && !prog.category.toLowerCase().includes(ind.toLowerCase().split(' ')[0])
    ).slice(0, 6);

    const coveredSponsorSectors = new Set(
      progSponsors.map((s) => s.sponsorSectorCategory.toLowerCase()).filter(Boolean)
    );
    const missingSponsorCategories = ACQUISITION_SPONSOR_SECTORS.filter(
      (sec) => !coveredSponsorSectors.has(sec.toLowerCase())
    ).slice(0, 6);

    const countriesSet = new Set(progProspects.map((p) => p.country.trim()).filter(Boolean));
    const activeCampaignsCount = campaigns.filter(
      (c) => c.programmeSlug === prog.slug && (c.status === 'active' || c.status === 'owner_approved')
    ).length;

    return {
      programmeSlug: prog.slug,
      programmeNumber: prog.programmeNumber,
      programmeTitle: prog.title,
      status: prog.status,
      totalProspects: progProspects.length,
      exhibitorProspects: exhibitorProspects.length,
      sponsorProspects: sponsorProspects.length,
      participantLeads,
      signedSponsors,
      uncoveredIndustries: Array.from(uncoveredIndustries),
      missingSponsorCategories: Array.from(missingSponsorCategories),
      countriesCoveredCount: countriesSet.size,
      activeCampaignsCount
    };
  });
}

export function getGlobalAcquisitionOverview(aegisConnected = true): GlobalAcquisitionOverview {
  const db = getAcqDb();
  const agents = listAcquisitionAgents();
  const prospects = listProspects();
  const sponsorRecords = listSponsorCommercialRecords();
  const participantProfiles = listParticipantAcquisitionProfiles();
  const outreachDrafts = listOutreachDrafts();
  const suppressionEntries = listSuppressionEntries();
  const campaigns = listCampaignPlans();
  const jobs = listAgentJobs(80);
  const auditLogs = (
    db.prepare('SELECT * FROM acq_audit_logs ORDER BY created_at DESC LIMIT 120').all() as Array<
      Record<string, unknown>
    >
  ).map((r) => ({
    id: String(r.id),
    actor: String(r.actor),
    action: String(r.action),
    targetType: String(r.target_type),
    targetId: String(r.target_id),
    details: String(r.details),
    createdAt: String(r.created_at)
  }));

  const programmeGaps = buildProgrammeGapReports();
  const ownerSnapshot = getOwnerOverviewSnapshot();

  const countriesSet = new Set(
    [
      ...prospects.map((p) => p.country.trim()),
      ...participantProfiles.map((pt) => pt.country.trim())
    ].filter(Boolean)
  );
  const industriesSet = new Set(prospects.map((p) => p.industryOrCategory.trim()).filter(Boolean));

  const signedSponsors = sponsorRecords.filter((s) => s.agreementStatus === 'signed_committed');
  const contractedSponsorValueUsd = signedSponsors.reduce((sum, s) => sum + s.contractedAmountUsd, 0);
  const paidSponsorValueUsd = signedSponsors.reduce((sum, s) => sum + s.paidAmountUsd, 0);
  const outstandingSponsorInvoicesUsd = Math.max(0, contractedSponsorValueUsd - paidSponsorValueUsd);
  const totalTrackedApiCostUsd = Number(
    agents.reduce((sum, a) => sum + a.trackedCostUsd, 0).toFixed(6)
  );

  const pendingDrafts = outreachDrafts.filter((d) => d.ownerApprovalStatus === 'pending_owner').length;
  const pendingCampaigns = campaigns.filter((c) => c.status === 'recommended').length;
  const pendingSponsors = sponsorRecords.filter((s) => s.approvalStatus === 'pending_owner').length;

  return {
    agents,
    prospects,
    sponsorRecords,
    participantProfiles,
    outreachDrafts,
    suppressionEntries,
    campaigns,
    jobs,
    auditLogs,
    programmeGaps,
    coverageSummary: {
      totalCountriesCovered: countriesSet.size,
      countriesList: Array.from(countriesSet).sort(),
      totalIndustriesCovered: industriesSet.size,
      totalVerifiedExhibitorProspects: prospects.filter(
        (p) =>
          (p.prospectKind === 'exhibitor' || p.prospectKind === 'partner') &&
          (p.verificationStatus === 'url_verified' || p.verificationStatus === 'human_verified')
      ).length,
      totalQualifiedSponsors: sponsorRecords.length,
      totalSignedSponsors: signedSponsors.length,
      totalParticipantNoticeSubscribers: participantProfiles.filter((pt) => !pt.optedOut).length,
      pendingOwnerApprovals: pendingDrafts + pendingCampaigns + pendingSponsors,
      failedJobsCount: jobs.filter((j) => j.status === 'failed').length,
      totalTrackedApiCostUsd
    },
    commercialSummary: {
      verifiedExhibitorPaymentsCount: ownerSnapshot.revenueTotals.verifiedPaymentsCount,
      verifiedExhibitorRevenueNgn: ownerSnapshot.revenueTotals.verifiedRevenueNgn,
      verifiedExhibitorRevenueUsd: ownerSnapshot.revenueTotals.verifiedRevenueUsd,
      signedSponsorCommitmentsCount: signedSponsors.length,
      contractedSponsorValueUsd,
      paidSponsorValueUsd,
      outstandingSponsorInvoicesUsd,
      trackedAcquisitionCostUsd: totalTrackedApiCostUsd
    },
    capabilities: {
      geminiConfigured: isGeminiConfigured(),
      resendConfigured: Boolean(process.env.RESEND_API_KEY?.trim()),
      paystackConfigured: isPaystackConfigured(),
      aegisConnected
    }
  };
}
