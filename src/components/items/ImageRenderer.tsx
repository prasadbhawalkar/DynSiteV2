import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Lock, Globe, Image as ImageIcon } from 'lucide-react';
import { DynpageContentItem } from '../../types';
import { resolveImageUrl } from '../../utils/themeUtils';
import { resolveThemeStyle } from '../../utils/themeResolver';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
}

const ResilientImage: React.FC<ResilientImageProps> = ({ src, alt, className = '' }) => {
  const [loaded, setLoaded] = useState(false);
  const [errored, setErrored] = useState(false);

  if (errored || !src) {
    return (
      <div className="w-full h-56 bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-800 dark:to-slate-900 flex flex-col items-center justify-center p-6 text-slate-400">
        <ImageIcon className="w-8 h-8 mb-2 opacity-50" />
        <span className="text-xs font-medium text-center">{alt}</span>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full">
      {!loaded && (
        <div className="w-full h-56 bg-slate-200 dark:bg-slate-800 animate-pulse" />
      )}
      <img
        src={src}
        alt={alt}
        onLoad={() => setLoaded(true)}
        onError={() => setErrored(true)}
        className={`${className} transition-opacity duration-300 ${loaded ? 'opacity-100' : 'opacity-0 absolute inset-0'}`}
        referrerPolicy="no-referrer"
      />
    </div>
  );
};

interface ImageRendererProps {
  item: DynpageContentItem;
  theme?: string;
  settings?: Record<string, string>;
}

export const ImageRenderer: React.FC<ImageRendererProps> = ({ 
  item, 
  theme = 'light',
  settings = {}
}) => {
  const anyItem = item as any;

  // Extract possible image URL from all potential fields
  let rawUrl = item.imageUrl || item.ctaUrl || '';
  if (!rawUrl && item.content && (item.content.startsWith('http') || item.content.startsWith('/') || item.content.includes('.'))) {
    rawUrl = item.content;
  }
  if (!rawUrl && item.ctaLabel && (item.ctaLabel.startsWith('http') || item.ctaLabel.startsWith('/'))) {
    rawUrl = item.ctaLabel;
  }

  const imageUrl = resolveImageUrl(rawUrl) || '';

  const rawStyle = [
    item.styleOverride,
    item.style_override,
    anyItem['style override'],
    item.style,
    item.type,
    item.ctaUrl,
    item.ctaLabel,
  ].filter(Boolean).join(' ').trim();

  // Resolve theme style tokens
  const resolvedStyleRaw = resolveThemeStyle(rawStyle, settings, '');
  // Filter out raw non-Tailwind frame tokens from class output
  const resolvedStyle = resolvedStyleRaw
    .replace(/\b(frame_browser|frame_circle|frame_glass|browser_frame|circle_frame|glass_frame|browser|circle|glass)\b/gi, '')
    .trim();

  // Match frame types
  const isMatch = (term: string) => {
    const normTerm = term.toLowerCase().replace(/[-_ ]/g, '_');
    const allText = `${item.type || ''} ${rawStyle} ${resolvedStyleRaw} ${item.content || ''} ${item.ctaUrl || ''} ${item.ctaLabel || ''}`
      .toLowerCase()
      .replace(/[-_ ]/g, '_');
    return allText.includes(normTerm);
  };

  const isBrowserFrame = isMatch('frame_browser') || isMatch('browser_frame') || isMatch('browser');
  const isCircleFrame = isMatch('frame_circle') || isMatch('circle_frame') || isMatch('circle') || isMatch('rounded_full') || isMatch('avatar');
  const isGlassFrame = isMatch('frame_glass') || isMatch('glass_frame') || isMatch('glass') || isMatch('glassmorphism');

  // Filter out raw frame names and URLs from caption text
  let captionText = '';
  if (item.content && !item.content.startsWith('http') && !item.content.toLowerCase().startsWith('frame_')) {
    captionText = item.content;
  } else if (item.ctaLabel && !item.ctaLabel.startsWith('http') && !item.ctaLabel.toLowerCase().startsWith('frame_')) {
    captionText = item.ctaLabel;
  }

  // Extract domain for browser address bar
  let hostname = 'https://app.preview';
  try {
    if (imageUrl && imageUrl.startsWith('http')) {
      const parsed = new URL(imageUrl);
      hostname = `https://${parsed.hostname}${parsed.pathname !== '/' ? parsed.pathname.substring(0, 18) + '...' : ''}`;
    }
  } catch {
    hostname = 'https://app.preview';
  }

  // 1. FRAME_BROWSER
  if (isBrowserFrame) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.4 }}
        className={`my-8 max-w-4xl mx-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-900 shadow-2xl overflow-hidden transition-all duration-300 hover:shadow-indigo-500/10 ${resolvedStyle}`}
      >
        {/* Top Browser Bar */}
        <div className="flex items-center gap-2 px-4 py-3 bg-slate-800/90 border-b border-slate-700/60 select-none">
          <div className="flex items-center gap-1.5 shrink-0">
            <div className="w-3 h-3 rounded-full bg-rose-500/90 shadow-sm" />
            <div className="w-3 h-3 rounded-full bg-amber-500/90 shadow-sm" />
            <div className="w-3 h-3 rounded-full bg-emerald-500/90 shadow-sm" />
          </div>
          <div className="flex-1 mx-4">
            <div className="max-w-md mx-auto bg-slate-950/70 text-slate-300 text-xs py-1 px-4 rounded-full border border-slate-700/60 text-center truncate font-mono flex items-center justify-center gap-2 shadow-inner">
              <Lock className="w-3 h-3 text-emerald-400 shrink-0" />
              <span className="truncate">{hostname}</span>
            </div>
          </div>
          <div className="hidden sm:flex items-center gap-1.5 text-slate-500">
            <Globe className="w-3.5 h-3.5" />
          </div>
        </div>

        {/* Inner Image Viewport */}
        <div className="bg-slate-950 flex items-center justify-center overflow-hidden border-t border-slate-800/80">
          <ResilientImage
            src={imageUrl}
            alt={captionText || 'Browser Frame Content'}
            className="w-full h-auto object-cover max-h-[650px] block"
          />
        </div>

        {/* Optional Caption Footer */}
        {captionText && (
          <div className="p-3 bg-slate-900 border-t border-slate-800 text-center text-xs text-slate-400 font-medium">
            <p>{captionText}</p>
          </div>
        )}
      </motion.div>
    );
  }

  // 2. FRAME_CIRCLE
  if (isCircleFrame) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.4 }}
        className="my-8 flex flex-col items-center justify-center text-center w-full"
      >
        <div className={`relative rounded-full aspect-square w-60 h-60 sm:w-72 sm:h-72 md:w-80 md:h-80 overflow-hidden border-4 border-white dark:border-slate-800 shadow-2xl ring-4 ring-indigo-500/20 dark:ring-indigo-500/30 transition-transform duration-300 hover:scale-105 flex items-center justify-center bg-slate-100 dark:bg-slate-900 ${resolvedStyle}`}>
          <ResilientImage
            src={imageUrl}
            alt={captionText || 'Circular Framed Content'}
            className="w-full h-full object-cover rounded-full block"
          />
        </div>
        {captionText && (
          <p className="mt-4 text-sm text-slate-600 dark:text-slate-400 italic max-w-sm font-medium">
            {captionText}
          </p>
        )}
      </motion.div>
    );
  }

  // 3. FRAME_GLASS
  if (isGlassFrame) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.4 }}
        className={`my-8 max-w-4xl mx-auto p-4 sm:p-6 rounded-3xl backdrop-blur-2xl bg-white/40 dark:bg-slate-900/50 border border-white/70 dark:border-slate-700/60 shadow-2xl ring-1 ring-white/30 dark:ring-slate-700/40 overflow-hidden relative group ${resolvedStyle}`}
      >
        {/* Glass Ambient Glows */}
        <div className="absolute -top-10 -right-10 w-48 h-48 bg-indigo-500/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-10 -left-10 w-48 h-48 bg-purple-500/15 rounded-full blur-3xl pointer-events-none" />

        {/* Inner Framed Image Area */}
        <div className="relative rounded-2xl overflow-hidden border border-white/60 dark:border-slate-800 shadow-xl bg-slate-950/20">
          <ResilientImage
            src={imageUrl}
            alt={captionText || 'Glass Framed Content'}
            className="w-full h-auto object-cover max-h-[650px] block transition-transform duration-500 group-hover:scale-[1.01]"
          />
        </div>

        {/* Caption */}
        {captionText && (
          <div className="mt-4 px-2 text-sm text-slate-700 dark:text-slate-300 font-medium">
            <p>{captionText}</p>
          </div>
        )}
      </motion.div>
    );
  }

  // 4. DEFAULT / CUSTOM RESOLVED STYLES
  let imageWrapperClass = "my-8 rounded-2xl overflow-hidden shadow-lg border border-slate-200 bg-white";
  let captionClass = "p-4 bg-white border-t border-slate-100 text-sm text-slate-500 italic";

  if (theme === "dark") {
    imageWrapperClass = "my-8 rounded-2xl overflow-hidden shadow-xl border border-zinc-850 bg-[#13131a]";
    captionClass = "p-4 bg-[#111116] border-t border-zinc-800 text-sm text-zinc-400 italic";
  } else if (theme === "slate") {
    imageWrapperClass = "my-8 rounded-2xl overflow-hidden shadow-xl border border-slate-700 bg-[#1e293b]";
    captionClass = "p-4 bg-[#1a2333] border-t border-slate-700 text-sm text-slate-400 italic";
  } else if (theme === "retro") {
    imageWrapperClass = "my-8 rounded-none overflow-hidden border-4 border-[#1a1a1a] bg-white shadow-[6px_6px_0px_0px_rgba(26,26,26,1)]";
    captionClass = "p-4 bg-white border-t-4 border-[#1a1a1a] text-sm text-[#1a1a1a] font-mono uppercase font-bold tracking-tight";
  } else if (theme === "warm" || theme === "cream") {
    imageWrapperClass = "my-8 rounded-xl overflow-hidden shadow-md border border-orange-100 bg-[#fffdfb]";
    captionClass = "p-4 bg-[#fffdfb] border-t border-orange-50/50 text-sm text-[#5c4a40] font-serif italic";
  }

  if (resolvedStyle) {
    const hasCustomMargin = /\b(m-|my-|mb-|mt-)\S+/.test(resolvedStyle);
    imageWrapperClass = hasCustomMargin ? resolvedStyle : `my-8 ${resolvedStyle}`;
  }

  const isAutoHeight = resolvedStyle.includes('h-auto') || resolvedStyle.includes('max-h-none');

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.98 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true }}
      className={imageWrapperClass}
    >
      <ResilientImage
        src={imageUrl}
        alt={captionText || 'Image Content'}
        className={isAutoHeight ? "w-full h-auto object-cover block" : "w-full h-auto object-cover max-h-[600px] block"}
      />
      {captionText && (
        <div className={captionClass}>
          <p>{captionText}</p>
        </div>
      )}
    </motion.div>
  );
};
