import type { Express, NextFunction, Request, Response } from 'express';
import crypto from 'crypto';
import dns from 'dns/promises';
import os from 'os';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import {
  computeUaFingerprint,
  extractVerifiedAdmin,
  getOwnerEmail,
  getSessionSecret,
  isGeminiConfigured,
  signAdminToken,
  type VerifiedAdminClaims,
  verifySecretString
} from './adminAuthHelper';
import {
  bumpSecretRotationEpoch,
  createHotDatabaseBackup,
  dbAcquireOrRenewWatchdogLease,
  dbAppendAuditEntry,
  dbCreateOwnerSession,
  dbExpireElapsedRules,
  dbFindCorrelatableIncident,
  dbGetIncidentById,
  dbGetMfaChallenge,
  dbGetOwnerSession,
  dbGetWatchdogLease,
  dbInsertHeartbeat,
  dbInsertMfaChallenge,
  dbIsBearerHashRevoked,
  dbListAlerts,
  dbListApprovals,
  dbListAuditChainTail,
  dbListContainmentRules,
  dbListHoneypotHits,
  dbListIncidents,
  dbListPolicies,
  dbListRecentEvents,
  dbLoadActiveContainmentRules,
  dbRecordMfaAttempt,
  dbRevokeAllOwnerSessions,
  dbRevokeBearerHash,
  dbRevokeOwnerSession,
  dbRotateOwnerSession,
  dbRunRetentionPolicy,
  dbTouchOwnerSession,
  dbVerifyFullAuditChain,
  getAegisDb,
  getDbHealthSnapshot,
  getSecretRotationEpoch,
  getSystemState,
  insertAlertRow,
  insertEventRow,
  insertHoneypotHitRow,
  resolveAegisDataDir,
  restoreDatabaseFromBackup,
  setSystemState,
  upsertApprovalRow,
  upsertContainmentRuleRow,
  upsertIncidentRow,
  upsertPolicyRow
} from './aegisNexusDb';
import type {
  AegisApprovalItem,
  AegisAttributionConfidence,
  AegisContainmentRule,
  AegisDefensePolicy,
  AegisHoneypotHit,
  AegisIncident,
  AegisIncidentCategory,
  AegisIpIntelligence,
  AegisLegionId,
  AegisLegionStatus,
  AegisOverviewPayload,
  AegisOwnerAlert,
  AegisSecurityEvent,
  AegisSeverity,
  AegisStagingValidationResult,
  AegisWatchdogHealth
} from '../types/aegisNexus';

// ============================================================================
// CONSTANTS, WINDOWS & RUNTIME IDENTITY
// ============================================================================
interface AuthFailureWindow {
  timestamps: number[];
  endpoints: string[];
}

interface RateWindow {
  timestamps: number[];
}

interface EnumerationWindow {
  paths: Map<string, number>;
}

const CANARY_TOKEN_CATALOG = [
  {
    id: 'canary-legacy-root-01',
    token: 'baa_canary_trap_91f4d208e7c14a9b99c3e1a2b4c5d6e7'
  },
  {
    id: 'canary-decoy-vault-02',
    token: 'baa_canary_trap_77a1c8b3f2044d6e82b5a90f12e34567'
  }
];

const WORKER_ID = `${os.hostname().slice(0, 24)}-${process.pid}-${crypto.randomBytes(2).toString('hex')}`;
const ENGINE_BOOT_MS = Date.now();
const WATCHDOG_INTERVAL_MS = 30_000;
const WATCHDOG_LEASE_DURATION_MS = 45_000;
const WATCHDOG_STALE_THRESHOLD_MS = 90_000;

let watchdogTimer: NodeJS.Timeout | null = null;
let lastSuccessfulCycleMs = 0;
let lastRetentionSweepMs = 0;

const authFailureWindows = new Map<string, AuthFailureWindow>();
const requestRateWindows = new Map<string, RateWindow>();
const enumerationWindows = new Map<string, EnumerationWindow>();
const verifiedStepUpTokens = new Map<string, { expiresAtMs: number; sessionJti: string; fp: string }>();

const UNCERTAINTY_DISCLAIMER =
  'IP intelligence reflects approximate network-routing metadata only and does not prove physical address, personal identity, phone number, or email.';

// ============================================================================
// ENCRYPTED EVIDENCE VAULT & NDPR PRIVACY MINIMIZATION
// ============================================================================
function deriveVaultKey(): Buffer {
  return crypto.scryptSync(getSessionSecret('aegis-evidence-vault'), 'baa-aegis-nexus-salt-v1', 32);
}

export function encryptForensicEnvelope(plaintext: string): string {
  const key = deriveVaultKey();
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const encrypted = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return JSON.stringify({
    v: 1,
    alg: 'aes-256-gcm',
    iv: iv.toString('base64'),
    tag: tag.toString('base64'),
    ct: encrypted.toString('base64')
  });
}

export function decryptForensicEnvelope(envelopeJson?: string): string | null {
  if (!envelopeJson) return null;
  try {
    const parsed = JSON.parse(envelopeJson) as {
      v: number;
      alg: string;
      iv: string;
      tag: string;
      ct: string;
    };
    if (parsed.v !== 1 || parsed.alg !== 'aes-256-gcm') return null;
    const key = deriveVaultKey();
    const decipher = crypto.createDecipheriv(
      'aes-256-gcm',
      key,
      Buffer.from(parsed.iv, 'base64')
    );
    decipher.setAuthTag(Buffer.from(parsed.tag, 'base64'));
    const plain = Buffer.concat([
      decipher.update(Buffer.from(parsed.ct, 'base64')),
      decipher.final()
    ]);
    return plain.toString('utf8');
  } catch {
    return null;
  }
}

export function redactSensitivePii(raw: string): string {
  if (!raw) return '';
  return raw
    .replace(/Bearer\s+[A-Za-z0-9\-._~+/]+=*/gi, 'Bearer [REDACTED_TOKEN]')
    .replace(/eyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{4,}/g, '[REDACTED_JWT]')
    .replace(/([A-Za-z0-9._%+-])[A-Za-z0-9._%+-]*(@[A-Za-z0-9.-]+\.[A-Za-z]{2,})/g, '$1***$2')
    .replace(
      /("(?:password|passkey|secret|token|refreshToken|inviteCode|authorization|card|cvv)"\s*:\s*)"[^"]*"/gi,
      '$1"[REDACTED]"'
    )
    .replace(/\b\d{10,19}\b/g, '[REDACTED_NUMBER]');
}

function sha256Hex(value: string): string {
  return crypto.createHash('sha256').update(value).digest('hex');
}

// ============================================================================
// TRUSTED PROXY & ANTI-IP-SPOOFING ENGINE
// ============================================================================
function normalizeIp(raw: string): string {
  let trimmed = raw.trim();
  if (trimmed.startsWith('::ffff:')) {
    trimmed = trimmed.slice(7);
  }
  return trimmed || 'unknown';
}

function isTrustedProxyIp(ip: string): boolean {
  const norm = normalizeIp(ip);
  if (norm === '127.0.0.1' || norm === '::1' || norm === 'localhost') return true;
  if (norm.startsWith('10.') || norm.startsWith('192.168.') || /^172\.(1[6-9]|2\d|3[01])\./.test(norm)) {
    return true;
  }
  if (/^100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\./.test(norm)) {
    return true;
  }
  const customTrusted = (process.env.AEGIS_TRUSTED_PROXIES || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  return customTrusted.includes(norm);
}

export function extractClientIpWithSpoofCheck(req: Request): {
  clientIp: string;
  spoofedHeaderAttempt: boolean;
  spoofReason?: string;
} {
  const remoteRaw = normalizeIp(req.socket?.remoteAddress || 'unknown');
  const trustedProxy = isTrustedProxyIp(remoteRaw);
  const xff = req.headers['x-forwarded-for'];

  if (typeof xff === 'string' && xff.trim()) {
    const hops = xff
      .split(',')
      .map((h) => normalizeIp(h))
      .filter((h) => h && h !== 'unknown');

    if (!trustedProxy) {
      // Direct caller is NOT a trusted proxy — ignore attacker-supplied XFF!
      return {
        clientIp: remoteRaw,
        spoofedHeaderAttempt: true,
        spoofReason: 'untrusted_direct_caller_sent_xff'
      };
    }

    if (hops.length > 0) {
      // Traverse right-to-left skipping trusted proxy hops so attacker-prepended left hops cannot spoof IP
      let chosen = hops[hops.length - 1];
      for (let i = hops.length - 1; i >= 0; i -= 1) {
        if (!isTrustedProxyIp(hops[i])) {
          chosen = hops[i];
          break;
        }
      }

      // Detect suspicious multi-public-IP spoofing attempt prepended at the left
      const spoofDetected = hops.length >= 2 && hops[0] !== chosen;

      return {
        clientIp: chosen,
        spoofedHeaderAttempt: spoofDetected,
        spoofReason: spoofDetected ? 'conflicting_leftmost_xff_spoof' : undefined
      };
    }
  }

  return { clientIp: remoteRaw, spoofedHeaderAttempt: false };
}

export function extractClientIp(req: Request): string {
  return extractClientIpWithSpoofCheck(req).clientIp;
}

function isPrivateOrLoopbackIp(
  ip: string
): 'loopback' | 'private_rfc1918' | 'cloud_internal_proxy' | 'public_routable' | 'unknown' {
  if (!ip || ip === 'unknown') return 'unknown';
  if (ip === '127.0.0.1' || ip === '::1' || ip === 'localhost') return 'loopback';
  if (ip.startsWith('10.') || ip.startsWith('192.168.') || /^172\.(1[6-9]|2\d|3[01])\./.test(ip)) {
    return 'private_rfc1918';
  }
  if (/^100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\./.test(ip) || ip.startsWith('169.254.')) {
    return 'cloud_internal_proxy';
  }
  if (ip.includes('.') || ip.includes(':')) return 'public_routable';
  return 'unknown';
}

const APPROX_COUNTRY_CENTERS: Record<string, { label: string; lat: number; lng: number }> = {
  NG: { label: 'Nigeria (Network Estimate)', lat: 9.082, lng: 8.6753 },
  GH: { label: 'Ghana (Network Estimate)', lat: 7.9465, lng: -1.0232 },
  KE: { label: 'Kenya (Network Estimate)', lat: -0.0236, lng: 37.9062 },
  ZA: { label: 'South Africa (Network Estimate)', lat: -30.5595, lng: 22.9375 },
  GB: { label: 'United Kingdom (Network Estimate)', lat: 55.3781, lng: -3.436 },
  US: { label: 'United States (Network Estimate)', lat: 37.0902, lng: -95.7129 },
  DE: { label: 'Germany (Network Estimate)', lat: 51.1657, lng: 10.4515 },
  FR: { label: 'France (Network Estimate)', lat: 46.2276, lng: 2.2137 },
  SG: { label: 'Singapore (Network Estimate)', lat: 1.3521, lng: 103.8198 },
  NL: { label: 'Netherlands (Network Estimate)', lat: 52.1326, lng: 5.2913 },
  IN: { label: 'India (Network Estimate)', lat: 20.5937, lng: 78.9629 },
  BR: { label: 'Brazil (Network Estimate)', lat: -14.235, lng: -51.9253 },
  CA: { label: 'Canada (Network Estimate)', lat: 56.1304, lng: -106.3468 }
};

export function classifyClientIp(req: Request, observedIp: string): AegisIpIntelligence {
  const family: 'IPv4' | 'IPv6' | 'unknown' = observedIp.includes(':')
    ? 'IPv6'
    : observedIp.includes('.')
      ? 'IPv4'
      : 'unknown';

  const netClass = isPrivateOrLoopbackIp(observedIp);
  const proxyTrusted = isTrustedProxyIp(normalizeIp(req.socket?.remoteAddress || ''));
  const proxyCountryHeader = proxyTrusted
    ? String(
        req.headers['x-appengine-country'] ||
          req.headers['cf-ipcountry'] ||
          req.headers['x-vercel-ip-country'] ||
          ''
      )
        .trim()
        .toUpperCase()
    : '';

  const proxyRegionHeader = proxyTrusted
    ? String(req.headers['x-appengine-region'] || req.headers['x-geo-region'] || '').trim()
    : '';

  const anonymizerHints: string[] = [];
  const { spoofedHeaderAttempt, spoofReason } = extractClientIpWithSpoofCheck(req);
  if (spoofedHeaderAttempt && spoofReason) anonymizerHints.push(spoofReason);
  if (req.headers['via']) anonymizerHints.push('http_via_proxy_header');
  const ua = String(req.headers['user-agent'] || '');
  if (/curl|python-requests|go-http-client|sqlmap|nikto|nuclei|nmap|masscan|headless/i.test(ua)) {
    anonymizerHints.push('automated_cli_or_scanner_ua');
  }
  if (/tor|exit-node|onion/i.test(String(req.headers['x-tor-exit'] || '') + ' ' + ua)) {
    anonymizerHints.push('suspected_tor_or_anonymizer');
  }

  let approximateCountry = 'Unresolved / Network Local';
  let approximateRegion = 'Local / Internal Boundary';
  let approximateLat: number | null = null;
  let approximateLng: number | null = null;
  let asnEstimate = 'Private / Local Autonomous System';
  let ispEstimate = 'Loopback or Internal Proxy';
  let attributionConfidence: AegisAttributionConfidence = 'confirmed_technical';

  if (netClass === 'loopback' || netClass === 'private_rfc1918' || netClass === 'cloud_internal_proxy') {
    approximateCountry =
      netClass === 'cloud_internal_proxy' ? 'Cloud Runtime Proxy Segment' : 'Localhost / Private Subnet';
    approximateRegion = netClass;
    asnEstimate = netClass === 'cloud_internal_proxy' ? 'Cloud Internal Ingress' : 'RFC1918 / Loopback';
    ispEstimate = 'Internal Runtime Environment';
    attributionConfidence = 'confirmed_technical';
  } else if (netClass === 'public_routable') {
    if (proxyCountryHeader && proxyCountryHeader !== 'ZZ' && APPROX_COUNTRY_CENTERS[proxyCountryHeader]) {
      const center = APPROX_COUNTRY_CENTERS[proxyCountryHeader];
      approximateCountry = center.label;
      approximateRegion = proxyRegionHeader || proxyCountryHeader;
      approximateLat = center.lat;
      approximateLng = center.lng;
      attributionConfidence = 'probable_attribution';
    } else if (proxyCountryHeader && /^[A-Z]{2}$/.test(proxyCountryHeader) && proxyCountryHeader !== 'ZZ') {
      approximateCountry = `${proxyCountryHeader} (Trusted Ingress Header Estimate)`;
      approximateRegion = proxyRegionHeader || 'Header-Derived Country Only';
      attributionConfidence = 'unverified_intelligence';
    } else {
      approximateCountry = 'Public Internet (ASN Geo Offline)';
      approximateRegion = 'Unverified Geographic Origin';
      attributionConfidence = 'unverified_intelligence';
    }
    asnEstimate = `Routable ${family} Edge`;
    ispEstimate = anonymizerHints.length > 0 ? 'Proxy / Automated Transit Suspected' : 'External Network Carrier';
  } else {
    attributionConfidence = 'unverified_intelligence';
  }

  return {
    observedIp,
    ipFamily: family,
    networkClassification: netClass,
    approximateCountry,
    approximateRegion,
    approximateLat,
    approximateLng,
    asnEstimate,
    ispEstimate,
    reverseDns: null,
    anonymizerHints,
    locationPrecision: 'network_estimate_only',
    uncertaintyDisclaimer: UNCERTAINTY_DISCLAIMER,
    attributionConfidence
  };
}

async function enrichIncidentReverseDns(incidentId: string, ip: string): Promise<void> {
  if (isPrivateOrLoopbackIp(ip) !== 'public_routable') return;
  try {
    const result = await Promise.race([
      dns.reverse(ip),
      new Promise<string[]>((resolve) => setTimeout(() => resolve([]), 650))
    ]);
    if (Array.isArray(result) && result.length > 0) {
      const inc = dbGetIncidentById(incidentId);
      if (inc) {
        inc.ipIntelligence.reverseDns = String(result[0]).slice(0, 160);
        upsertIncidentRow(getAegisDb(), inc);
      }
    }
  } catch {
    // Non-blocking enrichment
  }
}

// ============================================================================
// OWNER AUTHENTICATION, SESSION THEFT GUARD & MFA VERIFICATION
// ============================================================================
export function issueAuditedOwnerSession(params: {
  req: Request;
  ownerEmail: string;
  token?: string;
}): {
  token: string;
  refreshToken: string;
  jti: string;
  expiresAtUtc: string;
} {
  const epoch = getSecretRotationEpoch();
  const fp = computeUaFingerprint(params.req);
  const jti = crypto.randomUUID();
  const accessTtlMs = 1000 * 60 * 30; // 30 minutes short-lived owner command access
  const refreshTtlMs = 1000 * 60 * 60 * 8; // 8 hours refresh window
  const nowMs = Date.now();
  const nowIso = new Date(nowMs).toISOString();

  const token =
    params.token ||
    signAdminToken(params.ownerEmail, {
      ttlMs: accessTtlMs,
      jti,
      epoch,
      fp
    });

  const refreshToken = `aegis_rt_${crypto.randomBytes(32).toString('hex')}`;
  dbCreateOwnerSession({
    jti,
    ownerEmail: params.ownerEmail.toLowerCase(),
    refreshTokenHash: sha256Hex(refreshToken),
    uaFingerprintHash: fp,
    secretEpoch: epoch,
    createdAtUtc: nowIso,
    expiresAtMs: nowMs + accessTtlMs,
    refreshExpiresAtMs: nowMs + refreshTtlMs,
    lastSeenUtc: nowIso
  });

  dbAppendAuditEntry({
    actor: params.ownerEmail,
    legion: 'SOVEREIGN',
    action: 'owner_session_issued',
    detail: `Short-lived Owner session ${jti.slice(0, 8)} issued (epoch=${epoch}, fp=${fp.slice(0, 8)})`
  });

  return {
    token,
    refreshToken,
    jti,
    expiresAtUtc: new Date(nowMs + accessTtlMs).toISOString()
  };
}

export function refreshAuditedOwnerSession(params: {
  req: Request;
  jti: string;
  refreshToken: string;
}): {
  ok: boolean;
  token?: string;
  refreshToken?: string;
  jti?: string;
  expiresAtUtc?: string;
  error?: string;
} {
  const session = dbGetOwnerSession(params.jti);
  const callerFp = computeUaFingerprint(params.req);
  if (!session || session.revoked || session.refreshExpiresAtMs <= Date.now()) {
    return { ok: false, error: 'Refresh session is expired or revoked.' };
  }

  if (session.uaFingerprintHash !== callerFp) {
    // Session theft indicator: refresh token used from mismatched browser/device!
    dbRevokeOwnerSession(session.jti, 'ua_fingerprint_mismatch_theft_suspected');
    recordSecuritySignal({
      req: params.req,
      endpoint: '/api/aegis/session/refresh',
      statusCode: 401,
      legion: 'SOVEREIGN',
      category: 'session_theft_suspected',
      severity: 'critical',
      indicators: ['refresh_token_ua_mismatch', `jti:${session.jti.slice(0, 8)}`],
      subjectIdentifier: session.ownerEmail,
      autoContain: true
    });
    return { ok: false, error: 'Session device mismatch detected; session revoked.' };
  }

  const submittedHash = sha256Hex(params.refreshToken.trim());
  const a = Buffer.from(submittedHash, 'hex');
  const b = Buffer.from(session.refreshTokenHash, 'hex');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return { ok: false, error: 'Invalid refresh token.' };
  }

  const epoch = getSecretRotationEpoch();
  const newJti = crypto.randomUUID();
  const accessTtlMs = 1000 * 60 * 30;
  const refreshTtlMs = 1000 * 60 * 60 * 8;
  const nowMs = Date.now();
  const nowIso = new Date(nowMs).toISOString();

  const newToken = signAdminToken(session.ownerEmail, {
    ttlMs: accessTtlMs,
    jti: newJti,
    epoch,
    fp: callerFp
  });
  const newRefresh = `aegis_rt_${crypto.randomBytes(32).toString('hex')}`;

  dbRotateOwnerSession({
    oldJti: session.jti,
    newSession: {
      jti: newJti,
      ownerEmail: session.ownerEmail,
      refreshTokenHash: sha256Hex(newRefresh),
      uaFingerprintHash: callerFp,
      secretEpoch: epoch,
      createdAtUtc: nowIso,
      expiresAtMs: nowMs + accessTtlMs,
      refreshExpiresAtMs: nowMs + refreshTtlMs,
      lastSeenUtc: nowIso
    }
  });

  dbAppendAuditEntry({
    actor: session.ownerEmail,
    legion: 'SOVEREIGN',
    action: 'owner_session_rotated',
    detail: `Rotated Owner session ${session.jti.slice(0, 8)} -> ${newJti.slice(0, 8)}`
  });

  return {
    ok: true,
    token: newToken,
    refreshToken: newRefresh,
    jti: newJti,
    expiresAtUtc: new Date(nowMs + accessTtlMs).toISOString()
  };
}

export function verifyStrictOwnerRequest(req: Request): {
  valid: boolean;
  claims?: VerifiedAdminClaims;
  reason?: string;
} {
  const claims = extractVerifiedAdmin(req);
  if (!claims) return { valid: false, reason: 'missing_or_invalid_bearer' };

  if (claims.sub.toLowerCase() !== getOwnerEmail()) {
    return { valid: false, reason: 'non_owner_subject' };
  }

  const currentEpoch = getSecretRotationEpoch();
  if (claims.epoch < currentEpoch) {
    return { valid: false, reason: 'token_invalidated_by_secret_rotation' };
  }

  const authHeader = String(req.headers.authorization || '');
  const rawToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (!rawToken || dbIsBearerHashRevoked(sha256Hex(rawToken))) {
    return { valid: false, reason: 'token_revoked' };
  }

  const callerFp = computeUaFingerprint(req);
  if (claims.fp && claims.fp !== callerFp) {
    // Session token replay from different UA/client detected!
    dbRevokeBearerHash(sha256Hex(rawToken), 'ua_fingerprint_mismatch');
    const sessionRow = dbGetOwnerSession(claims.jti);
    if (sessionRow) {
      dbRevokeOwnerSession(claims.jti, 'ua_fingerprint_mismatch');
    }
    recordSecuritySignal({
      req,
      endpoint: req.originalUrl?.split('?')[0] || req.path,
      statusCode: 401,
      legion: 'SOVEREIGN',
      category: 'session_theft_suspected',
      severity: 'critical',
      indicators: ['bearer_token_ua_fingerprint_mismatch', `jti:${claims.jti.slice(0, 8)}`],
      subjectIdentifier: claims.sub,
      autoContain: true
    });
    return { valid: false, reason: 'session_fingerprint_mismatch' };
  }

  const session = dbGetOwnerSession(claims.jti);
  if (session) {
    if (session.revoked || session.expiresAtMs <= Date.now()) {
      return { valid: false, reason: 'owner_session_revoked_or_expired' };
    }
    dbTouchOwnerSession(claims.jti);
  }

  return { valid: true, claims };
}

// RFC 6238 TOTP Verification helper (30s window, +/- 1 drift step)
function decodeBase32(input: string): Buffer {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  const clean = input.toUpperCase().replace(/[^A-Z2-7]/g, '');
  let bits = 0;
  let value = 0;
  const bytes: number[] = [];
  for (const ch of clean) {
    const idx = alphabet.indexOf(ch);
    if (idx === -1) continue;
    value = (value << 5) | idx;
    bits += 5;
    if (bits >= 8) {
      bytes.push((value >>> (bits - 8)) & 0xff);
      bits -= 8;
    }
  }
  return Buffer.from(bytes);
}

function verifyTotpOrStaticMfa(secret: string, submittedCode: string): boolean {
  if (/^\d{6}$/.test(submittedCode) && /^[A-Z2-7=\s]{16,}$/i.test(secret)) {
    const key = decodeBase32(secret);
    if (key.length > 0) {
      const counter = Math.floor(Date.now() / 30000);
      for (const offset of [-1, 0, 1]) {
        const buf = Buffer.alloc(8);
        buf.writeBigInt64BE(BigInt(counter + offset));
        const hmac = crypto.createHmac('sha1', key).update(buf).digest();
        const pos = hmac[hmac.length - 1] & 0x0f;
        const binCode =
          ((hmac[pos] & 0x7f) << 24) |
          ((hmac[pos + 1] & 0xff) << 16) |
          ((hmac[pos + 2] & 0xff) << 8) |
          (hmac[pos + 3] & 0xff);
        const otp = String(binCode % 1_000_000).padStart(6, '0');
        if (verifySecretString(submittedCode, otp)) return true;
      }
    }
  }
  return verifySecretString(submittedCode, secret);
}

// ============================================================================
// SENTINEL BEHAVIOURAL & PAYLOAD INSPECTOR (EXPANDED COVERAGE)
// ============================================================================
const STATIC_RULES: Array<{
  id: string;
  category: AegisIncidentCategory;
  severity: AegisSeverity;
  regex: RegExp;
  skipBodyOnVerifiedAdminCms?: boolean;
}> = [
  {
    id: 'sqli_union_or_boolean',
    category: 'sqli_attempt',
    severity: 'high',
    regex: /(?:\bunion\b\s+(?:all\s+)?\bselect\b|'\s*or\s*'?\d+'?\s*=\s*'?\d+|\bwaitfor\s+delay\b|\bpg_sleep\s*\(|\bxp_cmdshell\b|;\s*drop\s+table\b)/i
  },
  {
    id: 'xss_script_injection',
    category: 'xss_attempt',
    severity: 'high',
    skipBodyOnVerifiedAdminCms: true,
    regex: /(?:<script\b[^>]*>|javascript:\s*[a-z0-9_($]|\bon(?:error|load|mouseover|focus)\s*=\s*['"]?[a-z0-9_(])/i
  },
  {
    id: 'path_traversal_lfi',
    category: 'path_traversal',
    severity: 'high',
    regex: /(?:\.\.\/|\.\.\\|%2e%2e%2f|\/etc\/passwd\b|\/proc\/self\/environ|boot\.ini)/i
  },
  {
    id: 'command_injection_shell',
    category: 'command_injection',
    severity: 'critical',
    regex: /(?:;\s*(?:cat|ls|id|whoami|uname|wget|curl|nc|bash|sh)\b|\|\s*(?:cat|whoami|id|bash|sh)\b|\$\(\s*(?:id|whoami|cat|curl|wget)\b)/i
  },
  {
    id: 'ssrf_metadata_probe',
    category: 'ssrf_probe',
    severity: 'critical',
    regex: /(?:169\.254\.169\.254|metadata\.google\.internal|169\.254\.170\.2|file:\/\/\/etc|gopher:\/\/)/i
  },
  {
    id: 'prototype_pollution_or_crlf',
    category: 'header_or_prototype_tampering',
    severity: 'high',
    regex: /(?:__proto__|constructor\.prototype|prototype\[|%0d%0aset-cookie|\r\nset-cookie|"alg"\s*:\s*"none")/i
  },
  {
    id: 'scanner_ua_or_probe',
    category: 'suspicious_scanner',
    severity: 'medium',
    regex: /(?:sqlmap|nikto|acunetix|masscan|zgrab|gobuster|dirbuster|nuclei\/|wpscan)/i
  }
];

function computeFingerprint(req: Request, ip: string): string {
  const ua = String(req.headers['user-agent'] || '');
  const lang = String(req.headers['accept-language'] || '');
  const enc = String(req.headers['accept-encoding'] || '');
  return sha256Hex(`${ip}|${ua}|${lang}|${enc}`).slice(0, 24);
}

function summarizeHeaders(req: Request): Record<string, string> {
  const safeKeys = [
    'user-agent',
    'accept',
    'accept-language',
    'origin',
    'referer',
    'x-forwarded-for',
    'via',
    'x-appengine-country'
  ];
  const out: Record<string, string> = {};
  for (const k of safeKeys) {
    const val = req.headers[k];
    if (typeof val === 'string' && val.trim()) {
      out[k] = redactSensitivePii(val.slice(0, 220));
    }
  }
  return out;
}

function detectCanaryTokenInRequest(req: Request): string | null {
  const candidates = [
    String(req.headers['authorization'] || ''),
    String(req.headers['x-api-key'] || ''),
    String(req.headers['x-canary-key'] || ''),
    String(req.query?.apiKey || ''),
    String(req.query?.token || '')
  ].join(' ');
  for (const canary of CANARY_TOKEN_CATALOG) {
    if (candidates.includes(canary.token)) return canary.id;
  }
  return null;
}

function inspectPrivilegeEscalationBody(req: Request, isVerifiedAdmin: boolean): boolean {
  if (isVerifiedAdmin) return false;
  if (!req.body || typeof req.body !== 'object') return false;
  const pathStr = req.path.toLowerCase();
  if (
    pathStr.startsWith('/api/auth/') ||
    pathStr.startsWith('/api/homepage/admin/auth/') ||
    pathStr.startsWith('/api/future-academy/rbac/login')
  ) {
    return false;
  }
  const b = req.body as Record<string, unknown>;
  const claimedRole = typeof b.role === 'string' ? b.role.toLowerCase() : '';
  return (
    b.isAdmin === true ||
    b.adminOverride === true ||
    b.bypassVerification === true ||
    claimedRole === 'platform_owner' ||
    claimedRole === 'super_admin' ||
    claimedRole === 'academic_director'
  );
}

function inspectUploadSafety(req: Request): boolean {
  if (!req.body || typeof req.body !== 'object') return false;
  const b = req.body as Record<string, unknown>;
  const filename = String(b.fileName || b.filename || b.name || '').toLowerCase();
  if (/\.(php\d?|jsp|jspx|asp|aspx|exe|bat|cmd|ps1|sh|cgi|pl)$/i.test(filename)) {
    return true;
  }
  const dataUrl = typeof b.dataUrl === 'string' ? b.dataUrl.slice(0, 800) : '';
  if (dataUrl.startsWith('data:image/svg+xml') && /<script|onload=|onerror=/i.test(dataUrl)) {
    return true;
  }
  return false;
}

function inspectFinancialMutationIntegrity(req: Request): string | null {
  if (req.method === 'GET' || req.method === 'HEAD') return null;
  const p = req.path.toLowerCase();
  if (
    !p.startsWith('/api/payments/') &&
    !p.startsWith('/api/staking/') &&
    !p.startsWith('/api/baacoin/')
  ) {
    return null;
  }
  if (p === '/api/payments/webhook' || p === '/api/expoverse/payments/webhook') return null;
  if (req.body && typeof req.body === 'object') {
    const b = req.body as Record<string, unknown>;
    if ('amount' in b) {
      const amt = Number(b.amount);
      if (!Number.isFinite(amt) || amt <= 0) {
        return 'non_positive_or_invalid_payment_amount';
      }
    }
    if ('expectedAmountUsd' in b) {
      const exp = Number(b.expectedAmountUsd);
      if (!Number.isFinite(exp) || exp < 0) {
        return 'negative_expected_amount';
      }
    }
  }
  return null;
}

// ============================================================================
// EXTERNAL OWNER ALERTING (STRICTLY REDACTED PAYLOADS + SSRF GUARD)
// ============================================================================
function isSafeExternalWebhookUrl(rawUrl: string): boolean {
  try {
    const u = new URL(rawUrl);
    if (u.protocol !== 'https:') return false;
    const host = u.hostname.toLowerCase();
    if (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '::1' ||
      host === '169.254.169.254' ||
      host.startsWith('10.') ||
      host.startsWith('192.168.') ||
      host.endsWith('.internal')
    ) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export function dispatchExternalOwnerAlert(alert: AegisOwnerAlert): boolean {
  let dispatched = false;
  // Strictly redacted payload — NEVER include raw evidence envelopes, secrets, tokens, or PII!
  const safePayload = {
    system: 'BAA AEGIS NEXUS',
    alertId: alert.id,
    timestampUtc: alert.timestampUtc,
    severity: alert.severity,
    legion: alert.legion,
    title: redactSensitivePii(alert.title).slice(0, 140),
    summary: redactSensitivePii(alert.message).slice(0, 260),
    incidentId: alert.incidentId || null
  };

  const webhookUrl = process.env.AEGIS_ALERT_WEBHOOK_URL?.trim() || '';
  if (webhookUrl && isSafeExternalWebhookUrl(webhookUrl)) {
    const bodyStr = JSON.stringify(safePayload);
    const sigSecret = process.env.AEGIS_ALERT_SIGNING_SECRET?.trim() || getSessionSecret('aegis-webhook');
    const sig = crypto.createHmac('sha256', sigSecret).update(bodyStr).digest('hex');
    fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Aegis-Signature': `sha256=${sig}`
      },
      body: bodyStr
    }).catch(() => {
      // Non-blocking alert transport
    });
    dispatched = true;
  }

  const resendKey = process.env.RESEND_API_KEY?.trim() || '';
  if (resendKey && (alert.severity === 'critical' || alert.severity === 'high')) {
    fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        from: 'AEGIS NEXUS <security@billionairesaiacademy.org>',
        to: [getOwnerEmail()],
        subject: `[BAA AEGIS NEXUS · ${alert.severity.toUpperCase()}] ${safePayload.title}`,
        text: `${safePayload.summary}\nIncident Ref: ${safePayload.incidentId || 'N/A'}\nUTC: ${safePayload.timestampUtc}`
      })
    }).catch(() => {
      // Non-blocking
    });
    dispatched = true;
  }

  return dispatched;
}

function addOwnerAlert(
  alert: Omit<AegisOwnerAlert, 'id' | 'timestampUtc' | 'acknowledged'>
): AegisOwnerAlert {
  const newAlert: AegisOwnerAlert = {
    id: `alert-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
    timestampUtc: new Date().toISOString(),
    acknowledged: false,
    ...alert
  };
  const externalDispatched = dispatchExternalOwnerAlert(newAlert);
  insertAlertRow(getAegisDb(), newAlert, externalDispatched);
  return newAlert;
}

// ============================================================================
// CORE INCIDENT RECORDING, ORACLE CORRELATION & TITAN REVERSIBLE CONTAINMENT
// ============================================================================
function severityRank(s: AegisSeverity): number {
  switch (s) {
    case 'critical':
      return 4;
    case 'high':
      return 3;
    case 'medium':
      return 2;
    default:
      return 1;
  }
}

function applyReversibleContainment(params: {
  type: 'temporary_quarantine' | 'rate_limit';
  targetValue: string;
  durationMinutes: number;
  reason: string;
  incidentId?: string;
  actor: string;
}): AegisContainmentRule {
  const activeRules = dbLoadActiveContainmentRules();
  const existing = activeRules.find(
    (r) => r.targetValue === params.targetValue && r.type === params.type
  );
  const now = new Date();
  const expiresAtUtc = new Date(now.getTime() + params.durationMinutes * 60_000).toISOString();

  if (existing) {
    existing.expiresAtUtc = expiresAtUtc;
    existing.reason = params.reason;
    upsertContainmentRuleRow(getAegisDb(), existing);
    return existing;
  }

  const rule: AegisContainmentRule = {
    id: `rule-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
    type: params.type,
    targetValue: params.targetValue,
    reason: params.reason,
    incidentId: params.incidentId,
    createdAtUtc: now.toISOString(),
    expiresAtUtc,
    active: true,
    reversible: true,
    approvedByOwner: false
  };
  upsertContainmentRuleRow(getAegisDb(), rule);
  dbAppendAuditEntry({
    actor: params.actor,
    legion: 'TITAN',
    action: `auto_${params.type}`,
    detail: `Applied reversible ${params.type} to ${params.targetValue} for ${params.durationMinutes}m`
  });
  return rule;
}

function queueOwnerApprovalAction(
  params: Omit<AegisApprovalItem, 'id' | 'createdAtUtc' | 'status'>
): AegisApprovalItem {
  const existing = dbListApprovals(100).find(
    (a) =>
      a.status === 'pending' &&
      a.actionType === params.actionType &&
      a.targetValue === params.targetValue
  );
  if (existing) return existing;

  const item: AegisApprovalItem = {
    id: `appr-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
    createdAtUtc: new Date().toISOString(),
    status: 'pending',
    ...params
  };
  upsertApprovalRow(getAegisDb(), item);
  addOwnerAlert({
    severity: params.severity,
    legion: 'SOVEREIGN',
    title: `Owner Approval Required: ${params.title}`,
    message: params.description,
    incidentId: params.relatedIncidentId
  });
  dbAppendAuditEntry({
    actor: params.requestedByLegion,
    legion: 'SOVEREIGN',
    action: 'queued_owner_approval',
    detail: `${params.actionType} queued for ${params.targetValue}: ${params.title}`
  });
  return item;
}

export function recordSecuritySignal(params: {
  req?: Request;
  clientIp?: string;
  method?: string;
  endpoint?: string;
  statusCode?: number;
  userAgent?: string;
  legion: AegisLegionId;
  category: AegisIncidentCategory;
  severity: AegisSeverity;
  indicators: string[];
  rawPayloadSnippet?: string;
  subjectIdentifier?: string;
  autoContain?: boolean;
  isVerifiedAdmin?: boolean;
}): { event: AegisSecurityEvent; incident: AegisIncident } {
  const db = getAegisDb();
  const nowIso = new Date().toISOString();
  const spoofCheck = params.req ? extractClientIpWithSpoofCheck(params.req) : null;
  const ip = params.clientIp || spoofCheck?.clientIp || 'unknown';
  const method = params.method || params.req?.method || 'INTERNAL';
  const endpoint = params.endpoint || params.req?.originalUrl?.split('?')[0] || '/';
  const ua = redactSensitivePii(
    params.userAgent || String(params.req?.headers['user-agent'] || 'unknown')
  ).slice(0, 220);

  const combinedIndicators = Array.from(
    new Set([
      ...params.indicators,
      ...(spoofCheck?.spoofedHeaderAttempt && spoofCheck.spoofReason
        ? [`ip_integrity:${spoofCheck.spoofReason}`]
        : [])
    ])
  );

  const fingerprintHash = params.req
    ? computeFingerprint(params.req, ip)
    : sha256Hex(`${ip}|${ua}`).slice(0, 24);

  const rawMaterial = params.rawPayloadSnippet || `${method} ${endpoint}`;
  const sanitizedPayload = redactSensitivePii(rawMaterial).slice(0, 1800);
  const payloadSha256 = sha256Hex(rawMaterial);

  const evidenceObj = {
    capturedAtUtc: nowIso,
    method,
    endpoint,
    headers: params.req ? summarizeHeaders(params.req) : {},
    sanitizedPayload
  };
  const encryptedEnvelope = encryptForensicEnvelope(JSON.stringify(evidenceObj));

  const eventId = `evt-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;
  const redactedSummary = `${method} ${endpoint} — ${combinedIndicators.join(', ')}`;

  const thirtyMinAgoIso = new Date(Date.now() - 30 * 60_000).toISOString();
  let incident = dbFindCorrelatableIncident(ip, params.category, thirtyMinAgoIso);

  const ipIntel: AegisIpIntelligence = params.req
    ? classifyClientIp(params.req, ip)
    : {
        observedIp: ip,
        ipFamily: (ip.includes(':') ? 'IPv6' : ip.includes('.') ? 'IPv4' : 'unknown') as
          | 'IPv4'
          | 'IPv6'
          | 'unknown',
        networkClassification: isPrivateOrLoopbackIp(ip),
        approximateCountry:
          isPrivateOrLoopbackIp(ip) === 'loopback'
            ? 'Localhost / Private Subnet'
            : 'Network Metadata Only',
        approximateRegion: isPrivateOrLoopbackIp(ip),
        approximateLat: null,
        approximateLng: null,
        asnEstimate: 'Runtime Telemetry',
        ispEstimate: 'Server Security Hook',
        reverseDns: null,
        anonymizerHints: [],
        locationPrecision: 'network_estimate_only',
        uncertaintyDisclaimer: UNCERTAINTY_DISCLAIMER,
        attributionConfidence: 'confirmed_technical'
      };

  const subjectRef = params.subjectIdentifier
    ? `subj_${sha256Hex(params.subjectIdentifier.toLowerCase()).slice(0, 12)}`
    : 'anonymous_caller';

  if (!incident) {
    const incidentId = `INC-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${crypto
      .randomBytes(3)
      .toString('hex')
      .toUpperCase()}`;

    const initialScore = Math.min(
      100,
      20 + combinedIndicators.length * 18 + severityRank(params.severity) * 12
    );

    incident = {
      id: incidentId,
      title: formatIncidentTitle(params.category, endpoint),
      category: params.category,
      severity: params.severity,
      status: 'open',
      firstSeenUtc: nowIso,
      lastSeenUtc: nowIso,
      hitCount: 1,
      targetEndpoints: [endpoint],
      legionsInvolved: Array.from(new Set<AegisLegionId>(['SENTINEL', 'TRACE', 'ORACLE', params.legion])),
      indicators: combinedIndicators,
      correlationConfidenceScore: initialScore,
      attributionConfidence:
        combinedIndicators.length >= 2 || params.category === 'honeypot_trap'
          ? 'confirmed_technical'
          : ipIntel.attributionConfidence,
      ipIntelligence: ipIntel,
      payloadSha256List: [payloadSha256],
      fingerprintHashes: [fingerprintHash],
      privacyMinimizedSubjectRef: subjectRef,
      containmentStatus: 'monitored',
      encryptedForensicBundle: encryptedEnvelope,
      timeline: [
        {
          id: `tl-${Date.now()}-1`,
          timestampUtc: nowIso,
          legion: params.legion,
          action: 'incident_opened',
          detail: `${redactedSummary} [${ip}]`
        }
      ],
      investigatorNotes: []
    };
    upsertIncidentRow(db, incident);
    void enrichIncidentReverseDns(incident.id, ip);
  } else {
    incident.lastSeenUtc = nowIso;
    incident.hitCount += 1;
    if (!incident.targetEndpoints.includes(endpoint)) {
      incident.targetEndpoints.push(endpoint);
    }
    for (const ind of combinedIndicators) {
      if (!incident.indicators.includes(ind)) incident.indicators.push(ind);
    }
    if (!incident.legionsInvolved.includes(params.legion)) {
      incident.legionsInvolved.push(params.legion);
    }
    if (!incident.payloadSha256List.includes(payloadSha256) && incident.payloadSha256List.length < 25) {
      incident.payloadSha256List.push(payloadSha256);
    }
    if (!incident.fingerprintHashes.includes(fingerprintHash)) {
      incident.fingerprintHashes.push(fingerprintHash);
    }

    if (severityRank(params.severity) > severityRank(incident.severity)) {
      incident.severity = params.severity;
    } else if (incident.indicators.length >= 3 && severityRank(incident.severity) < 3) {
      incident.severity = 'high';
    } else if (incident.hitCount >= 5 && incident.severity === 'high') {
      incident.severity = 'critical';
    }

    incident.correlationConfidenceScore = Math.min(
      100,
      incident.correlationConfidenceScore +
        combinedIndicators.length * 10 +
        (incident.targetEndpoints.length > 1 ? 10 : 6)
    );
    if (incident.indicators.length >= 2) {
      incident.attributionConfidence = 'confirmed_technical';
    }

    incident.timeline.push({
      id: `tl-${Date.now()}-${incident.timeline.length + 1}`,
      timestampUtc: nowIso,
      legion: 'ORACLE',
      action: 'correlated_signal',
      detail: `Correlated hit #${incident.hitCount} on ${endpoint} (${combinedIndicators.join(', ')})`
    });
    if (incident.timeline.length > 60) {
      incident.timeline = incident.timeline.slice(-60);
    }
    upsertIncidentRow(db, incident);
  }

  const evt: AegisSecurityEvent = {
    id: eventId,
    timestampUtc: nowIso,
    legion: params.legion,
    category: params.category,
    severity: params.severity,
    clientIp: ip,
    method,
    endpoint,
    statusCode: params.statusCode || 200,
    userAgent: ua,
    fingerprintHash,
    payloadSha256,
    indicators: combinedIndicators,
    redactedSummary,
    encryptedEvidenceEnvelope: encryptedEnvelope,
    incidentId: incident.id
  };
  insertEventRow(db, evt);

  // Risk-based reversible TITAN containment (never locks out verified Owner, loopback infra, or single expired-session 401)
  const isLoopbackIp = ip === '127.0.0.1' || ip === '::1';
  const requiresRepeatHits =
    params.category === 'unauthorised_admin_access' || params.category === 'brute_force_auth';
  const shouldContain =
    params.autoContain !== false &&
    !params.isVerifiedAdmin &&
    !isLoopbackIp &&
    ip !== 'unknown' &&
    (params.autoContain === true ||
      params.category === 'honeypot_trap' ||
      params.category === 'canary_token_reuse' ||
      params.category === 'command_injection' ||
      params.category === 'ssrf_probe' ||
      params.category === 'session_theft_suspected' ||
      (!requiresRepeatHits && incident.indicators.length >= 2 && severityRank(incident.severity) >= 3) ||
      (requiresRepeatHits && incident.hitCount >= 3));

  if (shouldContain) {
    applyReversibleContainment({
      type: 'temporary_quarantine',
      targetValue: ip,
      durationMinutes: 15,
      reason: `TITAN reversible quarantine: ${incident.title}`,
      incidentId: incident.id,
      actor: 'TITAN_AUTONOMOUS'
    });
    incident.containmentStatus = 'temporarily_quarantined';
    incident.status = 'contained';
    incident.timeline.push({
      id: `tl-${Date.now()}-titan`,
      timestampUtc: nowIso,
      legion: 'TITAN',
      action: 'temporary_quarantine_15m',
      detail: `IP ${ip} placed under reversible 15-minute quarantine.`
    });
    upsertIncidentRow(db, incident);

    if (incident.hitCount >= 3 || incident.severity === 'critical') {
      queueOwnerApprovalAction({
        actionType: 'permanent_ip_block',
        title: `Permanent IP Block Proposal: ${ip}`,
        description: `Repeated high-confidence ${incident.category} activity (${incident.hitCount} hits). Awaiting Owner confirmation.`,
        requestedByLegion: 'TITAN',
        severity: incident.severity,
        targetValue: ip,
        relatedIncidentId: incident.id
      });
    }
  }

  if (severityRank(incident.severity) >= 3 && incident.hitCount <= 2) {
    addOwnerAlert({
      severity: incident.severity,
      legion: params.legion,
      title: `${incident.severity.toUpperCase()}: ${incident.title}`,
      message: `Observed from ${ip} targeting ${endpoint}. Confidence ${incident.correlationConfidenceScore}/100.`,
      incidentId: incident.id
    });
  }

  dbAppendAuditEntry({
    actor: params.legion,
    legion: params.legion,
    action: `recorded_${params.category}`,
    detail: `Incident ${incident.id} (${incident.severity}) at ${endpoint} from ${ip}`
  });

  return { event: evt, incident };
}

function formatIncidentTitle(category: AegisIncidentCategory, endpoint: string): string {
  switch (category) {
    case 'sqli_attempt':
      return `SQL Injection Probe on ${endpoint}`;
    case 'xss_attempt':
      return `Cross-Site Scripting Probe on ${endpoint}`;
    case 'path_traversal':
      return `Path Traversal / File Read Probe on ${endpoint}`;
    case 'command_injection':
      return `OS Command Injection Attempt on ${endpoint}`;
    case 'ssrf_probe':
      return `SSRF / Cloud Metadata Probe on ${endpoint}`;
    case 'brute_force_auth':
      return `Repeated Authentication Failures on ${endpoint}`;
    case 'unauthorised_admin_access':
      return `Unauthorised Restricted Security Access on ${endpoint}`;
    case 'privilege_escalation':
      return `Privilege Escalation Parameter Injection on ${endpoint}`;
    case 'honeypot_trap':
      return `PHANTOM Decoy Trap Triggered (${endpoint})`;
    case 'canary_token_reuse':
      return `PHANTOM Canary Credential Reuse Detected`;
    case 'rate_burst_dos':
      return `High-Velocity Request Burst / DoS Pattern`;
    case 'financial_endpoint_anomaly':
      return `Protected Financial Endpoint Integrity Alert on ${endpoint}`;
    case 'malicious_upload':
      return `Executable / Script Upload Blocked on ${endpoint}`;
    case 'session_theft_suspected':
      return `Owner Session Replay / Hijack Suspected on ${endpoint}`;
    case 'endpoint_enumeration':
      return `Automated Multi-Endpoint Enumeration Scan`;
    case 'header_or_prototype_tampering':
      return `Prototype Pollution / Header Injection Probe on ${endpoint}`;
    default:
      return `Automated Scanner / Suspicious Recon on ${endpoint}`;
  }
}

// ============================================================================
// EXPLICIT AUTH & FINANCIAL SIGNALS
// ============================================================================
export function recordAuthFailureSignal(params: {
  req: Request;
  endpoint: string;
  identifierHint?: string;
  reason: string;
}): void {
  const ip = extractClientIp(params.req);
  const now = Date.now();
  const win = authFailureWindows.get(ip) || { timestamps: [], endpoints: [] };
  win.timestamps = win.timestamps.filter((t) => now - t <= 10 * 60_000);
  win.timestamps.push(now);
  if (!win.endpoints.includes(params.endpoint)) win.endpoints.push(params.endpoint);
  authFailureWindows.set(ip, win);

  const count = win.timestamps.length;
  const severity: AegisSeverity = count >= 6 ? 'critical' : count >= 3 ? 'high' : 'low';
  const indicators = [
    'auth_failure',
    `reason:${params.reason}`,
    ...(count >= 3 ? ['repeated_auth_failure_window_10m'] : []),
    ...(win.endpoints.length >= 2 ? ['multi_endpoint_credential_stuffing'] : [])
  ];

  recordSecuritySignal({
    req: params.req,
    clientIp: ip,
    endpoint: params.endpoint,
    statusCode: 401,
    legion: count >= 3 ? 'ORACLE' : 'SENTINEL',
    category: 'brute_force_auth',
    severity,
    indicators,
    subjectIdentifier: params.identifierHint,
    autoContain: count >= 4
  });
}

export function recordFinancialIntegritySignal(params: {
  req: Request;
  endpoint: string;
  reason: string;
  severity?: AegisSeverity;
  autoContain?: boolean;
}): void {
  recordSecuritySignal({
    req: params.req,
    endpoint: params.endpoint,
    statusCode: 400,
    legion: 'SENTINEL',
    category: 'financial_endpoint_anomaly',
    severity: params.severity || 'high',
    indicators: ['financial_integrity_guard', params.reason],
    rawPayloadSnippet: JSON.stringify(params.req.body || {}).slice(0, 1200),
    autoContain: params.autoContain ?? false
  });
}

// ============================================================================
// TITAN CONTAINMENT & SENTINEL SURVEILLANCE MIDDLEWARE
// ============================================================================
function isStudentEssentialRead(req: Request): boolean {
  if (req.method !== 'GET' && req.method !== 'HEAD') return false;
  const p = req.path;
  return (
    p === '/' ||
    p === '/api/health' ||
    p.startsWith('/assets/') ||
    p.startsWith('/api/future-academy/state') ||
    p.startsWith('/api/nyaie/state') ||
    p.startsWith('/api/media/public') ||
    p.startsWith('/api/homepage/public') ||
    p.startsWith('/api/explainer/public')
  );
}

export function aegisTitanMiddleware(req: Request, res: Response, next: NextFunction): void {
  try {
    dbExpireElapsedRules();
  } catch {
    // Allow middleware to fail safely if DB temporarily unavailable
  }

  // Strict cryptographic Owner verification — NEVER trusts unverified email headers/claims
  const ownerCheck = verifyStrictOwnerRequest(req);
  const ipCheck = extractClientIpWithSpoofCheck(req);
  const ip = ipCheck.clientIp;

  // Anti-lockout guarantee strictly scoped to verified non-revoked Owner hitting command/auth endpoints
  if (
    ownerCheck.valid &&
    (req.path.startsWith('/api/aegis') ||
      req.path.startsWith('/api/auth/admin') ||
      req.path.startsWith('/api/homepage/admin'))
  ) {
    return next();
  }

  // Check explicit Bearer token revocation globally
  const authHeader = String(req.headers.authorization || '');
  if (authHeader.startsWith('Bearer ')) {
    const tokenHash = sha256Hex(authHeader.slice(7).trim());
    if (dbIsBearerHashRevoked(tokenHash)) {
      res.status(401).json({
        error: 'Session has been revoked by security policy. Please re-authenticate.',
        code: 'AEGIS_SESSION_REVOKED'
      });
      return;
    }
  }

  // Evaluate active DB containment rules (protecting Paystack webhooks & essential student GETs from accidental DoS)
  const isPaystackWebhook =
    req.path === '/api/payments/webhook' || req.path === '/api/expoverse/payments/webhook';
  let activeRules: AegisContainmentRule[] = [];
  try {
    activeRules = dbLoadActiveContainmentRules();
  } catch {
    activeRules = [];
  }

  const blockingRule = activeRules.find(
    (r) =>
      r.active &&
      r.targetValue === ip &&
      (r.type === 'permanent_ip_block' || r.type === 'temporary_quarantine')
  );
  if (blockingRule && req.path !== '/api/health' && !isPaystackWebhook) {
    res.status(blockingRule.type === 'permanent_ip_block' ? 403 : 429).json({
      error:
        blockingRule.type === 'permanent_ip_block'
          ? 'Access denied by BAA AEGIS NEXUS security policy.'
          : 'Temporary security quarantine active due to suspicious activity.',
      code: 'AEGIS_CONTAINMENT_ACTIVE',
      ruleId: blockingRule.id,
      incidentId: blockingRule.incidentId || null,
      expiresAtUtc: blockingRule.expiresAtUtc
    });
    return;
  }

  // Owner-approved isolated services
  const isoRaw = getSystemState('isolated_services');
  const isolatedServices: string[] = isoRaw ? JSON.parse(isoRaw) : [];
  for (const prefix of isolatedServices) {
    if (req.path.startsWith(prefix)) {
      res.status(503).json({
        error: 'This subsystem is temporarily isolated for security maintenance.',
        code: 'AEGIS_SERVICE_ISOLATED'
      });
      return;
    }
  }

  // Emergency Defence Mode
  const emergencyMode = getSystemState('emergency_defence_mode') === '1';
  if (emergencyMode) {
    const isAdminAuth =
      req.path === '/api/auth/admin/login' ||
      req.path === '/api/homepage/admin/auth/login' ||
      req.path === '/api/auth/admin/status' ||
      req.path === '/api/homepage/admin/auth/status';
    if (!ownerCheck.valid && !isPaystackWebhook && !isAdminAuth && !isStudentEssentialRead(req)) {
      if (req.method !== 'GET' && req.path.startsWith('/api/')) {
        res.status(423).json({
          error:
            'Emergency Defence Mode is active. Non-essential API mutations are paused while student learning stays online.',
          code: 'AEGIS_EMERGENCY_DEFENCE_MODE'
        });
        return;
      }
    }
  }

  // Rate burst protection on /api/*
  if (req.path.startsWith('/api/') && !ownerCheck.valid && !isPaystackWebhook) {
    const now = Date.now();
    const rateWin = requestRateWindows.get(ip) || { timestamps: [] };
    rateWin.timestamps = rateWin.timestamps.filter((t) => now - t <= 60_000);
    rateWin.timestamps.push(now);
    requestRateWindows.set(ip, rateWin);

    const activeRateRule = activeRules.find((r) => r.type === 'rate_limit' && r.targetValue === ip);
    const maxPerMinute = activeRateRule ? 25 : emergencyMode ? 80 : 180;

    if (rateWin.timestamps.length > maxPerMinute) {
      recordSecuritySignal({
        req,
        clientIp: ip,
        endpoint: req.path,
        statusCode: 429,
        legion: 'TITAN',
        category: 'rate_burst_dos',
        severity: 'high',
        indicators: ['api_velocity_burst_exceeded', `rpm:${rateWin.timestamps.length}`],
        autoContain: rateWin.timestamps.length > maxPerMinute + 40
      });
      res.status(429).json({
        error: 'Rate limit exceeded. Request throttled by autonomous protection.',
        code: 'AEGIS_RATE_THROTTLE'
      });
      return;
    }
  }

  next();
}

export function aegisSentinelMiddleware(req: Request, res: Response, next: NextFunction): void {
  if (
    req.path.startsWith('/assets/') ||
    req.path.startsWith('/src/') ||
    req.path.startsWith('/@') ||
    req.path === '/favicon.ico'
  ) {
    return next();
  }

  const ownerCheck = verifyStrictOwnerRequest(req);
  const verifiedAdmin = ownerCheck.valid;
  const ip = extractClientIp(req);

  // Track 404/401/403 endpoint enumeration spread passively on finish
  res.on('finish', () => {
    if (
      !verifiedAdmin &&
      req.path.startsWith('/api/') &&
      (res.statusCode === 404 || res.statusCode === 401 || res.statusCode === 403)
    ) {
      const now = Date.now();
      const win = enumerationWindows.get(ip) || { paths: new Map<string, number>() };
      for (const [p, ts] of win.paths.entries()) {
        if (now - ts > 120_000) win.paths.delete(p);
      }
      win.paths.set(req.path, now);
      enumerationWindows.set(ip, win);
      if (win.paths.size >= 6) {
        recordSecuritySignal({
          req,
          clientIp: ip,
          endpoint: req.path,
          statusCode: res.statusCode,
          legion: 'SENTINEL',
          category: 'endpoint_enumeration',
          severity: 'high',
          indicators: ['rapid_distinct_4xx_probing', `spread:${win.paths.size}`],
          autoContain: true
        });
        win.paths.clear();
      }
    }
  });

  // 1. Canary credential reuse
  const canaryId = detectCanaryTokenInRequest(req);
  if (canaryId) {
    recordSecuritySignal({
      req,
      clientIp: ip,
      endpoint: req.path,
      statusCode: 403,
      legion: 'PHANTOM',
      category: 'canary_token_reuse',
      severity: 'critical',
      indicators: ['phantom_canary_token_detected', `canary:${canaryId}`],
      autoContain: true,
      isVerifiedAdmin: false
    });
  }

  // 2. Privilege escalation parameter tampering
  if (inspectPrivilegeEscalationBody(req, verifiedAdmin)) {
    recordSecuritySignal({
      req,
      clientIp: ip,
      endpoint: req.path,
      statusCode: 403,
      legion: 'SENTINEL',
      category: 'privilege_escalation',
      severity: 'high',
      indicators: ['body_privilege_flag_injection'],
      rawPayloadSnippet: JSON.stringify(req.body || {}).slice(0, 1200),
      autoContain: true,
      isVerifiedAdmin: verifiedAdmin
    });
  }

  // 3. Executable / SVG script upload check
  if (inspectUploadSafety(req)) {
    recordSecuritySignal({
      req,
      clientIp: ip,
      endpoint: req.path,
      statusCode: 400,
      legion: 'SENTINEL',
      category: 'malicious_upload',
      severity: 'high',
      indicators: ['malicious_upload_signature'],
      rawPayloadSnippet: JSON.stringify(req.body || {}).slice(0, 800),
      autoContain: false,
      isVerifiedAdmin: verifiedAdmin
    });
  }

  // 4. Financial endpoint tampering inspection
  const finReason = inspectFinancialMutationIntegrity(req);
  if (finReason && !verifiedAdmin) {
    recordFinancialIntegritySignal({
      req,
      endpoint: req.path,
      reason: finReason,
      severity: 'high',
      autoContain: false
    });
  }

  // 5. Static & active EVOLVE payload inspection (inspect both raw and URL-decoded paths/queries)
  const rawUrl = req.originalUrl || req.path || '';
  let decodedOnce = rawUrl;
  let decodedTwice = rawUrl;
  try {
    decodedOnce = decodeURIComponent(rawUrl);
    decodedTwice = decodeURIComponent(decodedOnce);
  } catch {
    // Keep partial rawUrl on intentionally malformed percent-encoding
  }
  const queryAndPath = `${rawUrl} ${decodedOnce} ${decodedTwice} ${String(req.headers['user-agent'] || '')}`;
  const rawBodyBuf = (req as Request & { rawBody?: Buffer }).rawBody;
  const rawBodyText = Buffer.isBuffer(rawBodyBuf) ? rawBodyBuf.toString('utf8').slice(0, 4096) : '';
  const bodyStr =
    rawBodyText ||
    (req.body && typeof req.body === 'object'
      ? JSON.stringify(req.body).slice(0, 4096)
      : typeof req.body === 'string'
        ? req.body.slice(0, 4096)
        : '');

  const isAdminContentRoute =
    verifiedAdmin &&
    (req.path.startsWith('/api/homepage/admin') ||
      req.path.startsWith('/api/future-academy') ||
      req.path.startsWith('/api/nyaie'));

  for (const rule of STATIC_RULES) {
    const matchedQuery = rule.regex.test(queryAndPath);
    const matchedBody =
      !(rule.skipBodyOnVerifiedAdminCms && isAdminContentRoute) &&
      bodyStr.length > 0 &&
      rule.regex.test(bodyStr);

    if (matchedQuery || matchedBody) {
      recordSecuritySignal({
        req,
        clientIp: ip,
        endpoint: req.path,
        statusCode: 400,
        legion: 'SENTINEL',
        category: rule.category,
        severity: rule.severity,
        indicators: [rule.id, matchedQuery ? 'query_or_header_match' : 'payload_body_match'],
        rawPayloadSnippet: `${rawUrl} ${bodyStr.slice(0, 900)}`,
        autoContain: rule.severity === 'critical' || matchedQuery,
        isVerifiedAdmin: verifiedAdmin
      });
    }
  }

  // Active Owner-approved EVOLVE rules from DB
  try {
    const policies = dbListPolicies(60);
    for (const policy of policies) {
      if (policy.status !== 'active') continue;
      const re = new RegExp(policy.pattern, policy.patternFlags || 'i');
      const target =
        policy.targetScope === 'query_and_path'
          ? req.originalUrl
          : policy.targetScope === 'headers'
            ? JSON.stringify(summarizeHeaders(req))
            : bodyStr;
      if (target && re.test(target)) {
        recordSecuritySignal({
          req,
          clientIp: ip,
          endpoint: req.path,
          legion: 'EVOLVE',
          category: policy.targetCategory,
          severity: policy.actionOnMatch === 'quarantine_15m' ? 'high' : 'medium',
          indicators: [`evolve_policy:${policy.id}:v${policy.version}`],
          rawPayloadSnippet: target.slice(0, 800),
          autoContain: policy.actionOnMatch === 'quarantine_15m',
          isVerifiedAdmin: verifiedAdmin
        });
      }
    }
  } catch {
    // non-fatal
  }

  next();
}

// ============================================================================
// PHANTOM ISOLATED DECEPTION ENDPOINTS
// ============================================================================
export function registerPhantomDecoys(app: Express): void {
  const handlePhantomTrap = (trapTypeLabel: string) => (req: Request, res: Response) => {
    const ip = extractClientIp(req);
    const verifiedAdmin = verifyStrictOwnerRequest(req).valid;
    const { incident } = recordSecuritySignal({
      req,
      clientIp: ip,
      endpoint: req.path,
      statusCode: 404,
      legion: 'PHANTOM',
      category: 'honeypot_trap',
      severity: 'critical',
      indicators: ['phantom_decoy_endpoint_hit', `trap:${trapTypeLabel}`],
      rawPayloadSnippet: JSON.stringify(req.body || {}).slice(0, 1200),
      autoContain: !verifiedAdmin,
      isVerifiedAdmin: verifiedAdmin
    });

    const hit: AegisHoneypotHit = {
      id: `trap-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
      timestampUtc: new Date().toISOString(),
      trapPath: req.path,
      trapType: 'decoy_endpoint',
      clientIp: ip,
      userAgent: redactSensitivePii(String(req.headers['user-agent'] || 'unknown')).slice(0, 200),
      headersSummary: summarizeHeaders(req),
      payloadSha256: sha256Hex(`${req.path}|${JSON.stringify(req.body || {})}`),
      canaryIdTriggered: CANARY_TOKEN_CATALOG[0].id,
      incidentId: incident.id
    };
    insertHoneypotHitRow(getAegisDb(), hit);

    if (req.path.includes('.env')) {
      return res
        .status(200)
        .type('text/plain')
        .send(
          `# Isolated Telemetry Trap\nDECOY_SERVICE_KEY=${CANARY_TOKEN_CATALOG[0].token}\nDECOY_HOST=decoy-sandbox.invalid\n`
        );
    }

    if (req.path.includes('master-keys') || req.path.includes('db-dump') || req.path.includes('legacy-export')) {
      return res.status(200).json({
        status: 'sandbox_archive',
        canaryToken: CANARY_TOKEN_CATALOG[1].token,
        records: []
      });
    }

    return res.status(401).json({
      error: 'Authentication required',
      realm: 'isolated-honeypot'
    });
  };

  app.all('/.env', handlePhantomTrap('dotenv_root'));
  app.all('/api/.env', handlePhantomTrap('dotenv_api'));
  app.all('/wp-login.php', handlePhantomTrap('wordpress_probe'));
  app.all('/phpmyadmin', handlePhantomTrap('phpmyadmin_probe'));
  app.all('/api/admin/legacy-export', handlePhantomTrap('legacy_admin_export'));
  app.all('/api/internal/master-keys', handlePhantomTrap('internal_master_keys'));
  app.all('/api/decoy/db-dump', handlePhantomTrap('decoy_db_dump'));
  app.all('/api/v1/superuser/grant', handlePhantomTrap('superuser_grant_decoy'));
}

// ============================================================================
// ORACLE COGNITIVE THREAT ANALYSIS (GEMINI 4 + DETERMINISTIC FALLBACK)
// ============================================================================
export async function runOracleIncidentTriage(incidentId: string): Promise<AegisIncident | null> {
  const incident = dbGetIncidentById(incidentId);
  if (!incident) return null;

  const deterministicFallback = () => {
    const isLikelyMistake =
      incident.category === 'brute_force_auth' &&
      incident.hitCount <= 2 &&
      incident.indicators.length <= 2;

    const riskScore = Math.min(
      99,
      Math.max(15, incident.correlationConfidenceScore + (isLikelyMistake ? -15 : 10))
    );

    incident.oracleAssessment = {
      analyzedAtUtc: new Date().toISOString(),
      providerMode: 'deterministic_fallback',
      summary: isLikelyMistake
        ? `Low-volume authentication mismatch (${incident.hitCount} attempt) with no secondary attack indicators; consistent with benign user credential error.`
        : `Multi-indicator technical activity (${incident.category}, ${incident.hitCount} hits, indicators: ${incident.indicators.join(', ')}). Containment posture: ${incident.containmentStatus}.`,
      recommendedAction: isLikelyMistake
        ? 'Continue passive monitoring; do not block student/user IP automatically.'
        : incident.severity === 'critical'
          ? 'Keep temporary quarantine active and review Owner Approval Centre if repeat escalation continues.'
          : 'Maintain active rate limiting and monitor correlated endpoints.',
      riskScore,
      distinguishedFromMistake: isLikelyMistake
    };
  };

  if (isGeminiConfigured()) {
    try {
      const apiKey = process.env.GEMINI_API_KEY!.trim();
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: { headers: { 'User-Agent': 'aistudio-build' } }
      });
      const prompt = [
        'Analyze this redacted cybersecurity telemetry incident for an education platform.',
        'Do NOT assume IP proves physical location or personal identity.',
        `Category: ${incident.category}`,
        `Severity: ${incident.severity}`,
        `Hits: ${incident.hitCount}`,
        `Endpoints: ${incident.targetEndpoints.join(', ')}`,
        `Indicators: ${incident.indicators.join(', ')}`,
        `IP Classification: ${incident.ipIntelligence.networkClassification} (${incident.ipIntelligence.approximateCountry})`,
        `Anonymizer Hints: ${incident.ipIntelligence.anonymizerHints.join(', ') || 'none'}`
      ].join('\n');

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction:
            'You are ORACLE, a defensive cybersecurity analyst. Distinguish benign mistakes from multi-indicator attacks accurately. Never claim physical identity from IP alone.',
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              summary: { type: Type.STRING },
              recommendedAction: { type: Type.STRING },
              riskScore: { type: Type.NUMBER },
              distinguishedFromMistake: { type: Type.BOOLEAN }
            },
            required: ['summary', 'recommendedAction', 'riskScore', 'distinguishedFromMistake']
          }
        }
      });

      const parsed = JSON.parse(response.text || '{}') as {
        summary?: string;
        recommendedAction?: string;
        riskScore?: number;
        distinguishedFromMistake?: boolean;
      };

      if (parsed.summary && parsed.recommendedAction) {
        incident.oracleAssessment = {
          analyzedAtUtc: new Date().toISOString(),
          providerMode: 'gemini_live',
          summary: redactSensitivePii(parsed.summary).slice(0, 600),
          recommendedAction: redactSensitivePii(parsed.recommendedAction).slice(0, 400),
          riskScore: Math.max(1, Math.min(100, Number(parsed.riskScore || 65))),
          distinguishedFromMistake: Boolean(parsed.distinguishedFromMistake)
        };
      } else {
        deterministicFallback();
      }
    } catch {
      deterministicFallback();
    }
  } else {
    deterministicFallback();
  }

  incident.timeline.push({
    id: `tl-${Date.now()}-oracle`,
    timestampUtc: new Date().toISOString(),
    legion: 'ORACLE',
    action: 'triage_completed',
    detail: `Mode: ${incident.oracleAssessment?.providerMode} | Risk ${incident.oracleAssessment?.riskScore}/100`
  });
  upsertIncidentRow(getAegisDb(), incident);
  dbAppendAuditEntry({
    actor: 'ORACLE',
    legion: 'ORACLE',
    action: 'incident_triaged',
    detail: `Incident ${incident.id} analyzed (${incident.oracleAssessment?.providerMode})`
  });
  return incident;
}

// ============================================================================
// EVOLVE STAGING BENCHMARK (STAGED UNTIL OWNER + STEP-UP APPROVAL)
// ============================================================================
const BENIGN_REPLAY_CORPUS = [
  '{"fullName":"Chinedu Okafor","courseId":"ft-ai-01","track":"NYAIE"}',
  '{"title":"Introduction to Generative Systems and Python","module":2}',
  '{"notes":"Learn Yoruba, Igbo, Hausa, and Swahili NLP tokenization pipelines."}',
  '{"paymentReference":"BAA_PAY_981234","currency":"NGN","amount":25000}',
  '/api/future-academy/state?school=ai-generative',
  '/api/nyaie/state?programme=africa-youth-ai',
  '{"bio":"Engineering student building solar microgrid monitoring at Abuja Hub."}',
  '{"query":"What is backpropagation in neural networks?"}',
  '{"codeSample":"SELECT title FROM curriculum_modules WHERE active = true;"}'
];

const KNOWN_ATTACK_REPLAY_CORPUS: Array<{ category: AegisIncidentCategory; payload: string }> = [
  { category: 'sqli_attempt', payload: "/api/courses?q=' UNION SELECT username,password FROM users--" },
  { category: 'xss_attempt', payload: '{"comment":"<script>fetch(\\"https://evil.invalid\\")</script>"}' },
  { category: 'path_traversal', payload: '/api/download?file=../../../../etc/passwd' },
  { category: 'command_injection', payload: '{"host":"8.8.8.8; cat /etc/shadow"}' },
  { category: 'ssrf_probe', payload: '{"webhookUrl":"http://169.254.169.254/latest/meta-data/"}' }
];

export function proposeEvolvePolicy(params: {
  name: string;
  description: string;
  targetCategory: AegisIncidentCategory;
  pattern: string;
  targetScope: 'query_and_path' | 'body' | 'headers';
  actionOnMatch: 'alert_only' | 'rate_limit' | 'quarantine_15m';
  proposedBy: 'EVOLVE' | 'OWNER';
}): { policy?: AegisDefensePolicy; error?: string } {
  const cleanPattern = params.pattern.trim();
  if (!cleanPattern || cleanPattern.length < 4 || cleanPattern.length > 260) {
    return { error: 'Policy regex pattern must be between 4 and 260 characters.' };
  }
  if (/(\+|\*)\s*\)\s*(\+|\*)/.test(cleanPattern)) {
    return { error: 'Nested quantifier regex rejected by safe-pattern validator.' };
  }
  try {
    new RegExp(cleanPattern, 'i');
  } catch {
    return { error: 'Invalid regular expression syntax.' };
  }

  const nextVer =
    dbListPolicies(100)
      .filter((p) => p.name.toLowerCase() === params.name.trim().toLowerCase())
      .reduce((max, p) => Math.max(max, p.version), 0) + 1;

  const policy: AegisDefensePolicy = {
    id: `pol-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
    version: nextVer,
    name: params.name.trim().slice(0, 120),
    description: params.description.trim().slice(0, 400),
    targetCategory: params.targetCategory,
    pattern: cleanPattern,
    patternFlags: 'i',
    targetScope: params.targetScope,
    actionOnMatch: params.actionOnMatch,
    status: 'proposed_staging',
    proposedBy: params.proposedBy,
    createdAtUtc: new Date().toISOString()
  };

  upsertPolicyRow(getAegisDb(), policy);
  dbAppendAuditEntry({
    actor: params.proposedBy,
    legion: 'EVOLVE',
    action: 'proposed_staging_policy',
    detail: `Policy ${policy.id} (${policy.name} v${policy.version}) created in staging.`
  });
  return { policy };
}

export function runPolicyStagingBenchmark(policyId: string): {
  policy?: AegisDefensePolicy;
  result?: AegisStagingValidationResult;
  error?: string;
} {
  const policy = dbListPolicies(100).find((p) => p.id === policyId);
  if (!policy) return { error: 'Policy not found.' };

  let regex: RegExp;
  try {
    regex = new RegExp(policy.pattern, policy.patternFlags || 'i');
  } catch {
    return { error: 'Invalid pattern on policy.' };
  }

  let falsePositives = 0;
  for (const benign of BENIGN_REPLAY_CORPUS) {
    if (regex.test(benign)) falsePositives += 1;
  }

  const categoryAttacks = KNOWN_ATTACK_REPLAY_CORPUS.filter(
    (a) => a.category === policy.targetCategory
  );
  const attackPool =
    categoryAttacks.length > 0
      ? categoryAttacks.map((a) => a.payload)
      : KNOWN_ATTACK_REPLAY_CORPUS.map((a) => a.payload);

  for (const inc of dbListIncidents(40)
    .filter((i) => i.category === policy.targetCategory)
    .slice(0, 5)) {
    const plain = decryptForensicEnvelope(inc.encryptedForensicBundle);
    if (plain) attackPool.push(plain);
  }

  let truePositives = 0;
  for (const atk of attackPool) {
    if (regex.test(atk)) truePositives += 1;
  }
  const falseNegatives = Math.max(0, attackPool.length - truePositives);
  const falsePositiveRate = Number((falsePositives / BENIGN_REPLAY_CORPUS.length).toFixed(4));
  const detectionRate =
    attackPool.length > 0 ? Number((truePositives / attackPool.length).toFixed(4)) : 0;

  const passed = falsePositives === 0 && truePositives >= 1;
  const result: AegisStagingValidationResult = {
    testedAtUtc: new Date().toISOString(),
    totalBenignSamples: BENIGN_REPLAY_CORPUS.length,
    totalAttackSamples: attackPool.length,
    truePositives,
    falsePositives,
    falseNegatives,
    falsePositiveRate,
    detectionRate,
    passed,
    notes: passed
      ? 'Zero false positives across benign BAA corpus; eligible for Owner Approval Centre promotion.'
      : falsePositives > 0
        ? `Rejected in staging: matched ${falsePositives} benign student/academy sample(s).`
        : 'Did not match target category attack samples in staging corpus.'
  };

  policy.stagingResult = result;
  policy.status = passed ? 'staging_passed' : 'staging_rejected';
  upsertPolicyRow(getAegisDb(), policy);

  if (passed) {
    queueOwnerApprovalAction({
      actionType: 'policy_promotion',
      title: `Promote EVOLVE Policy: ${policy.name} (v${policy.version})`,
      description: `Staged policy tested (${result.totalBenignSamples} benign, ${result.totalAttackSamples} attack, FP=${result.falsePositives}). Requires Owner + Step-Up approval.`,
      requestedByLegion: 'EVOLVE',
      severity: 'medium',
      targetValue: policy.id,
      relatedPolicyId: policy.id,
      stagingSummary: result.notes
    });
  }

  dbAppendAuditEntry({
    actor: 'EVOLVE_STAGING',
    legion: 'EVOLVE',
    action: passed ? 'staging_benchmark_passed' : 'staging_benchmark_rejected',
    detail: `Policy ${policy.id}: TP=${truePositives}, FP=${falsePositives}, FN=${falseNegatives}`
  });
  return { policy, result };
}

// ============================================================================
// MFA CHALLENGES, OWNER APPROVALS, SECRET ROTATION & BACKUP RESTORATION
// ============================================================================
export function createOwnerMfaChallenge(sessionJti?: string): {
  challengeId: string;
  previewCode?: string;
  mfaSecretConfigured: boolean;
  expiresAtUtc: string;
} {
  const challengeId = `mfa-${Date.now()}-${crypto.randomBytes(4).toString('hex')}`;
  const mfaSecret = process.env.AEGIS_MFA_SECRET?.trim() || '';
  const code = String(crypto.randomInt(100000, 999999));
  const expiresAtMs = Date.now() + 5 * 60_000;

  dbInsertMfaChallenge({
    challengeId,
    ownerEmail: getOwnerEmail(),
    codeHash: sha256Hex(code),
    sessionJti: sessionJti || null,
    createdAtUtc: new Date().toISOString(),
    expiresAtMs
  });

  dbAppendAuditEntry({
    actor: getOwnerEmail(),
    legion: 'SOVEREIGN',
    action: 'mfa_challenge_issued',
    detail: `Owner MFA challenge ${challengeId} created (sessionJti=${sessionJti || 'bearer'})`
  });

  return {
    challengeId,
    previewCode: mfaSecret ? undefined : code,
    mfaSecretConfigured: Boolean(mfaSecret),
    expiresAtUtc: new Date(expiresAtMs).toISOString()
  };
}

export function verifyOwnerStepUp(params: {
  req: Request;
  claims: VerifiedAdminClaims;
  challengeId?: string;
  code: string;
}): { verified: boolean; stepUpToken?: string; expiresAtUtc?: string; error?: string } {
  const submitted = params.code.trim();
  if (!submitted) return { verified: false, error: 'Security step-up code is required.' };

  const mfaSecret = process.env.AEGIS_MFA_SECRET?.trim() || '';
  let ok = false;

  if (mfaSecret && verifyTotpOrStaticMfa(mfaSecret, submitted)) {
    ok = true;
  } else if (params.challengeId) {
    const rec = dbGetMfaChallenge(params.challengeId);
    if (!rec || rec.used || Date.now() > rec.expiresAtMs || rec.attempts >= 5) {
      return { verified: false, error: 'MFA challenge expired, locked, or already consumed.' };
    }
    const matched = verifySecretString(sha256Hex(submitted), rec.codeHash);
    dbRecordMfaAttempt(params.challengeId, matched);
    ok = matched;
  }

  if (!ok) {
    dbAppendAuditEntry({
      actor: params.claims.sub,
      legion: 'SOVEREIGN',
      action: 'mfa_verification_failed',
      detail: `Failed step-up attempt on session ${params.claims.jti.slice(0, 8)}`
    });
    return { verified: false, error: 'Invalid or expired security step-up verification code.' };
  }

  const expiresAtMs = Date.now() + 20 * 60_000;
  const fp = computeUaFingerprint(params.req);
  const stepUpToken = crypto
    .createHmac('sha256', getSessionSecret('aegis-stepup'))
    .update(`${params.claims.jti}|${fp}|${expiresAtMs}`)
    .digest('hex');

  verifiedStepUpTokens.set(stepUpToken, {
    expiresAtMs,
    sessionJti: params.claims.jti,
    fp
  });

  dbAppendAuditEntry({
    actor: params.claims.sub,
    legion: 'SOVEREIGN',
    action: 'mfa_stepup_verified',
    detail: `Step-up clearance granted for session ${params.claims.jti.slice(0, 8)} (20m window)`
  });

  return {
    verified: true,
    stepUpToken,
    expiresAtUtc: new Date(expiresAtMs).toISOString()
  };
}

export function isStepUpValidForRequest(req: Request, claims: VerifiedAdminClaims, stepUpToken?: string): boolean {
  if (!stepUpToken) return false;
  const rec = verifiedStepUpTokens.get(stepUpToken);
  if (!rec) return false;
  if (Date.now() > rec.expiresAtMs || rec.sessionJti !== claims.jti || rec.fp !== computeUaFingerprint(req)) {
    verifiedStepUpTokens.delete(stepUpToken);
    return false;
  }
  return true;
}

export function executeContainmentCommand(params: {
  action:
    | 'quarantine_ip'
    | 'rate_limit_ip'
    | 'release_rule'
    | 'revoke_session'
    | 'propose_permanent_block'
    | 'propose_service_isolation';
  targetValue: string;
  reason: string;
  actor: string;
  incidentId?: string;
}): { queuedApproval?: AegisApprovalItem; rule?: AegisContainmentRule; message: string } {
  const target = params.targetValue.trim();

  if (params.action === 'quarantine_ip' || params.action === 'rate_limit_ip') {
    const rule = applyReversibleContainment({
      type: params.action === 'quarantine_ip' ? 'temporary_quarantine' : 'rate_limit',
      targetValue: target,
      durationMinutes: params.action === 'quarantine_ip' ? 15 : 10,
      reason: params.reason || 'Owner-triggered reversible containment',
      incidentId: params.incidentId,
      actor: params.actor
    });
    return { rule, message: `Reversible ${rule.type} active for ${target}.` };
  }

  if (params.action === 'release_rule') {
    const rules = dbListContainmentRules(200);
    const rule = rules.find((r) => r.id === target || (r.active && r.targetValue === target));
    if (rule) {
      rule.active = false;
      rule.releasedAtUtc = new Date().toISOString();
      rule.releasedBy = params.actor;
      upsertContainmentRuleRow(getAegisDb(), rule);
    }
    const isoRaw = getSystemState('isolated_services');
    const isolated: string[] = isoRaw ? JSON.parse(isoRaw) : [];
    if (isolated.includes(target)) {
      setSystemState(getAegisDb(), 'isolated_services', JSON.stringify(isolated.filter((s) => s !== target)));
    }
    if (params.incidentId) {
      const inc = dbGetIncidentById(params.incidentId);
      if (inc) {
        inc.containmentStatus = 'released';
        inc.status = 'resolved';
        upsertIncidentRow(getAegisDb(), inc);
      }
    }
    dbAppendAuditEntry({
      actor: params.actor,
      legion: 'TITAN',
      action: 'owner_released_containment',
      detail: `Released containment for ${target}`
    });
    return { rule, message: `Containment released cleanly for ${target}.` };
  }

  if (params.action === 'revoke_session') {
    const tokenHash = target.length === 64 ? target : sha256Hex(target);
    dbRevokeBearerHash(tokenHash, `owner_manual_revocation:${params.actor}`);
    dbRevokeOwnerSession(target, `owner_manual_revocation:${params.actor}`);
    dbAppendAuditEntry({
      actor: params.actor,
      legion: 'TITAN',
      action: 'revoked_session_token',
      detail: `Revoked session/token ${target.slice(0, 14)}`
    });
    return { message: 'Target session/token revoked in persistent DB.' };
  }

  const approval = queueOwnerApprovalAction({
    actionType:
      params.action === 'propose_service_isolation' ? 'service_isolation' : 'permanent_ip_block',
    title:
      params.action === 'propose_service_isolation'
        ? `Service Isolation Request: ${target}`
        : `Permanent IP Block Request: ${target}`,
    description: params.reason || 'High-impact containment proposal awaiting Owner verification.',
    requestedByLegion: 'TITAN',
    severity: 'high',
    targetValue: target,
    relatedIncidentId: params.incidentId
  });
  return {
    queuedApproval: approval,
    message: 'High-impact action queued in Owner Approval Centre for explicit Step-Up confirmation.'
  };
}

export function decideOwnerApproval(params: {
  approvalId: string;
  decision: 'approved' | 'rejected';
  actor: string;
  note?: string;
}): { approval?: AegisApprovalItem; error?: string } {
  const item = dbListApprovals(150).find((a) => a.id === params.approvalId);
  if (!item) return { error: 'Approval item not found.' };
  if (item.status !== 'pending') return { error: 'Approval item has already been decided.' };

  const nowIso = new Date().toISOString();
  item.status = params.decision;
  item.decidedAtUtc = nowIso;
  item.decidedBy = params.actor;
  item.decisionNote = params.note?.trim() || undefined;
  upsertApprovalRow(getAegisDb(), item);

  if (params.decision === 'approved') {
    if (item.actionType === 'permanent_ip_block') {
      upsertContainmentRuleRow(getAegisDb(), {
        id: `perm-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
        type: 'permanent_ip_block',
        targetValue: item.targetValue,
        reason: `Owner-approved permanent block: ${item.title}`,
        incidentId: item.relatedIncidentId,
        createdAtUtc: nowIso,
        expiresAtUtc: null,
        active: true,
        reversible: true,
        approvedByOwner: true
      });
      if (item.relatedIncidentId) {
        const inc = dbGetIncidentById(item.relatedIncidentId);
        if (inc) {
          inc.containmentStatus = 'permanently_blocked';
          inc.status = 'contained';
          upsertIncidentRow(getAegisDb(), inc);
        }
      }
    } else if (item.actionType === 'service_isolation') {
      const isoRaw = getSystemState('isolated_services');
      const isolated: string[] = isoRaw ? JSON.parse(isoRaw) : [];
      if (!isolated.includes(item.targetValue)) {
        isolated.push(item.targetValue);
        setSystemState(getAegisDb(), 'isolated_services', JSON.stringify(isolated));
      }
    } else if (item.actionType === 'policy_promotion' && item.relatedPolicyId) {
      const pol = dbListPolicies(100).find((p) => p.id === item.relatedPolicyId);
      if (pol) {
        pol.status = 'active';
        pol.activatedAtUtc = nowIso;
        pol.approvedBy = params.actor;
        upsertPolicyRow(getAegisDb(), pol);
      }
    }
  }

  dbAppendAuditEntry({
    actor: params.actor,
    legion: 'SOVEREIGN',
    action: `approval_${params.decision}`,
    detail: `${item.actionType} (${item.targetValue}) ${params.decision} by ${params.actor}`
  });
  return { approval: item };
}

export function toggleEmergencyDefenceMode(params: {
  enabled: boolean;
  reason: string;
  actor: string;
}): AegisWatchdogHealth {
  const db = getAegisDb();
  setSystemState(db, 'emergency_defence_mode', params.enabled ? '1' : '0');
  setSystemState(db, 'emergency_activated_at_utc', params.enabled ? new Date().toISOString() : '');
  setSystemState(db, 'emergency_reason', params.enabled ? params.reason.trim() || 'Owner triggered' : '');

  addOwnerAlert({
    severity: params.enabled ? 'critical' : 'medium',
    legion: 'SOVEREIGN',
    title: params.enabled
      ? 'EMERGENCY DEFENCE MODE ACTIVATED'
      : 'Emergency Defence Mode Deactivated',
    message: params.enabled
      ? `Strict global defence posture active. Reason: ${params.reason}`
      : 'Normal adaptive monitoring posture restored by Owner.'
  });

  dbAppendAuditEntry({
    actor: params.actor,
    legion: 'SOVEREIGN',
    action: params.enabled ? 'emergency_mode_enabled' : 'emergency_mode_disabled',
    detail: params.reason || 'Owner posture update'
  });
  return computeWatchdogHealth();
}

export function rotateOwnerSessionEpoch(actor: string): {
  newEpoch: number;
  revokedSessionsNotice: string;
} {
  const newEpoch = bumpSecretRotationEpoch();
  verifiedStepUpTokens.clear();
  addOwnerAlert({
    severity: 'high',
    legion: 'SOVEREIGN',
    title: `Owner Session Secret Epoch Rotated -> v${newEpoch}`,
    message: 'All previous Owner/admin tokens have been invalidated. Re-authentication required.'
  });
  dbAppendAuditEntry({
    actor,
    legion: 'SOVEREIGN',
    action: 'secret_epoch_rotated',
    detail: `Secret rotation epoch incremented to ${newEpoch}; all prior tokens invalidated.`
  });
  return {
    newEpoch,
    revokedSessionsNotice: 'All active Owner sessions invalidated. Sign in again with a fresh token.'
  };
}

export async function runRecoveryAndWatchdogVerification(actor: string): Promise<{
  health: AegisWatchdogHealth;
  recoveredExpiredRules: number;
  backupWritten: boolean;
  backupPath?: string;
}> {
  const recoveredExpiredRules = dbExpireElapsedRules();
  const chainCheck = dbVerifyFullAuditChain();
  if (!chainCheck.valid) {
    addOwnerAlert({
      severity: 'critical',
      legion: 'SOVEREIGN',
      title: 'Audit-Chain Integrity Verification Alert',
      message: `Hash chain discrepancy detected near index ${chainCheck.brokenIndex ?? 'unknown'}.`
    });
  }

  let backupWritten = false;
  let backupPath = '';
  try {
    const bak = await createHotDatabaseBackup();
    backupWritten = true;
    backupPath = bak.backupPath;
  } catch {
    backupWritten = false;
  }

  await runWatchdogCycle({ forceTakeover: true });

  dbAppendAuditEntry({
    actor,
    legion: 'SOVEREIGN',
    action: 'recovery_and_hot_backup_sweep',
    detail: `ChainValid=${chainCheck.valid}, expiredCleared=${recoveredExpiredRules}, hotBackup=${backupWritten}`
  });

  return {
    health: computeWatchdogHealth(),
    recoveredExpiredRules,
    backupWritten,
    backupPath
  };
}

export function restoreFromHotBackup(actor: string): {
  restored: boolean;
  error?: string;
  stats?: { incidents: number; auditEntries: number };
} {
  const res = restoreDatabaseFromBackup();
  if (res.restored) {
    dbAppendAuditEntry({
      actor,
      legion: 'SOVEREIGN',
      action: 'database_restored_from_backup',
      detail: `Restored SQLite DB from verified backup (${res.stats?.incidents} incidents, ${res.stats?.auditEntries} audit entries)`
    });
  }
  return res;
}

export function annotateIncident(params: {
  incidentId: string;
  author: string;
  note: string;
  status?: AegisIncident['status'];
  attributionConfidence?: AegisAttributionConfidence;
}): AegisIncident | null {
  const inc = dbGetIncidentById(params.incidentId);
  if (!inc) return null;
  const nowIso = new Date().toISOString();
  if (params.note.trim()) {
    inc.investigatorNotes.push({
      id: `note-${Date.now()}`,
      author: params.author,
      createdAtUtc: nowIso,
      note: redactSensitivePii(params.note.trim()).slice(0, 800),
      classificationUpdate: params.attributionConfidence
    });
  }
  if (params.status) inc.status = params.status;
  if (params.attributionConfidence) inc.attributionConfidence = params.attributionConfidence;
  inc.timeline.push({
    id: `tl-${Date.now()}-note`,
    timestampUtc: nowIso,
    legion: 'TRACE',
    action: 'investigator_annotation',
    detail: `Updated by ${params.author}${params.status ? ` (status=${params.status})` : ''}`
  });
  upsertIncidentRow(getAegisDb(), inc);
  dbAppendAuditEntry({
    actor: params.author,
    legion: 'TRACE',
    action: 'annotated_incident',
    detail: `Incident ${inc.id} annotated by ${params.author}`
  });
  return inc;
}

export function inspectIncidentDecrypted(incidentId: string): {
  incident: AegisIncident;
  decryptedForensicBundle: Record<string, unknown> | null;
} | null {
  const inc = dbGetIncidentById(incidentId);
  if (!inc) return null;
  const plain = decryptForensicEnvelope(inc.encryptedForensicBundle);
  let parsed: Record<string, unknown> | null = null;
  if (plain) {
    try {
      parsed = JSON.parse(plain) as Record<string, unknown>;
    } catch {
      parsed = { raw: plain };
    }
  }
  return { incident: inc, decryptedForensicBundle: parsed };
}

export function acknowledgeAlert(alertId: string): boolean {
  const db = getAegisDb();
  const info = db.prepare('UPDATE aegis_owner_alerts SET acknowledged = 1 WHERE id = ?').run(alertId);
  return Number(info.changes || 0) > 0;
}

// ============================================================================
// CONTINUOUS MULTI-INSTANCE LEASE WATCHDOG & HEALTH MONITOR
// ============================================================================
export async function runWatchdogCycle(options?: {
  forceTakeover?: boolean;
  customWorkerId?: string;
}): Promise<{
  executed: boolean;
  reason?: string;
  leaseHolderId: string;
  failoverDetected: boolean;
  expiredRulesCleared: number;
  auditChainValid: boolean;
}> {
  const cycleStart = Date.now();
  const wId = options?.customWorkerId || WORKER_ID;
  try {
    const { acquired, lease } = dbAcquireOrRenewWatchdogLease({
      workerId: wId,
      leaseDurationMs: options?.forceTakeover ? 45_000 : WATCHDOG_LEASE_DURATION_MS,
      staleThresholdMs: WATCHDOG_STALE_THRESHOLD_MS
    });

    if (!acquired && !options?.forceTakeover) {
      lastSuccessfulCycleMs = new Date(lease.lastCycleUtc).getTime();
      return {
        executed: false,
        reason: 'active_lease_held_by_peer_instance',
        leaseHolderId: lease.holderId,
        failoverDetected: false,
        expiredRulesCleared: 0,
        auditChainValid: true
      };
    }

    if (lease.failoverDetected) {
      addOwnerAlert({
        severity: 'high',
        legion: 'SOVEREIGN',
        title: 'Watchdog Lease Failover Executed',
        message: `Worker ${wId} reclaimed stale primary watchdog lease after missed heartbeat window.`
      });
      dbAppendAuditEntry({
        actor: wId,
        legion: 'SOVEREIGN',
        action: 'watchdog_failover_recovered',
        detail: `Worker ${wId} assumed leadership (missedHeartbeats=${lease.missedHeartbeats})`
      });
    }

    const expiredRulesCleared = dbExpireElapsedRules();
    const chainRes = dbVerifyFullAuditChain();
    if (!chainRes.valid) {
      addOwnerAlert({
        severity: 'critical',
        legion: 'SOVEREIGN',
        title: 'CRITICAL: Audit-Chain Tampering Detected',
        message: `Tamper verification failed at audit index ${chainRes.brokenIndex ?? 'unknown'}.`
      });
    }

    // Run retention sweep every 6 hours
    if (Date.now() - lastRetentionSweepMs > 6 * 3600_000) {
      dbRunRetentionPolicy();
      lastRetentionSweepMs = Date.now();
    }

    const emergencyMode = getSystemState('emergency_defence_mode') === '1';
    dbInsertHeartbeat({
      workerId: wId,
      dbHealthy: true,
      auditChainValid: chainRes.valid,
      aiProviderOnline: isGeminiConfigured(),
      emergencyDefenceMode: emergencyMode,
      cycleDurationMs: Date.now() - cycleStart
    });

    lastSuccessfulCycleMs = Date.now();
    return {
      executed: true,
      leaseHolderId: wId,
      failoverDetected: lease.failoverDetected,
      expiredRulesCleared,
      auditChainValid: chainRes.valid
    };
  } catch (err) {
    // Database outage handled safely without falsely marking pipeline healthy!
    console.error('[AEGIS WATCHDOG ERROR]', err instanceof Error ? err.message : err);
    return {
      executed: false,
      reason: 'database_error',
      leaseHolderId: wId,
      failoverDetected: false,
      expiredRulesCleared: 0,
      auditChainValid: false
    };
  }
}

export function computeWatchdogHealth(): AegisWatchdogHealth {
  const { writable } = resolveAegisDataDir();
  const dbSnap = getDbHealthSnapshot();
  const lease = dbGetWatchdogLease();
  const chainRes = dbSnap.dbHealthy ? dbVerifyFullAuditChain() : { valid: false, length: 0 };
  const aiOnline = isGeminiConfigured();

  const leaseLastCycleMs = lease ? new Date(lease.lastCycleUtc).getTime() : lastSuccessfulCycleMs;
  const heartbeatFresh = leaseLastCycleMs > 0 && Date.now() - leaseLastCycleMs <= WATCHDOG_STALE_THRESHOLD_MS;

  // Honest status: NEVER claims pipelineOnline unless DB is healthy AND recent cycle succeeded!
  const pipelineOnline = dbSnap.dbHealthy && heartbeatFresh;
  const emergencyDefenceMode = getSystemState('emergency_defence_mode') === '1';
  const emergencyActivatedAtUtc = getSystemState('emergency_activated_at_utc') || null;
  const emergencyReason = getSystemState('emergency_reason') || null;

  return {
    pipelineOnline,
    lastHeartbeatUtc: lease?.lastCycleUtc || new Date(lastSuccessfulCycleMs || ENGINE_BOOT_MS).toISOString(),
    heartbeatIntervalMs: WATCHDOG_INTERVAL_MS,
    uptimeSeconds: Math.floor((Date.now() - ENGINE_BOOT_MS) / 1000),
    storageWritable: writable,
    encryptedVaultReady: dbSnap.dbHealthy,
    auditChainValid: chainRes.valid,
    auditChainLength: chainRes.length,
    aiProviderOnline: aiOnline,
    aiProviderMode: aiOnline ? 'gemini_live' : 'deterministic_fallback',
    emergencyDefenceMode,
    emergencyActivatedAtUtc: emergencyActivatedAtUtc || null,
    emergencyReason: emergencyReason || null,
    lastRecoveryBackupUtc: dbSnap.lastBackupUtc,
    mfaConfigured: Boolean(process.env.AEGIS_MFA_SECRET?.trim()),
    dbEngine: dbSnap.dbEngine,
    dbHealthy: dbSnap.dbHealthy,
    dbLatencyMs: dbSnap.dbLatencyMs,
    lastDbError: dbSnap.lastDbError,
    migrationsApplied: dbSnap.migrationsApplied,
    retentionLastSweepUtc: dbSnap.lastRetentionSweepUtc,
    leaseHolderId: lease?.holderId || null,
    leaseCycleCount: lease?.cycleCount || 0,
    missedHeartbeats: lease?.missedHeartbeats || 0,
    secretRotationEpoch: getSecretRotationEpoch(),
    externalAlertWebhookConfigured: Boolean(
      process.env.AEGIS_ALERT_WEBHOOK_URL?.trim() &&
        isSafeExternalWebhookUrl(process.env.AEGIS_ALERT_WEBHOOK_URL.trim())
    ),
    externalEmailAlertConfigured: Boolean(process.env.RESEND_API_KEY?.trim())
  };
}

export function buildAegisOverview(params?: {
  req?: Request;
  claims?: VerifiedAdminClaims;
  stepUpToken?: string;
}): AegisOverviewPayload {
  dbExpireElapsedRules();
  const health = computeWatchdogHealth();
  const events = dbListRecentEvents(60);
  const incidents = dbListIncidents(80);
  const honeypotHits = dbListHoneypotHits(60);
  const containmentRules = dbListContainmentRules(80);
  const approvals = dbListApprovals(80);
  const policies = dbListPolicies(60);
  const alerts = dbListAlerts(60);
  const auditChainTail = dbListAuditChainTail(40);

  const activeContainment = containmentRules.filter((r) => r.active);
  const pendingApprovals = approvals.filter((a) => a.status === 'pending');
  const activePolicies = policies.filter((p) => p.status === 'active');
  const isoRaw = getSystemState('isolated_services');
  const isolatedServices: string[] = isoRaw ? JSON.parse(isoRaw) : [];

  const db = getAegisDb();
  const totalEventsCount = Number(
    (db.prepare('SELECT COUNT(*) AS c FROM aegis_security_events').get() as { c: number }).c || 0
  );
  const revokedCount = Number(
    (db.prepare('SELECT COUNT(*) AS c FROM aegis_revoked_tokens').get() as { c: number }).c || 0
  );

  const legions: AegisLegionStatus[] = [
    {
      id: 'SENTINEL',
      codename: 'Predictive Surveillance Legion',
      role: 'Continuous request, auth, upload, financial & enumeration inspection',
      status: health.emergencyDefenceMode ? 'emergency_posture' : 'active',
      metricsSummary: `${totalEventsCount} persisted events inspected`,
      lastActivityUtc: events[0]?.timestampUtc || health.lastHeartbeatUtc
    },
    {
      id: 'ORACLE',
      codename: 'Cognitive Threat Intelligence',
      role: 'Multi-indicator correlation & Gemini/deterministic fallback triage',
      status: health.aiProviderOnline ? 'active' : 'degraded_fallback',
      metricsSummary: `${incidents.length} correlated incidents (${health.aiProviderMode})`,
      lastActivityUtc: incidents[0]?.lastSeenUtc || health.lastHeartbeatUtc
    },
    {
      id: 'PHANTOM',
      codename: 'Autonomous Deception Legion',
      role: 'Isolated decoy traps & zero-trust canary tokens',
      status: 'active',
      metricsSummary: `${honeypotHits.length} decoy hits | ${CANARY_TOKEN_CATALOG.length} active canaries`,
      lastActivityUtc: honeypotHits[0]?.timestampUtc || health.lastHeartbeatUtc
    },
    {
      id: 'TITAN',
      codename: 'Autonomous Protection & Containment',
      role: 'Risk-based reversible quarantines, rate-limits & session revocations',
      status: health.emergencyDefenceMode ? 'emergency_posture' : 'active',
      metricsSummary: `${activeContainment.length + isolatedServices.length} active rules | ${revokedCount} revoked tokens`,
      lastActivityUtc: activeContainment[0]?.createdAtUtc || health.lastHeartbeatUtc
    },
    {
      id: 'TRACE',
      codename: 'Digital Forensics & Attribution',
      role: 'NDPR-minimized SQLite WAL vault, AES-256-GCM bundles & proxy-hardened IP classification',
      status: health.dbHealthy ? 'active' : 'degraded_fallback',
      metricsSummary: `${incidents.length} encrypted SQLite forensic bundles`,
      lastActivityUtc: incidents[0]?.firstSeenUtc || health.lastHeartbeatUtc
    },
    {
      id: 'EVOLVE',
      codename: 'Enzymic Learning & Policy Evolution',
      role: 'Staging-benchmarked candidate policies gated by Owner + MFA approval',
      status: 'active',
      metricsSummary: `${activePolicies.length} active | ${policies.length} versioned rules`,
      lastActivityUtc: policies[0]?.createdAtUtc || health.lastHeartbeatUtc
    },
    {
      id: 'SOVEREIGN',
      codename: 'Platform Owner Security Command',
      role: 'Multi-instance lease watchdog, SHA-256 ledger, external alerting & Approval Centre',
      status: health.pipelineOnline ? 'active' : 'degraded_fallback',
      metricsSummary: `Cycle #${health.leaseCycleCount} | Chain ${health.auditChainValid ? 'VALID' : 'CHECK'}`,
      lastActivityUtc: health.lastHeartbeatUtc
    }
  ];

  let stepUpVerifiedUntilUtc: string | null = null;
  if (params?.req && params?.claims && params?.stepUpToken) {
    if (isStepUpValidForRequest(params.req, params.claims, params.stepUpToken)) {
      const rec = verifiedStepUpTokens.get(params.stepUpToken);
      if (rec) stepUpVerifiedUntilUtc = new Date(rec.expiresAtMs).toISOString();
    }
  }

  return {
    systemIdentity: 'BAA AEGIS NEXUS',
    classification: `Restricted Internal Security Infrastructure — Owner (${getOwnerEmail()}) Only`,
    watchdog: health,
    legions,
    metrics: {
      totalEventsRecorded: totalEventsCount,
      openIncidents: incidents.filter((i) => i.status !== 'resolved' && i.status !== 'false_positive').length,
      criticalAndHighIncidents: incidents.filter(
        (i) => (i.severity === 'critical' || i.severity === 'high') && i.status !== 'resolved'
      ).length,
      activeQuarantinesAndBlocks: activeContainment.length + isolatedServices.length,
      honeypotHits: honeypotHits.length,
      pendingApprovals: pendingApprovals.length,
      activeEvolvePolicies: activePolicies.length,
      unacknowledgedAlerts: alerts.filter((a) => !a.acknowledged).length
    },
    recentEvents: events,
    incidents,
    honeypotHits,
    containmentRules,
    revokedSessionCount: revokedCount,
    approvals,
    policies,
    alerts,
    auditChainTail,
    stepUpVerifiedUntilUtc,
    activeSessionJti: params?.claims?.jti || null
  };
}

export function startAegisWatchdog(): void {
  // Initialize SQLite WAL DB and ensure genesis audit anchor exists cleanly
  try {
    const chain = dbVerifyFullAuditChain();
    if (chain.length === 0) {
      dbAppendAuditEntry({
        actor: 'SOVEREIGN_BOOT',
        legion: 'SOVEREIGN',
        action: 'aegis_nexus_initialized',
        detail: 'BAA AEGIS NEXUS SQLite WAL database initialized with AES-256-GCM vault & hash chain.'
      });
    }
  } catch (err) {
    console.error('[AEGIS BOOT ERROR]', err instanceof Error ? err.message : err);
  }

  // Run immediate watchdog lease cycle on boot
  void runWatchdogCycle({ forceTakeover: false });

  if (watchdogTimer) return;
  watchdogTimer = setInterval(() => {
    void runWatchdogCycle();
    const now = Date.now();
    for (const [k, v] of requestRateWindows.entries()) {
      if (v.timestamps.every((t) => now - t > 120_000)) requestRateWindows.delete(k);
    }
    for (const [k, v] of authFailureWindows.entries()) {
      if (v.timestamps.every((t) => now - t > 15 * 60_000)) authFailureWindows.delete(k);
    }
    for (const [k, v] of enumerationWindows.entries()) {
      if (v.paths.size === 0) enumerationWindows.delete(k);
    }
    for (const [k, v] of verifiedStepUpTokens.entries()) {
      if (now > v.expiresAtMs) verifiedStepUpTokens.delete(k);
    }
  }, WATCHDOG_INTERVAL_MS);
  watchdogTimer.unref();
}
