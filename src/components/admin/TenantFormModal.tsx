import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Building2, X, ExternalLink } from 'lucide-react';
import { TenantRecord, DataSourceType } from '../../types/tenant';

interface TenantFormModalProps {
  isOpen: boolean;
  editingTenant: Partial<TenantRecord>;
  onClose: () => void;
  onChange: (tenant: Partial<TenantRecord>) => void;
  onSubmit: (e: React.FormEvent) => void;
}

export const TenantFormModal: React.FC<TenantFormModalProps> = ({
  isOpen,
  editingTenant,
  onClose,
  onChange,
  onSubmit
}) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div 
          key="tenant-form-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm"
        >
          <motion.div 
            key="tenant-form-dialog"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl w-full max-w-xl overflow-hidden p-6 text-slate-900 dark:text-white"
          >
          <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4 mb-4">
            <h3 className="text-lg font-bold flex items-center gap-2">
              <Building2 size={18} className="text-indigo-600" />
              {editingTenant.id ? 'Edit Tenant Configuration' : 'Add New Tenant'}
            </h3>
            <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
              <X size={18} />
            </button>
          </div>

          <div className="max-h-[80vh] overflow-y-auto pr-1">
            <form onSubmit={onSubmit} className="space-y-4 text-xs sm:text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Tenant Number <span className="text-slate-400 font-normal">(site_Number)</span></label>
                  <input
                    type="text"
                    placeholder="e.g. 101"
                    value={editingTenant.site_Number || ''}
                    onChange={(e) => onChange({ ...editingTenant, site_Number: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono text-xs focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block font-semibold mb-1">Tenant Name <span className="text-slate-400 font-normal">(site_Title)</span></label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Acme Corporation"
                    value={editingTenant.tenantName || editingTenant.site_Title || ''}
                    onChange={(e) => onChange({ ...editingTenant, tenantName: e.target.value, site_Title: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block font-semibold mb-1">Tenant ID <span className="text-slate-400 font-normal">(Slug)</span></label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. acme-corp"
                    value={editingTenant.id || ''}
                    onChange={(e) => onChange({ ...editingTenant, id: e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, '') })}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono text-xs focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold mb-1">Tenant URL / Host / Vercel URL <span className="text-slate-400 font-normal">(site_VercelURL)</span></label>
                <input
                  type="text"
                  required
                  placeholder="e.g. acme.vercel.app; acme.com; tenant=acme"
                  value={editingTenant.tenantUrl || editingTenant.site_VercelURL || ''}
                  onChange={(e) => onChange({ ...editingTenant, tenantUrl: e.target.value, site_VercelURL: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono text-xs focus:ring-2 focus:ring-indigo-500"
                />
                <p className="text-[11px] text-slate-400 mt-1">Matched against host header or ?tenant= URL search param. Separate multiple URLs with semicolons (<code>;</code>).</p>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="font-semibold text-slate-700 dark:text-slate-200">
                    Spreadsheet Name <span className="text-slate-400 font-normal">(site_spreadsheetName)</span>
                  </label>
                  {(editingTenant.spreadsheetId || editingTenant.site_spreadsheetId) && (
                    <a
                      href={`https://docs.google.com/spreadsheets/d/${editingTenant.spreadsheetId || editingTenant.site_spreadsheetId}/edit`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 hover:underline text-[11px] font-semibold inline-flex items-center gap-1 transition-colors"
                      title="Open Google Spreadsheet in new tab to edit"
                    >
                      <span>Edit in Google Sheets</span>
                      <ExternalLink size={11} />
                    </a>
                  )}
                </div>
                <input
                  type="text"
                  placeholder="e.g. Main Site Spreadsheet"
                  value={editingTenant.site_spreadsheetName || editingTenant.spreadsheetName || ''}
                  onChange={(e) => onChange({ ...editingTenant, site_spreadsheetName: e.target.value, spreadsheetName: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono text-xs focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block font-semibold mb-1">Google Spreadsheet ID <span className="text-slate-400 font-normal">(site_spreadsheetId)</span></label>
                <input
                  type="text"
                  placeholder="e.g. 1A2b3C4d5E6f7G8h9I0j..."
                  value={editingTenant.spreadsheetId || editingTenant.site_spreadsheetId || ''}
                  onChange={(e) => onChange({ ...editingTenant, spreadsheetId: e.target.value, site_spreadsheetId: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono text-xs focus:ring-2 focus:ring-indigo-500"
                />
                <p className="text-[11px] text-slate-400 mt-1">Used for both Google Apps Script and as the Firestore collection ID.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">GA Measurement ID <span className="text-slate-400 font-normal">(site_VITE_GA_MEASUREMENT_ID)</span></label>
                  <input
                    type="text"
                    placeholder="e.g. G-XXXXXXXXXX"
                    value={editingTenant.site_VITE_GA_MEASUREMENT_ID || editingTenant.gaMeasurementId || ''}
                    onChange={(e) => onChange({ ...editingTenant, site_VITE_GA_MEASUREMENT_ID: e.target.value, gaMeasurementId: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono text-xs focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block font-semibold mb-1">GAS Exec URL <span className="text-slate-400 font-normal">(site_gasScriptExecURL)</span></label>
                  <input
                    type="text"
                    placeholder="e.g. https://script.google.com/macros/s/.../exec"
                    value={editingTenant.site_gasScriptExecURL || editingTenant.gasScriptExecURL || ''}
                    onChange={(e) => onChange({ ...editingTenant, site_gasScriptExecURL: e.target.value, gasScriptExecURL: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono text-xs focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Form Spreadsheet ID <span className="text-slate-400 font-normal">(site_VITE_DYNSITE_FORM_SPREADSHEET_ID)</span></label>
                  <input
                    type="text"
                    placeholder="e.g. 1A2b3C4d5E6f7G8h9I0j..."
                    value={editingTenant.site_VITE_DYNSITE_FORM_SPREADSHEET_ID || editingTenant.formSpreadsheetId || editingTenant.site_formSpreadsheetId || ''}
                    onChange={(e) => onChange({ ...editingTenant, site_VITE_DYNSITE_FORM_SPREADSHEET_ID: e.target.value, formSpreadsheetId: e.target.value, site_formSpreadsheetId: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono text-xs focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block font-semibold mb-1">Form GAS URL <span className="text-slate-400 font-normal">(site_VITE_DYNSITE_FORM_GAS_URL)</span></label>
                  <input
                    type="text"
                    placeholder="e.g. https://script.google.com/macros/s/.../exec"
                    value={editingTenant.site_VITE_DYNSITE_FORM_GAS_URL || editingTenant.formGasUrl || editingTenant.site_formGasUrl || ''}
                    onChange={(e) => onChange({ ...editingTenant, site_VITE_DYNSITE_FORM_GAS_URL: e.target.value, formGasUrl: e.target.value, site_formGasUrl: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono text-xs focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 border-t border-slate-200 dark:border-slate-800 pt-3">
                <div>
                  <label className="block font-semibold mb-1 text-amber-700 dark:text-amber-400">Firebase Project ID <span className="text-slate-400 font-normal">(site_VITE_FIREBASE_PROJECT_ID)</span></label>
                  <input
                    type="text"
                    placeholder="e.g. my-applet-project-id"
                    value={editingTenant.site_VITE_FIREBASE_PROJECT_ID || editingTenant.firebaseProjectId || ''}
                    onChange={(e) => onChange({ ...editingTenant, site_VITE_FIREBASE_PROJECT_ID: e.target.value, firebaseProjectId: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono text-xs focus:ring-2 focus:ring-amber-500"
                  />
                </div>

                <div>
                  <label className="block font-semibold mb-1 text-amber-700 dark:text-amber-400">Firebase App ID <span className="text-slate-400 font-normal">(site_VITE_FIREBASE_APP_ID)</span></label>
                  <input
                    type="text"
                    placeholder="e.g. 1:1234567890:web:abcdef123456"
                    value={editingTenant.site_VITE_FIREBASE_APP_ID || editingTenant.firebaseAppId || ''}
                    onChange={(e) => onChange({ ...editingTenant, site_VITE_FIREBASE_APP_ID: e.target.value, firebaseAppId: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono text-xs focus:ring-2 focus:ring-amber-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold mb-1">Data Source Flag <span className="text-slate-400 font-normal">(site_DataSource)</span></label>
                  <select
                    value={editingTenant.dataSource === 'FIREBASE' || editingTenant.site_DataSource?.toUpperCase() === 'FIRESTORE' || editingTenant.site_DataSource?.toUpperCase() === 'FIREBASE' ? 'FIREBASE' : 'SPREADSHEET'}
                    onChange={(e) => {
                      const val = e.target.value as DataSourceType;
                      onChange({ 
                        ...editingTenant, 
                        dataSource: val,
                        site_DataSource: val === 'FIREBASE' ? 'FIRESTORE' : 'GAS'
                      });
                    }}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="SPREADSHEET">GAS / Google Spreadsheet</option>
                    <option value="FIREBASE">Firestore / Firebase Database</option>
                  </select>
                </div>

                <div className="flex items-center gap-3 pt-6">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editingTenant.active !== false}
                      onChange={(e) => onChange({ ...editingTenant, active: e.target.checked })}
                      className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500"
                    />
                    <span className="font-semibold">Tenant Active</span>
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold mb-1">Valid From Date</label>
                  <input
                    type="date"
                    value={editingTenant.validFrom || ''}
                    onChange={(e) => onChange({ ...editingTenant, validFrom: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block font-semibold mb-1">Valid To Date</label>
                  <input
                    type="date"
                    value={editingTenant.validTo || ''}
                    onChange={(e) => onChange({ ...editingTenant, validTo: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold mb-1">Tenant Description <span className="text-slate-400 font-normal">(site_Description)</span></label>
                <textarea
                  rows={2}
                  placeholder="Tenant description / notes"
                  value={editingTenant.site_Description || editingTenant.description || ''}
                  onChange={(e) => onChange({ ...editingTenant, site_Description: e.target.value, description: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="flex items-center justify-between gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
                <div>
                  {(editingTenant.site_LastUpdateTimestamp || editingTenant.updatedAt) && (
                    <span className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">
                      Last Updated: {new Date(editingTenant.site_LastUpdateTimestamp || editingTenant.updatedAt!).toLocaleString()}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-xl font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-indigo-600 text-white rounded-xl font-medium shadow-md hover:bg-indigo-700 transition-colors"
                  >
                    Save Tenant
                  </button>
                </div>
              </div>
            </form>
          </div>
        </motion.div>
      </motion.div>
    )}
  </AnimatePresence>
  );
};
