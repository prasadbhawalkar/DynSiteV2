import React from 'react';
import { motion } from 'motion/react';
import { DynpageContentItem } from '../../types';
import { applyTypographyOverrides, parseCssAndTailwind } from '../../utils/typographyUtils';
import { resolveThemeStyle } from '../../utils/themeResolver';
import { resolveImageUrl } from '../../utils/themeUtils';

interface TextRendererProps {
  item: DynpageContentItem;
  theme?: string;
  settings?: Record<string, string>;
}

const resolveColorStyle = (colorSpec: string): { style?: React.CSSProperties; className?: string } => {
  let clean = colorSpec.replace(/^color:/i, '').replace(/^text-/i, '').trim();
  if (clean.startsWith('[') && clean.endsWith(']')) {
    clean = clean.slice(1, -1).trim();
  }

  if (/^[a-fA-F0-9]{3,8}$/.test(clean)) {
    return { style: { color: `#${clean}` } };
  }
  if (clean.startsWith('#') || clean.startsWith('rgb') || clean.startsWith('hsl') || clean.startsWith('var(')) {
    return { style: { color: clean } };
  }

const TAILWIND_COLOR_HEX: Record<string, string> = {
    'red-500': '#ef4444', 'red-600': '#dc2626', 'emerald-400': '#34d399', 'emerald-500': '#10b981',
    'indigo-600': '#4f46e5', 'indigo-500': '#6366f1', 'amber-500': '#f59e0b', 'amber-600': '#d97706', 'amber-700': '#b45309',
    'cyan-400': '#22d3ee', 'cyan-500': '#06b6d4', 'blue-500': '#3b82f6', 'blue-600': '#2563eb',
    'purple-500': '#a855f7', 'purple-600': '#9333ea', 'rose-500': '#f43f5e', 'rose-600': '#e11d48',
    'slate-900': '#0f172a', 'slate-800': '#1e293b', 'slate-700': '#334155', 'zinc-100': '#f4f4f5',
    'black': '#000000', 'white': '#ffffff'
  };
  if (TAILWIND_COLOR_HEX[clean]) {
    return { style: { color: TAILWIND_COLOR_HEX[clean] }, className: `text-${clean}` };
  }

  return { className: clean.startsWith('text-') ? clean : `text-${clean}` };
};

const renderFormattedText = (text: string, isSunrise: boolean = false): React.ReactNode => {
  if (!text) return null;

  const pattern = /<(em|span|strong|b|i|a|mark|u|code)\b([^>]*)>([\s\S]*?)<\/\1>|\{([a-zA-Z0-9_#-]+|text-\[[^\]]+\]|color:[^\}]+):\s*([^}]+)\}|\[([^\]]+)\]\(\s*(color:[^\s\)]+|text-[^\s\)]+|#?[a-fA-F0-9]{3,8}|https?:\/\/[^\s\)]+|\/[^\s\)]*)\s*\)|(https?:\/\/[^\s]+)/gi;

  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  let partIdx = 0;
  let match: RegExpExecArray | null;

  const linkClass = isSunrise
    ? "underline decoration-1 underline-offset-4 text-[#C2560F] hover:text-[#A94A0C] font-semibold transition-colors"
    : "underline decoration-1 underline-offset-4 text-amber-700 hover:text-amber-900 dark:text-amber-400 dark:hover:text-amber-300 font-medium transition-colors";

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(
        <React.Fragment key={`txt-${partIdx++}-${lastIndex}`}>
          {text.substring(lastIndex, match.index)}
        </React.Fragment>
      );
    }

    if (match[1] && match[3] !== undefined) {
      const tagName = match[1].toLowerCase();
      const attrStr = match[2] || '';
      const innerContent = match[3];

      const styleAttrMatch = attrStr.match(/style=(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
      const hrefAttrMatch = attrStr.match(/href=(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);

      const rawInlineCss = styleAttrMatch ? (styleAttrMatch[1] || styleAttrMatch[2] || styleAttrMatch[3] || '') : '';
      const hrefVal = hrefAttrMatch ? (hrefAttrMatch[1] || hrefAttrMatch[2] || hrefAttrMatch[3] || '') : undefined;

      const { inlineStyle, tailwindClasses } = parseCssAndTailwind(rawInlineCss);

      const Tag = tagName as any;
      if (tagName === 'a' && hrefVal) {
        parts.push(
          <a
            key={`html-tag-${partIdx++}-${match.index}`}
            href={hrefVal}
            target={hrefVal.startsWith('http') ? '_blank' : undefined}
            rel={hrefVal.startsWith('http') ? 'noopener noreferrer' : undefined}
            className={tailwindClasses || undefined}
            style={Object.keys(inlineStyle).length > 0 ? inlineStyle : undefined}
          >
            {renderFormattedText(innerContent, isSunrise)}
          </a>
        );
      } else {
        parts.push(
          <Tag
            key={`html-tag-${partIdx++}-${match.index}`}
            className={tailwindClasses || undefined}
            style={Object.keys(inlineStyle).length > 0 ? inlineStyle : undefined}
          >
            {renderFormattedText(innerContent, isSunrise)}
          </Tag>
        );
      }
    } else if (match[4] && match[5]) {
      const colorSpec = match[4].trim();
      const contentStr = match[5];
      const { style, className } = resolveColorStyle(colorSpec);

      parts.push(
        <span key={`bracket-color-${partIdx++}-${match.index}`} className={className} style={style}>
          {renderFormattedText(contentStr, isSunrise)}
        </span>
      );
    } else if (match[6] && match[7]) {
      const label = match[6];
      const target = match[7];

      if (target.startsWith('color:') || target.startsWith('text-') || target.startsWith('#') || /^[a-fA-F0-9]{3,8}$/.test(target)) {
        const { style, className } = resolveColorStyle(target);
        parts.push(
          <span key={`md-color-${partIdx++}-${match.index}`} className={className} style={style}>
            {renderFormattedText(label, isSunrise)}
          </span>
        );
      } else {
        const isExternal = target.startsWith('http');
        parts.push(
          <a
            key={`md-link-${partIdx++}-${match.index}`}
            href={target}
            target={isExternal ? '_blank' : undefined}
            rel={isExternal ? 'noopener noreferrer' : undefined}
            className={linkClass}
          >
            {renderFormattedText(label, isSunrise)}
          </a>
        );
      }
    } else if (match[8]) {
      const url = match[8];
      const isExternal = url.startsWith('http');
      parts.push(
        <a
          key={`raw-url-${partIdx++}-${match.index}`}
          href={url}
          target={isExternal ? '_blank' : undefined}
          rel={isExternal ? 'noopener noreferrer' : undefined}
          className={`${linkClass} break-all`}
        >
          {url}
        </a>
      );
    }

    lastIndex = pattern.lastIndex;
  }

  if (partIdx === 0) {
    return text;
  }

  if (lastIndex < text.length) {
    parts.push(
      <React.Fragment key={`txt-${partIdx++}-${lastIndex}`}>
        {text.substring(lastIndex)}
      </React.Fragment>
    );
  }

  return parts;
};

export const TextRenderer: React.FC<TextRendererProps> = ({ item, theme = 'light', settings = {} }) => {
  let rawContent = (item.content || '').trim();
  let outerTagStyle: Record<string, string> = {};

  const outerMatch = rawContent.match(/^<([a-zA-Z0-9]+)\b([^>]*)>([\s\S]*)<\/\1>$/i);
  if (outerMatch) {
    const attrStr = outerMatch[2] || '';
    rawContent = outerMatch[3];
    const styleAttrMatch = attrStr.match(/style=(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
    if (styleAttrMatch) {
      const rawCss = styleAttrMatch[1] || styleAttrMatch[2] || styleAttrMatch[3] || '';
      const parsedOuter = parseCssAndTailwind(rawCss);
      outerTagStyle = parsedOuter.inlineStyle;
    }
  }

  const columns = rawContent.split('||');
  const isMultiCol = columns.length > 1;

  const rawStyle = (item.styleOverride || item.style_override || (item as any)['style override'] || item.style || '').trim();
  const isSunriseReading = /\bsunrise[_\s-]*reading\b/i.test(rawStyle);
  const isSunrise = theme === 'sunrise' || isSunriseReading || /\bsunrise\b/i.test(rawStyle);

  const typeStr = (item.type || '').toString().toLowerCase().trim();
  const isHeading = ['heading', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'title'].includes(typeStr);
  const isEyebrow = typeStr === 'eyebrow';
  const isSub = typeStr === 'sub' || typeStr === 'subtitle';

  let textStyle = "text-lg leading-relaxed text-slate-700";
  if (isEyebrow) {
    if (isSunrise) {
      textStyle = "text-[13px] font-semibold uppercase tracking-[0.12em] sunrise-eyebrow";
    } else if (theme === "dark") {
      textStyle = "text-xs font-bold uppercase tracking-[0.14em] text-indigo-400";
    } else if (theme === "slate") {
      textStyle = "text-xs font-bold uppercase tracking-[0.14em] text-cyan-400";
    } else if (theme === "retro") {
      textStyle = "text-xs font-black uppercase tracking-[0.12em] text-[#1a1a1a] font-mono";
    } else {
      textStyle = "text-xs font-bold uppercase tracking-[0.14em] text-indigo-600";
    }
  } else if (isHeading) {
    textStyle = "font-serif text-3xl text-slate-900";
    if (isSunrise) textStyle = "font-sunrise-serif text-[clamp(28px,4vw,38px)] font-semibold leading-[1.2] tracking-[-0.01em] text-[#3A2A1E]";
    else if (theme === "dark") textStyle = "font-serif text-3xl text-zinc-100";
    else if (theme === "slate") textStyle = "font-serif text-3xl text-slate-100";
    else if (theme === "retro") textStyle = "font-mono text-2xl text-[#1a1a1a]";
    else if (theme === "warm" || theme === "cream") textStyle = "font-serif text-3xl md:text-4xl text-[#3e312b]";
  } else if (isSunriseReading) {
    textStyle = "font-sunrise-serif text-[18px] leading-[1.75] text-[#3A2A1E] max-w-[65ch] p-5 sm:p-6 rounded-[18px] bg-[#FFF4E0] border border-[#F2E4D0]";
  } else if (isSunrise) {
    textStyle = isSub
      ? "text-[17px] sm:text-[18px] leading-[1.6] text-[#5C4F45] max-w-[60ch]"
      : "text-[16px] sm:text-[17px] leading-[1.65] text-[#5C4F45] max-w-[65ch]";
  } else {
    if (theme === "dark") textStyle = "text-lg leading-relaxed text-zinc-300";
    else if (theme === "slate") textStyle = "text-lg leading-relaxed text-slate-300";
    else if (theme === "retro") textStyle = "text-base md:text-lg leading-relaxed text-[#1a1a1a] font-mono font-medium";
    else if (theme === "warm" || theme === "cream") textStyle = "font-serif text-lg md:text-xl leading-relaxed text-[#3e312b]";
  }

  const cleanedRawStyle = rawStyle
    .replace(/\bsunrise[_\s-]*reading\b/gi, '')
    .replace(/\bsunrise\b/gi, '')
    .trim();
  const resolvedStyle = resolveThemeStyle(cleanedRawStyle, settings, cleanedRawStyle);
  const styleColumns = resolvedStyle ? resolvedStyle.split('||').map(s => s.trim()) : [];

  const { tailwindClasses, inlineStyle } = parseCssAndTailwind(styleColumns[0] || resolvedStyle);
  const mergedInlineStyle: React.CSSProperties = { ...inlineStyle, ...outerTagStyle };

  const rawBgUrl = item.imageUrl || (item as any).image_url || (item as any).bgImage || (item as any).bg_image || (item as any).backgroundImage;
  const resolvedBgUrl = resolveImageUrl(rawBgUrl);
  if (resolvedBgUrl) {
    mergedInlineStyle.backgroundImage = `linear-gradient(to bottom, rgba(15, 23, 42, 0.65), rgba(15, 23, 42, 0.85)), url("${resolvedBgUrl}")`;
    mergedInlineStyle.backgroundSize = 'cover';
    mergedInlineStyle.backgroundPosition = 'center';
    mergedInlineStyle.backgroundRepeat = 'no-repeat';
    if (!mergedInlineStyle.padding && !tailwindClasses.includes('p-')) {
      mergedInlineStyle.padding = '2rem';
      mergedInlineStyle.borderRadius = '1rem';
    }
  }
  const compiledTextStyle = applyTypographyOverrides(textStyle, tailwindClasses);
  const wrapperClass = "w-full";

  const ctaUrl = item.ctaUrl || item.cta_url || (item as any)['cta url'];

  const gridColsMap: Record<number, string> = {
    1: 'grid-cols-1',
    2: 'grid-cols-1 md:grid-cols-2',
    3: 'grid-cols-1 md:grid-cols-3',
    4: 'grid-cols-1 md:grid-cols-4',
    5: 'grid-cols-1 md:grid-cols-5',
    6: 'grid-cols-1 md:grid-cols-6',
  };
  const gridClass = gridColsMap[columns.length] || 'grid-cols-1 md:grid-cols-2';
  const whitespaceClass = isSunriseReading ? 'whitespace-pre-line' : 'whitespace-pre-wrap';

  return (
    <motion.div 
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className={wrapperClass}
    >
      {isMultiCol ? (
        <div className={`grid ${gridClass} gap-8 md:gap-12 w-full`}>
          {columns.map((colStr, colIdx) => {
            const colStyleRaw = styleColumns.length > 0 
              ? (styleColumns[colIdx] !== undefined ? styleColumns[colIdx] : styleColumns[styleColumns.length - 1]) 
              : resolvedStyle;
            const parsedCol = parseCssAndTailwind(colStyleRaw);
            const compiledColStyle = applyTypographyOverrides(textStyle, parsedCol.tailwindClasses);
            const colMergedStyle = { ...parsedCol.inlineStyle, ...outerTagStyle };
            return (
              <div key={`text-col-${item.id || 't'}-${colIdx}`} className={`${compiledColStyle} ${whitespaceClass} max-w-none`} style={colMergedStyle}>
                {renderFormattedText(colStr.trim(), isSunrise)}
              </div>
            );
          })}
        </div>
      ) : isHeading ? (
        <h2 className={`${compiledTextStyle} ${whitespaceClass} max-w-none`} style={mergedInlineStyle}>
          {ctaUrl ? (
            <a 
              href={ctaUrl} 
              target={ctaUrl.startsWith('http') ? "_blank" : undefined}
              rel={ctaUrl.startsWith('http') ? "noopener noreferrer" : undefined}
              className="hover:underline transition-all"
            >
              {renderFormattedText(rawContent, isSunrise)}
            </a>
          ) : (
            renderFormattedText(rawContent, isSunrise)
          )}
        </h2>
      ) : (
        <p className={`${compiledTextStyle} ${whitespaceClass} ${isSunrise ? '' : 'max-w-none'}`} style={mergedInlineStyle}>
          {ctaUrl ? (
            <a 
              href={ctaUrl} 
              target={ctaUrl.startsWith('http') ? "_blank" : undefined}
              rel={ctaUrl.startsWith('http') ? "noopener noreferrer" : undefined}
              className="hover:underline transition-all"
            >
              {renderFormattedText(rawContent, isSunrise)}
            </a>
          ) : (
            renderFormattedText(rawContent, isSunrise)
          )}
        </p>
      )}
    </motion.div>
  );
};
