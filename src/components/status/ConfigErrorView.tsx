import React from 'react';
import { Info } from 'lucide-react';

interface ConfigErrorViewProps {
  error: string | null;
}

export const ConfigErrorView: React.FC<ConfigErrorViewProps> = ({ error }) => {
  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-slate-50">
      <div className="max-w-md w-full bg-white p-8 rounded-2xl shadow-xl border border-red-100 text-center">
        <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-6">
          <Info size={32} />
        </div>
        <h2 className="text-2xl font-bold text-slate-900 mb-4">Configuration Required</h2>
        <p className="text-slate-600 mb-8 leading-relaxed">
          {error || "Please configure your environment variables to connect to your Google Spreadsheet or Firebase DB."}
        </p>
        <div className="p-4 bg-slate-50 rounded-xl text-left text-xs font-mono text-slate-500 overflow-x-auto space-y-1">
          <div>VITE_DYNSITE_GAS_URL</div>
          <div>VITE_DYNSITE_SPREADSHEET_ID</div>
          <div>VITE_TENANT_SPREADSHEET_ID</div>
        </div>
      </div>
    </div>
  );
};
