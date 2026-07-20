import React from 'react';
import { DynpageContentItem, DynpageComponentType, DynsiteFormField, DynsiteFormDetails } from '../types';
import { motion } from 'motion/react';
import { ChevronDown, Star, ExternalLink } from 'lucide-react';
import { Flashcard } from './Flashcard';
import { DynsiteForm } from './DynsiteForm';
import { KnowledgeMap } from './KnowledgeMap';
import { resolveImageUrl } from '../utils/themeUtils';

interface Props {
  item: DynpageContentItem;
  formFields?: (string | DynsiteFormField)[];
  forms?: Record<string, (string | DynsiteFormField)[] | DynsiteFormDetails>;
  formButtonText?: string;
  formGasUrl?: string;
  formId?: string;
  onNavigate?: (page: string) => void;
  theme?: string;
}

const isValidDate = (dateStr: string | null | undefined) => {
  if (!dateStr) return false;
  const d = new Date(dateStr);
  return !isNaN(d.getTime()) && d.getTime() > 0;
};

const getOverrideTypographyClasses = (styleOverride: string | undefined) => {
  const result: {
    fontSizeClass?: string;
    colorClass?: string;
    alignClass?: string;
    weightClass?: string;
    familyClass?: string;
    leadingClass?: string;
    otherTextClasses: string[];
  } = {
    otherTextClasses: []
  };
  
  if (!styleOverride) return result;
  
  let rawStyle = styleOverride.trim();
  if ((rawStyle.startsWith('"') && rawStyle.endsWith('"')) || (rawStyle.startsWith("'") && rawStyle.endsWith("'"))) {
    rawStyle = rawStyle.slice(1, -1).trim();
  }
  
  const classes = rawStyle.split(/\s+/);
  
  const sizeRegex = /^(?:[a-z0-9]+:)?text-(xs|sm|base|lg|xl|2xl|3xl|4xl|5xl|6xl|7xl|8xl|9xl)$/;
  const weightRegex = /^(?:[a-z0-9]+:)?font-(thin|extralight|light|normal|medium|semibold|bold|extrabold|black)$/;
  const familyRegex = /^(?:[a-z0-9]+:)?font-(sans|serif|mono)$/;
  const alignRegex = /^(?:[a-z0-9]+:)?text-(left|center|right|justify)$/;
  const leadingRegex = /^(?:[a-z0-9]+:)?leading-/;
  
  classes.forEach(cls => {
    if (sizeRegex.test(cls)) {
      result.fontSizeClass = cls;
    } else if (weightRegex.test(cls)) {
      result.weightClass = cls;
    } else if (familyRegex.test(cls)) {
      result.familyClass = cls;
    } else if (alignRegex.test(cls)) {
      result.alignClass = cls;
    } else if (leadingRegex.test(cls)) {
      result.leadingClass = cls;
    } else if (
      cls === 'italic' || 
      cls === 'not-italic' || 
      cls === 'underline' || 
      cls === 'line-through' || 
      cls === 'no-underline' ||
      cls === 'uppercase' || 
      cls === 'lowercase' || 
      cls === 'capitalize' || 
      cls === 'normal-case'
    ) {
      result.otherTextClasses.push(cls);
    } else if ((cls.includes('text-') || cls.includes(':text-')) && !cls.startsWith('text-opacity') && !sizeRegex.test(cls) && !alignRegex.test(cls)) {
      result.colorClass = cls;
    }
  });
  
  return result;
};

export const DynpageComponent: React.FC<Props> = ({ item, formFields = [], forms = {}, formButtonText, formGasUrl, formId, onNavigate, theme = "light" }) => {
  const now = new Date().getTime();
  if (isValidDate(item.validFrom) && new Date(item.validFrom!).getTime() > now) return null;
  if (isValidDate(item.validTo) && new Date(item.validTo!).getTime() < now) return null;

  const handleUrlClick = (e: React.MouseEvent) => {
    if (item.ctaUrl && onNavigate && !item.ctaUrl.startsWith('http')) {
      e.preventDefault();
      onNavigate(item.ctaUrl);
    }
  };

  // Safe checks to avoid runtime crash on mismatch formats
  const safeType = item.type ? item.type.toString().trim() : "";

  // Handle STYLE row type
  if (safeType.toLowerCase() === "style") {
    return (
      <style dangerouslySetInnerHTML={{ __html: item.content }} />
    );
  }

  // Determine Component Type Match
  let componentType: DynpageComponentType | string = item.type;
  if (typeof item.type === "string") {
    const matched = Object.values(DynpageComponentType).find(
      val => val.toLowerCase() === (item.type as string).toLowerCase()
    );
    if (matched) componentType = matched;
  }

  switch (componentType) {
    case DynpageComponentType.TEXT: {
      const columns = item.content.split('||');
      const isMultiCol = columns.length > 1;

      // Theme-specific text styling configurations
      let textStyle = "text-lg leading-relaxed text-slate-700";
      if (theme === "dark") textStyle = "text-lg leading-relaxed text-zinc-300";
      else if (theme === "slate") textStyle = "text-lg leading-relaxed text-slate-300";
      else if (theme === "retro") textStyle = "text-base md:text-lg leading-relaxed text-[#1a1a1a] font-mono font-medium";
      else if (theme === "warm" || theme === "cream") textStyle = "font-serif text-lg md:text-xl leading-relaxed text-[#3e312b]";

      // Merge dynamic custom styleOverride typography classes
      const overrides = getOverrideTypographyClasses(item.styleOverride);
      let finalClasses = textStyle.split(/\s+/);

      if (overrides.fontSizeClass) {
        finalClasses = finalClasses.filter(c => !/^(?:[a-z0-9]+:)?text-(xs|sm|base|lg|xl|2xl|3xl|4xl|5xl|6xl|7xl|8xl|9xl)$/.test(c));
        finalClasses.push(overrides.fontSizeClass);
      }
      if (overrides.colorClass) {
        finalClasses = finalClasses.filter(c => {
          if (!c.includes('text-')) return true;
          if (/^(?:[a-z0-9]+:)?text-(xs|sm|base|lg|xl|2xl|3xl|4xl|5xl|6xl|7xl|8xl|9xl)$/.test(c)) return true;
          if (/^(?:[a-z0-9]+:)?text-(left|center|right|justify)$/.test(c)) return true;
          return false;
        });
        finalClasses.push(overrides.colorClass);
      }
      if (overrides.alignClass) {
        finalClasses = finalClasses.filter(c => !/^(?:[a-z0-9]+:)?text-(left|center|right|justify)$/.test(c));
        finalClasses.push(overrides.alignClass);
      }
      if (overrides.weightClass) {
        finalClasses = finalClasses.filter(c => !/^(?:[a-z0-9]+:)?font-(thin|extralight|light|normal|medium|semibold|bold|extrabold|black)$/.test(c));
        finalClasses.push(overrides.weightClass);
      }
      if (overrides.familyClass) {
        finalClasses = finalClasses.filter(c => !/^(?:[a-z0-9]+:)?font-(sans|serif|mono)$/.test(c));
        finalClasses.push(overrides.familyClass);
      }
      if (overrides.leadingClass) {
        finalClasses = finalClasses.filter(c => !/^(?:[a-z0-9]+:)?leading-/.test(c));
        finalClasses.push(overrides.leadingClass);
      }
      if (overrides.otherTextClasses.length > 0) {
        finalClasses.push(...overrides.otherTextClasses);
      }

      const compiledTextStyle = finalClasses.join(' ');

      return (
        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="py-6 w-full"
        >
          {isMultiCol ? (
            <div className={`grid grid-cols-1 md:grid-cols-${columns.length} gap-8 md:gap-12 w-full`}>
              {columns.map((colStr, colIdx) => (
                <div key={colIdx} className={`${compiledTextStyle} whitespace-pre-wrap prose prose-slate max-w-none`}>
                  {colStr.trim()}
                </div>
              ))}
            </div>
          ) : (
            <p className={`${compiledTextStyle} whitespace-pre-wrap max-w-none`}>
              {item.content}
            </p>
          )}
        </motion.div>
      );
    }

    case DynpageComponentType.IMAGE: {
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
    }

    case DynpageComponentType.SPLIT: {
      const styleLower = (item.styleOverride || '').toLowerCase();
      const isImageLeft = styleLower.includes('left') || styleLower.includes('image-left');
      
      let textStyle = "text-lg leading-relaxed text-slate-700";
      if (theme === "dark") textStyle = "text-lg leading-relaxed text-zinc-300";
      else if (theme === "slate") textStyle = "text-lg leading-relaxed text-slate-300";
      else if (theme === "retro") textStyle = "text-base md:text-lg leading-relaxed text-[#1a1a1a] font-mono font-medium";
      else if (theme === "warm" || theme === "cream") textStyle = "font-serif text-lg md:text-xl leading-relaxed text-[#3e312b]";

      const overrides = getOverrideTypographyClasses(item.styleOverride);
      let finalClasses = textStyle.split(/\s+/);

      if (overrides.fontSizeClass) {
        finalClasses = finalClasses.filter(c => !/^(?:[a-z0-9]+:)?text-(xs|sm|base|lg|xl|2xl|3xl|4xl|5xl|6xl|7xl|8xl|9xl)$/.test(c));
        finalClasses.push(overrides.fontSizeClass);
      }
      if (overrides.colorClass) {
        finalClasses = finalClasses.filter(c => {
          if (!c.includes('text-')) return true;
          if (/^(?:[a-z0-9]+:)?text-(xs|sm|base|lg|xl|2xl|3xl|4xl|5xl|6xl|7xl|8xl|9xl)$/.test(c)) return true;
          if (/^(?:[a-z0-9]+:)?text-(left|center|right|justify)$/.test(c)) return true;
          return false;
        });
        finalClasses.push(overrides.colorClass);
      }
      if (overrides.alignClass) {
        finalClasses = finalClasses.filter(c => !/^(?:[a-z0-9]+:)?text-(left|center|right|justify)$/.test(c));
        finalClasses.push(overrides.alignClass);
      }
      if (overrides.weightClass) {
        finalClasses = finalClasses.filter(c => !/^(?:[a-z0-9]+:)?font-(thin|extralight|light|normal|medium|semibold|bold|extrabold|black)$/.test(c));
        finalClasses.push(overrides.weightClass);
      }
      if (overrides.familyClass) {
        finalClasses = finalClasses.filter(c => !/^(?:[a-z0-9]+:)?font-(sans|serif|mono)$/.test(c));
        finalClasses.push(overrides.familyClass);
      }
      if (overrides.leadingClass) {
        finalClasses = finalClasses.filter(c => !/^(?:[a-z0-9]+:)?leading-/.test(c));
        finalClasses.push(overrides.leadingClass);
      }
      if (overrides.otherTextClasses.length > 0) {
        finalClasses.push(...overrides.otherTextClasses);
      }

      const compiledTextStyle = finalClasses.join(' ');

      let imageWrapperClass = "rounded-2xl overflow-hidden shadow-lg border border-slate-200 bg-white w-full h-full";
      if (theme === "dark") {
        imageWrapperClass = "rounded-2xl overflow-hidden shadow-xl border border-zinc-850 bg-[#13131a] w-full h-full";
      } else if (theme === "slate") {
        imageWrapperClass = "rounded-2xl overflow-hidden shadow-xl border border-slate-700 bg-[#1e293b] w-full h-full";
      } else if (theme === "retro") {
        imageWrapperClass = "rounded-none overflow-hidden border-4 border-[#1a1a1a] bg-white shadow-[6px_6px_0px_0px_rgba(26,26,26,1)] w-full h-full";
      } else if (theme === "warm" || theme === "cream") {
        imageWrapperClass = "rounded-xl overflow-hidden shadow-md border border-orange-100 bg-[#fffdfb] w-full h-full";
      }

      const isExternal = item.ctaUrl?.startsWith('http');
      let btnClass = "inline-flex items-center gap-2 px-6 py-2.5 bg-indigo-600 text-white rounded-full font-medium shadow-md hover:bg-indigo-700 transition-colors self-start";
      if (theme === "dark") {
        btnClass = "inline-flex items-center gap-2 px-6 py-2.5 bg-indigo-500 text-white rounded-full font-medium shadow-lg hover:bg-indigo-600 transition-all shadow-indigo-950/40 self-start";
      } else if (theme === "slate") {
        btnClass = "inline-flex items-center gap-2 px-6 py-2.5 bg-cyan-500 text-slate-950 rounded-lg font-bold shadow-md hover:bg-cyan-400 transition-colors self-start";
      } else if (theme === "retro") {
        btnClass = "inline-flex items-center gap-2 px-6 py-2.5 bg-white text-[#1a1a1a] border-4 border-[#1a1a1a] shadow-[4px_4px_0px_0px_rgba(26,26,26,1)] rounded-none font-black hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-[2px_2px_0px_0px_rgba(26,26,26,1)] transition-all uppercase tracking-wide text-xs self-start";
      } else if (theme === "warm" || theme === "cream") {
        btnClass = "inline-flex items-center gap-2 px-6 py-2.5 bg-amber-700 text-[#fdfaf6] rounded-xl font-medium shadow-md hover:bg-amber-800 transition-all self-start";
      }

      const textSection = (
        <div className="flex flex-col justify-center space-y-4 py-4">
          <div className={`${compiledTextStyle} whitespace-pre-wrap prose prose-slate max-w-none`}>
            {item.content}
          </div>
          {item.ctaUrl && (
            <motion.a
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              href={item.ctaUrl}
              onClick={handleUrlClick}
              target={isExternal ? "_blank" : undefined}
              rel={isExternal ? "noopener noreferrer" : undefined}
              className={btnClass}
            >
              {item.ctaLabel || "Learn More"}
              {isExternal && <ExternalLink size={16} />}
            </motion.a>
          )}
        </div>
      );

      const imageSection = item.imageUrl ? (
        <div className="aspect-[4/3] w-full min-h-[250px] md:min-h-[350px]">
          <div className={imageWrapperClass}>
            <img 
              src={resolveImageUrl(item.imageUrl)} 
              alt={item.content || "Split panel illustration"}
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </div>
        </div>
      ) : null;

      return (
        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="py-8 w-full"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 items-center">
            {isImageLeft ? (
              <>
                {imageSection}
                {textSection}
              </>
            ) : (
              <>
                {textSection}
                {imageSection}
              </>
            )}
          </div>
        </motion.div>
      );
    }

    case DynpageComponentType.URL: {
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
    }

    case DynpageComponentType.FORM: {
      const formKey = item.ctaUrl || 'default';
      const formObj = forms[formKey];
      
      let selectedFields: (string | DynsiteFormField)[] = [];
      let formTitle = '';
      let activeFormGasUrl = formGasUrl;

      if (formObj) {
        if (Array.isArray(formObj)) {
          selectedFields = formObj;
        } else {
          selectedFields = formObj.fields || [];
          formTitle = formObj.title || '';
          if (formObj.submitUrl) {
            activeFormGasUrl = formObj.submitUrl;
          }
        }
      } else {
        selectedFields = formFields;
      }

      let captionClass = "text-slate-600 mb-6 text-center text-base";
      if (theme === "dark" || theme === "slate") captionClass = "text-zinc-400 mb-6 text-center text-base";
      else if (theme === "retro") captionClass = "text-[#1a1a1a] font-mono font-bold uppercase tracking-tight mb-6 text-center text-sm";
      else if (theme === "warm" || theme === "cream") captionClass = "text-[#5c4a40] font-serif mb-6 text-center text-lg";

      return (
        <div className="my-12 w-full">
          {item.content && <p className={captionClass}>{item.content}</p>}
          <DynsiteForm 
            fields={selectedFields} 
            title={formTitle || item.ctaLabel}
            buttonText={item.ctaLabel || formButtonText} 
            customFormGasUrl={activeFormGasUrl}
            formId={formKey !== 'default' ? formKey : formId}
            theme={theme}
          />
        </div>
      );
    }

    case DynpageComponentType.CAROUSEL:
      return null; // Handled by grouping logic in App.tsx

    case DynpageComponentType.COLLAPSIBLE: {
      let collapsibleClass = "group my-4 border border-slate-200 rounded-xl overflow-hidden bg-white";
      let summaryClass = "flex items-center justify-between p-4 cursor-pointer hover:bg-slate-50 transition-colors list-none";
      let summaryTextClass = "font-medium text-slate-900";
      let bodyClass = "p-4 border-t border-slate-100 text-slate-600 leading-relaxed";

      if (theme === "dark") {
        collapsibleClass = "group my-4 border border-zinc-800 rounded-xl overflow-hidden bg-[#131218]";
        summaryClass = "flex items-center justify-between p-4 cursor-pointer hover:bg-zinc-850 transition-colors list-none";
        summaryTextClass = "font-medium text-white";
        bodyClass = "p-4 border-t border-zinc-850 text-zinc-300 leading-relaxed";
      } else if (theme === "slate") {
        collapsibleClass = "group my-4 border border-slate-700 rounded-xl overflow-hidden bg-[#1e293b]";
        summaryClass = "flex items-center justify-between p-4 cursor-pointer hover:bg-slate-800 transition-colors list-none";
        summaryTextClass = "font-medium text-[#f8fafc]";
        bodyClass = "p-4 border-t border-slate-700 text-slate-300 leading-relaxed";
      } else if (theme === "retro") {
        collapsibleClass = "group my-4 border-4 border-[#1a1a1a] rounded-none bg-white shadow-[3px_3px_0px_0px_rgba(26,26,26,1)]";
        summaryClass = "flex items-center justify-between p-4 cursor-pointer hover:bg-[#f4f1eb] transition-colors list-none font-black uppercase text-xs";
        summaryTextClass = "text-[#1a1a1a]";
        bodyClass = "p-4 border-t-4 border-[#1a1a1a] text-[#1a1a1a] font-mono leading-relaxed";
      } else if (theme === "warm" || theme === "cream") {
        collapsibleClass = "group my-4 border border-orange-100 rounded-xl overflow-hidden bg-[#fffdfb]";
        summaryClass = "flex items-center justify-between p-4 cursor-pointer hover:bg-orange-50/20 transition-colors list-none font-serif";
        summaryTextClass = "font-bold text-[#2c221e]";
        bodyClass = "p-4 border-t border-orange-50/40 text-[#3e312b] font-serif leading-relaxed text-base";
      }

      return (
        <details className={collapsibleClass}>
          <summary className={summaryClass}>
            <span className={summaryTextClass}>{item.ctaLabel || "View Details"}</span>
            <ChevronDown size={20} className="text-slate-400 group-open:rotate-180 transition-transform" />
          </summary>
          <div className={bodyClass}>
            {item.content}
          </div>
        </details>
      );
    }

    case DynpageComponentType.FLASHCARDS:
      return <Flashcard item={item} theme={theme} />;

    case DynpageComponentType.KNOWLEDGE_MAP:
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

    default:
      return null;
  }
};
