export type AegisLegionId =
  | 'SENTINEL'
  | 'ORACLE'
  | 'PHANTOM'
  | 'TITAN'
  | 'TRACE'
  | 'EVOLVE'
  | 'SOVEREIGN';

export type AegisSeverity = 'low' | 'medium' | 'high' | 'critical';

export type AegisIncidentCategory =
  | 'sqli_attempt'
  | 'xss_attempt'
  | 'path_traversal'
  | 'command_injection'
  | 'ssrf_probe'
  | 'brute_force_auth'
  | 'unauthorised_admin_access'
  | 'privilege_escalation'
  | 'honeypot_trap'
  | 'canary_token_reuse'
  | 'rate_burst_dos'
  | 'financial_endpoint_anomaly'
  | 'malicious_upload'
  | 'suspicious_scanner'
  | 'session_theft_suspected'
  | 'endpoint_enumeration'
  | 'header_or_prototype_tampering';

export type AegisAttributionConfidence =
  | 'confirmed_technical'
  | 'probable_attribution'
  | 'unverified_intelligence';

export type AegisContainmentStatus =
  | 'none'
  | 'monitored'
  | 'rate_limited'
  | 'temporarily_quarantined'
  | 'permanently_blocked'
  | 'released';

export interface AegisIpIntelligence {
  observedIp: string;
  ipFamily: 'IPv4' | 'IPv6' | 'unknown';
  networkClassification:
    | 'loopback'
    | 'private_rfc1918'
    | 'cloud_internal_proxy'
    | 'public_routable'
    | 'unknown';
  approximateCountry: string;
  approximateRegion: string;
  approximateLat: number | null;
  approximateLng: number | null;
  asnEstimate: string;
  ispEstimate: string;
  reverseDns: string | null;
  anonymizerHints: string[];
  locationPrecision: 'network_estimate_only';
  uncertaintyDisclaimer: string;
  attributionConfidence: AegisAttributionConfidence;
}

export interface AegisInvestigatorNote {
  id: string;
  author: string;
  createdAtUtc: string;
  note: string;
  classificationUpdate?: AegisAttributionConfidence;
}

export interface AegisForensicTimelineItem {
  id: string;
  timestampUtc: string;
  legion: AegisLegionId;
  action: string;
  detail: string;
}

export interface AegisSecurityEvent {
  id: string;
  timestampUtc: string;
  legion: AegisLegionId;
  category: AegisIncidentCategory;
  severity: AegisSeverity;
  clientIp: string;
  method: string;
  endpoint: string;
  statusCode: number;
  userAgent: string;
  fingerprintHash: string;
  payloadSha256: string;
  indicators: string[];
  redactedSummary: string;
  encryptedEvidenceEnvelope?: string;
  incidentId?: string;
}

export interface AegisIncident {
  id: string;
  title: string;
  category: AegisIncidentCategory;
  severity: AegisSeverity;
  status: 'open' | 'investigating' | 'contained' | 'resolved' | 'false_positive';
  firstSeenUtc: string;
  lastSeenUtc: string;
  hitCount: number;
  targetEndpoints: string[];
  legionsInvolved: AegisLegionId[];
  indicators: string[];
  correlationConfidenceScore: number;
  attributionConfidence: AegisAttributionConfidence;
  ipIntelligence: AegisIpIntelligence;
  payloadSha256List: string[];
  fingerprintHashes: string[];
  privacyMinimizedSubjectRef: string;
  containmentStatus: AegisContainmentStatus;
  encryptedForensicBundle?: string;
  oracleAssessment?: {
    analyzedAtUtc: string;
    providerMode: 'gemini_live' | 'deterministic_fallback';
    summary: string;
    recommendedAction: string;
    riskScore: number;
    distinguishedFromMistake: boolean;
  };
  timeline: AegisForensicTimelineItem[];
  investigatorNotes: AegisInvestigatorNote[];
}

export interface AegisHoneypotHit {
  id: string;
  timestampUtc: string;
  trapPath: string;
  trapType: 'decoy_endpoint' | 'canary_token';
  clientIp: string;
  userAgent: string;
  headersSummary: Record<string, string>;
  payloadSha256: string;
  canaryIdTriggered?: string;
  incidentId: string;
}

export interface AegisContainmentRule {
  id: string;
  type: 'temporary_quarantine' | 'rate_limit' | 'permanent_ip_block' | 'service_isolation';
  targetValue: string;
  reason: string;
  incidentId?: string;
  createdAtUtc: string;
  expiresAtUtc: string | null;
  active: boolean;
  reversible: boolean;
  approvedByOwner: boolean;
  releasedAtUtc?: string;
  releasedBy?: string;
}

export interface AegisApprovalItem {
  id: string;
  createdAtUtc: string;
  actionType:
    | 'permanent_ip_block'
    | 'service_isolation'
    | 'policy_promotion'
    | 'emergency_recovery_override';
  title: string;
  description: string;
  requestedByLegion: AegisLegionId;
  severity: AegisSeverity;
  targetValue: string;
  relatedIncidentId?: string;
  relatedPolicyId?: string;
  stagingSummary?: string;
  status: 'pending' | 'approved' | 'rejected';
  decidedAtUtc?: string;
  decidedBy?: string;
  decisionNote?: string;
}

export interface AegisStagingValidationResult {
  testedAtUtc: string;
  totalBenignSamples: number;
  totalAttackSamples: number;
  truePositives: number;
  falsePositives: number;
  falseNegatives: number;
  falsePositiveRate: number;
  detectionRate: number;
  passed: boolean;
  notes: string;
}

export interface AegisDefensePolicy {
  id: string;
  version: number;
  name: string;
  description: string;
  targetCategory: AegisIncidentCategory;
  pattern: string;
  patternFlags: string;
  targetScope: 'query_and_path' | 'body' | 'headers';
  actionOnMatch: 'alert_only' | 'rate_limit' | 'quarantine_15m';
  status: 'proposed_staging' | 'staging_passed' | 'staging_rejected' | 'active' | 'retired';
  proposedBy: 'EVOLVE' | 'OWNER';
  createdAtUtc: string;
  activatedAtUtc?: string;
  approvedBy?: string;
  stagingResult?: AegisStagingValidationResult;
}

export interface AegisAuditChainEntry {
  index: number;
  timestampUtc: string;
  actor: string;
  legion: AegisLegionId;
  action: string;
  detail: string;
  prevHash: string;
  entryHash: string;
}

export interface AegisOwnerAlert {
  id: string;
  timestampUtc: string;
  severity: AegisSeverity;
  legion: AegisLegionId;
  title: string;
  message: string;
  incidentId?: string;
  acknowledged: boolean;
}

export interface AegisLegionStatus {
  id: AegisLegionId;
  codename: string;
  role: string;
  status: 'active' | 'degraded_fallback' | 'emergency_posture';
  metricsSummary: string;
  lastActivityUtc: string;
}

export interface AegisWatchdogHealth {
  pipelineOnline: boolean;
  lastHeartbeatUtc: string;
  heartbeatIntervalMs: number;
  uptimeSeconds: number;
  storageWritable: boolean;
  encryptedVaultReady: boolean;
  auditChainValid: boolean;
  auditChainLength: number;
  aiProviderOnline: boolean;
  aiProviderMode: 'gemini_live' | 'deterministic_fallback';
  emergencyDefenceMode: boolean;
  emergencyActivatedAtUtc: string | null;
  emergencyReason: string | null;
  lastRecoveryBackupUtc: string | null;
  mfaConfigured: boolean;
  // Phase 2 Persistence, Multi-Instance & Governance Telemetry
  dbEngine: 'node_sqlite_wal';
  dbHealthy: boolean;
  dbLatencyMs: number;
  lastDbError: string | null;
  migrationsApplied: string[];
  retentionLastSweepUtc: string | null;
  leaseHolderId: string | null;
  leaseCycleCount: number;
  missedHeartbeats: number;
  secretRotationEpoch: number;
  externalAlertWebhookConfigured: boolean;
  externalEmailAlertConfigured: boolean;
}

export interface AegisOverviewPayload {
  systemIdentity: 'BAA AEGIS NEXUS';
  classification: string;
  watchdog: AegisWatchdogHealth;
  legions: AegisLegionStatus[];
  metrics: {
    totalEventsRecorded: number;
    openIncidents: number;
    criticalAndHighIncidents: number;
    activeQuarantinesAndBlocks: number;
    honeypotHits: number;
    pendingApprovals: number;
    activeEvolvePolicies: number;
    unacknowledgedAlerts: number;
  };
  recentEvents: AegisSecurityEvent[];
  incidents: AegisIncident[];
  honeypotHits: AegisHoneypotHit[];
  containmentRules: AegisContainmentRule[];
  revokedSessionCount: number;
  approvals: AegisApprovalItem[];
  policies: AegisDefensePolicy[];
  alerts: AegisOwnerAlert[];
  auditChainTail: AegisAuditChainEntry[];
  stepUpVerifiedUntilUtc: string | null;
  activeSessionJti: string | null;
}
