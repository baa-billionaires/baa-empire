import type { Express, Request, Response } from 'express';
import {
  OUTREACH_TYPE_LABELS,
  PARTICIPANT_AUDIENCE_ROLES,
  PIPELINE_EXCEPTION_STAGES,
  PIPELINE_MAIN_STAGES
} from '../data/expoverseAcquisitionCatalog';
import { requireAdminAuth } from './adminAuthHelper';
import { buildAegisOverview } from './aegisNexusEngine';
import {
  addSuppressionEntry,
  decideOutreachDraftApproval,
  decideProspectAppeal,
  deleteProspectDataRecord,
  exportProspectDataPackage,
  getGlobalAcquisitionOverview,
  listProspectTransitions,
  registerParticipantAcquisitionProfile,
  requeueFailedJobRun,
  runAcquisitionRetentionSweep,
  submitProspectAppeal,
  toggleAcquisitionAgentPaused,
  transitionProspectStage,
  updateCampaignPlanStatus,
  updateProspectVerificationAndCuration,
  updateSponsorCommercialRecordByOwner
} from './expoverseAcquisitionDb';
import {
  computeParticipantRecommendations,
  dispatchOwnerApprovedOutreach,
  generateTailoredOutreachDraft,
  rescoreProspectWithCurator,
  runDiscoveryAction,
  runSovereignCoveragePlanner
} from './expoverseAcquisitionEngine';
import type {
  AcquisitionAgentId,
  AcquisitionCampaignPlan,
  AcquisitionPipelineStage,
  OutreachCommunicationType,
  ParticipantAudienceRole,
  ProspectVerificationStatus,
  SponsorshipPackageType
} from '../types/expoverseAcquisition';

const VALID_STAGES = new Set<string>([
  ...PIPELINE_MAIN_STAGES.map((s) => s.id),
  ...PIPELINE_EXCEPTION_STAGES.map((s) => s.id)
]);

const VALID_PARTICIPANT_ROLES = new Set<string>(PARTICIPANT_AUDIENCE_ROLES);

const acqRateBuckets = new Map<string, { count: number; resetAt: number }>();

function checkPublicRateLimit(key: string, maxRequests: number, windowMs: number): boolean {
  const now = Date.now();
  const bucket = acqRateBuckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    acqRateBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (bucket.count >= maxRequests) return false;
  bucket.count += 1;
  return true;
}

export function registerExpoverseAcquisitionRoutes(app: Express): void {
  // ==========================================================================
  // PUBLIC PARTICIPANT ACQUISITION, RECOMMENDATIONS & COMPLIANCE ROUTES
  // ==========================================================================
  app.get('/api/expoverse/acquisition/recommendations', (req: Request, res: Response) => {
    const rawRole = String(req.query.role || 'Visitor').trim();
    const audienceRole: ParticipantAudienceRole = VALID_PARTICIPANT_ROLES.has(rawRole)
      ? (rawRole as ParticipantAudienceRole)
      : 'Visitor';
    const rawInterests = String(req.query.interests || '').trim();
    const interests = rawInterests
      ? rawInterests
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
          .slice(0, 12)
      : [audienceRole];

    const result = computeParticipantRecommendations({ audienceRole, interests });
    return res.status(200).json({
      success: true,
      audienceRole,
      ...result
    });
  });

  app.post('/api/expoverse/acquisition/participants/register', (req: Request, res: Response) => {
    const ip = req.ip || 'unknown';
    if (!checkPublicRateLimit(`part_reg:${ip}`, 20, 60_000)) {
      return res.status(429).json({ error: 'Too many participant intake requests. Please wait a minute.' });
    }

    const fullName = String(req.body?.fullName || '').trim();
    const email = String(req.body?.email || '').trim().toLowerCase();
    const country = String(req.body?.country || '').trim();
    const rawRole = String(req.body?.audienceRole || 'Visitor').trim();
    const audienceRole: ParticipantAudienceRole = VALID_PARTICIPANT_ROLES.has(rawRole)
      ? (rawRole as ParticipantAudienceRole)
      : 'Visitor';

    if (!fullName || !email || !email.includes('@')) {
      return res.status(400).json({ error: 'Valid full name and business or personal email are required.' });
    }

    const interests = Array.isArray(req.body?.interests)
      ? req.body.interests.map((x: unknown) => String(x || '').trim()).filter(Boolean)
      : String(req.body?.interests || '')
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);

    const trackRaw = String(req.body?.registrationTrack || 'visitor_notice').trim();
    const allowedTracks = new Set([
      'visitor_notice',
      'delegate_notice',
      'speaker_proposal',
      'demonstrator_proposal',
      'workshop_interest',
      'group_institutional_registration'
    ]);
    const registrationTrack = allowedTracks.has(trackRaw)
      ? (trackRaw as
          | 'visitor_notice'
          | 'delegate_notice'
          | 'speaker_proposal'
          | 'demonstrator_proposal'
          | 'workshop_interest'
          | 'group_institutional_registration')
      : 'visitor_notice';

    const recs = computeParticipantRecommendations({
      audienceRole,
      interests: interests.length > 0 ? interests : [audienceRole]
    });

    const saved = registerParticipantAcquisitionProfile({
      fullName,
      email,
      organizationName: typeof req.body?.organizationName === 'string' ? req.body.organizationName : '',
      country: country || 'Global',
      audienceRole,
      interests,
      recommendedProgrammeSlugs: recs.recommendedProgrammes.map((p) => p.slug),
      registrationTrack,
      groupSize: Number(req.body?.groupSize || 1),
      consentReminderEmails: Boolean(req.body?.consentReminderEmails)
    });

    return res.status(201).json({
      success: true,
      profile: saved.profile,
      suppressed: saved.suppressed,
      recommendedProgrammes: recs.recommendedProgrammes,
      statusDisclaimer: recs.statusDisclaimer
    });
  });

  app.post('/api/expoverse/acquisition/consent/opt-out', (req: Request, res: Response) => {
    const ip = req.ip || 'unknown';
    if (!checkPublicRateLimit(`optout:${ip}`, 30, 60_000)) {
      return res.status(429).json({ error: 'Rate limit exceeded.' });
    }

    const emailOrDomain = String(req.body?.emailOrDomain || req.body?.email || '').trim().toLowerCase();
    if (!emailOrDomain || emailOrDomain.length < 3) {
      return res.status(400).json({ error: 'A valid email address or domain is required to process opt-out.' });
    }

    const entry = addSuppressionEntry({
      emailOrDomain,
      reason: String(req.body?.reason || 'Direct opt-out / unsubscribe request').trim(),
      source: 'public_opt_out',
      actor: emailOrDomain
    });

    return res.status(200).json({
      success: true,
      suppression: entry,
      message: `${entry.emailOrDomain} has been added to the permanent BAA EXPOVERSE suppression ledger and opted out of all outreach.`
    });
  });

  app.post('/api/expoverse/acquisition/prospects/appeal', (req: Request, res: Response) => {
    const ip = req.ip || 'unknown';
    if (!checkPublicRateLimit(`appeal:${ip}`, 10, 60_000)) {
      return res.status(429).json({ error: 'Too many appeal requests. Please wait a minute.' });
    }

    const identifier = String(req.body?.organizationOrEmail || '').trim();
    const appealNote = String(req.body?.appealNote || '').trim();
    const result = submitProspectAppeal({ organizationOrEmail: identifier, appealNote });
    if (!result.ok) {
      return res.status(404).json({ error: result.error });
    }
    return res.status(200).json({
      success: true,
      prospectId: result.prospectId,
      message: 'Appeal submitted cleanly for Platform Owner human verification review.'
    });
  });

  // ==========================================================================
  // PRIVATE OWNER GLOBAL ACQUISITION COMMAND CENTRE (STRICT OWNER AUTH)
  // ==========================================================================
  app.get('/api/expoverse/owner/acquisition/overview', requireAdminAuth, (_req: Request, res: Response) => {
    let aegisConnected = false;
    try {
      buildAegisOverview();
      aegisConnected = true;
    } catch {
      aegisConnected = false;
    }
    const overview = getGlobalAcquisitionOverview(aegisConnected);
    return res.status(200).json({ success: true, ...overview });
  });

  app.post('/api/expoverse/owner/acquisition/agents/:id/toggle', requireAdminAuth, (req: Request, res: Response) => {
    const actor = (req as Request & { adminActor?: string }).adminActor || 'platform-owner';
    const updated = toggleAcquisitionAgentPaused(
      req.params.id as AcquisitionAgentId,
      Boolean(req.body?.paused),
      actor
    );
    if (!updated) {
      return res.status(404).json({ error: 'Acquisition agent not found.' });
    }
    return res.status(200).json({ success: true, agent: updated });
  });

  app.post('/api/expoverse/owner/acquisition/discover', requireAdminAuth, async (req: Request, res: Response) => {
    const actor = (req as Request & { adminActor?: string }).adminActor || 'platform-owner';
    const agentRaw = String(req.body?.agentId || 'exhibitor-scout').trim();
    const agentId: 'exhibitor-scout' | 'sponsor-magnet-acq' | 'participant-scout' =
      agentRaw === 'sponsor-magnet-acq' || agentRaw === 'participant-scout' ? agentRaw : 'exhibitor-scout';

    const modeRaw = String(req.body?.mode || 'public_url_inspect').trim();
    const mode: 'gemini_search' | 'public_url_inspect' | 'operator_intake' =
      modeRaw === 'gemini_search' || modeRaw === 'operator_intake' ? modeRaw : 'public_url_inspect';

    try {
      const result = await runDiscoveryAction({
        agentId,
        mode,
        industryOrSector: String(req.body?.industryOrSector || 'Artificial Intelligence').trim(),
        countryOrRegion: String(req.body?.countryOrRegion || 'Global').trim(),
        programmeSlug: typeof req.body?.programmeSlug === 'string' ? req.body.programmeSlug.trim() : undefined,
        websiteUrl: typeof req.body?.websiteUrl === 'string' ? req.body.websiteUrl.trim() : undefined,
        organizationName:
          typeof req.body?.organizationName === 'string' ? req.body.organizationName.trim() : undefined,
        productsOrServices:
          typeof req.body?.productsOrServices === 'string' ? req.body.productsOrServices.trim() : undefined,
        publicContactChannel:
          typeof req.body?.publicContactChannel === 'string' ? req.body.publicContactChannel.trim() : undefined,
        sponsorshipType: req.body?.sponsorshipType as SponsorshipPackageType | undefined,
        actor
      });

      if (!result.ok) {
        return res.status(result.blockedReason?.includes('not configured') ? 503 : 400).json({
          success: false,
          error: result.blockedReason || 'Discovery action did not succeed.',
          job: result.job
        });
      }

      return res.status(200).json({
        success: true,
        ...result
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Discovery execution error.';
      if (msg.startsWith('ACQUISITION_AGENT_PAUSED:')) {
        return res.status(409).json({ error: `${msg.split(':')[1]} is currently paused by Owner control.` });
      }
      if (msg === 'ACQUISITION_AGENT_NOT_FOUND') {
        return res.status(404).json({ error: 'Acquisition agent not found.' });
      }
      return res.status(500).json({ error: msg });
    }
  });

  app.post('/api/expoverse/owner/acquisition/jobs/:id/retry', requireAdminAuth, (req: Request, res: Response) => {
    const actor = (req as Request & { adminActor?: string }).adminActor || 'platform-owner';
    const job = requeueFailedJobRun(req.params.id, actor);
    if (!job) return res.status(404).json({ error: 'Agent job not found.' });
    return res.status(200).json({ success: true, job });
  });

  app.get(
    '/api/expoverse/owner/acquisition/prospects/:id/transitions',
    requireAdminAuth,
    (req: Request, res: Response) => {
      const transitions = listProspectTransitions(req.params.id);
      return res.status(200).json({ success: true, transitions });
    }
  );

  app.patch('/api/expoverse/owner/acquisition/prospects/:id/stage', requireAdminAuth, (req: Request, res: Response) => {
    const actor = (req as Request & { adminActor?: string }).adminActor || 'platform-owner';
    const toStage = String(req.body?.toStage || '').trim();
    if (!VALID_STAGES.has(toStage)) {
      return res.status(400).json({ error: 'Invalid acquisition pipeline stage.' });
    }
    const reason = String(req.body?.reason || `Stage updated by ${actor}`).trim();
    const resStage = transitionProspectStage({
      prospectId: req.params.id,
      toStage: toStage as AcquisitionPipelineStage,
      actor,
      actorType: 'owner',
      reason
    });
    if (!resStage.ok) {
      return res.status(resStage.error === 'Prospect not found.' ? 404 : 400).json({ error: resStage.error });
    }
    return res.status(200).json({ success: true, prospect: resStage.prospect });
  });

  app.post(
    '/api/expoverse/owner/acquisition/prospects/:id/rescore',
    requireAdminAuth,
    (req: Request, res: Response) => {
      const actor = (req as Request & { adminActor?: string }).adminActor || 'platform-owner';
      try {
        const result = rescoreProspectWithCurator(req.params.id, actor);
        return res.status(200).json({ success: true, ...result });
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Unable to rescore prospect.';
        if (msg.startsWith('ACQUISITION_AGENT_PAUSED:')) {
          return res.status(409).json({ error: `${msg.split(':')[1]} is paused.` });
        }
        return res.status(msg === 'Prospect not found.' ? 404 : 500).json({ error: msg });
      }
    }
  );

  app.patch(
    '/api/expoverse/owner/acquisition/prospects/:id/verify',
    requireAdminAuth,
    (req: Request, res: Response) => {
      const actor = (req as Request & { adminActor?: string }).adminActor || 'platform-owner';
      const status = String(req.body?.verificationStatus || '').trim() as ProspectVerificationStatus;
      const allowed = new Set([
        'unverified',
        'url_verified',
        'human_verified',
        'flagged_suspicious',
        'duplicate_merged',
        'appeal_pending',
        'rejected'
      ]);
      if (!allowed.has(status)) {
        return res.status(400).json({ error: 'Invalid verification status.' });
      }
      const updated = updateProspectVerificationAndCuration({
        prospectId: req.params.id,
        verificationStatus: status,
        actor,
        note: typeof req.body?.note === 'string' ? req.body.note : undefined
      });
      if (!updated) return res.status(404).json({ error: 'Prospect not found.' });
      return res.status(200).json({ success: true, prospect: updated });
    }
  );

  app.post(
    '/api/expoverse/owner/acquisition/prospects/:id/appeal-decide',
    requireAdminAuth,
    (req: Request, res: Response) => {
      const actor = (req as Request & { adminActor?: string }).adminActor || 'platform-owner';
      const decision =
        req.body?.decision === 'upheld' ? 'upheld' : req.body?.decision === 'denied' ? 'denied' : null;
      if (!decision) return res.status(400).json({ error: 'Decision must be upheld or denied.' });
      const updated = decideProspectAppeal({
        prospectId: req.params.id,
        decision,
        actor,
        note: typeof req.body?.note === 'string' ? req.body.note : undefined
      });
      if (!updated) return res.status(404).json({ error: 'Prospect not found.' });
      return res.status(200).json({ success: true, prospect: updated });
    }
  );

  app.get(
    '/api/expoverse/owner/acquisition/prospects/:id/export',
    requireAdminAuth,
    (req: Request, res: Response) => {
      const actor = (req as Request & { adminActor?: string }).adminActor || 'platform-owner';
      const pkg = exportProspectDataPackage(req.params.id, actor);
      if (!pkg) return res.status(404).json({ error: 'Prospect not found.' });
      return res.status(200).json({ success: true, dataPackage: pkg });
    }
  );

  app.delete('/api/expoverse/owner/acquisition/prospects/:id', requireAdminAuth, (req: Request, res: Response) => {
    const actor = (req as Request & { adminActor?: string }).adminActor || 'platform-owner';
    const addSuppression = req.query.suppress !== 'false';
    const result = deleteProspectDataRecord(req.params.id, actor, addSuppression);
    if (!result.ok) return res.status(404).json({ error: 'Prospect not found.' });
    return res.status(200).json({
      success: true,
      suppressedIdentifier: result.suppressedIdentifier,
      message: 'Prospect record erased under Owner privacy/GDPR control.'
    });
  });

  app.patch('/api/expoverse/owner/acquisition/sponsors/:id', requireAdminAuth, (req: Request, res: Response) => {
    const actor = (req as Request & { adminActor?: string }).adminActor || 'platform-owner';
    const result = updateSponsorCommercialRecordByOwner(
      req.params.id,
      {
        approvalStatus: req.body?.approvalStatus,
        agreementStatus: req.body?.agreementStatus,
        invoiceStatus: req.body?.invoiceStatus,
        contractedAmountUsd:
          req.body?.contractedAmountUsd !== undefined ? Number(req.body.contractedAmountUsd) : undefined,
        paidAmountUsd: req.body?.paidAmountUsd !== undefined ? Number(req.body.paidAmountUsd) : undefined,
        meetingScheduledAt:
          req.body?.meetingScheduledAt !== undefined ? req.body.meetingScheduledAt : undefined,
        agreementReference:
          typeof req.body?.agreementReference === 'string' ? req.body.agreementReference : undefined,
        ownerNotes: typeof req.body?.ownerNotes === 'string' ? req.body.ownerNotes : undefined
      },
      actor
    );
    if (!result.ok) {
      return res.status(result.error?.includes('not found') ? 404 : 400).json({ error: result.error });
    }
    return res.status(200).json({ success: true, record: result.record });
  });

  app.post('/api/expoverse/owner/acquisition/outreach/draft', requireAdminAuth, async (req: Request, res: Response) => {
    const actor = (req as Request & { adminActor?: string }).adminActor || 'platform-owner';
    const prospectId = String(req.body?.prospectId || '').trim();
    const programmeSlug = String(req.body?.programmeSlug || '').trim();
    const commRaw = String(req.body?.communicationType || 'exhibitor_invitation').trim();
    const communicationType: OutreachCommunicationType = Object.prototype.hasOwnProperty.call(
      OUTREACH_TYPE_LABELS,
      commRaw
    )
      ? (commRaw as OutreachCommunicationType)
      : 'exhibitor_invitation';

    if (!prospectId || !programmeSlug) {
      return res.status(400).json({ error: 'prospectId and programmeSlug are required.' });
    }

    try {
      const result = await generateTailoredOutreachDraft({
        prospectId,
        programmeSlug,
        communicationType,
        recipientEmail: typeof req.body?.recipientEmail === 'string' ? req.body.recipientEmail : undefined,
        actor
      });
      if (!result.ok) {
        return res.status(400).json({ error: result.error || 'Could not draft outreach.', job: result.job });
      }
      return res.status(201).json({ success: true, draft: result.draft, job: result.job });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Outreach drafting error.';
      if (msg.startsWith('ACQUISITION_AGENT_PAUSED:')) {
        return res.status(409).json({ error: `${msg.split(':')[1]} is currently paused.` });
      }
      return res.status(msg === 'Prospect not found.' ? 404 : 500).json({ error: msg });
    }
  });

  app.patch(
    '/api/expoverse/owner/acquisition/outreach/:id/decide',
    requireAdminAuth,
    (req: Request, res: Response) => {
      const actor = (req as Request & { adminActor?: string }).adminActor || 'platform-owner';
      const decision =
        req.body?.decision === 'approved' ? 'approved' : req.body?.decision === 'rejected' ? 'rejected' : null;
      if (!decision) return res.status(400).json({ error: 'Decision must be approved or rejected.' });
      const draft = decideOutreachDraftApproval(req.params.id, decision, actor);
      if (!draft) return res.status(404).json({ error: 'Outreach draft not found.' });
      return res.status(200).json({ success: true, draft });
    }
  );

  app.post(
    '/api/expoverse/owner/acquisition/outreach/:id/send',
    requireAdminAuth,
    async (req: Request, res: Response) => {
      const actor = (req as Request & { adminActor?: string }).adminActor || 'platform-owner';
      try {
        const result = await dispatchOwnerApprovedOutreach({
          draftId: req.params.id,
          actor
        });
        if (!result.ok) {
          const status = result.draft.sendStatus === 'blocked_no_email_provider' ? 503 : 400;
          return res.status(status).json({
            success: false,
            error: result.error,
            draft: result.draft
          });
        }
        return res.status(200).json({ success: true, draft: result.draft });
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Unable to process outreach send.';
        return res.status(msg === 'Outreach draft not found.' ? 404 : 500).json({ error: msg });
      }
    }
  );

  app.post('/api/expoverse/owner/acquisition/sovereign/plan', requireAdminAuth, (req: Request, res: Response) => {
    const actor = (req as Request & { adminActor?: string }).adminActor || 'platform-owner';
    try {
      const result = runSovereignCoveragePlanner({
        programmeSlug: typeof req.body?.programmeSlug === 'string' ? req.body.programmeSlug.trim() : undefined,
        actor
      });
      return res.status(201).json({ success: true, ...result });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to execute sovereign planner.';
      if (msg.startsWith('ACQUISITION_AGENT_PAUSED:')) {
        return res.status(409).json({ error: `${msg.split(':')[1]} is currently paused.` });
      }
      return res.status(500).json({ error: msg });
    }
  });

  app.patch('/api/expoverse/owner/acquisition/campaigns/:id', requireAdminAuth, (req: Request, res: Response) => {
    const actor = (req as Request & { adminActor?: string }).adminActor || 'platform-owner';
    const status = String(req.body?.status || '').trim() as AcquisitionCampaignPlan['status'];
    const allowed = new Set(['recommended', 'owner_approved', 'active', 'paused', 'completed', 'rejected']);
    if (!allowed.has(status)) {
      return res.status(400).json({ error: 'Invalid campaign status.' });
    }
    const updated = updateCampaignPlanStatus(req.params.id, status, actor);
    if (!updated) return res.status(404).json({ error: 'Campaign plan not found.' });
    return res.status(200).json({ success: true, campaign: updated });
  });

  app.post('/api/expoverse/owner/acquisition/suppression', requireAdminAuth, (req: Request, res: Response) => {
    const actor = (req as Request & { adminActor?: string }).adminActor || 'platform-owner';
    const emailOrDomain = String(req.body?.emailOrDomain || '').trim().toLowerCase();
    if (!emailOrDomain || emailOrDomain.length < 3) {
      return res.status(400).json({ error: 'Valid email or domain is required.' });
    }
    const entry = addSuppressionEntry({
      emailOrDomain,
      reason: String(req.body?.reason || 'Added to suppression list by Platform Owner').trim(),
      source: 'owner_suppression',
      actor
    });
    return res.status(201).json({ success: true, suppression: entry });
  });

  app.post('/api/expoverse/owner/acquisition/retention-sweep', requireAdminAuth, (req: Request, res: Response) => {
    const actor = (req as Request & { adminActor?: string }).adminActor || 'platform-owner';
    const result = runAcquisitionRetentionSweep(actor);
    return res.status(200).json({ success: true, ...result });
  });
}
