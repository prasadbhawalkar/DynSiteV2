import React from 'react';
import { AlertCircle } from 'lucide-react';

interface DebugInspectorProps {
  isDebug: boolean;
  debugData: any;
}

export const DebugInspector: React.FC<DebugInspectorProps> = ({ isDebug, debugData }) => {
  if (!isDebug) return null;

  return (
    <div className="mt-20 p-6 bg-slate-900 rounded-2xl overflow-hidden border border-slate-800">
      <h3 className="text-white font-bold mb-4 flex items-center gap-2 font-mono">
        <AlertCircle size={18} className="text-amber-400" />
        Dynasite Debug Inspector
      </h3>
      <pre className="text-[10px] text-emerald-400 font-mono overflow-auto max-h-[500px]">
        {JSON.stringify(debugData, null, 2)}
      </pre>
    </div>
  );
};
