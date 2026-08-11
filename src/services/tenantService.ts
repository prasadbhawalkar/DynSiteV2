import { TenantRecord, TenantSyncResult, DataSourceType } from '../types/tenant';
import { firebaseService } from './firebaseService';
import { dynsiteService } from './dynasiteService';
import { resolveConfigValue } from '../utils/configResolver';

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
    try {
      const stored = localStorage.getItem(LOCAL_STORAGE_DELETED_TENANTS_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  },

  addDeletedTenantId(idOrUrl: string): void {
    if (!idOrUrl) return;
    try {
      const current = this.getDeletedTenantIds();
      if (!current.includes(idOrUrl)) {
        current.push(idOrUrl);
        localStorage.setItem(LOCAL_STORAGE_DELETED_TENANTS_KEY, JSON.stringify(current));
      }
    } catch (e) {
      console.warn("Error saving deleted tenant ID:", e);
    }
  },

  removeDeletedTenantId(idOrUrl: string): void {
    if (!idOrUrl) return;
    try {
      const current = this.getDeletedTenantIds().filter(i => i !== idOrUrl);
      localStorage.setItem(LOCAL_STORAGE_DELETED_TENANTS_KEY, JSON.stringify(current));
    } catch (e) {
      console.warn("Error removing deleted tenant ID:", e);
    }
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

      const tenantRecords: TenantRecord[] = [];

      const processItem = (item: any, idx: number) => {
        if (!item || typeof item !== 'object') return;

        // Skip non-tenant structural items from pages.content (e.g. config, header, formfield)
        const itemType = (item.type ? String(item.type) : '').toLowerCase().trim();
        if (['config', 'formfield', 'field', 'form_start', 'formstart', 'form_end', 'formend', 'header'].includes(itemType)) {
          return;
        }

        const getVal = (...keys: string[]): string => {
          if (!item) return '';
          if (Array.isArray(item)) {
            const keyMap: Record<string, number> = {
              title: 0, sitetitle: 0, tenantname: 0, name: 0, content: 0, heading: 0,
              spreadsheetid: 1, sitespreadsheetid: 1, sheetid: 1, ctaurl: 1, link: 1, id: 1,
              sitevercelurl: 2, vercelurl: 2, tenanturl: 2, url: 2, slug: 2, ctalabel: 2, domain: 2,
              datasource: 3, source: 3, tags: 3, type: 3, provider: 3,
              validfrom: 4, startdate: 4,
              validto: 5, enddate: 5,
              active: 6, status: 6,
              description: 7, desc: 7
            };
            for (const k of keys) {
              const norm = k.toLowerCase().replace(/[^a-z0-9]/g, '');
              if (keyMap[norm] !== undefined && item[keyMap[norm]] !== undefined && item[keyMap[norm]] !== null) {
                return String(item[keyMap[norm]]).trim();
              }
            }
            return '';
          }

          const itemKeys = Object.keys(item);
          for (const k of keys) {
            const normKey = k.toLowerCase().replace(/[^a-z0-9]/g, '');
            for (const ik of itemKeys) {
              const normIk = ik.toLowerCase().replace(/[^a-z0-9]/g, '');
              if (normIk === normKey && item[ik] !== undefined && item[ik] !== null && item[ik] !== '') {
                const val = item[ik];
                if (Array.isArray(val)) {
                  return val.join(',').trim();
                }
                return String(val).trim();
              }
            }
          }
          return '';
        };

        const site_Number = getVal('site_Number', 'siteNumber', 'tenantNumber', 'tenant_number', 'number');
        const site_Title = getVal('site_Title', 'siteTitle', 'tenantName', 'tenant_name', 'name', 'title', 'content', 'heading', 'site');
        const site_spreadsheetName = getVal('site_spreadsheetName', 'siteSpreadsheetName', 'spreadsheetName', 'spreadsheet_name', 'site_name', 'sitename', 'sheet_name', 'sheetName');
        const site_spreadsheetId = getVal('site_spreadsheetId', 'siteSpreadsheetId', 'spreadsheetId', 'spreadsheet_id', 'sheetId', 'sheet_id', 'ctaUrl', 'link', 'id');
        const site_VercelURL = getVal('site_VercelURL', 'siteVercelUrl', 'site_vercel_url', 'vercelUrl', 'vercel_url');
        const tenantUrlVal = site_VercelURL || getVal('tenantUrl', 'tenant_url', 'url', 'slug', 'domain', 'hostname', 'ctaLabel') || (site_Title ? site_Title.toLowerCase().replace(/[^a-z0-9-]/g, '-') : `tenant-${idx + 1}`);
        const site_DataSource = getVal('site_DataSource', 'siteDataSource', 'site_datasource', 'sitedatasource', 'dataSource', 'data_source', 'source', 'type', 'provider', 'tags');
        const validFromVal = getVal('validFrom', 'valid_from', 'start_date', 'validstart');
        const validToVal = getVal('validTo', 'valid_to', 'end_date', 'validend');
        const activeVal = getVal('active', 'status', 'enabled', 'isactive');
        const descVal = getVal('site_Description', 'siteDescription', 'description', 'desc', 'summary', 'details');
        const site_VITE_GA_MEASUREMENT_ID = getVal('site_VITE_GA_MEASUREMENT_ID', 'site_GA_MEASUREMENT_ID', 'gaMeasurementId', 'measurementId', 'ga_measurement_id', 'gameasurementid');
        const site_gasScriptExecURL = getVal('site_gasScriptExecURL', 'siteGasScriptExecURL', 'gasScriptExecURL', 'gas_script_exec_url', 'gasScriptUrl', 'gasUrl');
        const site_VITE_DYNSITE_FORM_SPREADSHEET_ID = getVal(
          'site_VITE_DYNSITE_FORM_SPREADSHEET_ID',
          'site_formSpreadsheetId',
          'formSpreadsheetId',
          'form_spreadsheet_id',
          'formSpreadsheet',
          'form_spreadsheet',
          'site_form_spreadsheet_id',
          'site_form_id',
          'form_id',
          'formId'
        );
        const site_VITE_DYNSITE_FORM_GAS_URL = getVal(
          'site_VITE_DYNSITE_FORM_GAS_URL',
          'site_formGasUrl',
          'formGasUrl',
          'form_gas_url',
          'formGas',
          'form_gas',
          'site_form_gas_url'
        );

        // Skip header row if site_Title or site_spreadsheetId matches header names
        const normTitle = site_Title.toLowerCase().replace(/[^a-z0-9]/g, '');
        const normSheetId = site_spreadsheetId.toLowerCase().replace(/[^a-z0-9]/g, '');
        if (normTitle === 'sitetitle' || normTitle === 'tenantname' || normTitle === 'title' || normSheetId === 'sitespreadsheetid' || normSheetId === 'spreadsheetid') {
          return;
        }

        if (site_Title || site_spreadsheetId || site_Number) {
          const id = getVal('id', 'tenantId', 'tenant_id') || (tenantUrlVal && tenantUrlVal !== 'default' ? `tenant-${tenantUrlVal}` : `tenant-${idx + 1}`);
          const tenantName = site_Title || 'Unnamed Tenant';
          const sheetId = site_spreadsheetId || '';

          const dsUpper = site_DataSource.trim().toUpperCase();
          const isFirestore = dsUpper === 'FIREBASE' || dsUpper === 'FIRESTORE';

          tenantRecords.push({
            id,
            site_Number,
            tenantName,
            site_Title: tenantName,
            site_spreadsheetName: site_spreadsheetName || tenantName,
            spreadsheetName: site_spreadsheetName || tenantName,
            tenantUrl: tenantUrlVal || 'default',
            site_VercelURL: site_VercelURL || tenantUrlVal,
            spreadsheetId: sheetId,
            site_spreadsheetId: sheetId,
            site_DataSource: site_DataSource || (isFirestore ? 'FIRESTORE' : 'GAS'),
            dataSource: isFirestore ? 'FIREBASE' : 'SPREADSHEET',
            validFrom: validFromVal,
            validTo: validToVal,
            active: activeVal !== 'false' && activeVal !== '0' && activeVal !== 'inactive',
            description: descVal,
            site_Description: descVal,
            site_VITE_GA_MEASUREMENT_ID,
            gaMeasurementId: site_VITE_GA_MEASUREMENT_ID,
            site_gasScriptExecURL,
            gasScriptExecURL: site_gasScriptExecURL,
            site_VITE_DYNSITE_FORM_SPREADSHEET_ID,
            formSpreadsheetId: site_VITE_DYNSITE_FORM_SPREADSHEET_ID,
            site_formSpreadsheetId: site_VITE_DYNSITE_FORM_SPREADSHEET_ID,
            site_VITE_DYNSITE_FORM_GAS_URL,
            formGasUrl: site_VITE_DYNSITE_FORM_GAS_URL,
            site_formGasUrl: site_VITE_DYNSITE_FORM_GAS_URL
          });
        }
      };

      const normalizeRowItems = (items: any[]): any[] => {
        if (!items || !Array.isArray(items) || items.length === 0) return [];
        if (Array.isArray(items[0])) {
          // Smart Header Detection in 2D array
          let headerIdx = -1;
          const knownHeaderTokens = [
            'title', 'sitetitle', 'site_title', 'tenantname', 'tenant_name', 
            'site_spreadsheetname', 'sitespreadsheetname', 'spreadsheetname', 'spreadsheet_name', 'sheetname',
            'spreadsheetid', 'site_spreadsheetid', 'sheetid', 'site_vercelurl', 
            'sitevercelurl', 'vercelurl', 'tenanturl', 'slug', 'datasource', 
            'data_source', 'url', 'id', 'sitenumber', 'site_number', 'tenantnumber',
            'site_description', 'sitedescription', 'site_vite_ga_measurement_id', 
            'gameasurementid', 'site_gasscriptexecurl', 'gasscriptexecurl',
            'validfrom', 'valid_from', 'site_validfrom', 'site_valid_from',
            'validto', 'valid_to', 'site_validto', 'site_valid_to',
            'site_vite_dynsite_form_spreadsheet_id', 'site_formspreadsheetid', 'formspreadsheetid', 'form_spreadsheet_id', 'form_spreadsheet',
            'site_vite_dynsite_form_gas_url', 'site_formgasurl', 'formgasurl', 'form_gas_url', 'form_gas'
          ];
          
          for (let r = 0; r < Math.min(items.length, 10); r++) {
            const row = items[r];
            if (Array.isArray(row)) {
              const rowLower = row.map((cell: any) => String(cell || '').toLowerCase().replace(/[^a-z0-9]/g, ''));
              if (rowLower.some(c => knownHeaderTokens.includes(c))) {
                headerIdx = r;
                break;
              }
            }
          }
          if (headerIdx === -1) headerIdx = 0;

          logs.push(`Identified header row at index ${headerIdx} in 2D sheet array.`);
          const headers = items[headerIdx].map((h: any) => String(h || '').trim());
          const result: any[] = [];
          for (let r = headerIdx + 1; r < items.length; r++) {
            const row = items[r];
            if (!Array.isArray(row) || row.length === 0) continue;
            const rowObj: Record<string, any> = {};
            let hasVal = false;
            headers.forEach((h, hIdx) => {
              if (h && row[hIdx] !== undefined && row[hIdx] !== null && String(row[hIdx]).trim() !== '') {
                rowObj[h] = String(row[hIdx]).trim();
                hasVal = true;
              }
            });
            if (hasVal) {
              result.push(rowObj);
            }
          }
          return result;
        }
        return items;
      };

      if (Array.isArray((rawData as any).tenants)) {
        logs.push(`Found 'tenants' array with ${(rawData as any).tenants.length} items.`);
        normalizeRowItems((rawData as any).tenants).forEach((item: any, idx: number) => processItem(item, idx));
      }

      if (tenantRecords.length === 0 && Array.isArray(rawData)) {
        logs.push(`Response is root array with ${rawData.length} items.`);
        normalizeRowItems(rawData as any).forEach((item, idx) => processItem(item, idx));
      } else if (tenantRecords.length === 0) {
        if ((rawData as any).sheets) {
          const sheetNames = Object.keys((rawData as any).sheets);
          logs.push(`Found 'sheets' object with tabs: ${sheetNames.join(', ')}`);
          // Check 'Admin' tab first
          const adminSheet = sheetNames.find(s => s.toLowerCase() === 'admin');
          if (adminSheet) {
            logs.push(`Processing 'Admin' tab from sheets...`);
            const rows = (rawData as any).sheets[adminSheet];
            if (Array.isArray(rows)) {
              normalizeRowItems(rows).forEach((item: any, idx: number) => processItem(item, idx));
            }
          }
          if (tenantRecords.length === 0) {
            sheetNames.forEach(sheetName => {
              logs.push(`Processing '${sheetName}' tab from sheets...`);
              const rows = (rawData as any).sheets[sheetName];
              if (Array.isArray(rows)) {
                normalizeRowItems(rows).forEach((item: any, idx: number) => processItem(item, idx));
              }
            });
          }
        }
        if (tenantRecords.length === 0 && rawData.pages) {
          const pageNames = Object.keys(rawData.pages);
          logs.push(`Found 'pages' object with keys: ${pageNames.join(', ')}`);
          const adminPage = pageNames.find(p => p.toLowerCase() === 'admin');
          if (adminPage) {
            logs.push(`Processing 'Admin' page...`);
            const page = rawData.pages[adminPage];
            if (page && Array.isArray(page.content)) {
              normalizeRowItems(page.content).forEach((item: any, idx: number) => processItem(item, idx));
            }
            if (page && Array.isArray((page as any).rows)) {
              normalizeRowItems((page as any).rows).forEach((item: any, idx: number) => processItem(item, idx));
            }
            if (page && Array.isArray((page as any).items)) {
              normalizeRowItems((page as any).items).forEach((item: any, idx: number) => processItem(item, idx));
            }
          }
          if (tenantRecords.length === 0) {
            pageNames.forEach(pageName => {
              logs.push(`Processing '${pageName}' page...`);
              const page = rawData.pages[pageName];
              if (page && Array.isArray(page.content)) {
                normalizeRowItems(page.content).forEach((item: any, idx: number) => processItem(item, idx));
              }
              if (page && Array.isArray((page as any).rows)) {
                normalizeRowItems((page as any).rows).forEach((item: any, idx: number) => processItem(item, idx));
              }
              if (page && Array.isArray((page as any).items)) {
                normalizeRowItems((page as any).items).forEach((item: any, idx: number) => processItem(item, idx));
              }
            });
          }
        }
        if (tenantRecords.length === 0 && Array.isArray((rawData as any).data)) {
          logs.push(`Processing 'data' array...`);
          normalizeRowItems((rawData as any).data).forEach((item: any, idx: number) => processItem(item, idx));
        }
        if (tenantRecords.length === 0 && Array.isArray((rawData as any).rows)) {
          logs.push(`Processing 'rows' array...`);
          normalizeRowItems((rawData as any).rows).forEach((item: any, idx: number) => processItem(item, idx));
        }
        if (tenantRecords.length === 0 && Array.isArray((rawData as any).items)) {
          logs.push(`Processing 'items' array...`);
          normalizeRowItems((rawData as any).items).forEach((item: any, idx: number) => processItem(item, idx));
        }
      }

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
              updatedAt: t.updatedAt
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
          console.log(`[TenantRegistry] Fetching tenant registry spreadsheet (${tenantRegistrySpreadsheetId}) via GAS...`);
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
    const tenantRegistrySpreadsheetId = resolveConfigValue('VITE_TENANT_SPREADSHEET_ID') || resolveConfigValue('VITE_DYNSITE_SPREADSHEET_ID') || '1WFH69AQXVZ20Z52n2sjy9iGJQwwSA23tAqhKS_Pczw0';
    const formGasUrl = resolveConfigValue('VITE_DYNSITE_FORM_GAS_URL') || resolveConfigValue('VITE_DYNSITE_GAS_URL');
    
    if (!formGasUrl) {
      console.warn("[TenantRegistry] Neither VITE_DYNSITE_FORM_GAS_URL nor VITE_DYNSITE_GAS_URL is configured to write to spreadsheet.");
      return;
    }

    const payload = {
      form_id: tenantRegistrySpreadsheetId,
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
      formGasUrl: tenant.site_VITE_DYNSITE_FORM_GAS_URL || tenant.formGasUrl || tenant.site_formGasUrl || ''
    };

    console.log(`[TenantRegistry] Appending tenant row to Google Spreadsheet (${tenantRegistrySpreadsheetId}) via GAS...`, payload);
    
    try {
      await dynsiteService.submitForm(payload, formGasUrl, tenantRegistrySpreadsheetId);
      console.log(`[TenantRegistry] Successfully appended tenant row to Google Spreadsheet.`);
    } catch (e) {
      console.error("[TenantRegistry] Error writing tenant row to Google Spreadsheet:", e);
    }
  },

  async saveTenant(tenant: TenantRecord): Promise<TenantRecord> {
    if (tenant.id) this.removeDeletedTenantId(tenant.id);
    if (tenant.tenantUrl) this.removeDeletedTenantId(tenant.tenantUrl);

    const updatedTenant: TenantRecord = {
      ...tenant,
      updatedAt: new Date().toISOString()
    };
    if (!updatedTenant.createdAt) {
      updatedTenant.createdAt = new Date().toISOString();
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
