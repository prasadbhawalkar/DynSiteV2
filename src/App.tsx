import React, { useEffect, useState, useCallback } from 'react';
import ReactGA from 'react-ga4';
import { DynsiteData, DynpageData } from './types';
import { dynsiteService } from './services/dynasiteService';
import { firebaseService } from './services/firebaseService';
import { tenantService } from './services/tenantService';
import { TenantRecord } from './types/tenant';
import { AdminConsoleModal } from './components/admin/AdminConsoleModal';
import { AdminAuthGuard } from './components/admin/AdminAuthGuard';
import { TenantStatusBanner } from './components/status/TenantStatusBanner';
import { TenantInvalidView } from './components/status/TenantInvalidView';
import { ConfigErrorView } from './components/status/ConfigErrorView';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { Footer } from './components/Footer';
import { LegalModal, LegalModalData } from './components/LegalModal';
import { ContentRenderer } from './components/ContentRenderer';
import { BottomNavBar } from './components/BottomNavBar';
import { SearchPalette } from './components/SearchPalette';
import { WhatsAppFab } from './components/WhatsAppFab';
import { MOCK_DYNSITE_DATA } from './constants/mockData';
import { useSeoMetaData } from './hooks/useSeoMetaData';
import { Loader2, AlertCircle } from 'lucide-react';
import { 
  isValidDate, 
  buildNavTree, 
  validThemes, 
  getThemeClasses, 
  NavigationNode,
  parseAndNavigate,
  scrollToSection
} from './utils/themeUtils';
import { resolveThemeStyle } from './utils/themeResolver';
import { getComponentStyle } from './utils/componentThemeResolver';
import { resolveUiStyle } from './utils/uiStyle';
import { 
  resolveConfigValue, 
  getDbProvider, 
  isDbConfigValid, 
  getProviderFriendlyName, 
  getProviderError,
  maskSpreadsheetId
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

  // Multi-Tenant Admin & Resolution State
  const [isAdminConsoleOpen, setIsAdminConsoleOpen] = useState(false);
  const [activeTenant, setActiveTenant] = useState<TenantRecord | null>(null);
  const [tenantWarning, setTenantWarning] = useState<string | null>(null);

  // Legal Modal State
  const [legalModalData, setLegalModalData] = useState<LegalModalData | null>(null);
  const [isLegalModalOpen, setIsLegalModalOpen] = useState(false);

  // Modern UI States: Search Palette + Scroll Reactive Header & Progress
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  const handleOpenLegalModal = (title: string, content?: string, url?: string) => {
    setLegalModalData({ title, content, url });
    setIsLegalModalOpen(true);
  };

  const isDebug = params.get('debug') === 'true';

  // Get config from URL or Active Tenant / Env / Site Config
  const spreadsheetId = params.get('id') || activeTenant?.spreadsheetId || activeTenant?.site_spreadsheetId || resolveConfigValue('VITE_DYNSITE_SPREADSHEET_ID');
  const gasUrl = params.get('gas_url') || activeTenant?.site_gasScriptExecURL || activeTenant?.gasScriptExecURL || siteData?.settings?.gas_script_exec_url || siteData?.settings?.site_gasScriptExecURL || resolveConfigValue('VITE_DYNSITE_GAS_URL');
  const formGasUrl = params.get('form_gas_url') || activeTenant?.formGasUrl || activeTenant?.site_formGasUrl || activeTenant?.site_VITE_DYNSITE_FORM_GAS_URL || siteData?.settings?.form_gas_url || siteData?.settings?.VITE_DYNSITE_FORM_GAS_URL || resolveConfigValue('VITE_DYNSITE_FORM_GAS_URL');
  const formId = params.get('form_id') || activeTenant?.formSpreadsheetId || activeTenant?.site_formSpreadsheetId || activeTenant?.site_VITE_DYNSITE_FORM_SPREADSHEET_ID || siteData?.settings?.form_spreadsheet_id || siteData?.settings?.VITE_DYNSITE_FORM_SPREADSHEET_ID || resolveConfigValue('VITE_DYNSITE_FORM_SPREADSHEET_ID');
  const useStaticData = resolveConfigValue('VITE_USE_STATIC_DATA') === 'true';
  const forceMockData = resolveConfigValue('VITE_FORCE_MOCK_DATA') === 'true';
  const gaMeasurementId = params.get('ga_id') || activeTenant?.gaMeasurementId || activeTenant?.site_VITE_GA_MEASUREMENT_ID || siteData?.settings?.ga_measurement_id || siteData?.settings?.VITE_GA_MEASUREMENT_ID || resolveConfigValue('VITE_GA_MEASUREMENT_ID');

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

  // Track scroll depth & sticky header threshold
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY || 0;
      setIsScrolled(y > 36);
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(docHeight > 0 ? Math.min(100, (y / docHeight) * 100) : 0);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [currentPage]);

  // Global Cmd+K / Ctrl+K Search Palette shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchOpen(prev => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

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

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    setFetchError(null);

    const currentSearchParams = new URLSearchParams(window.location.search);
    const paramId = currentSearchParams.get('id');
    const paramGasUrl = currentSearchParams.get('gas_url');
    const paramUrlPage = currentSearchParams.get('page');
    const paramCache = currentSearchParams.get('cache');

    // 0. Force Mock Data if enabled
    if (forceMockData) {
      console.log("Forcing mock data as per VITE_FORCE_MOCK_DATA...");
      const processedMock = dynsiteService.processSiteData(MOCK_DYNSITE_DATA);
      setSiteData(processedMock);
      setDebugData(processedMock);
      setCurrentPage(paramUrlPage || processedMock.homePage || 'Home');
      setIsDemoMode(true);
      setDataSource('Mock');
      setLoading(false);
      return;
    }

    // 1. Resolve Multi-Tenant Registry & Route Active Tenant
    try {
      const allTenants = await tenantService.getAllTenants();
      const { tenant: resolvedTenant, isValid: isTenantValid, statusReason } = tenantService.resolveActiveTenant(window.location.href, allTenants);

      if (resolvedTenant) {
        setActiveTenant(prev => (prev?.id === resolvedTenant.id ? prev : resolvedTenant));
        if (!isTenantValid) {
          setTenantWarning(statusReason);
          setLoading(false);
          return;
        } else {
          setTenantWarning(null);
        }

        // Route active tenant from registry using site_DataSource (GAS vs Firestore)
        if (resolvedTenant.spreadsheetId) {
          const dsUpper = (resolvedTenant.site_DataSource || resolvedTenant.dataSource || '').trim().toUpperCase();
          const isGasPrimary = dsUpper === 'GAS' || dsUpper === 'SPREADSHEET' || dsUpper === 'GOOGLE SPREADSHEET' || dsUpper === 'SHEET' || resolvedTenant.dataSource === 'SPREADSHEET';

          const tenantGasUrl = paramGasUrl || resolvedTenant.site_gasScriptExecURL || resolvedTenant.gasScriptExecURL || resolveConfigValue('VITE_DYNSITE_GAS_URL');

          const tryLoadFromGas = async (): Promise<boolean> => {
            try {
              console.log(`[Multi-Tenant] Loading tenant '${resolvedTenant.tenantName}' from Spreadsheet/GAS ID '${maskSpreadsheetId(resolvedTenant.spreadsheetId)}' (site_DataSource: ${resolvedTenant.site_DataSource || 'GAS'})...`);
              const sheetData = await dynsiteService.fetchSiteData(resolvedTenant.spreadsheetId, tenantGasUrl, paramCache);
              if (sheetData && sheetData.pages) {
                const processedData = dynsiteService.processSiteData(sheetData);
                setSiteData(processedData);
                setDebugData(processedData);
                setCurrentPage(paramUrlPage || processedData.homePage || 'Home');
                setIsDemoMode(false);
                setDataSource(`GAS / Google Spreadsheet (${resolvedTenant.tenantName})`);
                setLoading(false);
                return true;
              }
            } catch (sheetErr: any) {
              console.warn(`[Multi-Tenant] GAS fetch failed for tenant '${resolvedTenant.tenantName}':`, sheetErr);
            }
            return false;
          };

          const tryLoadFromFirestore = async (): Promise<boolean> => {
            try {
              console.log(`[Multi-Tenant] Loading tenant '${resolvedTenant.tenantName}' from Firestore collection 'site_configs', doc '${maskSpreadsheetId(resolvedTenant.spreadsheetId)}' (site_DataSource: ${resolvedTenant.site_DataSource || 'FIRESTORE'})...`);
              const fbData = await firebaseService.fetchSiteDataFromFirestore(resolvedTenant.spreadsheetId);
              if (fbData && fbData.pages) {
                const processedData = dynsiteService.processSiteData(fbData);
                setSiteData(processedData);
                setDebugData(processedData);
                setCurrentPage(paramUrlPage || processedData.homePage || 'Home');
                setIsDemoMode(false);
                setDataSource(`Firestore site_configs (${resolvedTenant.spreadsheetId})`);
                setLoading(false);
                return true;
              }
            } catch (fbErr: any) {
              console.warn(`[Multi-Tenant] Firestore fetch from site_configs failed for tenant '${resolvedTenant.tenantName}':`, fbErr);
            }
            return false;
          };

          if (isGasPrimary) {
            // Primary: GAS -> Fallback: Firestore
            const loadedFromGas = await tryLoadFromGas();
            if (loadedFromGas) return;
            const loadedFromFb = await tryLoadFromFirestore();
            if (loadedFromFb) return;
          } else {
            // Primary: Firestore -> Fallback: GAS
            const loadedFromFb = await tryLoadFromFirestore();
            if (loadedFromFb) return;
            const loadedFromGas = await tryLoadFromGas();
            if (loadedFromGas) return;
          }

          // Do NOT render from default VITE_DYNSITE_SPREADSHEET_ID data source for registry tenants
          setError(`Could not load configuration for tenant "${resolvedTenant.tenantName}" (ID: ${resolvedTenant.spreadsheetId}) from specified data source site_DataSource (${resolvedTenant.site_DataSource || resolvedTenant.dataSource}).`);
          setLoading(false);
          return;
        }
      }
    } catch (tenantErr) {
      console.warn("Multi-Tenant resolution encountered error, continuing to standard config:", tenantErr);
    }

    try {
      // 2. Try static data first if enabled
      if (useStaticData) {
        console.log("Fetching static data...");
        const response = await fetch('/site-data.json');
        if (response.ok) {
          const data = await response.json();
          if (data && data.pages) {
            const processedData = dynsiteService.processSiteData(data);
            setSiteData(processedData);
            setDebugData(processedData);
            setCurrentPage(paramUrlPage || processedData.homePage || 'Home');
            setIsDemoMode(false);
            setDataSource('Static');
            setLoading(false);
            return;
          }
        }
      }

      // 3. Try standard live fetch
      const defaultSpreadsheetId = paramId || resolveConfigValue('VITE_DYNSITE_SPREADSHEET_ID');
      const defaultGasUrl = paramGasUrl || resolveConfigValue('VITE_DYNSITE_GAS_URL');
      const dbProvider = getDbProvider();
      const hasRequiredConfig = isDbConfigValid(dbProvider, defaultSpreadsheetId, defaultGasUrl);

      if (hasRequiredConfig) {
        console.log(`Fetching live data from ${dbProvider}...`);
        const data = await dynsiteService.fetchSiteData(defaultSpreadsheetId, defaultGasUrl, paramCache);
        if (data && (data as any).error) throw new Error((data as any).error);
        
        if (data && data.pages) {
          setSiteData(data);
          setDebugData(data);
          setCurrentPage(paramUrlPage || data.homePage || 'Home');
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
        console.warn("Live sync configuration is missing. spreadsheetId:", defaultSpreadsheetId, "dbProvider:", dbProvider);
      }
    } catch (err: any) {
      console.warn("Spreadsheet live sync is currently offline or pending configuration. Falling back to local/cached data.", err);
      setFetchError(err?.message || String(err));
    }

    // 4. Fallback to Mock Data
    console.log("Using mock data fallback");
    const processedFallback = dynsiteService.processSiteData(MOCK_DYNSITE_DATA);
    setSiteData(processedFallback);
    setDebugData(processedFallback);
    setCurrentPage(paramUrlPage || processedFallback.homePage || 'Home');
    setIsDemoMode(true);
    setDataSource('Mock');
    setLoading(false);
  }, [useStaticData, forceMockData]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Inject JSON-LD Schema for SEO/GEO and update browser/document title
  useSeoMetaData(siteData, currentPage);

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

  // Calculate available pages hook unconditionally before early returns
  const availablePages = React.useMemo(() => Object.keys(siteData?.pages || {}), [siteData]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50">
        <Loader2 className="animate-spin text-indigo-600 mb-4" size={48} />
        <p className="text-slate-500 font-medium animate-pulse">Initializing...</p>
      </div>
    );
  }

  // If active tenant is invalid (inactive or subscription dates outside valid window), DO NOT render site content
  if (activeTenant && tenantWarning) {
    return (
      <TenantInvalidView
        tenant={activeTenant}
        statusReason={tenantWarning}
      />
    );
  }

  if (error || !siteData || !siteData.pages) {
    return <ConfigErrorView error={error} />;
  }

  // Prevent entire site rendering if the Home page has valid from/to dates and is currently invalid
  const homeKey = Object.keys(siteData.pages).find(k => k.toLowerCase() === 'home');
  if (homeKey) {
    const homePage = siteData.pages[homeKey] as DynpageData;
    const now = new Date().getTime();
    const isFromInvalid = isValidDate(homePage.header.validFrom) && new Date(homePage.header.validFrom!).getTime() > now;
    const isToInvalid = isValidDate(homePage.header.validTo) && new Date(homePage.header.validTo!).getTime() < now;
    if (isFromInvalid || isToInvalid) {
      const dateReason = isFromInvalid
        ? `Site content is scheduled to go live on ${new Date(homePage.header.validFrom!).toLocaleDateString()}`
        : `Site content expired on ${new Date(homePage.header.validTo!).toLocaleDateString()}`;
      return (
        <TenantInvalidView
          tenant={activeTenant}
          statusReason={dateReason}
        />
      );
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

  const handleNavigate = (targetUrl: string) => {
    parseAndNavigate(targetUrl, currentPage, setCurrentPage, availablePages);
  };

  const handleNavClick = (node: NavigationNode) => {
    const path = node.fullPath || (node.children.length > 0 ? node.children[0].fullPath : '');
    if (path) {
      handleNavigate(path);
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

  const rawPageTheme = pageData.header.theme?.toString().toLowerCase().trim() || "light";
  const uiStyle = resolveUiStyle(siteData.settings);
  const pageTheme = uiStyle === 'sunrise' && (!pageData.header.theme || rawPageTheme === 'light')
    ? 'sunrise'
    : rawPageTheme;

  // Validate the theme and prepare error warning flags
  const isThemeValid = validThemes.includes(pageTheme);

  // Dynamic Tailwind Theme Class Mappings from centralized theme utility
  const baseTheme = getThemeClasses(pageTheme);

  // Resolve potential overrides from _Theme or Settings tabs using Unified Component Theme Engine
  const themeMap = siteData.settings || {};
  const headerClass = getComponentStyle('Header', undefined, themeMap, resolveThemeStyle(themeMap.headerClass || themeMap.header_style || themeMap.header, themeMap, baseTheme.headerClass));
  const stickyHeaderClass = getComponentStyle('Header', 'Sticky', themeMap, '');
  const footerClass = getComponentStyle('Footer', undefined, themeMap, resolveThemeStyle(themeMap.footerClass || themeMap.footer_style || themeMap.footer, themeMap, baseTheme.footerClass));
  const brandTextClass = getComponentStyle('BrandText', undefined, themeMap, resolveThemeStyle(themeMap.brandTextClass || themeMap.brand_text, themeMap, baseTheme.brandTextClass));
  const brandTaglineClass = getComponentStyle('BrandTagline', undefined, themeMap, resolveThemeStyle(themeMap.brandTaglineClass || themeMap.brand_tagline, themeMap, baseTheme.brandTaglineClass));
  const navActiveBtn = getComponentStyle('NavActiveBtn', undefined, themeMap, resolveThemeStyle(themeMap.navActiveBtn || themeMap.nav_active_btn, themeMap, baseTheme.navActiveBtn));
  const navInactiveBtn = getComponentStyle('NavInactiveBtn', undefined, themeMap, resolveThemeStyle(themeMap.navInactiveBtn || themeMap.nav_inactive_btn, themeMap, baseTheme.navInactiveBtn));
  const mobileMenuClass = getComponentStyle('MobileMenu', undefined, themeMap, resolveThemeStyle(themeMap.mobileMenuClass || themeMap.mobile_menu_class, themeMap, baseTheme.mobileMenuClass));
  const mobileBtnActive = getComponentStyle('MobileBtnActive', undefined, themeMap, resolveThemeStyle(themeMap.mobileBtnActive || themeMap.mobile_btn_active, themeMap, baseTheme.mobileBtnActive));
  const mobileBtnInactive = getComponentStyle('MobileBtnInactive', undefined, themeMap, resolveThemeStyle(themeMap.mobileBtnInactive || themeMap.mobile_btn_inactive, themeMap, baseTheme.mobileBtnInactive));
  const titleClass = getComponentStyle('Title', undefined, themeMap, resolveThemeStyle(themeMap.titleClass || themeMap.title_class, themeMap, baseTheme.titleClass));
  const descClass = getComponentStyle('Desc', undefined, themeMap, resolveThemeStyle(themeMap.descClass || themeMap.desc_class, themeMap, baseTheme.descClass));
  const cardClass = getComponentStyle('Card', undefined, themeMap, resolveThemeStyle(themeMap.cardClass || themeMap.card_class, themeMap, baseTheme.cardClass));
  const headerLogoPlaceholder = baseTheme.headerLogoPlaceholder;
  const appBgClass = baseTheme.appBgClass;

  return (
    <AdminAuthGuard>
      <div className={appBgClass} data-ui={uiStyle === 'sunrise' || pageTheme === 'sunrise' ? 'sunrise' : 'default'}>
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
            Style Error: Theme &quot;{pageTheme}&quot; is not recognized. Expected: light, dark, slate, retro, warm, cream, sunrise. Fallback: light.
          </div>
        )}

        {/* Header */}
        <Header
          pageData={pageData}
          siteData={siteData}
          navTree={navTree}
          currentPage={currentPage}
          pageTheme={pageTheme}
          setCurrentPage={handleNavigate}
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
          onOpenAdminConsole={() => setIsAdminConsoleOpen(true)}
          activeTenantName={activeTenant?.tenantName}
          isScrolled={isScrolled}
          scrollProgress={scrollProgress}
          stickyHeaderClass={stickyHeaderClass !== headerClass ? stickyHeaderClass : ''}
          onOpenSearch={() => setIsSearchOpen(true)}
          uiStyle={uiStyle}
        />

        {/* Tenant Validity Status Banner */}
        <TenantStatusBanner warningMessage={tenantWarning} />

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
          setCurrentPage={handleNavigate}
        />

        {/* Footer */}
        <Footer
          pageData={pageData}
          siteData={siteData}
          navTree={navTree}
          footerClass={footerClass}
          handleNavClick={handleNavClick}
          onOpenLegalModal={handleOpenLegalModal}
          uiStyle={uiStyle}
        />

        {/* Legal Disclaimer / Terms Modal */}
        <LegalModal
          isOpen={isLegalModalOpen}
          onClose={() => setIsLegalModalOpen(false)}
          data={legalModalData}
        />

        {/* Mobile Floating Bottom Menu Bar */}
        <BottomNavBar
          navTree={navTree}
          currentPage={currentPage}
          pageTheme={pageTheme}
          settings={themeMap}
          handleNavClick={handleNavClick}
          setCurrentPage={handleNavigate}
          onOpenSearch={() => setIsSearchOpen(true)}
          onOpenAdminConsole={() => setIsAdminConsoleOpen(true)}
        />

        {/* Optional Floating WhatsApp Quick Chat (Sunrise UI + WhatsApp_Number in _Settings) */}
        <WhatsAppFab
          settings={themeMap}
          uiStyle={uiStyle}
          siteName={pageData.header?.siteName}
        />

        {/* Instant Site-Wide Search Palette (Cmd+K) */}
        <SearchPalette
          isOpen={isSearchOpen}
          onClose={() => setIsSearchOpen(false)}
          siteData={siteData}
          currentPage={currentPage}
          pageTheme={pageTheme}
          setCurrentPage={handleNavigate}
        />

        {/* Admin Console Modal */}
        <AdminConsoleModal
          isOpen={isAdminConsoleOpen}
          onClose={() => setIsAdminConsoleOpen(false)}
          activeTenantId={activeTenant?.id}
          onSelectTenant={(selected) => {
            const tenantCode = String(selected.id || selected.site_Number || selected.tenantUrl || 'default');
            const newParams = new URLSearchParams(window.location.search);
            newParams.set('tenant', tenantCode);
            const targetUrl = `${window.location.origin}${window.location.pathname}?${newParams.toString()}`;
            window.location.href = targetUrl;
          }}
          onRefreshSiteData={loadData}
        />
      </div>
    </AdminAuthGuard>
  );
}
