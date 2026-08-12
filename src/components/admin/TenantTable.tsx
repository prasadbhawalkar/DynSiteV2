import React, { useState } from 'react';
import { 
  Edit2, 
  Trash2, 
  Database, 
  FileSpreadsheet, 
  ExternalLink, 
  Eye,
  Copy, 
  RefreshCw,
  Check,
  ChevronDown,
  ChevronUp,
  Layers,
  Globe,
  Calendar,
  Info,
  ArrowRightLeft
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
 * Helper to parse multiple URLs separated by ';' or ',' in site_VercelURL / tenantUrl
 */
export const getTenantUrls = (tenant: TenantRecord): string[] => {
  const raw = tenant.site_VercelURL || tenant.tenantUrl || '';
  if (!raw) return [];
  return raw
    .split(';')
    .flatMap(item => item.split(','))
    .map(u => u.trim())
    .filter(Boolean);
};

/**
 * Direct Link mode: Opens the first or specified tenant URL in a new browser tab.
 */
export const getDirectTenantUrl = (tenant: TenantRecord): string => {
  const urls = getTenantUrls(tenant);
  const url = urls.length > 0 ? urls[0] : (tenant.tenantUrl || tenant.site_VercelURL || '');
  if (!url) return '#';
  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url;
  }
  if (url.startsWith('?')) {
    return `${window.location.origin}${window.location.pathname}${url}`;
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
  onCopySpreadsheetToFirebase,
  onCopyFirebaseToSpreadsheet,
  onCopyText,
  getValidityBadge
}) => {
  // Track expanded state for master-detail card view
  const [expandedMap, setExpandedMap] = useState<Record<string, boolean>>({});

  const toggleExpand = (key: string) => {
    setExpandedMap(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const expandAll = () => {
    const nextMap: Record<string, boolean> = {};
    tenants.forEach((t, idx) => {
      const key = `tenant-${t.id || t.site_Number || idx}`;
      nextMap[key] = true;
    });
    setExpandedMap(nextMap);
  };

  const collapseAll = () => {
    setExpandedMap({});
  };

  if (tenants.length === 0) {
    return (
      <div className="p-12 text-center text-slate-400">
        <p className="font-medium">No tenants match your search filter.</p>
      </div>
    );
  }

  const allExpanded = tenants.length > 0 && tenants.every((t, idx) => expandedMap[`tenant-${t.id || t.site_Number || idx}`]);

  return (
    <div className="space-y-3">
      {/* Top Controller Bar for Master-Detail View */}
      <div className="flex items-center justify-between px-2 py-1 text-xs text-slate-500 dark:text-slate-400">
        <span className="font-medium flex items-center gap-1.5">
          <Layers size={14} className="text-indigo-500" />
          Showing {tenants.length} Tenant Record{tenants.length === 1 ? '' : 's'}
        </span>
        <button
          onClick={allExpanded ? collapseAll : expandAll}
          className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-lg text-xs font-semibold inline-flex items-center gap-1 transition-colors"
        >
          {allExpanded ? (
            <>
              <ChevronUp size={14} />
              <span>Collapse All Details</span>
            </>
          ) : (
            <>
              <ChevronDown size={14} />
              <span>Expand All Details</span>
            </>
          )}
        </button>
      </div>

      {/* Expandable Cards List */}
      <div className="space-y-3">
        {tenants.map((tenant, idx) => {
          const tenantKey = `tenant-${idx}-${tenant.id || tenant.site_Number || ''}`;
          const isExpanded = !!expandedMap[tenantKey];
          const isActive = activeTenantId === tenant.id;
          const isSyncing = syncingTenantId === tenant.id;
          const directUrl = getDirectTenantUrl(tenant);
          const previewUrl = getPreviewTenantUrl(tenant);
          const tenantCode = String(tenant.id || tenant.site_Number || tenant.tenantUrl || 'default');
          const isFirestore = tenant.dataSource === 'FIREBASE' || tenant.site_DataSource?.toUpperCase() === 'FIRESTORE' || tenant.site_DataSource?.toUpperCase() === 'FIREBASE';

          return (
            <div
              key={tenantKey}
              className={`rounded-2xl border transition-all duration-200 overflow-hidden ${
                isActive 
                  ? 'bg-indigo-50/40 dark:bg-indigo-950/20 border-indigo-300 dark:border-indigo-800 shadow-sm' 
                  : 'bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              {/* MASTER ROW HEADER */}
              <div 
                className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 cursor-pointer select-none"
                onClick={() => toggleExpand(tenantKey)}
              >
                {/* Left: Tenant Name, Number, Active Tag, Validity Badge */}
                <div className="flex items-start md:items-center gap-3 min-w-0">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleExpand(tenantKey);
                    }}
                    className="mt-0.5 md:mt-0 p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors shrink-0"
                    title={isExpanded ? 'Collapse Details' : 'Expand Details'}
                  >
                    {isExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                  </button>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      {tenant.site_Number && (
                        <span className="text-xs bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 font-mono font-bold px-2 py-0.5 rounded-md shrink-0">
                          #{tenant.site_Number}
                        </span>
                      )}
                      <h4 className="font-bold text-slate-900 dark:text-white text-sm sm:text-base truncate">
                        {tenant.site_Title || tenant.tenantName}
                      </h4>
                      {isActive && (
                        <span className="text-[10px] bg-indigo-600 text-white font-bold px-2 py-0.5 rounded-full shrink-0">
                          ACTIVE
                        </span>
                      )}
                      <div className="shrink-0">{getValidityBadge(tenant)}</div>
                    </div>

                    <div className="flex items-center gap-2 text-xs text-slate-400 font-mono mt-0.5">
                      <span>ID: {tenant.id}</span>
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          onCopyText(tenant.id, `id-${tenant.id}`);
                        }}
                        className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                        title="Copy ID"
                      >
                        {copiedId === `id-${tenant.id}` ? <Check size={12} className="text-emerald-500"/> : <Copy size={12}/>}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Center / Right: Data Source & Quick Routing & Actions */}
                <div 
                  className="flex items-center gap-2 flex-wrap md:justify-end shrink-0"
                  onClick={(e) => e.stopPropagation()}
                >
                  {/* Data Source Flag Badge */}
                  <div
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-xs font-bold border ${
                      isFirestore
                        ? 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800'
                        : 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800'
                    }`}
                    title={`Configured site_DataSource: ${tenant.site_DataSource || (isFirestore ? 'FIRESTORE' : 'GAS')}`}
                  >
                    {isFirestore ? (
                      <>
                        <Database size={13} className="text-amber-500 shrink-0" />
                        <span>Firestore ({tenant.site_DataSource || 'FIRESTORE'})</span>
                      </>
                    ) : (
                      <>
                        <FileSpreadsheet size={13} className="text-emerald-500 shrink-0" />
                        <span>GAS ({tenant.site_DataSource || 'GAS'})</span>
                      </>
                    )}
                  </div>

                  {/* Direct Link mode */}
                  <a
                    href={directUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-2.5 py-1 bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/60 dark:hover:bg-indigo-900/80 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 rounded-lg text-xs font-semibold inline-flex items-center gap-1 transition-colors group"
                    title={`Direct Link mode: Opens ${directUrl} in new tab`}
                  >
                    <span>Direct</span>
                    <ExternalLink size={12} className="shrink-0 group-hover:translate-x-0.5 transition-transform" />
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
                    className="px-2.5 py-1 bg-amber-50 hover:bg-amber-100 dark:bg-amber-950/60 dark:hover:bg-amber-900/80 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800 rounded-lg text-xs font-semibold inline-flex items-center gap-1 transition-colors"
                    title={`Fallback / Preview mode: Preview inside app via ?tenant=${tenantCode}`}
                  >
                    <Eye size={12} className="shrink-0" />
                    <span>Preview</span>
                  </a>

                  {/* Actions: Edit & Delete */}
                  <div className="flex items-center gap-1 border-l border-slate-200 dark:border-slate-800 pl-2 ml-1">
                    <button
                      onClick={() => onEditTenant(tenant)}
                      className="p-1.5 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
                      title="Edit Tenant Configuration"
                    >
                      <Edit2 size={15} />
                    </button>
                    <button
                      onClick={() => onDeleteTenant(tenant)}
                      className="p-1.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg transition-colors"
                      title="Delete Tenant"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </div>

              {/* DETAILED EXPANDED PANEL */}
              {isExpanded && (
                <div className="px-5 py-4 bg-slate-50/70 dark:bg-slate-800/40 border-t border-slate-200/80 dark:border-slate-800 space-y-4">
                  {/* Description if present */}
                  {(tenant.site_Description || tenant.description) && (
                    <div className="flex items-start gap-2 p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200/60 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300">
                      <Info size={15} className="text-indigo-500 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-semibold text-slate-900 dark:text-white">Description: </span>
                        <span>{tenant.site_Description || tenant.description}</span>
                      </div>
                    </div>
                  )}

                  {/* Grid of Key-Value Details */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
                    {/* Routing & Tenant URL Details */}
                    <div className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200/60 dark:border-slate-800 space-y-1.5">
                      <div className="font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5 text-xs">
                        <Globe size={14} className="text-indigo-500" />
                        Routing & Slug Config
                      </div>
                      <div className="space-y-1 text-slate-600 dark:text-slate-400 font-mono text-[11px]">
                        <div>
                          <span className="text-slate-400 dark:text-slate-500">Raw tenantUrl: </span>
                          <span className="font-semibold text-slate-800 dark:text-slate-200">{tenant.tenantUrl || 'default'}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 dark:text-slate-500">Preview Query: </span>
                          <span className="text-amber-600 dark:text-amber-400">?tenant={tenantCode}</span>
                        </div>
                        {getTenantUrls(tenant).length > 0 && (
                          <div className="pt-1.5 space-y-1">
                            <span className="text-slate-400 dark:text-slate-500 block">Configured URLs ({getTenantUrls(tenant).length}):</span>
                            <div className="flex flex-wrap gap-1.5">
                              {getTenantUrls(tenant).map((u, i) => {
                                const href = u.startsWith('http://') || u.startsWith('https://') ? u : (u.startsWith('?') ? `${window.location.origin}${window.location.pathname}${u}` : `https://${u}`);
                                return (
                                  <a
                                    key={`tenant-url-${tenantKey}-${i}-${u}`}
                                    href={href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 px-2 py-0.5 bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 dark:hover:bg-indigo-900 text-indigo-700 dark:text-indigo-300 rounded border border-indigo-200/80 dark:border-indigo-800/80 font-mono text-[11px] transition-colors"
                                    title={`Open ${u} in a new tab`}
                                  >
                                    <span className="truncate max-w-[180px]">{u}</span>
                                    <ExternalLink size={10} className="shrink-0" />
                                  </a>
                                );
                              })}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Storage & Data Source Details */}
                    <div className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200/60 dark:border-slate-800 space-y-1.5">
                      <div className="font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5 text-xs">
                        <Database size={14} className="text-amber-500" />
                        Storage & Identifiers
                      </div>
                      <div className="space-y-1 text-slate-600 dark:text-slate-400 font-mono text-[11px]">
                        {(tenant.site_spreadsheetName || tenant.spreadsheetName || tenant.spreadsheetId) && (
                          <div className="truncate flex items-center gap-1" title={tenant.site_spreadsheetName || tenant.spreadsheetName || tenant.spreadsheetId}>
                            <span className="text-slate-400 dark:text-slate-500 font-sans">Sheet Name: </span>
                            {tenant.spreadsheetId ? (
                              <a
                                href={`https://docs.google.com/spreadsheets/d/${tenant.spreadsheetId}/edit`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 font-sans font-semibold inline-flex items-center gap-1 underline underline-offset-2 transition-colors"
                                title={`Edit Google Spreadsheet (${tenant.spreadsheetId}) in Google Sheets`}
                              >
                                <span>{tenant.site_spreadsheetName || tenant.spreadsheetName || 'Edit Spreadsheet'}</span>
                                <ExternalLink size={12} className="shrink-0" />
                              </a>
                            ) : (
                              <span className="text-slate-700 dark:text-slate-300 font-sans font-semibold">
                                {tenant.site_spreadsheetName || tenant.spreadsheetName}
                              </span>
                            )}
                          </div>
                        )}
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-slate-400 dark:text-slate-500 shrink-0">Sheet / Doc ID:</span>
                          <div className="flex items-center gap-1.5 min-w-0">
                            <span className="truncate font-semibold text-slate-800 dark:text-slate-200" title={tenant.spreadsheetId}>
                              {tenant.spreadsheetId || 'None'}
                            </span>
                            {tenant.spreadsheetId && (
                              <>
                                <button 
                                  onClick={() => onCopyText(tenant.spreadsheetId, `sheet-${tenant.id}`)}
                                  className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 shrink-0"
                                  title="Copy Sheet ID"
                                >
                                  {copiedId === `sheet-${tenant.id}` ? <Check size={12} className="text-emerald-500"/> : <Copy size={12}/>}
                                </button>
                                <a
                                  href={`https://docs.google.com/spreadsheets/d/${tenant.spreadsheetId}/edit`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="px-1.5 py-0.5 bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/60 dark:hover:bg-emerald-900/80 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 rounded text-[10px] font-semibold inline-flex items-center gap-1 transition-colors shrink-0"
                                  title="Edit Spreadsheet in Google Sheets"
                                >
                                  <span>Edit Sheet</span>
                                  <ExternalLink size={10} />
                                </a>
                              </>
                            )}
                          </div>
                        </div>

                        {(tenant.site_VITE_GA_MEASUREMENT_ID || tenant.gaMeasurementId) && (
                          <div>
                            <span className="text-slate-400 dark:text-slate-500">GA ID: </span>
                            <span className="text-indigo-600 dark:text-indigo-400">{tenant.site_VITE_GA_MEASUREMENT_ID || tenant.gaMeasurementId}</span>
                          </div>
                        )}

                        {(tenant.site_gasScriptExecURL || tenant.gasScriptExecURL) && (
                          <div className="truncate" title={tenant.site_gasScriptExecURL || tenant.gasScriptExecURL}>
                            <span className="text-slate-400 dark:text-slate-500">GAS Exec: </span>
                            <span className="text-slate-700 dark:text-slate-300">{tenant.site_gasScriptExecURL || tenant.gasScriptExecURL}</span>
                          </div>
                        )}

                        {(tenant.site_VITE_DYNSITE_FORM_SPREADSHEET_ID || tenant.formSpreadsheetId || tenant.site_formSpreadsheetId) && (
                          <div className="truncate" title={tenant.site_VITE_DYNSITE_FORM_SPREADSHEET_ID || tenant.formSpreadsheetId || tenant.site_formSpreadsheetId}>
                            <span className="text-slate-400 dark:text-slate-500">Form Sheet: </span>
                            <span className="text-slate-700 dark:text-slate-300 font-mono text-[11px]">{tenant.site_VITE_DYNSITE_FORM_SPREADSHEET_ID || tenant.formSpreadsheetId || tenant.site_formSpreadsheetId}</span>
                          </div>
                        )}

                        {(tenant.site_VITE_DYNSITE_FORM_GAS_URL || tenant.formGasUrl || tenant.site_formGasUrl) && (
                          <div className="truncate" title={tenant.site_VITE_DYNSITE_FORM_GAS_URL || tenant.formGasUrl || tenant.site_formGasUrl}>
                            <span className="text-slate-400 dark:text-slate-500">Form GAS: </span>
                            <span className="text-slate-700 dark:text-slate-300 font-mono text-[11px]">{tenant.site_VITE_DYNSITE_FORM_GAS_URL || tenant.formGasUrl || tenant.site_formGasUrl}</span>
                          </div>
                        )}

                        {(tenant.site_VITE_FIREBASE_PROJECT_ID || tenant.firebaseProjectId) && (
                          <div className="truncate" title={tenant.site_VITE_FIREBASE_PROJECT_ID || tenant.firebaseProjectId}>
                            <span className="text-slate-400 dark:text-slate-500">Firebase Project: </span>
                            <span className="text-amber-700 dark:text-amber-400 font-mono text-[11px] font-semibold">{tenant.site_VITE_FIREBASE_PROJECT_ID || tenant.firebaseProjectId}</span>
                          </div>
                        )}

                        {(tenant.site_VITE_FIREBASE_APP_ID || tenant.firebaseAppId) && (
                          <div className="truncate" title={tenant.site_VITE_FIREBASE_APP_ID || tenant.firebaseAppId}>
                            <span className="text-slate-400 dark:text-slate-500">Firebase App ID: </span>
                            <span className="text-amber-700 dark:text-amber-400 font-mono text-[11px] font-semibold">{tenant.site_VITE_FIREBASE_APP_ID || tenant.firebaseAppId}</span>
                          </div>
                        )}

                        {(tenant.site_VITE_FIREBASE_API_KEY || tenant.firebaseApiKey) && (
                          <div className="truncate" title={tenant.site_VITE_FIREBASE_API_KEY || tenant.firebaseApiKey}>
                            <span className="text-slate-400 dark:text-slate-500">Firebase API Key: </span>
                            <span className="text-amber-700 dark:text-amber-400 font-mono text-[11px] font-semibold">
                              {(tenant.site_VITE_FIREBASE_API_KEY || tenant.firebaseApiKey || '').slice(0, 8)}...
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Validity Window & Dates */}
                    <div className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200/60 dark:border-slate-800 space-y-1.5">
                      <div className="font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5 text-xs">
                        <Calendar size={14} className="text-emerald-500" />
                        Validity Window
                      </div>
                      <div className="space-y-1 text-slate-600 dark:text-slate-400 font-mono text-[11px]">
                        <div>
                          <span className="text-slate-400 dark:text-slate-500">Valid From: </span>
                          <span className="font-semibold">{tenant.validFrom || 'Unrestricted (Start)'}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 dark:text-slate-500">Valid To: </span>
                          <span className="font-semibold">{tenant.validTo || 'Unrestricted (End)'}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 dark:text-slate-500">Status Flag: </span>
                          <span className={tenant.active !== false ? 'text-emerald-600 font-bold' : 'text-red-500 font-bold'}>
                            {tenant.active !== false ? 'Enabled' : 'Disabled'}
                          </span>
                        </div>
                        {(tenant.site_LastUpdateTimestamp || tenant.updatedAt) && (
                          <div className="pt-1 border-t border-slate-100 dark:border-slate-800">
                            <span className="text-slate-400 dark:text-slate-500">Last Updated: </span>
                            <span className="text-indigo-600 dark:text-indigo-400 font-semibold">
                              {new Date(tenant.site_LastUpdateTimestamp || tenant.updatedAt!).toLocaleString()}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Data Synchronization Actions */}
                  <div className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200/60 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-300">
                      <ArrowRightLeft size={15} className="text-indigo-500 shrink-0" />
                      <span>Data Sync Tools (Spreadsheet &harr; Firestore)</span>
                    </div>

                    <div className="flex items-center gap-2 flex-wrap">
                      {/* Copy Sheet -> Firebase */}
                      <button
                        onClick={() => onCopySpreadsheetToFirebase(tenant)}
                        disabled={isSyncing || !tenant.spreadsheetId}
                        className="px-3 py-1.5 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-950/40 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-colors disabled:opacity-40"
                        title="Copy Sheet data into Firebase Firestore"
                      >
                        {isSyncing && syncDirection === 'SPREADSHEET_TO_FIREBASE' ? (
                          <RefreshCw size={14} className="animate-spin text-emerald-600" />
                        ) : (
                          <FileSpreadsheet size={14} />
                        )}
                        <span>Copy Sheet &rarr; Firestore</span>
                      </button>

                      {/* Copy Firebase -> Sheet */}
                      <button
                        onClick={() => onCopyFirebaseToSpreadsheet(tenant)}
                        disabled={isSyncing || !tenant.spreadsheetId}
                        className="px-3 py-1.5 bg-amber-50 text-amber-700 hover:bg-amber-100 dark:bg-amber-950/40 dark:text-amber-300 border border-amber-200 dark:border-amber-800 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-colors disabled:opacity-40"
                        title="Copy Firebase Firestore data into Google Spreadsheet"
                      >
                        {isSyncing && syncDirection === 'FIREBASE_TO_SPREADSHEET' ? (
                          <RefreshCw size={14} className="animate-spin text-amber-600" />
                        ) : (
                          <Database size={14} />
                        )}
                        <span>Copy Firestore &rarr; Sheet</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
