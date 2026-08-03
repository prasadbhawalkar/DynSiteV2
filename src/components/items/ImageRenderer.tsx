import React from 'react';
import { motion } from 'motion/react';
import { DynpageContentItem } from '../../types';
import { resolveImageUrl } from '../../utils/themeUtils';

interface ImageRendererProps {
  item: DynpageContentItem;
  theme?: string;
}

export const ImageRenderer: React.FC<ImageRendererProps> = ({ item, theme = 'light' }) => {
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

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.98 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true }}
      className={imageWrapperClass}
    >
      <img 
        src={resolveImageUrl(item.imageUrl)} 
        alt={item.content}
        className="w-full h-auto object-cover max-h-[600px]"
        referrerPolicy="no-referrer"
      />
      {item.content && (
        <div className={captionClass}>
          <p>{item.content}</p>
        </div>
      )}
    </motion.div>
  );
};
