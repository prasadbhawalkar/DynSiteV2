import React from 'react';
import { motion } from 'motion/react';
import { ExternalLink } from 'lucide-react';
import { DynpageContentItem } from '../../types';

import { cleanTailwindClassString } from '../../utils/typographyUtils';

interface UrlRendererProps {
  item: DynpageContentItem;
  theme?: string;
  onNavigate?: (page: string) => void;
}

export const UrlRenderer: React.FC<UrlRendererProps> = ({ item, theme = 'light', onNavigate }) => {
  const labels = (item.ctaLabel || item.content || '').split(',').map(s => s.trim()).filter(Boolean);
  const urls = (item.ctaUrl || '').split(',').map(s => s.trim()).filter(Boolean);

  let defaultBtnClass = "inline-flex items-center gap-2 px-8 py-3 bg-indigo-600 text-white rounded-full font-medium shadow-md hover:bg-indigo-700 transition-colors";
  if (theme === "dark") {
    defaultBtnClass = "inline-flex items-center gap-2 px-8 py-3 bg-indigo-500 text-white rounded-full font-medium shadow-lg hover:bg-indigo-600 transition-all shadow-indigo-950/40";
  } else if (theme === "slate") {
    defaultBtnClass = "inline-flex items-center gap-2 px-8 py-3 bg-cyan-500 text-slate-950 rounded-lg font-bold shadow-md hover:bg-cyan-400 transition-colors";
  } else if (theme === "retro") {
    defaultBtnClass = "inline-flex items-center gap-2 px-8 py-3 bg-[#1a1a1a] text-white border-2 border-[#1a1a1a] shadow-md font-bold rounded transition-all";
  } else if (theme === "warm" || theme === "cream") {
    defaultBtnClass = "inline-flex items-center gap-2 px-8 py-3 bg-amber-700 text-[#fdfaf6] rounded-xl font-medium shadow-md hover:bg-amber-800 transition-all";
  }

  const rawOverride = cleanTailwindClassString(item.styleOverride || item.style_override || (item as any)['style override'] || item.style || '');
  const hasStyleOverride = rawOverride !== "";
  const wrapperClass = hasStyleOverride ? rawOverride : "my-6 flex flex-wrap justify-center gap-3.5";

  if (labels.length === 0 && urls.length === 0) return null;

  const btnVariants = [
    "bg-[#2D4F1E] hover:bg-[#1F3813] text-[#FCFBFB] rounded-lg px-7 py-3.5 text-[14px] font-semibold shadow-[0_12px_28px_rgba(45,79,30,0.22)] transition-transform hover:-translate-y-0.5 inline-flex items-center gap-2",
    "bg-[#C25E3D] hover:bg-[#E27D60] text-[#FCFBFB] rounded-lg px-7 py-3.5 text-[14px] font-semibold shadow-[0_12px_28px_rgba(194,94,61,0.24)] transition-transform hover:-translate-y-0.5 inline-flex items-center gap-2",
    "bg-[#FCFBFB]/80 hover:bg-white text-[#4E342E] border border-[#3E2C26]/22 rounded-lg px-7 py-3.5 text-[14px] font-semibold shadow-sm transition-transform hover:-translate-y-0.5 inline-flex items-center gap-2"
  ];

  return (
    <div className={wrapperClass}>
      {labels.map((label, idx) => {
        const url = urls[idx] || urls[0] || '#';
        const isExternal = url.startsWith('http');

        const handleClick = (e: React.MouseEvent) => {
          if (url && onNavigate && !isExternal) {
            e.preventDefault();
            onNavigate(url);
          }
        };

        const activeBtnClass = labels.length > 1 
          ? btnVariants[idx % btnVariants.length] 
          : defaultBtnClass;

        return (
          <motion.a
            key={`btn-${item.id || 'u'}-${idx}-${label}-${url || ''}`}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            href={url}
            onClick={handleClick}
            target={isExternal ? "_blank" : undefined}
            rel={isExternal ? "noopener noreferrer" : undefined}
            className={activeBtnClass}
          >
            {label}
            {isExternal && <ExternalLink size={16} />}
          </motion.a>
        );
      })}
    </div>
  );
};
