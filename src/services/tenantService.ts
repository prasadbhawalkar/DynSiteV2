import { TenantRecord, TenantSyncResult, DataSourceType } from '../types/tenant';
import { firebaseService } from './firebaseService';
import { dynsiteService } from './dynasiteService';
import { resolveConfigValue, maskSpreadsheetId } from '../utils/configResolver';
import { tenantStorage } from './tenant/tenantStorage';
import { parseSpreadsheetTenants } from './tenant/tenantParser';

const LOCAL_STORAGE_TENANTS_KEY = 'dynsite_tenant_registry_v1';
const LOCAL_STORAGE_DELETED_TENANTS_KEY = 'dynsite_deleted_tenant_ids_v1';

export interface RegistryDiagnostics {
  timestamp: string;
  spreadsheetId: string;
  gasUrl: string;
  httpStatus?: number;
  rawJsonResponse?: any;
  error?: string;
  extractedCount: number;
  extractedTenants: TenantRecord[];
  configuredSource: string;
  logs: string[];
}

let lastRegistryDiagnostics: RegistryDiagnostics | null = null;

export const DEFAULT_TENANTS: TenantRecord[] = [
  {
    id: 'tenant-1',
    tenantName: 'Dynsite Primary Site',
    site_Title: 'Dynsite Primary Site',
    tenantUrl: 'default',
    spreadsheetId: resolveConfigValue('VITE_TENANT_SPREADSHEET_ID') || resolveConfigValue('VITE_DYNSITE_SPREADSHEET_ID') || '1WFH69AQXVZ20Z52n2sjy9iGJQwwSA23tAqhKS_Pczw0',
    site_spreadsheetId: resolveConfigValue('VITE_TENANT_SPREADSHEET_ID') || resolveConfigValue('VITE_DYNSITE_SPREADSHEET_ID') || '1WFH69AQXVZ20Z52n2sjy9iGJQwwSA23tAqhKS_Pczw0',
    dataSource: (resolveConfigValue('VITE_DB_PROVIDER') === 'FIREBASE' || resolveConfigValue('VITE_TENANT_DATA_SOURCE') === 'FIREBASE') ? 'FIREBASE' : 'SPREADSHEET',
    validFrom: '',
    validTo: '',
    active: true,
    description: 'Master site spreadsheet tenant'
  }
];

export const tenantService = {
  getRegistrySpreadsheetId(): string {
    return resolveConfigValue('VITE_TENANT_SPREADSHEET_ID') || resolveConfigValue('VITE_DYNSITE_SPREADSHEET_ID') || '1WFH69AQXVZ20Z52n2sjy9iGJQwwSA23tAqhKS_Pczw0';
  },

  getDiagnostics(): RegistryDiagnostics | null {
    return lastRegistryDiagnostics;
  },

  getDeletedTenantIds(): string[] {
    return tenantStorage.getDeletedTenantIds();
  },

  addDeletedTenantId(idOrUrl: string): void {
    tenantStorage.addDeletedTenantId(idOrUrl);
  },

  removeDeletedTenantId(idOrUrl: string): void {
    tenantStorage.removeDeletedTenantId(idOrUrl);
  },

  async fetchTenantsFromSpreadsheet(spreadsheetId: string): Promise<TenantRecord[]> {
    const logs: string[] = [];
    const gasUrl = resolveConfigValue('VITE_DYNSITE_GAS_URL') || 'NOT_CONFIGURED';
    logs.push(`[${new Date().toLocaleTimeString()}] Fetching GAS spreadsheet data for ID: ${spreadsheetId}`);
    logs.push(`GAS Endpoint URL: ${gasUrl}`);

    try {
      const rawData = await dynsiteService.fetchGasSiteData(spreadsheetId);
      logs.push(`Successfully received response from GAS endpoint.`);

      if (!rawData) {
        logs.push(`Response rawData is empty or null.`);
        lastRegistryDiagnostics = {
          timestamp: new Date().toISOString(),
          spreadsheetId,
          gasUrl,
          rawJsonResponse: rawData,
          extractedCount: 0,
          extractedTenants: [],
          configuredSource: resolveConfigValue('VITE_TENANT_DATA_SOURCE') || 'SPREADSHEET',
          logs
        };
        return [];
      }

      const tenantRecords = parseSpreadsheetTenants(rawData, logs);

      logs.push(`Successfully extracted ${tenantRecords.length} tenant record(s).`);

      lastRegistryDiagnostics = {
        timestamp: new Date().toISOString(),
        spreadsheetId,
        gasUrl,
        rawJsonResponse: rawData,
        extractedCount: tenantRecords.length,
        extractedTenants: tenantRecords,
        configuredSource: resolveConfigValue('VITE_TENANT_DATA_SOURCE') || 'SPREADSHEET',
        logs
      };

      return tenantRecords;
    } catch (err: any) {
      const errMsg = err?.message || String(err);
      logs.push(`ERROR fetching tenant spreadsheet: ${errMsg}`);
      console.warn("Failed to fetch tenant registry from Google Spreadsheet via GAS:", err);

      lastRegistryDiagnostics = {
        timestamp: new Date().toISOString(),
        spreadsheetId,
        gasUrl,
        error: errMsg,
        extractedCount: 0,
        extractedTenants: [],
        configuredSource: resolveConfigValue('VITE_TENANT_DATA_SOURCE') || 'SPREADSHEET',
        logs
      };

      return [];
    }
  },

  async forceRefreshSpreadsheetTenants(spreadsheetId?: string): Promise<{ tenants: TenantRecord[]; diagnostics: RegistryDiagnostics | null }> {
    const targetSpreadsheetId = spreadsheetId || resolveConfigValue('VITE_TENANT_SPREADSHEET_ID') || '1WFH69AQXVZ20Z52n2sjy9iGJQwwSA23tAqhKS_Pczw0';
    const fetchedTenants = await this.fetchTenantsFromSpreadsheet(targetSpreadsheetId);
    return {
      tenants: fetchedTenants.length > 0 ? fetchedTenants : DEFAULT_TENANTS,
      diagnostics: this.getDiagnostics()
    };
  },

  async getAllTenants(): Promise<TenantRecord[]> {
    const tenantsMap = new Map<string, TenantRecord>();

    const configuredSource = (resolveConfigValue('VITE_TENANT_DATA_SOURCE') || resolveConfigValue('VITE_DB_PROVIDER') || 'SPREADSHEET').toUpperCase();
    const isFirebaseRegistry = configuredSource === 'FIREBASE' || configuredSource === 'FIRESTORE';

    // 1. Primary: Fetch from Firestore if configured for FIREBASE
    if (isFirebaseRegistry) {
      try {
        const remoteTenants = await firebaseService.fetchTenantsFromFirestore();
        if (remoteTenants && remoteTenants.length > 0) {
          remoteTenants.forEach((t: any) => {
            const tenantName = t.site_Title || t.tenantName || t.name || 'Unnamed Tenant';
            const spreadsheetId = t.site_spreadsheetId || t.spreadsheetId || t.sheetId || resolveConfigValue('VITE_TENANT_SPREADSHEET_ID') || '';
            const site_LastUpdateTimestamp = t.site_LastUpdateTimestamp || t.lastUpdateTimestamp || t.updatedAt || '';
            const record: TenantRecord = {
              id: t.id || `tenant-${Date.now()}`,
              tenantName,
              site_Title: tenantName,
              tenantUrl: t.tenantUrl || t.url || 'default',
              spreadsheetId,
              site_spreadsheetId: spreadsheetId,
              dataSource: 'FIREBASE',
              validFrom: t.validFrom || '',
              validTo: t.validTo || '',
              active: t.active !== false,
              description: t.description || '',
              createdAt: t.createdAt,
              updatedAt: site_LastUpdateTimestamp || t.updatedAt,
              site_LastUpdateTimestamp
            };
            const key = record.id || record.tenantUrl || record.spreadsheetId || record.tenantName;
            tenantsMap.set(key, record);
          });
        }
      } catch (err) {
        console.warn("[TenantRegistry] Firestore fetch for tenant registry failed:", err);
      }
    }

    // 2. Primary for SPREADSHEET or Fallback for FIREBASE (if Firestore returned no records)
    if (!isFirebaseRegistry || tenantsMap.size === 0) {
      const tenantRegistrySpreadsheetId = resolveConfigValue('VITE_TENANT_SPREADSHEET_ID') || '1WFH69AQXVZ20Z52n2sjy9iGJQwwSA23tAqhKS_Pczw0';
      if (tenantRegistrySpreadsheetId) {
        try {
          console.log(`[TenantRegistry] Fetching tenant registry spreadsheet (${maskSpreadsheetId(tenantRegistrySpreadsheetId)}) via GAS...`);
          const gasTenants = await this.fetchTenantsFromSpreadsheet(tenantRegistrySpreadsheetId);
          if (gasTenants && gasTenants.length > 0) {
            gasTenants.forEach(t => {
              const key = t.id || t.tenantUrl || t.spreadsheetId || t.tenantName;
              if (!tenantsMap.has(key)) {
                tenantsMap.set(key, t);
              }
            });
          }
        } catch (gasErr) {
          console.warn("[TenantRegistry] GAS fetch for tenant registry spreadsheet failed:", gasErr);
        }
      }
    }

    // 3. Fallback to DEFAULT_TENANTS if still empty
    if (tenantsMap.size === 0) {
      DEFAULT_TENANTS.forEach(t => {
        const key = t.id || t.tenantUrl || t.spreadsheetId || t.tenantName;
        tenantsMap.set(key, t);
      });
    }

    const merged = Array.from(tenantsMap.values());
    const deletedSet = new Set(this.getDeletedTenantIds());
    const finalTenants = merged.filter(t => !deletedSet.has(t.id) && !deletedSet.has(t.tenantUrl));

    return finalTenants;
  },

  async saveTenantToSpreadsheet(tenant: TenantRecord): Promise<void> {
    const tenantRegistrySpreadsheetId = 
      tenant.formSpreadsheetId || 
      tenant.site_formSpreadsheetId || 
      tenant.site_VITE_DYNSITE_FORM_SPREADSHEET_ID || 
      resolveConfigValue('VITE_TENANT_SPREADSHEET_ID') || 
      resolveConfigValue('VITE_DYNSITE_SPREADSHEET_ID') || 
      '1WFH69AQXVZ20Z52n2sjy9iGJQwwSA23tAqhKS_Pczw0';

    const formGasUrl = 
      tenant.formGasUrl || 
      tenant.site_formGasUrl || 
      tenant.site_VITE_DYNSITE_FORM_GAS_URL || 
      tenant.gasScriptExecURL || 
      tenant.site_gasScriptExecURL || 
      resolveConfigValue('VITE_DYNSITE_FORM_GAS_URL') || 
      resolveConfigValue('VITE_DYNSITE_GAS_URL');
    
    if (!formGasUrl) {
      console.warn("[TenantRegistry] Neither tenant formGasUrl nor VITE_DYNSITE_FORM_GAS_URL / VITE_DYNSITE_GAS_URL is configured to write to spreadsheet.");
      return;
    }

    const currentTimestamp = tenant.site_LastUpdateTimestamp || tenant.updatedAt || new Date().toISOString();

    const payload = {
      action: 'saveTenant',
      mode: 'update',
      action_type: 'update',
      isUpdate: 'true',
      sheet_name: 'TenantRegistry',
      sheetName: 'TenantRegistry',
      form_id: tenantRegistrySpreadsheetId,
      id: tenant.id || '',
      tenantId: tenant.id || '',
      site_Number: tenant.site_Number || '',
      siteNumber: tenant.site_Number || '',
      tenantNumber: tenant.site_Number || '',
      siteTitle: tenant.site_Title || tenant.tenantName,
      site_Title: tenant.site_Title || tenant.tenantName,
      site_spreadsheetName: tenant.site_spreadsheetName || tenant.spreadsheetName || tenant.tenantName,
      spreadsheetName: tenant.site_spreadsheetName || tenant.spreadsheetName || tenant.tenantName,
      tenantName: tenant.tenantName,
      site_spreadsheetId: tenant.spreadsheetId || tenant.site_spreadsheetId,
      spreadsheetId: tenant.spreadsheetId || tenant.site_spreadsheetId,
      site_VercelURL: tenant.site_VercelURL || tenant.tenantUrl,
      tenantUrl: tenant.tenantUrl,
      site_DataSource: tenant.site_DataSource || (tenant.dataSource === 'FIREBASE' ? 'FIRESTORE' : 'GAS'),
      siteDataSource: tenant.site_DataSource || (tenant.dataSource === 'FIREBASE' ? 'FIRESTORE' : 'GAS'),
      dataSource: tenant.dataSource,
      validFrom: tenant.validFrom || '',
      validTo: tenant.validTo || '',
      active: tenant.active !== false ? 'true' : 'false',
      site_Description: tenant.site_Description || tenant.description || '',
      description: tenant.site_Description || tenant.description || '',
      site_VITE_GA_MEASUREMENT_ID: tenant.site_VITE_GA_MEASUREMENT_ID || tenant.gaMeasurementId || '',
      gaMeasurementId: tenant.site_VITE_GA_MEASUREMENT_ID || tenant.gaMeasurementId || '',
      site_gasScriptExecURL: tenant.site_gasScriptExecURL || tenant.gasScriptExecURL || '',
      gasScriptExecURL: tenant.site_gasScriptExecURL || tenant.gasScriptExecURL || '',
      site_VITE_DYNSITE_FORM_SPREADSHEET_ID: tenant.site_VITE_DYNSITE_FORM_SPREADSHEET_ID || tenant.formSpreadsheetId || tenant.site_formSpreadsheetId || '',
      formSpreadsheetId: tenant.site_VITE_DYNSITE_FORM_SPREADSHEET_ID || tenant.formSpreadsheetId || tenant.site_formSpreadsheetId || '',
      site_VITE_DYNSITE_FORM_GAS_URL: tenant.site_VITE_DYNSITE_FORM_GAS_URL || tenant.formGasUrl || tenant.site_formGasUrl || '',
      formGasUrl: tenant.site_VITE_DYNSITE_FORM_GAS_URL || tenant.formGasUrl || tenant.site_formGasUrl || '',
      site_VITE_FIREBASE_PROJECT_ID: tenant.site_VITE_FIREBASE_PROJECT_ID || tenant.firebaseProjectId || '',
      firebaseProjectId: tenant.site_VITE_FIREBASE_PROJECT_ID || tenant.firebaseProjectId || '',
      site_VITE_FIREBASE_APP_ID: tenant.site_VITE_FIREBASE_APP_ID || tenant.firebaseAppId || '',
      firebaseAppId: tenant.site_VITE_FIREBASE_APP_ID || tenant.firebaseAppId || '',
      site_VITE_FIREBASE_API_KEY: tenant.site_VITE_FIREBASE_API_KEY || tenant.firebaseApiKey || '',
      firebaseApiKey: tenant.site_VITE_FIREBASE_API_KEY || tenant.firebaseApiKey || '',
      site_VITE_FIREBASE_AUTH_DOMAIN: tenant.site_VITE_FIREBASE_AUTH_DOMAIN || tenant.firebaseAuthDomain || '',
      firebaseAuthDomain: tenant.site_VITE_FIREBASE_AUTH_DOMAIN || tenant.firebaseAuthDomain || '',
      site_VITE_FIREBASE_STORAGE_BUCKET: tenant.site_VITE_FIREBASE_STORAGE_BUCKET || tenant.firebaseStorageBucket || '',
      firebaseStorageBucket: tenant.site_VITE_FIREBASE_STORAGE_BUCKET || tenant.firebaseStorageBucket || '',
      site_VITE_FIREBASE_MESSAGING_SENDER_ID: tenant.site_VITE_FIREBASE_MESSAGING_SENDER_ID || tenant.firebaseMessagingSenderId || '',
      firebaseMessagingSenderId: tenant.site_VITE_FIREBASE_MESSAGING_SENDER_ID || tenant.firebaseMessagingSenderId || '',
      site_LastUpdateTimestamp: currentTimestamp,
      lastUpdateTimestamp: currentTimestamp,
      site_lastUpdateTimestamp: currentTimestamp,
      site_updatedAt: currentTimestamp,
      updatedAt: currentTimestamp
    };

    console.log(`[TenantRegistry] Updating tenant row in Google Spreadsheet (${maskSpreadsheetId(tenantRegistrySpreadsheetId)}) via GAS (${formGasUrl})...`, payload);
    
    try {
      await dynsiteService.submitForm(payload, formGasUrl, tenantRegistrySpreadsheetId);
      console.log(`[TenantRegistry] Successfully submitted tenant row update to Google Spreadsheet.`);
    } catch (e) {
      console.error("[TenantRegistry] Error writing tenant row to Google Spreadsheet:", e);
    }
  },

  async saveTenant(tenant: TenantRecord): Promise<TenantRecord> {
    if (tenant.id) this.removeDeletedTenantId(tenant.id);
    if (tenant.tenantUrl) this.removeDeletedTenantId(tenant.tenantUrl);

    const nowIso = new Date().toISOString();
    const updatedTenant: TenantRecord = {
      ...tenant,
      site_LastUpdateTimestamp: nowIso,
      updatedAt: nowIso
    };
    if (!updatedTenant.createdAt) {
      updatedTenant.createdAt = nowIso;
    }

    // 1. Save to Firestore if configured for FIREBASE / FIRESTORE
    const configuredSource = (resolveConfigValue('VITE_TENANT_DATA_SOURCE') || resolveConfigValue('VITE_DB_PROVIDER') || 'SPREADSHEET').toUpperCase();
    if (configuredSource === 'FIREBASE' || configuredSource === 'FIRESTORE') {
      try {
        await firebaseService.saveTenantToFirestore(updatedTenant);
      } catch (e) {
        console.warn("Could not save tenant to Firestore:", e);
      }
    }

    // 2. Append/Update tenant row in Google Spreadsheet via GAS
    try {
      await this.saveTenantToSpreadsheet(updatedTenant);
    } catch (e) {
      console.warn("Could not save tenant to Google Spreadsheet:", e);
    }

    return updatedTenant;
  },

  async deleteTenant(tenantId: string): Promise<void> {
    if (tenantId) this.addDeletedTenantId(tenantId);

    const configuredSource = (resolveConfigValue('VITE_TENANT_DATA_SOURCE') || resolveConfigValue('VITE_DB_PROVIDER') || 'SPREADSHEET').toUpperCase();
    if (configuredSource === 'FIREBASE' || configuredSource === 'FIRESTORE') {
      try {
        await firebaseService.deleteTenantFromFirestore(tenantId);
      } catch (e) {
        console.warn("Could not delete tenant from Firestore:", e);
      }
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
      const q = tenantQueryParam.toLowerCase();
      matchedTenant = tenants.find(t => {
        if (t.id && t.id.toLowerCase() === q) return true;
        if (t.site_Number && String(t.site_Number).toLowerCase() === q) return true;

        const urlList = [t.tenantUrl, t.site_VercelURL]
          .filter((val): val is string => Boolean(val))
          .flatMap(str => str.split(';'))
          .flatMap(str => str.split(','))
          .map(u => u.trim().toLowerCase());

        return urlList.includes(q);
      });
    }

    // 2. Try matching exact hostname or domain prefix
    if (!matchedTenant) {
      matchedTenant = tenants.find(t => {
        const urlList = [t.tenantUrl, t.site_VercelURL]
          .filter((val): val is string => Boolean(val))
          .flatMap(str => str.split(';'))
          .flatMap(str => str.split(','))
          .map(u => u.trim().toLowerCase());

        return urlList.some(u => {
          if (!u || u === 'default') return false;
          const cleanTenantUrl = u.replace(/^https?:\/\//, '').replace(/\/.*$/, '');
          return hostname.toLowerCase() === cleanTenantUrl || hostname.toLowerCase().startsWith(`${cleanTenantUrl}.`);
        });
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
    if (matchedTenant.validFrom && matchedTenant.validFrom.trim()) {
      const fromTime = new Date(matchedTenant.validFrom.trim()).getTime();
      if (!isNaN(fromTime) && now < fromTime) {
        return { 
          tenant: matchedTenant, 
          isValid: false, 
          statusReason: `Tenant subscription starts on ${new Date(matchedTenant.validFrom).toLocaleDateString()}` 
        };
      }
    }

    if (matchedTenant.validTo && matchedTenant.validTo.trim()) {
      const toTime = new Date(matchedTenant.validTo.trim()).getTime();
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
