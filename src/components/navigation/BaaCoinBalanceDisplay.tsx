import React, { useEffect, useRef, useState } from 'react';
import { Coins, Zap, Lock, Unlock } from 'lucide-react';
import { useEcosystem } from '../../context/EcosystemContext';

interface BaaCoinBalanceDisplayProps {
  onNavigate?: (page: string) => void;
}

export const BaaCoinBalanceDisplay: React.FC<BaaCoinBalanceDisplayProps> = ({ onNavigate }) => {
  const { wallet, profile, baacoinPrice, latestMiningBlock } = useEcosystem();

  const totalMined = Number((wallet?.total_mined ?? 0).toFixed(2));
  const spendableBalance = Number((wallet?.balance ?? profile.baacoin_balance ?? 0).toFixed(2));
  const networthHoldings = Number((profile.baacoin_networth ?? 0).toFixed(2));
  const totalHoldings = Number((spendableBalance + networthHoldings).toFixed(2));
  const unitPrice = baacoinPrice || 1.0;
  const totalHoldingsUsd = (totalHoldings * unitPrice).toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });

  const prevMinedRef = useRef<number>(totalMined);
  const [recentMineDelta, setRecentMineDelta] = useState<number | null>(null);

  useEffect(() => {
    if (totalMined > prevMinedRef.current) {
      const delta = Number((totalMined - prevMinedRef.current).toFixed(2));
      setRecentMineDelta(delta);
      const timer = setTimeout(() => setRecentMineDelta(null), 3000);
      prevMinedRef.current = totalMined;
      return () => clearTimeout(timer);
    }
    prevMinedRef.current = totalMined;
  }, [totalMined, latestMiningBlock]);

  const handleClick = () => {
    if (onNavigate) {
      onNavigate('wallet');
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      title={`Total Holdings: ${totalHoldings.toLocaleString()} BAA ($${totalHoldingsUsd} USD) | Spendable: ${spendableBalance.toLocaleString()} BAA | Networth: ${networthHoldings.toLocaleString()} BAA (${profile.baacoin_locked ? 'Locked until graduation' : 'Unlocked'}) | Mining Rewards: ${totalMined.toFixed(2)} BAA`}
      className="flex items-center gap-2 shrink-0 px-2.5 py-1 rounded-lg bg-zinc-900/90 hover:bg-zinc-800 border border-[#FFD700]/30 hover:border-[#FFD700]/70 transition cursor-pointer tabular-nums whitespace-nowrap"
    >
      {/* Current Mining Rewards */}
      <span
        className={`flex items-center gap-1 font-bold transition-colors ${
          recentMineDelta !== null ? 'text-[#00FF88]' : 'text-emerald-400'
        }`}
      >
        <Zap className="w-3 h-3 shrink-0" />
        <span>Mined: {totalMined.toFixed(2)} BAA</span>
        {recentMineDelta !== null && (
          <span className="text-[10px] px-1 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-400/40">
            +{recentMineDelta}
          </span>
        )}
      </span>

      <span className="text-zinc-600" aria-hidden="true">
        |
      </span>

      {/* Total BaaCoin Holdings */}
      <span className="flex items-center gap-1 font-bold text-[#FFD700]">
        <Coins className="w-3 h-3 shrink-0" />
        <span>
          Holdings: {totalHoldings.toLocaleString(undefined, { maximumFractionDigits: 2 })} BAA
        </span>
        <span className="hidden lg:inline text-zinc-400 font-normal">
          (${totalHoldingsUsd})
        </span>
      </span>

      {/* Lock / Spendable Status */}
      <span
        className={`hidden sm:inline-flex items-center gap-1 text-[10px] font-semibold ${
          profile.baacoin_locked ? 'text-amber-300' : 'text-emerald-300'
        }`}
      >
        {profile.baacoin_locked ? (
          <Lock className="w-2.5 h-2.5 shrink-0" />
        ) : (
          <Unlock className="w-2.5 h-2.5 shrink-0" />
        )}
        <span className="hidden xl:inline">
          {spendableBalance.toLocaleString(undefined, { maximumFractionDigits: 2 })} Liquid
        </span>
      </span>
    </button>
  );
};

export default BaaCoinBalanceDisplay;
