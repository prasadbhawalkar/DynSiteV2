import React from 'react';
import { motion } from 'motion/react';
import { DynpageContentItem } from '../../types';
import { applyTypographyOverrides, parseCssAndTailwind } from '../../utils/typographyUtils';
import { resolveThemeStyle } from '../../utils/themeResolver';

interface TextRendererProps {
  item: DynpageContentItem;
  theme?: string;
  settings?: Record<string, string>;
}

const renderFormattedText = (text: string) => {
  if (!text) return null;

  // Regex matching:
  // 1. Inline bracket color syntax: {text-color-class: text content} or {color-class: text content}
  // 2. Markdown color link: [label](color:text-indigo-600) or [label](text-indigo-600)
  // 3. Standard markdown link: [label](url)
  // 4. Raw URL
  const pattern = /\{([a-zA-Z0-9_-]+):\s*([^}]+)\}|\[([^\]]+)\]\((color:[^\s\)]+|text-[^\s\)]+|https?:\/\/[^\s\)]+)\)|(https?:\/\/[^\s]+)/g;

  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  let partIdx = 0;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(
        <React.Fragment key={`txt-${partIdx++}-${lastIndex}`}>
          {text.substring(lastIndex, match.index)}
        </React.Fragment>
      );
    }

    if (match[1] && match[2]) {
      // {colorClass: text} format
      const rawColorClass = match[1].trim();
      const contentStr = match[2];
      const colorClass = rawColorClass.startsWith('text-') ? rawColorClass : `text-${rawColorClass}`;
      parts.push(
        <span key={`inline-color-${partIdx++}-${match.index}`} className={colorClass}>
          {contentStr}
        </span>
      );
    } else if (match[3] && match[4]) {
      // [label](target) format
      const label = match[3];
      const target = match[4];

      if (target.startsWith('color:') || target.startsWith('text-')) {
        const colorClass = target.replace(/^color:/, '');
        const finalColorClass = colorClass.startsWith('text-') ? colorClass : `text-${colorClass}`;
        parts.push(
          <span key={`md-color-${partIdx++}-${match.index}`} className={finalColorClass}>
            {label}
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
            className="underline decoration-1 underline-offset-4 text-amber-700 hover:text-amber-900 dark:text-amber-400 dark:hover:text-amber-300 font-medium transition-colors"
          >
            {label}
          </a>
        );
      }
    } else if (match[5]) {
      // Raw URL match
      const url = match[5];
      const isExternal = url.startsWith('http');
      parts.push(
        <a
          key={`raw-url-${partIdx++}-${match.index}`}
          href={url}
          target={isExternal ? '_blank' : undefined}
          rel={isExternal ? 'noopener noreferrer' : undefined}
          className="underline decoration-1 underline-offset-4 text-amber-700 hover:text-amber-900 dark:text-amber-400 dark:hover:text-amber-300 font-medium transition-colors break-all"
        >
          {url}
        </a>
      );
    }

    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < text.length) {
    parts.push(
      <React.Fragment key={`txt-${partIdx++}-${lastIndex}`}>
        {text.substring(lastIndex)}
      </React.Fragment>
    );
  }

  return parts.length > 0 ? parts : text;
};

export const TextRenderer: React.FC<TextRendererProps> = ({ item, theme = 'light', settings = {} }) => {
  const columns = item.content.split('||');
  const isMultiCol = columns.length > 1;

  const typeStr = (item.type || '').toString().toLowerCase().trim();
  const isHeading = ['heading', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'title'].includes(typeStr);

  let textStyle = "text-lg leading-relaxed text-slate-700";
  if (isHeading) {
    textStyle = "font-serif text-3xl text-slate-900";
    if (theme === "dark") textStyle = "font-serif text-3xl text-zinc-100";
    else if (theme === "slate") textStyle = "font-serif text-3xl text-slate-100";
    else if (theme === "retro") textStyle = "font-mono text-2xl text-[#1a1a1a]";
    else if (theme === "warm" || theme === "cream") textStyle = "font-serif text-3xl md:text-4xl text-[#3e312b]";
  } else {
    if (theme === "dark") textStyle = "text-lg leading-relaxed text-zinc-300";
    else if (theme === "slate") textStyle = "text-lg leading-relaxed text-slate-300";
    else if (theme === "retro") textStyle = "text-base md:text-lg leading-relaxed text-[#1a1a1a] font-mono font-medium";
    else if (theme === "warm" || theme === "cream") textStyle = "font-serif text-lg md:text-xl leading-relaxed text-[#3e312b]";
  }

  const rawStyle = (item.styleOverride || item.style_override || (item as any)['style override'] || item.style || '').trim();
  const resolvedStyle = resolveThemeStyle(rawStyle, settings, rawStyle);
  const styleColumns = resolvedStyle ? resolvedStyle.split('||').map(s => s.trim()) : [];

  const { tailwindClasses, inlineStyle } = parseCssAndTailwind(styleColumns[0] || resolvedStyle);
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
            return (
              <div key={`text-col-${item.id || 't'}-${colIdx}`} className={`${compiledColStyle} whitespace-pre-wrap max-w-none`} style={parsedCol.inlineStyle}>
                {renderFormattedText(colStr.trim())}
              </div>
            );
          })}
        </div>
      ) : isHeading ? (
        <h2 className={`${compiledTextStyle} whitespace-pre-wrap max-w-none`} style={inlineStyle}>
          {ctaUrl ? (
            <a 
              href={ctaUrl} 
              target={ctaUrl.startsWith('http') ? "_blank" : undefined}
              rel={ctaUrl.startsWith('http') ? "noopener noreferrer" : undefined}
              className="hover:underline transition-all"
            >
              {renderFormattedText(item.content)}
            </a>
          ) : (
            renderFormattedText(item.content)
          )}
        </h2>
      ) : (
        <p className={`${compiledTextStyle} whitespace-pre-wrap max-w-none`} style={inlineStyle}>
          {ctaUrl ? (
            <a 
              href={ctaUrl} 
              target={ctaUrl.startsWith('http') ? "_blank" : undefined}
              rel={ctaUrl.startsWith('http') ? "noopener noreferrer" : undefined}
              className="hover:underline transition-all"
            >
              {renderFormattedText(item.content)}
            </a>
          ) : (
            renderFormattedText(item.content)
          )}
        </p>
      )}
    </motion.div>
  );
};
