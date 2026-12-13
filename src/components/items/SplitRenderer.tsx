import React from 'react';
import { motion } from 'motion/react';
import { ExternalLink } from 'lucide-react';
import { DynpageContentItem } from '../../types';
import { resolveImageUrl } from '../../utils/themeUtils';
import { applyTypographyOverrides, parseCssAndTailwind } from '../../utils/typographyUtils';
import { resolveThemeStyle } from '../../utils/themeResolver';

interface SplitRendererProps {
  item: DynpageContentItem;
  theme?: string;
  settings?: Record<string, string>;
  onNavigate?: (page: string) => void;
}

export const SplitRenderer: React.FC<SplitRendererProps> = ({ item, theme = 'light', settings, onNavigate }) => {
  const rawStyle = (item.styleOverride || item.style_override || (item as any)['style override'] || '').trim();
  const resolvedStyle = resolveThemeStyle(rawStyle, settings, '');
  const styleLower = resolvedStyle.toLowerCase();

  const isPortraitCircle = /\bportrait[_\s-]*circle\b/i.test(rawStyle) || /\bportrait[_\s-]*circle\b/i.test(styleLower);
  const isSunrisePhoto = /\b(sunrise[_\s-]*photo|photo[_\s-]*28)\b/i.test(rawStyle) || /\b(sunrise[_\s-]*photo|photo[_\s-]*28)\b/i.test(styleLower);
  const isSunrise = theme === 'sunrise' || isPortraitCircle || isSunrisePhoto || /\bsunrise\b/i.test(rawStyle);

  const cleanedResolvedStyle = resolvedStyle
    .replace(/\bportrait[_\s-]*circle\b/gi, '')
    .replace(/\b(sunrise[_\s-]*photo|photo[_\s-]*28)\b/gi, '')
    .replace(/\bsunrise\b/gi, '')
    .replace(/\s+/g, ' ')
    .trim();

  // Image is on the left by default unless explicitly specified right
  const isImageRight = styleLower.includes('right') || styleLower.includes('image-right');
  const isImageLeft = !isImageRight;
  
  let textStyle = "text-lg leading-relaxed text-slate-700";
  if (isSunrise) textStyle = "text-[16px] sm:text-[17px] leading-[1.65] text-[#5C4F45]";
  else if (theme === "dark") textStyle = "text-lg leading-relaxed text-zinc-300";
  else if (theme === "slate") textStyle = "text-lg leading-relaxed text-slate-300";
  else if (theme === "retro") textStyle = "text-base md:text-lg leading-relaxed text-[#1a1a1a] font-mono font-medium";
  else if (theme === "warm" || theme === "cream") textStyle = "font-serif text-lg md:text-xl leading-relaxed text-[#3e312b]";

  const compiledTextStyle = applyTypographyOverrides(textStyle, cleanedResolvedStyle);

  let imageWrapperClass = "rounded-2xl overflow-hidden shadow-lg border border-slate-200 bg-white w-full h-full";
  if (isPortraitCircle) {
    imageWrapperClass = "w-[220px] sm:w-[240px] aspect-square rounded-full overflow-hidden border-[6px] border-[#FFF4E0] shadow-[0_12px_30px_rgba(74,51,38,0.12)] mx-auto bg-[#FFE2B0]";
  } else if (isSunrisePhoto || isSunrise) {
    imageWrapperClass = "rounded-[28px] overflow-hidden shadow-[0_12px_30px_rgba(74,51,38,0.10)] border border-[#F2E4D0] bg-[#FFF4E0] w-full h-full";
  } else if (theme === "dark") {
    imageWrapperClass = "rounded-2xl overflow-hidden shadow-xl border border-zinc-850 bg-[#13131a] w-full h-full";
  } else if (theme === "slate") {
    imageWrapperClass = "rounded-2xl overflow-hidden shadow-xl border border-slate-700 bg-[#1e293b] w-full h-full";
  } else if (theme === "retro") {
    imageWrapperClass = "rounded-none overflow-hidden border-4 border-[#1a1a1a] bg-white shadow-[6px_6px_0px_0px_rgba(26,26,26,1)] w-full h-full";
  } else if (theme === "warm" || theme === "cream") {
    imageWrapperClass = "rounded-xl overflow-hidden shadow-md border border-orange-100 bg-[#fffdfb] w-full h-full";
  }

  const isExternal = item.ctaUrl?.startsWith('http');
  let btnClass = "inline-flex items-center gap-2 px-6 py-2.5 bg-indigo-600 text-white rounded-full font-medium shadow-md hover:bg-indigo-700 transition-colors self-start";
  if (isSunrise) {
    btnClass = "inline-flex items-center justify-center gap-2 min-h-[44px] px-7 py-3 bg-[#C2560F] hover:bg-[#A94A0C] text-white rounded-full font-semibold shadow-sm transition-all active:scale-[0.97] self-start";
  } else if (theme === "dark") {
    btnClass = "inline-flex items-center gap-2 px-6 py-2.5 bg-indigo-500 text-white rounded-full font-medium shadow-lg hover:bg-indigo-600 transition-all shadow-indigo-950/40 self-start";
  } else if (theme === "slate") {
    btnClass = "inline-flex items-center gap-2 px-6 py-2.5 bg-cyan-500 text-slate-950 rounded-lg font-bold shadow-md hover:bg-cyan-400 transition-colors self-start";
  } else if (theme === "retro") {
    btnClass = "inline-flex items-center gap-2 px-6 py-2.5 bg-white text-[#1a1a1a] border-4 border-[#1a1a1a] shadow-[4px_4px_0px_0px_rgba(26,26,26,1)] rounded-none font-black hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-[2px_2px_0px_0px_rgba(26,26,26,1)] transition-all uppercase tracking-wide text-xs self-start";
  } else if (theme === "warm" || theme === "cream") {
    btnClass = "inline-flex items-center gap-2 px-6 py-2.5 bg-amber-700 text-[#fdfaf6] rounded-xl font-medium shadow-md hover:bg-amber-800 transition-all self-start";
  }

  const handleUrlClick = (e: React.MouseEvent) => {
    if (item.ctaUrl && onNavigate && !item.ctaUrl.startsWith('http')) {
      e.preventDefault();
      onNavigate(item.ctaUrl);
    }
  };

  const eyebrowLabel = isSunrise && item.tags && item.tags[0] ? item.tags[0] : null;

  const textSection = (
    <div className="flex flex-col justify-center space-y-4 py-2">
      {eyebrowLabel && (
        <span className="text-[13px] font-semibold uppercase tracking-[0.12em] sunrise-eyebrow">
          {eyebrowLabel}
        </span>
      )}
      <div className={`${compiledTextStyle} whitespace-pre-wrap max-w-none`}>
        {item.content}
      </div>
      {item.ctaUrl && (
        <motion.a
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          href={item.ctaUrl}
          onClick={handleUrlClick}
          target={isExternal ? "_blank" : undefined}
          rel={isExternal ? "noopener noreferrer" : undefined}
          className={btnClass}
        >
          {item.ctaLabel || "Learn More"}
          {isExternal && <ExternalLink size={16} />}
        </motion.a>
      )}
    </div>
  );

  const imageSection = item.imageUrl ? (
    <div className={isPortraitCircle ? "flex items-center justify-center py-2" : "aspect-[4/3] w-full min-h-[220px] md:min-h-[320px]"}>
      <div className={imageWrapperClass}>
        <img 
          src={resolveImageUrl(item.imageUrl)} 
          alt={item.content || "Split panel illustration"}
          className={`w-full h-full object-cover ${isPortraitCircle || isSunrisePhoto || isSunrise ? 'object-[center_20%]' : ''}`}
          referrerPolicy="no-referrer"
        />
      </div>
    </div>
  ) : null;

  const defaultContainerClass = isSunrise
    ? "my-6 w-full p-6 sm:p-8 rounded-[24px] border border-[#F2E4D0] bg-white shadow-[0_10px_30px_rgba(74,51,38,0.06)]"
    : "my-6 w-full p-6 md:p-8 rounded-3xl border border-slate-200 bg-white/80 backdrop-blur-sm shadow-md";
  const { tailwindClasses, inlineStyle } = parseCssAndTailwind(cleanedResolvedStyle);
  const hasExplicitLayout = tailwindClasses !== '' || Object.keys(inlineStyle).length > 0;
  const containerClass = hasExplicitLayout
    ? `my-6 w-full ${tailwindClasses || cleanedResolvedStyle}`
    : defaultContainerClass;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className={containerClass}
      style={inlineStyle}
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 items-center">
        {isImageLeft ? (
          <>
            {imageSection}
            {textSection}
          </>
        ) : (
          <>
            {textSection}
            {imageSection}
          </>
        )}
      </div>
    </motion.div>
  );
};
