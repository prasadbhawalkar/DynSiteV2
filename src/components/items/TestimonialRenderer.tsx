import React from 'react';
import { DynpageContentItem } from '../../types';
import { getComponentStyle, getComponentColor } from '../../utils/componentThemeResolver';
import { resolveThemeStyle } from '../../utils/themeResolver';
import { Star, Quote } from 'lucide-react';

interface TestimonialRendererProps {
  item: DynpageContentItem;
  theme?: string;
  settings?: Record<string, string>;
}

export const TestimonialRenderer: React.FC<TestimonialRendererProps> = ({
  item,
  theme = 'light',
  settings = {}
}) => {
  const rawStyle = (item.styleOverride || item.style_override || (item as any)['style override'] || item.style || '').trim();
  const isSunrise = theme === 'sunrise' || /\bsunrise\b/i.test(rawStyle);
  const cleanedRawStyle = rawStyle.replace(/\bsunrise\b/gi, '').trim();

  let variant = 'Glass';
  if (rawStyle.toLowerCase().includes('clean')) variant = 'Clean';
  else if (rawStyle.toLowerCase().includes('card')) variant = 'Card';

  const defaultContainerClass = isSunrise
    ? 'my-8 p-7 sm:p-9 rounded-[24px] bg-white border border-[#F2E4D0] text-[#3A2A1E] shadow-[0_10px_30px_rgba(74,51,38,0.06)] relative overflow-hidden'
    : theme === 'dark' || variant === 'Glass'
      ? 'my-8 p-8 rounded-3xl bg-slate-900/80 backdrop-blur-xl border border-slate-800 text-white shadow-2xl relative overflow-hidden'
      : 'my-8 p-8 rounded-3xl bg-white border border-slate-200/80 text-slate-900 shadow-xl relative overflow-hidden';

  let containerClass = isSunrise
    ? defaultContainerClass
    : getComponentStyle('Testimonial', variant, settings, defaultContainerClass);

  if (cleanedRawStyle) {
    const customResolved = resolveThemeStyle(cleanedRawStyle, settings, cleanedRawStyle);
    if (customResolved) {
      containerClass = `${defaultContainerClass} ${customResolved}`;
    }
  }

  const starColor = getComponentColor('Testimonial', variant, 'Star_Color', settings, isSunrise ? '#B04F06' : '#f59e0b');

  // Parse Author Name and Role from content or tags
  let quoteText = item.content || "Dynasite transformed how our team manages live websites. Syncing data directly from Google Sheets has saved us hundreds of dev hours.";
  let authorName = "Alex Rivera";
  let authorRole = "VP of Product, TechCorp";

  if (item.tags && item.tags.length > 0) {
    if (item.tags[0]) authorName = item.tags[0];
    if (item.tags[1]) authorRole = item.tags[1];
  } else if (item.content && item.content.includes('|')) {
    const parts = item.content.split('|').map(p => p.trim());
    quoteText = parts[0];
    if (parts[1]) authorName = parts[1];
    if (parts[2]) authorRole = parts[2];
  }

  const ratingCount = typeof item.rating === 'number' && item.rating > 0 ? Math.min(item.rating, 5) : 5;
  const avatarUrl = item.imageUrl || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=250&q=80";

  return (
    <div className={containerClass}>
      {/* Decorative Quote Icon Background */}
      <Quote className="absolute -top-2 -right-2 w-32 h-32 opacity-5 text-current pointer-events-none" />

      {/* Star Rating */}
      <div className="flex items-center gap-1 mb-6">
        {Array.from({ length: 5 }).map((_, i) => (
          <Star
            key={i}
            className={`w-5 h-5 ${i < ratingCount ? 'fill-current' : 'opacity-20'}`}
            style={{ color: i < ratingCount ? starColor : undefined }}
          />
        ))}
      </div>

      {/* Quote Message */}
      <blockquote className={isSunrise
        ? "font-sunrise-serif text-[clamp(19px,2.4vw,23px)] font-medium leading-[1.55] mb-8 text-[#3A2A1E] italic"
        : "text-lg md:text-xl font-medium leading-relaxed mb-8 opacity-95 italic"}
      >
        "{quoteText}"
      </blockquote>

      {/* Author Profile */}
      <div className="flex items-center gap-4">
        <img
          src={avatarUrl}
          alt={authorName}
          className={`w-12 h-12 rounded-full object-cover shadow-md ${isSunrise ? 'ring-2 ring-[#F2E4D0]' : 'ring-2 ring-indigo-500/30'}`}
        />
        <div>
          <div className={`font-bold text-base tracking-tight ${isSunrise ? 'text-[#3A2A1E]' : ''}`}>{authorName}</div>
          <div className={`text-xs ${isSunrise ? 'text-[#6B5D52]' : 'opacity-75'}`}>{authorRole}</div>
        </div>
      </div>
    </div>
  );
};
