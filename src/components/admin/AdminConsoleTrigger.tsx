import React from 'react';
import { Building2, ShieldCheck } from 'lucide-react';
import { resolveConfigValue } from '../../utils/configResolver';

interface AdminConsoleTriggerProps {
  onOpen: () => void;
  activeTenantName?: string;
  className?: string;
}

export const AdminConsoleTrigger: React.FC<AdminConsoleTriggerProps> = ({
  onOpen,
  activeTenantName,
  className = ''
}) => {
  const urlParams = new URLSearchParams(window.location.search);
  const isAdminParam = urlParams.get('admin') === 'true';
  const isAdminConfigEnabled = 
    resolveConfigValue('VITE_ENABLE_ADMIN_CONSOLE') === 'true' || 
    resolveConfigValue('VITE_ENABLE_ADMIN_CONSOLE') === true;

  const isEnabled = isAdminConfigEnabled || isAdminParam;

  if (!isEnabled) return null;

  return (
    <button
      onClick={onOpen}
      title="Open Central Tenant Registry Admin Console"
      className={`inline-flex items-center gap-2 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-md transition-all hover:scale-105 active:scale-95 ${className}`}
    >
      <Building2 size={15} />
      <span className="hidden sm:inline">Tenant Registry</span>
      {activeTenantName && (
        <span className="px-1.5 py-0.5 rounded-md bg-indigo-800 text-[10px] font-mono font-normal">
          {activeTenantName}
        </span>
      )}
      <ShieldCheck size={13} className="text-indigo-200" />
    </button>
  );
};
