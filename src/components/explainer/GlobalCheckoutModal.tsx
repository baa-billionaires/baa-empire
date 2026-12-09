import React, { useState } from 'react';
import {
  CheckCircle2,
  Coins,
  CreditCard,
  Lock,
  ShieldCheck,
  X
} from 'lucide-react';
import { useExplainer } from '../../context/ExplainerContext';
import { useEcosystem } from '../../context/EcosystemContext';
import type { PurchaseReceipt, SupportedCurrency } from '../../types/explainerVideo';

interface CurrencyOption {
  code: SupportedCurrency;
  label: string;
  symbol: string;
  ratePerUsd: number;
  railLabel: string;
}

const CURRENCIES: CurrencyOption[] = [
  { code: 'USD', label: 'US Dollar', symbol: '$', ratePerUsd: 1, railLabel: 'Global Card / Apple Pay Rail' },
  { code: 'NGN', label: 'Nigerian Naira', symbol: '₦', ratePerUsd: 1550, railLabel: 'Paystack Instant NGN' },
  { code: 'GBP', label: 'British Pound', symbol: '£', ratePerUsd: 0.79, railLabel: 'UK Faster Payments / Card' },
  { code: 'EUR', label: 'Euro', symbol: '€', ratePerUsd: 0.92, railLabel: 'SEPA / Global Card' },
  { code: 'USDT', label: 'USDT (Base / ERC20)', symbol: 'USDT ', ratePerUsd: 1, railLabel: 'Base L2 / Stablecoin Escrow' },
  { code: 'BTC', label: 'Bitcoin', symbol: '₿', ratePerUsd: 0.0000105, railLabel: 'Bitcoin Settlement Rail' },
  { code: 'ETH', label: 'Ethereum', symbol: 'Ξ', ratePerUsd: 0.00031, railLabel: 'Ethereum / Base L2' },
  { code: 'BAA', label: 'BaaCoin Wallet', symbol: 'BAA ', ratePerUsd: 1, railLabel: 'Spendable Academy Balance' }
];

export const GlobalCheckoutModal: React.FC = () => {
  const { activeCheckoutItem, closeCheckoutModal, completePurchase } = useExplainer();
  const { profile } = useEcosystem();
  const [selectedCurrency, setSelectedCurrency] = useState<SupportedCurrency>('USD');
  const [paymentReference, setPaymentReference] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<PurchaseReceipt | null>(null);

  if (!activeCheckoutItem) return null;

  const activeOpt = CURRENCIES.find((c) => c.code === selectedCurrency) || CURRENCIES[0];
  const converted =
    selectedCurrency === 'BTC' || selectedCurrency === 'ETH'
      ? (activeCheckoutItem.priceUsd * activeOpt.ratePerUsd).toFixed(6)
      : (activeCheckoutItem.priceUsd * activeOpt.ratePerUsd).toLocaleString(undefined, {
          minimumFractionDigits: selectedCurrency === 'NGN' ? 0 : 2,
          maximumFractionDigits: 2
        });

  const handleConfirm = async () => {
    setSubmitting(true);
    setErrorMsg(null);
    const res = await completePurchase(activeCheckoutItem, selectedCurrency, paymentReference);
    setSubmitting(false);
    if (!res.success) {
      setErrorMsg(res.error || 'Could not verify payment settlement.');
      return;
    }
    setReceipt(res.receipt || null);
  };

  const handleClose = () => {
    setReceipt(null);
    setErrorMsg(null);
    setPaymentReference('');
    closeCheckoutModal();
  };

  return (
    <div className="fixed inset-0 z-[120] bg-black/80 flex items-center justify-center p-4">
      <div className="w-full max-w-xl bg-[#0E131F] border border-slate-700 rounded-xl overflow-hidden text-slate-100">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800 bg-[#0A0E18]">
          <div className="flex items-center gap-2.5">
            <Lock className="w-4 h-4 text-[#FFD700]" />
            <div>
              <h3 className="text-sm font-bold text-white tracking-tight">
                {receipt ? 'Access Unlocked · Receipt Confirmed' : 'Unlock Full Edition · Multi-Currency Checkout'}
              </h3>
              <p className="text-[11px] font-mono text-slate-400">
                USD · NGN · GBP · EUR · BTC · ETH · USDT · BAA
              </p>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
            aria-label="Close checkout"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4">
          {receipt ? (
            <div className="space-y-4">
              <div className="p-4 rounded-lg bg-emerald-950/30 border border-emerald-700/50 flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                <div className="text-sm">
                  <p className="font-bold text-emerald-300">Payment Verified & License Activated</p>
                  <p className="text-slate-300 text-xs mt-1">
                    Full access unlocked for <span className="text-white font-semibold">{receipt.title}</span>.
                  </p>
                </div>
              </div>

              <div className="bg-[#080C15] border border-slate-800 rounded-lg p-3.5 space-y-2 text-xs font-mono">
                <div className="flex justify-between">
                  <span className="text-slate-400">Reference</span>
                  <span className="text-white tabular-nums">{receipt.txReference}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Settled Amount</span>
                  <span className="text-[#FFD700] font-bold tabular-nums">
                    {receipt.amountPaid} {receipt.currency} (${receipt.usdEquivalent.toFixed(2)} USD)
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Item Type</span>
                  <span className="text-slate-200 uppercase">{receipt.itemType.replace('_', ' ')}</span>
                </div>
              </div>

              <button
                onClick={handleClose}
                className="w-full py-2.5 rounded-lg bg-[#FFD700] hover:bg-yellow-400 text-black font-bold text-sm transition"
              >
                Continue to Full Edition
              </button>
            </div>
          ) : (
            <>
              {/* Item Preview */}
              <div className="flex items-center gap-3.5 p-3 rounded-lg bg-[#080C15] border border-slate-800">
                {activeCheckoutItem.thumbnailUrl && (
                  <img
                    src={activeCheckoutItem.thumbnailUrl}
                    alt={activeCheckoutItem.title}
                    className="w-16 h-12 object-cover rounded border border-slate-700 shrink-0"
                  />
                )}
                <div className="min-w-0 flex-1">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-cyan-400">
                    {activeCheckoutItem.itemType.replace('_', ' ')} · Full Unlock
                  </span>
                  <h4 className="text-sm font-bold text-white truncate">{activeCheckoutItem.title}</h4>
                  {activeCheckoutItem.subtitle && (
                    <p className="text-xs text-slate-400 truncate">{activeCheckoutItem.subtitle}</p>
                  )}
                </div>
                <div className="text-right shrink-0">
                  <div className="text-base font-bold font-mono tabular-nums text-[#FFD700]">
                    ${activeCheckoutItem.priceUsd.toFixed(2)}
                  </div>
                  <div className="text-[10px] font-mono text-slate-500">USD Base</div>
                </div>
              </div>

              {/* Currency Grid */}
              <div>
                <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-2">
                  Select Payment Currency or Crypto Rail
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {CURRENCIES.map((cur) => {
                    const active = cur.code === selectedCurrency;
                    return (
                      <button
                        key={cur.code}
                        type="button"
                        onClick={() => {
                          setSelectedCurrency(cur.code);
                          setErrorMsg(null);
                        }}
                        className={`p-2 rounded-lg border text-left transition ${
                          active
                            ? 'bg-cyan-950/40 border-cyan-400 text-white'
                            : 'bg-[#080C15] border-slate-800 text-slate-300 hover:border-slate-600'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold font-mono">{cur.code}</span>
                          <span className="text-[11px] text-slate-400">{cur.symbol.trim()}</span>
                        </div>
                        <div className="text-[10px] text-slate-400 truncate mt-0.5">{cur.label}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Settlement Summary */}
              <div className="p-3.5 rounded-lg bg-[#080C15] border border-slate-800 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400">Rail</span>
                  <span className="text-slate-200 font-medium">{activeOpt.railLabel}</span>
                </div>
                {selectedCurrency === 'BAA' && (
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400 flex items-center gap-1">
                      <Coins className="w-3.5 h-3.5 text-[#FFD700]" /> Spendable Balance
                    </span>
                    <span className="font-mono tabular-nums text-emerald-400">
                      {(profile?.baacoin_balance ?? 0).toFixed(2)} BAA
                    </span>
                  </div>
                )}
                <div className="flex items-center justify-between pt-2 border-t border-slate-800">
                  <span className="text-xs font-semibold text-slate-300">Total Due</span>
                  <span className="text-lg font-bold font-mono tabular-nums text-[#FFD700]">
                    {activeOpt.symbol}
                    {converted}
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-1.5">
                  Verified Paystack Transaction Reference
                </label>
                <input
                  type="text"
                  value={paymentReference}
                  onChange={(e) => setPaymentReference(e.target.value)}
                  placeholder="Enter confirmed Paystack reference (or sign in as Owner)"
                  className="w-full px-3 py-2 rounded-lg bg-[#080C15] border border-slate-700 text-xs font-mono text-white outline-none focus:border-cyan-400"
                />
              </div>

              {errorMsg && (
                <div className="p-3 rounded-lg bg-rose-950/40 border border-rose-700/60 text-xs text-rose-200">
                  {errorMsg}
                </div>
              )}

              <div className="flex items-center justify-between gap-3 pt-1">
                <span className="flex items-center gap-1.5 text-[11px] text-slate-400">
                  <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                  Server verifies payment settlement before unlocking access
                </span>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleConfirm}
                  className="px-5 py-2.5 rounded-lg bg-[#FFD700] hover:bg-yellow-400 disabled:opacity-50 text-black font-bold text-xs flex items-center gap-2 shrink-0 transition"
                >
                  <CreditCard className="w-3.5 h-3.5" />
                  {submitting ? 'Settling...' : `Pay ${activeOpt.symbol}${converted}`}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
