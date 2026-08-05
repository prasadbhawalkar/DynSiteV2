import React, { useEffect, useRef } from 'react';
import { DynsiteData, DynpageData } from '../types';
import { motion } from 'motion/react';
import { CreditCard, ShieldCheck, ArrowLeft, AlertTriangle, ArrowRight, Landmark } from 'lucide-react';
import { DynpageComponent } from './DynpageComponent';
import { getPaymentThemeClasses } from '../utils/themeUtils';

interface Props {
  siteData: DynsiteData;
  pageData: DynpageData;
  theme: string;
  onNavigate: (page: string) => void;
}

export const DynsitePayments: React.FC<Props> = ({ siteData, pageData, theme, onNavigate }) => {
  const containerRef = useRef<HTMLDivElement>(null);

  // Extract config variables from Settings (case-insensitive and highly flexible keys)
  const settings = siteData.settings || {};
  
  const getSetting = (keys: string[]): string => {
    for (const key of keys) {
      const foundKey = Object.keys(settings).find(
        k => k.toLowerCase() === key.toLowerCase()
      );
      if (foundKey && settings[foundKey]) {
        return settings[foundKey].trim();
      }
    }
    return '';
  };

  const isPaymentsEnabled = import.meta.env.VITE_ENABLE_PAYMENTS === 'true' || import.meta.env.VITE_ENABLE_PAYMENTS === true;
  const buttonId = getSetting(['payment_button_id', 'razorpay_button_id', 'button_id']);
  const gatewayName = getSetting(['payment_gateway_name', 'gateway_name']) || 'Razorpay Secured';
  const customInstructions = getSetting(['payment_instructions', 'instructions']);

  useEffect(() => {
    if (!containerRef.current || !buttonId || !isPaymentsEnabled) return;

    // Reset container to avoid duplicate button rendering during mounting/re-rendering
    containerRef.current.innerHTML = '';

    const form = document.createElement('form');
    form.id = 'razorpay-button-form';
    form.className = 'flex justify-center w-full my-4';

    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/payment-button.js';
    script.setAttribute('data-payment_button_id', buttonId);
    script.async = true;

    form.appendChild(script);
    containerRef.current.appendChild(form);

    return () => {
      if (containerRef.current) {
        containerRef.current.innerHTML = '';
      }
    };
  }, [buttonId, isPaymentsEnabled]);

  // Handle CSS classes for each theme utilising centralized styling definitions to ensure perfect visual pairing
  const {
    containerBg,
    textMuted,
    textHeader,
    btnBackClass,
    badgeClass,
    instructionsClass,
    alertClass,
  } = getPaymentThemeClasses(theme);

  // Handle scenario where Payments feature is loaded, but deactivated from Spreadsheet Config
  if (!isPaymentsEnabled) {
    return (
      <div className="max-w-2xl mx-auto my-12 text-center p-8 bg-amber-50 border border-amber-200 rounded-3xl shadow-sm text-slate-700">
        <AlertTriangle size={32} className="text-amber-500 mx-auto mb-4 animate-bounce" />
        <h3 className="text-lg font-bold text-slate-900 mb-2">Service Temporarily Unavailable</h3>
        <p className="text-slate-600 mb-6 text-sm">
          The payments gateway is currently undergoing scheduled maintenance or is disabled by the administrator.
        </p>
        <button
          onClick={() => onNavigate('Home')}
          className="inline-flex items-center gap-2 text-sm font-bold text-indigo-600 hover:underline"
        >
          <ArrowLeft size={16} /> Return to Home
        </button>
      </div>
    );
  }

  return (
    <div className="w-full">
      {/* Top Navigation Row */}
      <div className="flex justify-start mb-6">
        <button onClick={() => onNavigate('Home')} className={btnBackClass}>
          <ArrowLeft size={16} /> Back to Homepage
        </button>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
        className={containerBg}
      >
        {/* Secure Banner Header */}
        <div className="flex items-center gap-2 mb-6 opacity-85">
          <ShieldCheck size={18} className="text-emerald-500 animate-pulse" />
          <span className="text-xs font-bold uppercase tracking-widest text-emerald-500 font-mono">
            SSL 256-Bit Encrypted Connection
          </span>
        </div>

        <h2 className={textHeader}>{pageData.header.pageTitle || 'Safe Checkout'}</h2>
        <p className={`${textMuted} mb-8 leading-relaxed`}>
          {pageData.header.description || 'Secure online checkout powered by your chosen dynamic integration.'}
        </p>

        {/* Custom Admin Instructions / Taglines */}
        {customInstructions && (
          <div className={instructionsClass}>
            {customInstructions}
          </div>
        )}

        {/* Missing Payment Button Id Configuration Panel */}
        {!buttonId ? (
          <div className={alertClass}>
            <div className="flex items-center gap-2 font-black">
              <AlertTriangle size={18} className="text-red-500 animate-pulse" />
              <span>Missing Payment Configuration</span>
            </div>
            <p className="leading-relaxed text-xs">
              The payment gateway config variable is missing. To resolve, edit your <strong>_Settings</strong> (or <strong>Settings</strong>) tab in your spreadsheet, add a row with <strong>type</strong> as <code>Config</code>, <strong>content</strong> as <code>payment_button_id</code>, and paste your copy of Razorpay payment button ID (e.g. <code>pl_xxxxxxxxxxxxxx</code>) inside the <strong>ctaUrl</strong> column.
            </p>
          </div>
        ) : (
          <div className="flex flex-col items-center my-8 p-6 bg-slate-50/50 dark:bg-black/25 rounded-2xl border border-dashed border-slate-200 dark:border-zinc-800">
            <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 mb-4 font-mono">
              Process Checkout via {gatewayName}
            </span>
            
            {/* The mounting container for Razorpay Payment Form */}
            <div ref={containerRef} className="w-full flex justify-center py-2" />

            <div className="flex flex-wrap items-center justify-center gap-3 mt-6">
              <span className={badgeClass}>
                <CreditCard size={13} className="text-slate-400" /> Card Checkout
              </span>
              <span className={badgeClass}>
                <Landmark size={13} className="text-slate-400" /> UPI / Net Banking
              </span>
            </div>
          </div>
        )}

        {/* Content rows provided in the hidden _Payments spreadsheet sheet */}
        {pageData.content && pageData.content.length > 0 && (
          <div className="mt-10 pt-8 border-t border-slate-100 dark:border-zinc-850 space-y-4">
            <p className={`${textMuted} font-semibold uppercase tracking-wider text-xs mb-4 font-mono`}>
              Additional Checkout Details
            </p>
            {pageData.content.map((item, idx) => (
              <DynpageComponent
                key={`pmt-item-${item.id || ''}-${idx}`}
                item={item}
                siteData={siteData}
                onNavigate={onNavigate}
                theme={theme}
              />
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
};
