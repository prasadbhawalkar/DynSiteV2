import React, { useState } from 'react';
import { DynpageContentItem } from '../../types';
import { getComponentStyle, getComponentColor } from '../../utils/componentThemeResolver';
import { resolveThemeStyle } from '../../utils/themeResolver';

interface TabsRendererProps {
  item: DynpageContentItem;
  theme?: string;
  settings?: Record<string, string>;
  onNavigate?: (page: string) => void;
}

interface TabPanel {
  title: string;
  content: string;
  icon?: string;
  ctaLabel?: string;
  ctaUrl?: string;
}

export const TabsRenderer: React.FC<TabsRendererProps> = ({
  item,
  theme = 'light',
  settings = {},
  onNavigate
}) => {
  const [activeIdx, setActiveIdx] = useState(0);
  const rawStyle = item.styleOverride || item.style_override || (item as any)['style override'] || item.style || '';

  let variant = 'Pill';
  if (rawStyle.toLowerCase().includes('glass')) variant = 'Glass';
  else if (rawStyle.toLowerCase().includes('clean')) variant = 'Clean';
  else if (rawStyle.toLowerCase().includes('bordered')) variant = 'Bordered';

  // Parse tab items from item.content or item.tags
  let tabs: TabPanel[] = [];
  try {
    if (item.content.trim().startsWith('[') || item.content.trim().startsWith('{')) {
      const parsed = JSON.parse(item.content);
      tabs = Array.isArray(parsed) ? parsed : [parsed];
    } else if (item.content.includes('|') || item.content.includes('\n')) {
      const lines = item.content.split('\n').filter(l => l.trim().length > 0);
      tabs = lines.map((line, idx) => {
        if (line.includes('|')) {
          const parts = line.split('|').map(p => p.trim());
          let title = `Tab ${idx + 1}`;
          let content = line;
          parts.forEach(part => {
            const [k, ...vArr] = part.split(':');
            const v = vArr.join(':').trim();
            if (k && v) {
              const kLower = k.toLowerCase().trim();
              if (kLower === 'tab' || kLower === 'title' || kLower === 'label') title = v;
              else if (kLower === 'content' || kLower === 'desc' || kLower === 'text') content = v;
            }
          });
          return { title, content };
        } else if (line.includes(':')) {
          const [title, ...cArr] = line.split(':');
          return { title: title.trim(), content: cArr.join(':').trim() };
        }
        return { title: `Tab ${idx + 1}`, content: line.trim() };
      });
    } else if (item.tags && item.tags.length > 0) {
      tabs = item.tags.map((tag, idx) => ({
        title: tag,
        content: idx === 0 ? item.content : `Details and insights for ${tag}. Fully customizable via Google Sheets.`
      }));
    }
  } catch (err) {
    console.warn('Fallback parsing for Tabs:', err);
  }

  // Fallback default tabs if empty
  if (tabs.length === 0) {
    tabs = [
      {
        title: 'Overview',
        content: item.content || 'Dynamic content tabs powered by Google Sheets and the Unified Component Theme Engine. Seamlessly switch views with zero layout shifts.'
      },
      {
        title: 'Features',
        content: 'Features include real-time Firestore synchronization, customizable CSS variables, automated fallback handling, and responsive mobile-first layouts.'
      },
      {
        title: 'Integration',
        content: 'Integrates easily with standard CSV/Google Sheets tabs (_Theme, _Settings, and custom page routes).'
      }
    ];
  }

  const defaultContainerClass = theme === 'dark' || variant === 'Glass'
    ? 'my-8 p-6 rounded-3xl bg-slate-900/80 backdrop-blur-xl border border-slate-800 text-white shadow-xl'
    : 'my-8 p-6 rounded-3xl bg-white border border-slate-200/80 text-slate-900 shadow-md';

  let containerClass = getComponentStyle('Tabs', variant, settings, defaultContainerClass);

  if (rawStyle) {
    const customResolved = resolveThemeStyle(rawStyle, settings, rawStyle);
    if (customResolved) {
      containerClass = `${defaultContainerClass} ${customResolved}`;
    }
  }

  const activeTabBg = getComponentColor('Tabs', variant, 'Active_Background', settings, theme === 'dark' ? '#4f46e5' : '#6366f1');
  const activeTabText = getComponentColor('Tabs', variant, 'Active_Text', settings, '#ffffff');

  const activeTab = tabs[Math.min(activeIdx, tabs.length - 1)];

  return (
    <div className={containerClass}>
      {/* Tab Navigation Controls */}
      <div className="flex flex-wrap items-center gap-2 pb-4 mb-6 border-b border-slate-200/60 dark:border-slate-800">
        {tabs.map((tab, idx) => {
          const isActive = idx === activeIdx;
          const activeStyle: React.CSSProperties = isActive ? {
            backgroundColor: activeTabBg,
            color: activeTabText
          } : {};

          return (
            <button
              key={idx}
              onClick={() => setActiveIdx(idx)}
              style={activeStyle}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all shadow-sm ${
                isActive
                  ? 'shadow-md scale-[1.02]'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/60'
              }`}
            >
              {tab.title}
            </button>
          );
        })}
      </div>

      {/* Tab Active Panel Content */}
      <div className="p-2 animate-fadeIn">
        <p className="text-base leading-relaxed opacity-90">{activeTab.content}</p>
        {(activeTab.ctaLabel || item.ctaLabel) && (
          <button
            onClick={() => {
              const url = activeTab.ctaUrl || item.ctaUrl;
              if (url) {
                if (url.startsWith('/') || !url.includes('://')) {
                  onNavigate?.(url.replace(/^\//, ''));
                } else {
                  window.open(url, '_blank', 'noopener,noreferrer');
                }
              }
            }}
            className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-sm transition-all shadow-md"
          >
            {activeTab.ctaLabel || item.ctaLabel}
          </button>
        )}
      </div>
    </div>
  );
};
