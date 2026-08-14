import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Menu, X, ChevronDown } from 'lucide-react';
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
}) => {
  return (
    <>
      <header className={headerClass}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <div className="flex items-center gap-3">
              {resolveImageUrl(pageData.header.logoUrl) ? (
                <img src={resolveImageUrl(pageData.header.logoUrl)} alt="Logo" className="h-10 w-auto" referrerPolicy="no-referrer" />
              ) : (
                <div className={headerLogoPlaceholder}>{(pageData.header.siteName || "S")[0]}</div>
              )}
              <div>
                <h1 className={brandTextClass}>
                  {pageData.header.siteName || "Site Name"}
                </h1>
                <p className={brandTaglineClass}>
                  {siteData.settings.tagline || "Dynamic Content"}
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
                        className={`px-4 py-2 rounded-full text-sm font-semibold transition-all flex items-center gap-1.5 ${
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

              {onOpenAdminConsole && (
                <AdminConsoleTrigger 
                  onOpen={onOpenAdminConsole} 
                  activeTenantName={activeTenantName}
                />
              )}
            </div>

            {/* Mobile Menu Toggle */}
            <button 
              className="md:hidden p-2"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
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
