import React, { useState } from 'react';
import { useEcosystem } from '../context/EcosystemContext';
import { useMediaRegistry } from '../context/MediaRegistryContext';
import { INITIAL_TV_CHANNELS } from '../lib/seed-tv';
import {
  Tv,
  Sparkles,
  Upload,
  Layers,
  ArrowLeft,
  CheckCircle,
  AlertTriangle,
  Link2,
  Loader2
} from 'lucide-react';

export const TVStudioPage: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const { recordInteraction } = useEcosystem();
  const { uploadVideoFile, registerExternalVideoUrl, status } = useMediaRegistry();

  const [mode, setMode] = useState<'upload' | 'url' | 'ai'>('upload');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [channelId, setChannelId] = useState(INITIAL_TV_CHANNELS[0].id);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [externalUrl, setExternalUrl] = useState('');
  const [scriptText, setScriptText] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [progressPct, setProgressPct] = useState(0);
  const [progressLabel, setProgressLabel] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [publishedTitle, setPublishedTitle] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setPublishedTitle(null);

    if (mode === 'upload') {
      if (!selectedFile) {
        setErrorMsg('Please select an MP4, WebM, MOV, or Ogg video file to upload.');
        return;
      }
      setSubmitting(true);
      const res = await uploadVideoFile({
        file: selectedFile,
        title: title.trim() || selectedFile.name.replace(/\.[^.]+$/, ''),
        subtitle: 'BAA AI TV Creator Studio Broadcast',
        description: description.trim() || 'Uploaded via BAA AI TV Creator Studio.',
        moduleOrigin: 'tv',
        channelId,
        publishImmediately: true,
        onProgress: (pct, label) => {
          setProgressPct(pct);
          setProgressLabel(label);
        }
      });
      setSubmitting(false);
      if (!res.success) {
        setErrorMsg(res.error || 'Video upload failed.');
        return;
      }
      setPublishedTitle(res.item?.title || title);
      recordInteraction({
        courseId: 'tv-creation',
        type: 'research_submit',
        promptData: `UPLOADED TV EPISODE: "${res.item?.title}" on channel ${channelId}`,
        customReward: { xp: 50, baacoin: 5 }
      });
      setTitle('');
      setDescription('');
      setSelectedFile(null);
      return;
    }

    if (mode === 'url') {
      if (!externalUrl.trim()) {
        setErrorMsg('Enter a valid hosted MP4/WebM, YouTube, or Vimeo URL.');
        return;
      }
      setSubmitting(true);
      const res = await registerExternalVideoUrl({
        url: externalUrl.trim(),
        title: title.trim() || 'BAA External Broadcast',
        subtitle: 'Verified External Broadcast',
        description: description.trim() || 'Registered via BAA AI TV Creator Studio.',
        moduleOrigin: 'tv',
        channelId,
        publishImmediately: true
      });
      setSubmitting(false);
      if (!res.success) {
        setErrorMsg(res.error || 'External URL verification failed.');
        return;
      }
      setPublishedTitle(res.item?.title || title);
      setExternalUrl('');
      setTitle('');
      return;
    }

    // Mode === 'ai': Honest provider status check — never synthesize fake MP4 streams
    if (!status.externalVideoSynthesisConfigured) {
      setErrorMsg(
        'Rendered AI Avatar MP4 video synthesis provider is not configured on this server (VIDEO_SYNTHESIS_PROVIDER_URL / VIDEO_SYNTHESIS_PROVIDER_KEY not set). Upload a real MP4 file or link a verified video URL to publish playable TV episodes.'
      );
      return;
    }
  };

  return (
    <div className="min-h-screen bg-black text-slate-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-8">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-xs font-mono text-zinc-400 hover:text-white transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to AI TV Channels</span>
        </button>

        <div className="border-b border-zinc-800 pb-6">
          <span className="text-xs font-mono text-[#00D4FF] uppercase tracking-wider font-bold flex items-center gap-1.5">
            <Tv className="w-4 h-4 text-[#00D4FF]" />
            AI TV Creator Studio
          </span>
          <h1 className="text-3xl font-heading font-black text-white mt-1">
            Upload &amp; Publish Verified TV Episodes
          </h1>
          <p className="text-xs text-zinc-400 mt-1">
            Upload real MP4/WebM broadcast files or verify external stream URLs into the central Media Registry. Every published episode immediately becomes watchable across BAA AI TV Network 24/7.
          </p>
        </div>

        {/* Mode Switcher */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <button
            type="button"
            onClick={() => {
              setMode('upload');
              setErrorMsg(null);
            }}
            className={`p-4 rounded-2xl border text-left transition flex items-center gap-3 ${
              mode === 'upload'
                ? 'bg-zinc-900 border-[#00D4FF] shadow-lg shadow-[#00D4FF]/10'
                : 'bg-zinc-950 border-zinc-800 hover:border-zinc-700'
            }`}
          >
            <div className="w-9 h-9 rounded-xl bg-[#00D4FF]/10 text-[#00D4FF] flex items-center justify-center shrink-0">
              <Upload className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-white">1. Upload Video File</h4>
              <span className="text-[10px] text-zinc-400 font-mono">Chunked MP4 / WebM + ffprobe</span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              setMode('url');
              setErrorMsg(null);
            }}
            className={`p-4 rounded-2xl border text-left transition flex items-center gap-3 ${
              mode === 'url'
                ? 'bg-zinc-900 border-[#FFD700] shadow-lg shadow-[#FFD700]/10'
                : 'bg-zinc-950 border-zinc-800 hover:border-zinc-700'
            }`}
          >
            <div className="w-9 h-9 rounded-xl bg-[#FFD700]/10 text-[#FFD700] flex items-center justify-center shrink-0">
              <Link2 className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-white">2. Verified Stream URL</h4>
              <span className="text-[10px] text-zinc-400 font-mono">YouTube / Vimeo / Hosted MP4</span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              setMode('ai');
              setErrorMsg(null);
            }}
            className={`p-4 rounded-2xl border text-left transition flex items-center gap-3 ${
              mode === 'ai'
                ? 'bg-zinc-900 border-amber-500 shadow-lg shadow-amber-500/10'
                : 'bg-zinc-950 border-zinc-800 hover:border-zinc-700'
            }`}
          >
            <div className="w-9 h-9 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-white">3. AI Video Synthesis</h4>
              <span className="text-[10px] text-zinc-400 font-mono">
                {status.externalVideoSynthesisConfigured ? 'Provider Active' : 'Provider Status Check'}
              </span>
            </div>
          </button>
        </div>

        {/* Form */}
        <div className="bg-zinc-950 rounded-3xl border border-zinc-800 p-6 sm:p-8 space-y-5 shadow-2xl">
          <form onSubmit={handleSubmit} className="space-y-4 font-mono text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-zinc-400 uppercase mb-1">Episode Title</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Sovereign Compute Infrastructure Keynote"
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2.5 text-white outline-none focus:border-[#FFD700]"
                />
              </div>

              <div>
                <label className="block text-zinc-400 uppercase mb-1">Target Channel</label>
                <select
                  value={channelId}
                  onChange={(e) => setChannelId(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2.5 text-white outline-none focus:border-[#FFD700]"
                >
                  {INITIAL_TV_CHANNELS.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-zinc-400 uppercase mb-1">Episode Description</label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Concise summary for viewers..."
                className="w-full bg-zinc-900 border border-zinc-800 rounded-xl p-3 text-white outline-none focus:border-[#FFD700] resize-none"
              />
            </div>

            {mode === 'upload' && (
              <div>
                <label className="block text-zinc-400 uppercase mb-1">Video File (MP4 / WebM / MOV)</label>
                <input
                  type="file"
                  accept="video/mp4,video/webm,video/quicktime,video/ogg"
                  onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2.5 text-zinc-200 file:mr-3 file:py-1 file:px-3 file:rounded-lg file:border-0 file:bg-[#00D4FF] file:text-black file:font-bold"
                />
              </div>
            )}

            {mode === 'url' && (
              <div>
                <label className="block text-zinc-400 uppercase mb-1">External Video URL</label>
                <input
                  type="url"
                  value={externalUrl}
                  onChange={(e) => setExternalUrl(e.target.value)}
                  placeholder="https://www.youtube.com/watch?v=... or https://.../video.mp4"
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2.5 text-white outline-none focus:border-[#FFD700]"
                />
              </div>
            )}

            {mode === 'ai' && (
              <div className="space-y-3">
                {!status.externalVideoSynthesisConfigured && (
                  <div className="p-3.5 rounded-xl bg-amber-950/30 border border-amber-500/40 text-amber-200 flex items-start gap-2.5">
                    <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <p className="font-bold">AI Avatar MP4 Renderer Not Configured</p>
                      <p className="text-zinc-300 leading-relaxed">
                        {status.externalVideoSynthesisNote} To maintain zero fake video playback, please switch to Upload Video File or Verified Stream URL to publish real watchable episodes.
                      </p>
                    </div>
                  </div>
                )}
                <div>
                  <label className="block text-zinc-400 uppercase mb-1">Broadcast Script Draft</label>
                  <textarea
                    rows={3}
                    value={scriptText}
                    onChange={(e) => setScriptText(e.target.value)}
                    placeholder="Enter script text..."
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-xl p-3 text-white outline-none focus:border-amber-400 resize-none"
                  />
                </div>
              </div>
            )}

            {submitting && mode === 'upload' && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[11px] text-cyan-300">
                  <span>{progressLabel}</span>
                  <span className="tabular-nums">{progressPct}%</span>
                </div>
                <div className="w-full h-2 bg-zinc-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#00D4FF] transition-all"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>
            )}

            {errorMsg && (
              <div className="p-3 rounded-xl bg-red-950/40 border border-red-500/40 text-red-200 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting || mode === 'ai'}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#FFD700] to-[#E5A800] disabled:opacity-50 text-black font-heading font-black text-xs uppercase tracking-widest hover:brightness-110 active:scale-95 transition shadow-lg shadow-[#FFD700]/20 flex items-center justify-center gap-2"
            >
              {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Layers className="w-4 h-4" />}
              <span>
                {mode === 'upload'
                  ? 'Upload & Verify Broadcast Episode'
                  : mode === 'url'
                  ? 'Verify URL & Publish Episode'
                  : 'External AI Video Provider Required'}
              </span>
            </button>
          </form>

          {publishedTitle && (
            <div className="p-4 rounded-xl bg-emerald-950/60 border border-emerald-500/40 text-center space-y-1">
              <CheckCircle className="w-6 h-6 text-emerald-400 mx-auto" />
              <div className="text-xs font-mono font-bold text-emerald-400">
                "{publishedTitle}" Verified &amp; Published to BAA TV Network!
              </div>
              <div className="text-[11px] text-zinc-300">
                Available immediately in AI TV Network 24/7 with byte-range streaming and poster extraction.
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
export default TVStudioPage;
