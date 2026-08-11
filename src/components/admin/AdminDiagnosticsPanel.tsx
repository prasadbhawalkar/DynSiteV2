import React from 'react';
import { motion } from 'motion/react';
import { Bug, RotateCcw, Copy, Check, X, Terminal, Code } from 'lucide-react';
import { RegistryDiagnostics } from '../../services/tenantService';

interface AdminDiagnosticsPanelProps {
  showDiagnostics: boolean;
  diagnostics: RegistryDiagnostics | null;
  loading: boolean;
  copiedRawJson: boolean;
  onForceLiveFetch: () => void;
  onCopyRawJson: () => void;
  onClose: () => void;
}

export const AdminDiagnosticsPanel: React.FC<AdminDiagnosticsPanelProps> = ({
  showDiagnostics,
  diagnostics,
  loading,
  copiedRawJson,
  onForceLiveFetch,
  onCopyRawJson,
  onClose
}) => {
  if (!showDiagnostics) return null;

  return (
    <motion.div
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: 'auto' }}
      exit={{ opacity: 0, height: 0 }}
      className="bg-amber-50/70 dark:bg-slate-950 border-b border-amber-200 dark:border-amber-900/50 p-6 space-y-4"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-amber-900 dark:text-amber-300 font-bold text-sm">
          <Bug size={18} className="text-amber-600 dark:text-amber-400" />
          Spreadsheet Fetch & Parser Diagnostics
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={onForceLiveFetch}
            disabled={loading}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg font-medium text-xs shadow transition-colors disabled:opacity-50"
          >
            <RotateCcw size={13} className={loading ? "animate-spin" : ""} />
            Force Live Fetch from GAS (Clear Cache)
          </button>
          <button
            onClick={onCopyRawJson}
            disabled={!diagnostics?.rawJsonResponse}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-900 text-white rounded-lg font-medium text-xs shadow transition-colors disabled:opacity-50"
          >
            {copiedRawJson ? <Check size={13} className="text-emerald-400" /> : <Copy size={13} />}
            {copiedRawJson ? "Copied Raw JSON!" : "Copy Raw JSON"}
          </button>
          <button
            onClick={onClose}
            className="p-1 rounded text-amber-700 dark:text-amber-400 hover:bg-amber-200/50 dark:hover:bg-amber-900/30"
          >
            <X size={16} />
          </button>
        </div>
      </div>

      {diagnostics ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          {/* Info Card */}
          <div className="bg-white dark:bg-slate-900 border border-amber-200 dark:border-slate-800 rounded-xl p-4 space-y-2">
            <h4 className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
              <Terminal size={14} className="text-amber-600" /> Endpoint & Extracted Summary
            </h4>
            <div className="space-y-1.5 text-slate-600 dark:text-slate-400">
              <div>
                <span className="font-semibold text-slate-700 dark:text-slate-300">Spreadsheet ID: </span>
                <code className="bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded text-amber-700 dark:text-amber-300 font-mono">
                  {diagnostics.spreadsheetId}
                </code>
              </div>
              <div>
                <span className="font-semibold text-slate-700 dark:text-slate-300">GAS Endpoint URL: </span>
                <span className="break-all font-mono text-[11px] text-slate-500">{diagnostics.gasUrl}</span>
              </div>
              <div>
                <span className="font-semibold text-slate-700 dark:text-slate-300">Timestamp: </span>
                <span>{new Date(diagnostics.timestamp).toLocaleString()}</span>
              </div>
              <div>
                <span className="font-semibold text-slate-700 dark:text-slate-300">Extracted Tenants Count: </span>
                <span className={`font-bold px-2 py-0.5 rounded-full text-xs ${diagnostics.extractedCount > 0 ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300' : 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300'}`}>
                  {diagnostics.extractedCount} tenant(s)
                </span>
              </div>
              {diagnostics.error && (
                <div className="p-2.5 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 rounded-lg text-red-700 dark:text-red-300 font-medium">
                  Error: {diagnostics.error}
                </div>
              )}
            </div>

            <div className="pt-2">
              <h5 className="font-semibold text-slate-700 dark:text-slate-300 mb-1">Parser Step-by-Step Logs:</h5>
              <div className="bg-slate-900 text-emerald-400 font-mono text-[11px] p-2.5 rounded-lg max-h-36 overflow-y-auto space-y-1">
                {diagnostics.logs.map((log, i) => (
                  <div key={`diag-log-${i}-${log.substring(0, 15)}`}>{log}</div>
                ))}
              </div>
            </div>
          </div>

          {/* Raw JSON Viewer */}
          <div className="bg-white dark:bg-slate-900 border border-amber-200 dark:border-slate-800 rounded-xl p-4 flex flex-col h-full min-h-[220px]">
            <h4 className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5 mb-2">
              <Code size={14} className="text-amber-600" /> Raw Response JSON from GAS
            </h4>
            {diagnostics.rawJsonResponse ? (
              <pre className="flex-1 bg-slate-950 text-slate-200 font-mono text-[11px] p-3 rounded-lg overflow-auto max-h-[260px]">
                {JSON.stringify(diagnostics.rawJsonResponse, null, 2)}
              </pre>
            ) : (
              <div className="flex-1 flex items-center justify-center text-slate-400 bg-slate-100 dark:bg-slate-800/50 rounded-lg text-xs italic p-6">
                No raw JSON response recorded yet. Click "Force Live Fetch" above to test the GAS endpoint directly.
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="p-4 text-center text-xs text-slate-500">
          No diagnostic data captured yet. Click "Force Live Fetch from GAS" above to query the endpoint.
        </div>
      )}
    </motion.div>
  );
};
