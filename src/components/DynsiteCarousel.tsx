import React from 'react';
import { DynpageContentItem } from '../types';
import { motion } from 'motion/react';
import { Star } from 'lucide-react';
import { getThemeClasses, resolveImageUrl } from '../utils/themeUtils';

interface Props {
  items: DynpageContentItem[];
  onNavigate?: (page: string) => void;
  theme?: string;
}

export const DynsiteCarousel: React.FC<Props> = ({ items, onNavigate, theme = 'light' }) => {
  const { carouselCardClass, carouselTitleClass, carouselTagClass, carouselCtaClass } = getThemeClasses(theme);

  const handleUrlClick = (e: React.MouseEvent<HTMLAnchorElement>, ctaUrl: string) => {
    if (ctaUrl && onNavigate && !ctaUrl.startsWith('http') && !ctaUrl.startsWith('mailto:') && !ctaUrl.startsWith('tel:')) {
      e.preventDefault();
      onNavigate(ctaUrl);
    }
  };

  return (
    <div className="my-12">
      <div className="flex overflow-x-auto gap-6 pb-8 scrollbar-hide snap-x px-4 -mx-4">
        {items.map((item, idx) => (
          <motion.div
            key={`carousel-item-${idx}-${item.id || ''}`}
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ delay: idx * 0.1 }}
            className={carouselCardClass}
          >
            <div className="relative h-48 overflow-hidden">
              <img 
                src={resolveImageUrl(item.imageUrl)} 
                alt={item.content} 
                className="w-full h-full object-cover" 
                referrerPolicy="no-referrer" 
              />
              {item.rating && (
                <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-lg flex items-center gap-1 text-amber-500 shadow-sm">
                  <Star size={12} fill="currentColor" />
                  <span className="text-[10px] font-bold">{item.rating}</span>
                </div>
              )}
            </div>
            <div className="p-5">
              <h3 className={carouselTitleClass}>{item.content}</h3>
              <div className="flex flex-wrap gap-2">
                {item.tags?.map((tag, tIdx) => (
                  <span key={`item-${idx}-tag-${tIdx}-${tag}`} className={carouselTagClass}>
                    {tag}
                  </span>
                ))}
              </div>
              {item.ctaUrl && (
                <a 
                  href={item.ctaUrl}
                  onClick={(e) => handleUrlClick(e, item.ctaUrl!)}
                  className={carouselCtaClass}
                >
                  {item.ctaLabel || "View Details"} →
                </a>
              )}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};
