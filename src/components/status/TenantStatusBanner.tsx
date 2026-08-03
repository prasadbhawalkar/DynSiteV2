import React from 'react';
import { Clock } from 'lucide-react';

interface TenantStatusBannerProps {
  warningMessage: string | null;
}

export const TenantStatusBanner: React.FC<TenantStatusBannerProps> = ({ warningMessage }) => {
  if (!warningMessage) return null;

  return (
    <div className="bg-amber-600 text-white py-2 px-4 text-center text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 shadow-sm">
      <Clock size={15} />
      <span>Tenant Alert: {warningMessage}</span>
    </div>
  );
};
