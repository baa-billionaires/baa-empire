import React, { useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  Bot,
  CheckCircle2,
  Cpu,
  Film,
  Lock,
  Play,
  Plus,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
  XCircle
} from 'lucide-react';
import { useExplainer } from '../../context/ExplainerContext';
import { useHomepageSpotlight } from '../../context/HomepageSpotlightContext';
import type {
  ExplainerCategoryId,
  ExplainerVideo,
  VideoAccessTier,
  VideoLanguageCode
} from '../../types/explainerVideo';

interface ExplainerAdminManagerProps {
  embedded?: boolean;
  onNavigate?: (page: string) => void;
}

export const ExplainerAdminManager: React.FC<ExplainerAdminManagerProps> = ({
  embedded = false,
  onNavigate
}) => {
  const {
    presenters,
    systemStatus,
    isAdminAuthenticated,
    adminAllVideos,
    adminGenerationJobs,
    adminKnowledgeFindings,
    adminQuestionLogs,
    adminProviderUsage,
    adminAllPurchases,
    refreshAdminState,
    uploadExplainerMedia,
    createExplainerVideo,
    deleteExplainerVideo,
    decideExplainerVideo,
    generateExplainerWithAI,
    runKnowledgeAudit,
    resolveKnowledgeFinding,
    openTheaterVideo
  } = useExplainer();

  const { authStatus, setupAdminPasskey, loginAdminPasskey } = useHomepageSpotlight();
  const [passkeyInput, setPasskeyInput] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [subTab, setSubTab] = useState<'library' | 'ai-create' | 'approval' | 'analytics' | 'knowledge'>('library');
  const [statusBanner, setStatusBanner] = useState<string | null>(null);

  // AI Creation form
  const [aiTopic, setAiTopic] = useState('');
  const [aiFeatureId, setAiFeatureId] = useState('uadc-lab');
  const [aiCategory, setAiCategory] = useState<ExplainerCategoryId>('feature-walkthroughs');
  const [aiPresenterId, setAiPresenterId] = useState('pres-amara-en');
  const [aiLanguage, setAiLanguage] = useState<VideoLanguageCode>('en');
  const [aiAccessTier, setAiAccessTier] = useState<VideoAccessTier>('free_explainer');
  const [aiPriceUsd, setAiPriceUsd] = useState(19);
  const [generateWav, setGenerateWav] = useState(true);
  const [aiRunning, setAiRunning] = useState(false);

  // Manual CRUD form
  const [manualTitle, setManualTitle] = useState('');
  const [manualSubtitle, setManualSubtitle] = useState('');
  const [manualScript, setManualScript] = useState('');
  const [manualFeatureId, setManualFeatureId] = useState('academy');
  const [manualThumbUrl, setManualThumbUrl] = useState('/assets/explainers/explainer_baa_intro.jpg');
  const [manualVideoUrl, setManualVideoUrl] = useState('');
  const [manualTier, setManualTier] = useState<VideoAccessTier>('free_explainer');
  const [manualPriceUsd, setManualPriceUsd] = useState(19);
  const [uploadingMedia, setUploadingMedia] = useState(false);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    const fn = authStatus.needsSetup ? setupAdminPasskey : loginAdminPasskey;
    const res = await fn(passkeyInput);
    if (!res.success) {
      setAuthError(res.error || 'Authentication failed.');
      return;
    }
    setPasskeyInput('');
    await refreshAdminState();
  };

  const handleFileUpload = async (file: File, kind: 'image' | 'video' | 'audio') => {
    setUploadingMedia(true);
    setStatusBanner(null);
    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = String(reader.result || '');
      const res = await uploadExplainerMedia(dataUrl, kind);
      setUploadingMedia(false);
      if (!res.success || !res.url) {
        setStatusBanner(res.error || 'Upload failed.');
        return;
      }
      if (kind === 'image') setManualThumbUrl(res.url);
      if (kind === 'video') setManualVideoUrl(res.url);
      setStatusBanner(`Uploaded verified ${kind} media to ${res.url}`);
    };
    reader.readAsDataURL(file);
  };

  const handleGenerateWithAI = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiTopic.trim()) return;
    setAiRunning(true);
    setStatusBanner(null);
    const res = await generateExplainerWithAI({
      topic: aiTopic.trim(),
      targetFeatureId: aiFeatureId,
      category: aiCategory,
      presenterId: aiPresenterId,
      languageCode: aiLanguage,
      accessTier: aiAccessTier,
      priceUsd: aiPriceUsd,
      generateVoiceoverAudio: generateWav
    });
    setAiRunning(false);
    if (!res.success) {
      setStatusBanner(res.error || 'AI generation failed.');
      return;
    }
    setAiTopic('');
    setStatusBanner(
      `Generated draft "${res.draftVideo?.title}" into the Admin Approval Queue (${systemStatus.externalVideoRendererConnected ? 'MP4 ready' : 'Storyboard + WAV narration ready; no external MP4 renderer configured'}).`
    );
    setSubTab('approval');
  };

  const handleManualCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualTitle.trim() || !manualScript.trim()) return;
    const res = await createExplainerVideo({
      title: manualTitle.trim(),
      subtitle: manualSubtitle.trim() || 'Institutional Explainer',
      scriptText: manualScript.trim(),
      featureIds: [manualFeatureId],
      primaryRoute: manualFeatureId,
      thumbnailUrl: manualThumbUrl,
      videoUrl: manualVideoUrl || undefined,
      accessTier: manualTier,
      priceUsd: manualTier === 'free_explainer' ? 0 : manualPriceUsd,
      status: 'pending_approval'
    });
    if (!res.success) {
      setStatusBanner(res.error || 'Could not create explainer.');
      return;
    }
    setManualTitle('');
    setManualSubtitle('');
    setManualScript('');
    setManualVideoUrl('');
    setStatusBanner('Created explainer draft and placed in Admin Approval Queue.');
  };

  if (!isAdminAuthenticated) {
    const serverReady = authStatus.envConfigured || authStatus.hasClaimedCredential || authStatus.needsSetup;
    return (
      <div className={embedded ? '' : 'max-w-xl mx-auto py-14 px-4'}>
        <div className="p-6 rounded-xl bg-[#0B101B] border border-slate-700 space-y-4">
          <div className="flex items-center gap-2.5">
            <Lock className="w-5 h-5 text-[#FFD700]" />
            <div>
              <h3 className="text-base font-bold text-white">
                Owner Sign-In · Explainer Studio Admin
              </h3>
              <p className="text-xs text-slate-400">
                {!serverReady
                  ? 'Locked until ADMIN_ACCESS_KEY and SESSION_SECRET are configured in server environment secrets.'
                  : 'Uses server-verified institutional owner credentials (shared across BAA Studios).'}
              </p>
            </div>
          </div>

          <form onSubmit={handleAuthSubmit} className="space-y-3">
            <input
              type="password"
              value={passkeyInput}
              onChange={(e) => setPasskeyInput(e.target.value)}
              placeholder="Enter server ADMIN_ACCESS_KEY"
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#07090F] border border-slate-700 text-sm text-white focus:outline-none focus:border-cyan-400"
            />
            {authError && (
              <p className="text-xs text-rose-400">{authError}</p>
            )}
            <button
              type="submit"
              className="w-full py-2.5 rounded-lg bg-[#FFD700] hover:bg-yellow-400 text-black font-bold text-xs transition"
            >
              Unlock Explainer Admin
            </button>
          </form>
        </div>
      </div>
    );
  }

  const pendingApprovalVideos = adminAllVideos.filter((v) => v.status === 'pending_approval' || v.status === 'draft');

  return (
    <div className={embedded ? 'space-y-6' : 'max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8 space-y-6'}>
      {/* Top Studio Header */}
      <div className="p-5 rounded-xl bg-[#0B101B] border border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-cyan-400">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>BAA AI EXPLAINER INTELLIGENCE ADMIN</span>
          </div>
          <h2 className="text-xl font-bold text-white mt-1">
            Video Library, AI Creation Engine, Approval Queue &amp; Knowledge Agent
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Gemini API: {systemStatus.geminiConfigured ? 'Configured' : 'Fallback Mode'} · Video Provider: {systemStatus.externalVideoRendererName}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {onNavigate && (
            <button
              type="button"
              onClick={() => onNavigate('explainer-studio')}
              className="px-3.5 py-2 rounded-lg bg-slate-900 border border-slate-700 hover:border-[#FFD700] text-xs font-semibold text-white"
            >
              View Public Studio
            </button>
          )}
          <button
            type="button"
            onClick={() => void refreshAdminState()}
            className="px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-300 hover:text-white flex items-center gap-1.5"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Refresh
          </button>
        </div>
      </div>

      {statusBanner && (
        <div className="p-3.5 rounded-lg bg-cyan-950/30 border border-cyan-500/40 text-xs text-cyan-200">
          {statusBanner}
        </div>
      )}

      {/* Sub-navigation Tabs */}
      <div className="flex flex-wrap gap-1.5 p-1.5 rounded-xl bg-[#0B101B] border border-slate-800">
        {[
          { id: 'library', label: `Library & Upload (${adminAllVideos.length})`, icon: Film },
          { id: 'ai-create', label: 'AI Creation Engine', icon: Sparkles },
          { id: 'approval', label: `Approval Queue (${pendingApprovalVideos.length})`, icon: CheckCircle2 },
          { id: 'analytics', label: 'Analytics & Provider Ledger', icon: BarChart3 },
          { id: 'knowledge', label: `AI Knowledge Agent (${adminKnowledgeFindings.filter((f) => f.status === 'pending_review').length})`, icon: Bot }
        ].map((t) => {
          const Icon = t.icon;
          const active = subTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id as typeof subTab)}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
                active ? 'bg-[#FFD700] text-black' : 'text-slate-300 hover:text-white'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: LIBRARY CRUD & UPLOAD */}
      {subTab === 'library' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form onSubmit={handleManualCreate} className="lg:col-span-5 p-5 rounded-xl bg-[#0B101B] border border-slate-800 space-y-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Plus className="w-4 h-4 text-[#FFD700]" /> Add Custom or Uploaded Explainer
            </h3>
            <input
              type="text"
              required
              value={manualTitle}
              onChange={(e) => setManualTitle(e.target.value)}
              placeholder="Video title"
              className="w-full px-3 py-2 rounded-lg bg-[#07090F] border border-slate-700 text-xs text-white"
            />
            <input
              type="text"
              value={manualSubtitle}
              onChange={(e) => setManualSubtitle(e.target.value)}
              placeholder="Subtitle / Feature walkthrough summary"
              className="w-full px-3 py-2 rounded-lg bg-[#07090F] border border-slate-700 text-xs text-white"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={manualFeatureId}
                onChange={(e) => setManualFeatureId(e.target.value)}
                placeholder="Feature route (e.g. uadc-lab)"
                className="px-3 py-2 rounded-lg bg-[#07090F] border border-slate-700 text-xs text-white"
              />
              <select
                value={manualTier}
                onChange={(e) => setManualTier(e.target.value as VideoAccessTier)}
                className="px-3 py-2 rounded-lg bg-[#07090F] border border-slate-700 text-xs text-white"
              >
                <option value="free_explainer">Free Explainer</option>
                <option value="paid_film">Paid Film (20s Preview)</option>
                <option value="paid_package">Paid Training Package</option>
              </select>
            </div>
            {manualTier !== 'free_explainer' && (
              <input
                type="number"
                min={1}
                value={manualPriceUsd}
                onChange={(e) => setManualPriceUsd(Number(e.target.value))}
                placeholder="Price (USD)"
                className="w-full px-3 py-2 rounded-lg bg-[#07090F] border border-slate-700 text-xs text-white"
              />
            )}
            <textarea
              required
              rows={4}
              value={manualScript}
              onChange={(e) => setManualScript(e.target.value)}
              placeholder="Narration script & transcript..."
              className="w-full px-3 py-2 rounded-lg bg-[#07090F] border border-slate-700 text-xs text-white"
            />

            <div className="grid grid-cols-2 gap-2 text-xs">
              <label className="p-2 rounded-lg bg-[#07090F] border border-dashed border-slate-700 hover:border-cyan-400 cursor-pointer flex items-center justify-center gap-1.5 text-slate-300">
                <Upload className="w-3.5 h-3.5" />
                <span>{uploadingMedia ? 'Uploading...' : 'Upload Thumbnail'}</span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) void handleFileUpload(f, 'image');
                  }}
                />
              </label>

              <label className="p-2 rounded-lg bg-[#07090F] border border-dashed border-slate-700 hover:border-[#FFD700] cursor-pointer flex items-center justify-center gap-1.5 text-slate-300">
                <Film className="w-3.5 h-3.5" />
                <span>{uploadingMedia ? 'Uploading...' : 'Upload MP4 / WebM'}</span>
                <input
                  type="file"
                  accept="video/mp4,video/webm"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) void handleFileUpload(f, 'video');
                  }}
                />
              </label>
            </div>

            {manualVideoUrl && (
              <p className="text-[11px] font-mono text-emerald-400 truncate">
                Attached video: {manualVideoUrl}
              </p>
            )}

            <button
              type="submit"
              className="w-full py-2.5 rounded-lg bg-[#FFD700] hover:bg-yellow-400 text-black font-bold text-xs"
            >
              Create Draft in Approval Queue
            </button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            {adminAllVideos.map((v) => (
              <div
                key={v.id}
                className="p-3.5 rounded-xl bg-[#0B101B] border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={v.thumbnailUrl}
                    alt={v.title}
                    className="w-20 h-12 object-cover rounded border border-slate-700 shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-[10px] font-mono px-1.5 py-0.5 rounded border ${
                          v.status === 'published'
                            ? 'bg-emerald-950/50 border-emerald-600 text-emerald-300'
                            : 'bg-amber-950/50 border-amber-600 text-amber-300'
                        }`}
                      >
                        {v.status}
                      </span>
                      <span className="text-[10px] font-mono text-slate-400">
                        v{v.version} · {v.isPaid ? `Paid ($${v.priceUsd})` : 'Free'}
                      </span>
                    </div>
                    <h4 className="text-xs font-bold text-white truncate mt-1">{v.title}</h4>
                    <p className="text-[11px] text-slate-400 truncate">
                      Mapped: {v.featureIds.join(', ')} · {v.analytics.plays} real plays
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => openTheaterVideo(v)}
                    className="p-2 rounded bg-slate-900 border border-slate-700 text-cyan-400 hover:text-white"
                    title="Preview video"
                  >
                    <Play className="w-3.5 h-3.5" />
                  </button>
                  {v.versions.length > 0 && (
                    <button
                      type="button"
                      onClick={() => void decideExplainerVideo(v.id, 'rollback')}
                      className="p-2 rounded bg-slate-900 border border-slate-700 text-amber-400 hover:text-white"
                      title="Rollback to previous script version"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => void deleteExplainerVideo(v.id)}
                    className="p-2 rounded bg-slate-900 border border-slate-700 text-rose-400 hover:text-white"
                    title="Delete video"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: AI VIDEO CREATION ENGINE */}
      {subTab === 'ai-create' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form onSubmit={handleGenerateWithAI} className="lg:col-span-6 p-5 rounded-xl bg-[#0B101B] border border-slate-800 space-y-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#FFD700]" /> Generate Explainer Script, Storyboard &amp; Voiceover
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Drafts a 3-scene storyboard, multi-chapter timeline, subtitles, and optional WAV narration via Gemini TTS, queued safely in Admin Approval before going live. External MP4 avatar rendering stays transparently flagged if no third-party video renderer URL is configured.
            </p>

            <input
              type="text"
              required
              value={aiTopic}
              onChange={(e) => setAiTopic(e.target.value)}
              placeholder="Topic (e.g. How Renewable Hydro GPU Nodes Cut AI Cost)"
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#07090F] border border-slate-700 text-xs text-white"
            />

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-mono text-slate-400 block mb-1">Target Feature</label>
                <select
                  value={aiFeatureId}
                  onChange={(e) => setAiFeatureId(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#07090F] border border-slate-700 text-xs text-white"
                >
                  <option value="academy">Academy (100 Courses)</option>
                  <option value="university">Africa Blockchain University</option>
                  <option value="uadc-lab">UADC Compute Lab</option>
                  <option value="solution-factory">Global Solution Factory</option>
                  <option value="marketplace">60/40 Marketplace</option>
                  <option value="ce-colony">CE ColonyV12 Lab</option>
                  <option value="m2m-ore">M2M Service Economy</option>
                  <option value="wallet">BaaCoin Wallet &amp; Utility</option>
                  <option value="deal-room">Global Deal Room</option>
                </select>
              </div>

              <div>
                <label className="text-[11px] font-mono text-slate-400 block mb-1">Category</label>
                <select
                  value={aiCategory}
                  onChange={(e) => setAiCategory(e.target.value as ExplainerCategoryId)}
                  className="w-full px-3 py-2 rounded-lg bg-[#07090F] border border-slate-700 text-xs text-white"
                >
                  <option value="feature-walkthroughs">Feature Walkthrough</option>
                  <option value="uadc-tech">UADC Technology</option>
                  <option value="academy-courses">Academy Courses</option>
                  <option value="product-demos">Product Demo</option>
                  <option value="monetization">Digital Economy &amp; Utility</option>
                  <option value="ai-presentations">Paid Documentary Film</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-mono text-slate-400 block mb-1">AI Virtual Presenter</label>
                <select
                  value={aiPresenterId}
                  onChange={(e) => {
                    setAiPresenterId(e.target.value);
                    const p = presenters.find((item) => item.id === e.target.value);
                    if (p) setAiLanguage(p.languageCode);
                  }}
                  className="w-full px-3 py-2 rounded-lg bg-[#07090F] border border-slate-700 text-xs text-white"
                >
                  {presenters.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.languageLabel})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[11px] font-mono text-slate-400 block mb-1">Monetization Tier</label>
                <select
                  value={aiAccessTier}
                  onChange={(e) => setAiAccessTier(e.target.value as VideoAccessTier)}
                  className="w-full px-3 py-2 rounded-lg bg-[#07090F] border border-slate-700 text-xs text-white"
                >
                  <option value="free_explainer">Free Explainer</option>
                  <option value="paid_film">Paid Documentary (20s Preview)</option>
                  <option value="paid_package">Paid Training Package</option>
                </select>
              </div>
            </div>

            {aiAccessTier !== 'free_explainer' && (
              <div>
                <label className="text-[11px] font-mono text-slate-400 block mb-1">Price (USD Base)</label>
                <input
                  type="number"
                  min={1}
                  value={aiPriceUsd}
                  onChange={(e) => setAiPriceUsd(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-lg bg-[#07090F] border border-slate-700 text-xs text-white"
                />
              </div>
            )}

            <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={generateWav}
                onChange={(e) => setGenerateWav(e.target.checked)}
                className="accent-[#FFD700]"
              />
              <span>Synthesize WAV voiceover narration via Gemini 3.8 Flash Lite TTS</span>
            </label>

            <button
              type="submit"
              disabled={aiRunning}
              className="w-full py-2.5 rounded-lg bg-[#FFD700] hover:bg-yellow-400 disabled:opacity-50 text-black font-bold text-xs transition"
            >
              {aiRunning ? 'Generating Script, Storyboard & WAV Audio...' : 'Generate Explainer Draft'}
            </button>
          </form>

          <div className="lg:col-span-6 p-5 rounded-xl bg-[#0B101B] border border-slate-800 space-y-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Cpu className="w-4 h-4 text-cyan-400" /> Recent Generation Jobs
            </h3>
            {adminGenerationJobs.length === 0 ? (
              <p className="text-xs text-slate-400">
                No generation jobs recorded yet. Run the AI Creation Engine on the left to queue your first storyboard + WAV explainer draft.
              </p>
            ) : (
              <div className="space-y-2.5 max-h-[420px] overflow-y-auto">
                {adminGenerationJobs.map((job) => (
                  <div key={job.id} className="p-3 rounded-lg bg-[#080C15] border border-slate-800 space-y-1 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-white">{job.topic}</span>
                      <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-emerald-950/50 text-emerald-300 border border-emerald-700/50">
                        {job.status}
                      </span>
                    </div>
                    <p className="text-[11px] font-mono text-slate-400">
                      {job.providerUsed} · Render: {job.videoRenderStatus}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: MANDATORY ADMIN APPROVAL QUEUE */}
      {subTab === 'approval' && (
        <div className="space-y-3">
          {pendingApprovalVideos.length === 0 ? (
            <div className="p-8 rounded-xl bg-[#0B101B] border border-slate-800 text-center text-xs text-slate-400">
              Approval queue is clear. All newly generated AI explainers arrive here for human sign-off before publishing.
            </div>
          ) : (
            pendingApprovalVideos.map((v) => (
              <div key={v.id} className="p-4 rounded-xl bg-[#0B101B] border border-amber-500/40 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2 text-[11px] font-mono">
                    <span className="px-2 py-0.5 rounded bg-amber-950/60 text-amber-300 border border-amber-600/60">
                      Pending Admin Approval
                    </span>
                    <span className="text-slate-400">Feature: {v.featureIds.join(', ')}</span>
                  </div>
                  <h4 className="text-sm font-bold text-white">{v.title}</h4>
                  <p className="text-xs text-slate-300 line-clamp-2">{v.scriptText}</p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => openTheaterVideo(v)}
                    className="px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-200 hover:border-cyan-400"
                  >
                    Preview
                  </button>
                  <button
                    type="button"
                    onClick={() => void decideExplainerVideo(v.id, 'approve_publish')}
                    className="px-3.5 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs flex items-center gap-1"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" /> Approve &amp; Publish
                  </button>
                  <button
                    type="button"
                    onClick={() => void decideExplainerVideo(v.id, 'reject')}
                    className="px-3 py-2 rounded-lg bg-rose-950/50 border border-rose-700/60 text-rose-200 text-xs flex items-center gap-1"
                  >
                    <XCircle className="w-3.5 h-3.5" /> Reject
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB 4: GENUINE RECORDED ANALYTICS & PROVIDER USAGE */}
      {subTab === 'analytics' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="p-5 rounded-xl bg-[#0B101B] border border-slate-800 space-y-3">
            <h3 className="text-sm font-bold text-white">Recorded Playback Telemetry (Zero Synthetic Data)</h3>
            <div className="space-y-2 max-h-96 overflow-y-auto tabular-nums">
              {adminAllVideos.map((v) => (
                <div key={v.id} className="p-3 rounded-lg bg-[#080C15] border border-slate-800 flex items-center justify-between gap-2 text-xs">
                  <span className="text-white truncate">{v.title}</span>
                  <span className="font-mono text-cyan-400 shrink-0">
                    {v.analytics.plays} plays · {v.analytics.completions} done · {v.analytics.totalWatchSeconds}s
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <div className="p-5 rounded-xl bg-[#0B101B] border border-slate-800 space-y-3">
              <h3 className="text-sm font-bold text-white">Unanswered / Companion Question Log ({adminQuestionLogs.length})</h3>
              <div className="space-y-2 max-h-44 overflow-y-auto text-xs">
                {adminQuestionLogs.length === 0 ? (
                  <p className="text-slate-400">No learner companion queries logged yet.</p>
                ) : (
                  adminQuestionLogs.slice(0, 12).map((q) => (
                    <div key={q.id} className="p-2.5 rounded bg-[#080C15] border border-slate-800">
                      <div className="flex justify-between text-[10px] font-mono">
                        <span className={q.answered ? 'text-emerald-400' : 'text-amber-400'}>
                          {q.answered ? 'Answered' : 'Needs Curriculum Review'}
                        </span>
                        <span className="text-slate-500">{q.videoTitle.slice(0, 32)}</span>
                      </div>
                      <p className="text-slate-200 mt-1">{q.question}</p>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="p-5 rounded-xl bg-[#0B101B] border border-slate-800 space-y-3">
              <h3 className="text-sm font-bold text-white">
                Provider Calls ({adminProviderUsage.length}) &amp; Paid Unlocks ({adminAllPurchases.length})
              </h3>
              <div className="space-y-2 max-h-44 overflow-y-auto text-xs font-mono">
                {adminAllPurchases.map((p) => (
                  <div key={p.id} className="p-2 rounded bg-[#080C15] border border-emerald-900/50 text-emerald-300 flex justify-between">
                    <span className="truncate">{p.title}</span>
                    <span>{p.amountPaid} {p.currency}</span>
                  </div>
                ))}
                {adminProviderUsage.map((u) => (
                  <div key={u.id} className="p-2 rounded bg-[#080C15] border border-slate-800 text-slate-300 flex justify-between">
                    <span className="truncate">{u.provider} · {u.operation}</span>
                    <span className={u.status === 'succeeded' ? 'text-cyan-400' : 'text-rose-400'}>{u.status}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: AI VIDEO KNOWLEDGE AGENT */}
      {subTab === 'knowledge' && (
        <div className="space-y-4">
          <div className="p-5 rounded-xl bg-[#0B101B] border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Bot className="w-4 h-4 text-cyan-400" /> AI Video Knowledge Consistency Agent
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Compares published explainer scripts and risk disclosures against approved feature documentation versions. Proposed script patches always require explicit admin approval and never overwrite live explainers automatically.
              </p>
            </div>
            <button
              type="button"
              onClick={() => void runKnowledgeAudit()}
              className="px-4 py-2.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-black font-bold text-xs shrink-0"
            >
              Run Consistency Audit Now
            </button>
          </div>

          <div className="space-y-3">
            {adminKnowledgeFindings.map((finding) => (
              <div key={finding.id} className="p-4 rounded-xl bg-[#0B101B] border border-slate-800 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {finding.severity === 'aligned' ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    ) : (
                      <AlertTriangle className="w-4 h-4 text-amber-400" />
                    )}
                    <span className="text-xs font-bold text-white">{finding.videoTitle}</span>
                  </div>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-slate-300">
                    {finding.severity} · {finding.status}
                  </span>
                </div>
                <p className="text-xs text-slate-300">{finding.summary}</p>
                {finding.proposedScriptPatch && finding.status === 'pending_review' && (
                  <div className="p-3 rounded bg-[#080C15] border border-slate-800 space-y-2">
                    <p className="text-[11px] font-mono text-amber-300">Proposed Script Revision Draft:</p>
                    <p className="text-xs text-slate-300 whitespace-pre-wrap">{finding.proposedScriptPatch}</p>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => void resolveKnowledgeFinding(finding.id, 'apply_draft')}
                        className="px-3 py-1.5 rounded bg-[#FFD700] text-black text-xs font-bold"
                      >
                        Send Draft to Approval Queue
                      </button>
                      <button
                        type="button"
                        onClick={() => void resolveKnowledgeFinding(finding.id, 'dismiss')}
                        className="px-3 py-1.5 rounded bg-slate-900 border border-slate-700 text-xs text-slate-300"
                      >
                        Dismiss
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
