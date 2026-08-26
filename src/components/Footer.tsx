import React from 'react';
import { DynpageData, DynsiteData } from '../types';
import { NavigationNode, resolveImageUrl } from '../utils/themeUtils';
import { getSettingValue } from '../utils/configResolver';

interface FooterProps {
  pageData: DynpageData;
  siteData: DynsiteData;
  navTree: NavigationNode[];
  footerClass: string;
  handleNavClick: (node: NavigationNode) => void;
  onOpenLegalModal?: (title: string, content?: string, url?: string) => void;
}

export const Footer: React.FC<FooterProps> = ({
  pageData,
  siteData,
  navTree,
  footerClass,
  handleNavClick,
  onOpenLegalModal,
}) => {
  const settings = siteData.settings || {};

  const pSiteName = pageData?.header?.siteName && pageData.header.siteName !== "Site Name" && pageData.header.siteName !== "Dynasite Demo Site"
    ? pageData.header.siteName
    : "";

  const siteName = pSiteName || 
    getSettingValue(settings, ['header_site_name', 'site_name', 'header_title', 'site_title', 'siteName', 'title', 'brand_name', 'app_name', 'company_name']) || 
    pageData?.header?.siteName || 
    "Site Name";

  const logoUrl = pageData?.header?.logoUrl || 
    getSettingValue(settings, ['header_logo_url', 'header_logo', 'logo_url', 'logo', 'site_logo', 'logo_image']);

  const footerDesc = getSettingValue(settings, ['footer_description', 'footer_desc', 'footer_about', 'site_description', 'description']);
  const footerText = getSettingValue(settings, ['footer_text', 'footer_copyright', 'copyright_text', 'copyright']);

  const termsContent = getSettingValue(settings, ['terms_content', 'terms_text', 'terms_conditions', 'terms']);
  const termsUrl = getSettingValue(settings, ['terms_url', 'terms_link']);

  const privacyContent = getSettingValue(settings, ['privacy_content', 'privacy_text', 'privacy_policy', 'privacy']);
  const privacyUrl = getSettingValue(settings, ['privacy_url', 'privacy_link']);

  const disclaimerContent = getSettingValue(settings, ['disclaimer_content', 'disclaimer_text', 'legal_disclaimer', 'disclaimer']);
  const disclaimerUrl = getSettingValue(settings, ['disclaimer_url', 'disclaimer_link']);

  // Collect dynamic footer modal triggers starting with "footer_modal_"
  const modalGroups: Record<string, { title?: string; content?: string; url?: string }> = {};

  // Standard legal fallbacks
  if (termsContent || termsUrl) {
    modalGroups['terms'] = { title: 'Terms & Conditions', content: termsContent, url: termsUrl };
  }
  if (privacyContent || privacyUrl) {
    modalGroups['privacy'] = { title: 'Privacy Policy', content: privacyContent, url: privacyUrl };
  }
  if (disclaimerContent || disclaimerUrl) {
    modalGroups['disclaimer'] = { title: 'Legal Disclaimer', content: disclaimerContent, url: disclaimerUrl };
  }

  // Scan settings for any dynamic footer_modal_* keys
  if (settings && typeof settings === 'object') {
    Object.keys(settings).forEach((key) => {
      const lowerKey = key.toLowerCase();
      if (lowerKey.startsWith('footer_modal_')) {
        const val = String(settings[key]).trim();
        if (!val) return;

        const baseKey = lowerKey.replace(/^footer_modal_/, '');
        let groupName = baseKey;
        let fieldType: 'content' | 'url' | 'title' = 'content';

        if (baseKey.endsWith('_content') || baseKey.endsWith('_text')) {
          groupName = baseKey.replace(/_(content|text)$/, '');
          fieldType = 'content';
        } else if (baseKey.endsWith('_url') || baseKey.endsWith('_link')) {
          groupName = baseKey.replace(/_(url|link)$/, '');
          fieldType = 'url';
        } else if (baseKey.endsWith('_title') || baseKey.endsWith('_label') || baseKey.endsWith('_name')) {
          groupName = baseKey.replace(/_(title|label|name)$/, '');
          fieldType = 'title';
        }

        if (!modalGroups[groupName]) {
          const autoTitle = groupName
            .split('_')
            .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
            .join(' ');
          modalGroups[groupName] = { title: autoTitle };
        }

        if (fieldType === 'title') {
          modalGroups[groupName].title = val;
        } else if (fieldType === 'url') {
          modalGroups[groupName].url = val;
        } else {
          modalGroups[groupName].content = val;
        }
      }
    });
  }

  const legalModalLinks = Object.entries(modalGroups)
    .map(([id, item]) => ({ id, ...item }))
    .filter((item) => item.content || item.url);

  const hasLegalLinks = legalModalLinks.length > 0;

  return (
    <footer className={footerClass}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 items-center font-sans">
          <div>
            <div className="flex items-center gap-3 mb-4">
              {resolveImageUrl(logoUrl) ? (
                <img src={resolveImageUrl(logoUrl)} alt="Logo" className="h-8 w-auto" referrerPolicy="no-referrer" />
              ) : (
                <div className="w-8 h-8 bg-indigo-500 rounded-lg flex items-center justify-center text-white font-bold">
                  {(siteName || "S")[0]}
                </div>
              )}
              <span className="text-xl font-black tracking-tight uppercase">{siteName}</span>
            </div>
            {footerDesc && (
              <p className="text-slate-400 text-sm leading-relaxed">
                {footerDesc}
              </p>
            )}
          </div>
          
          <div className="flex flex-col items-center gap-3">
            <div className="flex justify-center gap-8">
              {navTree.slice(0, 3).map((node, idx) => (
                <button 
                  key={`footer-nav-${idx}-${node.name}-${node.fullPath || ''}`} 
                  onClick={() => handleNavClick(node)}
                  className="text-slate-400 hover:text-white text-sm font-medium transition-colors"
                >
                  {node.name}
                </button>
              ))}
            </div>

            {/* Dynamic Legal / Footer Links Modal Triggers */}
            {hasLegalLinks && onOpenLegalModal && (
              <div className="flex flex-wrap justify-center gap-4 text-xs text-slate-400/80 pt-2 border-t border-slate-800/50">
                {legalModalLinks.map((link) => (
                  <button
                    key={`footer-modal-link-${link.id}`}
                    onClick={() => onOpenLegalModal(link.title || 'Info', link.content, link.url)}
                    className="hover:text-white hover:underline transition-colors"
                  >
                    {link.title}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="text-right">
            <p className="text-slate-500 text-xs uppercase tracking-widest font-bold mb-2">
              © {new Date().getFullYear()} {siteName}
            </p>
            {footerText && (
              <p className="text-slate-400 text-sm">
                {footerText}
              </p>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
};
