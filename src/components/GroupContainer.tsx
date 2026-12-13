import React, { useMemo, useState } from 'react';
import { Shuffle, RotateCcw, SlidersHorizontal } from 'lucide-react';
import { CanvasAnimationBg } from './CanvasAnimationBg';
import { SunriseGroupLayouts } from './SunriseGroupLayouts';
import { parseCssAndTailwind } from '../utils/typographyUtils';
import { resolveThemeStyle } from '../utils/themeResolver';

export interface GroupRenderNode {
  type: 'group';
  style: string;
  rawStyle?: string;
  label?: string;
  children: any[];
  id?: string;
}

interface GroupContainerProps {
  node: GroupRenderNode;
  nodePath: string;
  pageTheme: string;
  settings?: Record<string, string>;
  onNavigate?: (target: string) => void;
  renderChild: (
    child: any,
    parentInContainer: boolean,
    pathPrefix: string,
    index: number,
    parentGroupStyle: string,
    isBento?: boolean,
    bentoIndex?: number
  ) => React.ReactNode;
}

const extractItemTags = (item: any): string[] => {
  if (!item) return [];
  const tags: string[] = [];
  if (Array.isArray(item.tags)) {
    item.tags.forEach((t: any) => {
      const s = String(t || '').trim();
      if (s) tags.push(s);
    });
  }
  if (item.tag && typeof item.tag === 'string') {
    item.tag.split(',').forEach((t: string) => {
      const s = t.trim();
      if (s && !tags.includes(s)) tags.push(s);
    });
  }
  if (item.category && typeof item.category === 'string') {
    const s = item.category.trim();
    if (s && !tags.includes(s)) tags.push(s);
  }
  return tags;
};

export const GroupContainer: React.FC<GroupContainerProps> = ({
  node,
  nodePath,
  pageTheme,
  settings = {},
  onNavigate,
  renderChild,
}) => {
  const [selectedTag, setSelectedTag] = useState<string>('ALL');
  const [shuffledOrder, setShuffledOrder] = useState<number[] | null>(null);

  const groupStyle = node.style || 'w-full';
  const rawStyle = node.rawStyle || '';
  const combinedLower = `${groupStyle} ${rawStyle}`.toLowerCase();

  const isQuickLinks =
    combinedLower.includes('sunrise_quick_links') ||
    combinedLower.includes('sunrise-quick-links') ||
    combinedLower.includes('quick_links') ||
    combinedLower.includes('quick-links');

  const isProgramsGrid =
    combinedLower.includes('sunrise_programs') ||
    combinedLower.includes('sunrise-programs') ||
    combinedLower.includes('programs_grid') ||
    combinedLower.includes('programs-grid');

  const isCourseList =
    combinedLower.includes('sunrise_courses') ||
    combinedLower.includes('sunrise-courses') ||
    combinedLower.includes('course_list') ||
    combinedLower.includes('course-list');

  const isFollowupBanner =
    combinedLower.includes('sunrise_followup_banner') ||
    combinedLower.includes('sunrise-followup-banner') ||
    combinedLower.includes('followup_banner') ||
    combinedLower.includes('followup-banner');

  const sunriseLayout: 'quick_links' | 'programs' | 'courses' | 'followup_banner' | null = isQuickLinks
    ? 'quick_links'
    : isProgramsGrid
      ? 'programs'
      : isCourseList
        ? 'courses'
        : isFollowupBanner
          ? 'followup_banner'
          : null;

  const isBento =
    !sunriseLayout &&
    (combinedLower.includes('bento_grid') ||
      combinedLower.includes('bento-grid') ||
      /\bbento\b/.test(combinedLower));

  const explicitFilterOn =
    combinedLower.includes('filterable') ||
    combinedLower.includes('filter_chips') ||
    combinedLower.includes('filter-chips') ||
    combinedLower.includes('quick_filter');

  const explicitFilterOff =
    combinedLower.includes('no_filter') ||
    combinedLower.includes('no-filter') ||
    combinedLower.includes('nofilter');

  // Collect all unique tags from child items (or carousel items inside group)
  const { tagCounts, orderedTags } = useMemo(() => {
    const counts: Record<string, number> = {};
    const order: string[] = [];

    node.children.forEach((child) => {
      if (child.type === 'item' && child.item) {
        const tList = extractItemTags(child.item);
        tList.forEach((tag) => {
          if (!counts[tag]) {
            counts[tag] = 0;
            order.push(tag);
          }
          counts[tag] += 1;
        });
      }
    });

    return { tagCounts: counts, orderedTags: order };
  }, [node.children]);

  const showFilterChips = !explicitFilterOff && (explicitFilterOn ? orderedTags.length >= 1 : orderedTags.length >= 2);

  // Detect if group contains multiple flashcards
  const flashcardIndices = useMemo(() => {
    const idxs: number[] = [];
    node.children.forEach((child, idx) => {
      const t = (child?.item?.type || '').toString().toLowerCase();
      if (child.type === 'item' && t.includes('flashcard')) {
        idxs.push(idx);
      }
    });
    return idxs;
  }, [node.children]);

  const hasFlashcardDeck = flashcardIndices.length >= 2;

  // Apply tag filter and optional flashcard shuffle
  const displayChildren = useMemo(() => {
    let list = node.children.map((child, originalIdx) => ({ child, originalIdx }));

    if (shuffledOrder && hasFlashcardDeck) {
      const shuffledFlashcards = shuffledOrder.map((origIdx) => ({
        child: node.children[origIdx],
        originalIdx: origIdx,
      }));
      let sfPointer = 0;
      list = list.map((entry) => {
        if (flashcardIndices.includes(entry.originalIdx) && sfPointer < shuffledFlashcards.length) {
          return shuffledFlashcards[sfPointer++];
        }
        return entry;
      });
    }

    if (showFilterChips && selectedTag !== 'ALL') {
      list = list.filter(({ child }) => {
        if (child.type !== 'item' || !child.item) return true;
        return extractItemTags(child.item).includes(selectedTag);
      });
    }

    return list;
  }, [node.children, selectedTag, showFilterChips, shuffledOrder, hasFlashcardDeck, flashcardIndices]);

  const handleShuffleFlashcards = () => {
    const copy = [...flashcardIndices];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    setShuffledOrder(copy);
  };

  // Strip non-Tailwind control tokens from final class string
  let cleanedGroupStyle = groupStyle
    .replace(
      /\b(bento_grid|bento-grid|bento|filterable|filter_chips|filter-chips|quick_filter|no_filter|no-filter|nofilter|sunrise_quick_links|sunrise-quick-links|quick_links|quick-links|sunrise_programs|sunrise-programs|programs_grid|programs-grid|sunrise_courses|sunrise-courses|course_list|course-list|sunrise_followup_banner|sunrise-followup-banner|followup_banner|followup-banner)\b/gi,
      ''
    )
    .replace(/\s+/g, ' ')
    .trim();

  if (isBento && !cleanedGroupStyle.includes('grid')) {
    cleanedGroupStyle = `max-w-6xl mx-auto px-4 my-8 grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch ${cleanedGroupStyle}`.trim();
  }

  const needsRelative =
    combinedLower.includes('canvas-') ||
    combinedLower.includes('wave') ||
    combinedLower.includes('particle') ||
    combinedLower.includes('canvas-grid') ||
    combinedLower.includes('flex') ||
    combinedLower.includes('url(');

  const finalGroupStyle = needsRelative && !cleanedGroupStyle.includes('relative')
    ? `relative ${cleanedGroupStyle}`
    : cleanedGroupStyle || 'w-full';

  const parsedGroup = parseCssAndTailwind(finalGroupStyle);

  const isDark = pageTheme === 'dark' || pageTheme === 'slate';
  const isRetro = pageTheme === 'retro';
  const isSunrise = pageTheme === 'sunrise';

  // Resolve _Theme Filter Chip overrides if defined
  const activeChipOverride = resolveThemeStyle('Filter_Chip_Active', settings, '');
  const inactiveChipOverride = resolveThemeStyle('Filter_Chip_Inactive', settings, '');

  const activeChipClass =
    activeChipOverride && activeChipOverride !== 'Filter_Chip_Active'
      ? activeChipOverride
      : isRetro
        ? 'bg-[#1a1a1a] text-white border-2 border-[#1a1a1a]'
        : isDark
          ? 'bg-indigo-600 text-white shadow-sm'
          : isSunrise
            ? 'bg-[#3A2A1E] text-white border-[1.5px] border-[#3A2A1E] shadow-xs'
            : 'bg-slate-900 text-white shadow-sm';

  const inactiveChipClass =
    inactiveChipOverride && inactiveChipOverride !== 'Filter_Chip_Inactive'
      ? inactiveChipOverride
      : isRetro
        ? 'bg-white text-[#1a1a1a] border-2 border-[#1a1a1a] hover:bg-[#f4f1eb]'
        : isDark
          ? 'bg-slate-800/80 text-slate-300 hover:bg-slate-800 hover:text-white'
          : isSunrise
            ? 'bg-white text-[#3A2A1E] border-[1.5px] border-[#9C8B79] hover:border-[#2E2520]'
            : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80 hover:text-slate-900';

  const chipShapeClass = isRetro ? 'rounded-none' : isSunrise ? 'rounded-full min-h-[44px]' : 'rounded-lg min-h-[36px]';

  return (
    <div className="w-full">
      {/* Quick Filter Chips & Flashcard Deck Toolbar */}
      {(showFilterChips || hasFlashcardDeck) && (
        <div className={`${isSunrise || sunriseLayout ? 'max-w-[1200px] px-[18px] md:px-10' : 'max-w-6xl px-4'} mx-auto mt-6 mb-3 flex flex-wrap items-center justify-between gap-3`}>
          {showFilterChips ? (
            <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide py-1 max-w-full" role="tablist">
              <SlidersHorizontal className={`w-3.5 h-3.5 shrink-0 mr-1 ${isSunrise ? 'text-[#6B5D52]' : 'text-slate-400'}`} aria-hidden="true" />
              <button
                type="button"
                onClick={() => setSelectedTag('ALL')}
                className={`px-4 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 cursor-pointer ${chipShapeClass} ${selectedTag === 'ALL' ? activeChipClass : inactiveChipClass}`}
              >
                <span>All</span>
                <span className="opacity-70 tabular-nums">{node.children.length}</span>
              </button>
              {orderedTags.map((tag) => {
                const isSelected = selectedTag === tag;
                return (
                  <button
                    key={`chip-${node.id || nodePath}-${tag}`}
                    type="button"
                    onClick={() => setSelectedTag(tag)}
                    className={`px-4 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 cursor-pointer ${chipShapeClass} ${isSelected ? activeChipClass : inactiveChipClass}`}
                  >
                    <span>{tag}</span>
                    <span className="opacity-70 tabular-nums">{tagCounts[tag]}</span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div />
          )}

          {hasFlashcardDeck && (
            <div className="flex items-center gap-2 ml-auto">
              <span className={`text-xs font-medium tabular-nums mr-1 ${isSunrise ? 'text-[#6B5D52]' : 'text-slate-500 dark:text-slate-400'}`}>
                {flashcardIndices.length} cards
              </span>
              <button
                type="button"
                onClick={handleShuffleFlashcards}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${chipShapeClass} ${inactiveChipClass}`}
              >
                <Shuffle className="w-3.5 h-3.5" />
                <span>Shuffle</span>
              </button>
              {shuffledOrder && (
                <button
                  type="button"
                  onClick={() => setShuffledOrder(null)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${chipShapeClass} ${inactiveChipClass}`}
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset</span>
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {/* Specialized Sunrise Group Layout OR Standard Group Container */}
      {sunriseLayout ? (
        <SunriseGroupLayouts
          layout={sunriseLayout}
          entries={displayChildren}
          onNavigate={onNavigate}
          groupId={node.id}
        />
      ) : (
        <div
          id={node.id}
          className={parsedGroup.tailwindClasses || finalGroupStyle}
          style={parsedGroup.inlineStyle}
        >
          <CanvasAnimationBg styleClass={node.style} rawStyle={rawStyle} />
          {displayChildren.map(({ child, originalIdx }, renderIdx) => {
            if (isBento) {
              const st = (child?.item?.styleOverride || '').toLowerCase();
              const isWide =
                st.includes('col-span-2') ||
                st.includes('featured') ||
                (renderIdx === 0 && displayChildren.length >= 3 && !st.includes('col-span-1'));
              return (
                <div
                  key={child.id || `grp-bento-${originalIdx}`}
                  className={`${isWide ? 'md:col-span-2' : ''} h-full flex flex-col`.trim()}
                >
                  {renderChild(child, true, nodePath, originalIdx, finalGroupStyle, true, renderIdx)}
                </div>
              );
            }

            return (
              <React.Fragment key={child.id || `grp-child-${originalIdx}`}>
                {renderChild(child, true, nodePath, originalIdx, finalGroupStyle, false, renderIdx)}
              </React.Fragment>
            );
          })}
        </div>
      )}
    </div>
  );
};
