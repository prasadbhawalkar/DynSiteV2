import React, { useState } from 'react';
import {
  Calendar,
  Clock,
  MapPin,
  ChevronDown,
  Share2,
  Check,
  Repeat,
  ArrowRight,
  Compass,
  BookOpen,
  Sparkles,
  Image as ImageIcon,
  Mail,
  Users,
  Heart,
} from 'lucide-react';

interface SunriseGroupLayoutsProps {
  layout: 'quick_links' | 'programs' | 'courses' | 'followup_banner';
  entries: Array<{ child: any; originalIdx: number }>;
  onNavigate?: (target: string) => void;
  groupId?: string;
}

const pickQuickIcon = (title: string, tags: string[] = []) => {
  const hay = `${title} ${tags.join(' ')}`.toLowerCase();
  if (hay.includes('course') || hay.includes('date') || hay.includes('schedule') || hay.includes('upcoming')) return Calendar;
  if (hay.includes('knowledge') || hay.includes('book') || hay.includes('sheet') || hay.includes('read')) return BookOpen;
  if (hay.includes('gallery') || hay.includes('photo') || hay.includes('video') || hay.includes('media')) return ImageIcon;
  if (hay.includes('teacher') || hay.includes('about') || hay.includes('team')) return Users;
  if (hay.includes('enquire') || hay.includes('contact') || hay.includes('mail')) return Mail;
  if (hay.includes('gurudev') || hay.includes('meditat') || hay.includes('breath') || hay.includes('peace')) return Heart;
  if (hay.includes('program') || hay.includes('workshop')) return Sparkles;
  return Compass;
};

const formatDateBox = (dateStr?: string, fallbackTag?: string, idx: number = 0) => {
  if (dateStr) {
    const d = new Date(dateStr);
    if (!isNaN(d.getTime())) {
      return {
        month: d.toLocaleDateString('en-US', { month: 'short' }).toUpperCase(),
        day: String(d.getDate()).padStart(2, '0'),
      };
    }
  }
  if (fallbackTag) {
    const m = fallbackTag.match(/([A-Za-z]{3,})\s+(\d{1,2})/);
    if (m) {
      return { month: m[1].slice(0, 3).toUpperCase(), day: m[2].padStart(2, '0') };
    }
  }
  return { month: 'BATCH', day: String(idx + 1).padStart(2, '0') };
};

export const SunriseGroupLayouts: React.FC<SunriseGroupLayoutsProps> = ({
  layout,
  entries,
  onNavigate,
  groupId,
}) => {
  const [expandedCourses, setExpandedCourses] = useState<Record<number, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const items = entries
    .filter((e) => e.child?.type === 'item' && e.child?.item)
    .map((e) => ({ item: e.child.item, originalIdx: e.originalIdx }));

  if (items.length === 0) {
    return (
      <div className="max-w-[1200px] mx-auto px-[18px] md:px-10 my-6">
        <div className="rounded-[20px] border-[1.5px] border-dashed border-[#9C8B79] p-10 text-center text-[#6B5D52] text-sm font-medium">
          Nothing upcoming matching this filter.
        </div>
      </div>
    );
  }

  const handleAction = (url?: string) => {
    if (!url) return;
    if (onNavigate) {
      onNavigate(url);
    } else if (url.startsWith('#')) {
      const target = document.getElementById(url.slice(1));
      target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  if (layout === 'quick_links') {
    return (
      <div
        id={groupId}
        className="max-w-[1200px] mx-auto px-[18px] md:px-10 my-6 grid grid-cols-2 sm:grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-4"
      >
        {items.map(({ item, originalIdx }) => {
          const parts = (item.content || '').split('|').map((s: string) => s.trim());
          const title = parts[0] || item.ctaLabel || 'Explore';
          const subtitle = parts[1] || item.ctaLabel || (item.tags || []).join(' · ');
          const Icon = pickQuickIcon(title, item.tags);
          const targetUrl = item.ctaUrl || '#';

          return (
            <button
              key={`ql-${item.id || originalIdx}`}
              type="button"
              onClick={() => handleAction(targetUrl)}
              className="group bg-white rounded-[16px] border border-[#F2E4D0] p-4 sm:p-5 flex items-start gap-3.5 text-left shadow-[0_10px_30px_rgba(74,51,38,0.06)] hover:shadow-[0_14px_34px_rgba(74,51,38,0.09)] hover:-translate-y-0.5 transition-all cursor-pointer min-w-0"
            >
              <div className="w-10 h-10 rounded-[10px] bg-[#FFE2B0] text-[#B04F06] flex items-center justify-center shrink-0">
                <Icon className="w-5 h-5" strokeWidth={2.1} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="font-sunrise-serif font-semibold text-[16px] sm:text-[17px] text-[#3A2A1E] leading-snug group-hover:text-[#C2560F] transition-colors">
                  {title}
                </div>
                {subtitle && subtitle !== title && (
                  <div className="text-[13px] text-[#6B5D52] mt-1 leading-snug line-clamp-2">
                    {subtitle}
                  </div>
                )}
              </div>
            </button>
          );
        })}
      </div>
    );
  }

  if (layout === 'programs') {
    return (
      <div
        id={groupId}
        className="max-w-[1200px] mx-auto px-[18px] md:px-10 my-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5"
      >
        {items.map(({ item, originalIdx }) => {
          const parts = (item.content || '').split('|').map((s: string) => s.trim());
          const title = parts[0] || 'Program';
          const desc = parts[1] || '';
          const duration = parts[2] || (item.tags && item.tags[1]) || '';
          const kicker = (item.tags && item.tags[0]) || 'Program';
          const ctaText = item.ctaLabel || "I'm interested";

          return (
            <div
              key={`prog-${item.id || originalIdx}`}
              className="bg-[#FFF6E6] border border-[#F7E3C2] rounded-[18px] p-6 flex flex-col justify-between shadow-[0_10px_30px_rgba(74,51,38,0.05)] hover:shadow-[0_14px_34px_rgba(74,51,38,0.09)] hover:-translate-y-0.5 transition-all"
            >
              <div>
                <div className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#B04F06] mb-2">
                  {kicker}
                </div>
                <h3 className="font-sunrise-serif font-semibold text-[20px] text-[#3A2A1E] leading-snug mb-2.5">
                  {title}
                </h3>
                {desc && (
                  <p className="text-[15px] text-[#5C4F45] leading-relaxed mb-3">
                    {desc}
                  </p>
                )}
                {duration && (
                  <div className="text-[13px] font-medium text-[#6B5D52] mt-2">
                    {duration}
                  </div>
                )}
              </div>

              {item.ctaUrl && (
                <div className="mt-5 pt-2">
                  <button
                    type="button"
                    onClick={() => handleAction(item.ctaUrl)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[44px] rounded-full bg-white border-[1.5px] border-[#9C8B79] hover:border-[#2E2520] text-[#3A2A1E] text-sm font-semibold active:scale-[0.97] transition-all cursor-pointer"
                  >
                    <span>{ctaText}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    );
  }

  if (layout === 'followup_banner') {
    return (
      <div id={groupId} className="max-w-[1200px] mx-auto px-[18px] md:px-10 my-6 space-y-5">
        {items.map(({ item, originalIdx }) => {
          const parts = (item.content || '').split('|').map((s: string) => s.trim()).filter(Boolean);
          const heading = parts[0] || 'Weekly follow-ups';
          const detailChips = parts.slice(1);
          const allChips = detailChips.length > 0 ? detailChips : (item.tags || []);

          return (
            <div
              key={`fu-${item.id || originalIdx}`}
              className="bg-[#FFE0A8] rounded-[24px] p-6 sm:p-8 shadow-[0_10px_30px_rgba(74,51,38,0.06)] text-[#3A2A1E]"
            >
              <div className="flex items-center gap-2 text-[13px] font-semibold uppercase tracking-[0.12em] text-[#B04F06] mb-2">
                <Repeat className="w-4 h-4 shrink-0" />
                <span>Follow-up sessions</span>
              </div>
              <h3 className="font-sunrise-serif font-semibold text-[26px] sm:text-[32px] leading-tight text-[#3A2A1E] mb-4">
                {heading}
              </h3>

              {allChips.length > 0 && (
                <div className="flex flex-wrap items-center gap-2.5 mb-6">
                  {allChips.map((chip: string, cIdx: number) => (
                    <span
                      key={`fu-chip-${cIdx}`}
                      className={`px-4 py-2 rounded-full text-sm font-medium ${
                        cIdx === 0
                          ? 'bg-[#3A2A1E] text-white font-semibold'
                          : 'bg-white text-[#3A2A1E] shadow-xs'
                      }`}
                    >
                      {chip}
                    </span>
                  ))}
                </div>
              )}

              {item.ctaUrl && (
                <div className="pt-4 border-t border-[#3A2A1E]/15 flex flex-col sm:flex-row gap-3">
                  <button
                    type="button"
                    onClick={() => handleAction(item.ctaUrl)}
                    className="min-h-[48px] px-6 py-3 rounded-full bg-[#C2560F] hover:bg-[#A94A0C] active:scale-[0.97] text-white font-semibold text-sm inline-flex items-center justify-center gap-2 transition-all cursor-pointer"
                  >
                    <span>{item.ctaLabel || 'Join weekly follow-up'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    );
  }

  // Default: layout === 'courses'
  return (
    <div id={groupId} className="max-w-[1200px] mx-auto px-[18px] md:px-10 my-6 space-y-4">
      {items.map(({ item, originalIdx }, idx) => {
        const parts = (item.content || '').split('|').map((s: string) => s.trim());
        const title = parts[0] || 'Upcoming Session';
        const timeOrSchedule = parts[1] || '';
        const placeOrMode = parts[2] || '';
        const extraDetails = parts.slice(3).join('\n');
        const tags = Array.isArray(item.tags) ? item.tags.filter(Boolean) : [];
        const { month, day } = formatDateBox(item.validFrom, tags[0] || timeOrSchedule, idx);
        const isFirst = idx === 0;
        const isExpanded = Boolean(expandedCourses[originalIdx]);
        const shareKey = String(item.id || originalIdx);

        const handleShare = async () => {
          const shareUrl = `${window.location.origin}${window.location.pathname}#${item.id || ''}`;
          try {
            if (navigator.clipboard) {
              await navigator.clipboard.writeText(shareUrl);
              setCopiedId(shareKey);
              setTimeout(() => setCopiedId(null), 2000);
            }
          } catch {
            // ignore clipboard denial
          }
        };

        return (
          <article
            key={`course-${item.id || originalIdx}`}
            id={item.id}
            className="bg-white rounded-[20px] border border-[#F2E4D0] p-5 sm:p-6 shadow-[0_10px_30px_rgba(74,51,38,0.06)] hover:shadow-[0_14px_34px_rgba(74,51,38,0.09)] transition-all grid grid-cols-[60px_1fr] md:grid-cols-[72px_1fr_auto] gap-4 sm:gap-6 items-start"
          >
            {/* Date Box (.dbox) */}
            <div
              className={`w-[60px] h-[66px] md:w-[72px] md:h-[76px] rounded-[14px] flex flex-col items-center justify-center shrink-0 ${
                isFirst ? 'bg-[#3A2A1E] text-white' : 'bg-[#FFE2B0] text-[#3A2A1E]'
              }`}
            >
              <span className="text-[11px] font-bold uppercase tracking-wider opacity-85">
                {month}
              </span>
              <span className="font-sunrise-serif text-[22px] md:text-[26px] font-semibold leading-none mt-0.5 tabular-nums">
                {day}
              </span>
            </div>

            {/* Content */}
            <div className="min-w-0">
              {tags.length > 0 && (
                <div className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#B04F06] mb-1">
                  {tags.join(' · ')}
                </div>
              )}
              <h3 className="font-sunrise-serif font-semibold text-[19px] sm:text-[21px] text-[#3A2A1E] leading-snug">
                {title}
              </h3>

              {(timeOrSchedule || placeOrMode) && (
                <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[14px] text-[#5C4F45]">
                  {timeOrSchedule && (
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="w-4 h-4 text-[#6B5D52] shrink-0" />
                      <span>{timeOrSchedule}</span>
                    </span>
                  )}
                  {placeOrMode && (
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="w-4 h-4 text-[#6B5D52] shrink-0" />
                      <span>{placeOrMode}</span>
                    </span>
                  )}
                </div>
              )}

              {extraDetails && (
                <div className="mt-2.5">
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedCourses((prev) => ({ ...prev, [originalIdx]: !isExpanded }))
                    }
                    aria-expanded={isExpanded}
                    className="inline-flex items-center gap-1 text-sm font-semibold text-[#1F66A3] hover:underline cursor-pointer min-h-[36px]"
                  >
                    <span>{isExpanded ? 'Hide details' : 'Details'}</span>
                    <ChevronDown
                      className={`w-4 h-4 transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`}
                    />
                  </button>
                  {isExpanded && (
                    <div className="mt-2 p-4 rounded-[14px] bg-[#FFF4E0] border border-[#F2E4D0] text-[15px] text-[#5C4F45] leading-relaxed whitespace-pre-line">
                      {extraDetails}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="col-span-2 md:col-span-1 grid grid-cols-2 md:flex md:flex-col gap-2 md:min-w-[140px]">
              {item.ctaUrl && (
                <button
                  type="button"
                  onClick={() => handleAction(item.ctaUrl)}
                  className="col-span-2 md:col-span-1 min-h-[44px] px-5 py-2.5 rounded-full bg-[#C2560F] hover:bg-[#A94A0C] active:scale-[0.97] text-white text-sm font-semibold transition-all cursor-pointer whitespace-nowrap"
                >
                  {item.ctaLabel || 'Enquire'}
                </button>
              )}
              <button
                type="button"
                onClick={handleShare}
                className="min-h-[44px] px-4 py-2 rounded-full bg-white border-[1.5px] border-[#9C8B79] hover:border-[#2E2520] text-[#3A2A1E] text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer whitespace-nowrap"
              >
                {copiedId === shareKey ? (
                  <>
                    <Check className="w-4 h-4 text-[#1E6B3E]" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Share2 className="w-4 h-4" />
                    <span>Share</span>
                  </>
                )}
              </button>
            </div>
          </article>
        );
      })}
    </div>
  );
};
