import { DynsiteData } from '../types';
import firebaseAppletConfig from '../../firebase-applet-config.json';

let siteConfigJson: Record<string, any> = {};

try {
  const configStr = import.meta.env.VITE_SITE_CONFIG;
  if (configStr) {
    // Attempt to parse the environment variable. It can be a JSON string of a config object.
    siteConfigJson = JSON.parse(configStr);
  }
} catch (error) {
  console.error("Failed to parse VITE_SITE_CONFIG environment variable as JSON:", error);
}

/**
 * Helper to retrieve a value from a dictionary with case-insensitivity, space/underscore flexibility, and VITE_ prefix fallback.
 */
function getValueFromSource(source: Record<string, any> | undefined | null, key: string): any {
  if (!source || typeof source !== 'object') return undefined;

  // Try exact key match
  if (source[key] !== undefined) return source[key];

  // Try VITE_ prefix fallback
  const hasVite = key.toUpperCase().startsWith('VITE_');
  const keyWithVite = hasVite ? key : `VITE_${key}`;
  const keyWithoutVite = hasVite ? key.substring(5) : key;

  if (source[keyWithVite] !== undefined) return source[keyWithVite];
  if (source[keyWithoutVite] !== undefined) return source[keyWithoutVite];

  // Try case-insensitive and space/underscore/hyphen-insensitive lookup
  const normalize = (s: string) => s.toLowerCase().replace(/[\s_#-]+/g, '');
  const normKey = normalize(key);
  const normKeyWithVite = normalize(keyWithVite);
  const normKeyWithoutVite = normalize(keyWithoutVite);

  const keys = Object.keys(source);
  for (const k of keys) {
    const kNorm = normalize(k);
    if (kNorm === normKey || kNorm === normKeyWithVite || kNorm === normKeyWithoutVite) {
      return source[k];
    }
  }

  return undefined;
}

/**
 * Resolves a setting from a settings object using a list of key aliases.
 * Supports case-insensitive, space-insensitive, and underscore-insensitive matching.
 */
export function getSettingValue(
  settings: Record<string, any> | undefined | null,
  keys: string | string[],
  defaultValue: string = ""
): string {
  if (!settings || typeof settings !== 'object') return defaultValue;

  const keyList = Array.isArray(keys) ? keys : [keys];
  
  for (const targetKey of keyList) {
    const val = getValueFromSource(settings, targetKey);
    if (val !== undefined && val !== null && String(val).trim() !== "") {
      return String(val).trim();
    }
  }

  return defaultValue;
}

/**
 * Resolves configuration values according to the specified priority rule:
 * 1. VITE_SITE_CONFIG (JSON payload)
 * 2. Vercel / process environment variables (import.meta.env)
 * 3. Spreadsheet settings
 */
export function resolveConfigValue<T = any>(
  key: string,
  spreadsheetSettings?: Record<string, string> | null,
  defaultValue?: T
): T | any {
  // 1. Highest Priority: VITE_SITE_CONFIG
  const siteConfigVal = getValueFromSource(siteConfigJson, key);
  if (siteConfigVal !== undefined) return siteConfigVal;

  // 2. Second Priority: Individual Vercel/process environment variables (import.meta.env)
  const envVal = getValueFromSource(import.meta.env, key);
  if (envVal !== undefined) return envVal;

  // 3. Third Priority: Spreadsheet Settings
  if (spreadsheetSettings) {
    const sheetVal = getValueFromSource(spreadsheetSettings, key);
    if (sheetVal !== undefined) return sheetVal;
  }

  return defaultValue;
}

/**
 * Merges all configuration and settings into a single key-value dictionary, 
 * applying the correct priority rules. This ensures downstream components
 * accessing siteData.settings automatically receive the correctly resolved configurations.
 */
export function getMergedSettings(spreadsheetSettings?: Record<string, string> | null): Record<string, string> {
  const merged: Record<string, string> = {};

  // Initialize with spreadsheet settings if present (lowest priority)
  if (spreadsheetSettings) {
    Object.entries(spreadsheetSettings).forEach(([k, v]) => {
      merged[k] = v;
    });
  }

  // Overlay normal environment variables (second priority)
  Object.keys(import.meta.env).forEach(envKey => {
    if (envKey.startsWith('VITE_')) {
      const cleanKey = envKey.substring(5).toLowerCase(); // e.g. "tagline" from "VITE_TAGLINE"
      const val = import.meta.env[envKey];
      if (val !== undefined && typeof val === 'string') {
        merged[cleanKey] = val;
        merged[envKey] = val; // Keep VITE_ prefix as well
      }
    }
  });

  // Overlay VITE_SITE_CONFIG variables (highest priority)
  Object.entries(siteConfigJson).forEach(([configKey, val]) => {
    if (val !== undefined) {
      const stringVal = typeof val === 'object' ? JSON.stringify(val) : String(val);
      merged[configKey] = stringVal;
      
      const cleanKey = configKey.startsWith('VITE_') ? configKey.substring(5).toLowerCase() : configKey.toLowerCase();
      merged[cleanKey] = stringVal;

      if (!configKey.startsWith('VITE_')) {
        merged[`VITE_${configKey.toUpperCase()}`] = stringVal;
      }
    }
  });

  return merged;
}

/**
 * Gets the active database provider, resolving priority and falling back to FIREBASE
 * if config is present, otherwise defaulting to GAS.
 */
export function getDbProvider(): string {
  const provider = resolveConfigValue('VITE_DB_PROVIDER');
  if (provider) return String(provider).toUpperCase();

  if (firebaseAppletConfig && firebaseAppletConfig.projectId) {
    return 'FIREBASE';
  }
  return 'GAS';
}

/**
 * Dynamically determines if the current configuration satisfies the provider's requirements.
 * Cloud databases (FIREBASE, SUPABASE) require a spreadsheetId. Google Apps Script requires both spreadsheetId and gasUrl.
 */
export function isDbConfigValid(provider: string, spreadsheetId?: string | null, gasUrl?: string | null): boolean {
  if (!spreadsheetId) return false;
  
  const cloudProviders = ['FIREBASE', 'SUPABASE'];
  if (cloudProviders.includes(provider.toUpperCase())) {
    return true;
  }
  return !!gasUrl;
}

/**
 * Dynamically resolves and builds the Firebase configuration object using prioritized settings,
 * with fallback to the bootstrapped JSON configuration file.
 */
export function getFirebaseConfig() {
  try {
    const apiKey = resolveConfigValue('VITE_FIREBASE_API_KEY');
    const projectId = resolveConfigValue('VITE_FIREBASE_PROJECT_ID');
    const appId = resolveConfigValue('VITE_FIREBASE_APP_ID');
    const authDomain = resolveConfigValue('VITE_FIREBASE_AUTH_DOMAIN');
    const dbId = resolveConfigValue('VITE_FIREBASE_FIRESTORE_DB_ID');

    if (apiKey && projectId) {
      return {
        apiKey,
        authDomain,
        projectId,
        appId,
        firestoreDatabaseId: dbId,
      };
    }
  } catch (e) {
    console.debug("Failed to read Firebase config env/site vars, falling back to JSON config.");
  }

  return {
    projectId: firebaseAppletConfig.projectId,
    appId: firebaseAppletConfig.appId,
    apiKey: firebaseAppletConfig.apiKey,
    authDomain: firebaseAppletConfig.authDomain,
    firestoreDatabaseId: firebaseAppletConfig.firestoreDatabaseId,
    storageBucket: firebaseAppletConfig.storageBucket,
    messagingSenderId: firebaseAppletConfig.messagingSenderId,
  };
}

/**
 * Returns a human-friendly name/label of a given database provider (e.g. "Firestore", "Supabase", "GAS")
 */
export function getProviderFriendlyName(provider: string): string {
  const p = provider.toUpperCase();
  if (p === 'FIREBASE') return 'Firestore';
  if (p === 'SUPABASE') return 'Supabase';
  return p;
}

/**
 * Checks for provider-specific fetch error flags in fetched DynsiteData
 */
export function getProviderError(data: DynsiteData, provider: string): string | null {
  const p = provider.toUpperCase();
  if (p === 'FIREBASE' && data._firestoreError) {
    return `[Firestore Failure] ${data._firestoreError}`;
  }
  if (p === 'SUPABASE' && data._supabaseError) {
    return `[Supabase Failure] ${data._supabaseError}`;
  }
  return null;
}

/**
 * Obscures a spreadsheet ID or sensitive database key for safe logging (e.g. 1WFH...Pczw0)
 */
export function maskSpreadsheetId(id?: string | null): string {
  if (!id) return '';
  const str = String(id).trim();
  if (str.length <= 10) return '***';
  return `${str.slice(0, 4)}...${str.slice(-4)}`;
}
