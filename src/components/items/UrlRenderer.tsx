import React from 'react';
import { motion } from 'motion/react';
import { ExternalLink } from 'lucide-react';
import { DynpageContentItem } from '../../types';

interface UrlRendererProps {
  item: DynpageContentItem;
  theme?: string;
  onNavigate?: (page: string) => void;
}

export const UrlRenderer: React.FC<UrlRendererProps> = ({ item, theme = 'light', onNavigate }) => {
  const isExternal = item.ctaUrl?.startsWith('http');
  
  let btnClass = "inline-flex items-center gap-2 px-8 py-3 bg-indigo-600 text-white rounded-full font-medium shadow-md hover:bg-indigo-700 transition-colors";
  if (theme === "dark") {
    btnClass = "inline-flex items-center gap-2 px-8 py-3 bg-indigo-500 text-white rounded-full font-medium shadow-lg hover:bg-indigo-600 transition-all shadow-indigo-950/40";
  } else if (theme === "slate") {
    btnClass = "inline-flex items-center gap-2 px-8 py-3 bg-cyan-500 text-slate-950 rounded-lg font-bold shadow-md hover:bg-cyan-400 transition-colors";
  } else if (theme === "retro") {
    btnClass = "inline-flex items-center gap-2 px-8 py-3 bg-white text-[#1a1a1a] border-4 border-[#1a1a1a] shadow-[4px_4px_0px_0px_rgba(26,26,26,1)] rounded-none font-black hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-[2px_2px_0px_0px_rgba(26,26,26,1)] transition-all uppercase tracking-wide text-xs md:text-sm";
  } else if (theme === "warm" || theme === "cream") {
    btnClass = "inline-flex items-center gap-2 px-8 py-3 bg-amber-700 text-[#fdfaf6] rounded-xl font-medium shadow-md hover:bg-amber-800 transition-all";
  }

  const handleUrlClick = (e: React.MouseEvent) => {
    if (item.ctaUrl && onNavigate && !item.ctaUrl.startsWith('http')) {
      e.preventDefault();
      onNavigate(item.ctaUrl);
    }
  };

  const hasStyleOverride = item.styleOverride && item.styleOverride.trim() !== "";
  const wrapperClass = hasStyleOverride ? "flex justify-center w-full p-1" : "my-6 flex justify-center";

  return (
    <div className={wrapperClass}>
      <motion.a
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        href={item.ctaUrl}
        onClick={handleUrlClick}
        target={isExternal ? "_blank" : undefined}
        rel={isExternal ? "noopener noreferrer" : undefined}
        className={btnClass}
      >
        {item.ctaLabel || item.content}
        {isExternal && <ExternalLink size={18} />}
      </motion.a>
    </div>
  );
};
