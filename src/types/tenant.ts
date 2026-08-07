export type DataSourceType = 'SPREADSHEET' | 'FIREBASE';

export interface TenantRecord {
  id: string;                    // Unique tenant identifier or slug (e.g. 'acme-corp')
  tenantName: string;            // Display Name (mapped from site_Title)
  tenantUrl: string;             // Hostname, URL, domain, or query parameter (e.g. 'acme.com', 'acme', 'tenant=acme')
  spreadsheetId: string;         // Tenant Spreadsheet ID (site_spreadsheetId, used as Document ID in site_configs)
  site_Title?: string;           // Column alias for tenant name
  site_spreadsheetId?: string;   // Column alias for tenant spreadsheet source / doc ID in site_configs
  site_VercelURL?: string;       // Column alias for tenant Vercel/live site URL
  dataSource: DataSourceType;    // 'SPREADSHEET' (or GAS) vs 'FIREBASE' (or Firestore)
  validFrom?: string;            // Validity Start Date (YYYY-MM-DD or ISO string)
  validTo?: string;              // Validity End Date (YYYY-MM-DD or ISO string)
  active?: boolean;              // Active status flag
  description?: string;          // Optional tenant description / notes
  createdAt?: string;            // Creation timestamp
  updatedAt?: string;            // Last updated timestamp
}

export interface TenantSyncResult {
  success: boolean;
  message: string;
  timestamp: string;
  source: string;
  target: string;
  details?: any;
}
