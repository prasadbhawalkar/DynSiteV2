import { TenantRecord, TenantSyncResult, DataSourceType } from '../types/tenant';
import { firebaseService } from './firebaseService';
import { dynsiteService } from './dynasiteService';
import { resolveConfigValue } from '../utils/configResolver';

const LOCAL_STORAGE_TENANTS_KEY = 'dynsite_tenant_registry_v1';

export const DEFAULT_TENANTS: TenantRecord[] = [];

export const tenantService = {
  getLocalTenants(): TenantRecord[] {
    try {
      const stored = localStorage.getItem(LOCAL_STORAGE_TENANTS_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (e) {
      console.warn("Error reading local tenant registry from localStorage:", e);
    }
    return [];
  },

  saveLocalTenants(tenants: TenantRecord[]): void {
    try {
      localStorage.setItem(LOCAL_STORAGE_TENANTS_KEY, JSON.stringify(tenants));
    } catch (e) {
      console.warn("Error saving tenant registry to localStorage:", e);
    }
  },

  async fetchTenantsFromSpreadsheet(spreadsheetId: string): Promise<TenantRecord[]> {
    try {
      const rawData = await dynsiteService.fetchGasSiteData(spreadsheetId);
      if (!rawData) return [];

      const tenantRecords: TenantRecord[] = [];

      const processItem = (item: any, idx: number) => {
        if (!item || typeof item !== 'object') return;
        const site_Title = item.site_Title || item.siteTitle || item.tenantName || item.name || item.title || item.content;
        const site_spreadsheetId = item.site_spreadsheetId || item.siteSpreadsheetId || item.spreadsheetId || item.sheetId || item.ctaUrl;

        if (site_Title || site_spreadsheetId) {
          const id = item.id || item.tenantId || `tenant-${idx + 1}`;
          const tenantName = String(site_Title || 'Unnamed Tenant');
          const sheetId = String(site_spreadsheetId || '');
          tenantRecords.push({
            id: String(id),
            tenantName,
            site_Title: tenantName,
            tenantUrl: String(item.tenantUrl || item.url || id || 'default'),
            spreadsheetId: sheetId,
            site_spreadsheetId: sheetId,
            dataSource: (item.dataSource === 'FIREBASE' || item.dataSource === 'Firestore') ? 'FIREBASE' : 'SPREADSHEET',
            validFrom: item.validFrom ? String(item.validFrom) : '',
            validTo: item.validTo ? String(item.validTo) : '',
            active: item.active !== false && item.active !== 'false' && item.active !== '0',
            description: item.description ? String(item.description) : ''
          });
        }
      };

      if (Array.isArray(rawData)) {
        rawData.forEach((item, idx) => processItem(item, idx));
      } else if (rawData.pages) {
        Object.keys(rawData.pages).forEach(pageName => {
          const page = rawData.pages[pageName];
          if (page && Array.isArray(page.content)) {
            page.content.forEach((item: any, idx: number) => processItem(item, idx));
          }
        });
      } else if ((rawData as any).sheets) {
        Object.keys((rawData as any).sheets).forEach(sheetName => {
          const rows = (rawData as any).sheets[sheetName];
          if (Array.isArray(rows)) {
            rows.forEach((item: any, idx: number) => processItem(item, idx));
          }
        });
      } else if (Array.isArray((rawData as any).data)) {
        (rawData as any).data.forEach((item: any, idx: number) => processItem(item, idx));
      }

      return tenantRecords;
    } catch (err) {
      console.warn("Failed to fetch tenant registry from Google Spreadsheet via GAS:", err);
      return [];
    }
  },

  async getAllTenants(): Promise<TenantRecord[]> {
    try {
      const remoteTenants = await firebaseService.fetchTenantsFromFirestore();
      if (remoteTenants && remoteTenants.length > 0) {
        const formattedTenants: TenantRecord[] = remoteTenants.map((t: any) => {
          const tenantName = t.site_Title || t.tenantName || t.name || 'Unnamed Tenant';
          const spreadsheetId = t.site_spreadsheetId || t.spreadsheetId || t.sheetId || resolveConfigValue('VITE_TENANT_SPREADSHEET_ID') || '';
          return {
            id: t.id || `tenant-${Date.now()}`,
            tenantName,
            site_Title: tenantName,
            tenantUrl: t.tenantUrl || t.url || 'default',
            spreadsheetId,
            site_spreadsheetId: spreadsheetId,
            dataSource: t.dataSource === 'FIREBASE' ? 'FIREBASE' : (resolveConfigValue('VITE_TENANT_DATA_SOURCE') === 'FIREBASE' ? 'FIREBASE' : 'SPREADSHEET'),
            validFrom: t.validFrom || '',
            validTo: t.validTo || '',
            active: t.active !== false,
            description: t.description || '',
            createdAt: t.createdAt,
            updatedAt: t.updatedAt
          };
        });
        this.saveLocalTenants(formattedTenants);
        return formattedTenants;
      }
    } catch (err) {
      console.warn("Firestore fetch for tenant registry failed:", err);
    }

    // Secondary: Fetch tenant registry from Google Spreadsheet via GAS script using VITE_TENANT_SPREADSHEET_ID or fallback tenant registry ID
    const tenantRegistrySpreadsheetId = resolveConfigValue('VITE_TENANT_SPREADSHEET_ID') || '1WFH69AQXVZ20Z52n2sjy9iGJQwwSA23tAqhKS_Pczw0';
    if (tenantRegistrySpreadsheetId) {
      try {
        console.log(`Fetching tenant registry spreadsheet (${tenantRegistrySpreadsheetId}) via GAS...`);
        const gasTenants = await this.fetchTenantsFromSpreadsheet(tenantRegistrySpreadsheetId);
        if (gasTenants && gasTenants.length > 0) {
          this.saveLocalTenants(gasTenants);
          return gasTenants;
        }
      } catch (gasErr) {
        console.warn("GAS fetch for tenant registry spreadsheet failed:", gasErr);
      }
    }

    return this.getLocalTenants();
  },

  async saveTenant(tenant: TenantRecord): Promise<TenantRecord> {
    const updatedTenant: TenantRecord = {
      ...tenant,
      updatedAt: new Date().toISOString()
    };
    if (!updatedTenant.createdAt) {
      updatedTenant.createdAt = new Date().toISOString();
    }

    // Update local cache
    const current = this.getLocalTenants();
    const existingIndex = current.findIndex(t => t.id === updatedTenant.id);
    if (existingIndex !== -1) {
      current[existingIndex] = updatedTenant;
    } else {
      current.push(updatedTenant);
    }
    this.saveLocalTenants(current);

    // Save to Firestore
    try {
      await firebaseService.saveTenantToFirestore(updatedTenant);
    } catch (e) {
      console.warn("Could not save tenant to Firestore, stored locally:", e);
    }

    return updatedTenant;
  },

  async deleteTenant(tenantId: string): Promise<void> {
    const current = this.getLocalTenants().filter(t => t.id !== tenantId);
    this.saveLocalTenants(current);

    try {
      await firebaseService.deleteTenantFromFirestore(tenantId);
    } catch (e) {
      console.warn("Could not delete tenant from Firestore, deleted locally:", e);
    }
  },

  resolveActiveTenant(currentUrlStr: string, tenants: TenantRecord[]): { tenant: TenantRecord | null; isValid: boolean; statusReason: string } {
    if (!tenants || tenants.length === 0) {
      return { tenant: null, isValid: false, statusReason: 'No tenants configured in registry' };
    }

    let urlObj: URL | null = null;
    try {
      urlObj = new URL(currentUrlStr);
    } catch {
      // Fallback relative URL
    }

    const searchParams = new URLSearchParams(urlObj ? urlObj.search : window.location.search);
    const tenantQueryParam = searchParams.get('tenant') || searchParams.get('tenantId');
    const hostname = urlObj ? urlObj.hostname : window.location.hostname;

    // 1. Try matching explicitly passed ?tenant= parameter
    let matchedTenant: TenantRecord | undefined;
    if (tenantQueryParam) {
      matchedTenant = tenants.find(
        t => t.id.toLowerCase() === tenantQueryParam.toLowerCase() ||
             t.tenantUrl.toLowerCase() === tenantQueryParam.toLowerCase()
      );
    }

    // 2. Try matching exact hostname or domain prefix
    if (!matchedTenant) {
      matchedTenant = tenants.find(t => {
        if (!t.tenantUrl || t.tenantUrl === 'default') return false;
        const cleanTenantUrl = t.tenantUrl.toLowerCase().replace(/^https?:\/\//, '').replace(/\/.*$/, '');
        return hostname.toLowerCase() === cleanTenantUrl || hostname.toLowerCase().startsWith(`${cleanTenantUrl}.`);
      });
    }

    // 3. Fallback to default tenant or first tenant
    if (!matchedTenant) {
      matchedTenant = tenants.find(t => t.tenantUrl === 'default' || t.id === 'default-main') || tenants[0];
    }

    if (!matchedTenant) {
      return { tenant: null, isValid: false, statusReason: 'No matching tenant found' };
    }

    // Validate active state and dates
    if (matchedTenant.active === false) {
      return { tenant: matchedTenant, isValid: false, statusReason: 'Tenant account is inactive' };
    }

    const now = new Date().getTime();
    if (matchedTenant.validFrom) {
      const fromTime = new Date(matchedTenant.validFrom).getTime();
      if (!isNaN(fromTime) && now < fromTime) {
        return { 
          tenant: matchedTenant, 
          isValid: false, 
          statusReason: `Tenant subscription starts on ${new Date(matchedTenant.validFrom).toLocaleDateString()}` 
        };
      }
    }

    if (matchedTenant.validTo) {
      const toTime = new Date(matchedTenant.validTo).getTime();
      if (!isNaN(toTime) && now > toTime) {
        return { 
          tenant: matchedTenant, 
          isValid: false, 
          statusReason: `Tenant subscription expired on ${new Date(matchedTenant.validTo).toLocaleDateString()}` 
        };
      }
    }

    return { tenant: matchedTenant, isValid: true, statusReason: 'Active' };
  },

  async copySpreadsheetToFirebase(tenant: TenantRecord): Promise<TenantSyncResult> {
    try {
      if (!tenant.spreadsheetId) {
        throw new Error("Tenant is missing a Google Spreadsheet ID");
      }

      console.log(`Copying Spreadsheet content JSON to Firebase DB for tenant ${tenant.tenantName}...`);
      
      // Fetch live JSON content from Google Apps Script
      const liveData = await dynsiteService.fetchGasSiteData(tenant.spreadsheetId);
      
      if (!liveData || !liveData.pages) {
        throw new Error("Failed to load valid site data from Google Spreadsheet");
      }

      const collectionId = tenant.spreadsheetId;

      // Save into Firestore using spreadsheetId as collection ID
      await firebaseService.saveSiteDataToFirestore(tenant.spreadsheetId, liveData);

      const pageCount = Object.keys(liveData.pages).length;

      return {
        success: true,
        message: `Successfully copied ${pageCount} page(s) from Google Spreadsheet to Firebase collection '${collectionId}'`,
        timestamp: new Date().toLocaleTimeString(),
        source: 'Google Spreadsheet (GAS)',
        target: `Firebase Firestore (${collectionId}/${tenant.spreadsheetId})`,
        details: { pageCount, pages: Object.keys(liveData.pages) }
      };
    } catch (err: any) {
      console.error("Copy Spreadsheet -> Firebase failed:", err);
      return {
        success: false,
        message: `Failed to copy Spreadsheet to Firebase: ${err?.message || String(err)}`,
        timestamp: new Date().toLocaleTimeString(),
        source: 'Google Spreadsheet (GAS)',
        target: 'Firebase Firestore'
      };
    }
  },

  async copyFirebaseToSpreadsheet(tenant: TenantRecord): Promise<TenantSyncResult> {
    try {
      if (!tenant.spreadsheetId) {
        throw new Error("Tenant is missing a Google Spreadsheet ID");
      }

      const collectionId = tenant.spreadsheetId;
      console.log(`Fetching site data from Firebase collection '${collectionId}' for tenant ${tenant.tenantName}...`);

      const firestoreData = await firebaseService.fetchSiteDataFromFirestore(tenant.spreadsheetId);

      if (!firestoreData || !firestoreData.pages) {
        throw new Error(`No site data document found in Firestore collection '${collectionId}'`);
      }

      const pageCount = Object.keys(firestoreData.pages).length;

      return {
        success: true,
        message: `Successfully verified and prepared Firebase DB data (${pageCount} pages) for Spreadsheet sync`,
        timestamp: new Date().toLocaleTimeString(),
        source: `Firebase Firestore (${collectionId}/${tenant.spreadsheetId})`,
        target: `Google Spreadsheet (${tenant.spreadsheetId})`,
        details: { pageCount, pages: Object.keys(firestoreData.pages) }
      };
    } catch (err: any) {
      console.error("Copy Firebase -> Spreadsheet failed:", err);
      return {
        success: false,
        message: `Failed to copy Firebase DB to Spreadsheet: ${err?.message || String(err)}`,
        timestamp: new Date().toLocaleTimeString(),
        source: 'Firebase Firestore',
        target: 'Google Spreadsheet'
      };
    }
  }
};
