import { DynsiteData, DynsiteFormField, DynpageComponentType } from "../types";
import { resolveConfigValue, getFirebaseConfig, getSettingValue } from "../utils/configResolver";
import { getCellValueAsPrimitive, deserializeBackupData } from "../utils/matrixDeserializer";
import { isValidImageUrl } from "../utils/themeUtils";

export { getCellValueAsPrimitive, deserializeBackupData };

/**
 * Parses deserialized 2D matrices of each spreadsheet sheet into complete DynsiteData standard structure.
 * This client-side parser mimics the precise Apps Script doGet processing logic.
 */
export function parseSpreadsheetToDynsiteData(sheets: Record<string, any[][]>, sheetOrder?: string[]): DynsiteData {
  const dynsiteData: DynsiteData = {
    pages: {},
    settings: {},
    formFields: [],
    forms: {},
    homePage: "Home"
  };

  const sheetNames = Object.keys(sheets);
  if (sheetOrder && sheetOrder.length > 0) {
    sheetNames.sort((a, b) => {
      const idxA = sheetOrder.indexOf(a);
      const idxB = sheetOrder.indexOf(b);
      if (idxA !== -1 && idxB !== -1) return idxA - idxB;
      if (idxA !== -1) return -1;
      if (idxB !== -1) return 1;
      return a.localeCompare(b);
    });
  }

  sheetNames.forEach(name => {
    const data = sheets[name];
    if (!data || !Array.isArray(data) || data.length === 0) return;

    // SCHEMA A: Key-Value (Settings & Form Fields / Theme)
    // First cell is "key", second is "value" or page is _Theme/_Settings
    const firstRow = Array.isArray(data[0]) ? data[0] : [];
    const firstCell = firstRow[0] ? firstRow[0].toString().trim().toLowerCase() : "";
    const secondCell = firstRow[1] ? firstRow[1].toString().trim().toLowerCase() : "";

    const cleanSheetName = name.toLowerCase().trim().replace(/^[_]/, '').replace(/[\s_]+/g, '');
    const isThemeOrSettings = [
      'theme', 'settings', 'config', 'forms', 'formconfig', 'sitesettings', 'siteconfig', 
      'appsettings', 'themeconfig', 'setup', 'sitesetup', 'global'
    ].includes(cleanSheetName);
    const isKeyValHeader = (
      firstCell.includes("key") || 
      firstCell.includes("token") || 
      firstCell.includes("setting") || 
      firstCell.includes("property") || 
      firstCell.includes("name") || 
      firstCell.includes("option")
    ) && (
      secondCell.includes("val") || 
      secondCell.includes("content") || 
      secondCell.includes("override") || 
      secondCell.includes("class") || 
      secondCell.includes("text") || 
      secondCell.includes("url") || 
      secondCell.includes("link")
    );
    const isSchemaBHeader = firstCell === "type" || (firstCell.includes("type") && (secondCell.includes("content") || secondCell.includes("label") || secondCell.includes("cta")));

    if (!isSchemaBHeader && (isThemeOrSettings || isKeyValHeader || (firstCell === "key" && secondCell === "value"))) {
      let currentFormName: string | null = null;
      const headers = firstRow.map(h => h ? h.toString().toLowerCase() : "");
      
      const formFields: any[] = [];
      const forms: Record<string, any> = (dynsiteData.forms as any) || {};

      for (let i = 1; i < data.length; i++) {
        if (!data[i] || !Array.isArray(data[i])) continue;
        const key = data[i][0];
        const value = data[i][1];
        const keyStr = key ? key.toString().trim() : "";
        const valueStr = value ? value.toString().trim() : "";
        if (!keyStr && !valueStr) continue;

        const normKey = keyStr.toLowerCase().replace(/[\s_-]+/g, '');

        if (normKey === 'formstart' || normKey === 'startform' || normKey === 'formbegin' || normKey.startsWith("userform") || normKey.startsWith("form:")) {
          const parts = keyStr.split(":");
          currentFormName = parts.length > 1 ? parts[1].trim() : (valueStr || "contact");
          forms[currentFormName] = { id: currentFormName, title: valueStr || currentFormName, fields: [] };
          continue;
        }

        if (normKey === 'formend' || normKey === 'endform' || normKey === 'formfinish') {
          currentFormName = null;
          continue;
        }

        if (currentFormName) {
          if (keyStr) {
            const field: any = { label: valueStr || keyStr };
            const typeIdx = headers.indexOf('type');
            const optionsIdx = headers.indexOf('options');
            const styleIdx = headers.find(h => h === 'style' || h === 'style_override' || h === 'style override') ? headers.findIndex(h => h === 'style' || h === 'style_override' || h === 'style override') : -1;
            const validFromIdx = headers.indexOf('valid_from') !== -1 ? headers.indexOf('valid_from') : headers.indexOf('valid from');
            const validToIdx = headers.indexOf('valid_to') !== -1 ? headers.indexOf('valid_to') : headers.indexOf('valid to');

            if (typeIdx !== -1 && data[i][typeIdx]) field.type = data[i][typeIdx].toString().trim();
            if (styleIdx !== -1 && data[i][styleIdx]) field.style = data[i][styleIdx].toString().trim();
            if (optionsIdx !== -1 && data[i][optionsIdx]) {
              field.options = data[i][optionsIdx].toString().split(',').map((o: any) => o.trim());
            }
            if (validFromIdx !== -1 && data[i][validFromIdx]) {
              const d = new Date(data[i][validFromIdx]);
              if (!isNaN(d.getTime())) field.validFrom = d.toISOString();
            }
            if (validToIdx !== -1 && data[i][validToIdx]) {
              const d = new Date(data[i][validToIdx]);
              if (!isNaN(d.getTime())) field.validTo = d.toISOString();
            }
            
            if (Array.isArray(forms[currentFormName])) {
              forms[currentFormName].push(field);
            } else if (forms[currentFormName]?.fields) {
              forms[currentFormName].fields.push(field);
            }
            
            if (formFields.length === 0 || currentFormName === "default") {
              formFields.push(field);
            }
          }
        } else {
          if (keyStr) {
            dynsiteData.settings[keyStr] = valueStr;
            dynsiteData.settings[keyStr.toLowerCase()] = valueStr;
            dynsiteData.settings[keyStr.toLowerCase().replace(/[\s#-]+/g, '_')] = valueStr;
            dynsiteData.settings[keyStr.toLowerCase().replace(/[\s_#-]+/g, '')] = valueStr;
          }
        }
      }

      dynsiteData.formFields = formFields;
      dynsiteData.forms = forms;

      // Add settings page representation
      const resolvedSiteName = getSettingValue(dynsiteData.settings, ['header_site_name', 'site_name', 'header_title', 'site_title', 'title', 'brand_name']);
      const resolvedLogo = getSettingValue(dynsiteData.settings, ['header_logo_url', 'header_logo', 'logo_url', 'logo']);
      const resolvedDesc = getSettingValue(dynsiteData.settings, ['header_description', 'description', 'site_description']);
      dynsiteData.pages[name] = { 
        header: { 
          siteName: resolvedSiteName, 
          pageTitle: name, 
          description: resolvedDesc, 
          logoUrl: resolvedLogo,
          validFrom: dynsiteData.settings.valid_from || "",
          validTo: dynsiteData.settings.valid_to || ""
        }, 
        content: [], 
        sheetName: name 
      };
      return;
    }

    // SCHEMA B: Content Page (Dynamic Header & Layout Detection)
    let headerRowIndex = -1;
    for (let i = 0; i < Math.min(data.length, 12); i++) {
      if (data[i] && Array.isArray(data[i])) {
        const firstCell = data[i][0] ? data[i][0].toString().trim().toLowerCase() : "";
        const rowJoined = data[i].map(c => (c || '').toString().trim().toLowerCase()).join(' ');
        if (
          firstCell === "type" || 
          (rowJoined.includes("type") && rowJoined.includes("content")) ||
          ['section_start', 'section', 'group_start', 'group', 'heading', 'paragraph', 'eyebrow', 'buttons', 'image', 'split', 'url', 'form', 'collapsible'].includes(firstCell)
        ) {
          headerRowIndex = i;
          break;
        }
      }
    }

    if (headerRowIndex === -1) {
      headerRowIndex = 0;
    }

    const header = {
      siteName: "",
      pageTitle: "",
      description: "",
      logoUrl: "",
      validFrom: "",
      validTo: "",
      theme: "light"
    };

    // 1. Dynamic metadata extraction with robust error catching
    for (let i = 0; i < headerRowIndex; i++) {
      const row = data[i];
      if (!row || !Array.isArray(row) || row.length === 0) continue;
      const rawKey = row[0] ? row[0].toString().trim() : "";
      const rawVal = row[1] ? row[1].toString().trim() : "";
      const lowerKey = rawKey.toLowerCase();

      try {
        const normKey = lowerKey.replace(/[\s_#-]+/g, '');
        if (['sitename', 'headersitename', 'sitetitle', 'headertitle', 'brandname'].includes(normKey)) header.siteName = rawVal;
        else if (['pagetitle', 'title'].includes(normKey)) header.pageTitle = rawVal;
        else if (['description', 'tagline', 'headertagline', 'sitedescription'].includes(normKey)) header.description = rawVal;
        else if (['logourl', 'headerlogourl', 'logo', 'headerlogo', 'sitelogo'].includes(normKey)) header.logoUrl = rawVal;
        else if (['validfrom'].includes(normKey)) {
          header.validFrom = rawVal && !isNaN(new Date(rawVal).getTime()) ? new Date(rawVal).toISOString() : "";
        }
        else if (['validto'].includes(normKey)) {
          header.validTo = rawVal && !isNaN(new Date(rawVal).getTime()) ? new Date(rawVal).toISOString() : "";
        }
        else if (normKey === "theme") {
          header.theme = rawVal ? rawVal.toLowerCase() : "light";
        }
      } catch (mErr: any) {
        console.error(`Failed to parse metadata row ${i + 1} (${rawKey}):`, mErr);
      }
    }

    // Helper to sanitize structural words
    const isStructuralWord = (val: string) => {
      if (!val) return true;
      const lower = val.trim().toLowerCase().replace(/[-_ ]/g, '_');
      return ['type', 'content', 'section_start', 'section', 'section_end', 'group_start', 'group', 'group_end', 'heading', 'paragraph', 'eyebrow', 'style_override', 'image_url', 'cta_url'].includes(lower);
    };

    if (!header.siteName || isStructuralWord(header.siteName)) {
      header.siteName = dynsiteData.settings?.site_name || dynsiteData.settings?.siteName || "";
    }
    if (!header.pageTitle || isStructuralWord(header.pageTitle)) {
      header.pageTitle = "";
    }
    if (isStructuralWord(header.description)) {
      header.description = "";
    }
    if (!header.logoUrl) {
      const fallbackLogoCandidate = data[3] && Array.isArray(data[3]) ? (data[3][1] ? data[3][1].toString() : (data[3][0] ? data[3][0].toString() : "")) : "";
      if (isValidImageUrl(fallbackLogoCandidate) && !isStructuralWord(fallbackLogoCandidate)) {
        header.logoUrl = fallbackLogoCandidate;
      }
    }

    // 2. Identify column indexes
    const headerRow = (data[headerRowIndex] && Array.isArray(data[headerRowIndex])) ? data[headerRowIndex] : [];
    const headers = headerRow.map(h => h ? h.toString().trim().toLowerCase() : "");
    const colIndices = {
      id: headers.indexOf("id") !== -1 ? headers.indexOf("id") : -1,
      type: headers.indexOf("type"),
      content: headers.indexOf("content"),
      imageUrl: headers.indexOf("image url") !== -1 ? headers.indexOf("image url") : (headers.indexOf("image_url") !== -1 ? headers.indexOf("image_url") : -1),
      ctaLabel: headers.indexOf("cta label") !== -1 ? headers.indexOf("cta label") : (headers.indexOf("cta_label") !== -1 ? headers.indexOf("cta_label") : -1),
      ctaUrl: headers.indexOf("cta url") !== -1 ? headers.indexOf("cta url") : (headers.indexOf("cta_url") !== -1 ? headers.indexOf("cta_url") : -1),
      tags: headers.indexOf("tags"),
      rating: headers.indexOf("rating"),
      validFrom: headers.indexOf("valid from") !== -1 ? headers.indexOf("valid from") : (headers.indexOf("valid_from") !== -1 ? headers.indexOf("valid_from") : -1),
      validTo: headers.indexOf("valid to") !== -1 ? headers.indexOf("valid to") : (headers.indexOf("valid_to") !== -1 ? headers.indexOf("valid_to") : -1),
      styleOverride: headers.indexOf("style override") !== -1 ? headers.indexOf("style override") : (headers.indexOf("style") !== -1 ? headers.indexOf("style") : (headers.indexOf("style_override") !== -1 ? headers.indexOf("style_override") : -1))
    };

    // Fallbacks
    if (colIndices.type === -1) colIndices.type = 0;
    if (colIndices.content === -1) colIndices.content = 1;
    if (colIndices.imageUrl === -1) colIndices.imageUrl = 2;
    if (colIndices.ctaLabel === -1) colIndices.ctaLabel = 3;
    if (colIndices.ctaUrl === -1) colIndices.ctaUrl = 4;
    if (colIndices.tags === -1) colIndices.tags = 5;
    if (colIndices.rating === -1) colIndices.rating = 6;
    if (colIndices.validFrom === -1) colIndices.validFrom = 7;
    if (colIndices.validTo === -1) colIndices.validTo = 8;
    if (colIndices.styleOverride === -1) colIndices.styleOverride = 9;

    const content: any[] = [];
    const isHeaderRow = headers.includes("type") || headers.includes("content") || (headerRow[0] && headerRow[0].toString().trim().toLowerCase() === "type");
    const startIndex = isHeaderRow ? headerRowIndex + 1 : headerRowIndex;

    for (let i = startIndex; i < data.length; i++) {
      const row = data[i];
      if (!row || !row[colIndices.type]) continue;

      try {
        const typeVal = row[colIndices.type].toString().trim();
        const contentVal = row[colIndices.content] ? row[colIndices.content].toString() : "";
        const imgVal = row[colIndices.imageUrl] ? row[colIndices.imageUrl].toString().trim() : "";
        const ctaL = row[colIndices.ctaLabel] ? row[colIndices.ctaLabel].toString().trim() : "";
        const ctaU = row[colIndices.ctaUrl] ? row[colIndices.ctaUrl].toString().trim() : "";
        const tagsVal = row[colIndices.tags] ? row[colIndices.tags].toString().split(',').map((t: any) => t.trim()) : [];
        const sOverride = row[colIndices.styleOverride] ? row[colIndices.styleOverride].toString().trim() : undefined;

        let parsedRating = 0;
        if (row[colIndices.rating] !== undefined && row[colIndices.rating] !== "") {
          parsedRating = parseFloat(row[colIndices.rating]);
          if (isNaN(parsedRating)) parsedRating = 0;
        }

        let parsedValidFrom = "";
        if (row[colIndices.validFrom]) {
          const d = new Date(row[colIndices.validFrom]);
          parsedValidFrom = isNaN(d.getTime()) ? "" : d.toISOString();
        }

        let parsedValidTo = "";
        if (row[colIndices.validTo]) {
          const d = new Date(row[colIndices.validTo]);
          parsedValidTo = isNaN(d.getTime()) ? "" : d.toISOString();
        }

        const rowId = (colIndices.id !== -1 && row[colIndices.id]) ? row[colIndices.id].toString().trim() : `row-${i}`;

        content.push({
          id: rowId,
          type: typeVal as DynpageComponentType,
          content: contentVal,
          imageUrl: imgVal,
          ctaLabel: ctaL,
          ctaUrl: ctaU,
          tags: tagsVal,
          rating: parsedRating,
          validFrom: parsedValidFrom || undefined,
          validTo: parsedValidTo || undefined,
          styleOverride: sOverride || undefined
        });
      } catch (rErr) {
        console.error(`Error parsing row ${i}:`, rErr);
      }
    }

    dynsiteData.pages[name] = { header, content, sheetName: name };
  });

  // Extract all Config rows from any page (e.g. _Theme, _Settings) into dynsiteData.settings
  Object.keys(dynsiteData.pages).forEach(pageKey => {
    const page = dynsiteData.pages[pageKey];
    if (page && page.content) {
      page.content.forEach((item: any) => {
        const itemType = (item.type ? String(item.type) : '').toLowerCase().trim();
        if (itemType === 'config') {
          const k = (item.content || '').trim();
          const v = (item.ctaUrl || item.styleOverride || item.imageUrl || item.ctaLabel || '').trim();
          if (k) {
            dynsiteData.settings[k] = v;
          }
        }
      });
    }
  });

  // Set default home page if found
  const homeKey = Object.keys(dynsiteData.pages).find(k => k.toLowerCase() === 'home');
  if (homeKey) {
    dynsiteData.homePage = homeKey;
  } else if (Object.keys(dynsiteData.pages).length > 0) {
    dynsiteData.homePage = Object.keys(dynsiteData.pages)[0];
  }

  return dynsiteData;
}

let firestoreInstance: any = null;

const getFirestoreDb = async () => {
  if (firestoreInstance) return firestoreInstance;

  const { initializeApp, getApps, getApp } = await import("firebase/app");
  const { initializeFirestore, getFirestore, setLogLevel } = await import("firebase/firestore");

  try {
    setLogLevel('error');
  } catch (_) {
    // Ignore
  }

  const config = getFirebaseConfig();

  if (!config.apiKey || !config.projectId) {
    throw new Error("Firebase is not fully configured. missing API key or Project ID.");
  }

  const app = getApps().length === 0 ? initializeApp(config) : getApp();

  try {
    const { getAuth, signInAnonymously } = await import("firebase/auth");
    const auth = getAuth(app);
    if (!auth.currentUser) {
      await signInAnonymously(auth).catch((err: any) => {
        if (err?.code === 'auth/admin-restricted-operation' || err?.message?.includes('admin-restricted-operation')) {
          console.info("[Firebase] Anonymous auth disabled in console. Proceeding with unauthenticated access.");
        } else {
          console.warn("[Firebase] Anonymous authentication notice:", err?.message || err);
        }
      });
    }
  } catch (authErr: any) {
    console.info("[Firebase] Proceeding without anonymous auth:", authErr?.message || authErr);
  }
  
  const firestoreSettings = {
    experimentalAutoDetectLongPolling: true,
  };

  const dbId = config.firestoreDatabaseId;
  try {
    if (dbId && dbId !== "default" && dbId !== "(default)") {
      firestoreInstance = initializeFirestore(app, firestoreSettings, dbId);
    } else {
      firestoreInstance = initializeFirestore(app, firestoreSettings);
    }
  } catch (_) {
    if (dbId && dbId !== "default" && dbId !== "(default)") {
      firestoreInstance = getFirestore(app, dbId);
    } else {
      firestoreInstance = getFirestore(app);
    }
  }

  return firestoreInstance;
};

export const firebaseService = {
  async fetchSiteDataFromFirestore(spreadsheetId: string): Promise<DynsiteData> {
    try {
      const db = await getFirestoreDb();
      const { doc, getDoc } = await import("firebase/firestore");
      const targetCollection = "site_configs";

      // Helper function to prevent infinite hangs on Firestore calls
      const runWithTimeout = <T>(promise: Promise<T>, timeoutMs: number, errorMessage: string): Promise<T> => {
        let timeoutId: any;
        const timeoutPromise = new Promise<never>((_, reject) => {
          timeoutId = setTimeout(() => {
            reject(new Error(errorMessage));
          }, timeoutMs);
        });

        return Promise.race([promise, timeoutPromise]).finally(() => {
          clearTimeout(timeoutId);
        });
      };

      const docSnap = await runWithTimeout(
        getDoc(doc(db, targetCollection, spreadsheetId)),
        5000,
        `Database request timed out after 5 seconds while accessing collection '${targetCollection}' document '${spreadsheetId}'`
      );

      if (!docSnap || !docSnap.exists()) {
        throw new Error(`No site configuration document found in Firestore (${targetCollection}/${spreadsheetId})`);
      }

      const docData = docSnap.data();
      if (!docData) {
        throw new Error(`Site configuration document is empty`);
      }

      // Read sheetOrder array (of strings or object items) if present
      const rawSheetOrder = docData.sheetOrder || docData.sheet_order;
      let orderedNames: string[] = [];
      if (Array.isArray(rawSheetOrder)) {
        orderedNames = rawSheetOrder.map(item => {
          if (!item) return "";
          if (typeof item === 'string') return item.trim();
          if (typeof item === 'object') {
            const possibleKey = item.name || item.sheetName || item.tabName || item.title || item.sheet_name || item.tab_name;
            return possibleKey ? possibleKey.toString().trim() : "";
          }
          return "";
        }).filter(Boolean);
      }

      // If document pre-compiled config_json directly exists
      if (docData.config_json && typeof docData.config_json === 'object' && !Array.isArray(docData.config_json)) {
        const compiledData = docData.config_json as DynsiteData;
        if (orderedNames.length > 0 && compiledData.pages) {
          const sortedPages: Record<string, any> = {};
          const pageKeys = Object.keys(compiledData.pages);
          pageKeys.sort((a, b) => {
            const idxA = orderedNames.indexOf(a);
            const idxB = orderedNames.indexOf(b);
            if (idxA !== -1 && idxB !== -1) return idxA - idxB;
            if (idxA !== -1) return -1;
            if (idxB !== -1) return 1;
            return a.localeCompare(b);
          });
          pageKeys.forEach(k => {
            sortedPages[k] = compiledData.pages[k];
          });
          compiledData.pages = sortedPages;
        }
        return compiledData;
      }

      // Read serialized backup sheets
      let sheetsData: Record<string, any> = {};
      if (docData.data && typeof docData.data === 'object' && !Array.isArray(docData.data)) {
        sheetsData = docData.data;
      } else if (docData.sheets && typeof docData.sheets === 'object' && !Array.isArray(docData.sheets)) {
        sheetsData = docData.sheets;
      } else {
        // Filter out metadata keys from root level
        const EXCLUDED_KEYS = ['id', 'spreadsheetId', 'site_spreadsheetId', 'spreadsheet_id', 'updatedAt', 'updated_at', 'config_json', 'created_at', 'createdAt', 'data', 'sheetOrder', 'sheet_order'];
        Object.keys(docData).forEach(key => {
          if (!EXCLUDED_KEYS.includes(key)) {
            sheetsData[key] = docData[key];
          }
        });
      }

      // Deserialize each sheet to a standard list-of-lists structure (matrix grid)
      const deserializedSheets: Record<string, any[][]> = {};
      let hasSheets = false;
      
      Object.entries(sheetsData).forEach(([sheetName, serialized]) => {
        const matrix = deserializeBackupData(serialized);
        if (matrix && matrix.length > 0) {
          deserializedSheets[sheetName] = matrix;
          hasSheets = true;
        }
      });

      if (hasSheets) {
        console.log(`Successfully deserialized sheets: ${Object.keys(deserializedSheets).join(", ")}. Parsing to DynsiteData...`);
        return parseSpreadsheetToDynsiteData(deserializedSheets, orderedNames);
      }

      // Fallback if no sheets found to process
      return docData as DynsiteData;
    } catch (error) {
      console.error("Error fetching site configuration from Firestore:", error);
      throw error;
    }
  },

  async saveSiteDataToFirestore(spreadsheetId: string, data: DynsiteData): Promise<void> {
    const db = await getFirestoreDb();
    const { doc, setDoc } = await import("firebase/firestore");
    const docRef = doc(db, "site_configs", spreadsheetId);
    await setDoc(docRef, {
      spreadsheetId,
      site_spreadsheetId: spreadsheetId,
      config_json: data,
      updatedAt: new Date().toISOString()
    }, { merge: true });
  },

  async fetchTenantsFromFirestore(): Promise<any[]> {
    try {
      const db = await getFirestoreDb();
      const { collection, getDocs } = await import("firebase/firestore");

      const runWithTimeout = <T>(promise: Promise<T>, timeoutMs: number, errorMessage: string): Promise<T> => {
        let timeoutId: any;
        const timeoutPromise = new Promise<never>((_, reject) => {
          timeoutId = setTimeout(() => {
            reject(new Error(errorMessage));
          }, timeoutMs);
        });

        return Promise.race([promise, timeoutPromise]).finally(() => {
          clearTimeout(timeoutId);
        });
      };

      const snap = await runWithTimeout(
        getDocs(collection(db, "tenant_registry")),
        5000,
        "Tenant registry Firestore request timed out after 5 seconds"
      );

      const tenants: any[] = [];
      if (snap && snap.docs) {
        snap.forEach(d => {
          const data = d.data();
          tenants.push({ 
            id: d.id, 
            ...data,
            tenantName: data.site_Title || data.tenantName || data.name || 'Unnamed Tenant',
            site_Title: data.site_Title || data.tenantName || data.name || 'Unnamed Tenant',
            spreadsheetId: data.site_spreadsheetId || data.spreadsheetId || data.sheetId || '',
            site_spreadsheetId: data.site_spreadsheetId || data.spreadsheetId || data.sheetId || '',
            site_LastUpdateTimestamp: data.site_LastUpdateTimestamp || data.lastUpdateTimestamp || data.updatedAt || '',
            updatedAt: data.site_LastUpdateTimestamp || data.updatedAt || ''
          });
        });
      }
      return tenants;
    } catch (e: any) {
      if (e?.code === 'permission-denied' || e?.message?.includes('permissions')) {
        console.warn("[TenantRegistry] Firestore security rules warning or propagation delay. Falling back to local/spreadsheet registry.");
      } else {
        console.warn("[TenantRegistry] Could not fetch tenant registry from Firestore:", e?.message || e);
      }
      return [];
    }
  },

  async saveTenantToFirestore(tenant: any): Promise<void> {
    const db = await getFirestoreDb();
    const { doc, setDoc } = await import("firebase/firestore");
    const docRef = doc(db, "tenant_registry", tenant.id);
    const updateTime = tenant.site_LastUpdateTimestamp || tenant.updatedAt || new Date().toISOString();
    await setDoc(docRef, {
      ...tenant,
      site_Title: tenant.tenantName || tenant.site_Title || '',
      site_spreadsheetId: tenant.spreadsheetId || tenant.site_spreadsheetId || '',
      site_LastUpdateTimestamp: updateTime,
      updatedAt: updateTime
    }, { merge: true });
  },

  async deleteTenantFromFirestore(tenantId: string): Promise<void> {
    const db = await getFirestoreDb();
    const { doc, deleteDoc } = await import("firebase/firestore");
    await deleteDoc(doc(db, "tenant_registry", tenantId));
  }
};
