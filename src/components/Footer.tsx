import React from 'react';
import { DynpageData, DynsiteData } from '../types';
import { NavigationNode, resolveImageUrl } from '../utils/themeUtils';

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

  const termsContent = settings.terms_content || settings.terms_text;
  const termsUrl = settings.terms_url || settings.terms_link;

  const privacyContent = settings.privacy_content || settings.privacy_text;
  const privacyUrl = settings.privacy_url || settings.privacy_link;

  const disclaimerContent = settings.disclaimer_content || settings.disclaimer_text;
  const disclaimerUrl = settings.disclaimer_url || settings.disclaimer_link;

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
              {resolveImageUrl(pageData.header.logoUrl) ? (
                <img src={resolveImageUrl(pageData.header.logoUrl)} alt="Logo" className="h-8 w-auto" referrerPolicy="no-referrer" />
              ) : (
                <div className="w-8 h-8 bg-indigo-500 rounded-lg flex items-center justify-center text-white font-bold">
                  {(pageData.header.siteName || "S")[0]}
                </div>
              )}
              <span className="text-xl font-black tracking-tight uppercase">{pageData.header.siteName || "Site Name"}</span>
            </div>
            <p className="text-slate-400 text-sm leading-relaxed">
              {siteData.settings.footer_description || ""}
            </p>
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
              © {new Date().getFullYear()} {pageData.header.siteName || "Site Name"}
            </p>
            <p className="text-slate-400 text-sm">
              {siteData.settings.footer_text || ""}
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};
