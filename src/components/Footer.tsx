import React from 'react';
import { DynpageData, DynsiteData } from '../types';
import { NavigationNode, resolveImageUrl } from '../utils/themeUtils';

interface FooterProps {
  pageData: DynpageData;
  siteData: DynsiteData;
  navTree: NavigationNode[];
  footerClass: string;
  handleNavClick: (node: NavigationNode) => void;
}

export const Footer: React.FC<FooterProps> = ({
  pageData,
  siteData,
  navTree,
  footerClass,
  handleNavClick,
}) => {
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
          
          <div className="flex justify-center gap-8">
            {navTree.slice(0, 3).map((node, idx) => (
              <button 
                key={`footer-nav-${idx}-${node.name}-${node.fullPath || ''}`} 
                onClick={() => handleNavClick(node)}
                className="text-slate-450 hover:text-white text-sm font-medium transition-colors"
              >
                {node.name}
              </button>
            ))}
          </div>

          <div className="text-right">
            <p className="text-slate-500 text-xs uppercase tracking-widest font-bold mb-2">
              © {new Date().getFullYear()} {pageData.header.siteName || "Site Name"}
            </p>
            <p className="text-slate-405 text-sm">
              {siteData.settings.footer_text || ""}
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};
