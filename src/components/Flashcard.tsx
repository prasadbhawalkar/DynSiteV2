import React, { useState } from 'react';
import { motion } from 'motion/react';
import { RotateCcw, HelpCircle, CheckCircle2 } from 'lucide-react';
import { DynpageContentItem } from '../types';
import { resolveThemeStyle } from '../utils/themeResolver';
import { getThemeClasses } from '../utils/themeUtils';
import { parseCssAndTailwind } from '../utils/typographyUtils';

interface FlashcardProps {
  item: DynpageContentItem;
  theme?: string;
  settings?: Record<string, string>;
}

export const Flashcard: React.FC<FlashcardProps> = ({ 
  item, 
  theme = 'light',
  settings = {}
}) => {
  const [isFlipped, setIsFlipped] = useState(false);
  const anyItem = item as any;

  // Build complete effectiveSettings by combining base theme classes with site/page settings
  const baseTheme = getThemeClasses(theme);
  const effectiveSettings: Record<string, string> = {
    flashcard_front: baseTheme.flashcardFrontClass,
    flashcard_back: baseTheme.flashcardBackClass,
    flashcardFrontClass: baseTheme.flashcardFrontClass,
    flashcardBackClass: baseTheme.flashcardBackClass,
    ...(settings || {})
  };

  const rawStyleInput = item.styleOverride || item.style_override || anyItem['style override'] || item.style || '';

  // Pre-resolve rawStyle against theme settings (e.g. if rawStyle is a theme token alias)
  let resolvedRawStyle = rawStyleInput.trim();
  if (resolvedRawStyle) {
    const themeResolved = resolveThemeStyle(resolvedRawStyle, effectiveSettings, resolvedRawStyle);
    if (themeResolved && themeResolved !== resolvedRawStyle) {
      resolvedRawStyle = themeResolved;
    }
  }

  // Extract front and back text from item properties
  let frontText = anyItem.flashcard_front || anyItem.flashcardFront || anyItem.front || item.content || item.ctaLabel || '';
  let backText = anyItem.flashcard_back || anyItem.flashcardBack || anyItem.back || (item.content && item.content !== frontText ? item.content : item.ctaLabel) || '';

  // Handle delimiter splitting in content if backText is missing or identical
  if ((!backText || backText === frontText) && item.content) {
    if (item.content.includes('|')) {
      const parts = item.content.split('|');
      frontText = parts[0].trim();
      backText = parts.slice(1).join('|').trim();
    } else if (item.content.includes('::')) {
      const parts = item.content.split('::');
      frontText = parts[0].trim();
      backText = parts.slice(1).join('::').trim();
    } else if (item.content.includes('---')) {
      const parts = item.content.split('---');
      frontText = parts[0].trim();
      backText = parts.slice(1).join('---').trim();
    }
  }

  if (!frontText) frontText = 'Question / Front Side';
  if (!backText) backText = 'Answer / Back Side';

  const categoryTag = anyItem.category || anyItem.tag || anyItem.topic;
  const mediaUrl = item.imageUrl;

  // --- STYLE OVERRIDE PARSING ---
  // Default base styling for Front and Back
  const defaultFrontBase = "absolute inset-0 w-full h-full rounded-3xl bg-gradient-to-br from-white to-slate-50 dark:from-slate-900 dark:to-slate-800 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 shadow-xl p-5 sm:p-6 flex flex-col justify-between backface-hidden [backface-visibility:hidden] [webkit-backface-visibility:hidden] group hover:border-indigo-500/50 transition-colors overflow-hidden";
  const defaultBackBase = "absolute inset-0 w-full h-full rounded-3xl bg-gradient-to-br from-indigo-950 via-slate-900 to-indigo-900 text-white shadow-2xl p-5 sm:p-6 flex flex-col justify-between backface-hidden [backface-visibility:hidden] [webkit-backface-visibility:hidden] [transform:rotateY(180deg)] border border-indigo-500/40 overflow-hidden";

  let frontCustomStyle = '';
  let backCustomStyle = '';
  let containerCustomStyle = '';

  if (resolvedRawStyle) {
    // Key-Value explicit syntax (e.g. "front: bg-amber-50 | back: bg-slate-900")
    if (
      resolvedRawStyle.includes('front:') || 
      resolvedRawStyle.includes('back:') || 
      resolvedRawStyle.includes('container:') ||
      resolvedRawStyle.includes('flashcard_front:') || 
      resolvedRawStyle.includes('flashcard_back:')
    ) {
      const styleParts = resolvedRawStyle.split(/[|;]/);
      styleParts.forEach(part => {
        const p = part.trim();
        if (/^(flashcard_front:|front:)/i.test(p)) {
          frontCustomStyle = p.replace(/^(flashcard_front:|front:)/i, '').trim();
        } else if (/^(flashcard_back:|back:)/i.test(p)) {
          backCustomStyle = p.replace(/^(flashcard_back:|back:)/i, '').trim();
        } else if (/^container:/i.test(p)) {
          containerCustomStyle = p.replace(/^container:/i, '').trim();
        }
      });
    } else if (resolvedRawStyle.includes('|')) {
      // Pipe separated format: "front_style | back_style" OR 3-part: "container_style | front_style | back_style"
      const parts = resolvedRawStyle.split('|').map(s => s.trim());
      if (parts.length >= 3) {
        containerCustomStyle = parts[0];
        frontCustomStyle = parts[1];
        backCustomStyle = parts[2];
      } else if (parts.length === 2) {
        const firstPart = parts[0];
        const containerMatches = firstPart.match(/\b(h-\d+|max-w-\w+|w-\w+|my-\d+|mb-\d+|mt-\d+)\b/g);
        if (containerMatches && containerMatches.join(' ').trim() === firstPart.trim()) {
          containerCustomStyle = firstPart;
          frontCustomStyle = parts[1];
          backCustomStyle = parts[1];
        } else {
          frontCustomStyle = parts[0];
          backCustomStyle = parts[1];
        }
      }
    } else {
      // Single style provided
      if (resolvedRawStyle === 'flashcard_front' || resolvedRawStyle.startsWith('front:')) {
        frontCustomStyle = resolvedRawStyle;
      } else if (resolvedRawStyle === 'flashcard_back' || resolvedRawStyle.startsWith('back:')) {
        backCustomStyle = resolvedRawStyle;
      } else if (resolvedRawStyle === 'flashcard_style' || resolvedRawStyle === 'flashcard' || resolvedRawStyle === 'flashcards') {
        frontCustomStyle = 'flashcard_front';
        backCustomStyle = 'flashcard_back';
      } else {
        frontCustomStyle = resolvedRawStyle;
      }
    }
  }

  // Helper to resolve custom style string or token
  const resolveSideStyle = (customString: string, tokenKeyFallback: string, baseClass: string) => {
    let resolved = '';

    if (customString && customString.trim() !== '') {
      resolved = resolveThemeStyle(customString, effectiveSettings, customString);
    } else {
      // If no custom string was provided, look up default token from effectiveSettings
      resolved = resolveThemeStyle(tokenKeyFallback, effectiveSettings, '');
    }

    if (!resolved || resolved.trim() === '' || resolved === tokenKeyFallback || resolved === customString) {
      if (resolved === tokenKeyFallback || resolved === customString) {
        const directSetting = effectiveSettings[tokenKeyFallback] || effectiveSettings['flashcardFrontClass'] || effectiveSettings['flashcardBackClass'];
        if (directSetting) {
          resolved = directSetting;
        } else {
          return baseClass;
        }
      } else {
        return baseClass;
      }
    }

    const baseTokens = baseClass.split(/\s+/).filter(Boolean);
    const resolvedTokens = resolved.split(/\s+/).filter(Boolean);

    // Check utility categories in resolvedTokens
    const hasOverrideBg = resolvedTokens.some(t =>
      t.startsWith('bg-') || t.includes(':bg-') ||
      t.startsWith('from-') || t.includes(':from-') ||
      t.startsWith('to-') || t.includes(':to-') ||
      t.startsWith('via-') || t.includes(':via-')
    );

    const hasOverrideText = resolvedTokens.some(t =>
      (t.startsWith('text-') || t.includes(':text-')) && 
      !/\btext-(xs|sm|base|lg|xl|2xl|3xl|4xl|5xl|6xl|7xl|8xl|9xl)\b/.test(t)
    );

    const hasOverrideBorderColor = resolvedTokens.some(t =>
      (t.includes('border-') || t.includes('ring-') || t.includes('outline-')) &&
      !/\bborder(-\d+)?\b/.test(t)
    );

    const hasExplicitBorderWidth = resolvedTokens.some(t =>
      t === 'border' || /\bborder-(0|2|4|8|none|t|b|l|r|x|y)\b/.test(t)
    );

    const hasOverrideShadow = resolvedTokens.some(t =>
      t.includes('shadow')
    );

    const hasOverridePadding = resolvedTokens.some(t =>
      t.startsWith('p-') || t.includes(':p-') ||
      t.startsWith('px-') || t.includes(':px-') ||
      t.startsWith('py-') || t.includes(':py-') ||
      t.startsWith('pt-') || t.startsWith('pb-')
    );

    const hasOverrideRounded = resolvedTokens.some(t =>
      t.includes('rounded')
    );

    const filteredBase = baseTokens.filter(t => {
      // Preserve mandatory structural / 3D rules
      if (
        t === 'absolute' || t === 'inset-0' || t === 'w-full' || t === 'h-full' ||
        t === 'flex' || t === 'flex-col' || t === 'justify-between' ||
        t.includes('backface-hidden') || t.includes('backface-visibility') ||
        t.includes('rotateY') || t === 'overflow-hidden' || t === 'group' ||
        t === 'transition-colors'
      ) {
        return true;
      }

      // Preserve mandatory border-width class unless resolvedTokens specifies an explicit border width
      if (t === 'border' && !hasExplicitBorderWidth) {
        return true;
      }

      if (hasOverrideBg && (
        t.startsWith('bg-') || t.includes('bg-') ||
        t.startsWith('from-') || t.includes('from-') ||
        t.startsWith('to-') || t.includes('to-') ||
        t.startsWith('via-') || t.includes('via-')
      )) {
        return false;
      }

      if (hasOverrideText && (
        (t.startsWith('text-') || t.includes('text-')) &&
        !/\btext-(xs|sm|base|lg|xl|2xl|3xl|4xl|5xl|6xl|7xl|8xl|9xl)\b/.test(t)
      )) {
        return false;
      }

      if (hasOverrideBorderColor && (t.includes('border-') || t.includes('ring-') || t.includes('outline-'))) {
        return false;
      }

      if (hasOverrideShadow && t.includes('shadow')) {
        return false;
      }

      if (hasOverridePadding && (t.startsWith('p-') || t.includes('p-') || t.startsWith('px-') || t.startsWith('py-'))) {
        return false;
      }

      if (hasOverrideRounded && t.includes('rounded')) {
        return false;
      }

      return true;
    });

    const resultTokens = [...filteredBase, ...resolvedTokens];

    // Ensure 'border' width class is present whenever a border color is specified
    if (
      resultTokens.some(t => t.includes('border-')) && 
      !resultTokens.some(t => t === 'border' || /\bborder-(0|2|4|8|none)\b/.test(t))
    ) {
      resultTokens.push('border');
    }

    if (!resultTokens.some(t => t === 'flex-col' || t === 'flex-row')) {
      resultTokens.push('flex-col');
    }

    return resultTokens.join(' ');
  };

  const frontResolvedClass = resolveSideStyle(frontCustomStyle, 'flashcard_front', defaultFrontBase);
  const backResolvedClass = resolveSideStyle(backCustomStyle, 'flashcard_back', defaultBackBase);

  // Append invisible and pointer-events-none on inactive side to completely prevent 3D backface border bleed-through
  const finalFrontClass = `${frontResolvedClass} ${isFlipped ? 'invisible pointer-events-none' : ''}`.trim();
  const finalBackClass = `${backResolvedClass} ${!isFlipped ? 'invisible pointer-events-none' : ''}`.trim();

  const defaultCardContainer = "relative w-full max-w-xl mx-auto h-72 cursor-pointer [perspective:1000px] my-8";
  let resolvedContainer = resolveThemeStyle(containerCustomStyle, settings, defaultCardContainer);
  if (containerCustomStyle && /\bh-\d+\b/.test(containerCustomStyle)) {
    // If custom height specified, remove default h-72
    resolvedContainer = resolvedContainer.replace(/\bh-72\b/, '').trim();
  }
  const rawContainerStyle = resolvedContainer;
  const { tailwindClasses, inlineStyle } = parseCssAndTailwind(rawContainerStyle);
  const finalContainerClass = tailwindClasses || rawContainerStyle;

  return (
    <div 
      className={finalContainerClass}
      style={inlineStyle}
      onClick={() => setIsFlipped(!isFlipped)}
    >
      <motion.div
        className="relative w-full h-full [transform-style:preserve-3d]"
        initial={false}
        animate={{ rotateY: isFlipped ? 180 : 0 }}
        transition={{ duration: 0.6, ease: "easeInOut" }}
      >
        {/* Front Side */}
        <div className={finalFrontClass}>
          <div className="flex w-full justify-between items-center gap-2 text-xs font-bold uppercase tracking-wider opacity-80 flex-shrink-0 mb-2">
            <span className="flex items-center gap-1.5 shrink-0">
              <HelpCircle className="w-4 h-4 shrink-0" />
              {categoryTag || 'Question'}
            </span>
            <span className="opacity-60 text-[10px] shrink-0 whitespace-nowrap ml-auto">Click to flip</span>
          </div>

          <div className="text-center my-auto px-2 py-1 overflow-y-auto max-h-[calc(100%-3rem)] break-words [scrollbar-width:thin]">
            <h3 className="text-base sm:text-xl font-bold leading-snug">
              {frontText}
            </h3>
            {mediaUrl && (
              <img src={mediaUrl} alt="Flashcard visual" className="mt-3 max-h-20 mx-auto rounded-lg object-cover shadow-sm" />
            )}
            {item.ctaUrl && !item.ctaUrl.startsWith('http') && (
              <p className="text-xs opacity-75 mt-2 font-medium">
                {item.ctaUrl}
              </p>
            )}
          </div>

          <div className="flex w-full justify-between items-center text-xs opacity-70 mt-1 flex-shrink-0 pt-2 border-t border-current/10">
            <span className="text-[11px] font-medium">Front</span>
            <RotateCcw className="w-4 h-4 group-hover:rotate-45 transition-transform" />
          </div>
        </div>

        {/* Back Side */}
        <div className={finalBackClass}>
          <div className="flex w-full justify-between items-center gap-2 text-xs font-bold uppercase tracking-wider opacity-90 flex-shrink-0 mb-2">
            <span className="flex items-center gap-1.5 shrink-0">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              Answer
            </span>
            <span className="opacity-60 text-[10px] shrink-0 whitespace-nowrap ml-auto">Click to flip back</span>
          </div>

          <div className="text-center my-auto px-2 py-1 overflow-y-auto max-h-[calc(100%-3rem)] break-words [scrollbar-width:thin]">
            <p className="text-sm sm:text-lg font-medium leading-relaxed">
              {backText}
            </p>
          </div>

          <div className="flex w-full justify-between items-center text-xs opacity-70 flex-shrink-0 pt-2 border-t border-current/10">
            <span className="text-[11px] font-medium">Back</span>
            <RotateCcw className="w-4 h-4" />
          </div>
        </div>
      </motion.div>
    </div>
  );
};
