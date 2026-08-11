export type DataSourceType = 'SPREADSHEET' | 'FIREBASE';

export interface TenantRecord {
  id: string;                    // Unique tenant identifier or slug (e.g. 'acme-corp')
  site_Number?: string | number; // Tenant Number (from site_Number)
  tenantName: string;            // Display Name (mapped from site_Title)
  tenantUrl: string;             // Hostname, URL, domain, or query parameter (e.g. 'acme.com', 'acme', 'tenant=acme')
  spreadsheetId: string;         // Tenant Spreadsheet ID (site_spreadsheetId, used as Document ID in site_configs)
  site_Title?: string;           // Column alias for tenant name
  site_spreadsheetName?: string; // Column alias for tenant spreadsheet name
  spreadsheetName?: string;      // Alias for tenant spreadsheet name
  site_spreadsheetId?: string;   // Column alias for tenant spreadsheet source / doc ID in site_configs
  site_VercelURL?: string;       // Column alias for tenant Vercel/live site URL
  site_Description?: string;     // Column alias for tenant description
  site_VITE_GA_MEASUREMENT_ID?: string; // Column alias for Google Analytics Measurement ID
  gaMeasurementId?: string;      // Alias for GA Measurement ID
  site_gasScriptExecURL?: string; // Column alias for GAS script execution URL
  gasScriptExecURL?: string;      // Alias for GAS script execution URL
  site_VITE_DYNSITE_FORM_SPREADSHEET_ID?: string; // Column alias for form spreadsheet ID
  formSpreadsheetId?: string;                      // Alias for form spreadsheet ID
  site_formSpreadsheetId?: string;                 // Alias for form spreadsheet ID
  site_VITE_DYNSITE_FORM_GAS_URL?: string;        // Column alias for form GAS URL
  formGasUrl?: string;                             // Alias for form GAS URL
  site_formGasUrl?: string;                        // Alias for form GAS URL
  site_VITE_FIREBASE_PROJECT_ID?: string;          // Column alias for Firebase Project ID
  firebaseProjectId?: string;                       // Alias for Firebase Project ID
  site_VITE_FIREBASE_APP_ID?: string;              // Column alias for Firebase App ID
  firebaseAppId?: string;                          // Alias for Firebase App ID
  site_VITE_FIREBASE_API_KEY?: string;             // Column alias for Firebase API Key
  firebaseApiKey?: string;                         // Alias for Firebase API Key
  site_VITE_FIREBASE_AUTH_DOMAIN?: string;         // Column alias for Firebase Auth Domain
  firebaseAuthDomain?: string;                     // Alias for Firebase Auth Domain
  site_VITE_FIREBASE_STORAGE_BUCKET?: string;      // Column alias for Firebase Storage Bucket
  firebaseStorageBucket?: string;                  // Alias for Firebase Storage Bucket
  site_VITE_FIREBASE_MESSAGING_SENDER_ID?: string;  // Column alias for Firebase Messaging Sender ID
  firebaseMessagingSenderId?: string;              // Alias for Firebase Messaging Sender ID
  site_DataSource?: string;      // Column alias for tenant data source (e.g. 'GAS' / 'SPREADSHEET' vs 'FIRESTORE' / 'FIREBASE')
  dataSource: DataSourceType;    // 'SPREADSHEET' (or GAS) vs 'FIREBASE' (or Firestore)
  validFrom?: string;            // Validity Start Date (YYYY-MM-DD or ISO string)
  validTo?: string;              // Validity End Date (YYYY-MM-DD or ISO string)
  active?: boolean;              // Active status flag
  description?: string;          // Optional tenant description / notes
  createdAt?: string;            // Creation timestamp
  updatedAt?: string;            // Last updated timestamp
  site_LastUpdateTimestamp?: string; // Column alias for last update time and date
}

export interface TenantSyncResult {
  success: boolean;
  message: string;
  timestamp: string;
  source: string;
  target: string;
  details?: any;
}
