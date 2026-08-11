import React from 'react';
import { CalendarX, ShieldAlert, Clock, Settings, ArrowLeft } from 'lucide-react';
import { TenantRecord } from '../../types/tenant';

interface TenantInvalidViewProps {
  tenant: TenantRecord | null;
  statusReason: string;
  onOpenAdminConsole?: () => void;
}

export const TenantInvalidView: React.FC<TenantInvalidViewProps> = ({
  tenant,
  statusReason,
  onOpenAdminConsole,
}) => {
  const tenantDisplayName = tenant?.tenantName || tenant?.site_spreadsheetName || tenant?.site_Title || 'Tenant Site';
  const validFromStr = tenant?.validFrom ? new Date(tenant.validFrom).toLocaleDateString(undefined, { dateStyle: 'medium' }) : 'Unrestricted';
  const validToStr = tenant?.validTo ? new Date(tenant.validTo).toLocaleDateString(undefined, { dateStyle: 'medium' }) : 'Unrestricted';

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100">
      <div className="max-w-lg w-full bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-700 p-8 text-center space-y-6">
        <div className="w-16 h-16 bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 rounded-2xl flex items-center justify-center mx-auto shadow-inner">
          <CalendarX size={36} />
        </div>

        <div>
          <span className="inline-block px-3 py-1 bg-amber-100 dark:bg-amber-900/50 text-amber-800 dark:text-amber-300 text-xs font-semibold rounded-full uppercase tracking-wider mb-2">
            Site Unavailable
          </span>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            {tenantDisplayName}
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
            This tenant website is currently not active or falls outside its validity period.
          </p>
        </div>

        <div className="bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-800/60 rounded-xl p-4 text-left space-y-3">
          <div className="flex items-start gap-3">
            <ShieldAlert size={20} className="text-amber-600 dark:text-amber-400 mt-0.5 flex-shrink-0" />
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-amber-900 dark:text-amber-300">
                Status Message
              </h3>
              <p className="text-sm font-semibold text-amber-800 dark:text-amber-200 mt-0.5">
                {statusReason || 'Tenant site is not active or has expired.'}
              </p>
            </div>
          </div>

          {(tenant?.validFrom || tenant?.validTo) && (
            <div className="pt-2 border-t border-amber-200/60 dark:border-amber-800/50 grid grid-cols-2 gap-2 text-xs">
              <div>
                <span className="text-slate-500 dark:text-slate-400 block font-medium">Valid From:</span>
                <span className="font-semibold text-slate-700 dark:text-slate-200">{validFromStr}</span>
              </div>
              <div>
                <span className="text-slate-500 dark:text-slate-400 block font-medium">Valid To:</span>
                <span className="font-semibold text-slate-700 dark:text-slate-200">{validToStr}</span>
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
          {onOpenAdminConsole && (
            <button
              onClick={onOpenAdminConsole}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-semibold transition-colors shadow-sm"
            >
              <Settings size={16} />
              Open Admin Console
            </button>
          )}

          <a
            href="?tenant=default"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 rounded-xl text-sm font-semibold transition-colors"
          >
            <ArrowLeft size={16} />
            Go to Default Site
          </a>
        </div>
      </div>
    </div>
  );
};
