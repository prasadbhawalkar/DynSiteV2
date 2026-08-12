import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Building2, 
  Plus, 
  Search, 
  X, 
  Database, 
  FileSpreadsheet, 
  CheckCircle2, 
  AlertCircle, 
  RefreshCw,
  Clock,
  Bug,
  Code,
  Terminal,
  Copy,
  RotateCcw,
  Check,
  Trash2,
  ExternalLink
} from 'lucide-react';
import { TenantRecord, DataSourceType } from '../../types/tenant';
import { tenantService, RegistryDiagnostics } from '../../services/tenantService';
import { TenantTable } from './TenantTable';
import { TenantFormModal } from './TenantFormModal';
import { AdminDiagnosticsPanel } from './AdminDiagnosticsPanel';
import { AdminDeleteModal } from './AdminDeleteModal';

interface AdminConsoleModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeTenantId?: string;
  onSelectTenant?: (tenant: TenantRecord) => void;
  onRefreshSiteData?: () => void;
}

export const AdminConsoleModal: React.FC<AdminConsoleModalProps> = ({
  isOpen,
  onClose,
  activeTenantId,
  onSelectTenant,
  onRefreshSiteData
}) => {
  const [tenants, setTenants] = useState<TenantRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Diagnostics Inspector State
  const [showDiagnostics, setShowDiagnostics] = useState(false);
  const [diagnostics, setDiagnostics] = useState<RegistryDiagnostics | null>(null);
  const [copiedRawJson, setCopiedRawJson] = useState(false);
  
  // CRUD Form State
  const [isEditing, setIsEditing] = useState(false);
  const [deletingTenant, setDeletingTenant] = useState<TenantRecord | null>(null);
  const [editingTenant, setEditingTenant] = useState<Partial<TenantRecord>>({
    id: '',
    tenantName: '',
    tenantUrl: '',
    spreadsheetId: '',
    dataSource: 'SPREADSHEET',
    validFrom: '',
    validTo: '',
    active: true,
    description: ''
  });

  // Copy/Sync Log State
  const [syncingTenantId, setSyncingTenantId] = useState<string | null>(null);
  const [syncDirection, setSyncDirection] = useState<'SPREADSHEET_TO_FIREBASE' | 'FIREBASE_TO_SPREADSHEET' | null>(null);
  const [syncMessage, setSyncMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      loadTenants();
    }
  }, [isOpen]);

  const loadTenants = async () => {
    setLoading(true);
    const data = await tenantService.getAllTenants();
    setTenants(data);
    setDiagnostics(tenantService.getDiagnostics());
    setLoading(false);
  };

  const handleForceLiveFetch = async () => {
    setLoading(true);
    setSyncMessage(null);
    try {
      const res = await tenantService.forceRefreshSpreadsheetTenants();
      setTenants(res.tenants);
      setDiagnostics(res.diagnostics);
      setSyncMessage({
        type: 'success',
        text: `Live fetch completed! Found ${res.tenants.length} tenant record(s) from spreadsheet/GAS.`
      });
      if (onRefreshSiteData) onRefreshSiteData();
    } catch (err: any) {
      setSyncMessage({
        type: 'error',
        text: `Force live fetch failed: ${err?.message || String(err)}`
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCopyRawJson = () => {
    if (diagnostics?.rawJsonResponse) {
      navigator.clipboard.writeText(JSON.stringify(diagnostics.rawJsonResponse, null, 2));
      setCopiedRawJson(true);
      setTimeout(() => setCopiedRawJson(false), 2000);
    }
  };

  const handleOpenAddForm = () => {
    const nextId = `tenant-${Date.now().toString(36)}`;
    setEditingTenant({
      id: nextId,
      site_Number: '',
      tenantName: '',
      site_Title: '',
      site_spreadsheetName: '',
      spreadsheetName: '',
      tenantUrl: '',
      site_VercelURL: '',
      spreadsheetId: '',
      site_spreadsheetId: '',
      site_VITE_GA_MEASUREMENT_ID: '',
      gaMeasurementId: '',
      site_gasScriptExecURL: '',
      gasScriptExecURL: '',
      site_VITE_DYNSITE_FORM_SPREADSHEET_ID: '',
      formSpreadsheetId: '',
      site_formSpreadsheetId: '',
      site_VITE_DYNSITE_FORM_GAS_URL: '',
      formGasUrl: '',
      site_formGasUrl: '',
      site_VITE_FIREBASE_PROJECT_ID: '',
      firebaseProjectId: '',
      site_VITE_FIREBASE_APP_ID: '',
      firebaseAppId: '',
      site_VITE_FIREBASE_API_KEY: '',
      firebaseApiKey: '',
      site_VITE_FIREBASE_AUTH_DOMAIN: '',
      firebaseAuthDomain: '',
      site_VITE_FIREBASE_STORAGE_BUCKET: '',
      firebaseStorageBucket: '',
      site_VITE_FIREBASE_MESSAGING_SENDER_ID: '',
      firebaseMessagingSenderId: '',
      dataSource: 'SPREADSHEET',
      validFrom: '',
      validTo: '',
      active: true,
      description: '',
      site_Description: ''
    });
    setIsEditing(true);
  };

  const handleOpenEditForm = (tenant: TenantRecord) => {
    setEditingTenant({ ...tenant });
    setIsEditing(true);
  };

  const handleSaveTenant = async (e: React.FormEvent) => {
    e.preventDefault();
    const name = editingTenant.tenantName || editingTenant.site_Title || '';
    const url = editingTenant.tenantUrl || editingTenant.site_VercelURL || '';
    if (!name || !url) {
      setSyncMessage({ type: 'error', text: 'Tenant Name (site_Title) and URL (site_VercelURL) are required.' });
      return;
    }

    const tenantToSave: TenantRecord = {
      id: editingTenant.id || `tenant-${Date.now()}`,
      site_Number: editingTenant.site_Number || '',
      tenantName: name.trim(),
      site_Title: name.trim(),
      site_spreadsheetName: (editingTenant.site_spreadsheetName || editingTenant.spreadsheetName || name).trim(),
      spreadsheetName: (editingTenant.spreadsheetName || editingTenant.site_spreadsheetName || name).trim(),
      tenantUrl: url.trim(),
      site_VercelURL: url.trim(),
      spreadsheetId: (editingTenant.spreadsheetId || editingTenant.site_spreadsheetId || '').trim(),
      site_spreadsheetId: (editingTenant.spreadsheetId || editingTenant.site_spreadsheetId || '').trim(),
      site_DataSource: editingTenant.site_DataSource || (editingTenant.dataSource === 'FIREBASE' ? 'FIRESTORE' : 'GAS'),
      dataSource: editingTenant.dataSource || 'SPREADSHEET',
      validFrom: editingTenant.validFrom || '',
      validTo: editingTenant.validTo || '',
      active: editingTenant.active !== false,
      description: (editingTenant.description || editingTenant.site_Description || '').trim(),
      site_Description: (editingTenant.site_Description || editingTenant.description || '').trim(),
      site_VITE_GA_MEASUREMENT_ID: (editingTenant.site_VITE_GA_MEASUREMENT_ID || editingTenant.gaMeasurementId || '').trim(),
      gaMeasurementId: (editingTenant.gaMeasurementId || editingTenant.site_VITE_GA_MEASUREMENT_ID || '').trim(),
      site_gasScriptExecURL: (editingTenant.site_gasScriptExecURL || editingTenant.gasScriptExecURL || '').trim(),
      gasScriptExecURL: (editingTenant.gasScriptExecURL || editingTenant.site_gasScriptExecURL || '').trim(),
      site_VITE_DYNSITE_FORM_SPREADSHEET_ID: (editingTenant.site_VITE_DYNSITE_FORM_SPREADSHEET_ID || editingTenant.formSpreadsheetId || editingTenant.site_formSpreadsheetId || '').trim(),
      formSpreadsheetId: (editingTenant.formSpreadsheetId || editingTenant.site_VITE_DYNSITE_FORM_SPREADSHEET_ID || editingTenant.site_formSpreadsheetId || '').trim(),
      site_formSpreadsheetId: (editingTenant.site_formSpreadsheetId || editingTenant.site_VITE_DYNSITE_FORM_SPREADSHEET_ID || editingTenant.formSpreadsheetId || '').trim(),
      site_VITE_DYNSITE_FORM_GAS_URL: (editingTenant.site_VITE_DYNSITE_FORM_GAS_URL || editingTenant.formGasUrl || editingTenant.site_formGasUrl || '').trim(),
      formGasUrl: (editingTenant.formGasUrl || editingTenant.site_VITE_DYNSITE_FORM_GAS_URL || editingTenant.site_formGasUrl || '').trim(),
      site_formGasUrl: (editingTenant.site_formGasUrl || editingTenant.site_VITE_DYNSITE_FORM_GAS_URL || editingTenant.formGasUrl || '').trim(),
      site_VITE_FIREBASE_PROJECT_ID: (editingTenant.site_VITE_FIREBASE_PROJECT_ID || editingTenant.firebaseProjectId || '').trim(),
      firebaseProjectId: (editingTenant.firebaseProjectId || editingTenant.site_VITE_FIREBASE_PROJECT_ID || '').trim(),
      site_VITE_FIREBASE_APP_ID: (editingTenant.site_VITE_FIREBASE_APP_ID || editingTenant.firebaseAppId || '').trim(),
      firebaseAppId: (editingTenant.firebaseAppId || editingTenant.site_VITE_FIREBASE_APP_ID || '').trim(),
      site_VITE_FIREBASE_API_KEY: (editingTenant.site_VITE_FIREBASE_API_KEY || editingTenant.firebaseApiKey || '').trim(),
      firebaseApiKey: (editingTenant.firebaseApiKey || editingTenant.site_VITE_FIREBASE_API_KEY || '').trim(),
      site_VITE_FIREBASE_AUTH_DOMAIN: (editingTenant.site_VITE_FIREBASE_AUTH_DOMAIN || editingTenant.firebaseAuthDomain || '').trim(),
      firebaseAuthDomain: (editingTenant.firebaseAuthDomain || editingTenant.site_VITE_FIREBASE_AUTH_DOMAIN || '').trim(),
      site_VITE_FIREBASE_STORAGE_BUCKET: (editingTenant.site_VITE_FIREBASE_STORAGE_BUCKET || editingTenant.firebaseStorageBucket || '').trim(),
      firebaseStorageBucket: (editingTenant.firebaseStorageBucket || editingTenant.site_VITE_FIREBASE_STORAGE_BUCKET || '').trim(),
      site_VITE_FIREBASE_MESSAGING_SENDER_ID: (editingTenant.site_VITE_FIREBASE_MESSAGING_SENDER_ID || editingTenant.firebaseMessagingSenderId || '').trim(),
      firebaseMessagingSenderId: (editingTenant.firebaseMessagingSenderId || editingTenant.site_VITE_FIREBASE_MESSAGING_SENDER_ID || '').trim()
    };

    await tenantService.saveTenant(tenantToSave);
    setIsEditing(false);
    setSyncMessage({ type: 'success', text: `Tenant "${tenantToSave.tenantName}" saved successfully!` });
    await loadTenants();
    if (onRefreshSiteData) onRefreshSiteData();
  };

  const handleRequestDeleteTenant = (tenant: TenantRecord) => {
    setDeletingTenant(tenant);
  };

  const handleConfirmDeleteTenant = async () => {
    if (!deletingTenant) return;
    const name = deletingTenant.tenantName;
    const tenantId = deletingTenant.id;
    setDeletingTenant(null);
    setLoading(true);
    await tenantService.deleteTenant(tenantId);
    setSyncMessage({ type: 'success', text: `Tenant "${name}" deleted successfully.` });
    await loadTenants();
    if (onRefreshSiteData) onRefreshSiteData();
  };

  const handleToggleDataSource = async (tenant: TenantRecord) => {
    const isCurrentFb = tenant.dataSource === 'FIREBASE' || tenant.site_DataSource?.toUpperCase() === 'FIREBASE' || tenant.site_DataSource?.toUpperCase() === 'FIRESTORE';
    const newSource: DataSourceType = isCurrentFb ? 'SPREADSHEET' : 'FIREBASE';
    const newSiteDataSource = isCurrentFb ? 'GAS' : 'FIRESTORE';
    const updated: TenantRecord = { ...tenant, dataSource: newSource, site_DataSource: newSiteDataSource };
    await tenantService.saveTenant(updated);
    setSyncMessage({ 
      type: 'success', 
      text: `Switched data source (site_DataSource: ${newSiteDataSource}) for ${tenant.tenantName} to ${newSource === 'FIREBASE' ? 'Firebase Firestore' : 'Google Spreadsheet (GAS)'}` 
    });
    await loadTenants();
    if (onRefreshSiteData) onRefreshSiteData();
  };

  const handleCopySpreadsheetToFirebase = async (tenant: TenantRecord) => {
    setSyncingTenantId(tenant.id);
    setSyncDirection('SPREADSHEET_TO_FIREBASE');
    setSyncMessage(null);

    const result = await tenantService.copySpreadsheetToFirebase(tenant);

    setSyncingTenantId(null);
    setSyncDirection(null);

    if (result.success) {
      setSyncMessage({ type: 'success', text: result.message });
      await loadTenants();
      if (onRefreshSiteData) onRefreshSiteData();
    } else {
      setSyncMessage({ type: 'error', text: result.message });
    }
  };

  const handleCopyFirebaseToSpreadsheet = async (tenant: TenantRecord) => {
    setSyncingTenantId(tenant.id);
    setSyncDirection('FIREBASE_TO_SPREADSHEET');
    setSyncMessage(null);

    const result = await tenantService.copyFirebaseToSpreadsheet(tenant);

    setSyncingTenantId(null);
    setSyncDirection(null);

    if (result.success) {
      setSyncMessage({ type: 'success', text: result.message });
    } else {
      setSyncMessage({ type: 'error', text: result.message });
    }
  };

  const handleCopyText = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const filteredTenants = tenants.filter(t => 
    t.tenantName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.tenantUrl.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.spreadsheetId.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getValidityBadge = (tenant: TenantRecord) => {
    if (tenant.active === false) {
      return <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-gray-100 text-gray-600 rounded-full text-xs font-semibold"><Clock size={12}/> Inactive</span>;
    }
    const now = new Date().getTime();
    if (tenant.validFrom) {
      const fromTime = new Date(tenant.validFrom).getTime();
      if (!isNaN(fromTime) && now < fromTime) {
        return <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-amber-50 text-amber-700 border border-amber-200 rounded-full text-xs font-semibold"><Clock size={12}/> Pending</span>;
      }
    }
    if (tenant.validTo) {
      const toTime = new Date(tenant.validTo).getTime();
      if (!isNaN(toTime) && now > toTime) {
        return <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-red-50 text-red-700 border border-red-200 rounded-full text-xs font-semibold"><AlertCircle size={12}/> Expired</span>;
      }
    }
    return <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full text-xs font-semibold"><CheckCircle2 size={12}/> Active</span>;
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div 
          key="admin-console-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto"
        >
          <motion.div 
            key="admin-console-dialog"
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl w-full max-w-6xl max-h-[90vh] flex flex-col overflow-hidden text-slate-800 dark:text-slate-100"
          >
          {/* Header */}
          <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-900/50">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-lg shadow-indigo-600/20">
                <Building2 size={20} />
              </div>
              <div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  Central Tenant Registry
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300 font-semibold uppercase tracking-wider">
                    Admin Console
                  </span>
                </h2>
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  <span>Manage multi-tenant routes, data source flags, validity dates, and spreadsheet-DB sync</span>
                  <span className="text-slate-300 dark:text-slate-700 hidden sm:inline">•</span>
                  <a
                    href={`https://docs.google.com/spreadsheets/d/${tenantService.getRegistrySpreadsheetId()}/edit`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 font-semibold inline-flex items-center gap-1 hover:underline transition-colors"
                    title="Edit Central Tenant Registry Spreadsheet in Google Sheets"
                  >
                    <FileSpreadsheet size={13} />
                    <span>Edit Registry Sheet</span>
                    <ExternalLink size={11} />
                  </a>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowDiagnostics(!showDiagnostics)}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl font-medium transition-colors text-sm border ${
                  showDiagnostics
                    ? 'bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-950/60 dark:text-amber-200 dark:border-amber-800'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
                title="Toggle Diagnostic Inspector & Raw Response JSON"
              >
                <Bug size={14} className={showDiagnostics ? "text-amber-600 dark:text-amber-400" : ""} />
                <span className="hidden sm:inline">Diagnostics</span>
              </button>
              <button
                onClick={loadTenants}
                disabled={loading}
                className="flex items-center gap-1.5 px-3 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-xl font-medium hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors text-sm disabled:opacity-50"
                title="Refresh Tenant Registry"
              >
                <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
                <span className="hidden sm:inline">Refresh</span>
              </button>
              <button
                onClick={handleOpenAddForm}
                className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-xl font-medium shadow-md hover:bg-indigo-700 transition-colors text-sm"
              >
                <Plus size={16} />
                Add New Tenant
              </button>
              <button
                onClick={onClose}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <X size={20} />
              </button>
            </div>
          </div>

          {/* Alert Notification Bar */}
          {syncMessage && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className={`px-6 py-3 flex items-center justify-between text-xs font-medium ${
                syncMessage.type === 'success' 
                  ? 'bg-emerald-50 text-emerald-800 border-b border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300' 
                  : 'bg-red-50 text-red-800 border-b border-red-200 dark:bg-red-950/40 dark:text-red-300'
              }`}
            >
              <div className="flex items-center gap-2">
                {syncMessage.type === 'success' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
                <span>{syncMessage.text}</span>
              </div>
              <button onClick={() => setSyncMessage(null)} className="text-slate-400 hover:text-slate-600">
                <X size={14} />
              </button>
            </motion.div>
          )}

          {/* Diagnostics Inspector Drawer/Panel */}
          <AdminDiagnosticsPanel
            showDiagnostics={showDiagnostics}
            diagnostics={diagnostics}
            loading={loading}
            copiedRawJson={copiedRawJson}
            onForceLiveFetch={handleForceLiveFetch}
            onCopyRawJson={handleCopyRawJson}
            onClose={() => setShowDiagnostics(false)}
          />

          {/* Content Body */}
          <div className="p-6 flex-1 overflow-y-auto space-y-6">
            {/* Search & Filter Bar */}
            <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <div className="relative w-full sm:w-72">
                  <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search tenants by name, URL, ID..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div className="flex items-center gap-2 px-3 py-2 bg-emerald-50/80 hover:bg-emerald-100/80 dark:bg-emerald-950/40 dark:hover:bg-emerald-900/60 border border-emerald-200/80 dark:border-emerald-800/60 rounded-xl text-xs text-slate-700 dark:text-slate-200 transition-colors">
                  <FileSpreadsheet size={15} className="text-emerald-600 shrink-0" />
                  <span className="font-sans text-[11px] text-slate-500 dark:text-slate-400 font-medium">Registry Sheet:</span>
                  <a
                    href={`https://docs.google.com/spreadsheets/d/${tenantService.getRegistrySpreadsheetId()}/edit`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-bold text-emerald-700 dark:text-emerald-300 hover:text-emerald-800 dark:hover:text-emerald-200 hover:underline inline-flex items-center gap-1 font-mono transition-colors"
                    title="Open Central Tenant Registry Spreadsheet in Google Sheets"
                  >
                    <span>{tenantService.getRegistrySpreadsheetId()}</span>
                    <ExternalLink size={12} className="shrink-0" />
                  </a>
                  <button
                    onClick={() => handleCopyText(tenantService.getRegistrySpreadsheetId(), 'registry-sheet-id')}
                    className="p-1 hover:bg-emerald-200/50 dark:hover:bg-emerald-800/50 rounded transition-colors text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                    title="Copy Registry Sheet ID"
                  >
                    {copiedId === 'registry-sheet-id' ? (
                      <Check size={13} className="text-emerald-500 shrink-0" />
                    ) : (
                      <Copy size={13} className="shrink-0" />
                    )}
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-4 text-xs text-slate-500 flex-wrap">
                <span className="flex items-center gap-1.5">
                  <FileSpreadsheet size={14} className="text-emerald-600" />
                  Spreadsheet (GAS)
                </span>
                <span className="flex items-center gap-1.5">
                  <Database size={14} className="text-amber-500" />
                  Firebase Firestore
                </span>
                <span className="font-semibold text-slate-700 dark:text-slate-300">
                  Total Tenants: {filteredTenants.length}
                </span>
              </div>
            </div>

            {/* Registry Table */}
            {loading ? (
              <div className="py-12 flex flex-col items-center justify-center text-slate-400">
                <RefreshCw className="animate-spin mb-2" size={28} />
                <p className="text-sm">Loading central registry...</p>
              </div>
            ) : (
              <TenantTable
                tenants={filteredTenants}
                activeTenantId={activeTenantId}
                syncingTenantId={syncingTenantId}
                syncDirection={syncDirection}
                copiedId={copiedId}
                onSelectTenant={onSelectTenant}
                onEditTenant={handleOpenEditForm}
                onDeleteTenant={handleRequestDeleteTenant}
                onToggleDataSource={handleToggleDataSource}
                onCopySpreadsheetToFirebase={handleCopySpreadsheetToFirebase}
                onCopyFirebaseToSpreadsheet={handleCopyFirebaseToSpreadsheet}
                onCopyText={handleCopyText}
                getValidityBadge={getValidityBadge}
              />
            )}
          </div>
          </motion.div>
        </motion.div>
      )}

      {/* Add / Edit Tenant Form Modal */}
      <TenantFormModal
        isOpen={isEditing}
        editingTenant={editingTenant}
        onClose={() => setIsEditing(false)}
        onChange={setEditingTenant}
        onSubmit={handleSaveTenant}
      />

      {/* Delete Confirmation Modal */}
      <AdminDeleteModal
        deletingTenant={deletingTenant}
        onClose={() => setDeletingTenant(null)}
        onConfirm={handleConfirmDeleteTenant}
      />
    </AnimatePresence>
  );
};
