import React from 'react';
import { DynpageContentItem } from '../../types';
import { getComponentStyle, getComponentColor } from '../../utils/componentThemeResolver';
import { resolveThemeStyle } from '../../utils/themeResolver';

interface BadgeRendererProps {
  item: DynpageContentItem;
  theme?: string;
  settings?: Record<string, string>;
  onNavigate?: (page: string) => void;
}

export const BadgeRenderer: React.FC<BadgeRendererProps> = ({
  item,
  theme = 'light',
  settings = {},
  onNavigate
}) => {
  const rawStyle = item.styleOverride || item.style_override || (item as any)['style override'] || item.style || '';
  
  // Determine variant (e.g., 'Pill', 'Glass', 'Outline', 'Glow', 'Clean')
  let variant = 'Pill';
  if (rawStyle.toLowerCase().includes('glass')) variant = 'Glass';
  else if (rawStyle.toLowerCase().includes('outline')) variant = 'Outline';
  else if (rawStyle.toLowerCase().includes('glow')) variant = 'Glow';
  else if (rawStyle.toLowerCase().includes('clean')) variant = 'Clean';

  // Default fallback class based on theme/variant
  const defaultBaseClass = theme === 'dark'
    ? 'inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-900/60 text-indigo-200 border border-indigo-700/50 shadow-sm'
    : 'inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200/80 shadow-sm';

  // Resolve container styling via Unified Component Theme Engine
  let badgeClass = getComponentStyle('Badge', variant, settings, defaultBaseClass);
  
  if (rawStyle) {
    const customResolved = resolveThemeStyle(rawStyle, settings, rawStyle);
    if (customResolved) {
      badgeClass = `${defaultBaseClass} ${customResolved}`;
    }
  }

  // Resolve sub-property custom colors via Unified Component Theme Engine
  const customBg = getComponentColor('Badge', variant, 'Background', settings, '');
  const customText = getComponentColor('Badge', variant, 'Text_Color', settings, '');
  const customBorder = getComponentColor('Badge', variant, 'Border_Color', settings, '');

  const customStyle: React.CSSProperties = {
    ...(customBg ? { backgroundColor: customBg } : {}),
    ...(customText ? { color: customText } : {}),
    ...(customBorder ? { borderColor: customBorder } : {}),
  };

  const handleClick = (e: React.MouseEvent) => {
    if (item.ctaUrl) {
      e.preventDefault();
      if (item.ctaUrl.startsWith('/') || !item.ctaUrl.includes('://')) {
        onNavigate?.(item.ctaUrl.replace(/^\//, ''));
      } else {
        window.open(item.ctaUrl, '_blank', 'noopener,noreferrer');
      }
    }
  };

  const isClickable = Boolean(item.ctaUrl);
  const textContent = item.content || (item.tags && item.tags.length > 0 ? item.tags.join(' • ') : 'Badge');

  return (
    <div className="my-2 inline-block">
      <span
        onClick={isClickable ? handleClick : undefined}
        className={`${badgeClass} ${isClickable ? 'cursor-pointer hover:opacity-90 transition-opacity' : ''}`}
        style={customStyle}
      >
        <span className="w-1.5 h-1.5 rounded-full bg-current opacity-75 animate-pulse" />
        {textContent}
      </span>
    </div>
  );
};
