import React from 'react';
import { 
  Edit2, 
  Trash2, 
  Database, 
  FileSpreadsheet, 
  ExternalLink, 
  Eye,
  Copy, 
  RefreshCw,
  Clock,
  AlertCircle,
  CheckCircle2,
  Check
} from 'lucide-react';
import { TenantRecord } from '../../types/tenant';

interface TenantTableProps {
  tenants: TenantRecord[];
  activeTenantId?: string;
  syncingTenantId: string | null;
  syncDirection: 'SPREADSHEET_TO_FIREBASE' | 'FIREBASE_TO_SPREADSHEET' | null;
  copiedId: string | null;
  onSelectTenant?: (tenant: TenantRecord) => void;
  onEditTenant: (tenant: TenantRecord) => void;
  onDeleteTenant: (tenant: TenantRecord) => void;
  onToggleDataSource?: (tenant: TenantRecord) => void;
  onCopySpreadsheetToFirebase: (tenant: TenantRecord) => void;
  onCopyFirebaseToSpreadsheet: (tenant: TenantRecord) => void;
  onCopyText: (text: string, id: string) => void;
  getValidityBadge: (tenant: TenantRecord) => React.ReactNode;
}

/**
 * Direct Link mode: Opens the exact tenant.url in a new browser tab (target="_blank").
 */
export const getDirectTenantUrl = (tenant: TenantRecord): string => {
  const url = tenant.tenantUrl || tenant.site_VercelURL || '';
  if (!url) return '#';
  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url;
  }
  if (url.startsWith('?')) {
    return `${window.location.origin}${window.location.pathname}${url}`;
  }
  if (url.includes('.')) {
    return `https://${url}`;
  }
  return `https://${url}`;
};

/**
 * Fallback / Preview mode: Converts the link to use a ?tenant=code query parameter so you can preview any tenant inside the current app directly.
 */
export const getPreviewTenantUrl = (tenant: TenantRecord): string => {
  const code = String(tenant.id || tenant.site_Number || tenant.tenantUrl || 'default');
  const newParams = new URLSearchParams(window.location.search);
  newParams.set('tenant', code);
  return `${window.location.origin}${window.location.pathname}?${newParams.toString()}`;
};

export const TenantTable: React.FC<TenantTableProps> = ({
  tenants,
  activeTenantId,
  syncingTenantId,
  syncDirection,
  copiedId,
  onSelectTenant,
  onEditTenant,
  onDeleteTenant,
  onToggleDataSource,
  onCopySpreadsheetToFirebase,
  onCopyFirebaseToSpreadsheet,
  onCopyText,
  getValidityBadge
}) => {
  if (tenants.length === 0) {
    return (
      <div className="p-12 text-center text-slate-400">
        <p className="font-medium">No tenants match your search filter.</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-xs sm:text-sm">
        <thead className="bg-slate-100 dark:bg-slate-800/60 text-slate-500 uppercase tracking-wider text-[11px] border-b border-slate-200 dark:border-slate-800">
          <tr>
            <th className="p-4 font-bold">Tenant Name & ID</th>
            <th className="p-4 font-bold">Routing Modes (Direct vs Preview)</th>
            <th className="p-4 font-bold">Data Source Flag</th>
            <th className="p-4 font-bold">Spreadsheet / Collection ID</th>
            <th className="p-4 font-bold">Validity Window</th>
            <th className="p-4 font-bold text-right">Actions & Sync</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
          {tenants.map((tenant, idx) => {
            const isActive = activeTenantId === tenant.id;
            const isSyncing = syncingTenantId === tenant.id;
            const directUrl = getDirectTenantUrl(tenant);
            const previewUrl = getPreviewTenantUrl(tenant);
            const tenantCode = String(tenant.id || tenant.site_Number || tenant.tenantUrl || 'default');

            return (
              <tr 
                key={`tenant-${idx}-${tenant.id || tenant.site_Number || ''}`}
                className={`hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors ${
                  isActive ? 'bg-indigo-50/60 dark:bg-indigo-950/20' : ''
                }`}
              >
                {/* Tenant Name */}
                <td className="p-4">
                  <div className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    {tenant.site_Number && (
                      <span className="text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 font-mono px-2 py-0.5 rounded-md" title="site_Number">
                        #{tenant.site_Number}
                      </span>
                    )}
                    <span>{tenant.site_Title || tenant.tenantName}</span>
                    {isActive && (
                      <span className="text-[10px] bg-indigo-600 text-white font-semibold px-2 py-0.5 rounded-full">
                        ACTIVE
                      </span>
                    )}
                  </div>
                  <div className="font-mono text-[11px] text-slate-400 mt-0.5 flex items-center gap-1">
                    id: {tenant.id}
                    <button 
                      onClick={() => onCopyText(tenant.id, `id-${tenant.id}`)}
                      className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                      title="Copy ID"
                    >
                      {copiedId === `id-${tenant.id}` ? <Check size={12} className="text-emerald-500"/> : <Copy size={12}/>}
                    </button>
                  </div>
                  {(tenant.site_Description || tenant.description) && (
                    <p className="text-[11px] text-slate-500 mt-1 italic max-w-xs">{tenant.site_Description || tenant.description}</p>
                  )}
                </td>

                {/* Routing Modes: Direct Link Mode & Fallback / Preview Mode */}
                <td className="p-4">
                  <div className="flex flex-col gap-2 max-w-[300px]">
                    {/* Configured Raw tenantUrl */}
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="font-mono text-xs px-2 py-0.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md text-slate-700 dark:text-slate-300 font-semibold truncate max-w-[240px]" title={`Raw tenantUrl: ${tenant.tenantUrl}`}>
                        {tenant.tenantUrl || 'default'}
                      </span>
                    </div>

                    {/* Mode Buttons */}
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {/* Direct Link mode */}
                      <a
                        href={directUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-2.5 py-1 bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/60 dark:hover:bg-indigo-900/80 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 rounded-lg text-[11px] font-semibold inline-flex items-center gap-1 transition-colors group shadow-sm"
                        title={`Direct Link mode: Opens ${directUrl} in new tab (target="_blank")`}
                      >
                        <span>Direct Link</span>
                        <ExternalLink size={11} className="shrink-0 group-hover:translate-x-0.5 transition-transform" />
                      </a>

                      {/* Fallback / Preview mode */}
                      <a
                        href={previewUrl}
                        onClick={(e) => {
                          if (onSelectTenant) {
                            e.preventDefault();
                            onSelectTenant(tenant);
                          }
                        }}
                        className="px-2.5 py-1 bg-amber-50 hover:bg-amber-100 dark:bg-amber-950/60 dark:hover:bg-amber-900/80 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800 rounded-lg text-[11px] font-semibold inline-flex items-center gap-1 transition-colors group shadow-sm"
                        title={`Fallback / Preview mode: Preview inside app via ?tenant=${tenantCode}`}
                      >
                        <Eye size={11} className="shrink-0" />
                        <span>Preview Mode</span>
                      </a>
                    </div>

                    {/* Mode URL parameter preview hint */}
                    <div className="text-[10px] font-mono text-slate-400 dark:text-slate-500 truncate" title={`Preview Query: ?tenant=${tenantCode}`}>
                      Preview: ?tenant={tenantCode}
                    </div>
                  </div>
                </td>

                {/* Data Source Flag (site_DataSource) */}
                <td className="p-4">
                  <div className="flex flex-col gap-1.5">
                    <div
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border ${
                        (tenant.dataSource === 'FIREBASE' || tenant.site_DataSource?.toUpperCase() === 'FIRESTORE' || tenant.site_DataSource?.toUpperCase() === 'FIREBASE')
                          ? 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800 shadow-sm'
                          : 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800 shadow-sm'
                      }`}
                      title={`Configured site_DataSource: ${tenant.site_DataSource || (tenant.dataSource === 'FIREBASE' ? 'FIRESTORE' : 'GAS')}`}
                    >
                      {(tenant.dataSource === 'FIREBASE' || tenant.site_DataSource?.toUpperCase() === 'FIRESTORE' || tenant.site_DataSource?.toUpperCase() === 'FIREBASE') ? (
                        <>
                          <Database size={14} className="text-amber-500 shrink-0" />
                          <span>Firestore ({tenant.site_DataSource || 'FIRESTORE'})</span>
                        </>
                      ) : (
                        <>
                          <FileSpreadsheet size={14} className="text-emerald-500 shrink-0" />
                          <span>GAS ({tenant.site_DataSource || 'GAS'})</span>
                        </>
                      )}
                    </div>
                  </div>
                </td>

                {/* Spreadsheet ID / Collection ID */}
                <td className="p-4 font-mono text-xs space-y-1">
                  <div className="flex items-center gap-1.5">
                    <FileSpreadsheet size={13} className="text-emerald-600 shrink-0" />
                    <span className="truncate max-w-[160px]" title={tenant.spreadsheetId}>
                      {tenant.spreadsheetId || 'None'}
                    </span>
                    {tenant.spreadsheetId && (
                      <button 
                        onClick={() => onCopyText(tenant.spreadsheetId, `sheet-${tenant.id}`)}
                        className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                        title="Copy Sheet/Collection ID"
                      >
                        {copiedId === `sheet-${tenant.id}` ? <Check size={12} className="text-emerald-500"/> : <Copy size={12}/>}
                      </button>
                    )}
                  </div>
                  {(tenant.site_VITE_GA_MEASUREMENT_ID || tenant.gaMeasurementId) && (
                    <div className="text-[10px] font-sans text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200/60 dark:border-indigo-800/60 px-1.5 py-0.5 rounded w-fit" title="Measurement ID">
                      GA: {tenant.site_VITE_GA_MEASUREMENT_ID || tenant.gaMeasurementId}
                    </div>
                  )}
                  {(tenant.site_gasScriptExecURL || tenant.gasScriptExecURL) && (
                    <div className="text-[10px] font-mono text-slate-500 dark:text-slate-400 truncate max-w-[160px]" title={tenant.site_gasScriptExecURL || tenant.gasScriptExecURL}>
                      GAS: {tenant.site_gasScriptExecURL || tenant.gasScriptExecURL}
                    </div>
                  )}
                </td>

                {/* Validity Window */}
                <td className="p-4 space-y-1">
                  {getValidityBadge(tenant)}
                  <div className="text-[11px] text-slate-400 dark:text-slate-500 font-mono">
                    {tenant.validFrom || '∞'} &rarr; {tenant.validTo || '∞'}
                  </div>
                </td>

                {/* Actions & Sync Buttons */}
                <td className="p-4 text-right">
                  <div className="flex items-center justify-end gap-1.5">
                    {/* Copy Sheet -> Firebase */}
                    <button
                      onClick={() => onCopySpreadsheetToFirebase(tenant)}
                      disabled={isSyncing || !tenant.spreadsheetId}
                      className="p-2 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-950/40 dark:text-emerald-300 rounded-xl transition-colors disabled:opacity-40"
                      title="Copy Sheet data into Firebase Firestore"
                    >
                      {isSyncing && syncDirection === 'SPREADSHEET_TO_FIREBASE' ? (
                        <RefreshCw size={15} className="animate-spin text-emerald-600" />
                      ) : (
                        <FileSpreadsheet size={15} />
                      )}
                    </button>

                    {/* Copy Firebase -> Sheet */}
                    <button
                      onClick={() => onCopyFirebaseToSpreadsheet(tenant)}
                      disabled={isSyncing || !tenant.spreadsheetId}
                      className="p-2 bg-amber-50 text-amber-700 hover:bg-amber-100 dark:bg-amber-950/40 dark:text-amber-300 rounded-xl transition-colors disabled:opacity-40"
                      title="Copy Firebase Firestore data into Google Spreadsheet"
                    >
                      {isSyncing && syncDirection === 'FIREBASE_TO_SPREADSHEET' ? (
                        <RefreshCw size={15} className="animate-spin text-amber-600" />
                      ) : (
                        <Database size={15} />
                      )}
                    </button>

                    {/* Edit */}
                    <button
                      onClick={() => onEditTenant(tenant)}
                      className="p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors"
                      title="Edit Tenant Configuration"
                    >
                      <Edit2 size={15} />
                    </button>

                    {/* Delete */}
                    <button
                      onClick={() => onDeleteTenant(tenant)}
                      className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-xl transition-colors"
                      title="Delete Tenant"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};
