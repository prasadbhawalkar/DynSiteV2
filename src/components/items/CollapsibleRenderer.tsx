import React from 'react';
import { ChevronDown, ExternalLink } from 'lucide-react';
import { DynpageContentItem } from '../../types';
import { resolveThemeStyle } from '../../utils/themeResolver';
import { getComponentStyle } from '../../utils/componentThemeResolver';
import { extractYoutubeId } from '../../utils/uiStyle';

interface CollapsibleRendererProps {
  item: DynpageContentItem;
  theme?: string;
  settings?: Record<string, string>;
}

export const CollapsibleRenderer: React.FC<CollapsibleRendererProps> = ({ item, theme = 'light', settings }) => {
  const rawStyle = (item.styleOverride || item.style_override || (item as any)['style override'] || item.style || '').trim();
  const isSunriseSheet = /\bsunrise[_\s-]*sheet\b/i.test(rawStyle);
  const isSunrise = theme === 'sunrise' || isSunriseSheet || /\bsunrise\b/i.test(rawStyle);
  const cleanedRawStyle = rawStyle
    .replace(/\bsunrise[_\s-]*sheet\b/gi, '')
    .replace(/\bsunrise\b/gi, '')
    .trim();

  let collapsibleClass = "group my-4 border border-slate-200 rounded-xl overflow-hidden bg-white";
  let summaryClass = "flex items-center justify-between p-4 cursor-pointer hover:bg-slate-50 transition-colors list-none";
  let summaryTextClass = "font-medium text-slate-900";
  let bodyClass = "p-4 border-t border-slate-100 text-slate-600 leading-relaxed";

  if (isSunrise) {
    collapsibleClass = "group my-4 rounded-[20px] border border-[#F2E4D0] bg-white shadow-[0_10px_30px_rgba(74,51,38,0.06)] overflow-hidden transition-all";
    summaryClass = "flex items-center justify-between gap-4 p-5 sm:p-6 cursor-pointer hover:bg-[#FFF4E0]/60 transition-colors list-none min-h-[56px]";
    summaryTextClass = "font-sunrise-serif text-[19px] font-semibold text-[#3A2A1E] leading-snug";
    bodyClass = "px-5 pb-6 sm:px-6 border-t border-[#F2E4D0]/70 space-y-5 text-[#5C4F45]";
  } else if (theme === "dark") {
    collapsibleClass = "group my-4 border border-zinc-800 rounded-xl overflow-hidden bg-[#131218]";
    summaryClass = "flex items-center justify-between p-4 cursor-pointer hover:bg-zinc-850 transition-colors list-none";
    summaryTextClass = "font-medium text-white";
    bodyClass = "p-4 border-t border-zinc-850 text-zinc-300 leading-relaxed";
  } else if (theme === "slate") {
    collapsibleClass = "group my-4 border border-slate-700 rounded-xl overflow-hidden bg-[#1e293b]";
    summaryClass = "flex items-center justify-between p-4 cursor-pointer hover:bg-slate-800 transition-colors list-none";
    summaryTextClass = "font-medium text-[#f8fafc]";
    bodyClass = "p-4 border-t border-slate-700 text-slate-300 leading-relaxed";
  } else if (theme === "retro") {
    collapsibleClass = "group my-4 border-4 border-[#1a1a1a] rounded-none bg-white shadow-[3px_3px_0px_0px_rgba(26,26,26,1)]";
    summaryClass = "flex items-center justify-between p-4 cursor-pointer hover:bg-[#f4f1eb] transition-colors list-none font-black uppercase text-xs";
    summaryTextClass = "text-[#1a1a1a]";
    bodyClass = "p-4 border-t-4 border-[#1a1a1a] text-[#1a1a1a] font-mono leading-relaxed";
  } else if (theme === "warm" || theme === "cream") {
    collapsibleClass = "group my-4 border border-orange-100 rounded-xl overflow-hidden bg-[#fffdfb]";
    summaryClass = "flex items-center justify-between p-4 cursor-pointer hover:bg-orange-50/20 transition-colors list-none font-serif";
    summaryTextClass = "font-bold text-[#2c221e]";
    bodyClass = "p-4 border-t border-orange-50/40 text-[#3e312b] font-serif leading-relaxed text-base";
  }

  // Unified Component Theme Engine overrides
  if (cleanedRawStyle || settings) {
    const resolvedOverride = cleanedRawStyle
      ? resolveThemeStyle(cleanedRawStyle, settings, cleanedRawStyle)
      : getComponentStyle('Collapsible', undefined, settings, '');
    if (resolvedOverride) {
      collapsibleClass = resolvedOverride;
    }
  }

  const youtubeId = extractYoutubeId(item.ctaUrl);
  const tagLabel = item.tags && item.tags[0] ? item.tags[0] : null;

  return (
    <details className={collapsibleClass}>
      <summary className={summaryClass}>
        <div className="min-w-0">
          {isSunrise && tagLabel && (
            <div className="text-[12px] font-semibold uppercase tracking-[0.12em] text-[#B04F06] mb-1">
              {tagLabel}
            </div>
          )}
          <span className={summaryTextClass}>{item.ctaLabel || "View Details"}</span>
        </div>
        {isSunrise ? (
          <span className="w-9 h-9 rounded-full bg-[#FFF1DA] text-[#C2560F] flex items-center justify-center shrink-0 transition-transform duration-200 group-open:rotate-180">
            <ChevronDown size={18} />
          </span>
        ) : (
          <ChevronDown size={20} className="text-slate-400 group-open:rotate-180 transition-transform shrink-0" />
        )}
      </summary>
      <div className={bodyClass}>
        {youtubeId && (
          <div className="mt-4 aspect-video w-full rounded-[16px] overflow-hidden border border-[#F2E4D0] bg-black">
            <iframe
              src={`https://www.youtube.com/embed/${youtubeId}?rel=0`}
              title={item.ctaLabel || 'Embedded video'}
              className="w-full h-full"
              loading="lazy"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        )}
        {item.content && (
          isSunrise ? (
            <div className="mt-4 p-5 sm:p-6 rounded-[16px] bg-[#FFF4E0] border border-[#F2E4D0] font-sunrise-serif text-[18px] leading-[1.75] text-[#3A2A1E] whitespace-pre-line">
              {item.content}
            </div>
          ) : (
            <div className="whitespace-pre-line">{item.content}</div>
          )
        )}
        {item.ctaUrl && !youtubeId && (
          <div className="mt-4">
            <a
              href={item.ctaUrl}
              target={item.ctaUrl.startsWith('http') ? '_blank' : undefined}
              rel={item.ctaUrl.startsWith('http') ? 'noopener noreferrer' : undefined}
              className={isSunrise
                ? "inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full border-[1.5px] border-[#C2560F] text-[#C2560F] hover:bg-[#FFF1DA] text-sm font-semibold transition-colors"
                : "inline-flex items-center gap-2 text-sm font-semibold text-indigo-600 hover:underline"}
            >
              <span>Open link</span>
              <ExternalLink size={14} />
            </a>
          </div>
        )}
      </div>
    </details>
  );
};

