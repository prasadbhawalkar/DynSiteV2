import { TenantRecord } from '../../types/tenant';

export function parseSpreadsheetTenants(rawData: any, logs: string[]): TenantRecord[] {
  if (!rawData) {
    return [];
  }

  const tenantRecords: TenantRecord[] = [];

  const processItem = (item: any, idx: number) => {
    if (!item || typeof item !== 'object') return;

    // Skip non-tenant structural items from pages.content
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
    const site_VITE_FIREBASE_PROJECT_ID = getVal(
      'site_VITE_FIREBASE_PROJECT_ID',
      'site_FIREBASE_PROJECT_ID',
      'firebaseProjectId',
      'firebase_project_id',
      'projectId',
      'project_id',
      'firebaseProject'
    );
    const site_VITE_FIREBASE_APP_ID = getVal(
      'site_VITE_FIREBASE_APP_ID',
      'site_FIREBASE_APP_ID',
      'firebaseAppId',
      'firebase_app_id',
      'appId',
      'app_id',
      'firebaseApp'
    );
    const site_VITE_FIREBASE_API_KEY = getVal(
      'site_VITE_FIREBASE_API_KEY',
      'site_FIREBASE_API_KEY',
      'firebaseApiKey',
      'firebase_api_key',
      'apiKey',
      'api_key'
    );
    const site_VITE_FIREBASE_AUTH_DOMAIN = getVal(
      'site_VITE_FIREBASE_AUTH_DOMAIN',
      'site_FIREBASE_AUTH_DOMAIN',
      'firebaseAuthDomain',
      'authDomain',
      'auth_domain'
    );
    const site_VITE_FIREBASE_STORAGE_BUCKET = getVal(
      'site_VITE_FIREBASE_STORAGE_BUCKET',
      'site_FIREBASE_STORAGE_BUCKET',
      'firebaseStorageBucket',
      'storageBucket',
      'storage_bucket'
    );
    const site_VITE_FIREBASE_MESSAGING_SENDER_ID = getVal(
      'site_VITE_FIREBASE_MESSAGING_SENDER_ID',
      'site_FIREBASE_MESSAGING_SENDER_ID',
      'firebaseMessagingSenderId',
      'messagingSenderId',
      'messaging_sender_id'
    );
    const site_LastUpdateTimestamp = getVal(
      'site_LastUpdateTimestamp',
      'siteLastUpdateTimestamp',
      'lastUpdateTimestamp',
      'last_update_timestamp',
      'lastUpdate',
      'site_updatedAt',
      'updatedAt',
      'updated_at'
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
        site_formGasUrl: site_VITE_DYNSITE_FORM_GAS_URL,
        site_VITE_FIREBASE_PROJECT_ID,
        firebaseProjectId: site_VITE_FIREBASE_PROJECT_ID,
        site_VITE_FIREBASE_APP_ID,
        firebaseAppId: site_VITE_FIREBASE_APP_ID,
        site_VITE_FIREBASE_API_KEY,
        firebaseApiKey: site_VITE_FIREBASE_API_KEY,
        site_VITE_FIREBASE_AUTH_DOMAIN,
        firebaseAuthDomain: site_VITE_FIREBASE_AUTH_DOMAIN,
        site_VITE_FIREBASE_STORAGE_BUCKET,
        firebaseStorageBucket: site_VITE_FIREBASE_STORAGE_BUCKET,
        site_VITE_FIREBASE_MESSAGING_SENDER_ID,
        firebaseMessagingSenderId: site_VITE_FIREBASE_MESSAGING_SENDER_ID,
        site_LastUpdateTimestamp: site_LastUpdateTimestamp || '',
        updatedAt: site_LastUpdateTimestamp || getVal('updatedAt', 'updated_at') || ''
      });
    }
  };

  const normalizeRowItems = (items: any[]): any[] => {
    if (!items || !Array.isArray(items) || items.length === 0) return [];
    if (Array.isArray(items[0])) {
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
        'site_vite_dynsite_form_gas_url', 'site_formgasurl', 'formgasurl', 'form_gas_url', 'form_gas',
        'site_vite_firebase_project_id', 'site_firebase_project_id', 'firebaseprojectid', 'projectid',
        'site_vite_firebase_app_id', 'site_firebase_app_id', 'firebaseappid', 'appid',
        'site_vite_firebase_api_key', 'site_firebase_api_key', 'firebaseapikey', 'apikey',
        'site_vite_firebase_auth_domain', 'site_firebase_auth_domain', 'firebaseauthdomain', 'authdomain',
        'site_vite_firebase_storage_bucket', 'site_firebase_storage_bucket', 'firebasestoragebucket', 'storagebucket',
        'site_vite_firebase_messaging_sender_id', 'site_firebase_messaging_sender_id', 'firebasemessagingsenderid', 'messagingsenderid',
        'site_lastupdatetimestamp', 'lastupdatetimestamp', 'site_updatedat', 'updatedat'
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
  }

  return tenantRecords;
}
