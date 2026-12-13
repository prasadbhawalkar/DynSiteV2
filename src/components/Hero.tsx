import React from 'react';
import { motion } from 'motion/react';
import { DynpageData } from '../types';

interface HeroProps {
  currentPage: string;
  pageData: DynpageData;
  pageTheme: string;
  titleClass: string;
  descClass: string;
}

export const Hero: React.FC<HeroProps> = ({
  currentPage,
  pageData,
  pageTheme,
  titleClass,
  descClass,
}) => {
  if (currentPage.toLowerCase() === '_payments') return null;

  const isStructuralWord = (val: string) => {
    if (!val) return true;
    const lower = val.trim().toLowerCase();
    return ['type', 'content', 'section_start', 'section', 'section_end', 'group_start', 'group', 'group_end', 'heading', 'paragraph', 'eyebrow', 'style_override', 'image_url', 'cta_url'].includes(lower);
  };

  const rawTitle = pageData.header?.pageTitle || '';
  const rawDesc = pageData.header?.description || '';

  const pageTitle = isStructuralWord(rawTitle) ? '' : rawTitle.trim();
  const description = isStructuralWord(rawDesc) ? '' : rawDesc.trim();

  if (!pageTitle && !description) return null;

  const isSunrise = pageTheme === 'sunrise';

  return (
    <section className={`relative overflow-hidden ${isSunrise ? 'pt-12 pb-10 sm:pt-16 sm:pb-12 bg-[#FFF1D6]/70' : 'py-20'}`}>
      {isSunrise ? (
        <div className="absolute inset-0 -z-10 pointer-events-none overflow-hidden" aria-hidden="true">
          <div className="absolute -top-24 right-[-6%] w-[320px] h-[320px] rounded-full bg-[#FFC531]/30" />
          <div className="absolute -bottom-24 left-[-6%] w-[240px] h-[240px] rounded-full bg-[#FFC531]/20" />
        </div>
      ) : pageTheme !== "retro" && (
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[600px] bg-indigo-100/50 blur-3xl rounded-full opacity-40 mix-blend-multiply dark:opacity-10 dark:bg-indigo-950/20" />
        </div>
      )}
      
      <div className={isSunrise ? "max-w-[1200px] mx-auto px-[18px] md:px-10 text-center" : "max-w-4xl mx-auto px-4 text-center"}>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          {pageTitle && (
            <h2 className={titleClass}>
              {pageTitle}
            </h2>
          )}
          {description && (
            <p className={descClass}>
              {description}
            </p>
          )}
        </motion.div>
      </div>
    </section>
  );
};
