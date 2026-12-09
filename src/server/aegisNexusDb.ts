import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { DatabaseSync, backup as sqliteBackup } from 'node:sqlite';
import type {
  AegisApprovalItem,
  AegisAuditChainEntry,
  AegisContainmentRule,
  AegisDefensePolicy,
  AegisHoneypotHit,
  AegisIncident,
  AegisOwnerAlert,
  AegisSecurityEvent
} from '../types/aegisNexus';

// ============================================================================
// AUTHORITATIVE RELATIONAL SQL ENGINE (Node Native SQLite WAL + ACID Pool)
// ============================================================================
const PRIMARY_DATA_DIR = '/data';
const FALLBACK_DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_FILENAME = 'aegis_nexus.db';
const BACKUP_DB_FILENAME = 'aegis_nexus_backup.db';
const LEGACY_JSON_FILENAME = 'aegis_nexus_state.json';

export interface WatchdogLeaseRow {
  leaseKey: string;
  holderId: string;
  acquiredAtUtc: string;
  expiresAtMs: number;
  lastCycleUtc: string;
  cycleCount: number;
  missedHeartbeats: number;
  failoverDetected: boolean;
}

export interface OwnerSessionRow {
  jti: string;
  ownerEmail: string;
  refreshTokenHash: string;
  uaFingerprintHash: string;
  secretEpoch: number;
  createdAtUtc: string;
  expiresAtMs: number;
  refreshExpiresAtMs: number;
  lastSeenUtc: string;
  revoked: boolean;
  revokedReason: string | null;
}

export interface MfaChallengeRow {
  challengeId: string;
  ownerEmail: string;
  codeHash: string;
  sessionJti: string | null;
  attempts: number;
  createdAtUtc: string;
  expiresAtMs: number;
  used: boolean;
}

export interface DbHealthSnapshot {
  dbEngine: 'node_sqlite_wal';
  dbPath: string;
  dbHealthy: boolean;
  dbLatencyMs: number;
  lastDbError: string | null;
  migrationsApplied: string[];
  integrityCheckOk: boolean;
  sizeBytes: number;
  lastRetentionSweepUtc: string | null;
  lastBackupUtc: string | null;
}

let activeDb: DatabaseSync | null = null;
let resolvedDbPath = '';
let lastDbError: string | null = null;
let lastDbLatencyMs = 0;

export function resolveAegisDataDir(): { dir: string; writable: boolean } {
  const override = process.env.AEGIS_DATA_DIR?.trim();
  if (override) {
    try {
      if (!fs.existsSync(override)) {
        fs.mkdirSync(override, { recursive: true });
      }
      fs.accessSync(override, fs.constants.W_OK);
      return { dir: override, writable: true };
    } catch {
      return { dir: override, writable: false };
    }
  }

  try {
    if (!fs.existsSync(PRIMARY_DATA_DIR)) {
      fs.mkdirSync(PRIMARY_DATA_DIR, { recursive: true });
    }
    fs.accessSync(PRIMARY_DATA_DIR, fs.constants.W_OK);
    return { dir: PRIMARY_DATA_DIR, writable: true };
  } catch {
    try {
      if (!fs.existsSync(FALLBACK_DATA_DIR)) {
        fs.mkdirSync(FALLBACK_DATA_DIR, { recursive: true });
      }
      fs.accessSync(FALLBACK_DATA_DIR, fs.constants.W_OK);
      return { dir: FALLBACK_DATA_DIR, writable: true };
    } catch {
      return { dir: FALLBACK_DATA_DIR, writable: false };
    }
  }
}

export function getDbFilePath(): string {
  return path.join(resolveAegisDataDir().dir, DB_FILENAME);
}

export function getBackupDbFilePath(): string {
  return path.join(resolveAegisDataDir().dir, BACKUP_DB_FILENAME);
}

function withTransaction<T>(db: DatabaseSync, fn: () => T): T {
  db.exec('BEGIN IMMEDIATE');
  try {
    const out = fn();
    db.exec('COMMIT');
    return out;
  } catch (err) {
    try {
      db.exec('ROLLBACK');
    } catch {
      // ignore rollback failure
    }
    throw err;
  }
}

function applyMigrations(db: DatabaseSync): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS aegis_schema_migrations (
      version TEXT PRIMARY KEY,
      applied_at_utc TEXT NOT NULL,
      description TEXT NOT NULL
    );
  `);

  const applied = new Set<string>(
    (db.prepare('SELECT version FROM aegis_schema_migrations').all() as Array<{ version: string }>).map(
      (r) => r.version
    )
  );

  if (!applied.has('001_core_security_tables')) {
    withTransaction(db, () => {
      db.exec(`
        CREATE TABLE IF NOT EXISTS aegis_incidents (
          id TEXT PRIMARY KEY,
          title TEXT NOT NULL,
          category TEXT NOT NULL,
          severity TEXT NOT NULL CHECK (severity IN ('low', 'medium', 'high', 'critical')),
          status TEXT NOT NULL CHECK (status IN ('open', 'investigating', 'contained', 'resolved', 'false_positive')),
          first_seen_utc TEXT NOT NULL,
          last_seen_utc TEXT NOT NULL,
          hit_count INTEGER NOT NULL DEFAULT 1,
          target_endpoints TEXT NOT NULL DEFAULT '[]',
          legions_involved TEXT NOT NULL DEFAULT '[]',
          indicators TEXT NOT NULL DEFAULT '[]',
          correlation_confidence_score INTEGER NOT NULL DEFAULT 0,
          attribution_confidence TEXT NOT NULL CHECK (attribution_confidence IN ('confirmed_technical', 'probable_attribution', 'unverified_intelligence')),
          ip_intelligence TEXT NOT NULL,
          payload_sha256_list TEXT NOT NULL DEFAULT '[]',
          fingerprint_hashes TEXT NOT NULL DEFAULT '[]',
          privacy_minimized_subject_ref TEXT NOT NULL,
          containment_status TEXT NOT NULL,
          encrypted_forensic_bundle TEXT,
          oracle_assessment TEXT,
          timeline TEXT NOT NULL DEFAULT '[]',
          investigator_notes TEXT NOT NULL DEFAULT '[]'
        );
        CREATE INDEX IF NOT EXISTS idx_aegis_incidents_last_seen ON aegis_incidents (last_seen_utc DESC);
        CREATE INDEX IF NOT EXISTS idx_aegis_incidents_severity ON aegis_incidents (severity, status);

        CREATE TABLE IF NOT EXISTS aegis_security_events (
          id TEXT PRIMARY KEY,
          timestamp_utc TEXT NOT NULL,
          legion TEXT NOT NULL,
          category TEXT NOT NULL,
          severity TEXT NOT NULL,
          client_ip TEXT NOT NULL,
          method TEXT NOT NULL,
          endpoint TEXT NOT NULL,
          status_code INTEGER NOT NULL,
          user_agent TEXT NOT NULL,
          fingerprint_hash TEXT NOT NULL,
          payload_sha256 TEXT NOT NULL,
          indicators TEXT NOT NULL DEFAULT '[]',
          redacted_summary TEXT NOT NULL,
          encrypted_evidence_envelope TEXT,
          incident_id TEXT REFERENCES aegis_incidents(id) ON DELETE SET NULL
        );
        CREATE INDEX IF NOT EXISTS idx_aegis_events_ip_time ON aegis_security_events (client_ip, timestamp_utc DESC);
        CREATE INDEX IF NOT EXISTS idx_aegis_events_time ON aegis_security_events (timestamp_utc DESC);

        CREATE TABLE IF NOT EXISTS aegis_honeypot_hits (
          id TEXT PRIMARY KEY,
          timestamp_utc TEXT NOT NULL,
          trap_path TEXT NOT NULL,
          trap_type TEXT NOT NULL CHECK (trap_type IN ('decoy_endpoint', 'canary_token')),
          client_ip TEXT NOT NULL,
          user_agent TEXT NOT NULL,
          headers_summary TEXT NOT NULL DEFAULT '{}',
          payload_sha256 TEXT NOT NULL,
          canary_id_triggered TEXT,
          incident_id TEXT REFERENCES aegis_incidents(id) ON DELETE CASCADE
        );
        CREATE INDEX IF NOT EXISTS idx_aegis_honeypot_time ON aegis_honeypot_hits (timestamp_utc DESC);

        CREATE TABLE IF NOT EXISTS aegis_containment_rules (
          id TEXT PRIMARY KEY,
          type TEXT NOT NULL CHECK (type IN ('temporary_quarantine', 'rate_limit', 'permanent_ip_block', 'service_isolation')),
          target_value TEXT NOT NULL,
          reason TEXT NOT NULL,
          incident_id TEXT REFERENCES aegis_incidents(id) ON DELETE SET NULL,
          created_at_utc TEXT NOT NULL,
          expires_at_utc TEXT,
          active INTEGER NOT NULL DEFAULT 1,
          reversible INTEGER NOT NULL DEFAULT 1,
          approved_by_owner INTEGER NOT NULL DEFAULT 0,
          released_at_utc TEXT,
          released_by TEXT
        );
        CREATE INDEX IF NOT EXISTS idx_aegis_containment_active ON aegis_containment_rules (active, target_value);

        CREATE TABLE IF NOT EXISTS aegis_approval_queue (
          id TEXT PRIMARY KEY,
          created_at_utc TEXT NOT NULL,
          action_type TEXT NOT NULL,
          title TEXT NOT NULL,
          description TEXT NOT NULL,
          requested_by_legion TEXT NOT NULL,
          severity TEXT NOT NULL,
          target_value TEXT NOT NULL,
          related_incident_id TEXT,
          related_policy_id TEXT,
          staging_summary TEXT,
          status TEXT NOT NULL CHECK (status IN ('pending', 'approved', 'rejected')),
          decided_at_utc TEXT,
          decided_by TEXT,
          decision_note TEXT
        );

        CREATE TABLE IF NOT EXISTS aegis_policies (
          id TEXT PRIMARY KEY,
          version INTEGER NOT NULL,
          name TEXT NOT NULL,
          description TEXT NOT NULL,
          target_category TEXT NOT NULL,
          pattern TEXT NOT NULL,
          pattern_flags TEXT NOT NULL DEFAULT 'i',
          target_scope TEXT NOT NULL,
          action_on_match TEXT NOT NULL,
          status TEXT NOT NULL,
          proposed_by TEXT NOT NULL,
          created_at_utc TEXT NOT NULL,
          activated_at_utc TEXT,
          approved_by TEXT,
          staging_result TEXT
        );

        CREATE TABLE IF NOT EXISTS aegis_audit_chain (
          chain_index INTEGER PRIMARY KEY,
          timestamp_utc TEXT NOT NULL,
          actor TEXT NOT NULL,
          legion TEXT NOT NULL,
          action TEXT NOT NULL,
          detail TEXT NOT NULL,
          prev_hash TEXT NOT NULL,
          entry_hash TEXT NOT NULL UNIQUE
        );

        CREATE TABLE IF NOT EXISTS aegis_heartbeats (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          worker_id TEXT NOT NULL,
          heartbeat_utc TEXT NOT NULL,
          db_healthy INTEGER NOT NULL,
          audit_chain_valid INTEGER NOT NULL,
          ai_provider_online INTEGER NOT NULL,
          emergency_defence_mode INTEGER NOT NULL,
          cycle_duration_ms INTEGER NOT NULL DEFAULT 0
        );
        CREATE INDEX IF NOT EXISTS idx_aegis_heartbeats_time ON aegis_heartbeats (heartbeat_utc DESC);

        CREATE TABLE IF NOT EXISTS aegis_owner_alerts (
          id TEXT PRIMARY KEY,
          timestamp_utc TEXT NOT NULL,
          severity TEXT NOT NULL,
          legion TEXT NOT NULL,
          title TEXT NOT NULL,
          message TEXT NOT NULL,
          incident_id TEXT,
          acknowledged INTEGER NOT NULL DEFAULT 0,
          external_dispatched INTEGER NOT NULL DEFAULT 0
        );
        CREATE INDEX IF NOT EXISTS idx_aegis_alerts_time ON aegis_owner_alerts (timestamp_utc DESC);

        CREATE TABLE IF NOT EXISTS aegis_mfa_challenges (
          challenge_id TEXT PRIMARY KEY,
          owner_email TEXT NOT NULL,
          code_hash TEXT NOT NULL,
          session_jti TEXT,
          attempts INTEGER NOT NULL DEFAULT 0,
          created_at_utc TEXT NOT NULL,
          expires_at_ms INTEGER NOT NULL,
          used INTEGER NOT NULL DEFAULT 0
        );
      `);
      db.prepare(
        'INSERT INTO aegis_schema_migrations (version, applied_at_utc, description) VALUES (?, ?, ?)'
      ).run('001_core_security_tables', new Date().toISOString(), 'Core 10 AEGIS NEXUS security tables & indexes');
    });
  }

  if (!applied.has('002_phase2_sessions_leases_governance')) {
    withTransaction(db, () => {
      db.exec(`
        CREATE TABLE IF NOT EXISTS aegis_owner_sessions (
          jti TEXT PRIMARY KEY,
          owner_email TEXT NOT NULL,
          refresh_token_hash TEXT NOT NULL,
          ua_fingerprint_hash TEXT NOT NULL,
          secret_epoch INTEGER NOT NULL DEFAULT 1,
          created_at_utc TEXT NOT NULL,
          expires_at_ms INTEGER NOT NULL,
          refresh_expires_at_ms INTEGER NOT NULL,
          last_seen_utc TEXT NOT NULL,
          revoked INTEGER NOT NULL DEFAULT 0,
          revoked_reason TEXT
        );
        CREATE INDEX IF NOT EXISTS idx_aegis_sessions_email ON aegis_owner_sessions (owner_email, revoked);

        CREATE TABLE IF NOT EXISTS aegis_revoked_tokens (
          token_hash TEXT PRIMARY KEY,
          revoked_at_utc TEXT NOT NULL,
          reason TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS aegis_watchdog_leases (
          lease_key TEXT PRIMARY KEY,
          holder_id TEXT NOT NULL,
          acquired_at_utc TEXT NOT NULL,
          expires_at_ms INTEGER NOT NULL,
          last_cycle_utc TEXT NOT NULL,
          cycle_count INTEGER NOT NULL DEFAULT 0,
          missed_heartbeats INTEGER NOT NULL DEFAULT 0
        );

        CREATE TABLE IF NOT EXISTS aegis_system_state (
          state_key TEXT PRIMARY KEY,
          state_value TEXT NOT NULL,
          updated_at_utc TEXT NOT NULL
        );
      `);
      db.prepare(
        'INSERT INTO aegis_schema_migrations (version, applied_at_utc, description) VALUES (?, ?, ?)'
      ).run(
        '002_phase2_sessions_leases_governance',
        new Date().toISOString(),
        'Owner sessions, token revocation list, multi-instance watchdog leases, and system state'
      );
    });
  }
}

export function getAegisDb(): DatabaseSync {
  const targetPath = getDbFilePath();
  if (activeDb && resolvedDbPath === targetPath) {
    return activeDb;
  }

  if (activeDb && resolvedDbPath !== targetPath) {
    try {
      activeDb.close();
    } catch {
      // ignore close error
    }
    activeDb = null;
  }

  try {
    const dir = path.dirname(targetPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    const db = new DatabaseSync(targetPath);
    db.exec('PRAGMA journal_mode = WAL;');
    db.exec('PRAGMA synchronous = NORMAL;');
    db.exec('PRAGMA foreign_keys = ON;');
    db.exec('PRAGMA busy_timeout = 5000;');
    applyMigrations(db);
    activeDb = db;
    resolvedDbPath = targetPath;
    lastDbError = null;
    migrateLegacyJsonIfNeeded(db, path.join(dir, LEGACY_JSON_FILENAME));
    return db;
  } catch (err) {
    lastDbError = err instanceof Error ? err.message : 'Database initialization failure';
    throw err;
  }
}

export function resetDbConnectionForTest(): void {
  if (activeDb) {
    try {
      activeDb.close();
    } catch {
      // ignore
    }
  }
  activeDb = null;
  resolvedDbPath = '';
}

function migrateLegacyJsonIfNeeded(db: DatabaseSync, legacyPath: string): void {
  const flag = db
    .prepare('SELECT state_value FROM aegis_system_state WHERE state_key = ?')
    .get('legacy_json_migrated') as { state_value: string } | undefined;

  if (flag?.state_value === '1' || !fs.existsSync(legacyPath)) {
    return;
  }

  try {
    const raw = fs.readFileSync(legacyPath, 'utf8');
    const parsed = JSON.parse(raw) as {
      events?: AegisSecurityEvent[];
      incidents?: AegisIncident[];
      honeypotHits?: AegisHoneypotHit[];
      containmentRules?: AegisContainmentRule[];
      revokedTokenHashes?: string[];
      isolatedServices?: string[];
      approvals?: AegisApprovalItem[];
      policies?: AegisDefensePolicy[];
      alerts?: AegisOwnerAlert[];
      auditChain?: AegisAuditChainEntry[];
      emergencyDefenceMode?: boolean;
      emergencyActivatedAtUtc?: string | null;
      emergencyReason?: string | null;
      lastHeartbeatUtc?: string;
      lastRecoveryBackupUtc?: string | null;
    };

    withTransaction(db, () => {
      if (Array.isArray(parsed.incidents)) {
        for (const inc of parsed.incidents) upsertIncidentRow(db, inc);
      }
      if (Array.isArray(parsed.events)) {
        for (const ev of parsed.events) insertEventRow(db, ev);
      }
      if (Array.isArray(parsed.honeypotHits)) {
        for (const hit of parsed.honeypotHits) insertHoneypotHitRow(db, hit);
      }
      if (Array.isArray(parsed.containmentRules)) {
        for (const rule of parsed.containmentRules) upsertContainmentRuleRow(db, rule);
      }
      if (Array.isArray(parsed.approvals)) {
        for (const appr of parsed.approvals) upsertApprovalRow(db, appr);
      }
      if (Array.isArray(parsed.policies)) {
        for (const pol of parsed.policies) upsertPolicyRow(db, pol);
      }
      if (Array.isArray(parsed.alerts)) {
        for (const al of parsed.alerts) insertAlertRow(db, al);
      }
      if (Array.isArray(parsed.auditChain)) {
        for (const entry of parsed.auditChain) insertAuditEntryRow(db, entry);
      }
      if (Array.isArray(parsed.revokedTokenHashes)) {
        const now = new Date().toISOString();
        const stmt = db.prepare(
          'INSERT OR IGNORE INTO aegis_revoked_tokens (token_hash, revoked_at_utc, reason) VALUES (?, ?, ?)'
        );
        for (const th of parsed.revokedTokenHashes) {
          stmt.run(th, now, 'legacy_json_migration');
        }
      }
      if (Array.isArray(parsed.isolatedServices) && parsed.isolatedServices.length > 0) {
        setSystemState(db, 'isolated_services', JSON.stringify(parsed.isolatedServices));
      }
      if (parsed.emergencyDefenceMode) {
        setSystemState(db, 'emergency_defence_mode', '1');
        if (parsed.emergencyActivatedAtUtc) {
          setSystemState(db, 'emergency_activated_at_utc', parsed.emergencyActivatedAtUtc);
        }
        if (parsed.emergencyReason) {
          setSystemState(db, 'emergency_reason', parsed.emergencyReason);
        }
      }
      setSystemState(db, 'legacy_json_migrated', '1');
    });

    // Preserve legacy file as read-only archive without deleting records
    const archivedPath = `${legacyPath}.migrated`;
    if (!fs.existsSync(archivedPath)) {
      fs.renameSync(legacyPath, archivedPath);
    }
  } catch (err) {
    lastDbError = `Legacy migration warning: ${err instanceof Error ? err.message : 'unknown'}`;
  }
}

// ============================================================================
// SYSTEM STATE KEY-VALUE HELPERS
// ============================================================================
export function setSystemState(db: DatabaseSync, key: string, value: string): void {
  db.prepare(
    `INSERT INTO aegis_system_state (state_key, state_value, updated_at_utc)
     VALUES (?, ?, ?)
     ON CONFLICT(state_key) DO UPDATE SET state_value = excluded.state_value, updated_at_utc = excluded.updated_at_utc`
  ).run(key, value, new Date().toISOString());
}

export function getSystemState(key: string): string | null {
  try {
    const db = getAegisDb();
    const row = db
      .prepare('SELECT state_value FROM aegis_system_state WHERE state_key = ?')
      .get(key) as { state_value: string } | undefined;
    return row ? row.state_value : null;
  } catch {
    return null;
  }
}

export function getSecretRotationEpoch(): number {
  const val = getSystemState('secret_rotation_epoch');
  const num = Number(val || '1');
  return Number.isFinite(num) && num >= 1 ? Math.floor(num) : 1;
}

export function bumpSecretRotationEpoch(): number {
  const db = getAegisDb();
  return withTransaction(db, () => {
    const current = getSecretRotationEpoch();
    const next = current + 1;
    setSystemState(db, 'secret_rotation_epoch', String(next));
    // Revoke all active owner sessions immediately on rotation
    db.prepare(
      'UPDATE aegis_owner_sessions SET revoked = 1, revoked_reason = ? WHERE revoked = 0'
    ).run('owner_secret_rotation');
    return next;
  });
}

// ============================================================================
// ROW SERIALIZATION & PREPARED QUERIES (INCIDENTS, EVENTS, TRAPS, RULES)
// ============================================================================
export function upsertIncidentRow(db: DatabaseSync, inc: AegisIncident): void {
  db.prepare(`
    INSERT INTO aegis_incidents (
      id, title, category, severity, status, first_seen_utc, last_seen_utc, hit_count,
      target_endpoints, legions_involved, indicators, correlation_confidence_score,
      attribution_confidence, ip_intelligence, payload_sha256_list, fingerprint_hashes,
      privacy_minimized_subject_ref, containment_status, encrypted_forensic_bundle,
      oracle_assessment, timeline, investigator_notes
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      title = excluded.title,
      severity = excluded.severity,
      status = excluded.status,
      last_seen_utc = excluded.last_seen_utc,
      hit_count = excluded.hit_count,
      target_endpoints = excluded.target_endpoints,
      legions_involved = excluded.legions_involved,
      indicators = excluded.indicators,
      correlation_confidence_score = excluded.correlation_confidence_score,
      attribution_confidence = excluded.attribution_confidence,
      ip_intelligence = excluded.ip_intelligence,
      payload_sha256_list = excluded.payload_sha256_list,
      fingerprint_hashes = excluded.fingerprint_hashes,
      containment_status = excluded.containment_status,
      encrypted_forensic_bundle = COALESCE(excluded.encrypted_forensic_bundle, aegis_incidents.encrypted_forensic_bundle),
      oracle_assessment = excluded.oracle_assessment,
      timeline = excluded.timeline,
      investigator_notes = excluded.investigator_notes
  `).run(
    inc.id,
    inc.title,
    inc.category,
    inc.severity,
    inc.status,
    inc.firstSeenUtc,
    inc.lastSeenUtc,
    inc.hitCount,
    JSON.stringify(inc.targetEndpoints),
    JSON.stringify(inc.legionsInvolved),
    JSON.stringify(inc.indicators),
    inc.correlationConfidenceScore,
    inc.attributionConfidence,
    JSON.stringify(inc.ipIntelligence),
    JSON.stringify(inc.payloadSha256List),
    JSON.stringify(inc.fingerprintHashes),
    inc.privacyMinimizedSubjectRef,
    inc.containmentStatus,
    inc.encryptedForensicBundle ?? null,
    inc.oracleAssessment ? JSON.stringify(inc.oracleAssessment) : null,
    JSON.stringify(inc.timeline),
    JSON.stringify(inc.investigatorNotes)
  );
}

function hydrateIncident(row: Record<string, unknown>): AegisIncident {
  return {
    id: String(row.id),
    title: String(row.title),
    category: row.category as AegisIncident['category'],
    severity: row.severity as AegisIncident['severity'],
    status: row.status as AegisIncident['status'],
    firstSeenUtc: String(row.first_seen_utc),
    lastSeenUtc: String(row.last_seen_utc),
    hitCount: Number(row.hit_count),
    targetEndpoints: JSON.parse(String(row.target_endpoints || '[]')),
    legionsInvolved: JSON.parse(String(row.legions_involved || '[]')),
    indicators: JSON.parse(String(row.indicators || '[]')),
    correlationConfidenceScore: Number(row.correlation_confidence_score),
    attributionConfidence: row.attribution_confidence as AegisIncident['attributionConfidence'],
    ipIntelligence: JSON.parse(String(row.ip_intelligence)),
    payloadSha256List: JSON.parse(String(row.payload_sha256_list || '[]')),
    fingerprintHashes: JSON.parse(String(row.fingerprint_hashes || '[]')),
    privacyMinimizedSubjectRef: String(row.privacy_minimized_subject_ref),
    containmentStatus: row.containment_status as AegisIncident['containmentStatus'],
    encryptedForensicBundle: row.encrypted_forensic_bundle ? String(row.encrypted_forensic_bundle) : undefined,
    oracleAssessment: row.oracle_assessment ? JSON.parse(String(row.oracle_assessment)) : undefined,
    timeline: JSON.parse(String(row.timeline || '[]')),
    investigatorNotes: JSON.parse(String(row.investigator_notes || '[]'))
  };
}

export function insertEventRow(db: DatabaseSync, ev: AegisSecurityEvent): void {
  db.prepare(`
    INSERT OR IGNORE INTO aegis_security_events (
      id, timestamp_utc, legion, category, severity, client_ip, method, endpoint,
      status_code, user_agent, fingerprint_hash, payload_sha256, indicators,
      redacted_summary, encrypted_evidence_envelope, incident_id
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    ev.id,
    ev.timestampUtc,
    ev.legion,
    ev.category,
    ev.severity,
    ev.clientIp,
    ev.method,
    ev.endpoint,
    ev.statusCode,
    ev.userAgent,
    ev.fingerprintHash,
    ev.payloadSha256,
    JSON.stringify(ev.indicators),
    ev.redactedSummary,
    ev.encryptedEvidenceEnvelope ?? null,
    ev.incidentId ?? null
  );
}

export function insertHoneypotHitRow(db: DatabaseSync, hit: AegisHoneypotHit): void {
  db.prepare(`
    INSERT OR IGNORE INTO aegis_honeypot_hits (
      id, timestamp_utc, trap_path, trap_type, client_ip, user_agent,
      headers_summary, payload_sha256, canary_id_triggered, incident_id
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    hit.id,
    hit.timestampUtc,
    hit.trapPath,
    hit.trapType,
    hit.clientIp,
    hit.userAgent,
    JSON.stringify(hit.headersSummary),
    hit.payloadSha256,
    hit.canaryIdTriggered ?? null,
    hit.incidentId
  );
}

export function upsertContainmentRuleRow(db: DatabaseSync, rule: AegisContainmentRule): void {
  db.prepare(`
    INSERT INTO aegis_containment_rules (
      id, type, target_value, reason, incident_id, created_at_utc, expires_at_utc,
      active, reversible, approved_by_owner, released_at_utc, released_by
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      reason = excluded.reason,
      expires_at_utc = excluded.expires_at_utc,
      active = excluded.active,
      approved_by_owner = excluded.approved_by_owner,
      released_at_utc = excluded.released_at_utc,
      released_by = excluded.released_by
  `).run(
    rule.id,
    rule.type,
    rule.targetValue,
    rule.reason,
    rule.incidentId ?? null,
    rule.createdAtUtc,
    rule.expiresAtUtc ?? null,
    rule.active ? 1 : 0,
    rule.reversible ? 1 : 0,
    rule.approvedByOwner ? 1 : 0,
    rule.releasedAtUtc ?? null,
    rule.releasedBy ?? null
  );
}

export function upsertApprovalRow(db: DatabaseSync, item: AegisApprovalItem): void {
  db.prepare(`
    INSERT INTO aegis_approval_queue (
      id, created_at_utc, action_type, title, description, requested_by_legion,
      severity, target_value, related_incident_id, related_policy_id, staging_summary,
      status, decided_at_utc, decided_by, decision_note
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      status = excluded.status,
      decided_at_utc = excluded.decided_at_utc,
      decided_by = excluded.decided_by,
      decision_note = excluded.decision_note
  `).run(
    item.id,
    item.createdAtUtc,
    item.actionType,
    item.title,
    item.description,
    item.requestedByLegion,
    item.severity,
    item.targetValue,
    item.relatedIncidentId ?? null,
    item.relatedPolicyId ?? null,
    item.stagingSummary ?? null,
    item.status,
    item.decidedAtUtc ?? null,
    item.decidedBy ?? null,
    item.decisionNote ?? null
  );
}

export function upsertPolicyRow(db: DatabaseSync, pol: AegisDefensePolicy): void {
  db.prepare(`
    INSERT INTO aegis_policies (
      id, version, name, description, target_category, pattern, pattern_flags,
      target_scope, action_on_match, status, proposed_by, created_at_utc,
      activated_at_utc, approved_by, staging_result
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      status = excluded.status,
      activated_at_utc = excluded.activated_at_utc,
      approved_by = excluded.approved_by,
      staging_result = excluded.staging_result
  `).run(
    pol.id,
    pol.version,
    pol.name,
    pol.description,
    pol.targetCategory,
    pol.pattern,
    pol.patternFlags,
    pol.targetScope,
    pol.actionOnMatch,
    pol.status,
    pol.proposedBy,
    pol.createdAtUtc,
    pol.activatedAtUtc ?? null,
    pol.approvedBy ?? null,
    pol.stagingResult ? JSON.stringify(pol.stagingResult) : null
  );
}

export function insertAlertRow(db: DatabaseSync, al: AegisOwnerAlert, externalDispatched = false): void {
  db.prepare(`
    INSERT OR IGNORE INTO aegis_owner_alerts (
      id, timestamp_utc, severity, legion, title, message, incident_id, acknowledged, external_dispatched
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    al.id,
    al.timestampUtc,
    al.severity,
    al.legion,
    al.title,
    al.message,
    al.incidentId ?? null,
    al.acknowledged ? 1 : 0,
    externalDispatched ? 1 : 0
  );
}

export function insertAuditEntryRow(db: DatabaseSync, entry: AegisAuditChainEntry): void {
  db.prepare(`
    INSERT OR IGNORE INTO aegis_audit_chain (
      chain_index, timestamp_utc, actor, legion, action, detail, prev_hash, entry_hash
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    entry.index,
    entry.timestampUtc,
    entry.actor,
    entry.legion,
    entry.action,
    entry.detail,
    entry.prevHash,
    entry.entryHash
  );
}

// ============================================================================
// TRANSACTIONAL HIGH-LEVEL DATA ACCESSORS
// ============================================================================
export function dbAppendAuditEntry(params: {
  actor: string;
  legion: AegisAuditChainEntry['legion'];
  action: string;
  detail: string;
}): AegisAuditChainEntry {
  const db = getAegisDb();
  return withTransaction(db, () => {
    const prev = db
      .prepare('SELECT chain_index, entry_hash FROM aegis_audit_chain ORDER BY chain_index DESC LIMIT 1')
      .get() as { chain_index: number; entry_hash: string } | undefined;

    const index = prev ? Number(prev.chain_index) + 1 : 0;
    const prevHash = prev ? String(prev.entry_hash) : 'GENESIS_00000000000000000000000000000000';
    const timestampUtc = new Date().toISOString();
    const material = [
      index,
      timestampUtc,
      params.actor,
      params.legion,
      params.action,
      params.detail,
      prevHash
    ].join('|');
    const entryHash = crypto.createHash('sha256').update(material).digest('hex');

    const entry: AegisAuditChainEntry = {
      index,
      timestampUtc,
      actor: params.actor.slice(0, 120),
      legion: params.legion,
      action: params.action.slice(0, 120),
      detail: params.detail.slice(0, 500),
      prevHash,
      entryHash
    };
    insertAuditEntryRow(db, entry);
    return entry;
  });
}

export function dbVerifyFullAuditChain(): { valid: boolean; length: number; brokenIndex?: number } {
  const db = getAegisDb();
  const rows = db
    .prepare(
      'SELECT chain_index, timestamp_utc, actor, legion, action, detail, prev_hash, entry_hash FROM aegis_audit_chain ORDER BY chain_index ASC'
    )
    .all() as Array<Record<string, unknown>>;

  for (let i = 0; i < rows.length; i += 1) {
    const r = rows[i];
    const material = [
      Number(r.chain_index),
      String(r.timestamp_utc),
      String(r.actor),
      String(r.legion),
      String(r.action),
      String(r.detail),
      String(r.prev_hash)
    ].join('|');
    const expected = crypto.createHash('sha256').update(material).digest('hex');
    if (expected !== String(r.entry_hash)) {
      return { valid: false, length: rows.length, brokenIndex: Number(r.chain_index) };
    }
    if (
      i > 0 &&
      Number(rows[i - 1].chain_index) + 1 === Number(r.chain_index) &&
      String(r.prev_hash) !== String(rows[i - 1].entry_hash)
    ) {
      return { valid: false, length: rows.length, brokenIndex: Number(r.chain_index) };
    }
  }
  return { valid: true, length: rows.length };
}

export function dbLoadActiveContainmentRules(): AegisContainmentRule[] {
  const db = getAegisDb();
  const rows = db
    .prepare('SELECT * FROM aegis_containment_rules WHERE active = 1 ORDER BY created_at_utc DESC')
    .all() as Array<Record<string, unknown>>;
  return rows.map(hydrateContainmentRule);
}

function hydrateContainmentRule(r: Record<string, unknown>): AegisContainmentRule {
  return {
    id: String(r.id),
    type: r.type as AegisContainmentRule['type'],
    targetValue: String(r.target_value),
    reason: String(r.reason),
    incidentId: r.incident_id ? String(r.incident_id) : undefined,
    createdAtUtc: String(r.created_at_utc),
    expiresAtUtc: r.expires_at_utc ? String(r.expires_at_utc) : null,
    active: Number(r.active) === 1,
    reversible: Number(r.reversible) === 1,
    approvedByOwner: Number(r.approved_by_owner) === 1,
    releasedAtUtc: r.released_at_utc ? String(r.released_at_utc) : undefined,
    releasedBy: r.released_by ? String(r.released_by) : undefined
  };
}

export function dbExpireElapsedRules(): number {
  const db = getAegisDb();
  const nowIso = new Date().toISOString();
  const info = db
    .prepare(
      `UPDATE aegis_containment_rules
       SET active = 0, released_at_utc = ?, released_by = 'TITAN_TTL_EXPIRY'
       WHERE active = 1 AND expires_at_utc IS NOT NULL AND expires_at_utc <= ?`
    )
    .run(nowIso, nowIso);
  return Number(info.changes || 0);
}

export function dbFindCorrelatableIncident(ip: string, category: string, sinceUtc: string): AegisIncident | null {
  const db = getAegisDb();
  const rows = db
    .prepare(
      `SELECT * FROM aegis_incidents
       WHERE status IN ('open', 'investigating', 'contained')
         AND last_seen_utc >= ?
       ORDER BY last_seen_utc DESC LIMIT 25`
    )
    .all(sinceUtc) as Array<Record<string, unknown>>;

  for (const row of rows) {
    const inc = hydrateIncident(row);
    if (inc.ipIntelligence.observedIp === ip && inc.category === category) {
      return inc;
    }
  }
  return null;
}

export function dbGetIncidentById(id: string): AegisIncident | null {
  const db = getAegisDb();
  const row = db.prepare('SELECT * FROM aegis_incidents WHERE id = ?').get(id) as
    | Record<string, unknown>
    | undefined;
  return row ? hydrateIncident(row) : null;
}

export function dbListIncidents(limit = 80): AegisIncident[] {
  const db = getAegisDb();
  const rows = db
    .prepare('SELECT * FROM aegis_incidents ORDER BY last_seen_utc DESC LIMIT ?')
    .all(limit) as Array<Record<string, unknown>>;
  return rows.map(hydrateIncident);
}

export function dbListRecentEvents(limit = 60): AegisSecurityEvent[] {
  const db = getAegisDb();
  const rows = db
    .prepare('SELECT * FROM aegis_security_events ORDER BY timestamp_utc DESC LIMIT ?')
    .all(limit) as Array<Record<string, unknown>>;
  return rows.map((r) => ({
    id: String(r.id),
    timestampUtc: String(r.timestamp_utc),
    legion: r.legion as AegisSecurityEvent['legion'],
    category: r.category as AegisSecurityEvent['category'],
    severity: r.severity as AegisSecurityEvent['severity'],
    clientIp: String(r.client_ip),
    method: String(r.method),
    endpoint: String(r.endpoint),
    statusCode: Number(r.status_code),
    userAgent: String(r.user_agent),
    fingerprintHash: String(r.fingerprint_hash),
    payloadSha256: String(r.payload_sha256),
    indicators: JSON.parse(String(r.indicators || '[]')),
    redactedSummary: String(r.redacted_summary),
    encryptedEvidenceEnvelope: r.encrypted_evidence_envelope
      ? String(r.encrypted_evidence_envelope)
      : undefined,
    incidentId: r.incident_id ? String(r.incident_id) : undefined
  }));
}

export function dbListHoneypotHits(limit = 60): AegisHoneypotHit[] {
  const db = getAegisDb();
  const rows = db
    .prepare('SELECT * FROM aegis_honeypot_hits ORDER BY timestamp_utc DESC LIMIT ?')
    .all(limit) as Array<Record<string, unknown>>;
  return rows.map((r) => ({
    id: String(r.id),
    timestampUtc: String(r.timestamp_utc),
    trapPath: String(r.trap_path),
    trapType: r.trap_type as AegisHoneypotHit['trapType'],
    clientIp: String(r.client_ip),
    userAgent: String(r.user_agent),
    headersSummary: JSON.parse(String(r.headers_summary || '{}')),
    payloadSha256: String(r.payload_sha256),
    canaryIdTriggered: r.canary_id_triggered ? String(r.canary_id_triggered) : undefined,
    incidentId: String(r.incident_id)
  }));
}

export function dbListContainmentRules(limit = 80): AegisContainmentRule[] {
  const db = getAegisDb();
  const rows = db
    .prepare('SELECT * FROM aegis_containment_rules ORDER BY created_at_utc DESC LIMIT ?')
    .all(limit) as Array<Record<string, unknown>>;
  return rows.map(hydrateContainmentRule);
}

export function dbListApprovals(limit = 80): AegisApprovalItem[] {
  const db = getAegisDb();
  const rows = db
    .prepare('SELECT * FROM aegis_approval_queue ORDER BY created_at_utc DESC LIMIT ?')
    .all(limit) as Array<Record<string, unknown>>;
  return rows.map((r) => ({
    id: String(r.id),
    createdAtUtc: String(r.created_at_utc),
    actionType: r.action_type as AegisApprovalItem['actionType'],
    title: String(r.title),
    description: String(r.description),
    requestedByLegion: r.requested_by_legion as AegisApprovalItem['requestedByLegion'],
    severity: r.severity as AegisApprovalItem['severity'],
    targetValue: String(r.target_value),
    relatedIncidentId: r.related_incident_id ? String(r.related_incident_id) : undefined,
    relatedPolicyId: r.related_policy_id ? String(r.related_policy_id) : undefined,
    stagingSummary: r.staging_summary ? String(r.staging_summary) : undefined,
    status: r.status as AegisApprovalItem['status'],
    decidedAtUtc: r.decided_at_utc ? String(r.decided_at_utc) : undefined,
    decidedBy: r.decided_by ? String(r.decided_by) : undefined,
    decisionNote: r.decision_note ? String(r.decision_note) : undefined
  }));
}

export function dbListPolicies(limit = 60): AegisDefensePolicy[] {
  const db = getAegisDb();
  const rows = db
    .prepare('SELECT * FROM aegis_policies ORDER BY created_at_utc DESC LIMIT ?')
    .all(limit) as Array<Record<string, unknown>>;
  return rows.map((r) => ({
    id: String(r.id),
    version: Number(r.version),
    name: String(r.name),
    description: String(r.description),
    targetCategory: r.target_category as AegisDefensePolicy['targetCategory'],
    pattern: String(r.pattern),
    patternFlags: String(r.pattern_flags),
    targetScope: r.target_scope as AegisDefensePolicy['targetScope'],
    actionOnMatch: r.action_on_match as AegisDefensePolicy['actionOnMatch'],
    status: r.status as AegisDefensePolicy['status'],
    proposedBy: r.proposed_by as AegisDefensePolicy['proposedBy'],
    createdAtUtc: String(r.created_at_utc),
    activatedAtUtc: r.activated_at_utc ? String(r.activated_at_utc) : undefined,
    approvedBy: r.approved_by ? String(r.approved_by) : undefined,
    stagingResult: r.staging_result ? JSON.parse(String(r.staging_result)) : undefined
  }));
}

export function dbListAlerts(limit = 60): AegisOwnerAlert[] {
  const db = getAegisDb();
  const rows = db
    .prepare('SELECT * FROM aegis_owner_alerts ORDER BY timestamp_utc DESC LIMIT ?')
    .all(limit) as Array<Record<string, unknown>>;
  return rows.map((r) => ({
    id: String(r.id),
    timestampUtc: String(r.timestamp_utc),
    severity: r.severity as AegisOwnerAlert['severity'],
    legion: r.legion as AegisOwnerAlert['legion'],
    title: String(r.title),
    message: String(r.message),
    incidentId: r.incident_id ? String(r.incident_id) : undefined,
    acknowledged: Number(r.acknowledged) === 1
  }));
}

export function dbListAuditChainTail(limit = 40): AegisAuditChainEntry[] {
  const db = getAegisDb();
  const rows = db
    .prepare('SELECT * FROM aegis_audit_chain ORDER BY chain_index DESC LIMIT ?')
    .all(limit) as Array<Record<string, unknown>>;
  return rows.map((r) => ({
    index: Number(r.chain_index),
    timestampUtc: String(r.timestamp_utc),
    actor: String(r.actor),
    legion: r.legion as AegisAuditChainEntry['legion'],
    action: String(r.action),
    detail: String(r.detail),
    prevHash: String(r.prev_hash),
    entryHash: String(r.entry_hash)
  }));
}

// ============================================================================
// OWNER SESSIONS, REVOCATIONS & MFA CHALLENGES (PERSISTENT)
// ============================================================================
export function dbCreateOwnerSession(session: Omit<OwnerSessionRow, 'revoked' | 'revokedReason'>): void {
  const db = getAegisDb();
  db.prepare(`
    INSERT INTO aegis_owner_sessions (
      jti, owner_email, refresh_token_hash, ua_fingerprint_hash, secret_epoch,
      created_at_utc, expires_at_ms, refresh_expires_at_ms, last_seen_utc, revoked, revoked_reason
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0, NULL)
  `).run(
    session.jti,
    session.ownerEmail,
    session.refreshTokenHash,
    session.uaFingerprintHash,
    session.secretEpoch,
    session.createdAtUtc,
    session.expiresAtMs,
    session.refreshExpiresAtMs,
    session.lastSeenUtc
  );
}

export function dbGetOwnerSession(jti: string): OwnerSessionRow | null {
  try {
    const db = getAegisDb();
    const r = db.prepare('SELECT * FROM aegis_owner_sessions WHERE jti = ?').get(jti) as
      | Record<string, unknown>
      | undefined;
    if (!r) return null;
    return {
      jti: String(r.jti),
      ownerEmail: String(r.owner_email),
      refreshTokenHash: String(r.refresh_token_hash),
      uaFingerprintHash: String(r.ua_fingerprint_hash),
      secretEpoch: Number(r.secret_epoch),
      createdAtUtc: String(r.created_at_utc),
      expiresAtMs: Number(r.expires_at_ms),
      refreshExpiresAtMs: Number(r.refresh_expires_at_ms),
      lastSeenUtc: String(r.last_seen_utc),
      revoked: Number(r.revoked) === 1,
      revokedReason: r.revoked_reason ? String(r.revoked_reason) : null
    };
  } catch {
    return null;
  }
}

export function dbTouchOwnerSession(jti: string): void {
  try {
    const db = getAegisDb();
    db.prepare('UPDATE aegis_owner_sessions SET last_seen_utc = ? WHERE jti = ?').run(
      new Date().toISOString(),
      jti
    );
  } catch {
    // non-fatal
  }
}

export function dbRevokeOwnerSession(jti: string, reason: string): void {
  const db = getAegisDb();
  db.prepare('UPDATE aegis_owner_sessions SET revoked = 1, revoked_reason = ? WHERE jti = ?').run(
    reason,
    jti
  );
}

export function dbRevokeAllOwnerSessions(reason: string): number {
  const db = getAegisDb();
  const info = db
    .prepare('UPDATE aegis_owner_sessions SET revoked = 1, revoked_reason = ? WHERE revoked = 0')
    .run(reason);
  return Number(info.changes || 0);
}

export function dbRotateOwnerSession(params: {
  oldJti: string;
  newSession: Omit<OwnerSessionRow, 'revoked' | 'revokedReason'>;
}): void {
  const db = getAegisDb();
  withTransaction(db, () => {
    dbRevokeOwnerSession(params.oldJti, 'refresh_rotated');
    dbCreateOwnerSession(params.newSession);
  });
}

export function dbRevokeBearerHash(tokenHash: string, reason: string): void {
  const db = getAegisDb();
  db.prepare(
    `INSERT OR IGNORE INTO aegis_revoked_tokens (token_hash, revoked_at_utc, reason) VALUES (?, ?, ?)`
  ).run(tokenHash, new Date().toISOString(), reason);
}

export function dbIsBearerHashRevoked(tokenHash: string): boolean {
  try {
    const db = getAegisDb();
    const r = db
      .prepare('SELECT token_hash FROM aegis_revoked_tokens WHERE token_hash = ?')
      .get(tokenHash);
    return Boolean(r);
  } catch {
    return false;
  }
}

export function dbInsertMfaChallenge(row: Omit<MfaChallengeRow, 'attempts' | 'used'>): void {
  const db = getAegisDb();
  db.prepare(`
    INSERT INTO aegis_mfa_challenges (
      challenge_id, owner_email, code_hash, session_jti, attempts, created_at_utc, expires_at_ms, used
    ) VALUES (?, ?, ?, ?, 0, ?, ?, 0)
  `).run(
    row.challengeId,
    row.ownerEmail,
    row.codeHash,
    row.sessionJti,
    row.createdAtUtc,
    row.expiresAtMs
  );
}

export function dbGetMfaChallenge(challengeId: string): MfaChallengeRow | null {
  const db = getAegisDb();
  const r = db.prepare('SELECT * FROM aegis_mfa_challenges WHERE challenge_id = ?').get(challengeId) as
    | Record<string, unknown>
    | undefined;
  if (!r) return null;
  return {
    challengeId: String(r.challenge_id),
    ownerEmail: String(r.owner_email),
    codeHash: String(r.code_hash),
    sessionJti: r.session_jti ? String(r.session_jti) : null,
    attempts: Number(r.attempts),
    createdAtUtc: String(r.created_at_utc),
    expiresAtMs: Number(r.expires_at_ms),
    used: Number(r.used) === 1
  };
}

export function dbRecordMfaAttempt(challengeId: string, consumed: boolean): void {
  const db = getAegisDb();
  db.prepare('UPDATE aegis_mfa_challenges SET attempts = attempts + 1, used = ? WHERE challenge_id = ?').run(
    consumed ? 1 : 0,
    challengeId
  );
}

// ============================================================================
// MULTI-INSTANCE WATCHDOG LEASE & HEARTBEAT PERSISTENCE
// ============================================================================
export function dbAcquireOrRenewWatchdogLease(params: {
  workerId: string;
  leaseDurationMs: number;
  staleThresholdMs: number;
}): { acquired: boolean; lease: WatchdogLeaseRow } {
  const db = getAegisDb();
  const nowMs = Date.now();
  const nowIso = new Date(nowMs).toISOString();
  const nextExpiry = nowMs + params.leaseDurationMs;

  return withTransaction(db, () => {
    const existing = db
      .prepare('SELECT * FROM aegis_watchdog_leases WHERE lease_key = ?')
      .get('primary_watchdog') as Record<string, unknown> | undefined;

    if (!existing) {
      db.prepare(`
        INSERT INTO aegis_watchdog_leases (
          lease_key, holder_id, acquired_at_utc, expires_at_ms, last_cycle_utc, cycle_count, missed_heartbeats
        ) VALUES ('primary_watchdog', ?, ?, ?, ?, 1, 0)
      `).run(params.workerId, nowIso, nextExpiry, nowIso);
      return {
        acquired: true,
        lease: {
          leaseKey: 'primary_watchdog',
          holderId: params.workerId,
          acquiredAtUtc: nowIso,
          expiresAtMs: nextExpiry,
          lastCycleUtc: nowIso,
          cycleCount: 1,
          missedHeartbeats: 0,
          failoverDetected: false
        }
      };
    }

    const prevHolder = String(existing.holder_id);
    const prevExpiry = Number(existing.expires_at_ms);
    const prevLastCycleMs = new Date(String(existing.last_cycle_utc)).getTime();
    let missed = Number(existing.missed_heartbeats || 0);
    let failoverDetected = false;

    // Another active healthy instance still holds a valid non-expired lease
    if (prevHolder !== params.workerId && prevExpiry > nowMs) {
      return {
        acquired: false,
        lease: {
          leaseKey: 'primary_watchdog',
          holderId: prevHolder,
          acquiredAtUtc: String(existing.acquired_at_utc),
          expiresAtMs: prevExpiry,
          lastCycleUtc: String(existing.last_cycle_utc),
          cycleCount: Number(existing.cycle_count),
          missedHeartbeats: missed,
          failoverDetected: false
        }
      };
    }

    // Expired lease from a replaced/crashed instance or missed heartbeat gap
    if (prevHolder !== params.workerId && prevExpiry <= nowMs) {
      failoverDetected = true;
    }
    if (nowMs - prevLastCycleMs > params.staleThresholdMs) {
      missed += 1;
    }

    const cycleCount = Number(existing.cycle_count || 0) + 1;
    db.prepare(`
      UPDATE aegis_watchdog_leases
      SET holder_id = ?,
          acquired_at_utc = CASE WHEN holder_id != ? THEN ? ELSE acquired_at_utc END,
          expires_at_ms = ?,
          last_cycle_utc = ?,
          cycle_count = ?,
          missed_heartbeats = ?
      WHERE lease_key = 'primary_watchdog'
    `).run(params.workerId, params.workerId, nowIso, nextExpiry, nowIso, cycleCount, missed);

    return {
      acquired: true,
      lease: {
        leaseKey: 'primary_watchdog',
        holderId: params.workerId,
        acquiredAtUtc: prevHolder === params.workerId ? String(existing.acquired_at_utc) : nowIso,
        expiresAtMs: nextExpiry,
        lastCycleUtc: nowIso,
        cycleCount,
        missedHeartbeats: missed,
        failoverDetected
      }
    };
  });
}

export function dbGetWatchdogLease(): WatchdogLeaseRow | null {
  try {
    const db = getAegisDb();
    const existing = db
      .prepare('SELECT * FROM aegis_watchdog_leases WHERE lease_key = ?')
      .get('primary_watchdog') as Record<string, unknown> | undefined;
    if (!existing) return null;
    return {
      leaseKey: 'primary_watchdog',
      holderId: String(existing.holder_id),
      acquiredAtUtc: String(existing.acquired_at_utc),
      expiresAtMs: Number(existing.expires_at_ms),
      lastCycleUtc: String(existing.last_cycle_utc),
      cycleCount: Number(existing.cycle_count),
      missedHeartbeats: Number(existing.missed_heartbeats),
      failoverDetected: false
    };
  } catch {
    return null;
  }
}

export function dbInsertHeartbeat(params: {
  workerId: string;
  dbHealthy: boolean;
  auditChainValid: boolean;
  aiProviderOnline: boolean;
  emergencyDefenceMode: boolean;
  cycleDurationMs: number;
}): void {
  const db = getAegisDb();
  db.prepare(`
    INSERT INTO aegis_heartbeats (
      worker_id, heartbeat_utc, db_healthy, audit_chain_valid, ai_provider_online, emergency_defence_mode, cycle_duration_ms
    ) VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(
    params.workerId,
    new Date().toISOString(),
    params.dbHealthy ? 1 : 0,
    params.auditChainValid ? 1 : 0,
    params.aiProviderOnline ? 1 : 0,
    params.emergencyDefenceMode ? 1 : 0,
    params.cycleDurationMs
  );
}

// ============================================================================
// RETENTION POLICY, HOT BACKUP, RESTORE & DB HEALTH MONITOR
// ============================================================================
export function dbRunRetentionPolicy(): { deletedEvents: number; deletedHeartbeats: number } {
  const db = getAegisDb();
  const thirtyDaysAgo = new Date(Date.now() - 30 * 86_400_000).toISOString();
  const sevenDaysAgo = new Date(Date.now() - 7 * 86_400_000).toISOString();

  return withTransaction(db, () => {
    const evInfo = db
      .prepare(
        `DELETE FROM aegis_security_events
         WHERE timestamp_utc < ? AND severity IN ('low', 'medium')`
      )
      .run(thirtyDaysAgo);

    const hbInfo = db
      .prepare('DELETE FROM aegis_heartbeats WHERE heartbeat_utc < ?')
      .run(sevenDaysAgo);

    db.prepare('DELETE FROM aegis_mfa_challenges WHERE expires_at_ms < ?').run(
      Date.now() - 24 * 3600_000
    );

    setSystemState(db, 'last_retention_sweep_utc', new Date().toISOString());
    return {
      deletedEvents: Number(evInfo.changes || 0),
      deletedHeartbeats: Number(hbInfo.changes || 0)
    };
  });
}

export async function createHotDatabaseBackup(): Promise<{ backupPath: string; backedUpAtUtc: string; sizeBytes: number }> {
  const db = getAegisDb();
  const backupPath = getBackupDbFilePath();
  await sqliteBackup(db, backupPath);
  const now = new Date().toISOString();
  setSystemState(db, 'last_backup_utc', now);
  const sizeBytes = fs.existsSync(backupPath) ? fs.statSync(backupPath).size : 0;
  return { backupPath, backedUpAtUtc: now, sizeBytes };
}

export function restoreDatabaseFromBackup(): { restored: boolean; error?: string; stats?: { incidents: number; auditEntries: number } } {
  const backupPath = getBackupDbFilePath();
  const targetPath = getDbFilePath();
  if (!fs.existsSync(backupPath)) {
    return { restored: false, error: 'Backup database file does not exist yet.' };
  }

  try {
    // Verify integrity of backup file BEFORE restoring
    const testConn = new DatabaseSync(backupPath, { readOnly: true });
    const check = testConn.prepare('PRAGMA integrity_check').get() as { integrity_check: string } | undefined;
    testConn.close();
    if (check?.integrity_check !== 'ok') {
      return { restored: false, error: 'Backup failed integrity_check; restoration aborted.' };
    }

    if (activeDb) {
      activeDb.close();
      activeDb = null;
    }

    // Remove stale WAL/SHM before atomic swap
    for (const suffix of ['-wal', '-shm']) {
      if (fs.existsSync(targetPath + suffix)) {
        fs.unlinkSync(targetPath + suffix);
      }
    }
    fs.copyFileSync(backupPath, targetPath);

    const restoredDb = getAegisDb();
    const incCount = (restoredDb.prepare('SELECT COUNT(*) AS c FROM aegis_incidents').get() as { c: number }).c;
    const audCount = (restoredDb.prepare('SELECT COUNT(*) AS c FROM aegis_audit_chain').get() as { c: number }).c;
    return {
      restored: true,
      stats: { incidents: Number(incCount), auditEntries: Number(audCount) }
    };
  } catch (err) {
    lastDbError = err instanceof Error ? err.message : 'Restore failure';
    return { restored: false, error: lastDbError };
  }
}

export function getDbHealthSnapshot(): DbHealthSnapshot {
  const start = Date.now();
  try {
    const db = getAegisDb();
    const check = db.prepare('PRAGMA quick_check').get() as { quick_check?: string } | undefined;
    const migrations = (
      db.prepare('SELECT version FROM aegis_schema_migrations ORDER BY version ASC').all() as Array<{
        version: string;
      }>
    ).map((m) => m.version);
    lastDbLatencyMs = Date.now() - start;
    lastDbError = null;
    const sizeBytes = fs.existsSync(resolvedDbPath) ? fs.statSync(resolvedDbPath).size : 0;
    return {
      dbEngine: 'node_sqlite_wal',
      dbPath: resolvedDbPath,
      dbHealthy: check?.quick_check === 'ok',
      dbLatencyMs: lastDbLatencyMs,
      lastDbError: null,
      migrationsApplied: migrations,
      integrityCheckOk: check?.quick_check === 'ok',
      sizeBytes,
      lastRetentionSweepUtc: getSystemState('last_retention_sweep_utc'),
      lastBackupUtc: getSystemState('last_backup_utc')
    };
  } catch (err) {
    lastDbError = err instanceof Error ? err.message : 'DB unreachable';
    return {
      dbEngine: 'node_sqlite_wal',
      dbPath: getDbFilePath(),
      dbHealthy: false,
      dbLatencyMs: Date.now() - start,
      lastDbError,
      migrationsApplied: [],
      integrityCheckOk: false,
      sizeBytes: 0,
      lastRetentionSweepUtc: null,
      lastBackupUtc: null
    };
  }
}
