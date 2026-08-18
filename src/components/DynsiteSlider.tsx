import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, ChevronRight, Star, ArrowRight, Play, Pause, MapPin } from 'lucide-react';
import { DynpageContentItem } from '../types';
import { resolveImageUrl } from '../utils/themeUtils';
import { cleanTailwindClassString } from '../utils/typographyUtils';

interface Hotspot {
  x: number; // percentage (0 - 100)
  y: number; // percentage (0 - 100)
  label: string;
  url?: string;
  price?: string;
}

interface DynsiteSliderProps {
  items: DynpageContentItem[];
  onNavigate?: (page: string) => void;
  theme?: string;
  settings?: Record<string, string>;
  autoPlayInterval?: number; // default 4000ms
}

export const DynsiteSlider: React.FC<DynsiteSliderProps> = ({
  items,
  onNavigate,
  theme = 'light',
  settings = {},
  autoPlayInterval = 4500,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [activeHotspot, setActiveHotspot] = useState<number | null>(null);

  // Expand items if any item contains multiple comma/pipe separated image URLs
  const slides: (DynpageContentItem & { slideUniqueKey: string })[] = [];
  if (items && items.length > 0) {
    items.forEach((item, itemIdx) => {
      const rawImg = item.imageUrl || (item.ctaUrl && item.ctaUrl.startsWith('http') ? item.ctaUrl : '');
      if (rawImg && (rawImg.includes(',') || (rawImg.includes('|') && !rawImg.includes('x:')))) {
        const urls = rawImg.split(/[,|]/).map(u => u.trim()).filter(u => u.startsWith('http') || u.startsWith('/') || u.startsWith('data:'));
        if (urls.length > 0) {
          urls.forEach((url, uIdx) => {
            slides.push({
              ...item,
              id: item.id ? `${item.id}-sub-${uIdx}` : `item-${itemIdx}-sub-${uIdx}`,
              slideUniqueKey: `slide-${itemIdx}-${uIdx}`,
              imageUrl: url,
            });
          });
        } else {
          slides.push({
            ...item,
            id: item.id || `item-${itemIdx}`,
            slideUniqueKey: `slide-${itemIdx}-0`,
          });
        }
      } else {
        slides.push({
          ...item,
          id: item.id || `item-${itemIdx}`,
          slideUniqueKey: `slide-${itemIdx}-0`,
        });
      }
    });
  }

  if (slides.length === 0) return null;

  // Auto-play timer
  useEffect(() => {
    if (slides.length <= 1 || isPaused) return;

    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % slides.length);
      setActiveHotspot(null);
    }, autoPlayInterval);

    return () => clearInterval(timer);
  }, [slides.length, isPaused, autoPlayInterval]);

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % slides.length);
    setActiveHotspot(null);
  };

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + slides.length) % slides.length);
    setActiveHotspot(null);
  };

  const currentItem = slides[currentIndex];
  const rawImg = currentItem?.imageUrl || (currentItem?.ctaUrl && currentItem.ctaUrl.startsWith('http') ? currentItem.ctaUrl : '');
  const imgUrl = resolveImageUrl(rawImg);

  // Parse hotspots if present on current item
  const parseHotspots = (item: DynpageContentItem): Hotspot[] => {
    const anyItem = item as any;
    if (!anyItem) return [];
    if (Array.isArray(anyItem.hotspots)) return anyItem.hotspots;

    // Case-insensitive & variant lookup for hotspot column string
    let rawHotspotVal =
      anyItem.hotspot ||
      anyItem.hotspots ||
      anyItem.Hotspot ||
      anyItem.Hotspots ||
      anyItem.pins ||
      anyItem.Pins ||
      anyItem['hot spots'] ||
      anyItem['hot_spots'] ||
      anyItem.HotSpots ||
      '';

    if (!rawHotspotVal) {
      const keys = Object.keys(anyItem);
      const matchedKey = keys.find(k => {
        const nk = k.toLowerCase().replace(/[\s_-]+/g, '');
        return nk === 'hotspot' || nk === 'hotspots' || nk === 'pins' || nk === 'pin';
      });
      if (matchedKey) {
        rawHotspotVal = anyItem[matchedKey];
      }
    }

    const hotspotStr = String(rawHotspotVal || '').trim();
    if (!hotspotStr) return [];

    // Parse string format: "x:25%,y:40%,label:Modern Sofa,url:/sofa | x:70%,y:60%,label:Lamp,price:$49"
    // Also supports pipe '|', semicolon ';', or newline separators between multiple pins
    const parts = hotspotStr.split(/[|\n]+/).filter(Boolean);

    return parts
      .map(part => {
        const hObj: Partial<Hotspot> = { x: 50, y: 50, label: '' };
        // Split key-value pairs by comma or semicolon
        const pairs = part.split(/[,;]/).filter(Boolean);

        pairs.forEach(pair => {
          const colonIdx = pair.indexOf(':');
          if (colonIdx === -1) return;
          const k = pair.substring(0, colonIdx).trim().toLowerCase().replace(/[\s_-]+/g, '');
          const v = pair.substring(colonIdx + 1).trim();

          if (!k || !v) return;

          if (k === 'x' || k === 'left' || k === 'posx') {
            const parsed = parseFloat(v.replace('%', ''));
            if (!isNaN(parsed)) hObj.x = parsed;
          } else if (k === 'y' || k === 'top' || k === 'posy') {
            const parsed = parseFloat(v.replace('%', ''));
            if (!isNaN(parsed)) hObj.y = parsed;
          } else if (['label', 'title', 'name', 'text', 'product', 'item'].includes(k)) {
            hObj.label = v;
          } else if (['url', 'link', 'href', 'target'].includes(k)) {
            hObj.url = v;
          } else if (['price', 'cost', 'amount'].includes(k)) {
            hObj.price = v;
          }
        });

        return hObj as Hotspot;
      })
      .filter(h => h.label);
  };

  const hotspots = parseHotspots(currentItem);

  const handleCtaClick = (e: React.MouseEvent, url?: string) => {
    if (url && onNavigate && !url.startsWith('http') && !url.startsWith('mailto:') && !url.startsWith('tel:')) {
      e.preventDefault();
      onNavigate(url);
    }
  };

  const tags = currentItem?.tags || ((currentItem as any)?.tag ? [(currentItem as any).tag] : []);

  const rawStyle = currentItem?.style || (currentItem as any)?.styleOverride || (currentItem as any)?.style_override || (currentItem as any)?.['style override'] || '';

  // Extract inline CSS styles (aspectRatio, height) to guarantee support for runtime values like aspect-[21/9] or h-[400px]
  const inlineContainerStyle: React.CSSProperties = {};

  // Parse aspect ratio like aspect-[21/9], aspect-[16/9], aspect-[2.4/1], aspect-video, aspect-square
  const aspectBracketMatch = rawStyle.match(/aspect-\[([0-9./]+)\]/);
  if (aspectBracketMatch) {
    inlineContainerStyle.aspectRatio = aspectBracketMatch[1].replace('/', ' / ');
  } else if (rawStyle.includes('aspect-video')) {
    inlineContainerStyle.aspectRatio = '16 / 9';
  } else if (rawStyle.includes('aspect-square')) {
    inlineContainerStyle.aspectRatio = '1 / 1';
  }

  // Parse height like h-[450px], h-[50vh], h-64, h-80, h-96
  const heightBracketMatch = rawStyle.match(/h-\[([0-9a-zA-Z%vhpx]+)\]/);
  if (heightBracketMatch) {
    inlineContainerStyle.height = heightBracketMatch[1];
  } else {
    const fixedHeightMap: Record<string, string> = {
      'h-48': '12rem',
      'h-64': '16rem',
      'h-72': '18rem',
      'h-80': '20rem',
      'h-96': '24rem',
    };
    for (const [hClass, hVal] of Object.entries(fixedHeightMap)) {
      if (rawStyle.includes(hClass)) {
        inlineContainerStyle.height = hVal;
        break;
      }
    }
  }

  // Default fallback aspect ratio if neither custom height nor aspect ratio specified
  if (!inlineContainerStyle.aspectRatio && !inlineContainerStyle.height) {
    inlineContainerStyle.aspectRatio = '21 / 9';
  }

  const containerClasses = cleanTailwindClassString(`relative w-full bg-slate-900 rounded-3xl overflow-hidden shadow-2xl border border-slate-800 flex items-center justify-center group ${rawStyle}`);

  return (
    <div 
      className="my-8 w-full max-w-5xl mx-auto px-2 sm:px-4"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div 
        className={containerClasses}
        style={inlineContainerStyle}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={`slide-idx-${currentIndex}-${currentItem?.slideUniqueKey || currentItem?.id || currentIndex}`}
            initial={{ opacity: 0, scale: 1.03 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-0 w-full h-full"
          >
            {/* Background Image */}
            {imgUrl ? (
              <img
                src={imgUrl}
                alt={currentItem.content || 'Slider image'}
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-indigo-950 via-slate-900 to-purple-950 flex items-center justify-center p-8 text-center" />
            )}

            {/* Gradient Dark Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/40 to-transparent" />

            {/* Content Overlay */}
            <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-10 z-10 flex flex-col justify-end max-w-3xl">
              {tags.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-3">
                  {tags.map((tag, tIdx) => (
                    <span 
                      key={`slider-tag-${currentIndex}-${tIdx}-${tag}`}
                      className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-indigo-300 bg-indigo-950/80 border border-indigo-800/60 rounded-lg backdrop-blur-md"
                    >
                      {tag}
                    </span>
                  ))}
                  {currentItem.rating && (
                    <span className="px-2.5 py-1 text-[10px] font-bold text-amber-300 bg-slate-900/80 border border-amber-500/30 rounded-lg backdrop-blur-md flex items-center gap-1">
                      <Star size={11} fill="currentColor" />
                      {currentItem.rating}
                    </span>
                  )}
                </div>
              )}

              {currentItem.content && (
                <h3 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-white tracking-tight leading-tight mb-2 drop-shadow-md">
                  {currentItem.content}
                </h3>
              )}

              {currentItem.ctaLabel && currentItem.ctaLabel !== currentItem.content && (
                <p className="text-xs sm:text-sm text-slate-300 line-clamp-2 max-w-xl mb-4 font-normal leading-relaxed">
                  {currentItem.ctaLabel}
                </p>
              )}

              {currentItem.ctaUrl && (
                <div>
                  <a
                    href={currentItem.ctaUrl}
                    onClick={(e) => handleCtaClick(e, currentItem.ctaUrl)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow-lg transition-all transform hover:-translate-y-0.5 active:translate-y-0"
                  >
                    <span>{currentItem.ctaLabel && currentItem.ctaLabel.length < 20 ? currentItem.ctaLabel : 'Explore Now'}</span>
                    <ArrowRight size={14} />
                  </a>
                </div>
              )}
            </div>

            {/* Hotspots Overlay */}
            {hotspots.map((hs, hIdx) => {
              const isActive = activeHotspot === hIdx;
              return (
                <div
                  key={`hotspot-${currentItem?.id || currentIndex}-${hIdx}-${hs.label}`}
                  style={{ left: `${hs.x}%`, top: `${hs.y}%` }}
                  className="absolute z-20 transform -translate-x-1/2 -translate-y-1/2"
                >
                  <button
                    onClick={() => setActiveHotspot(isActive ? null : hIdx)}
                    className="relative group/spot flex items-center justify-center p-2 rounded-full bg-white/90 text-indigo-600 shadow-xl border-2 border-indigo-500 hover:scale-110 transition-transform"
                  >
                    <span className="absolute inset-0 rounded-full bg-indigo-500 animate-ping opacity-75" />
                    <MapPin size={14} className="relative z-10" />
                  </button>

                  {/* Hotspot Tooltip Popover */}
                  {(isActive || activeHotspot === null) && (
                    <div className={`absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 p-3 rounded-xl bg-slate-900/95 text-white border border-slate-700 shadow-2xl backdrop-blur-md text-xs transition-all pointer-events-auto ${isActive ? 'opacity-100 scale-100' : 'opacity-0 group-hover/spot:opacity-100 scale-95 pointer-events-none'}`}>
                      <div className="font-bold text-slate-100 mb-0.5">{hs.label}</div>
                      {hs.price && <div className="text-indigo-400 font-semibold mb-1">{hs.price}</div>}
                      {hs.url && (
                        <a
                          href={hs.url}
                          onClick={(e) => handleCtaClick(e, hs.url)}
                          className="inline-flex items-center gap-1 text-[11px] text-indigo-400 hover:text-indigo-300 font-bold underline mt-1"
                        >
                          <span>View item</span>
                          <ArrowRight size={10} />
                        </a>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </motion.div>
        </AnimatePresence>

        {/* Prev / Next Controls */}
        {slides.length > 1 && (
          <>
            <button
              onClick={handlePrev}
              className="absolute left-4 z-20 p-2.5 rounded-full bg-slate-950/60 hover:bg-slate-900/90 text-white backdrop-blur border border-white/20 opacity-0 group-hover:opacity-100 transition-all shadow-xl"
              aria-label="Previous Slide"
            >
              <ChevronLeft size={18} />
            </button>

            <button
              onClick={handleNext}
              className="absolute right-4 z-20 p-2.5 rounded-full bg-slate-950/60 hover:bg-slate-900/90 text-white backdrop-blur border border-white/20 opacity-0 group-hover:opacity-100 transition-all shadow-xl"
              aria-label="Next Slide"
            >
              <ChevronRight size={18} />
            </button>
          </>
        )}

        {/* Auto-play pause indicator toggle button */}
        {slides.length > 1 && (
          <button
            onClick={() => setIsPaused(!isPaused)}
            className="absolute top-4 right-4 z-20 px-2.5 py-1 rounded-full bg-slate-950/60 text-slate-300 hover:text-white border border-white/10 text-[10px] font-medium backdrop-blur flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity"
          >
            {isPaused ? <Play size={10} /> : <Pause size={10} />}
            <span>{isPaused ? 'Paused' : 'Auto'}</span>
          </button>
        )}
      </div>

      {/* Navigation Indicators & Count */}
      {slides.length > 1 && (
        <div className="flex items-center justify-between mt-3 px-2">
          <div className="flex items-center gap-1.5">
            {slides.map((slideItem, idx) => (
              <button
                key={`slider-dot-${idx}-${slideItem.slideUniqueKey || slideItem.id || 'slide'}`}
                onClick={() => {
                  setCurrentIndex(idx);
                  setActiveHotspot(null);
                }}
                className={`h-2 rounded-full transition-all ${
                  idx === currentIndex 
                    ? 'w-7 bg-indigo-600 dark:bg-indigo-500' 
                    : 'w-2 bg-slate-300 dark:bg-slate-700 hover:bg-slate-400'
                }`}
                aria-label={`Go to slide ${idx + 1}`}
              />
            ))}
          </div>

          <div className="text-xs font-semibold text-slate-400 dark:text-slate-500 tracking-wider">
            {currentIndex + 1} / {slides.length}
          </div>
        </div>
      )}
    </div>
  );
};
