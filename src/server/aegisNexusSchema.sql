-- ============================================================================
-- BAA AEGIS NEXUS — PERSISTENT RELATIONAL DATABASE SCHEMA (MIGRATIONS 001-002)
-- Synchronized with runtime SQL engine (src/server/aegisNexusDb.ts)
-- ============================================================================

CREATE TABLE IF NOT EXISTS aegis_schema_migrations (
  version TEXT PRIMARY KEY,
  applied_at_utc TEXT NOT NULL,
  description TEXT NOT NULL
);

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

-- ============================================================================
-- MIGRATION 002: OWNER SESSIONS, MULTI-INSTANCE LEASES & SYSTEM GOVERNANCE
-- ============================================================================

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
