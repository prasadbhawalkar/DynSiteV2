import React from 'react';
import { motion } from 'motion/react';
import { DynpageContentItem } from '../../types';
import { applyTypographyOverrides } from '../../utils/typographyUtils';

interface TextRendererProps {
  item: DynpageContentItem;
  theme?: string;
}

export const TextRenderer: React.FC<TextRendererProps> = ({ item, theme = 'light' }) => {
  const columns = item.content.split('||');
  const isMultiCol = columns.length > 1;

  let textStyle = "text-lg leading-relaxed text-slate-700";
  if (theme === "dark") textStyle = "text-lg leading-relaxed text-zinc-300";
  else if (theme === "slate") textStyle = "text-lg leading-relaxed text-slate-300";
  else if (theme === "retro") textStyle = "text-base md:text-lg leading-relaxed text-[#1a1a1a] font-mono font-medium";
  else if (theme === "warm" || theme === "cream") textStyle = "font-serif text-lg md:text-xl leading-relaxed text-[#3e312b]";

  const rawStyle = (item.styleOverride || item.style_override || (item as any)['style override'] || item.style || '').trim();
  const compiledTextStyle = applyTypographyOverrides(textStyle, rawStyle);
  const wrapperClass = rawStyle ? "w-full" : "py-6 w-full";

  const typeStr = (item.type || '').toString().toLowerCase().trim();
  const isHeading = ['heading', 'h1', 'h2', 'h3', 'title'].includes(typeStr);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className={wrapperClass}
    >
      {isMultiCol ? (
        <div className={`grid grid-cols-1 md:grid-cols-${columns.length} gap-8 md:gap-12 w-full`}>
          {columns.map((colStr, colIdx) => (
            <div key={`text-col-${colIdx}`} className={`${compiledTextStyle} whitespace-pre-wrap max-w-none`}>
              {colStr.trim()}
            </div>
          ))}
        </div>
      ) : isHeading ? (
        <h2 className={`${compiledTextStyle} whitespace-pre-wrap max-w-none`}>
          {item.content}
        </h2>
      ) : (
        <p className={`${compiledTextStyle} whitespace-pre-wrap max-w-none`}>
          {item.content}
        </p>
      )}
    </motion.div>
  );
};
