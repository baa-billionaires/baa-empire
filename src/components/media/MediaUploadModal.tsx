import React, { useState } from 'react';
import { CheckCircle2, Film, Link2, Loader2, Upload, X, AlertCircle } from 'lucide-react';
import { useMediaRegistry } from '../../context/MediaRegistryContext';
import type { MediaModuleOrigin, MediaRegistryItem } from '../../types/mediaRegistry';

interface MediaUploadModalProps {
  defaultModuleOrigin?: MediaModuleOrigin;
  defaultDealId?: string;
  defaultChannelId?: string;
  defaultCourseId?: string;
  publishImmediately?: boolean;
  onClose: () => void;
  onUploaded?: (item: MediaRegistryItem) => void;
}

export const MediaUploadModal: React.FC<MediaUploadModalProps> = ({
  defaultModuleOrigin = 'creator',
  defaultDealId,
  defaultChannelId,
  defaultCourseId,
  publishImmediately = true,
  onClose,
  onUploaded
}) => {
  const { uploadVideoFile, registerExternalVideoUrl } = useMediaRegistry();
  const [tab, setTab] = useState<'file' | 'url'>('file');
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [description, setDescription] = useState('');
  const [moduleOrigin, setModuleOrigin] = useState<MediaModuleOrigin>(defaultModuleOrigin);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [externalUrl, setExternalUrl] = useState('');
  const [isLive, setIsLive] = useState(false);

  const [progressPct, setProgressPct] = useState(0);
  const [stageLabel, setStageLabel] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [createdItem, setCreatedItem] = useState<MediaRegistryItem | null>(null);

  const handleSubmitFile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) {
      setErrorMsg('Choose a valid MP4, WebM, MOV, or Ogg video file.');
      return;
    }
    setSubmitting(true);
    setErrorMsg(null);
    setProgressPct(2);
    const res = await uploadVideoFile({
      file: selectedFile,
      title: title.trim() || selectedFile.name.replace(/\.[^.]+$/, ''),
      subtitle: subtitle.trim(),
      description: description.trim(),
      moduleOrigin,
      dealId: defaultDealId,
      channelId: defaultChannelId,
      courseId: defaultCourseId,
      publishImmediately,
      onProgress: (pct, label) => {
        setProgressPct(pct);
        setStageLabel(label);
      }
    });
    setSubmitting(false);
    if (!res.success || !res.item) {
      setErrorMsg(res.error || 'Video upload failed.');
      return;
    }
    setCreatedItem(res.item);
    onUploaded?.(res.item);
  };

  const handleSubmitUrl = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!externalUrl.trim()) {
      setErrorMsg('Enter an external video, YouTube, Vimeo, or live stream URL.');
      return;
    }
    setSubmitting(true);
    setErrorMsg(null);
    const res = await registerExternalVideoUrl({
      url: externalUrl.trim(),
      title: title.trim() || 'Linked Video Presentation',
      subtitle: subtitle.trim(),
      description: description.trim(),
      moduleOrigin,
      isLive,
      dealId: defaultDealId,
      channelId: defaultChannelId,
      courseId: defaultCourseId,
      publishImmediately
    });
    setSubmitting(false);
    if (!res.success || !res.item) {
      setErrorMsg(res.error || 'External link verification failed.');
      return;
    }
    setCreatedItem(res.item);
    onUploaded?.(res.item);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-lg bg-[#0A1120] border border-slate-700 rounded-xl shadow-2xl overflow-hidden">
        <div className="px-5 py-3.5 bg-[#060B15] border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Film className="w-4 h-4 text-[#D4AF37]" />
            <h3 className="text-sm font-bold text-white">Upload or Link Platform Video</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {/* Source Mode Switcher */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                setTab('file');
                setErrorMsg(null);
              }}
              className={`px-3 py-2 rounded-lg text-xs font-semibold border flex items-center justify-center gap-1.5 transition ${
                tab === 'file'
                  ? 'bg-[#D4AF37] text-slate-950 border-[#D4AF37]'
                  : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-slate-600'
              }`}
            >
              <Upload className="w-3.5 h-3.5" /> Upload Video File
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('url');
                setErrorMsg(null);
              }}
              className={`px-3 py-2 rounded-lg text-xs font-semibold border flex items-center justify-center gap-1.5 transition ${
                tab === 'url'
                  ? 'bg-[#D4AF37] text-slate-950 border-[#D4AF37]'
                  : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-slate-600'
              }`}
            >
              <Link2 className="w-3.5 h-3.5" /> External URL / Embed
            </button>
          </div>

          {createdItem ? (
            <div className="p-4 rounded-xl bg-emerald-950/40 border border-emerald-500/40 space-y-2 text-center">
              <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto" />
              <h4 className="text-sm font-bold text-white">{createdItem.title}</h4>
              <p className="text-xs text-slate-300">
                Status: <strong className="text-emerald-300 uppercase">{createdItem.processingStatus}</strong> · Approval:{' '}
                <strong className="text-cyan-300 uppercase">{createdItem.approvalStatus}</strong>
              </p>
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-lg bg-[#D4AF37] text-slate-950 text-xs font-bold mt-2"
              >
                Done
              </button>
            </div>
          ) : (
            <form onSubmit={tab === 'file' ? handleSubmitFile : handleSubmitUrl} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-400 font-mono uppercase mb-1">Video Title</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Executive Pitch Walkthrough or Masterclass Lesson"
                  className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white outline-none focus:border-[#D4AF37]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 font-mono uppercase mb-1">Subtitle / Context</label>
                  <input
                    type="text"
                    value={subtitle}
                    onChange={(e) => setSubtitle(e.target.value)}
                    placeholder="Short deck or course summary"
                    className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white outline-none focus:border-[#D4AF37]"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-mono uppercase mb-1">Target Module</label>
                  <select
                    value={moduleOrigin}
                    onChange={(e) => setModuleOrigin(e.target.value as MediaModuleOrigin)}
                    className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white outline-none focus:border-[#D4AF37]"
                  >
                    <option value="creator">BAA Video Studio / Creator</option>
                    <option value="deal_room">BAA Deal Room Presentation</option>
                    <option value="academy">Academy Course Lesson</option>
                    <option value="tv">AI TV Network Episode</option>
                    <option value="uadc">UADC Infrastructure Demo</option>
                    <option value="solution_factory">Solution Factory Pitch</option>
                    <option value="explainer">Platform Explainer</option>
                    <option value="library">Library Film</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-400 font-mono uppercase mb-1">Description</label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Brief overview for search & discovery..."
                  className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white outline-none focus:border-[#D4AF37] resize-none"
                />
              </div>

              {tab === 'file' ? (
                <div>
                  <label className="block text-slate-400 font-mono uppercase mb-1">
                    Video Binary (MP4, WebM, MOV, Ogg · up to 500MB)
                  </label>
                  <input
                    type="file"
                    accept="video/mp4,video/webm,video/ogg,video/quicktime,.mp4,.webm,.mov,.ogv"
                    onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                    className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-slate-300 file:mr-3 file:py-1 file:px-3 file:rounded file:border-0 file:bg-[#D4AF37] file:text-slate-950 file:font-bold"
                  />
                  {selectedFile && (
                    <p className="text-[11px] text-cyan-300 font-mono mt-1">
                      Selected: {selectedFile.name} ({(selectedFile.size / (1024 * 1024)).toFixed(2)} MB)
                    </p>
                  )}
                </div>
              ) : (
                <div className="space-y-2.5">
                  <div>
                    <label className="block text-slate-400 font-mono uppercase mb-1">
                      Video / YouTube / Vimeo / Stream URL
                    </label>
                    <input
                      type="url"
                      required
                      value={externalUrl}
                      onChange={(e) => setExternalUrl(e.target.value)}
                      placeholder="https://... (MP4, WebM, YouTube, or Vimeo URL)"
                      className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white outline-none focus:border-[#D4AF37]"
                    />
                  </div>
                  <label className="flex items-center gap-2 text-slate-300">
                    <input
                      type="checkbox"
                      checked={isLive}
                      onChange={(e) => setIsLive(e.target.checked)}
                      className="rounded accent-[#D4AF37]"
                    />
                    <span>Mark as Live Stream source</span>
                  </label>
                </div>
              )}

              {submitting && (
                <div className="space-y-1.5 p-3 rounded-lg bg-slate-900 border border-slate-700">
                  <div className="flex items-center justify-between text-[11px] font-mono text-cyan-300">
                    <span className="flex items-center gap-1.5">
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      {stageLabel || 'Verifying & saving...'}
                    </span>
                    {tab === 'file' && <span>{progressPct}%</span>}
                  </div>
                  {tab === 'file' && (
                    <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#D4AF37] transition-all duration-200"
                        style={{ width: `${progressPct}%` }}
                      />
                    </div>
                  )}
                </div>
              )}

              {errorMsg && (
                <div className="p-2.5 rounded-lg bg-red-950/60 border border-red-500/50 text-red-200 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 rounded-lg bg-[#D4AF37] hover:bg-amber-300 disabled:opacity-50 text-slate-950 font-bold"
                >
                  {submitting ? 'Processing...' : tab === 'file' ? 'Upload & Verify Video' : 'Verify & Register URL'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
