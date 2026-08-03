import React from 'react';
import { DynpageContentItem } from '../../types';
import { KnowledgeMap } from '../KnowledgeMap';

interface KnowledgeMapRendererProps {
  item: DynpageContentItem;
  theme?: string;
}

export const KnowledgeMapRenderer: React.FC<KnowledgeMapRendererProps> = ({ item, theme = 'light' }) => {
  try {
    const mapData = JSON.parse(item.content);
    let headlineClass = "text-xl font-bold text-slate-900 mb-4";
    if (theme === "dark" || theme === "slate") headlineClass = "text-xl font-bold text-white mb-4";
    else if (theme === "retro") headlineClass = "text-lg font-black text-[#1a1a1a] font-mono uppercase tracking-tight mb-4";
    else if (theme === "warm" || theme === "cream") headlineClass = "text-2xl font-bold text-[#2c221e] font-serif mb-4";

    return (
      <div className="my-12 w-full">
        {item.ctaLabel && <h3 className={headlineClass}>{item.ctaLabel}</h3>}
        <KnowledgeMap data={mapData} height={500} theme={theme} />
      </div>
    );
  } catch (e) {
    return (
      <div className="p-4 border border-red-250 bg-red-50 text-red-700 text-sm rounded-xl">
        <p className="font-bold">Error parsing Knowledge Map JSON:</p>
        <p className="font-mono text-xs">{(e as Error).message}</p>
      </div>
    );
  }
};
