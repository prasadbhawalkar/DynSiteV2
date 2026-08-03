import React, { useEffect, useState } from 'react';
import ReactGA from 'react-ga4';
import { DynsiteData, DynpageData } from './types';
import { dynsiteService } from './services/dynasiteService';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { Footer } from './components/Footer';
import { ContentRenderer } from './components/ContentRenderer';
import { MOCK_DYNSITE_DATA } from './constants/mockData';
import { Loader2, AlertCircle, Info } from 'lucide-react';
import { 
  isValidDate, 
  buildNavTree, 
  validThemes, 
  getThemeClasses, 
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
      <Header
        pageData={pageData}
        siteData={siteData}
        navTree={navTree}
        currentPage={currentPage}
        pageTheme={pageTheme}
        setCurrentPage={setCurrentPage}
        isMenuOpen={isMenuOpen}
        setIsMenuOpen={setIsMenuOpen}
        activeDropdown={activeDropdown}
        setActiveDropdown={setActiveDropdown}
        expandedMobileMenus={expandedMobileMenus}
        setExpandedMobileMenus={setExpandedMobileMenus}
        headerClass={headerClass}
        brandTextClass={brandTextClass}
        brandTaglineClass={brandTaglineClass}
        navActiveBtn={navActiveBtn}
        navInactiveBtn={navInactiveBtn}
        mobileMenuClass={mobileMenuClass}
        mobileBtnActive={mobileBtnActive}
        mobileBtnInactive={mobileBtnInactive}
        headerLogoPlaceholder={headerLogoPlaceholder}
        handleNavClick={handleNavClick}
      />

      {/* Hero Section */}
      <Hero
        currentPage={currentPage}
        pageData={pageData}
        pageTheme={pageTheme}
        titleClass={titleClass}
        descClass={descClass}
      />

      {/* Main Content */}
      <ContentRenderer
        currentPage={currentPage}
        siteData={siteData}
        pageData={pageData}
        pageTheme={pageTheme}
        formGasUrl={formGasUrl}
        formId={formId}
        isDebug={isDebug}
        debugData={debugData}
        cardClass={cardClass}
        setCurrentPage={setCurrentPage}
      />

      {/* Footer */}
      <Footer
        pageData={pageData}
        siteData={siteData}
        navTree={navTree}
        footerClass={footerClass}
        handleNavClick={handleNavClick}
      />
    </div>
  );
}
