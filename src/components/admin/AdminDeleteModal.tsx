import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Trash2 } from 'lucide-react';
import { TenantRecord } from '../../types/tenant';

interface AdminDeleteModalProps {
  deletingTenant: TenantRecord | null;
  onClose: () => void;
  onConfirm: () => void;
}

export const AdminDeleteModal: React.FC<AdminDeleteModalProps> = ({
  deletingTenant,
  onClose,
  onConfirm
}) => {
  return (
    <AnimatePresence>
      {deletingTenant && (
        <motion.div 
          key="admin-delete-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm"
        >
          <motion.div
            key="admin-delete-dialog"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 max-w-md w-full shadow-2xl space-y-4"
          >
            <div className="flex items-start gap-3">
              <div className="p-3 bg-red-100 dark:bg-red-950/60 text-red-600 rounded-xl shrink-0">
                <Trash2 size={22} />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Delete Tenant Account?
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  Are you sure you want to delete <span className="font-bold text-slate-900 dark:text-white">{deletingTenant.tenantName}</span> (ID: <code className="font-mono bg-slate-100 dark:bg-slate-800 px-1 py-0.5 rounded text-amber-600">{deletingTenant.id}</code>)?
                </p>
                <p className="text-[11px] text-slate-400 mt-1">
                  This tenant will be removed from your active tenant registry view.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
              <button
                onClick={onClose}
                className="px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-semibold transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={onConfirm}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-semibold shadow-lg shadow-red-600/20 transition-colors flex items-center gap-1.5"
              >
                <Trash2 size={14} />
                Yes, Delete Tenant
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
