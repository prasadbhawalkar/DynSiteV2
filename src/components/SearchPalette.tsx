import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Search, X, ArrowRight, FileText, Layers, HelpCircle, Sparkles, CornerDownLeft } from 'lucide-react';
import { DynsiteData, DynpageData } from '../types';
import { parseAndNavigate, scrollToSection } from '../utils/themeUtils';

interface SearchResult {
  id: string;
  pageName: string;
  title: string;
  snippet: string;
  type: string;
  tags: string[];
  elementId?: string;
}

interface SearchPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  siteData: DynsiteData | null;
  currentPage: string;
  pageTheme: string;
  setCurrentPage: (page: string) => void;
}

export const SearchPalette: React.FC<SearchPaletteProps> = ({
  isOpen,
  onClose,
  siteData,
  currentPage,
  pageTheme,
  setCurrentPage,
}) => {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const availablePages = useMemo(() => Object.keys(siteData?.pages || {}), [siteData]);

  // Build searchable index directly from spreadsheet/Firestore siteData
  const searchIndex = useMemo<SearchResult[]>(() => {
    if (!siteData?.pages) return [];
    const results: SearchResult[] = [];

    (Object.entries(siteData.pages) as [string, DynpageData][]).forEach(([pageName, page]) => {
      if (pageName.startsWith('_') && pageName.toLowerCase() !== '_payments') return;

      const pageTitle = page.header?.pageTitle && page.header.pageTitle !== pageName
        ? page.header.pageTitle
        : pageName;

      results.push({
        id: `page-${pageName}`,
        pageName,
        title: pageTitle,
        snippet: page.header?.description || `Navigate to ${pageName}`,
        type: 'Page',
        tags: [],
      });

      (page.content || []).forEach((item, idx) => {
        const typeStr = (item.type || '').toString();
        const lowerType = typeStr.toLowerCase();
        if ([
          'config', 'setting', 'theme', 'formfield', 'field',
          'section', 'section_start', 'section_end',
          'group', 'group_start', 'group_end',
          'style', 'header', 'footer'
        ].includes(lowerType)) {
          return;
        }

        const rawContent = (item.content || '').trim();
        const rawCta = (item.ctaLabel || '').trim();
        if (!rawContent && !rawCta) return;

        let displayTitle = rawContent;
        let snippet = rawCta;

        // Clean pipe-separated Flashcard / Collapsible / Split text for readable search previews
        if (lowerType.includes('flashcard') && rawContent.includes('|')) {
          const [q, a] = rawContent.split('|').map(s => s.trim());
          displayTitle = q || rawContent;
          snippet = a || rawCta;
        } else if (displayTitle.length > 90) {
          snippet = displayTitle;
          displayTitle = displayTitle.slice(0, 72).trim() + '...';
        }

        results.push({
          id: `item-${pageName}-${item.id || idx}`,
          pageName,
          title: displayTitle || rawCta || pageName,
          snippet: snippet && snippet !== displayTitle ? snippet : `On ${pageName}`,
          type: typeStr || 'Content',
          tags: Array.isArray(item.tags) ? item.tags : [],
          elementId: item.id,
        });
      });
    });

    return results;
  }, [siteData]);

  const filteredResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      // Show top pages first when query is empty
      return searchIndex.filter(r => r.type === 'Page').slice(0, 8);
    }

    const terms = q.split(/\s+/).filter(Boolean);
    return searchIndex
      .filter(item => {
        const haystack = `${item.pageName} ${item.title} ${item.snippet} ${item.type} ${item.tags.join(' ')}`.toLowerCase();
        return terms.every(t => haystack.includes(t));
      })
      .slice(0, 12);
  }, [query, searchIndex]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query, isOpen]);

  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => inputRef.current?.focus(), 40);
      return () => clearTimeout(timer);
    } else {
      setQuery('');
    }
  }, [isOpen]);

  const handleSelect = (result: SearchResult) => {
    onClose();
    if (result.elementId) {
      if (result.pageName === currentPage) {
        scrollToSection(`#${result.elementId}`);
      } else {
        parseAndNavigate(`${result.pageName}#${result.elementId}`, currentPage, setCurrentPage, availablePages);
      }
    } else {
      parseAndNavigate(result.pageName, currentPage, setCurrentPage, availablePages);
    }
  };

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex(prev => (filteredResults.length > 0 ? (prev + 1) % filteredResults.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex(prev => (filteredResults.length > 0 ? (prev - 1 + filteredResults.length) % filteredResults.length : 0));
      } else if (e.key === 'Enter' && filteredResults[selectedIndex]) {
        e.preventDefault();
        handleSelect(filteredResults[selectedIndex]);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, filteredResults, selectedIndex]);

  const isDark = pageTheme === 'dark' || pageTheme === 'slate';
  const isRetro = pageTheme === 'retro';
  const isSunrise = pageTheme === 'sunrise';

  const getIconForType = (type: string) => {
    const t = type.toLowerCase();
    if (t === 'page') return <Layers className="w-4 h-4 shrink-0" />;
    if (t.includes('flashcard') || t.includes('collapsible')) return <HelpCircle className="w-4 h-4 shrink-0" />;
    if (t.includes('carousel') || t.includes('hero')) return <Sparkles className="w-4 h-4 shrink-0" />;
    return <FileText className="w-4 h-4 shrink-0" />;
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-start justify-center pt-[10vh] sm:pt-[14vh] px-4"
          role="dialog"
          aria-modal="true"
          aria-label="Search site content"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm"
          />

          {/* Modal Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: -8 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className={`relative w-full max-w-2xl overflow-hidden shadow-2xl ${
              isRetro
                ? 'bg-[#f4f1eb] border-4 border-[#1a1a1a] rounded-none text-[#1a1a1a]'
                : isDark
                  ? 'bg-slate-900 border border-slate-800 rounded-2xl text-slate-100'
                  : isSunrise
                    ? 'bg-white border border-[#F2E4D0] rounded-[24px] text-[#3A2A1E]'
                    : 'bg-white border border-slate-200/90 rounded-2xl text-slate-900'
            }`}
          >
            {/* Search Input Bar */}
            <div className={`flex items-center gap-3 px-4 py-3.5 border-b ${
              isRetro
                ? 'border-b-4 border-[#1a1a1a]'
                : isDark
                  ? 'border-slate-800'
                  : isSunrise
                    ? 'border-[#F2E4D0]'
                    : 'border-slate-100'
            }`}>
              <Search className={`w-5 h-5 shrink-0 ${isDark ? 'text-slate-400' : 'text-slate-500'}`} />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search pages, topics, FAQs, flashcards..."
                className="flex-1 bg-transparent text-sm sm:text-base outline-none placeholder:text-slate-400"
              />
              {query && (
                <button
                  onClick={() => setQuery('')}
                  className="text-xs font-medium px-2 py-1 rounded-md text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                >
                  Clear
                </button>
              )}
              <button
                onClick={onClose}
                aria-label="Close search"
                className={`p-1.5 rounded-lg transition-colors min-h-[36px] min-w-[36px] flex items-center justify-center ${
                  isDark ? 'hover:bg-slate-800 text-slate-400' : 'hover:bg-slate-100 text-slate-500'
                }`}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Results List */}
            <div className="max-h-[55vh] overflow-y-auto p-2 space-y-1">
              {filteredResults.length === 0 ? (
                <div className="py-12 px-4 text-center">
                  <p className={`text-sm font-medium ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                    No matching content found for "{query}"
                  </p>
                </div>
              ) : (
                filteredResults.map((res, idx) => {
                  const isActive = idx === selectedIndex;
                  return (
                    <button
                      key={res.id}
                      onMouseEnter={() => setSelectedIndex(idx)}
                      onClick={() => handleSelect(res)}
                      className={`w-full text-left px-3.5 py-3 rounded-xl transition-colors flex items-center justify-between gap-3 ${
                        isActive
                          ? isRetro
                            ? 'bg-[#1a1a1a] text-white'
                            : isDark
                              ? 'bg-indigo-600/20 text-white'
                              : isSunrise
                                ? 'bg-[#FFF1DA] text-[#3A2A1E]'
                                : 'bg-indigo-50/90 text-indigo-950'
                          : isDark
                            ? 'hover:bg-slate-800/60 text-slate-200'
                            : isSunrise
                              ? 'hover:bg-[#FFF4E0]/60 text-[#3A2A1E]'
                              : 'hover:bg-slate-50 text-slate-800'
                      }`}
                    >
                      <div className="flex items-start gap-3 min-w-0 flex-1">
                        <div className={`mt-0.5 p-2 rounded-lg shrink-0 ${
                          isActive
                            ? isRetro
                              ? 'bg-white/15 text-white'
                              : isSunrise
                                ? 'bg-[#C2560F] text-white'
                                : 'bg-indigo-600 text-white'
                            : isDark
                              ? 'bg-slate-800 text-slate-400'
                              : isSunrise
                                ? 'bg-[#FFE2B0]/70 text-[#B04F06]'
                                : 'bg-slate-100 text-slate-500'
                        }`}>
                          {getIconForType(res.type)}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 text-xs opacity-70 mb-0.5">
                            <span className="font-semibold">{res.pageName}</span>
                            {res.type !== 'Page' && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span>{res.type}</span>
                              </>
                            )}
                            {res.tags.length > 0 && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="truncate">{res.tags.slice(0, 2).join(', ')}</span>
                              </>
                            )}
                          </div>
                          <p className="text-sm font-semibold truncate">{res.title}</p>
                          {res.snippet && (
                            <p className="text-xs opacity-70 truncate mt-0.5">{res.snippet}</p>
                          )}
                        </div>
                      </div>
                      <ArrowRight className={`w-4 h-4 shrink-0 transition-transform ${isActive ? 'translate-x-0.5 opacity-100' : 'opacity-30'}`} />
                    </button>
                  );
                })
              )}
            </div>

            {/* Footer Hints */}
            <div className={`flex items-center justify-between px-4 py-2.5 text-[11px] border-t ${
              isRetro
                ? 'border-t-2 border-[#1a1a1a] bg-[#eae5dc]'
                : isDark
                  ? 'border-slate-800 bg-slate-950/60 text-slate-400'
                  : isSunrise
                    ? 'border-[#F2E4D0] bg-[#FFF4E0] text-[#6B5D52]'
                    : 'border-slate-100 bg-slate-50 text-slate-500'
            }`}>
              <span className="tabular-nums">{filteredResults.length} {filteredResults.length === 1 ? 'result' : 'results'}</span>
              <div className="hidden sm:flex items-center gap-3">
                <span className="inline-flex items-center gap-1">
                  <CornerDownLeft className="w-3 h-3" /> Open
                </span>
                <span>Esc Close</span>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
