import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Building2, X } from 'lucide-react';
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
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm">
        <motion.div 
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

          <form onSubmit={onSubmit} className="space-y-4 text-xs sm:text-sm">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold mb-1">Tenant ID (Slug)</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. acme-corp"
                  value={editingTenant.id || ''}
                  onChange={(e) => onChange({ ...editingTenant, id: e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, '') })}
                  className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono text-xs focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block font-semibold mb-1">Tenant Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Acme Corporation"
                  value={editingTenant.tenantName || ''}
                  onChange={(e) => onChange({ ...editingTenant, tenantName: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold mb-1">Tenant URL / Host / Query Parameter</label>
              <input
                type="text"
                required
                placeholder="e.g. acme, acme.app.com, tenant=acme"
                value={editingTenant.tenantUrl || ''}
                onChange={(e) => onChange({ ...editingTenant, tenantUrl: e.target.value })}
                className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono text-xs focus:ring-2 focus:ring-indigo-500"
              />
              <p className="text-[11px] text-slate-400 mt-1">Matched against host header or ?tenant= URL search param.</p>
            </div>

            <div>
              <label className="block font-semibold mb-1">Google Spreadsheet ID (Firestore Collection ID)</label>
              <input
                type="text"
                placeholder="e.g. 1A2b3C4d5E6f7G8h9I0j..."
                value={editingTenant.spreadsheetId || ''}
                onChange={(e) => onChange({ ...editingTenant, spreadsheetId: e.target.value })}
                className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono text-xs focus:ring-2 focus:ring-indigo-500"
              />
              <p className="text-[11px] text-slate-400 mt-1">Used for both Google Apps Script and as the Firestore collection ID.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold mb-1">Data Source Flag</label>
                <select
                  value={editingTenant.dataSource || 'SPREADSHEET'}
                  onChange={(e) => onChange({ ...editingTenant, dataSource: e.target.value as DataSourceType })}
                  className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="SPREADSHEET">Google Spreadsheet (GAS)</option>
                  <option value="FIREBASE">Firebase Database (Firestore)</option>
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
              <label className="block font-semibold mb-1">Description / Notes</label>
              <textarea
                rows={2}
                placeholder="Optional notes or tenant contract details"
                value={editingTenant.description || ''}
                onChange={(e) => onChange({ ...editingTenant, description: e.target.value })}
                className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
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
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
