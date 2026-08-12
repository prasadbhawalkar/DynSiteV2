import React from 'react';
import { DynpageData, DynsiteData } from '../types';
import { DynpageComponent } from './DynpageComponent';
import { DynsiteCarousel } from './DynsiteCarousel';
import { DynsitePayments } from './DynsitePayments';
import { DebugInspector } from './debug/DebugInspector';
import { isValidDate } from '../utils/themeUtils';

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
            const isInlineItem = (item: any) => {
              if (!item) return false;
              const typeStr = (item.type || '').toString().toLowerCase().trim();
              if (typeStr === 'flashcards' || typeStr === 'url') {
                return true;
              }
              const rawStyle = (item.styleOverride || '').toLowerCase().trim();
              return rawStyle.includes('inline') || rawStyle.includes('w-') || rawStyle.includes('flex');
            };

            const renderInlineGroup = (groupItems: any[], groupKey: string | number) => {
              return (
                <div 
                  key={`inline-group-${groupKey}`} 
                  className="max-w-4xl mx-auto px-4 flex flex-wrap w-full items-stretch justify-between gap-y-6 gap-x-4 py-4"
                >
                  {groupItems.map((item, itemIdx) => {
                    let rawStyle = (item.styleOverride || '').trim();
                    if ((rawStyle.startsWith('"') && rawStyle.endsWith('"')) || (rawStyle.startsWith("'") && rawStyle.endsWith("'"))) {
                      rawStyle = rawStyle.slice(1, -1).trim();
                    }
                    
                    let colClass = rawStyle;
                    if (!colClass) {
                      const typeStr = (item.type || '').toString().toLowerCase().trim();
                      if (typeStr === 'flashcards') {
                        const count = groupItems.filter(i => (i.type || '').toString().toLowerCase().trim() === 'flashcards').length;
                        if (count >= 3) {
                          colClass = "w-full md:w-[calc(33.333%-0.75rem)] flex-shrink-0";
                        } else {
                          colClass = "w-full md:w-[calc(50%-0.5rem)] flex-shrink-0";
                        }
                      } else if (typeStr === 'url') {
                        colClass = "flex-1 min-w-[150px] flex justify-center";
                      } else {
                        colClass = "w-full";
                      }
                    } else {
                      if (!colClass.includes('flex-shrink')) {
                        colClass += " flex-shrink-0";
                      }
                    }

                    return (
                      <div key={`inline-item-${groupKey}-${itemIdx}-${item.id || ''}`} className={colClass}>
                        <DynpageComponent 
                          item={item} 
                          formFields={siteData.formFields}
                          forms={siteData.forms}
                          formButtonText={siteData.settings.form_button_text}
                          formGasUrl={formGasUrl}
                          formId={formId}
                          onNavigate={setCurrentPage}
                          theme={pageTheme}
                        />
                      </div>
                    );
                  })}
                </div>
              );
            };

            const elements: React.ReactNode[] = [];
            let currentCarousel: any[] = [];
            let currentInlineGroup: any[] = [];
            const now = new Date().getTime();
            let elementSeq = 0;

            pageData.content.forEach((item, idx) => {
              // Inline date validations inside elements mapper
              const isFromValid = !isValidDate(item.validFrom) || new Date(item.validFrom!).getTime() <= now;
              const isToValid = !isValidDate(item.validTo) || new Date(item.validTo!).getTime() >= now;
              if (!isFromValid || !isToValid) {
                return;
              }

              if (item.type === 'Carousel') {
                if (currentInlineGroup.length > 0) {
                  elements.push(renderInlineGroup(currentInlineGroup, `seq-${elementSeq++}`));
                  currentInlineGroup = [];
                }
                currentCarousel.push(item);
              } else if (isInlineItem(item)) {
                if (currentCarousel.length > 0) {
                  elements.push(
                    <div key={`carousel-wrapper-${elementSeq}`} className="max-w-4xl mx-auto px-4">
                      <DynsiteCarousel key={`carousel-seq-${elementSeq++}-idx-${idx}`} items={currentCarousel} onNavigate={setCurrentPage} theme={pageTheme} />
                    </div>
                  );
                  currentCarousel = [];
                }
                currentInlineGroup.push(item);
              } else {
                if (currentCarousel.length > 0) {
                  elements.push(
                    <div key={`carousel-wrapper-${elementSeq}`} className="max-w-4xl mx-auto px-4">
                      <DynsiteCarousel key={`carousel-seq-${elementSeq++}-idx-${idx}`} items={currentCarousel} onNavigate={setCurrentPage} theme={pageTheme} />
                    </div>
                  );
                  currentCarousel = [];
                }
                if (currentInlineGroup.length > 0) {
                  elements.push(renderInlineGroup(currentInlineGroup, `seq-${elementSeq++}`));
                  currentInlineGroup = [];
                }

                // Row Style Override handling
                let rawStyle = (item.styleOverride || '').trim();
                if ((rawStyle.startsWith('"') && rawStyle.endsWith('"')) || (rawStyle.startsWith("'") && rawStyle.endsWith("'"))) {
                  rawStyle = rawStyle.slice(1, -1).trim();
                }
                const hasStyleOverride = rawStyle !== "";
                const rowStyleClass = hasStyleOverride ? rawStyle : "max-w-4xl mx-auto px-4";

                elements.push(
                  <div key={`content-item-seq-${elementSeq++}-idx-${idx}-${item.id || ''}`} className={rowStyleClass}>
                    <DynpageComponent 
                      item={item} 
                      formFields={siteData.formFields}
                      forms={siteData.forms}
                      formButtonText={siteData.settings.form_button_text}
                      formGasUrl={formGasUrl}
                      formId={formId}
                      onNavigate={setCurrentPage}
                      theme={pageTheme}
                    />
                  </div>
                );
              }
            });

            if (currentCarousel.length > 0) {
              elements.push(
                <div key={`carousel-wrapper-final-${elementSeq}`} className="max-w-4xl mx-auto px-4">
                  <DynsiteCarousel key={`carousel-final-${elementSeq++}`} items={currentCarousel} onNavigate={setCurrentPage} theme={pageTheme} />
                </div>
              );
            }
            if (currentInlineGroup.length > 0) {
              elements.push(renderInlineGroup(currentInlineGroup, `seq-${elementSeq++}`));
            }

            return elements;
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
