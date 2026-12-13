import React from 'react';
import { DynpageData, DynsiteData } from '../types';
import { DynpageComponent } from './DynpageComponent';
import { DynsiteCarousel } from './DynsiteCarousel';
import { DynsiteSlider } from './DynsiteSlider';
import { DynsitePayments } from './DynsitePayments';
import { CanvasAnimationBg } from './CanvasAnimationBg';
import { DebugInspector } from './debug/DebugInspector';
import { GroupContainer, GroupRenderNode } from './GroupContainer';
import { isValidDate, parseAndNavigate, scrollToSection } from '../utils/themeUtils';
import { cleanTailwindClassString, parseCssAndTailwind } from '../utils/typographyUtils';
import { resolveThemeStyle } from '../utils/themeResolver';
import { resolveSunriseSection, stripSunriseSectionTokens } from '../utils/uiStyle';

interface ContentRendererProps {
  currentPage: string;
  siteData: DynsiteData;
  pageData: DynpageData;
  pageTheme: string;
  formGasUrl: string | null;
  formId: string | null;
  isDebug: boolean;
  debugData: any;
  cardClass: string;
  setCurrentPage: (page: string) => void;
}

export const ContentRenderer: React.FC<ContentRendererProps> = ({
  currentPage,
  siteData,
  pageData,
  pageTheme,
  formGasUrl,
  formId,
  isDebug,
  debugData,
  cardClass,
  setCurrentPage,
}) => {
  const availablePages = React.useMemo(() => Object.keys(siteData?.pages || {}), [siteData]);

  const handleNavigate = (targetUrl: string) => {
    parseAndNavigate(targetUrl, currentPage, setCurrentPage, availablePages);
  };

  React.useEffect(() => {
    if (typeof window !== 'undefined' && window.location.hash) {
      scrollToSection(window.location.hash);
    }
  }, [currentPage]);

  return (
    <main className="w-full pb-32">
      <div className="w-full">
        {currentPage.toLowerCase() === '_payments' ? (
          <div className="max-w-4xl mx-auto px-4">
            <DynsitePayments
              siteData={siteData}
              pageData={pageData}
              theme={pageTheme}
              onNavigate={handleNavigate}
            />
          </div>
        ) : (
          (() => {
            type SectionRenderNode = {
              type: 'section';
              style: string;
              rawStyle?: string;
              label?: string;
              children: RenderNode[];
              id?: string;
            };

            type RenderNode = 
              | SectionRenderNode
              | GroupRenderNode
              | { type: 'carousel'; items: any[]; id?: string }
              | { type: 'slider'; items: any[]; id?: string }
              | { type: 'item'; item: any; id?: string };

            const now = new Date().getTime();
            const validItems = pageData.content.filter((item, idx) => {
              const isFromValid = !isValidDate(item.validFrom) || new Date(item.validFrom!).getTime() <= now;
              const isToValid = !isValidDate(item.validTo) || new Date(item.validTo!).getTime() >= now;
              return isFromValid && isToValid;
            });

            const rootNodes: RenderNode[] = [];
            let currentSection: SectionRenderNode | null = null;
            let currentGroup: GroupRenderNode | null = null;
            let activeCarousel: any[] = [];
            let activeSlider: any[] = [];

            const flushBuffers = (targetArray: RenderNode[]) => {
              if (activeCarousel.length > 0) {
                targetArray.push({
                  type: 'carousel',
                  items: [...activeCarousel],
                  id: `car-${targetArray.length}-${activeCarousel[0]?.id || 'c'}`
                });
                activeCarousel = [];
              }
              if (activeSlider.length > 0) {
                targetArray.push({
                  type: 'slider',
                  items: [...activeSlider],
                  id: `sld-${targetArray.length}-${activeSlider[0]?.id || 's'}`
                });
                activeSlider = [];
              }
            };

            const getTargetContainer = (): RenderNode[] => {
              if (currentGroup) return currentGroup.children;
              if (currentSection) return currentSection.children;
              return rootNodes;
            };

            validItems.forEach((item, idx) => {
              const rawType = (item.type || '').toString().toLowerCase().trim().replace(/[-_ ]/g, '_');
              const unresolvedStyle = item.styleOverride || item.style_override || (item as any)['style override'] || item.style || '';
              const rawStyle = resolveThemeStyle(unresolvedStyle, siteData.settings, cleanTailwindClassString(unresolvedStyle));

              if (rawType === 'section' || rawType === 'section_start' || rawType === 'sectionstart') {
                flushBuffers(getTargetContainer());
                currentGroup = null;
                const rawSectionTitle = (item.ctaLabel || item.content || '').trim();
                const isStructuralLabel = /^(section|section_start|sectionstart|start|w-full)$/i.test(rawSectionTitle);
                const sectionLabel = !isStructuralLabel && rawSectionTitle.length > 0 && rawSectionTitle.length <= 36 ? rawSectionTitle : '';

                const newSection: SectionRenderNode = {
                  type: 'section',
                  style: rawStyle || 'w-full',
                  rawStyle: unresolvedStyle,
                  label: sectionLabel,
                  children: [],
                  id: item.id || `section-${idx}`
                };
                rootNodes.push(newSection);
                currentSection = newSection;
                return;
              }

              if (rawType === 'section_end' || rawType === 'sectionend') {
                flushBuffers(getTargetContainer());
                currentGroup = null;
                currentSection = null;
                return;
              }

              if (rawType === 'group' || rawType === 'group_start' || rawType === 'groupstart') {
                flushBuffers(getTargetContainer());
                const target = currentSection ? currentSection.children : rootNodes;
                const newGroup: GroupRenderNode = {
                  type: 'group',
                  style: rawStyle || 'w-full',
                  rawStyle: unresolvedStyle,
                  children: [],
                  id: item.id || `group-${idx}`
                };
                target.push(newGroup);
                currentGroup = newGroup;
                return;
              }

              if (rawType === 'group_end' || rawType === 'groupend') {
                flushBuffers(getTargetContainer());
                currentGroup = null;
                return;
              }

              if (['config', 'setting', 'theme', 'formfield', 'field', 'form_start', 'formstart', 'form_end', 'formend', 'header'].includes(rawType)) {
                return;
              }

              if (rawType === 'carousel') {
                if (activeSlider.length > 0) flushBuffers(getTargetContainer());
                activeCarousel.push(item);
                return;
              }

              if (rawType === 'slider' || rawType === 'slideshow' || rawType === 'image_slider' || rawType === 'hero_slider') {
                if (activeCarousel.length > 0) flushBuffers(getTargetContainer());
                activeSlider.push(item);
                return;
              }

              flushBuffers(getTargetContainer());
              getTargetContainer().push({ type: 'item', item, id: item.id || `item-${idx}` });
            });

            flushBuffers(getTargetContainer());

            const renderNode = (
              node: RenderNode,
              parentInContainer = false,
              pathPrefix = 'r',
              index = 0,
              parentGroupStyle = '',
              isBento = false
            ): React.ReactNode => {
              const nodePath = `${pathPrefix}_${index}_${node.type}`;
              const itemId = node.type === 'item' && node.item?.id ? node.item.id : (node.id || '');
              const uniqueKey = `cr_${currentPage.replace(/[^a-zA-Z0-9]/g, '_')}_${nodePath}_idx${index}_id_${itemId || 'node'}`;

              if (node.type === 'section') {
                const rawStyle = node.rawStyle || '';
                const sunriseSpec = resolveSunriseSection(rawStyle) || resolveSunriseSection(node.style);
                const strippedStyle = stripSunriseSectionTokens(node.style || 'w-full');
                const sectionStyle = sunriseSpec
                  ? `${sunriseSpec.cssClass} ${strippedStyle === 'w-full' ? 'w-full py-14 md:py-[88px]' : strippedStyle}`.trim()
                  : strippedStyle || 'w-full';
                const combined = `${sectionStyle} ${rawStyle}`.toLowerCase();
                const needsRelative = combined.includes('canvas-') || combined.includes('wave') || combined.includes('particle') || combined.includes('canvas-grid') || combined.includes('flex') || combined.includes('url(');
                const finalSectionStyle = needsRelative && !sectionStyle.includes('relative') ? `relative ${sectionStyle}` : sectionStyle;
                const parsedSection = parseCssAndTailwind(finalSectionStyle);

                return (
                  <section key={uniqueKey} id={node.id} className={parsedSection.tailwindClasses || finalSectionStyle} style={parsedSection.inlineStyle}>
                    {sunriseSpec?.hasSunCircles && (
                      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
                        <div
                          className="absolute -top-44 -right-40 w-[620px] h-[620px] rounded-full opacity-32"
                          style={{ backgroundColor: '#FFC531' }}
                        />
                        <div
                          className="absolute -bottom-24 -left-20 w-[300px] h-[300px] rounded-full opacity-18"
                          style={{ backgroundColor: '#FFC531' }}
                        />
                      </div>
                    )}
                    <CanvasAnimationBg styleClass={node.style} rawStyle={rawStyle} />
                    <div className={sunriseSpec ? 'relative z-10' : undefined}>
                      {node.children.map((child, cIdx) => renderNode(child, true, nodePath, cIdx, finalSectionStyle))}
                    </div>
                  </section>
                );
              }

              if (node.type === 'group') {
                return (
                  <GroupContainer
                    key={uniqueKey}
                    node={node}
                    nodePath={nodePath}
                    pageTheme={pageTheme}
                    settings={siteData.settings}
                    onNavigate={handleNavigate}
                    renderChild={renderNode}
                  />
                );
              }

              if (node.type === 'carousel') {
                return (
                  <div key={uniqueKey} className={`${pageTheme === 'sunrise' ? 'max-w-[1200px] px-[18px] md:px-10' : 'max-w-4xl px-4'} mx-auto`}>
                    <DynsiteCarousel items={node.items} onNavigate={handleNavigate} theme={pageTheme} settings={siteData.settings} />
                  </div>
                );
              }

              if (node.type === 'slider') {
                return (
                  <div key={uniqueKey} className={`${pageTheme === 'sunrise' ? 'max-w-[1200px] px-[18px] md:px-10' : 'max-w-5xl px-2 sm:px-4'} mx-auto`}>
                    <DynsiteSlider items={node.items} onNavigate={handleNavigate} theme={pageTheme} settings={siteData.settings} />
                  </div>
                );
              }

              const item = node.item;
              const unresolvedStyle = item?.styleOverride || item?.style_override || (item as any)?.['style override'] || item?.style || '';
              
              let containerStyleInput = unresolvedStyle;
              if (unresolvedStyle.includes('|')) {
                const parts = unresolvedStyle.split('|').map(s => s.trim());
                if (parts.length >= 3) {
                  containerStyleInput = parts[0];
                } else if (parts.length === 2) {
                  const firstPart = parts[0];
                  const containerMatches = firstPart.match(/\b(h-\d+|max-w-\w+|w-\w+|my-\d+|mb-\d+|mt-\d+|col-span-\d+|row-span-\d+|order-\d+)\b/g);
                  containerStyleInput = containerMatches ? containerMatches.join(' ') : '';
                }
              }

              const itemStyle = resolveThemeStyle(containerStyleInput, siteData.settings, cleanTailwindClassString(containerStyleInput));
              
              const containerItemClasses = itemStyle
                ? itemStyle.split(' ').filter(c => 
                    c.includes('col-span') || 
                    c.includes('row-span') || 
                    c.includes('order-') ||
                    c.includes('break-inside') ||
                    c.startsWith('mb-') ||
                    c.startsWith('my-') ||
                    c.includes('inline-block') ||
                    c.includes('flex-') ||
                    c.includes('snap-') ||
                    c.includes('w-') ||
                    c.includes('min-w-') ||
                    c.includes('max-w-') ||
                    c.includes('shrink-') ||
                    c.includes('grow-')
                  ).join(' ')
                : '';

              const isColumnParent = parentGroupStyle.toLowerCase().includes('column');

              let rowStyleClass = parentInContainer 
                ? `${containerItemClasses || 'w-full'}`.trim() 
                : pageTheme === 'sunrise'
                  ? "max-w-[1200px] mx-auto px-[18px] md:px-10"
                  : "max-w-4xl mx-auto px-4";

              if (parentInContainer && !containerItemClasses.includes('w-') && !containerItemClasses.includes('flex-none')) {
                rowStyleClass = `w-full ${containerItemClasses}`.trim();
              }

              if (isBento) {
                rowStyleClass = `${rowStyleClass} h-full flex flex-col justify-between`.trim();
              }

              if (isColumnParent) {
                if (!rowStyleClass.includes('break-inside')) {
                  rowStyleClass += ' break-inside-avoid';
                }
                if (!rowStyleClass.includes('inline-block') && !rowStyleClass.includes('block')) {
                  rowStyleClass += ' inline-block';
                }
                if (!/\bmb-\d+/.test(rowStyleClass) && !/\bmy-\d+/.test(rowStyleClass)) {
                  rowStyleClass += ' mb-6';
                }
              }

              const elementId = item?.id || node.id || itemId;
              const parsedItemContainer = parseCssAndTailwind(rowStyleClass);

              return (
                <div key={uniqueKey} id={elementId} className={parsedItemContainer.tailwindClasses || rowStyleClass} style={parsedItemContainer.inlineStyle}>
                  <DynpageComponent 
                    item={item} 
                    formFields={siteData.formFields}
                    forms={siteData.forms}
                    formButtonText={siteData.settings.form_button_text}
                    formGasUrl={formGasUrl}
                    formId={formId}
                    onNavigate={handleNavigate}
                    theme={pageTheme}
                    settings={siteData.settings}
                  />
                </div>
              );
            };

            const labeledSections = rootNodes.filter(
              (n): n is SectionRenderNode => n.type === 'section' && Boolean(n.label && n.id)
            );
            const showSectionJumpRail =
              siteData.settings?.section_nav_enabled !== 'false' && labeledSections.length >= 2;
            const isDark = pageTheme === 'dark' || pageTheme === 'slate';
            const isSunrise = pageTheme === 'sunrise';

            return (
              <>
                {showSectionJumpRail && (
                  <div className={`${isSunrise ? 'max-w-[1200px] px-[18px] md:px-10' : 'max-w-6xl px-4'} mx-auto pt-2 pb-4`}>
                    <nav
                      aria-label="Page sections"
                      className={`inline-flex items-center gap-1.5 p-1.5 overflow-x-auto max-w-full scrollbar-hide ${
                        isSunrise
                          ? 'bg-[#FFF1DA] border border-[#F2E4D0] text-[#3A2A1E] rounded-full shadow-xs'
                          : isDark
                            ? 'bg-slate-900/80 border border-slate-800 text-slate-300 rounded-xl'
                            : 'bg-white/90 border border-slate-200/80 text-slate-600 rounded-xl shadow-xs'
                      }`}
                    >
                      {labeledSections.map((sec) => (
                        <button
                          key={`sec-jump-${sec.id}`}
                          type="button"
                          onClick={() => scrollToSection(`#${sec.id}`)}
                          className={`px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                            isSunrise
                              ? 'rounded-full hover:bg-[#3A2A1E] hover:text-white min-h-[36px]'
                              : isDark
                                ? 'rounded-lg hover:bg-slate-800 hover:text-white'
                                : 'rounded-lg hover:bg-slate-100 hover:text-slate-900'
                          }`}
                        >
                          {sec.label}
                        </button>
                      ))}
                    </nav>
                  </div>
                )}
                {rootNodes.map((node, rIdx) => renderNode(node, false, 'r', rIdx))}
              </>
            );
          })()
        )}

        {/* Contact Info from Settings (Only on Contact page) */}
        {currentPage.toLowerCase().includes('contact') && Object.keys(siteData.settings).length > 0 && (
          <div className="max-w-4xl mx-auto px-4 mt-16 grid grid-cols-1 md:grid-cols-2 gap-8">
            {Object.entries(siteData.settings)
              .filter(([key, value]) => {
                if (!value || value.toString().trim() === "") return false;
                const normKey = key.toLowerCase().replace(/[\s_#-]+/g, '');
                if (normKey.startsWith('header') || normKey.startsWith('vite') || normKey.startsWith('ga')) return false;
                return !['sitename', 'tagline', 'description', 'logourl', 'validfrom', 'validto', 'footertext', 'footerdescription', 'formbuttontext', 'termsurl', 'privacyurl', 'disclaimerurl', 'gasurl'].includes(normKey);
              })
              .filter((entry, index, self) => index === self.findIndex(([k]) => k.toLowerCase().replace(/[\s_#-]+/g, '') === entry[0].toLowerCase().replace(/[\s_#-]+/g, '')))
              .map(([key, value], idx) => (
              <div key={`contact-setting-${key}-${idx}`} className={cardClass}>
                <h4 className="text-xs font-bold text-indigo-505 uppercase tracking-widest mb-1">{key.replace('_', ' ')}</h4>
                <p className="font-medium">{value}</p>
              </div>
            ))}
          </div>
        )}

        {/* Debug View */}
        <DebugInspector isDebug={isDebug} debugData={debugData} />
      </div>
    </main>
  );
};
