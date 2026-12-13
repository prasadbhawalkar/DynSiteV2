import React, { useRef, useState } from 'react';
import { DynpageContentItem } from '../types';
import { motion } from 'motion/react';
import { Star, ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, Image as ImageIcon } from 'lucide-react';
import { getThemeClasses, resolveImageUrl } from '../utils/themeUtils';
import { resolveThemeStyle } from '../utils/themeResolver';

interface Props {
  items: DynpageContentItem[];
  onNavigate?: (page: string) => void;
  theme?: string;
  settings?: Record<string, string>;
}

interface CarouselImageProps {
  src: string;
  alt: string;
  fallbackTitle?: string;
}

const CarouselMedia: React.FC<CarouselImageProps> = ({ src, alt, fallbackTitle }) => {
  const [loaded, setLoaded] = useState(false);
  const [errored, setErrored] = useState(false);

  if (errored || !src) {
    return (
      <div className="w-full h-full bg-gradient-to-br from-slate-800 via-slate-900 to-indigo-950 flex flex-col items-center justify-center p-4 text-slate-400">
        <ImageIcon className="w-7 h-7 mb-1.5 opacity-50" />
        {fallbackTitle && (
          <span className="text-xs font-medium text-center line-clamp-2 opacity-70">{fallbackTitle}</span>
        )}
      </div>
    );
  }

  return (
    <>
      {!loaded && (
        <div className="absolute inset-0 bg-slate-200 dark:bg-slate-800 animate-pulse" />
      )}
      <img
        src={src}
        alt={alt}
        onLoad={() => setLoaded(true)}
        onError={() => setErrored(true)}
        className={`w-full h-full object-cover transition-all duration-500 group-hover:scale-105 ${
          loaded ? 'opacity-100' : 'opacity-0'
        }`}
        referrerPolicy="no-referrer"
      />
    </>
  );
};

export const DynsiteCarousel: React.FC<Props> = ({
  items,
  onNavigate,
  theme = 'light',
  settings = {},
}) => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [activeSlide, setActiveSlide] = useState(0);

  const {
    carouselCardClass: defaultCardClass,
    carouselTitleClass: defaultTitleClass,
    carouselCtaClass: defaultCtaClass,
  } = getThemeClasses(theme);

  const handleUrlClick = (e: React.MouseEvent<HTMLAnchorElement>, ctaUrl: string) => {
    if (ctaUrl && onNavigate && !ctaUrl.startsWith('http') && !ctaUrl.startsWith('mailto:') && !ctaUrl.startsWith('tel:')) {
      e.preventDefault();
      onNavigate(ctaUrl);
    }
  };

  const scrollByCard = (dir: -1 | 1) => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const step = Math.min(360, el.clientWidth * 0.85);
    el.scrollBy({ left: dir * step, behavior: 'smooth' });
  };

  const handleScroll = () => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const cardWidth = 320;
    const idx = Math.round(el.scrollLeft / cardWidth);
    setActiveSlide(Math.max(0, Math.min(items.length - 1, idx)));
  };

  if (!items || items.length === 0) return null;

  const isRetroTheme = theme === 'retro';
  const isDarkTheme = theme === 'dark' || theme === 'slate';
  const isSunriseTheme = theme === 'sunrise';

  return (
    <div className="my-10 w-full relative group/carousel">
      {/* Desktop Navigation Arrows */}
      {items.length > 1 && (
        <div className="hidden md:flex items-center justify-end gap-2 mb-3 px-1">
          <span className={`text-xs font-medium mr-auto tabular-nums ${isSunriseTheme ? 'text-[#6B5D52]' : 'text-slate-400'}`}>
            {activeSlide + 1} / {items.length}
          </span>
          <button
            type="button"
            onClick={() => scrollByCard(-1)}
            aria-label="Previous slide"
            className={`rounded-full border flex items-center justify-center transition-colors ${
              isSunriseTheme
                ? 'w-11 h-11 border-[#F2E4D0] bg-white text-[#3A2A1E] hover:bg-[#FFF1DA] shadow-xs'
                : isDarkTheme
                  ? 'w-9 h-9 border-slate-700 bg-slate-900 text-slate-200 hover:bg-slate-800'
                  : 'w-9 h-9 border-slate-200 bg-white text-slate-700 hover:bg-slate-50 shadow-xs'
            }`}
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => scrollByCard(1)}
            aria-label="Next slide"
            className={`rounded-full border flex items-center justify-center transition-colors ${
              isSunriseTheme
                ? 'w-11 h-11 border-[#F2E4D0] bg-white text-[#3A2A1E] hover:bg-[#FFF1DA] shadow-xs'
                : isDarkTheme
                  ? 'w-9 h-9 border-slate-700 bg-slate-900 text-slate-200 hover:bg-slate-800'
                  : 'w-9 h-9 border-slate-200 bg-white text-slate-700 hover:bg-slate-50 shadow-xs'
            }`}
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Horizontal Snap Carousel with Subtle Edge Fade */}
      <div
        ref={scrollContainerRef}
        onScroll={handleScroll}
        className="flex overflow-x-auto gap-5 pb-4 pt-2 scrollbar-hide snap-x snap-mandatory px-4 -mx-4 scroll-smooth md:[mask-image:linear-gradient(to_right,transparent,black_16px,black_calc(100%-16px),transparent)]"
      >
        {items.map((item, idx) => {
          const anyItem = item as any;
          const rawStyle = [
            item.styleOverride,
            item.style_override,
            anyItem['style override'],
            item.style,
            item.type,
          ]
            .filter(Boolean)
            .join(' ')
            .trim();

          const normStyle = rawStyle.toLowerCase().replace(/[-_ ]/g, '_');

          const isDark = normStyle.includes('carousel_card_dark') || normStyle.includes('card_dark') || normStyle.includes('dark');
          const isGradient = normStyle.includes('carousel_card_gradient') || normStyle.includes('card_gradient') || normStyle.includes('gradient');
          const isModern = normStyle.includes('carousel_card_modern') || normStyle.includes('card_modern') || normStyle.includes('modern');
          const disableNotch = normStyle.includes('classic') || normStyle.includes('flat') || isRetroTheme;

          let cardClass = defaultCardClass;
          let titleClass = defaultTitleClass;
          let ctaClass = defaultCtaClass;
          let descClass = isSunriseTheme
            ? 'text-[14px] text-[#5C4F45] mb-3 line-clamp-3 leading-[1.55]'
            : 'text-xs text-slate-600 dark:text-slate-300 mb-3 line-clamp-3 leading-relaxed';
          let notchSurfaceColor = isDarkTheme
            ? (theme === 'slate' ? '#1e293b' : '#131218')
            : theme === 'warm' || theme === 'cream'
              ? '#fffdfb'
              : '#ffffff';
          let notchAccentText = isSunriseTheme
            ? 'text-[#B04F06]'
            : isDarkTheme
              ? 'text-slate-300'
              : 'text-slate-700';

          if (isDark) {
            cardClass =
              'min-w-[280px] sm:min-w-[320px] max-w-[360px] snap-center shrink-0 bg-slate-950 text-white border border-slate-800/80 rounded-3xl shadow-xl hover:border-indigo-500/50 transition-all duration-300 overflow-hidden flex flex-col justify-between group';
            titleClass = 'font-bold text-white text-lg mb-2 leading-snug';
            ctaClass = 'mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-indigo-400 hover:text-indigo-300 tracking-wide transition-colors';
            descClass = 'text-xs text-slate-300 mb-3 line-clamp-3 leading-relaxed';
            notchSurfaceColor = '#020617';
            notchAccentText = 'text-indigo-300';
          } else if (isGradient) {
            cardClass =
              'min-w-[280px] sm:min-w-[320px] max-w-[360px] snap-center shrink-0 bg-gradient-to-br from-indigo-900 via-slate-900 to-purple-950 text-white border border-indigo-500/30 rounded-3xl shadow-xl hover:border-indigo-400/60 transition-all duration-300 overflow-hidden flex flex-col justify-between group';
            titleClass = 'font-bold text-white text-lg mb-2 leading-snug';
            ctaClass = 'mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-purple-300 hover:text-white tracking-wide transition-colors';
            descClass = 'text-xs text-purple-100/90 mb-3 line-clamp-3 leading-relaxed';
            notchSurfaceColor = '#1e1b4b';
            notchAccentText = 'text-purple-200';
          } else if (isModern) {
            cardClass =
              'min-w-[280px] sm:min-w-[320px] max-w-[360px] snap-center shrink-0 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-lg hover:shadow-xl hover:border-indigo-500/40 transition-all duration-300 overflow-hidden flex flex-col justify-between group';
            titleClass = 'font-bold text-slate-900 dark:text-slate-100 text-lg mb-2 leading-snug';
            ctaClass = 'mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:text-indigo-500 tracking-wide transition-colors';
            descClass = 'text-xs text-slate-600 dark:text-slate-400 mb-3 line-clamp-3 leading-relaxed';
            notchSurfaceColor = isDarkTheme ? '#0f172a' : '#ffffff';
            notchAccentText = isDarkTheme ? 'text-indigo-300' : 'text-indigo-700';
          } else if (rawStyle && rawStyle.trim() !== '') {
            const resolved = resolveThemeStyle(rawStyle, settings, '');
            if (resolved && !resolved.toLowerCase().includes('carousel')) {
              cardClass = `min-w-[280px] sm:min-w-[320px] max-w-[360px] snap-center shrink-0 overflow-hidden flex flex-col justify-between group ${resolved}`;
            }
          }

          const rawImg = item.imageUrl || (item.ctaUrl && item.ctaUrl.startsWith('http') ? item.ctaUrl : '');
          const imgUrl = resolveImageUrl(rawImg);
          const itemTags: string[] = item.tags && item.tags.length > 0
            ? item.tags
            : anyItem.tag
              ? [anyItem.tag]
              : anyItem.category
                ? [anyItem.category]
                : [];
          const hasImage = Boolean(imgUrl && imgUrl.trim() !== '');
          const primaryCategory = itemTags[0];

          return (
            <motion.div
              key={`carousel-item-${idx}-${item.id || 'node'}`}
              initial={{ opacity: 0, x: 16 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ delay: Math.min(idx * 0.06, 0.3), duration: 0.25 }}
              viewport={{ once: true }}
              className={cardClass}
            >
              {hasImage && (
                <div className={`relative h-48 overflow-hidden bg-slate-950/15 shrink-0 ${!disableNotch ? 'rounded-t-2xl' : ''}`}>
                  <CarouselMedia src={imgUrl} alt={item.content || 'Carousel slide'} fallbackTitle={item.content} />

                  {/* Measured contrast scrim for crisp foreground legibility */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-black/15 pointer-events-none" />

                  {/* Rating indicator (clean tabular-nums) */}
                  {item.rating ? (
                    <div className="absolute top-3.5 right-3.5 bg-slate-950/75 backdrop-blur-md px-2.5 py-1 rounded-full flex items-center gap-1 text-amber-400 shadow-md">
                      <Star size={11} fill="currentColor" />
                      <span className="text-[11px] font-bold tabular-nums text-white">{item.rating}</span>
                    </div>
                  ) : null}

                  {/* Architectural Curved-Notch Category Tab (Bottom-Left) */}
                  {!disableNotch && primaryCategory && !isGradient && (
                    <div
                      className="absolute bottom-0 left-0 z-10 pr-4 pt-2 pb-1 pl-4 rounded-tr-2xl flex items-center"
                      style={{ backgroundColor: notchSurfaceColor }}
                    >
                      <span className={`text-[11px] font-bold tracking-tight ${notchAccentText}`}>
                        {primaryCategory}
                      </span>
                      {/* Concave top-left corner fillet */}
                      <svg
                        className="absolute -top-4 left-0 w-4 h-4 pointer-events-none"
                        viewBox="0 0 16 16"
                        fill="none"
                        aria-hidden="true"
                      >
                        <path d="M0 16 L0 0 A16 16 0 0 0 16 16 Z" fill={notchSurfaceColor} />
                      </svg>
                      {/* Concave bottom-right corner fillet */}
                      <svg
                        className="absolute bottom-0 -right-4 w-4 h-4 pointer-events-none"
                        viewBox="0 0 16 16"
                        fill="none"
                        aria-hidden="true"
                      >
                        <path d="M0 16 L0 0 A16 16 0 0 0 16 16 Z" fill={notchSurfaceColor} />
                      </svg>
                    </div>
                  )}

                  {/* Architectural Curved-Notch Action Button (Bottom-Right) */}
                  {!disableNotch && item.ctaUrl && !isGradient && (
                    <div
                      className="absolute bottom-0 right-0 z-10 pt-2 pl-2 rounded-tl-2xl"
                      style={{ backgroundColor: notchSurfaceColor }}
                    >
                      <a
                        href={item.ctaUrl}
                        onClick={(e) => handleUrlClick(e, item.ctaUrl!)}
                        aria-label={item.ctaLabel || `Open ${item.content}`}
                        className={`w-9 h-9 rounded-full text-white flex items-center justify-center shadow-md transition-transform group-hover:scale-105 ${
                          isSunriseTheme ? 'bg-[#C2560F] hover:bg-[#A94A0C]' : 'bg-indigo-600 hover:bg-indigo-500'
                        }`}
                      >
                        <ArrowUpRight className="w-4 h-4" />
                      </a>
                      {/* Concave left corner fillet */}
                      <svg
                        className="absolute bottom-0 -left-4 w-4 h-4 pointer-events-none"
                        viewBox="0 0 16 16"
                        fill="none"
                        aria-hidden="true"
                      >
                        <path d="M16 16 L16 0 A16 16 0 0 1 0 16 Z" fill={notchSurfaceColor} />
                      </svg>
                      {/* Concave top corner fillet */}
                      <svg
                        className="absolute -top-4 right-0 w-4 h-4 pointer-events-none"
                        viewBox="0 0 16 16"
                        fill="none"
                        aria-hidden="true"
                      >
                        <path d="M16 16 L16 0 A16 16 0 0 1 0 16 Z" fill={notchSurfaceColor} />
                      </svg>
                    </div>
                  )}
                </div>
              )}

              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  {/* Quiet, unboxed metadata line (Zero-Pill Discipline) */}
                  {itemTags.length > 0 && (!hasImage || disableNotch || isGradient || itemTags.length > 1) && (
                    <div className="flex flex-wrap items-center gap-1.5 text-xs font-medium opacity-70 mb-2">
                      {(hasImage && !disableNotch && !isGradient ? itemTags.slice(1) : itemTags).map((tag: string, tIdx: number, arr) => (
                        <React.Fragment key={`tag-${idx}-${tIdx}-${tag}`}>
                          <span>{tag}</span>
                          {tIdx < arr.length - 1 && <span aria-hidden="true">·</span>}
                        </React.Fragment>
                      ))}
                    </div>
                  )}

                  {item.content && <h3 className={titleClass}>{item.content}</h3>}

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
                      <span>{item.ctaLabel && item.ctaLabel.length < 24 ? item.ctaLabel : 'Explore'}</span>
                      <ArrowRight size={13} className="transition-transform group-hover:translate-x-1" />
                    </a>
                  </div>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Scroll Indicator Dots */}
      {items.length > 1 && (
        <div className="flex items-center justify-center gap-1.5 mt-2">
          {items.map((_, idx) => (
            <span
              key={`dot-${idx}`}
              className={`h-1.5 rounded-full transition-all duration-200 ${
                idx === activeSlide
                  ? isSunriseTheme
                    ? 'w-6 bg-[#B04F06]'
                    : 'w-5 bg-indigo-600 dark:bg-indigo-400'
                  : isSunriseTheme
                    ? 'w-1.5 bg-[#D8C7B5]'
                    : 'w-1.5 bg-slate-300 dark:bg-slate-700'
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
};
