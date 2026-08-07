/**
 * ============================================================================
 * DYNSITE SCRIPT 1: CONTENT FETCHER (Deploy as Web App)
 * ============================================================================
 * 
 * 1. Open your "Content Spreadsheet".
 * 2. Go to Extensions > Apps Script.
 * 3. Delete any existing code and paste THIS block.
 * 4. Go to Project Settings (Gear Icon) > Script Properties.
 * 5. Add a property: 
 *    - Property: DYNSITE_SPREADSHEET_ID
 *    - Value: [Your Content Spreadsheet ID]
 * 6. Add a property:
 *    - Property: DYNSITE_API_KEY
 *    - Value: [A secret key of your choice]
 * 7. Click "Deploy" > "New Deployment".
 * 7. Select "Web App".
 * 8. Set "Who has access" to "Anyone".
 * 9. Copy the Web App URL and set it as VITE_DYNSITE_GAS_URL in your app.
 */

function doGet(e) {
  const scriptProperties = PropertiesService.getScriptProperties();
  const spreadsheetId = e.parameter.id || scriptProperties.getProperty('DYNSITE_SPREADSHEET_ID');
  const apiKey = scriptProperties.getProperty('DYNSITE_API_KEY');
  
  // 1. API Key Check
  if (apiKey && e.parameter.key !== apiKey) {
    return createJsonResponse({ error: "Unauthorized: Invalid API Key" });
  }

  if (!spreadsheetId) {
    return createJsonResponse({ error: "No Spreadsheet ID provided. Set DYNSITE_SPREADSHEET_ID in Script Properties." });
  }

  // 2. Caching Layer
  const cache = CacheService.getScriptCache();
  const cacheKey = `site_data_${spreadsheetId}`;
  
  // Parse cache duration parameter, defaulting to 1800 seconds. Set ?cache=0 to bypass/refresh.
  const cacheParam = e.parameter.cache;
  const cacheDuration = (cacheParam !== undefined && !isNaN(parseInt(cacheParam, 10))) 
    ? parseInt(cacheParam, 10) 
    : 1800;

  if (cacheDuration > 0) {
    const cachedData = cache.get(cacheKey);
    if (cachedData) {
      return createJsonResponse(JSON.parse(cachedData));
    }
  }

  try {
    const ss = SpreadsheetApp.openById(spreadsheetId);
    const sheets = ss.getSheets();
    const dynsiteData = {
      pages: {},
      settings: {},
      formFields: [],
      homePage: "Home"
    };

    sheets.forEach(sheet => {
      const name = sheet.getName();
      const data = sheet.getDataRange().getValues();
      if (data.length === 0) return;

      // SCHEMA A: Key-Value (Settings & Form Fields)
      if (data[0][0] === "key" && data[0][1] === "value") {
        let currentFormName = null;
        const headers = data[0].map(h => h ? h.toString().toLowerCase() : "");
        dynsiteData.forms = {};
        
        for (let i = 1; i < data.length; i++) {
          const key = data[i][0];
          const value = data[i][1];
          const keyStr = key ? key.toString().trim() : "";
          const valueStr = value ? value.toString().trim() : "";
          if (!keyStr && !valueStr) continue;

          if (keyStr.toLowerCase().startsWith("userform")) {
            const parts = keyStr.split(":");
            currentFormName = parts.length > 1 ? parts[1].trim() : "default";
            dynsiteData.forms[currentFormName] = [];
            continue;
          }

          if (currentFormName) {
            if (keyStr) {
              const field = { label: keyStr };
              const typeIdx = headers.indexOf('type');
              const optionsIdx = headers.indexOf('options');
              const validFromIdx = headers.indexOf('valid_from');
              const validToIdx = headers.indexOf('valid_to');

              if (typeIdx !== -1 && data[i][typeIdx]) field.type = data[i][typeIdx].toString().trim();
              if (optionsIdx !== -1 && data[i][optionsIdx]) field.options = data[i][optionsIdx].toString().split(',').map(o => o.trim());
              if (validFromIdx !== -1 && data[i][validFromIdx]) {
                const d = new Date(data[i][validFromIdx]);
                if (!isNaN(d.getTime())) field.validFrom = d.toISOString();
              }
              if (validToIdx !== -1 && data[i][validToIdx]) {
                const d = new Date(data[i][validToIdx]);
                if (!isNaN(d.getTime())) field.validTo = d.toISOString();
              }
              
              dynsiteData.forms[currentFormName].push(field);
              // Maintain legacy support for the first form found
              if (dynsiteData.formFields.length === 0 || currentFormName === "default") {
                dynsiteData.formFields.push(field);
              }
            }
          } else {
            if (keyStr) dynsiteData.settings[keyStr] = valueStr;
          }
        }
        // Add to pages so it appears in Nav, even if it's a settings sheet
        dynsiteData.pages[name] = { 
          header: { 
            siteName: dynsiteData.settings.site_name || "", 
            pageTitle: name, 
            description: dynsiteData.settings.description || "", 
            logoUrl: dynsiteData.settings.logo_url || "",
            validFrom: dynsiteData.settings.valid_from || "",
            validTo: dynsiteData.settings.valid_to || ""
          }, 
          content: [], 
          sheetName: name 
        };
        return;
      }

      // SCHEMA C: Tenant Registry / Tabular Sheet Detection
      const row0Lower = (data[0] || []).map(function(h) { return h ? h.toString().trim().toLowerCase().replace(/[^a-z0-9]/g, '') : ""; });
      const isAdminSheet = name.toLowerCase() === 'admin';
      const isTenantHeader = row0Lower.some(function(h) {
        return ['sitetitle', 'site_title', 'tenantname', 'tenant_name', 'sitespreadsheetid', 'site_spreadsheetid', 'spreadsheetid', 'sheetid', 'tenanturl', 'slug', 'datasource', 'data_source'].indexOf(h) !== -1;
      });
      const hasTypeHeader = data.slice(0, Math.min(data.length, 12)).some(function(r) {
        return r && r[0] && r[0].toString().trim().toLowerCase() === "type";
      });

      if (isAdminSheet || isTenantHeader || (!hasTypeHeader && data[0] && data[0][0] && data[0][0].toString().trim().toLowerCase() !== "key")) {
        var rowHeaders = (data[0] || []).map(function(h) { return h ? h.toString().trim() : ""; });
        var rows = [];
        if (!dynsiteData.sheets) dynsiteData.sheets = {};
        if (!dynsiteData.tenants) dynsiteData.tenants = [];

        for (var trIdx = 1; trIdx < data.length; trIdx++) {
          var rowData = data[trIdx];
          if (!rowData || rowData.length === 0) continue;
          var rowObj = {};
          var hasVal = false;
          rowHeaders.forEach(function(h, hIdx) {
            var val = rowData[hIdx] !== undefined && rowData[hIdx] !== null ? rowData[hIdx].toString().trim() : "";
            if (val) {
              hasVal = true;
              if (h) rowObj[h] = val;
            }
          });
          if (hasVal) {
            rows.push(rowObj);
            if (isAdminSheet || isTenantHeader || rowObj.site_Title || rowObj.site_spreadsheetId || rowObj.tenantName || rowObj.spreadsheetId) {
              dynsiteData.tenants.push(rowObj);
            }
          }
        }

        dynsiteData.sheets[name] = rows;
        dynsiteData.pages[name] = {
          header: {
            siteName: name,
            pageTitle: name,
            description: "Tenant Registry Sheet",
            logoUrl: "",
            theme: "light"
          },
          content: rows.map(function(r) {
            return {
              type: "tenant",
              content: r.site_Title || r.siteTitle || r.tenantName || r.name || "",
              ctaUrl: r.site_spreadsheetId || r.siteSpreadsheetId || r.spreadsheetId || r.sheetId || "",
              ctaLabel: r.tenantUrl || r.tenant_url || r.url || r.slug || "",
              tags: r.dataSource || r.data_source || r.source || "SPREADSHEET",
              validFrom: r.validFrom || r.valid_from || "",
              validTo: r.validTo || r.valid_to || "",
              description: r.description || r.desc || ""
            };
          }),
          sheetName: name
        };
        return;
      }
      
      // SCHEMA B: Content Page (Dynamic Header & Layout Detection)
      let headerRowIndex = -1;
      for (let i = 0; i < Math.min(data.length, 12); i++) {
        if (data[i] && data[i][0] && data[i][0].toString().trim().toLowerCase() === "type") {
          headerRowIndex = i;
          break;
        }
      }
      if (headerRowIndex === -1) {
        headerRowIndex = data.length > 6 ? 6 : 0;
      }

      const header = {
        siteName: "",
        pageTitle: "",
        description: "",
        logoUrl: "",
        validFrom: null,
        validTo: null,
        theme: "light"
      };

      // 1. Dynamic metadata extraction with robust error catching
      for (let i = 0; i < headerRowIndex; i++) {
        const row = data[i];
        if (!row || row.length === 0) continue;
        const rawKey = row[0] ? row[0].toString().trim() : "";
        const rawVal = row[1] ? row[1].toString().trim() : "";
        const lowerKey = rawKey.toLowerCase();

        try {
          if (lowerKey === "site name") header.siteName = rawVal;
          else if (lowerKey === "page title") header.pageTitle = rawVal;
          else if (lowerKey === "description") header.description = rawVal;
          else if (lowerKey === "logo url") header.logoUrl = rawVal;
          else if (lowerKey === "valid from") {
            header.validFrom = rawVal && !isNaN(new Date(rawVal).getTime()) ? new Date(rawVal).toISOString() : null;
          }
          else if (lowerKey === "valid to") {
            header.validTo = rawVal && !isNaN(new Date(rawVal).getTime()) ? new Date(rawVal).toISOString() : null;
          }
          else if (lowerKey === "theme") {
            const accepted = ["light", "dark", "slate", "retro", "warm", "cream"];
            if (rawVal && !accepted.includes(rawVal.toLowerCase())) {
              Logger.log(`Warning row ${i + 1}: Unknown theme "${rawVal}". Defaulting to "light". Accepted themes are: ${accepted.join(", ")}`);
            }
            header.theme = rawVal ? rawVal.toLowerCase() : "light";
          }
        } catch (mErr) {
          throw new Error(`Failed to parse metadata row ${i + 1} (${rawKey}): ${mErr.message}`);
        }
      }

      // Legacy key-value position fallback if labeled headers weren't matches
      if (!header.siteName) header.siteName = data[0] ? (data[0][1] ? data[0][1].toString() : data[0][0].toString()) : "";
      if (!header.pageTitle) header.pageTitle = data[1] ? (data[1][1] ? data[1][1].toString() : data[1][0].toString()) : "";
      if (!header.description) header.description = data[2] ? (data[2][1] ? data[2][1].toString() : data[2][0].toString()) : "";
      if (!header.logoUrl) header.logoUrl = data[3] ? (data[3][1] ? data[3][1].toString() : data[3][0].toString()) : "";

      // 2. Identify and validate content column indexes
      const targetHeaderRow = data[headerRowIndex] || [];
      const headers = targetHeaderRow.map(h => h ? h.toString().trim().toLowerCase() : "");
      
      const colIndices = {
        type: headers.indexOf("type"),
        content: headers.indexOf("content"),
        imageUrl: headers.indexOf("image url"),
        ctaLabel: headers.indexOf("cta label"),
        ctaUrl: headers.indexOf("cta url"),
        tags: headers.indexOf("tags"),
        rating: headers.indexOf("rating"),
        validFrom: headers.indexOf("valid from"),
        validTo: headers.indexOf("valid to"),
        styleOverride: headers.indexOf("style override") !== -1 ? headers.indexOf("style override") : headers.indexOf("style")
      };

      // If headers aren't matching text patterns, fallback to legacy indices
      if (colIndices.type === -1) colIndices.type = 0;
      if (colIndices.content === -1) colIndices.content = 1;
      if (colIndices.imageUrl === -1) colIndices.imageUrl = 2;
      if (colIndices.ctaLabel === -1) colIndices.ctaLabel = 3;
      if (colIndices.ctaUrl === -1) colIndices.ctaUrl = 4;
      if (colIndices.tags === -1) colIndices.tags = 5;
      if (colIndices.rating === -1) colIndices.rating = 6;
      if (colIndices.validFrom === -1) colIndices.validFrom = 7;
      if (colIndices.validTo === -1) colIndices.validTo = 8;
      if (colIndices.styleOverride === -1) colIndices.styleOverride = 9; // Column J fallback

      const content = [];
      for (let i = headerRowIndex + 1; i < data.length; i++) {
        const row = data[i];
        if (!row || !row[colIndices.type]) continue;

        try {
          const typeVal = row[colIndices.type].toString().trim();
          const contentVal = row[colIndices.content] ? row[colIndices.content].toString() : "";
          const imgVal = row[colIndices.imageUrl] ? row[colIndices.imageUrl].toString().trim() : "";
          const ctaL = row[colIndices.ctaLabel] ? row[colIndices.ctaLabel].toString().trim() : "";
          const ctaU = row[colIndices.ctaUrl] ? row[colIndices.ctaUrl].toString().trim() : "";
          const tagsVal = row[colIndices.tags] ? row[colIndices.tags].toString().split(',').map(t => t.trim()) : [];
          const sOverride = row[colIndices.styleOverride] ? row[colIndices.styleOverride].toString().trim() : undefined;

          let parsedRating = 0;
          if (row[colIndices.rating] !== undefined && row[colIndices.rating] !== "") {
            parsedRating = parseFloat(row[colIndices.rating]);
            if (isNaN(parsedRating)) parsedRating = 0;
          }

          let parsedValidFrom = null;
          if (row[colIndices.validFrom]) {
            const d = new Date(row[colIndices.validFrom]);
            parsedValidFrom = isNaN(d.getTime()) ? null : d.toISOString();
          }

          let parsedValidTo = null;
          if (row[colIndices.validTo]) {
            const d = new Date(row[colIndices.validTo]);
            parsedValidTo = isNaN(d.getTime()) ? null : d.toISOString();
          }

          content.push({
            id: `row-${i}`,
            type: typeVal,
            content: contentVal,
            imageUrl: imgVal,
            ctaLabel: ctaL,
            ctaUrl: ctaU,
            tags: tagsVal,
            rating: parsedRating,
            validFrom: parsedValidFrom,
            validTo: parsedValidTo,
            styleOverride: sOverride || undefined
          });
        } catch (rErr) {
          throw new Error(`Error parsing content row ${i + 1}: ${rErr.message}`);
        }
      }

      dynsiteData.pages[name] = { header, content, sheetName: name };
    });

    // Save to cache if cacheDuration > 0
    if (cacheDuration > 0) {
      cache.put(cacheKey, JSON.stringify(dynsiteData), cacheDuration);
    }

    return createJsonResponse(dynsiteData);
  } catch (err) {
    return createJsonResponse({ error: err.message });
  }
}

/**
 * ============================================================================
 * DYNSITE SCRIPT 2: FORM SUBMITTER (Deploy as Web App)
 * ============================================================================
 * 
 * 1. Open your "Form Responses Spreadsheet".
 * 2. Go to Extensions > Apps Script.
 * 3. Delete any existing code and paste THIS block.
 * 4. Go to Project Settings (Gear Icon) > Script Properties.
 * 5. Add a property: 
 *    - Property: DYNSITE_FORM_SPREADSHEET_ID
 *    - Value: [Your Form Spreadsheet ID]
 * 6. Click "Deploy" > "New Deployment".
 * 7. Select "Web App".
 * 8. Set "Who has access" to "Anyone".
 * 9. Copy the Web App URL and set it as VITE_DYNSITE_FORM_GAS_URL in your app.
 */

function doPost(e) {
  const payload = JSON.parse(e.postData.contents);
  
  // 1. Honeypot check (Anti-Spam)
  if (payload.website_url) {
    return createJsonResponse({ success: true, message: "Spam detected" });
  }

  const spreadsheetId = payload.form_id || PropertiesService.getScriptProperties().getProperty('DYNSITE_FORM_SPREADSHEET_ID');
  
  if (!spreadsheetId) {
    return createJsonResponse({ error: "Form Spreadsheet ID not configured. Set DYNSITE_FORM_SPREADSHEET_ID in Script Properties or pass form_id in payload." });
  }

  try {
    const ss = SpreadsheetApp.openById(spreadsheetId);
    const sheet = ss.getSheets()[0]; 
    const headers = sheet.getDataRange().getValues()[0] || [];
    
    // 2. Basic Validation
    const emailKey = Object.keys(payload).find(k => k.toLowerCase().includes('email'));
    if (emailKey && payload[emailKey] && !payload[emailKey].includes('@')) {
      return createJsonResponse({ error: "Invalid email address" });
    }
    
    // Auto-initialize headers if sheet is empty
    if (headers.length === 0 || (headers.length === 1 && headers[0] === "")) {
      const keys = Object.keys(payload);
      keys.unshift("Timestamp");
      sheet.appendRow(keys);
    }

    const currentHeaders = sheet.getDataRange().getValues()[0];
    const newRow = currentHeaders.map(header => {
      if (header === "Timestamp") return new Date();
      return payload[header] || "";
    });

    sheet.appendRow(newRow);
    return createJsonResponse({ success: true });
  } catch (err) {
    return createJsonResponse({ error: err.message });
  }
}

/**
 * Helper to create JSON response
 */
function createJsonResponse(data) {
  return ContentService.createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}
