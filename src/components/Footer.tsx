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

  const hasLegalLinks = Boolean(
    termsContent || termsUrl ||
    privacyContent || privacyUrl ||
    disclaimerContent || disclaimerUrl
  );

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

            {/* Legal Links Modal Triggers */}
            {hasLegalLinks && onOpenLegalModal && (
              <div className="flex flex-wrap justify-center gap-4 text-xs text-slate-400/80 pt-2 border-t border-slate-800/50">
                {(termsContent || termsUrl) && (
                  <button
                    onClick={() => onOpenLegalModal('Terms & Conditions', termsContent, termsUrl)}
                    className="hover:text-white hover:underline transition-colors"
                  >
                    Terms & Conditions
                  </button>
                )}
                {(privacyContent || privacyUrl) && (
                  <button
                    onClick={() => onOpenLegalModal('Privacy Policy', privacyContent, privacyUrl)}
                    className="hover:text-white hover:underline transition-colors"
                  >
                    Privacy Policy
                  </button>
                )}
                {(disclaimerContent || disclaimerUrl) && (
                  <button
                    onClick={() => onOpenLegalModal('Legal Disclaimer', disclaimerContent, disclaimerUrl)}
                    className="hover:text-white hover:underline transition-colors"
                  >
                    Legal Disclaimer
                  </button>
                )}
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
