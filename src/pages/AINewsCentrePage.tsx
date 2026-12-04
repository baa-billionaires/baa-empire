import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  Cpu,
  ExternalLink,
  Flame,
  Globe2,
  Newspaper,
  Search,
  Share2,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles
} from 'lucide-react';
import { useHomepageSpotlight } from '../context/HomepageSpotlightContext';
import type { NewsCategory, NewsSectionTag, SpotlightNewsStory } from '../types/homepageSpotlight';

interface AINewsCentrePageProps {
  onNavigate: (page: string) => void;
}

const CATEGORIES: Array<'All' | NewsCategory> = [
  'All',
  'AI',
  'Blockchain',
  'Africa',
  'Education',
  'Business',
  'Innovation',
  'UADC',
  'BAA Announcement'
];

const SECTION_META: Array<{
  tag: NewsSectionTag;
  title: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    tag: 'featured',
    title: 'Featured Stories',
    subtitle: 'Priority announcements and flagship institution highlights.',
    icon: Sparkles
  },
  {
    tag: 'latest',
    title: 'Latest Updates',
    subtitle: 'Recently verified ecosystem updates and global technology coverage.',
    icon: Newspaper
  },
  {
    tag: 'trending',
    title: 'Trending Innovations',
    subtitle: 'High-impact breakthroughs in solution engineering and autonomous agents.',
    icon: Flame
  },
  {
    tag: 'africa',
    title: 'Africa Technology Spotlight',
    subtitle: 'Continental digital infrastructure, local AI hardware, and university initiatives.',
    icon: Globe2
  },
  {
    tag: 'uadc',
    title: 'UADC News & Announcements',
    subtitle: 'Distributed compute clusters, renewable power grids, and operator updates.',
    icon: Cpu
  }
];

function isSafeExternalUrl(url?: string): boolean {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export const AINewsCentrePage: React.FC<AINewsCentrePageProps> = ({ onNavigate }) => {
  const {
    newsStories,
    selectedNewsArticleId,
    setSelectedNewsArticleId
  } = useHomepageSpotlight();

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<'All' | NewsCategory>('All');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const selectedArticle = useMemo(
    () => newsStories.find((s) => s.id === selectedNewsArticleId) || null,
    [newsStories, selectedNewsArticleId]
  );

  const filteredStories = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return newsStories.filter((story) => {
      if (selectedCategory !== 'All' && story.category !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      return (
        story.headline.toLowerCase().includes(q) ||
        story.summary.toLowerCase().includes(q) ||
        story.sourceName.toLowerCase().includes(q) ||
        story.category.toLowerCase().includes(q)
      );
    });
  }, [newsStories, searchQuery, selectedCategory]);

  const handleShareStory = async (story: SpotlightNewsStory) => {
    const shareUrl = `${window.location.origin}/#news-centre`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: story.headline,
          text: story.summary,
          url: story.sourceUrl && isSafeExternalUrl(story.sourceUrl) ? story.sourceUrl : shareUrl
        });
        return;
      } catch {
        // User canceled share or unsupported context; fall through to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(`${story.headline} — ${story.sourceName} (${story.publishedDate})`);
      setCopiedId(story.id);
      setTimeout(() => setCopiedId(null), 2200);
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <div className="min-h-screen bg-[#07090F] text-slate-100 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-10">
        {/* Top Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-[#1A2233] pb-8">
          <div className="space-y-2 max-w-3xl">
            <div className="flex items-center gap-2 text-xs font-medium text-[#38BDF8]">
              <Newspaper className="w-4 h-4" />
              <span>BAA AI News Centre · Verified Editorial Feed</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-heading font-bold text-white tracking-tight">
              Global AI, Blockchain &amp; Innovation Spotlight
            </h1>
            <p className="text-sm text-slate-400 leading-relaxed">
              Verified institutional announcements from Billionaires AI Academy alongside source-checked global AI, blockchain, and African technology stories.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="px-4 py-2.5 rounded-xl bg-[#0E131F] border border-[#243047] hover:border-slate-400 text-xs font-semibold text-slate-200 flex items-center gap-1.5 transition cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Homepage</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('banner-spotlight-admin')}
              className="px-4 py-2.5 rounded-xl bg-[#FFD700] hover:bg-[#F3C200] text-[#07090F] text-xs font-heading font-bold flex items-center gap-1.5 transition cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Editorial &amp; Banner Studio</span>
            </button>
          </div>
        </div>

        {/* Full Article Reader View (when a headline or card is opened) */}
        {selectedArticle && (
          <article className="rounded-2xl bg-[#0E131F] border border-[#2A3752] overflow-hidden">
            {selectedArticle.imageUrl && (
              <div className="relative h-64 sm:h-80 w-full bg-[#050811] border-b border-[#1E273B]">
                <img
                  src={selectedArticle.imageUrl}
                  alt={selectedArticle.headline}
                  className="w-full h-full object-cover object-center"
                />
              </div>
            )}

            <div className="p-6 sm:p-8 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span
                    className={`px-2.5 py-1 rounded border font-semibold ${
                      selectedArticle.storyKind === 'baa_announcement'
                        ? 'bg-[#FFD700]/10 text-[#FFD700] border-[#FFD700]/40'
                        : 'bg-[#38BDF8]/10 text-[#38BDF8] border-[#38BDF8]/40'
                    }`}
                  >
                    {selectedArticle.storyKind === 'baa_announcement'
                      ? 'BAA Institutional Announcement'
                      : 'Verified External News'}
                  </span>
                  <span className="px-2.5 py-1 rounded bg-[#131B2E] border border-[#243047] text-slate-300 font-medium">
                    {selectedArticle.category}
                  </span>
                  <span className="flex items-center gap-1.5 text-slate-400 tabular-nums">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>{selectedArticle.publishedDate}</span>
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedNewsArticleId(null)}
                  className="text-xs font-semibold text-slate-400 hover:text-white transition cursor-pointer"
                >
                  Close Reader
                </button>
              </div>

              <div className="space-y-3">
                <h2 className="text-2xl sm:text-3xl font-heading font-bold text-white leading-tight">
                  {selectedArticle.headline}
                </h2>
                <p className="text-base text-slate-200 leading-relaxed font-medium">
                  {selectedArticle.summary}
                </p>
                <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-line">
                  {selectedArticle.fullContent}
                </p>
              </div>

              {/* Source & Verification Strip */}
              <div className="p-4 rounded-xl bg-[#090D16] border border-[#1B2436] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400">
                    <ShieldCheck className="w-4 h-4" />
                    <span>
                      Source: {selectedArticle.sourceName}
                      {selectedArticle.aiVerification?.sourceVerified ? ' (Source Verified)' : ''}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400">
                    {selectedArticle.aiVerification?.recommendationNote ||
                      'Reviewed against editorial publication standards.'}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  {isSafeExternalUrl(selectedArticle.sourceUrl) && (
                    <a
                      href={selectedArticle.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-2 rounded-xl bg-[#38BDF8] hover:bg-[#1FAEEB] text-[#07090F] text-xs font-heading font-bold flex items-center gap-1.5 transition"
                    >
                      <span>Read Original Source</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}

                  {selectedArticle.internalRoute && (
                    <button
                      type="button"
                      onClick={() => onNavigate(selectedArticle.internalRoute as string)}
                      className="px-4 py-2 rounded-xl bg-[#FFD700] hover:bg-[#F3C200] text-[#07090F] text-xs font-heading font-bold flex items-center gap-1.5 transition cursor-pointer"
                    >
                      <span>{selectedArticle.internalActionLabel || 'Open Workspace'}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => void handleShareStory(selectedArticle)}
                    className="px-3.5 py-2 rounded-xl bg-[#131B2E] border border-[#243047] hover:border-slate-400 text-xs font-semibold text-slate-200 flex items-center gap-1.5 transition cursor-pointer"
                  >
                    {copiedId === selectedArticle.id ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Copied Link</span>
                      </>
                    ) : (
                      <>
                        <Share2 className="w-3.5 h-3.5" />
                        <span>Share</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </article>
        )}

        {/* Search & Category Filter Controls */}
        <div className="p-4 sm:p-5 rounded-2xl bg-[#0A0E17] border border-[#1B2436] space-y-4">
          <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
            <div className="relative flex-1 max-w-xl">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search AI headlines, sources, UADC updates, or topics..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#07090F] border border-[#222D44] focus:border-[#FFD700] text-sm text-white placeholder:text-slate-500 outline-none"
              />
            </div>

            <div className="text-xs text-slate-400 tabular-nums">
              Showing {filteredStories.length} published {filteredStories.length === 1 ? 'story' : 'stories'}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {CATEGORIES.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                    active
                      ? 'bg-[#FFD700] text-[#07090F]'
                      : 'bg-[#0E131F] border border-[#1E273B] text-slate-300 hover:text-white hover:border-[#303E5C]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* Categorized Sections or Filtered Grid */}
        {filteredStories.length === 0 ? (
          <div className="p-12 rounded-2xl bg-[#0E131F] border border-[#1E273B] text-center space-y-3">
            <Newspaper className="w-10 h-10 text-slate-500 mx-auto" />
            <h2 className="text-lg font-heading font-bold text-white">No Matching Stories Found</h2>
            <p className="text-sm text-slate-400 max-w-md mx-auto">
              Clear your search filter or ask an administrator to publish new verified briefings in the Editorial Studio.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('All');
              }}
              className="px-4 py-2 rounded-xl bg-[#FFD700] text-[#07090F] text-xs font-heading font-bold cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : searchQuery.trim() || selectedCategory !== 'All' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredStories.map((story) => (
              <NewsStoryCard
                key={story.id}
                story={story}
                isSelected={selectedArticle?.id === story.id}
                onSelect={() => {
                  setSelectedNewsArticleId(story.id);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            ))}
          </div>
        ) : (
          <div className="space-y-12">
            {SECTION_META.map((section) => {
              const items = filteredStories.filter((s) => s.sectionTag === section.tag);
              if (items.length === 0) return null;
              const Icon = section.icon;

              return (
                <section key={section.tag} className="space-y-4">
                  <div className="flex items-center justify-between gap-4 border-b border-[#182032] pb-3">
                    <div>
                      <div className="flex items-center gap-2 text-base sm:text-lg font-heading font-bold text-white">
                        <Icon className="w-4 h-4 text-[#FFD700]" />
                        <h2>{section.title}</h2>
                      </div>
                      <p className="text-xs text-slate-400 mt-0.5">{section.subtitle}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {items.map((story) => (
                      <NewsStoryCard
                        key={story.id}
                        story={story}
                        isSelected={selectedArticle?.id === story.id}
                        onSelect={() => {
                          setSelectedNewsArticleId(story.id);
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                      />
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

interface NewsStoryCardProps {
  story: SpotlightNewsStory;
  isSelected: boolean;
  onSelect: () => void;
}

const NewsStoryCard: React.FC<NewsStoryCardProps> = ({ story, isSelected, onSelect }) => {
  const isBaa = story.storyKind === 'baa_announcement';

  return (
    <button
      type="button"
      onClick={onSelect}
      className={`group text-left rounded-2xl bg-[#0E131F] border overflow-hidden transition flex flex-col justify-between cursor-pointer ${
        isSelected
          ? 'border-[#FFD700]'
          : 'border-[#1E273B] hover:border-[#FFD700]/60'
      }`}
    >
      {story.imageUrl && (
        <div className="h-44 w-full overflow-hidden bg-[#07090F] border-b border-[#182032]">
          <img
            src={story.imageUrl}
            alt={story.headline}
            loading="lazy"
            className="w-full h-full object-cover object-center group-hover:scale-[1.03] transition-transform duration-300"
          />
        </div>
      )}

      <div className="p-5 flex-1 flex flex-col justify-between gap-4 w-full">
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
            <span
              className={`px-2 py-0.5 rounded border font-semibold ${
                isBaa
                  ? 'bg-[#FFD700]/10 text-[#FFD700] border-[#FFD700]/30'
                  : 'bg-[#38BDF8]/10 text-[#38BDF8] border-[#38BDF8]/30'
              }`}
            >
              {isBaa ? 'BAA Announcement' : 'External News'}
            </span>
            <span className="text-slate-400">{story.category}</span>
          </div>

          <h3 className="text-base font-heading font-bold text-white group-hover:text-[#FFD700] transition leading-snug">
            {story.headline}
          </h3>

          <p className="text-xs text-slate-400 leading-relaxed line-clamp-3">
            {story.summary}
          </p>
        </div>

        <div className="pt-3 border-t border-[#182032] flex items-center justify-between gap-2 text-[11px] text-slate-400 tabular-nums">
          <span className="flex items-center gap-1 truncate">
            {story.aiVerification?.sourceVerified && (
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            )}
            <span className="truncate">{story.sourceName}</span>
          </span>
          <span className="shrink-0">{story.publishedDate}</span>
        </div>
      </div>
    </button>
  );
};

export default AINewsCentrePage;
