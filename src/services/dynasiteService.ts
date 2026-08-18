import { DynsiteData } from "../types";
import { createClient } from '@supabase/supabase-js';
import { firebaseService } from "./firebaseService";
import { resolveConfigValue, getMergedSettings, getDbProvider } from "../utils/configResolver";

let _supabaseClient: any = null;
function getSupabase() {
  if (_supabaseClient) return _supabaseClient;
  const url = resolveConfigValue('VITE_SUPABASE_URL');
  const key = resolveConfigValue('VITE_SUPABASE_ANON_KEY');
  if (url && key) {
    _supabaseClient = createClient(url, key);
  }
  return _supabaseClient;
}

export const dynsiteService = {
  processSiteData(rawData: DynsiteData): DynsiteData {
    const data = { ...rawData };
    if (!data.settings) {
      data.settings = {};
    }
    
    // Process Schema B for Settings and ThemeConfig tabs if they exist
    const configKeyNames = [
      'settings', '_settings', 'site_settings', 'sitesettings', 'form_settings', 'formsettings', 
      'forms', '_forms', 'formconfig', 'form_config', 'themeconfig', 'theme_config', 'theme', '_theme', 
      'config', '_config', 'setup', '_setup'
    ];
    const matchingSettingKeys = Object.keys(data.pages || {}).filter(
      key => configKeyNames.includes(key.toLowerCase().trim().replace(/^[_]/, ''))
    );

    if (data.pages && matchingSettingKeys.length > 0) {
      const processedSettings: Record<string, string> = { ...data.settings };
      const processedFormFields: any[] = [];
      const processedForms: Record<string, any> = { ...data.forms };
      
      let currentFormName: string | null = null;

      matchingSettingKeys.forEach(settingsKey => {
        const settingsPage = data.pages[settingsKey];
        if (!settingsPage || !Array.isArray(settingsPage.content)) return;

        settingsPage.content.forEach(item => {
          const rawType = (item.type ? item.type.toString() : '').trim().toLowerCase();
          const normType = rawType.replace(/[\s_-]+/g, '');
          const content = (item.content ? item.content.toString() : '').trim();
          
          // Support key-value properties directly if item has key/value properties
          const rawItem = item as any;
          if (rawItem.key && rawItem.value !== undefined) {
            const k = rawItem.key.toString().trim();
            const v = rawItem.value.toString().trim();
            processedSettings[k] = v;
            processedSettings[k.toLowerCase()] = v;
            processedSettings[k.toLowerCase().replace(/[\s#-]+/g, '_')] = v;
            processedSettings[k.toLowerCase().replace(/[\s_#-]+/g, '')] = v;
            return;
          }

          // Handle form block markers
          if (normType === 'formstart' || normType === 'startform' || normType === 'formbegin' || normType === 'beginform') {
            currentFormName = content || item.ctaLabel || item.ctaUrl || 'contact';
            const itemStyle = item.styleOverride || (item as any).style_override || (item as any)['style override'] || item.style || '';
            processedForms[currentFormName] = {
              id: currentFormName,
              title: item.ctaLabel || currentFormName,
              submitUrl: item.ctaUrl || '',
              style: itemStyle,
              fields: []
            };
            return;
          }
          
          if (normType === 'formend' || normType === 'endform' || normType === 'formfinish' || normType === 'finishform') {
            currentFormName = null;
            return;
          }

          // Config or theme key-value item
          if (normType === 'config' || normType === 'setting' || normType === 'theme' || content.startsWith('theme_') || content.startsWith('site_theme_')) {
            if (content) {
              const val = (item.ctaUrl || item.ctaLabel || rawItem.value || rawItem.override || "").toString().trim();
              processedSettings[content] = val;
              processedSettings[content.toLowerCase()] = val;
              processedSettings[content.toLowerCase().replace(/[\s#-]+/g, '_')] = val;
              processedSettings[content.toLowerCase().replace(/[\s_#-]+/g, '')] = val;
            }
          } else if (normType === 'formfield' || normType === 'field' || normType === 'input') {
            const itemStyle = item.styleOverride || (item as any).style_override || (item as any)['style override'] || item.style || '';
            // Backward compatibility check for legacy inline form declarations:
            if (content.toLowerCase().endsWith('form') && !currentFormName) {
              currentFormName = content;
              processedForms[currentFormName] = {
                id: currentFormName,
                title: item.ctaLabel || currentFormName,
                submitUrl: item.ctaUrl || '',
                style: itemStyle,
                fields: []
              };
              return;
            }

            const field: any = {
              label: content,
              type: item.ctaLabel || 'text',
              style: itemStyle,
              validFrom: item.validFrom,
              validTo: item.validTo
            };
            if (item.ctaUrl) {
              field.options = item.ctaUrl.split(',').map(s => s.trim());
            }
            
            if (currentFormName) {
              if (!processedForms[currentFormName]) {
                processedForms[currentFormName] = {
                  id: currentFormName,
                  title: currentFormName,
                  fields: []
                };
              }
              // Check if processedForms[currentFormName] is array (legacy) or object
              if (Array.isArray(processedForms[currentFormName])) {
                processedForms[currentFormName].push(field);
              } else {
                processedForms[currentFormName].fields.push(field);
              }
            } else {
              processedFormFields.push(field);
            }
          }
        });
      });
      
      data.settings = processedSettings;
      data.formFields = processedFormFields;
      data.forms = processedForms;
    }

    // Normalize items across all pages so styleOverride, ctaLabel, ctaUrl, etc. are always accessible
    if (data.pages) {
      Object.keys(data.pages).forEach(pageKey => {
        const page = data.pages[pageKey];
        if (page && Array.isArray(page.content)) {
          page.content = page.content.map((rawItem: any, index: number) => {
            const item = { ...rawItem };

            let rowNum = rawItem._spreadsheetRow || rawItem.rowIndex || rawItem.row_index || rawItem.rowNumber;
            if (!rowNum && typeof item.id === 'string' && /^row-(\d+)$/i.test(item.id)) {
              const match = item.id.match(/^row-(\d+)$/i);
              if (match) rowNum = parseInt(match[1], 10);
            }
            if (!rowNum) {
              rowNum = index + 2;
            }
            item._spreadsheetRow = rowNum;

            item.styleOverride = (
              item.styleOverride ||
              item.style_override ||
              item['style override'] ||
              item.style ||
              item.StyleOverride ||
              ''
            ).toString().trim();

            item.ctaLabel = (
              item.ctaLabel ||
              item.cta_label ||
              item['cta label'] ||
              item.ctaText ||
              item.cta_text ||
              item['cta text'] ||
              ''
            ).toString().trim();

            item.ctaUrl = (
              item.ctaUrl ||
              item.cta_url ||
              item['cta url'] ||
              ''
            ).toString().trim();

            item.imageUrl = (
              item.imageUrl ||
              item.image_url ||
              item['image url'] ||
              item.image ||
              ''
            ).toString().trim();

            const rawHotspotsVal = item.hotspots || item.hotspot || item.Hotspots || item.Hotspot || item.pins || item.Pins || item['hot spots'] || item['hot_spots'] || item.HotSpots || '';
            if (rawHotspotsVal) {
              item.hotspots = rawHotspotsVal;
            }

            return item;
          });
        }
      });
    }

    // Merge with site config / environment variables (overrides spreadsheet settings based on priority)
    data.settings = getMergedSettings(data.settings);

    return data;
  },

  async fetchGasSiteData(spreadsheetId: string, customGasUrl?: string, cacheParam?: string | null): Promise<DynsiteData> {
    const defaultGasUrl = resolveConfigValue('VITE_DYNSITE_GAS_URL');
    const gasUrl = customGasUrl || defaultGasUrl;
    if (!gasUrl) {
      throw new Error("VITE_DYNSITE_GAS_URL is not configured");
    }
    
    let url = `${gasUrl}?id=${spreadsheetId}`;
    const apiKey = resolveConfigValue('VITE_DYNSITE_API_KEY');
    if (apiKey) {
      url += `&key=${apiKey}`;
    }

    // Append ?cache= parameter if provided in URL params or via VITE_CACHE_DURATION Env variable
    const cacheDuration = resolveConfigValue('VITE_CACHE_DURATION');
    const activeCache = (cacheParam !== undefined && cacheParam !== null) ? cacheParam : cacheDuration;
    if (activeCache !== undefined && activeCache !== null) {
      url += `&cache=${activeCache}`;
    }

    const response = await fetch(url);
    if (!response.ok) {
      throw new Error("Failed to fetch Dynasite data from Google Apps Script");
    }
    const rawData = await response.json() as DynsiteData;
    const processed = this.processSiteData(rawData);
    processed._source = 'GAS';
    return processed;
  },

  async fetchSiteData(spreadsheetId: string, customGasUrl?: string, cacheParam?: string | null): Promise<DynsiteData> {
    const dbProvider = getDbProvider();
    
    if (dbProvider === 'FIREBASE') {
      try {
        const data = await firebaseService.fetchSiteDataFromFirestore(spreadsheetId);
        const processed = this.processSiteData(data);
        processed._source = 'Firestore';
        return processed;
      } catch (firestoreError: any) {
        console.warn("Firestore fetch failed, attempting backup fetch from Google Apps Script (GAS)...", firestoreError);
        const defaultGasUrl = resolveConfigValue('VITE_DYNSITE_GAS_URL');
        const gasUrl = customGasUrl || defaultGasUrl;
        if (gasUrl) {
          const processed = await this.fetchGasSiteData(spreadsheetId, customGasUrl, cacheParam);
          processed._firestoreError = firestoreError?.message || String(firestoreError);
          return processed;
        }
        throw firestoreError;
      }
    }

    const supabaseClient = getSupabase();
    if (dbProvider === 'SUPABASE' && supabaseClient) {
      try {
        const { data, error } = await supabaseClient
          .from('site_configs')
          .select('*')
          .eq('id', spreadsheetId)
          .single();
        
        if (error) throw error;
        const processed = this.processSiteData(data.config_json as DynsiteData);
        processed._source = 'Supabase';
        return processed;
      } catch (supabaseError: any) {
        console.warn("Supabase fetch failed, attempting backup fetch from Google Apps Script (GAS)...", supabaseError);
        const defaultGasUrl = resolveConfigValue('VITE_DYNSITE_GAS_URL');
        const gasUrl = customGasUrl || defaultGasUrl;
        if (gasUrl) {
          const processed = await this.fetchGasSiteData(spreadsheetId, customGasUrl, cacheParam);
          processed._supabaseError = supabaseError?.message || String(supabaseError);
          return processed;
        }
        throw supabaseError;
      }
    }

    return this.fetchGasSiteData(spreadsheetId, customGasUrl, cacheParam);
  },

  async submitForm(data: Record<string, any>, customFormGasUrl?: string, formId?: string): Promise<{ success: boolean }> {
    const dbProvider = getDbProvider();
    const supabaseClient = getSupabase();

    if (dbProvider === 'SUPABASE' && supabaseClient) {
      const { error } = await supabaseClient
        .from('form_responses')
        .insert([{ 
          form_id: formId, 
          payload: data,
          created_at: new Date().toISOString()
        }]);
      
      if (error) throw error;
      return { success: true };
    }

    const defaultFormGasUrl = resolveConfigValue('VITE_DYNSITE_FORM_GAS_URL');
    const formGasUrl = customFormGasUrl || defaultFormGasUrl;
    if (!formGasUrl) {
      throw new Error("VITE_DYNSITE_FORM_GAS_URL is not configured");
    }

    const payload = { ...data };
    if (formId) payload.form_id = formId;

    console.log("Submitting form to:", formGasUrl, "Payload:", payload);

    const response = await fetch(formGasUrl, {
      method: "POST",
      headers: {
        "Content-Type": "text/plain;charset=utf-8",
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error(`HTTP Error: ${response.status}`);
    }

    try {
      const result = await response.json();
      if (result && result.error) {
        throw new Error(result.error);
      }
      return result || { success: true };
    } catch (e: any) {
      if (e?.message && !e.message.includes('JSON')) {
        throw e;
      }
      return { success: true };
    }
  }
};
