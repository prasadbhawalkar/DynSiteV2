import React from 'react';
import { DynpageData, DynsiteData } from '../types';
import { DynpageComponent } from './DynpageComponent';
import { DynsiteCarousel } from './DynsiteCarousel';
import { DynsiteSlider } from './DynsiteSlider';
import { DynsitePayments } from './DynsitePayments';
import { DebugInspector } from './debug/DebugInspector';
import { isValidDate } from '../utils/themeUtils';
import { cleanTailwindClassString } from '../utils/typographyUtils';
import { resolveThemeStyle } from '../utils/themeResolver';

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
  return (
    <main className="w-full pb-32">
      <div className="w-full">
        {currentPage.toLowerCase() === '_payments' ? (
          <div className="max-w-4xl mx-auto px-4">
            <DynsitePayments
              siteData={siteData}
              pageData={pageData}
              theme={pageTheme}
              onNavigate={setCurrentPage}
            />
          </div>
        ) : (
          (() => {
            type RenderNode = 
              | { type: 'section'; style: string; children: RenderNode[]; id?: string }
              | { type: 'group'; style: string; children: RenderNode[]; id?: string }
              | { type: 'carousel'; items: any[] }
              | { type: 'slider'; items: any[] }
              | { type: 'item'; item: any };

            const isHomePage = currentPage.toLowerCase() === 'home' || (pageData.sheetName && pageData.sheetName.toLowerCase() === 'home');
            const now = new Date().getTime();
            const validItems = pageData.content.filter((item, idx) => {
              const rowNum = (item as any)._spreadsheetRow || (item as any).rowIndex || (item as any).row_index || (item as any).rowNumber || (idx + 2);
              if (isHomePage && rowNum >= 2 && rowNum <= 8) {
                return false;
              }
              const isFromValid = !isValidDate(item.validFrom) || new Date(item.validFrom!).getTime() <= now;
              const isToValid = !isValidDate(item.validTo) || new Date(item.validTo!).getTime() >= now;
              return isFromValid && isToValid;
            });

            const rootNodes: RenderNode[] = [];
            let currentSection: { type: 'section'; style: string; children: RenderNode[]; id?: string } | null = null;
            let currentGroup: { type: 'group'; style: string; children: RenderNode[]; id?: string } | null = null;
            let activeCarousel: any[] = [];
            let activeSlider: any[] = [];

            const flushBuffers = (targetArray: RenderNode[]) => {
              if (activeCarousel.length > 0) {
                targetArray.push({ type: 'carousel', items: [...activeCarousel] });
                activeCarousel = [];
              }
              if (activeSlider.length > 0) {
                targetArray.push({ type: 'slider', items: [...activeSlider] });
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
                const newSection = {
                  type: 'section' as const,
                  style: rawStyle || 'w-full',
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
                const newGroup = {
                  type: 'group' as const,
                  style: rawStyle || 'w-full',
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
              getTargetContainer().push({ type: 'item', item });
            });

            flushBuffers(getTargetContainer());

            let nodeSeq = 0;
            const renderNode = (node: RenderNode, parentInContainer = false, pathPrefix = 'root'): React.ReactNode => {
              const seq = nodeSeq++;
              const nodeId = (node as any).id || (node.type === 'item' ? (node.item?.id || '') : '');
              const uniqueKey = `${currentPage}-${pathPrefix}-${node.type}-${nodeId || 'n'}-${seq}`;

              if (node.type === 'section') {
                return (
                  <section key={uniqueKey} className={node.style || 'w-full'}>
                    {node.children.map((child, cIdx) => renderNode(child, true, `${uniqueKey}-c${cIdx}`))}
                  </section>
                );
              }

              if (node.type === 'group') {
                return (
                  <div key={uniqueKey} className={node.style || 'w-full'}>
                    {node.children.map((child, cIdx) => renderNode(child, true, `${uniqueKey}-c${cIdx}`))}
                  </div>
                );
              }

              if (node.type === 'carousel') {
                return (
                  <div key={uniqueKey} className="max-w-4xl mx-auto px-4">
                    <DynsiteCarousel items={node.items} onNavigate={setCurrentPage} theme={pageTheme} settings={siteData.settings} />
                  </div>
                );
              }

              if (node.type === 'slider') {
                return (
                  <div key={uniqueKey} className="max-w-5xl mx-auto px-2 sm:px-4">
                    <DynsiteSlider items={node.items} onNavigate={setCurrentPage} theme={pageTheme} settings={siteData.settings} />
                  </div>
                );
              }

              const item = node.item;
              const rowStyleClass = parentInContainer ? "w-full" : "max-w-4xl mx-auto px-4";

              return (
                <div key={uniqueKey} className={rowStyleClass}>
                  <DynpageComponent 
                    item={item} 
                    formFields={siteData.formFields}
                    forms={siteData.forms}
                    formButtonText={siteData.settings.form_button_text}
                    formGasUrl={formGasUrl}
                    formId={formId}
                    onNavigate={setCurrentPage}
                    theme={pageTheme}
                    settings={siteData.settings}
                  />
                </div>
              );
            };

            return rootNodes.map((node, rIdx) => renderNode(node, false, `r${rIdx}`));
          })()
        )}

        {/* Contact Info from Settings (Only on Contact page) */}
        {currentPage.toLowerCase().includes('contact') && Object.keys(siteData.settings).length > 0 && (
          <div className="max-w-4xl mx-auto px-4 mt-16 grid grid-cols-1 md:grid-cols-2 gap-8">
            {Object.entries(siteData.settings)
              .filter(([key, value]) => value && value.toString().trim() !== "" && !['site_name', 'tagline', 'description', 'logo_url', 'valid_from', 'valid_to', 'footer_text', 'footer_description', 'form_button_text'].includes(key))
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
