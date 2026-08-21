import React, { useState } from 'react';
import { DynpageContentItem } from '../../types';
import { getComponentStyle, getComponentColor } from '../../utils/componentThemeResolver';
import { resolveThemeStyle } from '../../utils/themeResolver';
import { Sparkles, ArrowRight, X } from 'lucide-react';

interface BannerRendererProps {
  item: DynpageContentItem;
  theme?: string;
  settings?: Record<string, string>;
  onNavigate?: (page: string) => void;
}

export const BannerRenderer: React.FC<BannerRendererProps> = ({
  item,
  theme = 'light',
  settings = {},
  onNavigate
}) => {
  const [dismissed, setDismissed] = useState(false);
  const rawStyle = item.styleOverride || item.style_override || (item as any)['style override'] || item.style || '';

  if (dismissed) return null;

  let variant = 'Glow';
  if (rawStyle.toLowerCase().includes('glass')) variant = 'Glass';
  else if (rawStyle.toLowerCase().includes('gradient')) variant = 'Gradient';
  else if (rawStyle.toLowerCase().includes('clean')) variant = 'Clean';

  const defaultContainerClass = theme === 'dark' || variant === 'Glow'
    ? 'my-4 p-4 rounded-2xl bg-gradient-to-r from-indigo-900/90 via-purple-900/90 to-slate-900 text-white border border-indigo-500/30 shadow-lg relative flex flex-col sm:flex-row items-center justify-between gap-4'
    : 'my-4 p-4 rounded-2xl bg-gradient-to-r from-indigo-50 via-purple-50 to-indigo-50 text-slate-900 border border-indigo-200/80 shadow-md relative flex flex-col sm:flex-row items-center justify-between gap-4';

  let containerClass = getComponentStyle('Banner', variant, settings, defaultContainerClass);

  if (rawStyle) {
    const customResolved = resolveThemeStyle(rawStyle, settings, rawStyle);
    if (customResolved) {
      containerClass = `${defaultContainerClass} ${customResolved}`;
    }
  }

  const badgeBg = getComponentColor('Banner', variant, 'Badge_Background', settings, '#6366f1');

  const badgeText = (item.tags && item.tags[0]) || 'NEW';
  const announcementText = item.content || 'Unified Component Theme Engine v2.0 is now live! Configure styles directly from Google Sheets.';

  const handleCtaClick = () => {
    if (item.ctaUrl) {
      if (item.ctaUrl.startsWith('/') || !item.ctaUrl.includes('://')) {
        onNavigate?.(item.ctaUrl.replace(/^\//, ''));
      } else {
        window.open(item.ctaUrl, '_blank', 'noopener,noreferrer');
      }
    }
  };

  return (
    <div className={containerClass}>
      <div className="flex items-center gap-3 text-sm font-medium">
        <span
          className="px-2.5 py-1 rounded-full text-xs font-bold text-white shadow-sm flex items-center gap-1 shrink-0"
          style={{ backgroundColor: badgeBg }}
        >
          <Sparkles className="w-3 h-3 animate-pulse" />
          {badgeText}
        </span>
        <span className="leading-snug">{announcementText}</span>
      </div>

      <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto justify-end">
        {item.ctaLabel && (
          <button
            onClick={handleCtaClick}
            className="px-4 py-1.5 rounded-xl bg-white text-indigo-950 font-bold text-xs hover:bg-opacity-90 transition-all shadow-md flex items-center gap-1.5"
          >
            {item.ctaLabel}
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )}
        <button
          onClick={() => setDismissed(true)}
          className="p-1 rounded-lg opacity-60 hover:opacity-100 transition-opacity"
          aria-label="Dismiss banner"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
