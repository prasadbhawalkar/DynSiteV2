import React from 'react';
import { motion } from 'motion/react';
import { DynpageContentItem } from '../../types';
import { applyTypographyOverrides } from '../../utils/typographyUtils';

interface TextRendererProps {
  item: DynpageContentItem;
  theme?: string;
}

const renderFormattedText = (text: string) => {
  if (!text) return null;

  // Regex matching [label](url) OR http(s)://...
  const markdownAndUrlRegex = /\[([^\]]+)\]\((https?:\/\/[^\s\)]+)\)|(https?:\/\/[^\s]+)/g;

  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  let partIdx = 0;
  let match: RegExpExecArray | null;

  while ((match = markdownAndUrlRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(
        <React.Fragment key={`txt-${partIdx++}-${lastIndex}`}>
          {text.substring(lastIndex, match.index)}
        </React.Fragment>
      );
    }

    if (match[1] && match[2]) {
      // [label](url) match
      const label = match[1];
      const url = match[2];
      const isExternal = url.startsWith('http');
      parts.push(
        <a
          key={`md-link-${partIdx++}-${match.index}`}
          href={url}
          target={isExternal ? '_blank' : undefined}
          rel={isExternal ? 'noopener noreferrer' : undefined}
          className="underline decoration-1 underline-offset-4 text-amber-700 hover:text-amber-900 dark:text-amber-400 dark:hover:text-amber-300 font-medium transition-colors"
        >
          {label}
        </a>
      );
    } else if (match[3]) {
      // Raw URL match
      const url = match[3];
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

    lastIndex = markdownAndUrlRegex.lastIndex;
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

export const TextRenderer: React.FC<TextRendererProps> = ({ item, theme = 'light' }) => {
  const columns = item.content.split('||');
  const isMultiCol = columns.length > 1;

  const typeStr = (item.type || '').toString().toLowerCase().trim();
  const isHeading = ['heading', 'h1', 'h2', 'h3', 'title'].includes(typeStr);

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
  const compiledTextStyle = applyTypographyOverrides(textStyle, rawStyle);
  const wrapperClass = "w-full";

  const ctaUrl = item.ctaUrl || item.cta_url || (item as any)['cta url'];

  return (
    <motion.div 
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className={wrapperClass}
    >
      {isMultiCol ? (
        <div className={`grid grid-cols-1 md:grid-cols-${columns.length} gap-8 md:gap-12 w-full`}>
          {columns.map((colStr, colIdx) => (
            <div key={`text-col-${colIdx}`} className={`${compiledTextStyle} whitespace-pre-wrap max-w-none`}>
              {renderFormattedText(colStr.trim())}
            </div>
          ))}
        </div>
      ) : isHeading ? (
        <h2 className={`${compiledTextStyle} whitespace-pre-wrap max-w-none`}>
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
        <p className={`${compiledTextStyle} whitespace-pre-wrap max-w-none`}>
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
