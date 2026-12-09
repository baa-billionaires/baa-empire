import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import type { NextFunction, Request, Response } from 'express';

const EPHEMERAL_FALLBACK_SECRET = crypto.randomBytes(32).toString('hex');
const PRIMARY_DATA_DIR = '/data';
const FALLBACK_DATA_DIR = path.resolve(process.cwd(), 'data');

export function isSessionSecretConfigured(): boolean {
  const s = process.env.SESSION_SECRET?.trim() || '';
  return s.length >= 16;
}

export function getSessionSecret(namespace = ''): string {
  const configured = process.env.SESSION_SECRET?.trim() || '';
  const base = configured.length >= 16 ? configured : EPHEMERAL_FALLBACK_SECRET;
  return namespace ? `${base}:${namespace}` : base;
}

export function isAdminAccessKeyConfigured(): boolean {
  const key = process.env.ADMIN_ACCESS_KEY?.trim() || '';
  return key.length >= 8;
}

export function isAdminSetupTokenConfigured(): boolean {
  const tok = process.env.ADMIN_SETUP_TOKEN?.trim() || '';
  return tok.length >= 12;
}

export function getOwnerEmail(): string {
  return (process.env.ADMIN_OWNER_EMAIL || 'autonomousagentscommerce@gmail.com')
    .trim()
    .toLowerCase();
}

export function isPaystackConfigured(): boolean {
  const key = process.env.PAYSTACK_SECRET_KEY?.trim() || '';
  return key.length >= 8;
}

export interface VerifiedAdminClaims {
  sub: string;
  role: string;
  jti: string;
  exp: number;
  epoch: number;
  fp?: string;
}

function getPreviousSessionSecret(namespace = ''): string | null {
  const prev = process.env.SESSION_SECRET_PREVIOUS?.trim() || '';
  if (prev.length < 16) return null;
  return namespace ? `${prev}:${namespace}` : prev;
}

export function computeUaFingerprint(req: Request): string {
  const ua = String(req.headers['user-agent'] || 'unknown').trim();
  return crypto.createHash('sha256').update(ua).digest('hex').slice(0, 24);
}

export function signAdminToken(
  actor: string,
  options?: { ttlMs?: number; jti?: string; epoch?: number; fp?: string }
): string {
  const now = Date.now();
  const ttlMs = options?.ttlMs ?? 1000 * 60 * 60 * 2; // 2 hours default (short-lived)
  const payload: VerifiedAdminClaims = {
    sub: actor,
    role: 'admin',
    jti: options?.jti || crypto.randomUUID(),
    exp: now + ttlMs,
    epoch: options?.epoch ?? 1,
    ...(options?.fp ? { fp: options.fp } : {})
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sigB64 = crypto
    .createHmac('sha256', getSessionSecret('admin'))
    .update(payloadB64)
    .digest('base64url');
  return `${payloadB64}.${sigB64}`;
}

export function verifyAdminToken(token: string): VerifiedAdminClaims | null {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payloadB64, sigB64] = parts;
  const sigBuf = Buffer.from(sigB64);

  const secretsToTry = [getSessionSecret('admin')];
  const prev = getPreviousSessionSecret('admin');
  if (prev) secretsToTry.push(prev);

  let sigValid = false;
  for (const secret of secretsToTry) {
    const expectedSig = crypto
      .createHmac('sha256', secret)
      .update(payloadB64)
      .digest('base64url');
    const expBuf = Buffer.from(expectedSig);
    if (sigBuf.length === expBuf.length && crypto.timingSafeEqual(sigBuf, expBuf)) {
      sigValid = true;
      break;
    }
  }
  if (!sigValid) return null;

  try {
    const decoded = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf-8')) as Partial<VerifiedAdminClaims>;
    if (!decoded || decoded.role !== 'admin' || !decoded.sub || !decoded.exp || decoded.exp <= Date.now()) {
      return null;
    }
    return {
      sub: decoded.sub,
      role: decoded.role,
      jti: decoded.jti || 'legacy-jti',
      exp: decoded.exp,
      epoch: Number(decoded.epoch || 1),
      fp: decoded.fp
    };
  } catch {
    return null;
  }
}

export function extractVerifiedAdmin(req: Request): VerifiedAdminClaims | null {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) return null;
  return verifyAdminToken(authHeader.slice(7).trim());
}

export function verifySecretString(submitted: string, configured: string): boolean {
  const hashA = crypto.scryptSync(submitted, 'baa-admin-verify-salt', 32);
  const hashB = crypto.scryptSync(configured, 'baa-admin-verify-salt', 32);
  return crypto.timingSafeEqual(hashA, hashB);
}

export function requireAdminAuth(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Administrator authorization required.' });
    return;
  }
  const token = authHeader.slice(7).trim();
  const verified = verifyAdminToken(token);
  if (!verified) {
    res.status(401).json({ error: 'Session expired or invalid administrator token.' });
    return;
  }
  (req as Request & { adminActor?: string }).adminActor = verified.sub;
  next();
}

export function isGeminiConfigured(): boolean {
  const key = process.env.GEMINI_API_KEY;
  return Boolean(key && key.trim() && key.trim() !== 'MY_GEMINI_API_KEY');
}

export function sanitizeAssetOrExternalUrl(raw: unknown, allowRelativeAsset = true): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  if (allowRelativeAsset && trimmed.startsWith('/assets/') && !trimmed.includes('..')) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function verifyPaystackSignature(
  rawBody: Buffer | string | undefined,
  signatureHeader: string | string[] | undefined
): { ok: boolean; reason?: string } {
  if (!isPaystackConfigured()) {
    return { ok: false, reason: 'PAYSTACK_SECRET_KEY is not configured on the server.' };
  }
  if (!signatureHeader || typeof signatureHeader !== 'string' || !signatureHeader.trim()) {
    return { ok: false, reason: 'Missing x-paystack-signature header.' };
  }
  if (!rawBody || (Buffer.isBuffer(rawBody) && rawBody.length === 0)) {
    return { ok: false, reason: 'Missing raw webhook payload.' };
  }

  const secret = process.env.PAYSTACK_SECRET_KEY!.trim();
  const expectedHex = crypto
    .createHmac('sha512', secret)
    .update(rawBody)
    .digest('hex');

  const sigClean = signatureHeader.trim().toLowerCase();
  const sigBuf = Buffer.from(sigClean, 'utf-8');
  const expBuf = Buffer.from(expectedHex, 'utf-8');
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return { ok: false, reason: 'Invalid Paystack webhook signature.' };
  }
  return { ok: true };
}

interface VerifiedPaymentRecord {
  reference: string;
  amountPaidMinor: number;
  currency: string;
  payerEmail: string;
  purpose: string;
  targetId: string;
  verifiedAt: string;
}

function resolvePaymentLedgerPath(): string {
  try {
    if (!fs.existsSync(PRIMARY_DATA_DIR)) {
      fs.mkdirSync(PRIMARY_DATA_DIR, { recursive: true });
    }
    fs.accessSync(PRIMARY_DATA_DIR, fs.constants.W_OK);
    return path.join(PRIMARY_DATA_DIR, 'verified_payments.json');
  } catch {
    if (!fs.existsSync(FALLBACK_DATA_DIR)) {
      fs.mkdirSync(FALLBACK_DATA_DIR, { recursive: true });
    }
    return path.join(FALLBACK_DATA_DIR, 'verified_payments.json');
  }
}

function loadVerifiedPayments(): VerifiedPaymentRecord[] {
  const filePath = resolvePaymentLedgerPath();
  if (!fs.existsSync(filePath)) return [];
  try {
    const parsed = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveVerifiedPayments(records: VerifiedPaymentRecord[]): void {
  const filePath = resolvePaymentLedgerPath();
  const tmpPath = `${filePath}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(records, null, 2), 'utf-8');
  fs.renameSync(tmpPath, filePath);
}

export async function verifyPaystackTransactionServer(params: {
  reference: string;
  expectedAmountUsd: number;
  purpose: string;
  targetId: string;
}): Promise<{
  verified: boolean;
  httpStatus: number;
  error?: string;
  payerEmail?: string;
  currency?: string;
  amountMajor?: number;
}> {
  if (!isPaystackConfigured()) {
    return {
      verified: false,
      httpStatus: 503,
      error: 'Live payment verification requires PAYSTACK_SECRET_KEY configured on the server.'
    };
  }

  const ref = params.reference.trim();
  if (!ref || !/^[A-Za-z0-9_.-]{6,100}$/.test(ref)) {
    return {
      verified: false,
      httpStatus: 400,
      error: 'Valid Paystack transaction reference is required.'
    };
  }

  const existing = loadVerifiedPayments();
  if (existing.some((r) => r.reference === ref)) {
    return {
      verified: false,
      httpStatus: 409,
      error: 'This payment reference has already been redeemed.'
    };
  }

  try {
    const response = await fetch(
      `https://api.paystack.co/transaction/verify/${encodeURIComponent(ref)}`,
      {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY!.trim()}`
        }
      }
    );
    const data = (await response.json()) as {
      status?: boolean;
      message?: string;
      data?: {
        status?: string;
        amount?: number;
        currency?: string;
        customer?: { email?: string };
      };
    };

    if (!response.ok || !data?.status || data?.data?.status !== 'success') {
      return {
        verified: false,
        httpStatus: 402,
        error: data?.message || 'Paystack transaction has not been confirmed as paid.'
      };
    }

    const minorAmount = Number(data.data.amount || 0);
    const currency = String(data.data.currency || 'NGN').toUpperCase();
    const majorAmount = minorAmount / 100;

    // Basic anti-underpayment guard (NGN converted conservatively or USD direct)
    const minRequiredMajor =
      currency === 'NGN' ? params.expectedAmountUsd * 1300 : params.expectedAmountUsd;
    if (majorAmount + 0.01 < minRequiredMajor) {
      return {
        verified: false,
        httpStatus: 402,
        error: `Verified payment amount (${majorAmount} ${currency}) is below required tuition/price.`
      };
    }

    const record: VerifiedPaymentRecord = {
      reference: ref,
      amountPaidMinor: minorAmount,
      currency,
      payerEmail: String(data.data.customer?.email || '').toLowerCase(),
      purpose: params.purpose,
      targetId: params.targetId,
      verifiedAt: new Date().toISOString()
    };
    existing.unshift(record);
    saveVerifiedPayments(existing);

    return {
      verified: true,
      httpStatus: 200,
      payerEmail: record.payerEmail,
      currency,
      amountMajor: majorAmount
    };
  } catch {
    return {
      verified: false,
      httpStatus: 502,
      error: 'Unable to reach Paystack verification gateway.'
    };
  }
}
