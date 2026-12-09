import React, { useState } from 'react';
import { useEcosystem } from '../context/EcosystemContext';
import {
  ShieldAlert,
  Lock,
  Unlock,
  KeyRound,
  ArrowLeft,
  GraduationCap,
  Mail
} from 'lucide-react';

interface AdminGateProps {
  onBackToPublic: () => void;
  onSuccess?: () => void;
  targetFeatureName?: string;
}

export const AdminGate: React.FC<AdminGateProps> = ({
  onBackToPublic,
  onSuccess,
  targetFeatureName = 'Autonomous Command Vault'
}) => {
  const { adminLogin } = useEcosystem();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError('Owner email and server administrator access key are required.');
      return;
    }
    setLoading(true);
    setError('');
    const res = await adminLogin(email, password);
    setLoading(false);
    if (res.success) {
      setPassword('');
      if (onSuccess) onSuccess();
    } else {
      setError(res.error || 'Authentication failed. Verify your owner email and server access key.');
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-black">
      <div className="max-w-xl w-full bg-zinc-950 border border-zinc-800 rounded-3xl p-6 sm:p-10 shadow-2xl shadow-red-950/20 text-center relative overflow-hidden">
        <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-red-500 via-[#FFD700] to-red-500" />

        <div className="mx-auto w-16 h-16 rounded-2xl bg-red-950/40 border border-red-500/30 flex items-center justify-center mb-6">
          <ShieldAlert className="w-8 h-8 text-red-400" />
        </div>

        <span className="text-xs font-mono text-red-400 font-bold tracking-widest uppercase bg-red-950/30 px-3 py-1 rounded-full border border-red-500/20">
          RESTRICTED ADMIN PROTOCOL
        </span>

        <h1 className="text-2xl sm:text-3xl font-heading font-black text-white mt-4">
          {targetFeatureName}
        </h1>

        <p className="text-xs sm:text-sm text-zinc-400 mt-2 max-w-md mx-auto leading-relaxed">
          You are currently in <strong className="text-emerald-400">Public Student Mode</strong>. Sign in with verified Platform Owner credentials configured in server environment secrets to unlock administrative engines.
        </p>

        <div className="my-6 p-4 rounded-2xl bg-zinc-900/70 border border-zinc-800 text-left text-xs font-mono space-y-2">
          <div className="flex items-center justify-between text-zinc-300 pb-2 border-b border-zinc-800">
            <span className="text-emerald-400 font-bold flex items-center gap-1.5">
              <GraduationCap className="w-3.5 h-3.5" /> Public Campus (Open to Students):
            </span>
          </div>
          <p className="text-[11px] text-zinc-400 pl-2">
            Academy Courses • AI TV 24/7 • NYAIE Portal • Data Center • Prompt Marketplace • AI Tools • Student Mining Portal
          </p>

          <div className="flex items-center justify-between text-zinc-300 pt-2 pb-1 border-b border-zinc-800">
            <span className="text-red-400 font-bold flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5" /> Owner-Only Operations (Server Auth Required):
            </span>
          </div>
          <p className="text-[11px] text-zinc-400 pl-2">
            Deal Room • Growth OS • Payout &amp; Settlement Approvals • AI Recruiter • Media &amp; Academy Administration
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-3">
          <div className="relative">
            <Mail className="w-4 h-4 text-zinc-500 absolute left-3.5 top-3.5" />
            <input
              type="email"
              placeholder="Enter platform owner email"
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full bg-zinc-900 border border-zinc-800 focus:border-[#FFD700] rounded-xl pl-10 pr-4 py-3 text-xs text-white placeholder-zinc-500 outline-none font-mono"
            />
          </div>

          <div className="relative">
            <KeyRound className="w-4 h-4 text-zinc-500 absolute left-3.5 top-3.5" />
            <input
              type="password"
              placeholder="Enter server ADMIN_ACCESS_KEY"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full bg-zinc-900 border border-zinc-800 focus:border-[#FFD700] rounded-xl pl-10 pr-4 py-3 text-xs text-white placeholder-zinc-500 outline-none font-mono"
            />
          </div>

          {error && (
            <p className="text-xs text-red-400 font-mono text-left">{error}</p>
          )}

          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 bg-[#FFD700] hover:bg-[#e6c200] disabled:opacity-60 text-black font-bold text-xs uppercase tracking-wider rounded-xl transition flex items-center justify-center gap-2 shadow-lg shadow-[#FFD700]/20"
            >
              <Unlock className="w-4 h-4" />
              <span>{loading ? 'Verifying Server Session...' : 'Verify & Unlock Admin'}</span>
            </button>
          </div>
        </form>

        <div className="mt-6 pt-4 border-t border-zinc-800/80">
          <button
            onClick={onBackToPublic}
            className="text-xs text-zinc-400 hover:text-white font-mono flex items-center justify-center gap-2 mx-auto transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return to Public Academy &amp; Campus</span>
          </button>
        </div>
      </div>
    </div>
  );
};
export default AdminGate;
