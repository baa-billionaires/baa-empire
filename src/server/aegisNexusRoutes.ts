import type { Express, NextFunction, Request, Response } from 'express';
import {
  getOwnerEmail,
  type VerifiedAdminClaims,
  verifySecretString
} from './adminAuthHelper';
import {
  acknowledgeAlert,
  annotateIncident,
  buildAegisOverview,
  createOwnerMfaChallenge,
  decideOwnerApproval,
  executeContainmentCommand,
  inspectIncidentDecrypted,
  isStepUpValidForRequest,
  issueAuditedOwnerSession,
  proposeEvolvePolicy,
  recordSecuritySignal,
  refreshAuditedOwnerSession,
  restoreFromHotBackup,
  rotateOwnerSessionEpoch,
  runOracleIncidentTriage,
  runPolicyStagingBenchmark,
  runRecoveryAndWatchdogVerification,
  runWatchdogCycle,
  toggleEmergencyDefenceMode,
  verifyOwnerStepUp,
  verifyStrictOwnerRequest
} from './aegisNexusEngine';
import { dbAppendAuditEntry, dbRevokeAllOwnerSessions } from './aegisNexusDb';
import type { AegisAttributionConfidence, AegisIncident, AegisIncidentCategory } from '../types/aegisNexus';

type AuthedRequest = Request & {
  adminActor?: string;
  adminClaims?: VerifiedAdminClaims;
};

function requireAegisOwnerAuth(req: Request, res: Response, next: NextFunction): void {
  const check = verifyStrictOwnerRequest(req);
  if (!check.valid || !check.claims) {
    recordSecuritySignal({
      req,
      endpoint: req.originalUrl?.split('?')[0] || req.path,
      statusCode: 401,
      legion: 'SENTINEL',
      category: 'unauthorised_admin_access',
      severity: 'high',
      indicators: ['unauthorised_aegis_nexus_probe', check.reason || 'invalid_auth'],
      isVerifiedAdmin: false
    });
    res.status(401).json({
      error: 'Unauthorized: BAA AEGIS NEXUS requires verified Platform Owner authentication.',
      reason: check.reason
    });
    return;
  }

  const r = req as AuthedRequest;
  r.adminActor = check.claims.sub;
  r.adminClaims = check.claims;
  next();
}

function getStepUpHeader(req: Request): string | undefined {
  const raw = req.headers['x-aegis-stepup'];
  return typeof raw === 'string' && raw.trim() ? raw.trim() : undefined;
}

function requireMandatoryStepUp(req: AuthedRequest, res: Response): boolean {
  const token = getStepUpHeader(req);
  if (!req.adminClaims || !isStepUpValidForRequest(req, req.adminClaims, token)) {
    res.status(428).json({
      error:
        'Mandatory Owner Step-Up MFA Required: Issue and verify an MFA challenge before executing critical security operations.',
      code: 'AEGIS_STEPUP_REQUIRED'
    });
    return false;
  }
  return true;
}

export function registerAegisNexusRoutes(app: Express): void {
  // All Owner routes strictly protected by cryptographic Owner Bearer verification + UA fingerprint + epoch + revocation checks

  app.get('/api/aegis/overview', requireAegisOwnerAuth, (req: Request, res: Response) => {
    const r = req as AuthedRequest;
    const overview = buildAegisOverview({
      req,
      claims: r.adminClaims,
      stepUpToken: getStepUpHeader(req)
    });
    res.status(200).json(overview);
  });

  // Short-lived audited Owner session issuance, rotation & revocation
  app.post('/api/aegis/session/issue', requireAegisOwnerAuth, (req: Request, res: Response) => {
    const r = req as AuthedRequest;
    const issued = issueAuditedOwnerSession({
      req,
      ownerEmail: r.adminActor || getOwnerEmail()
    });
    res.status(200).json(issued);
  });

  app.post('/api/aegis/session/refresh', (req: Request, res: Response) => {
    const jti = typeof req.body?.jti === 'string' ? req.body.jti.trim() : '';
    const refreshToken = typeof req.body?.refreshToken === 'string' ? req.body.refreshToken.trim() : '';
    if (!jti || !refreshToken) {
      return res.status(400).json({ error: 'jti and refreshToken are required.' });
    }
    const rotated = refreshAuditedOwnerSession({ req, jti, refreshToken });
    if (!rotated.ok) {
      return res.status(401).json({ error: rotated.error });
    }
    res.status(200).json(rotated);
  });

  app.post('/api/aegis/session/revoke-all', requireAegisOwnerAuth, (req: Request, res: Response) => {
    const r = req as AuthedRequest;
    const count = dbRevokeAllOwnerSessions(`owner_revoke_all:${r.adminActor}`);
    dbAppendAuditEntry({
      actor: r.adminActor || getOwnerEmail(),
      legion: 'SOVEREIGN',
      action: 'revoked_all_owner_sessions',
      detail: `Owner revoked ${count} active session(s)`
    });
    res.status(200).json({ success: true, revokedCount: count });
  });

  // Mandatory Step-Up MFA Challenge & Verification (persisted in SQLite)
  app.post('/api/aegis/mfa/challenge', requireAegisOwnerAuth, (req: Request, res: Response) => {
    const r = req as AuthedRequest;
    const challenge = createOwnerMfaChallenge(r.adminClaims?.jti);
    res.status(200).json(challenge);
  });

  app.post('/api/aegis/mfa/verify', requireAegisOwnerAuth, (req: Request, res: Response) => {
    const r = req as AuthedRequest;
    if (!r.adminClaims) {
      return res.status(401).json({ error: 'Owner session claims missing.' });
    }
    const challengeId = typeof req.body?.challengeId === 'string' ? req.body.challengeId : undefined;
    const code = typeof req.body?.code === 'string' ? req.body.code : '';
    const result = verifyOwnerStepUp({
      req,
      claims: r.adminClaims,
      challengeId,
      code
    });
    if (!result.verified) {
      return res.status(401).json({ error: result.error });
    }
    res.status(200).json(result);
  });

  // Forensic Inspection & ORACLE Triage
  app.get('/api/aegis/incidents/:id', requireAegisOwnerAuth, (req: Request, res: Response) => {
    const result = inspectIncidentDecrypted(String(req.params.id || ''));
    if (!result) {
      return res.status(404).json({ error: 'Incident record not found.' });
    }
    res.status(200).json(result);
  });

  app.post('/api/aegis/incidents/:id/triage', requireAegisOwnerAuth, async (req: Request, res: Response) => {
    const updated = await runOracleIncidentTriage(String(req.params.id || ''));
    if (!updated) {
      return res.status(404).json({ error: 'Incident record not found.' });
    }
    res.status(200).json({ incident: updated });
  });

  app.post('/api/aegis/incidents/:id/annotate', requireAegisOwnerAuth, (req: Request, res: Response) => {
    const r = req as AuthedRequest;
    const actor = r.adminActor || getOwnerEmail();
    const note = typeof req.body?.note === 'string' ? req.body.note : '';
    const status = req.body?.status as AegisIncident['status'] | undefined;
    const attributionConfidence = req.body?.attributionConfidence as AegisAttributionConfidence | undefined;

    const updated = annotateIncident({
      incidentId: String(req.params.id || ''),
      author: actor,
      note,
      status,
      attributionConfidence
    });
    if (!updated) {
      return res.status(404).json({ error: 'Incident record not found.' });
    }
    res.status(200).json({ incident: updated });
  });

  app.get('/api/aegis/export/:incidentId', requireAegisOwnerAuth, (req: Request, res: Response) => {
    const inspected = inspectIncidentDecrypted(String(req.params.incidentId || ''));
    if (!inspected) {
      return res.status(404).json({ error: 'Incident record not found.' });
    }
    const { incident, decryptedForensicBundle } = inspected;
    res.status(200).json({
      exportedAtUtc: new Date().toISOString(),
      system: 'BAA AEGIS NEXUS Forensic Export (NDPR Privacy-Minimized)',
      attributionDisclaimer: incident.ipIntelligence.uncertaintyDisclaimer,
      incident: {
        ...incident,
        encryptedForensicBundle: undefined
      },
      decryptedForensicBundle
    });
  });

  // TITAN Containment & High-Impact Owner Approval Centre
  app.post('/api/aegis/containment/action', requireAegisOwnerAuth, (req: Request, res: Response) => {
    const r = req as AuthedRequest;
    const actor = r.adminActor || getOwnerEmail();
    const action = req.body?.action as
      | 'quarantine_ip'
      | 'rate_limit_ip'
      | 'release_rule'
      | 'revoke_session'
      | 'propose_permanent_block'
      | 'propose_service_isolation';
    const targetValue = typeof req.body?.targetValue === 'string' ? req.body.targetValue.trim() : '';
    const reason = typeof req.body?.reason === 'string' ? req.body.reason.trim() : '';
    const incidentId = typeof req.body?.incidentId === 'string' ? req.body.incidentId : undefined;

    const validActions = new Set([
      'quarantine_ip',
      'rate_limit_ip',
      'release_rule',
      'revoke_session',
      'propose_permanent_block',
      'propose_service_isolation'
    ]);
    if (!validActions.has(action) || !targetValue) {
      return res.status(400).json({ error: 'Valid containment action and targetValue are required.' });
    }

    if ((action === 'revoke_session' || action === 'release_rule') && !requireMandatoryStepUp(r, res)) {
      return;
    }

    const result = executeContainmentCommand({
      action,
      targetValue,
      reason,
      actor,
      incidentId
    });
    res.status(200).json(result);
  });

  app.post('/api/aegis/approvals/:id/decide', requireAegisOwnerAuth, (req: Request, res: Response) => {
    const r = req as AuthedRequest;
    if (!requireMandatoryStepUp(r, res)) return;

    const actor = r.adminActor || getOwnerEmail();
    const decision =
      req.body?.decision === 'approved' ? 'approved' : req.body?.decision === 'rejected' ? 'rejected' : null;
    if (!decision) {
      return res.status(400).json({ error: 'Decision must be "approved" or "rejected".' });
    }
    const note = typeof req.body?.note === 'string' ? req.body.note : undefined;
    const result = decideOwnerApproval({
      approvalId: String(req.params.id || ''),
      decision,
      actor,
      note
    });
    if (result.error) {
      return res.status(404).json({ error: result.error });
    }
    res.status(200).json(result);
  });

  // EVOLVE Staging Rules
  app.post('/api/aegis/evolve/propose', requireAegisOwnerAuth, (req: Request, res: Response) => {
    const name = typeof req.body?.name === 'string' ? req.body.name : '';
    const description = typeof req.body?.description === 'string' ? req.body.description : '';
    const targetCategory = (req.body?.targetCategory || 'suspicious_scanner') as AegisIncidentCategory;
    const pattern = typeof req.body?.pattern === 'string' ? req.body.pattern : '';
    const targetScope = (req.body?.targetScope || 'query_and_path') as 'query_and_path' | 'body' | 'headers';
    const actionOnMatch = (req.body?.actionOnMatch || 'rate_limit') as 'alert_only' | 'rate_limit' | 'quarantine_15m';

    const created = proposeEvolvePolicy({
      name: name || 'EVOLVE Custom Signature',
      description: description || 'Proposed detection pattern staged for validation.',
      targetCategory,
      pattern,
      targetScope,
      actionOnMatch,
      proposedBy: 'OWNER'
    });
    if (created.error) {
      return res.status(400).json({ error: created.error });
    }
    res.status(201).json(created);
  });

  app.post('/api/aegis/evolve/stage-test', requireAegisOwnerAuth, (req: Request, res: Response) => {
    const policyId = typeof req.body?.policyId === 'string' ? req.body.policyId.trim() : '';
    if (!policyId) {
      return res.status(400).json({ error: 'policyId is required.' });
    }
    const tested = runPolicyStagingBenchmark(policyId);
    if (tested.error) {
      return res.status(404).json({ error: tested.error });
    }
    res.status(200).json(tested);
  });

  // Critical Governance: Emergency Mode, Secret Rotation, Hot Backup & Restore, External Watchdog Tick
  app.post('/api/aegis/emergency-mode', requireAegisOwnerAuth, (req: Request, res: Response) => {
    const r = req as AuthedRequest;
    if (!requireMandatoryStepUp(r, res)) return;
    const actor = r.adminActor || getOwnerEmail();
    const enabled = Boolean(req.body?.enabled);
    const reason = typeof req.body?.reason === 'string' ? req.body.reason : '';
    const health = toggleEmergencyDefenceMode({ enabled, reason, actor });
    res.status(200).json({ watchdog: health });
  });

  app.post('/api/aegis/secrets/rotate', requireAegisOwnerAuth, (req: Request, res: Response) => {
    const r = req as AuthedRequest;
    if (!requireMandatoryStepUp(r, res)) return;
    const actor = r.adminActor || getOwnerEmail();
    const result = rotateOwnerSessionEpoch(actor);
    res.status(200).json(result);
  });

  app.post('/api/aegis/recovery/reset-watchdogs', requireAegisOwnerAuth, async (req: Request, res: Response) => {
    const r = req as AuthedRequest;
    const actor = r.adminActor || getOwnerEmail();
    const result = await runRecoveryAndWatchdogVerification(actor);
    res.status(200).json(result);
  });

  app.post('/api/aegis/backup/restore', requireAegisOwnerAuth, (req: Request, res: Response) => {
    const r = req as AuthedRequest;
    if (!requireMandatoryStepUp(r, res)) return;
    const actor = r.adminActor || getOwnerEmail();
    const result = restoreFromHotBackup(actor);
    if (!result.restored) {
      return res.status(400).json(result);
    }
    res.status(200).json(result);
  });

  // Idempotent Cloud Scheduler / Cron Watchdog Tick (protected by Owner Bearer OR constant-time AEGIS_SCHEDULER_SECRET)
  app.post('/api/aegis/watchdog/tick', async (req: Request, res: Response) => {
    const schedSecret = process.env.AEGIS_SCHEDULER_SECRET?.trim() || '';
    const providedSched = String(req.headers['x-aegis-scheduler-secret'] || '').trim();
    const ownerCheck = verifyStrictOwnerRequest(req);
    const schedOk = Boolean(schedSecret && providedSched && verifySecretString(providedSched, schedSecret));

    if (!ownerCheck.valid && !schedOk) {
      recordSecuritySignal({
        req,
        endpoint: '/api/aegis/watchdog/tick',
        statusCode: 401,
        legion: 'SENTINEL',
        category: 'unauthorised_admin_access',
        severity: 'high',
        indicators: ['unauthorised_watchdog_tick_attempt'],
        isVerifiedAdmin: false
      });
      return res.status(401).json({ error: 'Unauthorized watchdog scheduler invocation.' });
    }

    const cycle = await runWatchdogCycle({ forceTakeover: false });
    res.status(200).json(cycle);
  });

  app.post('/api/aegis/alerts/:id/ack', requireAegisOwnerAuth, (req: Request, res: Response) => {
    const ok = acknowledgeAlert(String(req.params.id || ''));
    if (!ok) return res.status(404).json({ error: 'Alert not found.' });
    res.status(200).json({ acknowledged: true });
  });
}
