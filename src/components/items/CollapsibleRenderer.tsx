import React from 'react';
import { ChevronDown } from 'lucide-react';
import { DynpageContentItem } from '../../types';
import { resolveThemeStyle } from '../../utils/themeResolver';
import { getComponentStyle } from '../../utils/componentThemeResolver';

interface CollapsibleRendererProps {
  item: DynpageContentItem;
  theme?: string;
  settings?: Record<string, string>;
}

export const CollapsibleRenderer: React.FC<CollapsibleRendererProps> = ({ item, theme = 'light', settings }) => {
  const rawStyle = item.styleOverride || item.style_override || (item as any)['style override'] || item.style || '';

  let collapsibleClass = "group my-4 border border-slate-200 rounded-xl overflow-hidden bg-white";
  let summaryClass = "flex items-center justify-between p-4 cursor-pointer hover:bg-slate-50 transition-colors list-none";
  let summaryTextClass = "font-medium text-slate-900";
  let bodyClass = "p-4 border-t border-slate-100 text-slate-600 leading-relaxed";

  if (theme === "dark") {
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
  if (rawStyle || settings) {
    const resolvedOverride = rawStyle ? resolveThemeStyle(rawStyle, settings, rawStyle) : getComponentStyle('Collapsible', undefined, settings, '');
    if (resolvedOverride) {
      collapsibleClass = resolvedOverride;
    }
  }

  return (
    <details className={collapsibleClass}>
      <summary className={summaryClass}>
        <span className={summaryTextClass}>{item.ctaLabel || "View Details"}</span>
        <ChevronDown size={20} className="text-slate-400 group-open:rotate-180 transition-transform" />
      </summary>
      <div className={bodyClass}>
        {item.content}
      </div>
    </details>
  );
};

