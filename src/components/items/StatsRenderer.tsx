import React from 'react';
import { DynpageContentItem } from '../../types';
import { getComponentStyle, getComponentColor, resolveComponentToken } from '../../utils/componentThemeResolver';
import { resolveThemeStyle } from '../../utils/themeResolver';
import { TrendingUp, Award, Users, Zap } from 'lucide-react';

interface StatsRendererProps {
  item: DynpageContentItem;
  theme?: string;
  settings?: Record<string, string>;
}

interface StatMetric {
  number: string;
  label: string;
  trend?: string;
  description?: string;
}

export const StatsRenderer: React.FC<StatsRendererProps> = ({
  item,
  theme = 'light',
  settings = {}
}) => {
  const rawStyle = item.styleOverride || item.style_override || (item as any)['style override'] || item.style || '';

  let variant = 'Cards';
  if (rawStyle.toLowerCase().includes('glass')) variant = 'Glass';
  else if (rawStyle.toLowerCase().includes('minimal')) variant = 'Minimal';

  // Parse stat metrics from content or tags
  let stats: StatMetric[] = [];
  try {
    if (item.content.trim().startsWith('[') || item.content.trim().startsWith('{')) {
      const parsed = JSON.parse(item.content);
      stats = Array.isArray(parsed) ? parsed : [parsed];
    } else if (item.content.includes('|') || item.content.includes('\n')) {
      const lines = item.content.split('\n').filter(l => l.trim().length > 0);
      stats = lines.map(line => {
        const parts = line.split('|').map(p => p.trim());
        if (parts.length >= 2) {
          return {
            number: parts[0],
            label: parts[1],
            trend: parts[2] || '',
            description: parts[3] || ''
          };
        }
        return { number: '100+', label: line };
      });
    } else if (item.tags && item.tags.length > 0) {
      stats = item.tags.map(tag => {
        const [num, ...lblArr] = tag.split(':');
        return {
          number: num ? num.trim() : '100+',
          label: lblArr.join(':').trim() || 'Active Users'
        };
      });
    }
  } catch (err) {
    console.warn('Fallback parsing for Stats component:', err);
  }

  // Default fallback stats if empty
  if (stats.length === 0) {
    stats = [
      { number: '99.9%', label: 'Uptime SLA', trend: '+0.2% vs last mo', description: 'Enterprise availability' },
      { number: '10M+', label: 'API Requests', trend: '+45% YoY', description: 'Processed seamlessly' },
      { number: '50k+', label: 'Active Sites', trend: 'Global deployment', description: 'Powered by Dynasite' },
      { number: '< 50ms', label: 'Average Latency', trend: 'Global CDN', description: 'Lightning fast response' }
    ];
  }

  const defaultContainerClass = theme === 'dark' || variant === 'Glass'
    ? 'my-8 p-6 md:p-8 rounded-3xl bg-slate-900/80 backdrop-blur-xl border border-slate-800 text-white shadow-xl'
    : 'my-8 p-6 md:p-8 rounded-3xl bg-white border border-slate-200/80 text-slate-900 shadow-lg';

  let containerClass = getComponentStyle('Stats', variant, settings, defaultContainerClass);

  if (rawStyle) {
    const customResolved = resolveThemeStyle(rawStyle, settings, rawStyle);
    if (customResolved) {
      containerClass = `${defaultContainerClass} ${customResolved}`;
    }
  }

  const numberColor = resolveComponentToken({ component: 'Stats', variant, property: 'Number_Color' }, settings) || getComponentColor('Stats', variant, 'Number_Color', settings, '');
  const numberStyle = resolveThemeStyle(resolveComponentToken({ component: 'Stats', variant, property: 'Number_Style' }, settings), settings, '');

  const labelColor = resolveComponentToken({ component: 'Stats', variant, property: 'Label_Color' }, settings);
  const labelStyle = resolveThemeStyle(resolveComponentToken({ component: 'Stats', variant, property: 'Label_Style' }, settings), settings, '');

  const descColor = resolveComponentToken({ component: 'Stats', variant, property: 'Description_Color' }, settings);
  const descStyle = resolveThemeStyle(resolveComponentToken({ component: 'Stats', variant, property: 'Description_Style' }, settings), settings, '');

  const trendColor = resolveComponentToken({ component: 'Stats', variant, property: 'Trend_Color' }, settings);
  const trendStyle = resolveThemeStyle(resolveComponentToken({ component: 'Stats', variant, property: 'Trend_Style' }, settings), settings, '');

  return (
    <div className={containerClass}>
      <div className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-${Math.min(stats.length, 4)} gap-6 text-center sm:text-left`}>
        {stats.map((stat, idx) => (
          <div
            key={idx}
            className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-700/50 flex flex-col justify-between"
          >
            <div>
              <div
                className={`text-4xl md:text-5xl font-extrabold tracking-tight mb-2 ${numberStyle}`.trim()}
                style={numberColor ? { color: numberColor } : undefined}
              >
                {stat.number}
              </div>
              <div 
                className={`font-bold text-base tracking-tight mb-1 ${labelStyle}`.trim()}
                style={labelColor ? { color: labelColor } : undefined}
              >
                {stat.label}
              </div>
              {stat.description && (
                <div 
                  className={`text-xs opacity-75 mb-3 ${descStyle}`.trim()}
                  style={descColor ? { color: descColor } : undefined}
                >
                  {stat.description}
                </div>
              )}
            </div>

            {stat.trend && (
              <div 
                className={`inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400 mt-2 ${trendStyle}`.trim()}
                style={trendColor ? { color: trendColor } : undefined}
              >
                <TrendingUp className="w-3.5 h-3.5 shrink-0" />
                <span>{stat.trend}</span>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
