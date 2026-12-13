import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Menu, X, ChevronDown, Search } from 'lucide-react';
import { DynpageData, DynsiteData } from '../types';
import { AdminConsoleTrigger } from './admin/AdminConsoleTrigger';
import { 
  resolveImageUrl, 
  NavigationNode, 
  getDropdownMenuClass, 
  getChildBtnClass, 
  getMobileMenuBorderClass, 
  getChildMobileClass 
} from '../utils/themeUtils';
import { getSettingValue } from '../utils/configResolver';

interface HeaderProps {
  pageData: DynpageData;
  siteData: DynsiteData;
  navTree: NavigationNode[];
  currentPage: string;
  pageTheme: string;
  setCurrentPage: (page: string) => void;
  isMenuOpen: boolean;
  setIsMenuOpen: (open: boolean) => void;
  activeDropdown: string | null;
  setActiveDropdown: (name: string | null) => void;
  expandedMobileMenus: Record<string, boolean>;
  setExpandedMobileMenus: React.Dispatch<React.SetStateAction<Record<string, boolean>>>;
  headerClass: string;
  brandTextClass: string;
  brandTaglineClass: string;
  navActiveBtn: string;
  navInactiveBtn: string;
  mobileMenuClass: string;
  mobileBtnActive: string;
  mobileBtnInactive: string;
  headerLogoPlaceholder: string;
  handleNavClick: (node: NavigationNode) => void;
  onOpenAdminConsole?: () => void;
  activeTenantName?: string;
  isScrolled?: boolean;
  scrollProgress?: number;
  stickyHeaderClass?: string;
  onOpenSearch?: () => void;
  uiStyle?: 'default' | 'sunrise';
}

export const Header: React.FC<HeaderProps> = ({
  pageData,
  siteData,
  navTree,
  currentPage,
  pageTheme,
  setCurrentPage,
  isMenuOpen,
  setIsMenuOpen,
  activeDropdown,
  setActiveDropdown,
  expandedMobileMenus,
  setExpandedMobileMenus,
  headerClass,
  brandTextClass,
  brandTaglineClass,
  navActiveBtn,
  navInactiveBtn,
  mobileMenuClass,
  mobileBtnActive,
  mobileBtnInactive,
  headerLogoPlaceholder,
  handleNavClick,
  onOpenAdminConsole,
  activeTenantName,
  isScrolled = false,
  scrollProgress = 0,
  stickyHeaderClass = '',
  onOpenSearch,
  uiStyle = 'default',
}) => {
  const settings = siteData.settings || {};
  const isSunrise = uiStyle === 'sunrise' || pageTheme === 'sunrise';

  const pSiteName = pageData?.header?.siteName && pageData.header.siteName !== "Site Name" && pageData.header.siteName !== "Dynasite Demo Site"
    ? pageData.header.siteName
    : "";

  const headerSiteName = pSiteName || 
    getSettingValue(settings, ['header_site_name', 'site_name', 'header_title', 'site_title', 'siteName', 'title', 'brand_name', 'app_name', 'company_name', 'site_header']) || 
    pageData?.header?.siteName || 
    "Site Name";

  const pTagline = pageData?.header?.tagline && pageData.header.tagline !== "Dynamic Content"
    ? pageData.header.tagline
    : "";

  const headerTagline = pTagline || 
    getSettingValue(settings, ['header_tagline', 'tagline', 'site_tagline', 'header_description', 'site_description', 'subtitle', 'header_subtitle']) || 
    pageData?.header?.tagline || 
    "Dynamic Content";

  const headerLogoUrl = pageData?.header?.logoUrl || 
    getSettingValue(settings, ['header_logo_url', 'header_logo', 'logo_url', 'logo', 'site_logo', 'logo_image', 'header_logo_image']) || 
    "";

  const headerCtaLabel = getSettingValue(settings, ['header_cta_label', 'header_cta_text', 'header_cta', 'cta_label', 'cta_text', 'cta', 'button_label', 'header_button']);
  const headerCtaUrl = getSettingValue(settings, ['header_cta_url', 'header_cta_link', 'cta_url', 'cta_link', 'button_url', 'button_link']);
  const searchEnabled = getSettingValue(settings, ['header_search_enabled', 'search_enabled']) !== 'false';
  const scrollProgressEnabled = getSettingValue(settings, ['scroll_progress_enabled', 'reading_progress']) !== 'false';

  const activeHeaderClass = isScrolled
    ? stickyHeaderClass || `${headerClass} shadow-md transition-all duration-200`
    : `${headerClass} transition-all duration-200`;

  return (
    <>
      <header className={activeHeaderClass}>
        {scrollProgressEnabled && scrollProgress > 1 && (
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-transparent pointer-events-none z-50">
            <div
              className={`h-full transition-[width] duration-100 ease-out ${
                isSunrise ? 'bg-[#C2560F]' : 'bg-indigo-600 dark:bg-indigo-400'
              }`}
              style={{ width: `${Math.min(100, Math.max(0, scrollProgress))}%` }}
            />
          </div>
        )}
        <div className={`${isSunrise ? 'max-w-[1200px] px-[18px] md:px-10' : 'max-w-7xl px-4 sm:px-6 lg:px-8'} mx-auto`}>
          <div className={`flex justify-between items-center transition-all duration-200 ${isScrolled ? 'h-16' : 'h-16 sm:h-20'}`}>
            <div className="flex items-center gap-3">
              {resolveImageUrl(headerLogoUrl) ? (
                <img src={resolveImageUrl(headerLogoUrl)} alt="Logo" className={isSunrise ? 'h-8 sm:h-10 w-auto rounded-lg' : 'h-10 w-auto'} referrerPolicy="no-referrer" />
              ) : (
                <div className={headerLogoPlaceholder}>{(headerSiteName || "S")[0]}</div>
              )}
              {isSunrise && <div className="w-px h-7 bg-[#F2E4D0] shrink-0" aria-hidden="true" />}
              <div>
                <h1 className={brandTextClass}>
                  {headerSiteName}
                </h1>
                <p className={brandTaglineClass}>
                  {headerTagline}
                </p>
              </div>
            </div>

            {/* Desktop Nav */}
            <div className="hidden md:flex items-center gap-3">
              <nav className="flex items-center gap-1">
                {navTree.map((node, nodeIdx) => {
                  const hasChildren = node.children.length > 0;
                  const isParentActive = currentPage === node.fullPath || node.children.some(c => c.fullPath === currentPage);
                  
                  return (
                    <div 
                      key={`desktop-nav-${nodeIdx}-${node.name}-${node.fullPath || ''}`}
                      className="relative group"
                      onMouseEnter={() => setActiveDropdown(node.name)}
                      onMouseLeave={() => setActiveDropdown(null)}
                    >
                      <button
                        onClick={() => handleNavClick(node)}
                        className={`px-4 py-2 rounded-full text-sm font-semibold transition-all flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                          isParentActive 
                            ? navActiveBtn 
                            : navInactiveBtn
                        }`}
                      >
                        {node.name}
                        {hasChildren && <ChevronDown size={14} className={`opacity-70 transition-transform duration-200 ${activeDropdown === node.name ? 'rotate-180' : ''}`} />}
                      </button>

                      {/* Dropdown Menu */}
                      <AnimatePresence>
                        {hasChildren && activeDropdown === node.name && (
                          <motion.div
                            key={`desktop-dropdown-${nodeIdx}-${node.name}-${node.fullPath || ''}`}
                            initial={{ opacity: 0, y: 8, scale: 0.95 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 8, scale: 0.95 }}
                            transition={{ duration: 0.15, ease: "easeOut" }}
                            className={getDropdownMenuClass(pageTheme)}
                          >
                            {node.children.map((child, childIdx) => {
                              const isChildActive = currentPage === child.fullPath;
                              const childBtnClass = getChildBtnClass(pageTheme, isChildActive);

                              return (
                                <button
                                  key={`desktop-child-${nodeIdx}-${childIdx}-${child.name}-${child.fullPath || ''}`}
                                  onClick={() => {
                                    setCurrentPage(child.fullPath);
                                    setActiveDropdown(null);
                                  }}
                                  className={childBtnClass}
                                >
                                  {child.name}
                                </button>
                              );
                            })}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </nav>

              {searchEnabled && onOpenSearch && (
                <button
                  type="button"
                  onClick={onOpenSearch}
                  aria-label="Search site"
                  className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium border transition-colors whitespace-nowrap shrink-0 min-h-[36px] ${
                    isSunrise
                      ? 'border-[#F2E4D0] bg-[#FFF4E0]/70 text-[#5C4F45] hover:bg-[#FFE2B0]/70 hover:text-[#3A2A1E]'
                      : pageTheme === 'dark' || pageTheme === 'slate'
                        ? 'border-slate-700 bg-slate-800/70 text-slate-300 hover:bg-slate-800 hover:text-white'
                        : 'border-slate-200 bg-slate-100/80 text-slate-600 hover:bg-slate-200/70 hover:text-slate-900'
                  }`}
                >
                  <Search className="w-3.5 h-3.5 shrink-0" />
                  <span className="hidden lg:inline">Search</span>
                  <kbd className="hidden lg:inline text-[10px] opacity-60 font-mono">⌘K</kbd>
                </button>
              )}

              {headerCtaLabel && (
                <a
                  href={headerCtaUrl || "#"}
                  target={headerCtaUrl?.startsWith('http') ? '_blank' : '_self'}
                  rel="noopener noreferrer"
                  className={
                    isSunrise
                      ? 'px-5 py-2.5 min-h-[44px] inline-flex items-center justify-center bg-[#C2560F] hover:bg-[#A94A0C] active:scale-[0.97] text-white rounded-full text-sm font-semibold shadow-sm transition-all ml-1 whitespace-nowrap shrink-0'
                      : 'px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-full text-sm font-bold shadow-md shadow-indigo-500/20 transition-colors ml-1 whitespace-nowrap shrink-0'
                  }
                >
                  {headerCtaLabel}
                </a>
              )}

              {onOpenAdminConsole && (
                <AdminConsoleTrigger 
                  onOpen={onOpenAdminConsole} 
                  activeTenantName={activeTenantName}
                />
              )}
            </div>

            {/* Mobile Search + Menu Toggle */}
            <div className="md:hidden flex items-center gap-1">
              {searchEnabled && onOpenSearch && (
                <button
                  type="button"
                  onClick={onOpenSearch}
                  aria-label="Search site"
                  className="p-2 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg"
                >
                  <Search size={20} />
                </button>
              )}
              <button 
                className="p-2 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg"
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                aria-label="Toggle navigation menu"
              >
                {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Nav */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            key="mobile-nav-container"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className={mobileMenuClass}
          >
            <div className="px-4 pt-2 pb-6 space-y-1">
              {navTree.map((node, nodeIdx) => {
                const hasChildren = node.children.length > 0;
                const isParentActive = currentPage === node.fullPath || node.children.some(c => c.fullPath === currentPage);
                const isExpanded = expandedMobileMenus[node.name] ?? isParentActive;
                
                return (
                  <div key={`mobile-nav-${nodeIdx}-${node.name}-${node.fullPath || ''}`} className="space-y-1">
                    <div className="flex items-center justify-between">
                      <button
                        onClick={() => {
                          handleNavClick(node);
                          if (!hasChildren) {
                            setIsMenuOpen(false);
                          }
                        }}
                        className={`text-left px-4 py-3 rounded-xl text-base font-bold flex-1 ${
                          isParentActive ? mobileBtnActive : mobileBtnInactive
                        }`}
                      >
                        {node.name}
                      </button>
                      {hasChildren && (
                        <button
                          onClick={() => {
                            setExpandedMobileMenus(prev => ({ ...prev, [node.name]: !isExpanded }));
                          }}
                          className="p-3 text-slate-400"
                        >
                          <ChevronDown size={18} className={`transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`} />
                        </button>
                      )}
                    </div>
                    
                    {/* Collapsible Children */}
                    {hasChildren && isExpanded && (
                      <div className={`pl-6 pr-2 py-1 space-y-1 border-l-2 ml-4 ${getMobileMenuBorderClass(pageTheme)}`}>
                        {node.children.map((child, childIdx) => {
                          const isChildActive = currentPage === child.fullPath;
                          const childMobileClass = getChildMobileClass(pageTheme, isChildActive);

                            return (
                              <button
                                key={`mobile-child-${nodeIdx}-${childIdx}-${child.name}-${child.fullPath || ''}`}
                                onClick={() => {
                                    setCurrentPage(child.fullPath);
                                  setIsMenuOpen(false);
                              }}
                              className={childMobileClass}
                            >
                              {child.name}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
