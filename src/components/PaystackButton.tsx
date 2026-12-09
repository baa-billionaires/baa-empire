import React, { useState, useEffect } from 'react';
import {
  initialize,
  verify,
  getSubscriptionStatus,
  PaystackSubscription
} from '../lib/paystack';
import { useEcosystem } from '../context/EcosystemContext';
import {
  CreditCard,
  CheckCircle2,
  ShieldCheck,
  Lock,
  X,
  Loader2,
  Coins,
  Repeat,
  AlertCircle,
  ExternalLink
} from 'lucide-react';
import confetti from 'canvas-confetti';

export interface PaystackButtonProps {
  email?: string;
  amount: number;
  type: 'course_enroll' | 'tutor_hire' | 'white_label' | 'bounty_deposit' | string;
  courseId?: string;
  courseTitle?: string;
  tutorId?: string;
  tutorName?: string;
  label?: string;
  className?: string;
  onSuccess?: (reference: string, data?: any) => void;
  onCancel?: () => void;
}

export const PaystackButton: React.FC<PaystackButtonProps> = ({
  email: customEmail,
  amount,
  type,
  courseId,
  courseTitle,
  tutorId,
  tutorName,
  label,
  className = '',
  onSuccess,
  onCancel
}) => {
  const { profile, enrollInCourse, recordInteraction } = useEcosystem();

  const userEmail = customEmail || profile.email || 'student@billionairesai.academy';

  const [activeSub, setActiveSub] = useState<PaystackSubscription | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [reference, setReference] = useState('');
  const [authorizationUrl, setAuthorizationUrl] = useState('');
  const [step, setStep] = useState<'locked' | 'gateway' | 'success'>('locked');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const ngnEquivalent = Math.round(amount * 1350).toLocaleString();
  const baacoinAllocation = type === 'course_enroll' ? Math.round(amount * 10) : Math.round(amount * 5);

  useEffect(() => {
    if (type === 'tutor_hire' && tutorId) {
      const { isSubscribed, subscription } = getSubscriptionStatus(tutorId, userEmail);
      setActiveSub(isSubscribed && subscription ? subscription : null);
    }
  }, [type, tutorId, userEmail]);

  const startCheckout = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const init = await initialize({
        email: userEmail,
        amount,
        type,
        metadata: {
          courseId,
          courseTitle,
          tutorId,
          tutorName,
          studentName: profile.full_name,
          baacoinAllocation
        }
      });

      setReference(init.reference);
      setAuthorizationUrl(init.authorization_url);
      setStep('gateway');
      setIsOpen(true);
    } catch (err: any) {
      setErrorMsg(
        err?.message ||
          'Paystack live checkout is locked until PAYSTACK_SECRET_KEY is configured in server environment secrets.'
      );
      setStep('locked');
      setIsOpen(true);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyPayment = async () => {
    if (!reference.trim()) return;
    setLoading(true);
    setErrorMsg(null);

    try {
      const res = await verify({
        reference: reference.trim(),
        expectedAmountUsd: amount,
        purpose: type,
        targetId: courseId || tutorId || type
      });

      if (!res.success) {
        setErrorMsg(res.message || 'Payment has not yet cleared on Paystack.');
        return;
      }

      if (type === 'course_enroll' && courseId) {
        enrollInCourse(courseId);
        try {
          confetti({
            particleCount: 120,
            spread: 70,
            origin: { y: 0.6 }
          });
        } catch {
          // ignore confetti fallback
        }
      } else if (type === 'tutor_hire' && tutorId) {
        recordInteraction({
          courseId: 'tutor-hiring',
          type: 'research_submit',
          promptData: `HIRED AI TUTOR: ${tutorName || tutorId} ($${amount}/mo verified)`,
          customReward: { xp: 100, baacoin: 50 }
        });
      }

      setStep('success');
      setTimeout(() => {
        setIsOpen(false);
        if (onSuccess) {
          onSuccess(reference.trim(), res);
        }
      }, 1400);
    } catch {
      setErrorMsg('Unable to verify transaction with server payment gateway.');
    } finally {
      setLoading(false);
    }
  };

  if (type === 'tutor_hire' && activeSub && activeSub.status === 'active') {
    return (
      <div className="p-4 rounded-2xl bg-emerald-950/40 border border-emerald-500/40 text-emerald-300 space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-white">
              Subscription Active
            </span>
          </div>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-bold">
            30-DAY PASS
          </span>
        </div>
        <p className="text-xs text-zinc-300">
          Your school has active access to {tutorName || 'this AI Tutor'}. Next billing cycle:{' '}
          {new Date(activeSub.next_payment_date).toLocaleDateString()}.
        </p>
        <button
          type="button"
          onClick={startCheckout}
          className="text-[11px] font-mono text-[#00D4FF] hover:underline flex items-center gap-1 pt-1"
        >
          <Repeat className="w-3 h-3" />
          <span>Renew subscription (${amount}/mo)</span>
        </button>
      </div>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={startCheckout}
        disabled={loading}
        className={
          className ||
          'w-full py-4 rounded-xl bg-gradient-to-r from-[#00D4FF] via-[#00A3FF] to-[#0080FF] text-black font-heading font-black text-xs uppercase tracking-widest hover:brightness-110 active:scale-95 transition flex items-center justify-center gap-2 shadow-xl shadow-[#00D4FF]/25 cursor-pointer'
        }
      >
        {loading ? <Loader2 className="w-4 h-4 animate-spin text-black" /> : <CreditCard className="w-4 h-4" />}
        <span>
          {label ||
            (type === 'course_enroll'
              ? `Pay $${amount} via Paystack • Verified Enrollment`
              : type === 'tutor_hire'
              ? `Hire Tutor for $${amount}/mo via Paystack`
              : `Pay $${amount} via Paystack`)}
        </span>
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
          <div className="relative w-full max-w-md bg-zinc-950 border border-[#00D4FF]/40 rounded-3xl p-6 sm:p-8 shadow-2xl text-slate-100">
            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                if (onCancel) onCancel();
              }}
              className="absolute top-4 right-4 text-zinc-400 hover:text-white p-1 rounded-lg transition"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center justify-between border-b border-zinc-800 pb-4 mb-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#00D4FF]/10 flex items-center justify-center text-[#00D4FF] border border-[#00D4FF]/30">
                  <CreditCard className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-heading font-black text-sm text-white tracking-wide flex items-center gap-1.5">
                    <span>PAYSTACK CHECKOUT</span>
                  </h4>
                  <span className="text-[10px] font-mono text-zinc-400">
                    {reference ? `Ref: ${reference}` : 'Server-Verified Payment Gateway'}
                  </span>
                </div>
              </div>
              <div className="text-right">
                <span className="text-xs font-mono text-zinc-400">Amount</span>
                <span className="text-lg font-black text-[#FFD700] block">${amount} USD</span>
                <span className="text-[10px] font-mono text-zinc-500 block">≈ ₦{ngnEquivalent}</span>
              </div>
            </div>

            <div className="mb-4 p-2.5 rounded-xl bg-zinc-900/90 border border-zinc-800 text-[11px] font-mono flex items-center justify-between gap-2">
              <span className="text-zinc-400 shrink-0">Recipient:</span>
              <span className="text-emerald-400 font-bold truncate text-right">
                Mode Digital Creations Limited - BAA Academy
              </span>
            </div>

            <div className="mb-5 p-3 rounded-2xl bg-gradient-to-r from-[#FFD700]/10 via-[#00D4FF]/10 to-transparent border border-[#FFD700]/30 flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-[#FFD700]/20 flex items-center justify-center text-[#FFD700] shrink-0">
                <Coins className="w-4 h-4" />
              </div>
              <div className="text-xs">
                <div className="font-bold text-[#FFD700] uppercase tracking-wider font-mono">
                  +{baacoinAllocation} BaaCoin Networth Collateral
                </div>
                <div className="text-[11px] text-zinc-400">
                  Allocated strictly after server confirmation of Paystack settlement.
                </div>
              </div>
            </div>

            {step === 'locked' && (
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-amber-950/30 border border-amber-500/40 text-xs text-amber-200 flex items-start gap-2.5">
                  <Lock className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <p className="font-bold text-amber-300">Live Payment Gateway Locked</p>
                    <p className="text-amber-100/90 leading-relaxed">
                      {errorMsg ||
                        'Paystack checkout is locked until PAYSTACK_SECRET_KEY is configured in server environment secrets.'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="w-full py-2.5 rounded-xl bg-zinc-900 border border-zinc-700 text-xs font-bold text-slate-200 hover:bg-zinc-800 transition"
                >
                  Close Checkout
                </button>
              </div>
            )}

            {step === 'gateway' && (
              <div className="space-y-4">
                <div className="p-3.5 rounded-xl bg-zinc-900 border border-zinc-800 text-xs text-zinc-300 space-y-2">
                  <div className="flex items-center gap-1.5 font-bold text-[#00D4FF]">
                    <ShieldCheck className="w-4 h-4" />
                    <span>Complete Hosted Paystack Payment</span>
                  </div>
                  <p className="text-[11px] text-zinc-400 leading-relaxed">
                    Open Paystack&apos;s hosted checkout page to authorize payment securely, then click Verify Settlement below.
                  </p>
                  {authorizationUrl && (
                    <a
                      href={authorizationUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#00D4FF] text-black font-bold text-xs hover:brightness-110 transition"
                    >
                      <span>Open Paystack Checkout</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>

                <div>
                  <label className="block text-[10px] font-mono uppercase text-zinc-400 mb-1">
                    Paystack Transaction Reference
                  </label>
                  <input
                    type="text"
                    value={reference}
                    onChange={(e) => setReference(e.target.value)}
                    placeholder="Enter Paystack reference"
                    className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-3.5 py-2.5 text-xs text-white font-mono outline-none focus:border-[#00D4FF]"
                  />
                </div>

                {errorMsg && (
                  <div className="p-3 rounded-xl bg-red-950/40 border border-red-500/40 text-xs text-red-300 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleVerifyPayment}
                  disabled={loading}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-400 to-emerald-500 text-black font-heading font-black text-xs uppercase tracking-widest hover:brightness-110 transition flex items-center justify-center gap-2"
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                  <span>Verify Settlement &amp; Activate</span>
                </button>
              </div>
            )}

            {step === 'success' && (
              <div className="text-center py-8 space-y-3">
                <div className="w-16 h-16 rounded-full bg-emerald-950 border-2 border-emerald-400 text-emerald-400 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h4 className="text-xl font-heading font-black text-white">Payment Verified!</h4>
                <div className="p-3 rounded-xl bg-[#FFD700]/10 border border-[#FFD700]/30 text-[#FFD700] text-xs font-mono font-bold">
                  +{baacoinAllocation} BaaCoin Networth Allocated!
                </div>
                <p className="text-xs text-zinc-400 font-mono">
                  {type === 'tutor_hire'
                    ? 'Subscription verified • Full AI tutor access unlocked'
                    : 'Course unlocked • Learn-to-Mine terminal ready'}
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default PaystackButton;
