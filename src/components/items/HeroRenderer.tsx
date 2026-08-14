import React from 'react';
import { motion } from 'motion/react';
import { DynpageContentItem } from '../../types';
import { resolveThemeStyle } from '../../utils/themeResolver';

interface HeroRendererProps {
  item: DynpageContentItem;
  theme?: string;
  settings?: Record<string, string>;
  onNavigate?: (page: string) => void;
}

export const HeroRenderer: React.FC<HeroRendererProps> = ({ item, settings, onNavigate }) => {
  const rawStyle = item.styleOverride || item.style_override || (item as any)['style override'] || item.style || '';

  const title = item.content || '';
  const subtitle = item.ctaLabel || (item as any).description || '';
  const ctaUrl = item.ctaUrl || '';

  const defaultHeroStyle = "relative py-20 px-6 text-center rounded-3xl bg-slate-900 text-white shadow-2xl overflow-hidden my-8";
  
  // Resolve class names against the _Theme / settings tokens
  const heroClass = resolveThemeStyle(rawStyle, settings, defaultHeroStyle);

  const handleCtaClick = (e: React.MouseEvent) => {
    if (!ctaUrl) return;
    if (ctaUrl.startsWith('#') || ctaUrl.startsWith('/') || !ctaUrl.includes('://')) {
      e.preventDefault();
      const pageTarget = ctaUrl.replace(/^[#/]/, '');
      if (onNavigate && pageTarget) {
        onNavigate(pageTarget);
      }
    }
  };

  return (
    <section className={heroClass}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="max-w-4xl mx-auto space-y-6 relative z-10"
      >
        {title && (
          <h1 className="text-4xl md:text-6xl font-black tracking-tight leading-tight">
            {title}
          </h1>
        )}

        {subtitle && (
          <p className="text-lg md:text-xl opacity-90 max-w-2xl mx-auto leading-relaxed">
            {subtitle}
          </p>
        )}

        {ctaUrl && (
          <div className="pt-4">
            <a
              href={ctaUrl}
              onClick={handleCtaClick}
              className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl font-bold bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg transition-all transform hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
            >
              {item.ctaLabel || 'Get Started'}
            </a>
          </div>
        )}
      </motion.div>
    </section>
  );
};
