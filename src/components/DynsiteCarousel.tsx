import React from 'react';
import { DynpageContentItem } from '../types';
import { motion } from 'motion/react';
import { Star, ArrowRight } from 'lucide-react';
import { getThemeClasses, resolveImageUrl } from '../utils/themeUtils';
import { resolveThemeStyle } from '../utils/themeResolver';

interface Props {
  items: DynpageContentItem[];
  onNavigate?: (page: string) => void;
  theme?: string;
  settings?: Record<string, string>;
}

export const DynsiteCarousel: React.FC<Props> = ({ 
  items, 
  onNavigate, 
  theme = 'light',
  settings = {}
}) => {
  const { carouselCardClass: defaultCardClass, carouselTitleClass: defaultTitleClass, carouselTagClass: defaultTagClass, carouselCtaClass: defaultCtaClass } = getThemeClasses(theme);

  const handleUrlClick = (e: React.MouseEvent<HTMLAnchorElement>, ctaUrl: string) => {
    if (ctaUrl && onNavigate && !ctaUrl.startsWith('http') && !ctaUrl.startsWith('mailto:') && !ctaUrl.startsWith('tel:')) {
      e.preventDefault();
      onNavigate(ctaUrl);
    }
  };

  if (!items || items.length === 0) return null;

  return (
    <div className="my-10 w-full">
      <div className="flex overflow-x-auto gap-6 pb-8 pt-2 scrollbar-hide snap-x px-4 -mx-4 scroll-smooth">
        {items.map((item, idx) => {
          const anyItem = item as any;
          const rawStyle = [
            item.styleOverride,
            item.style_override,
            anyItem['style override'],
            item.style,
            item.type
          ].filter(Boolean).join(' ').trim();

          const normStyle = rawStyle.toLowerCase().replace(/[-_ ]/g, '_');

          const isDark = normStyle.includes('carousel_card_dark') || normStyle.includes('card_dark') || normStyle.includes('dark');
          const isGradient = normStyle.includes('carousel_card_gradient') || normStyle.includes('card_gradient') || normStyle.includes('gradient');
          const isModern = normStyle.includes('carousel_card_modern') || normStyle.includes('card_modern') || normStyle.includes('modern');

          // Determine card container class
          let cardClass = defaultCardClass;
          let titleClass = defaultTitleClass;
          let tagClass = defaultTagClass;
          let ctaClass = defaultCtaClass;
          let descClass = "text-xs text-slate-600 dark:text-slate-300 mb-3 line-clamp-3 leading-relaxed";

          if (isDark) {
            cardClass = "min-w-[280px] sm:min-w-[320px] max-w-[360px] snap-center shrink-0 bg-slate-950 text-white border border-slate-800/80 rounded-3xl shadow-2xl hover:border-indigo-500/50 hover:shadow-indigo-500/10 transition-all duration-300 overflow-hidden flex flex-col justify-between group";
            titleClass = "font-bold text-white text-lg mb-2 leading-snug";
            tagClass = "px-2.5 py-1 bg-indigo-950/80 text-indigo-300 text-[10px] uppercase tracking-wider font-bold rounded-lg border border-indigo-800/50";
            ctaClass = "mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-indigo-400 hover:text-indigo-300 uppercase tracking-widest transition-colors";
            descClass = "text-xs text-slate-300 mb-3 line-clamp-3 leading-relaxed";
          } else if (isGradient) {
            cardClass = "min-w-[280px] sm:min-w-[320px] max-w-[360px] snap-center shrink-0 bg-gradient-to-br from-indigo-900 via-slate-900 to-purple-950 text-white border border-indigo-500/30 rounded-3xl shadow-2xl hover:border-indigo-400/60 hover:shadow-indigo-500/20 transition-all duration-300 overflow-hidden flex flex-col justify-between group";
            titleClass = "font-bold text-white text-lg mb-2 leading-snug";
            tagClass = "px-2.5 py-1 bg-white/10 text-purple-200 text-[10px] uppercase tracking-wider font-bold rounded-lg backdrop-blur-md border border-white/20";
            ctaClass = "mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-purple-300 hover:text-white uppercase tracking-widest transition-colors";
            descClass = "text-xs text-purple-100/90 mb-3 line-clamp-3 leading-relaxed";
          } else if (isModern) {
            cardClass = "min-w-[280px] sm:min-w-[320px] max-w-[360px] snap-center shrink-0 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-xl hover:shadow-2xl hover:border-indigo-500/40 transition-all duration-300 overflow-hidden flex flex-col justify-between group";
            titleClass = "font-bold text-slate-900 dark:text-slate-100 text-lg mb-2 leading-snug";
            tagClass = "px-2.5 py-1 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 text-[10px] uppercase tracking-wider font-bold rounded-lg border border-indigo-100 dark:border-indigo-900/50";
            ctaClass = "mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:text-indigo-500 uppercase tracking-widest transition-colors";
            descClass = "text-xs text-slate-600 dark:text-slate-400 mb-3 line-clamp-3 leading-relaxed";
          } else if (rawStyle && rawStyle.trim() !== '') {
            const resolved = resolveThemeStyle(rawStyle, settings, '');
            if (resolved) {
              cardClass = `min-w-[280px] sm:min-w-[320px] max-w-[360px] snap-center shrink-0 overflow-hidden flex flex-col justify-between ${resolved}`;
            }
          }

          const rawImg = item.imageUrl || (item.ctaUrl && item.ctaUrl.startsWith('http') ? item.ctaUrl : '');
          const imgUrl = resolveImageUrl(rawImg);
          const itemTags = item.tags || (anyItem.tag ? [anyItem.tag] : (anyItem.category ? [anyItem.category] : []));
          const hasImage = !!imgUrl && imgUrl.trim() !== '';

          return (
            <motion.div
              key={`carousel-item-${idx}-${item.id || 'node'}`}
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.08, duration: 0.35 }}
              viewport={{ once: true }}
              className={cardClass}
            >
              {hasImage && (
                <div className="relative h-48 overflow-hidden bg-slate-950/20 shrink-0">
                  <img 
                    src={imgUrl} 
                    alt={item.content || 'Carousel slide'} 
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" 
                    referrerPolicy="no-referrer" 
                  />
                  {item.rating && (
                    <div className="absolute top-4 right-4 bg-slate-900/80 backdrop-blur-md px-2.5 py-1 rounded-full flex items-center gap-1 text-amber-400 border border-slate-700/60 shadow-lg">
                      <Star size={11} fill="currentColor" />
                      <span className="text-[10px] font-bold">{item.rating}</span>
                    </div>
                  )}
                </div>
              )}

              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  {itemTags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mb-3">
                      {itemTags.map((tag: string, tIdx: number) => (
                        <span key={`tag-${idx}-${tIdx}-${tag}`} className={tagClass}>
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}

                  {item.content && (
                    <h3 className={titleClass}>{item.content}</h3>
                  )}

                  {item.ctaLabel && item.ctaLabel !== item.content && (
                    <p className={descClass}>{item.ctaLabel}</p>
                  )}
                </div>

                {item.ctaUrl && (
                  <div>
                    <a 
                      href={item.ctaUrl}
                      onClick={(e) => handleUrlClick(e, item.ctaUrl!)}
                      className={ctaClass}
                    >
                      <span>{item.ctaLabel && item.ctaLabel.length < 20 ? item.ctaLabel : "Learn More"}</span>
                      <ArrowRight size={13} className="transition-transform group-hover:translate-x-1" />
                    </a>
                  </div>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};
