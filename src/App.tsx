import React, { useEffect, useState } from 'react';
import ReactGA from 'react-ga4';
import { DynsiteData, DynpageData } from './types';
import { dynsiteService } from './services/dynasiteService';
import { DynpageComponent } from './components/DynpageComponent';
import { DynsiteForm } from './components/DynsiteForm';
import { DynsiteCarousel } from './components/DynsiteCarousel';
import { DynsitePayments } from './components/DynsitePayments';
import { MOCK_DYNSITE_DATA } from './constants/mockData';
import { motion, AnimatePresence } from 'motion/react';
import { Menu, X, Layout, Info, Mail, Home as HomeIcon, Loader2, AlertCircle, ChevronDown } from 'lucide-react';
import { 
  isValidDate, 
  buildNavTree, 
  validThemes, 
  getThemeClasses, 
  getDropdownMenuClass, 
  getChildBtnClass, 
  getMobileMenuBorderClass, 
  getChildMobileClass,
  resolveImageUrl,
  NavigationNode 
} from './utils/themeUtils';
import { 
  resolveConfigValue, 
  getDbProvider, 
  isDbConfigValid, 
  getProviderFriendlyName, 
  getProviderError 
} from './utils/configResolver';

export default function App() {
  const params = new URLSearchParams(window.location.search);
  const urlPageParam = params.get('page');
  const [siteData, setSiteData] = useState<DynsiteData | null>(null);
  const [currentPage, setCurrentPage] = useState<string>(urlPageParam || 'Home');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [debugData, setDebugData] = useState<any>(null);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [expandedMobileMenus, setExpandedMobileMenus] = useState<Record<string, boolean>>({});
  const [dataSource, setDataSource] = useState<string>('Mock');
  const [fetchError, setFetchError] = useState<string | null>(null);

  const isDebug = params.get('debug') === 'true';

  // Get config from URL or Env / Site Config
  const spreadsheetId = params.get('id') || resolveConfigValue('VITE_DYNSITE_SPREADSHEET_ID');
  const gasUrl = params.get('gas_url') || resolveConfigValue('VITE_DYNSITE_GAS_URL');
  const formGasUrl = params.get('form_gas_url') || resolveConfigValue('VITE_DYNSITE_FORM_GAS_URL');
  const formId = params.get('form_id') || resolveConfigValue('VITE_DYNSITE_FORM_SPREADSHEET_ID');
  const useStaticData = resolveConfigValue('VITE_USE_STATIC_DATA') === 'true';
  const forceMockData = resolveConfigValue('VITE_FORCE_MOCK_DATA') === 'true';
  const gaMeasurementId = resolveConfigValue('VITE_GA_MEASUREMENT_ID');

  // Initialize GA4
  useEffect(() => {
    if (gaMeasurementId) {
      ReactGA.initialize(gaMeasurementId);
    }
  }, [gaMeasurementId]);

  // Track page views
  useEffect(() => {
    if (gaMeasurementId) {
      ReactGA.send({ 
        hitType: "pageview", 
        page: currentPage, 
        title: currentPage 
      });
    }
  }, [currentPage, gaMeasurementId]);

  // Scroll to top of the page when currentPage changes
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [currentPage]);

  // Synchronize currentPage state with browser URL search params
  useEffect(() => {
    if (!siteData) return;
    const currentParams = new URLSearchParams(window.location.search);
    const urlPage = currentParams.get('page');
    if (urlPage !== currentPage) {
      if (currentPage === (siteData.homePage || 'Home')) {
        currentParams.delete('page');
      } else {
        currentParams.set('page', currentPage);
      }
      const newSearch = currentParams.toString();
      const newUrl = `${window.location.pathname}${newSearch ? '?' + newSearch : ''}`;
      window.history.pushState({ page: currentPage }, '', newUrl);
    }
  }, [currentPage, siteData]);

  // Listen for browser popstate (back/forward history action)
  useEffect(() => {
    const handlePopState = () => {
      const currentParams = new URLSearchParams(window.location.search);
      const page = currentParams.get('page');
      if (siteData) {
        setCurrentPage(page || siteData.homePage || 'Home');
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [siteData]);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      setError(null);
      setFetchError(null);

      // 0. Force Mock Data if enabled
      if (forceMockData) {
        console.log("Forcing mock data as per VITE_FORCE_MOCK_DATA...");
        const processedMock = dynsiteService.processSiteData(MOCK_DYNSITE_DATA);
        setSiteData(processedMock);
        setDebugData(processedMock);
        setCurrentPage(urlPageParam || processedMock.homePage || 'Home');
        setIsDemoMode(true);
        setDataSource('Mock');
        setLoading(false);
        return;
      }

      try {
        // 1. Try static data first if enabled
        if (useStaticData) {
          console.log("Fetching static data...");
          const response = await fetch('/site-data.json');
          if (response.ok) {
            const data = await response.json();
            if (data && data.pages) {
              const processedData = dynsiteService.processSiteData(data);
              setSiteData(processedData);
              setDebugData(processedData);
              setCurrentPage(urlPageParam || processedData.homePage || 'Home');
              setIsDemoMode(false);
              setDataSource('Static');
              setLoading(false);
              return;
            }
          }
        }

        // 2. Try live fetch
        const dbProvider = getDbProvider();
        const hasRequiredConfig = isDbConfigValid(dbProvider, spreadsheetId, gasUrl);

        if (hasRequiredConfig) {
          console.log(`Fetching live data from ${dbProvider}...`);
          const cacheUrlParam = params.get('cache');
          const data = await dynsiteService.fetchSiteData(spreadsheetId, gasUrl, cacheUrlParam);
          if (data && (data as any).error) throw new Error((data as any).error);
          
           if (data && data.pages) {
            setSiteData(data);
            setDebugData(data);
            setCurrentPage(urlPageParam || data.homePage || 'Home');
            setIsDemoMode(false);
            setDataSource(data._source || getProviderFriendlyName(dbProvider));
            const providerError = getProviderError(data, dbProvider);
            if (providerError) {
              setFetchError(providerError);
            }
            setLoading(false);
            return;
          }
        } else {
          console.warn("Live sync configuration is missing. spreadsheetId:", spreadsheetId, "dbProvider:", dbProvider);
        }
      } catch (err: any) {
        console.warn("Spreadsheet live sync is currently offline or pending configuration. Falling back to local/cached data.", err);
        setFetchError(err?.message || String(err));
      }

      // 3. Fallback to Mock Data
      console.log("Using mock data fallback");
      const processedFallback = dynsiteService.processSiteData(MOCK_DYNSITE_DATA);
      setSiteData(processedFallback);
      setDebugData(processedFallback);
      setCurrentPage(urlPageParam || processedFallback.homePage || 'Home');
      setIsDemoMode(true);
      setDataSource('Mock');
      setLoading(false);
    };

    loadData();
  }, [spreadsheetId, gasUrl, useStaticData, forceMockData]);

  // Inject JSON-LD Schema for SEO/GEO and update browser/document title
  useEffect(() => {
    if (!siteData) return;

    const pageData = siteData.pages[currentPage];
    if (!pageData) return;

    // Dynamically update document & browser tab title
    const siteName = pageData.header.siteName ? pageData.header.siteName.trim() : "";
    const pageTitle = pageData.header.pageTitle ? pageData.header.pageTitle.trim() : "";
    if (siteName && pageTitle && siteName !== pageTitle) {
      document.title = `${siteName} | ${pageTitle}`;
    } else if (siteName) {
      document.title = siteName;
    } else if (pageTitle) {
      document.title = pageTitle;
    }

    // Google Site Verification Dynamic Insertion
    const verificationId = resolveConfigValue('VITE_GOOGLE_SITE_VERIFICATION');
    let verificationMeta: HTMLMetaElement | null = null;
    if (verificationId) {
      verificationMeta = document.createElement('meta');
      verificationMeta.name = 'google-site-verification';
      verificationMeta.content = verificationId;
      document.head.appendChild(verificationMeta);
    }

    // Dynamic Meta Description Action
    let metaDesc: HTMLMetaElement | null = null;
    if (pageData.header.description) {
      metaDesc = document.createElement('meta');
      metaDesc.name = 'description';
      metaDesc.content = pageData.header.description;
      document.head.appendChild(metaDesc);
    }

    // Dynamic Open Graph Optimization
    let ogTitle: HTMLMetaElement | null = null;
    let ogDesc: HTMLMetaElement | null = null;

    ogTitle = document.createElement('meta');
    ogTitle.setAttribute('property', 'og:title');
    ogTitle.content = pageTitle || siteName;
    document.head.appendChild(ogTitle);

    if (pageData.header.description) {
      ogDesc = document.createElement('meta');
      ogDesc.setAttribute('property', 'og:description');
      ogDesc.content = pageData.header.description;
      document.head.appendChild(ogDesc);
    }

    const schemas: any[] = [
      {
        "@context": "https://schema.org",
        "@type": "WebPage",
        "name": pageData.header.pageTitle,
        "description": pageData.header.description,
        "publisher": {
          "@type": "Organization",
          "name": pageData.header.siteName,
          "logo": pageData.header.logoUrl
        }
      }
    ];

    // Add FAQPage schema if there are collapsible items
    const collapsibles = pageData.content.filter(item => item.type === 'Collapsible');
    if (collapsibles.length > 0) {
      schemas.push({
        "@context": "https://schema.org",
        "@type": "FAQPage",
        "mainEntity": collapsibles.map(item => ({
          "@type": "Question",
          "name": item.ctaLabel || "Question",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": item.content
          }
        }))
      });
    }

    const scripts: HTMLScriptElement[] = [];
    schemas.forEach(schema => {
      const script = document.createElement('script');
      script.type = 'application/ld+json';
      script.text = JSON.stringify(schema);
      document.head.appendChild(script);
      scripts.push(script);
    });

    return () => {
      scripts.forEach(script => {
        if (document.head.contains(script)) {
          document.head.removeChild(script);
        }
      });
      if (verificationMeta && document.head.contains(verificationMeta)) {
        document.head.removeChild(verificationMeta);
      }
      if (metaDesc && document.head.contains(metaDesc)) {
        document.head.removeChild(metaDesc);
      }
      if (ogTitle && document.head.contains(ogTitle)) {
        document.head.removeChild(ogTitle);
      }
      if (ogDesc && document.head.contains(ogDesc)) {
        document.head.removeChild(ogDesc);
      }
    };
  }, [siteData, currentPage]);

  // If current page is not valid, fallback to first available valid page
  useEffect(() => {
    if (siteData && siteData.pages) {
      const isPaymentsPage = currentPage.toLowerCase() === '_payments';
      const hasPaymentsPage = Object.keys(siteData.pages).some(k => k.toLowerCase() === '_payments');
      const paymentsEnabled = resolveConfigValue('VITE_ENABLE_PAYMENTS') === 'true' || resolveConfigValue('VITE_ENABLE_PAYMENTS') === true;

      if (isPaymentsPage && hasPaymentsPage && paymentsEnabled) {
        return; // Allow hidden payments page routing without triggering fallback
      }

      // Allow hidden pages (e.g. starting with '_') to be routed if explicitly clicked or deep-linked,
      // provided they are defined in siteData.pages, are not a configuration/settings tab, and are currently valid.
      const isSettingsPage = currentPage.toLowerCase() === 'settings' || currentPage.toLowerCase() === '_settings';
      const isPageMetadataTab = currentPage.toLowerCase().startsWith('formfields') || currentPage.toLowerCase().startsWith('_formfields');
      const isCurrentPageValidHiddenOrPublic = (() => {
        const p = siteData.pages[currentPage];
        if (!p) return false;
        if (isSettingsPage || isPageMetadataTab) return false;
        const now = new Date().getTime();
        if (isValidDate(p.header.validFrom) && new Date(p.header.validFrom!).getTime() > now) return false;
        if (isValidDate(p.header.validTo) && new Date(p.header.validTo!).getTime() < now) return false;
        return true;
      })();

      if (isCurrentPageValidHiddenOrPublic) {
        return; // Retain current page without resetting
      }

      const validNavItems = Object.entries(siteData.pages)
        .filter(([name, page]) => {
          if (name.startsWith('_') || name.split('/').some(part => part.startsWith('_'))) return false;
          const p = page as DynpageData;
          const now = new Date().getTime();
          if (isValidDate(p.header.validFrom) && new Date(p.header.validFrom!).getTime() > now) return false;
          if (isValidDate(p.header.validTo) && new Date(p.header.validTo!).getTime() < now) return false;
          return true;
        })
        .map(([name]) => name);

      if (!validNavItems.includes(currentPage)) {
        if (validNavItems.length > 0) {
          setCurrentPage(validNavItems[0]);
        }
      }
    }
  }, [siteData, currentPage]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50">
        <Loader2 className="animate-spin text-indigo-600 mb-4" size={48} />
        <p className="text-slate-500 font-medium animate-pulse">Initializing...</p>
      </div>
    );
  }

  if (error || !siteData || !siteData.pages) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-slate-50">
        <div className="max-w-md w-full bg-white p-8 rounded-2xl shadow-xl border border-red-100 text-center">
          <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-6">
            <Info size={32} />
          </div>
          <h2 className="text-2xl font-bold text-slate-900 mb-4">Configuration Required</h2>
          <p className="text-slate-600 mb-8 leading-relaxed">
            {error || "Please configure your environment variables to connect to your Google Spreadsheet."}
          </p>
          <div className="p-4 bg-slate-50 rounded-xl text-left text-xs font-mono text-slate-500 overflow-x-auto">
            VITE_DYNSITE_GAS_URL<br/>
            VITE_DYNSITE_SPREADSHEET_ID
          </div>
        </div>
      </div>
    );
  }

  // Prevent entire site rendering if the Home page has valid from/to dates and is currently invalid
  const homeKey = Object.keys(siteData.pages).find(k => k.toLowerCase() === 'home');
  if (homeKey) {
    const homePage = siteData.pages[homeKey] as DynpageData;
    const now = new Date().getTime();
    const isFromInvalid = isValidDate(homePage.header.validFrom) && new Date(homePage.header.validFrom!).getTime() > now;
    const isToInvalid = isValidDate(homePage.header.validTo) && new Date(homePage.header.validTo!).getTime() < now;
    if (isFromInvalid || isToInvalid) {
      return null;
    }
  }

  const navItems = Object.entries(siteData.pages)
    .filter(([name, page]) => {
      if (name.startsWith('_') || name.split('/').some(part => part.startsWith('_'))) return false;
      const p = page as DynpageData;
      const now = new Date().getTime();
      if (isValidDate(p.header.validFrom) && new Date(p.header.validFrom!).getTime() > now) return false;
      if (isValidDate(p.header.validTo) && new Date(p.header.validTo!).getTime() < now) return false;
      return true;
    })
    .map(([name]) => name);

  const navTree = buildNavTree(navItems);

  const handleNavClick = (node: NavigationNode) => {
    if (node.fullPath) {
      setCurrentPage(node.fullPath);
    } else if (node.children.length > 0) {
      setCurrentPage(node.children[0].fullPath);
    }
  };

  const pageData: DynpageData | undefined = siteData.pages[currentPage] || siteData.pages['Home'] || Object.values(siteData.pages)[0];
  
  if (!pageData) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-slate-50">
        <div className="text-center">
          <AlertCircle className="mx-auto text-red-500 mb-4" size={48} />
          <h2 className="text-xl font-bold">Page Not Found</h2>
          <p className="text-slate-600">The requested page could not be found.</p>
          <button onClick={() => setCurrentPage('Home')} className="mt-4 text-indigo-600 font-medium">Return Home</button>
        </div>
      </div>
    );
  }

  const pageTheme = pageData.header.theme?.toString().toLowerCase().trim() || "light";

  // Validate the theme and prepare error warning flags
  const isThemeValid = validThemes.includes(pageTheme);

  // Dynamic Tailwind Theme Class Mappings from centralized theme utility
  const {
    appBgClass,
    headerClass,
    brandTextClass,
    brandTaglineClass,
    titleClass,
    descClass,
    cardClass,
    navActiveBtn,
    navInactiveBtn,
    mobileMenuClass,
    mobileBtnActive,
    mobileBtnInactive,
    footerClass,
    headerLogoPlaceholder,
  } = getThemeClasses(pageTheme);

  return (
    <div className={appBgClass}>
      {/* Demo Mode Banner */}
      {isDemoMode && (
        <div className="bg-amber-500 text-white py-2 px-4 text-center text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-2">
          <AlertCircle size={14} />
          Demo Mode: Showing sample data. Connect your Google Spreadsheet to go live.
        </div>
      )}

      {/* Invalid Theme Warning Banner */}
      {!isThemeValid && pageTheme !== "" && (
        <div className="bg-red-600 text-white py-2.5 px-4 text-center text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg relative z-50 animate-pulse">
          <AlertCircle size={15} />
          Style Error: Theme &quot;{pageTheme}&quot; is not recognized. Expected: light, dark, slate, retro, warm, cream. Fallback: light.
        </div>
      )}

      {/* Header */}
      <header className={headerClass}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <div className="flex items-center gap-3">
              {pageData.header.logoUrl ? (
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
            <nav className="hidden md:flex items-center gap-1">
              {navTree.map(node => {
                const hasChildren = node.children.length > 0;
                const isParentActive = currentPage === node.fullPath || node.children.some(c => c.fullPath === currentPage);
                
                return (
                  <div 
                    key={node.name}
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
                          initial={{ opacity: 0, y: 8, scale: 0.95 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 8, scale: 0.95 }}
                          transition={{ duration: 0.15, ease: "easeOut" }}
                          className={getDropdownMenuClass(pageTheme)}
                        >
                          {node.children.map(child => {
                            const isChildActive = currentPage === child.fullPath;
                            
                            const childBtnClass = getChildBtnClass(pageTheme, isChildActive);

                            return (
                              <button
                                key={child.fullPath}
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
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className={mobileMenuClass}
          >
            <div className="px-4 pt-2 pb-6 space-y-1">
              {navTree.map(node => {
                const hasChildren = node.children.length > 0;
                const isParentActive = currentPage === node.fullPath || node.children.some(c => c.fullPath === currentPage);
                const isExpanded = expandedMobileMenus[node.name] ?? isParentActive;
                
                return (
                  <div key={node.name} className="space-y-1">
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
                        {node.children.map(child => {
                          const isChildActive = currentPage === child.fullPath;
                          
                          const childMobileClass = getChildMobileClass(pageTheme, isChildActive);

                          return (
                            <button
                              key={child.fullPath}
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

      {/* Hero Section */}
      {currentPage.toLowerCase() !== '_payments' && (
        <section className="relative py-20 overflow-hidden">
          {pageTheme !== "retro" && (
            <div className="absolute inset-0 -z-10">
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[600px] bg-indigo-100/50 blur-3xl rounded-full opacity-40 mix-blend-multiply dark:opacity-10 dark:bg-indigo-950/20" />
            </div>
          )}
          
          <div className="max-w-4xl mx-auto px-4 text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <h2 className={titleClass}>
                {pageData.header.pageTitle}
              </h2>
              <p className={descClass}>
                {pageData.header.description}
              </p>
            </motion.div>
          </div>
        </section>
      )}

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 pb-32">
        <div className="space-y-4">
          {currentPage.toLowerCase() === '_payments' ? (
            <DynsitePayments
              siteData={siteData}
              pageData={pageData}
              theme={pageTheme}
              onNavigate={setCurrentPage}
            />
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

              const renderInlineGroup = (groupItems: any[], groupIdx: number) => {
                return (
                  <div 
                    key={`inline-group-${groupIdx}`} 
                    className="flex flex-wrap w-full items-stretch justify-between gap-y-6 gap-x-4 py-4"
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
                        <div key={item.id || itemIdx} className={colClass}>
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

              pageData.content.forEach((item, idx) => {
                // Inline date validations inside elements mapper
                const isFromValid = !isValidDate(item.validFrom) || new Date(item.validFrom!).getTime() <= now;
                const isToValid = !isValidDate(item.validTo) || new Date(item.validTo!).getTime() >= now;
                if (!isFromValid || !isToValid) {
                  return;
                }

                if (item.type === 'Carousel') {
                  if (currentInlineGroup.length > 0) {
                    elements.push(renderInlineGroup(currentInlineGroup, elements.length));
                    currentInlineGroup = [];
                  }
                  currentCarousel.push(item);
                } else if (isInlineItem(item)) {
                  if (currentCarousel.length > 0) {
                    elements.push(<DynsiteCarousel key={`carousel-${idx}`} items={currentCarousel} onNavigate={setCurrentPage} theme={pageTheme} />);
                    currentCarousel = [];
                  }
                  currentInlineGroup.push(item);
                } else {
                  if (currentCarousel.length > 0) {
                    elements.push(<DynsiteCarousel key={`carousel-${idx}`} items={currentCarousel} onNavigate={setCurrentPage} theme={pageTheme} />);
                    currentCarousel = [];
                  }
                  if (currentInlineGroup.length > 0) {
                    elements.push(renderInlineGroup(currentInlineGroup, elements.length));
                    currentInlineGroup = [];
                  }

                  // Row Style Override handling
                  let rawStyle = (item.styleOverride || '').trim();
                  if ((rawStyle.startsWith('"') && rawStyle.endsWith('"')) || (rawStyle.startsWith("'") && rawStyle.endsWith("'"))) {
                    rawStyle = rawStyle.slice(1, -1).trim();
                  }
                  const hasStyleOverride = rawStyle !== "";
                  const rowStyleClass = hasStyleOverride ? rawStyle : "";

                  elements.push(
                    <div key={item.id || idx} className={rowStyleClass}>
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
                elements.push(<DynsiteCarousel key="carousel-final" items={currentCarousel} onNavigate={setCurrentPage} theme={pageTheme} />);
              }
              if (currentInlineGroup.length > 0) {
                elements.push(renderInlineGroup(currentInlineGroup, elements.length));
              }

              return elements;
            })()
          )}

          {/* Contact Info from Settings (Only on Contact page) */}
          {currentPage.toLowerCase().includes('contact') && Object.keys(siteData.settings).length > 0 && (
            <div className="mt-16 grid grid-cols-1 md:grid-cols-2 gap-8">
              {Object.entries(siteData.settings)
                .filter(([key, value]) => value && value.toString().trim() !== "" && !['site_name', 'tagline', 'description', 'logo_url', 'valid_from', 'valid_to', 'footer_text', 'footer_description', 'form_button_text'].includes(key))
                .map(([key, value]) => (
                <div key={key} className={cardClass}>
                  <h4 className="text-xs font-bold text-indigo-505 uppercase tracking-widest mb-1">{key.replace('_', ' ')}</h4>
                  <p className="font-medium">{value}</p>
                </div>
              ))}
            </div>
          )}

          {/* Debug View */}
          {isDebug && (
            <div className="mt-20 p-6 bg-slate-900 rounded-2xl overflow-hidden border border-slate-800">
              <h3 className="text-white font-bold mb-4 flex items-center gap-2 font-mono">
                <AlertCircle size={18} className="text-amber-400" />
                Dynasite Debug Inspector
              </h3>
              <pre className="text-[10px] text-emerald-400 font-mono overflow-auto max-h-[500px]">
                {JSON.stringify(debugData, null, 2)}
              </pre>
            </div>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className={footerClass}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 items-center font-sans">
            <div>
              <div className="flex items-center gap-3 mb-4">
                {pageData.header.logoUrl ? (
                  <img src={pageData.header.logoUrl} alt="Logo" className="h-8 w-auto" referrerPolicy="no-referrer" />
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
              {navTree.slice(0, 3).map(node => (
                <button 
                  key={node.name} 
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

    </div>
  );
}
