// Fail-closed server-backed Paystack payment gateway client.
// Never reads secret keys in the browser and never auto-approves unpaid transactions.

export interface PaystackTransaction {
  reference: string;
  email: string;
  amount: number;
  type: 'course_enroll' | 'tutor_hire' | 'white_label' | 'bounty_deposit' | string;
  courseId?: string;
  courseTitle?: string;
  tutorId?: string;
  tutorName?: string;
  baacoin_allocated?: number;
  status: 'pending' | 'success' | 'failed';
  verified: boolean;
  metadata?: Record<string, any>;
  created_at: string;
}

export interface PaystackSubscription {
  id: string;
  user_id: string;
  email: string;
  authorization_code: string;
  subscription_code: string;
  tutor_id?: string;
  tutor_name?: string;
  status: 'active' | 'inactive' | 'cancelled';
  amount: number;
  currency: string;
  next_payment_date: string;
  last_payment_date: string;
  baacoin_reward_monthly: number;
  created_at: string;
}

const STORAGE_TX_KEY = 'richconnect_paystack_txs';
const STORAGE_SUB_KEY = 'richconnect_paystack_subs';

export function getStoredTransactions(): PaystackTransaction[] {
  try {
    const raw = localStorage.getItem(STORAGE_TX_KEY);
    const parsed = raw ? (JSON.parse(raw) as PaystackTransaction[]) : [];
    return Array.isArray(parsed) ? parsed.filter((tx) => tx?.verified === true) : [];
  } catch {
    return [];
  }
}

export function getStoredSubscriptions(): PaystackSubscription[] {
  try {
    const raw = localStorage.getItem(STORAGE_SUB_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function getSubscriptionStatus(tutorId?: string, email?: string): {
  isSubscribed: boolean;
  subscription?: PaystackSubscription;
} {
  const subs = getStoredSubscriptions();
  const sub = subs.find((s) => {
    const matchTutor = tutorId ? s.tutor_id === tutorId : true;
    const matchEmail = email ? s.email.toLowerCase() === email.toLowerCase() : true;
    return matchTutor && matchEmail && s.status === 'active';
  });

  return {
    isSubscribed: !!sub,
    subscription: sub
  };
}

export async function getPaystackServerStatus(): Promise<{
  configured: boolean;
  webhookConfigured: boolean;
}> {
  try {
    const res = await fetch('/api/payments/status');
    if (!res.ok) return { configured: false, webhookConfigured: false };
    const data = await res.json();
    return {
      configured: Boolean(data?.configured),
      webhookConfigured: Boolean(data?.webhookConfigured)
    };
  } catch {
    return { configured: false, webhookConfigured: false };
  }
}

/**
 * Initialize a live Paystack transaction via the server-side gateway (/api/payments/initialize).
 * Fails closed when PAYSTACK_SECRET_KEY is not configured on the server.
 */
export async function initialize(
  arg1: string | { email: string; amount: number; type: PaystackTransaction['type']; metadata?: any },
  arg2?: number,
  arg3?: PaystackTransaction['type'],
  arg4?: any
): Promise<{
  reference: string;
  authorization_url: string;
  access_code: string;
  configured: boolean;
}> {
  let email = '';
  let amount = 0;
  let type: PaystackTransaction['type'] = 'course_enroll';
  let metadata: any = {};

  if (typeof arg1 === 'object') {
    email = arg1.email;
    amount = arg1.amount;
    type = arg1.type || 'course_enroll';
    metadata = arg1.metadata || {};
  } else {
    email = arg1;
    amount = arg2 || 0;
    type = arg3 || 'course_enroll';
    metadata = arg4 || {};
  }

  const response = await fetch('/api/payments/initialize', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: email || 'student@billionairesai.academy',
      amountUsd: amount,
      purpose: type,
      targetId: metadata?.courseId || metadata?.tutorId || type,
      metadata
    })
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok || !data?.reference || !data?.authorizationUrl) {
    throw new Error(
      data?.error ||
        'Live payment gateway is locked until PAYSTACK_SECRET_KEY is configured in server environment secrets.'
    );
  }

  return {
    reference: String(data.reference),
    authorization_url: String(data.authorizationUrl),
    access_code: String(data.accessCode || data.reference),
    configured: true
  };
}

export const initializeTransaction = initialize;

/**
 * Verify a live Paystack transaction reference strictly through /api/payments/verify.
 */
export async function verify(
  referenceOrOptions:
    | string
    | { reference: string; expectedAmountUsd?: number; purpose?: string; targetId?: string }
): Promise<{
  success: boolean;
  transaction?: PaystackTransaction;
  subscription?: PaystackSubscription;
  baacoinAllocated: number;
  message: string;
}> {
  const reference =
    typeof referenceOrOptions === 'object' ? referenceOrOptions.reference : referenceOrOptions;
  const expectedAmountUsd =
    typeof referenceOrOptions === 'object' ? Number(referenceOrOptions.expectedAmountUsd || 0) : 0;
  const purpose =
    typeof referenceOrOptions === 'object' ? referenceOrOptions.purpose || 'checkout' : 'checkout';
  const targetId =
    typeof referenceOrOptions === 'object' ? referenceOrOptions.targetId || reference : reference;

  try {
    const response = await fetch('/api/payments/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        reference,
        expectedAmountUsd,
        purpose,
        targetId
      })
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data?.verified) {
      return {
        success: false,
        baacoinAllocated: 0,
        message: data?.error || 'Transaction could not be verified on Paystack.'
      };
    }

    const amountMajor = Number(data.amountMajor || expectedAmountUsd || 0);
    const baacoinAllocated =
      purpose === 'course_enroll' ? Math.round(amountMajor * 10) : Math.round(amountMajor * 5);

    const verifiedTx: PaystackTransaction = {
      reference,
      email: String(data.payerEmail || ''),
      amount: amountMajor,
      type: purpose,
      baacoin_allocated: baacoinAllocated,
      status: 'success',
      verified: true,
      created_at: new Date().toISOString()
    };

    return {
      success: true,
      transaction: verifiedTx,
      baacoinAllocated,
      message: `Payment verified cleanly by server gateway (Ref: ${reference}).`
    };
  } catch {
    return {
      success: false,
      baacoinAllocated: 0,
      message: 'Unable to reach server payment verification endpoint.'
    };
  }
}

export const verifyTransaction = verify;

export async function disableSubscription(subscriptionCode: string): Promise<boolean> {
  const subs = getStoredSubscriptions();
  const idx = subs.findIndex((s) => s.subscription_code === subscriptionCode || s.id === subscriptionCode);
  if (idx >= 0) {
    subs[idx].status = 'cancelled';
    try {
      localStorage.setItem(STORAGE_SUB_KEY, JSON.stringify(subs));
    } catch {
      return false;
    }
    return true;
  }
  return false;
}
