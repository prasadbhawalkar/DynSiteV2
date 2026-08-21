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
  const rawStyle = item.styleOverride || item.style_override || (item as any)['style override'] || item.style || '';

  let variant = 'Glass';
  if (rawStyle.toLowerCase().includes('clean')) variant = 'Clean';
  else if (rawStyle.toLowerCase().includes('card')) variant = 'Card';

  const defaultContainerClass = theme === 'dark' || variant === 'Glass'
    ? 'my-8 p-8 rounded-3xl bg-slate-900/80 backdrop-blur-xl border border-slate-800 text-white shadow-2xl relative overflow-hidden'
    : 'my-8 p-8 rounded-3xl bg-white border border-slate-200/80 text-slate-900 shadow-xl relative overflow-hidden';

  let containerClass = getComponentStyle('Testimonial', variant, settings, defaultContainerClass);

  if (rawStyle) {
    const customResolved = resolveThemeStyle(rawStyle, settings, rawStyle);
    if (customResolved) {
      containerClass = `${defaultContainerClass} ${customResolved}`;
    }
  }

  const starColor = getComponentColor('Testimonial', variant, 'Star_Color', settings, '#f59e0b');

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
      <blockquote className="text-lg md:text-xl font-medium leading-relaxed mb-8 opacity-95 italic">
        "{quoteText}"
      </blockquote>

      {/* Author Profile */}
      <div className="flex items-center gap-4">
        <img
          src={avatarUrl}
          alt={authorName}
          className="w-12 h-12 rounded-full object-cover ring-2 ring-indigo-500/30 shadow-md"
        />
        <div>
          <div className="font-bold text-base tracking-tight">{authorName}</div>
          <div className="text-xs opacity-75">{authorRole}</div>
        </div>
      </div>
    </div>
  );
};
