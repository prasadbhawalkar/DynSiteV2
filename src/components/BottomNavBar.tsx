import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Home,
  Compass,
  Layers,
  BookOpen,
  Mail,
  CreditCard,
  Sparkles,
  Users,
  HelpCircle,
  FileText,
  MoreHorizontal,
  Search,
  ChevronRight,
  X,
  ArrowUpRight,
  Settings,
} from 'lucide-react';
import { NavigationNode } from '../utils/themeUtils';
import { getSettingValue } from '../utils/configResolver';
import { resolveThemeStyle } from '../utils/themeResolver';

interface BottomNavBarProps {
  navTree: NavigationNode[];
  currentPage: string;
  pageTheme: string;
  settings?: Record<string, string>;
  handleNavClick: (node: NavigationNode) => void;
  setCurrentPage: (page: string) => void;
  onOpenSearch?: () => void;
  onOpenAdminConsole?: () => void;
}

const getIconForNode = (name: string, settings: Record<string, string>) => {
  const normPage = name.toLowerCase().replace(/[\s_-]+/g, '');
  const customIconName = getSettingValue(settings, [
    `nav_icon_${name.toLowerCase().replace(/\s+/g, '_')}`,
    `navicon${normPage}`,
    `bottom_nav_icon_${name.toLowerCase().replace(/\s+/g, '_')}`,
  ]);

  const token = (customIconName || name).toLowerCase();

  if (token.includes('home') || token.includes('start') || token.includes('index')) return Home;
  if (token.includes('feature') || token.includes('sparkle') || token.includes('ai') || token.includes('showcase')) return Sparkles;
  if (token.includes('doc') || token.includes('guide') || token.includes('learn') || token.includes('blog') || token.includes('book')) return BookOpen;
  if (token.includes('pay') || token.includes('pricing') || token.includes('shop') || token.includes('plan')) return CreditCard;
  if (token.includes('contact') || token.includes('mail') || token.includes('support') || token.includes('reach')) return Mail;
  if (token.includes('about') || token.includes('team') || token.includes('user')) return Users;
  if (token.includes('faq') || token.includes('help') || token.includes('question')) return HelpCircle;
  if (token.includes('explore') || token.includes('discover') || token.includes('service') || token.includes('product')) return Compass;
  if (token.includes('resource') || token.includes('catalog') || token.includes('layer')) return Layers;

  return FileText;
};

export const BottomNavBar: React.FC<BottomNavBarProps> = ({
  navTree,
  currentPage,
  pageTheme,
  settings = {},
  handleNavClick,
  setCurrentPage,
  onOpenSearch,
  onOpenAdminConsole,
}) => {
  const [isMoreOpen, setIsMoreOpen] = useState(false);

  const enabledSetting = (
    getSettingValue(settings, ['bottom_nav_enabled', 'bottom_menu_enabled', 'mobile_bottom_nav']) || 'mobile'
  ).toLowerCase().trim();

  if (enabledSetting === 'false' || enabledSetting === 'off' || enabledSetting === 'none') {
    return null;
  }

  const showOnDesktop = enabledSetting === 'always' || enabledSetting === 'true' || enabledSetting === 'all';
  const searchEnabled = getSettingValue(settings, ['header_search_enabled', 'search_enabled']) !== 'false';

  const ctaLabel = getSettingValue(settings, ['bottom_nav_cta_label', 'header_cta_label', 'header_cta_text', 'cta_label']);
  const ctaUrl = getSettingValue(settings, ['bottom_nav_cta_url', 'header_cta_url', 'header_cta_link', 'cta_url']);

  // Show up to 4 primary tabs + 1 "More" slot if there are extra pages, child routes, search, or admin
  const hasNestedPages = navTree.some(n => n.children.length > 0);
  const needsMoreSheet = navTree.length > 4 || hasNestedPages || searchEnabled || Boolean(onOpenAdminConsole);
  const primaryNodes = needsMoreSheet ? navTree.slice(0, 4) : navTree.slice(0, 5);

  const isDark = pageTheme === 'dark' || pageTheme === 'slate';
  const isRetro = pageTheme === 'retro';
  const isWarm = pageTheme === 'warm' || pageTheme === 'cream';
  const isSunrise = pageTheme === 'sunrise';

  const defaultDockClass = isRetro
    ? 'bg-[#f4f1eb] border-t-4 border-[#1a1a1a] text-[#1a1a1a]'
    : isDark
      ? 'bg-slate-900/90 backdrop-blur-xl border border-slate-800/90 text-slate-200 shadow-2xl shadow-black/50'
      : isSunrise
        ? 'bg-white/95 backdrop-blur-xl border border-[#F2E4D0] text-[#3A2A1E] shadow-[0_10px_30px_rgba(74,51,38,0.12)]'
        : isWarm
          ? 'bg-[#fffdfb]/92 backdrop-blur-xl border border-orange-200/80 text-[#2c221e] shadow-xl shadow-orange-950/10'
          : 'bg-white/90 backdrop-blur-xl border border-slate-200/80 text-slate-700 shadow-xl shadow-slate-900/10';

  const customDockStyle = resolveThemeStyle('Bottom_Nav_Style', settings, '');
  const dockSurfaceClass = customDockStyle && customDockStyle !== 'Bottom_Nav_Style'
    ? customDockStyle
    : defaultDockClass;

  const activeTextClass = isRetro
    ? 'text-[#1a1a1a] font-black'
    : isDark
      ? 'text-indigo-400 font-semibold'
      : isSunrise
        ? 'text-[#C2560F] font-semibold'
        : isWarm
          ? 'text-amber-700 font-semibold'
          : 'text-indigo-600 font-semibold';

  const activePillBg = isRetro
    ? 'bg-[#1a1a1a] text-white'
    : isDark
      ? 'bg-indigo-500/15 text-indigo-300'
      : isSunrise
        ? 'bg-[#FFE2B0] text-[#3A2A1E]'
        : isWarm
          ? 'bg-amber-500/15 text-amber-800'
          : 'bg-indigo-50 text-indigo-600';

  return (
    <>
      <nav
        aria-label="Bottom Navigation"
        className={`fixed bottom-3 left-3 right-3 z-40 mx-auto max-w-lg ${
          showOnDesktop ? 'block' : 'md:hidden'
        }`}
      >
        <div
          className={`flex items-center justify-around h-14 px-2 ${
            isRetro ? 'rounded-none' : 'rounded-2xl'
          } ${dockSurfaceClass}`}
        >
          {primaryNodes.map((node, idx) => {
            const Icon = getIconForNode(node.name, settings);
            const isActive = currentPage === node.fullPath || node.children.some(c => c.fullPath === currentPage);

            return (
              <button
                key={`bottom-nav-${idx}-${node.name}`}
                onClick={() => {
                  handleNavClick(node);
                  setIsMoreOpen(false);
                }}
                className={`relative flex flex-col items-center justify-center flex-1 min-h-[44px] min-w-[44px] py-1 px-1 rounded-xl transition-colors ${
                  isActive ? activeTextClass : 'opacity-70 hover:opacity-100'
                }`}
              >
                <div className={`px-2.5 py-0.5 rounded-full transition-colors ${isActive ? activePillBg : ''}`}>
                  <Icon className="w-[18px] h-[18px]" strokeWidth={isActive ? 2.3 : 1.8} />
                </div>
                <span className="text-[10px] leading-tight mt-0.5 max-w-[68px] truncate whitespace-nowrap">
                  {node.name}
                </span>
              </button>
            );
          })}

          {needsMoreSheet && (
            <button
              onClick={() => setIsMoreOpen(true)}
              aria-label="More pages and options"
              className={`flex flex-col items-center justify-center flex-1 min-h-[44px] min-w-[44px] py-1 px-1 rounded-xl transition-colors ${
                isMoreOpen ? activeTextClass : 'opacity-70 hover:opacity-100'
              }`}
            >
              <div className={`px-2.5 py-0.5 rounded-full transition-colors ${isMoreOpen ? activePillBg : ''}`}>
                <MoreHorizontal className="w-[18px] h-[18px]" />
              </div>
              <span className="text-[10px] leading-tight mt-0.5 whitespace-nowrap">More</span>
            </button>
          )}
        </div>
      </nav>

      {/* Bottom Sheet Drawer for Overflow Pages, Nested Routes, Search & Quick CTA */}
      <AnimatePresence>
        {isMoreOpen && (
          <div className="fixed inset-0 z-50 flex items-end justify-center" role="dialog" aria-modal="true" aria-label="Navigation Menu">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
              onClick={() => setIsMoreOpen(false)}
              className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
            />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className={`relative w-full max-w-lg max-h-[75vh] overflow-y-auto px-4 pt-3 pb-8 shadow-2xl ${
                isRetro
                  ? 'bg-[#f4f1eb] border-t-4 border-[#1a1a1a] text-[#1a1a1a] rounded-none'
                  : isDark
                    ? 'bg-slate-900 border-t border-slate-800 text-slate-100 rounded-t-3xl'
                    : isSunrise
                      ? 'bg-[#FFF4E0] border-t border-[#F2E4D0] text-[#3A2A1E] rounded-t-3xl'
                      : 'bg-white border-t border-slate-200 text-slate-900 rounded-t-3xl'
              }`}
            >
              {/* Drag Handle */}
              <div className="w-10 h-1.5 rounded-full bg-slate-300 dark:bg-slate-700 mx-auto mb-4" />

              <div className="flex items-center justify-between mb-4 px-1">
                <span className="text-sm font-bold tracking-tight">Navigate</span>
                <button
                  onClick={() => setIsMoreOpen(false)}
                  aria-label="Close menu"
                  className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 min-h-[40px] min-w-[40px] flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Quick Actions Row */}
              <div className="flex items-center gap-2 mb-4">
                {searchEnabled && onOpenSearch && (
                  <button
                    onClick={() => {
                      setIsMoreOpen(false);
                      onOpenSearch();
                    }}
                    className={`flex-1 flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-sm font-medium border min-h-[44px] ${
                      isDark
                        ? 'bg-slate-800/80 border-slate-700 text-slate-200'
                        : 'bg-slate-50 border-slate-200 text-slate-700'
                    }`}
                  >
                    <Search className="w-4 h-4 opacity-70" />
                    <span>Search site...</span>
                  </button>
                )}

                {onOpenAdminConsole && (
                  <button
                    onClick={() => {
                      setIsMoreOpen(false);
                      onOpenAdminConsole();
                    }}
                    className={`flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-sm font-medium border min-h-[44px] ${
                      isDark
                        ? 'bg-slate-800/80 border-slate-700 text-slate-200'
                        : 'bg-slate-50 border-slate-200 text-slate-700'
                    }`}
                  >
                    <Settings className="w-4 h-4 opacity-70" />
                    <span>Admin</span>
                  </button>
                )}
              </div>

              {/* All Pages & Sub-routes */}
              <div className="space-y-1.5">
                {navTree.map((node, idx) => {
                  const Icon = getIconForNode(node.name, settings);
                  const isActive = currentPage === node.fullPath;

                  return (
                    <div key={`sheet-nav-${idx}-${node.name}`} className="space-y-1">
                      <button
                        onClick={() => {
                          handleNavClick(node);
                          setIsMoreOpen(false);
                        }}
                        className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-sm font-semibold min-h-[48px] transition-colors ${
                          isActive
                            ? activePillBg
                            : isDark
                              ? 'hover:bg-slate-800/70'
                              : 'hover:bg-slate-50'
                        }`}
                      >
                        <span className="flex items-center gap-3">
                          <Icon className="w-4 h-4 shrink-0" />
                          <span>{node.name}</span>
                        </span>
                        <ChevronRight className="w-4 h-4 opacity-40" />
                      </button>

                      {node.children.length > 0 && (
                        <div className="pl-10 pr-2 space-y-1">
                          {node.children.map((child, cIdx) => {
                            const isChildActive = currentPage === child.fullPath;
                            return (
                              <button
                                key={`sheet-child-${idx}-${cIdx}-${child.name}`}
                                onClick={() => {
                                  setCurrentPage(child.fullPath);
                                  setIsMoreOpen(false);
                                }}
                                className={`w-full text-left px-3 py-2.5 rounded-lg text-xs font-medium min-h-[40px] flex items-center justify-between ${
                                  isChildActive
                                    ? activePillBg
                                    : 'opacity-75 hover:opacity-100'
                                }`}
                              >
                                <span>{child.name}</span>
                                <ChevronRight className="w-3.5 h-3.5 opacity-40" />
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {ctaLabel && ctaUrl && (
                <div className="mt-5 pt-4 border-t border-slate-200/60 dark:border-slate-800">
                  <a
                    href={ctaUrl}
                    target={ctaUrl.startsWith('http') ? '_blank' : '_self'}
                    rel="noopener noreferrer"
                    onClick={() => {
                      if (!ctaUrl.startsWith('http')) {
                        setIsMoreOpen(false);
                      }
                    }}
                    className={`w-full h-12 rounded-full text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-lg transition-colors ${
                      isSunrise
                        ? 'bg-[#C2560F] hover:bg-[#A94A0C]'
                        : 'bg-indigo-600 hover:bg-indigo-500 rounded-xl'
                    }`}
                  >
                    <span>{ctaLabel}</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </a>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};
