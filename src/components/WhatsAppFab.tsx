import React, { useState } from 'react';
import { MessageCircle, X, Send } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { getSettingValue } from '../utils/configResolver';
import { UiStyleMode } from '../utils/uiStyle';

interface WhatsAppFabProps {
  settings?: Record<string, string>;
  uiStyle?: UiStyleMode;
  siteName?: string;
}

export const WhatsAppFab: React.FC<WhatsAppFabProps> = ({
  settings = {},
  uiStyle = 'default',
  siteName = 'Support',
}) => {
  const [isOpen, setIsOpen] = useState(false);

  const explicitEnabled = getSettingValue(settings, ['whatsapp_enabled', 'enable_whatsapp']);
  if (explicitEnabled === 'false' || explicitEnabled === 'off') return null;

  const rawNumber = getSettingValue(settings, [
    'whatsapp_number',
    'whatsapp',
    'footer_whatsapp',
    'contact_whatsapp',
  ]);
  if (!rawNumber) return null;

  if (uiStyle !== 'sunrise' && explicitEnabled !== 'true') {
    return null;
  }

  const digits = rawNumber.replace(/[^\d]/g, '');
  if (!digits) return null;

  const displayName =
    getSettingValue(settings, ['whatsapp_name', 'teacher_name', 'header_site_name', 'site_name']) ||
    siteName;
  const greeting =
    getSettingValue(settings, ['whatsapp_message', 'whatsapp_greeting']) ||
    'Namaste! Have a question about upcoming programs or sessions? Message us directly on WhatsApp.';
  const prefillText = encodeURIComponent(
    getSettingValue(settings, ['whatsapp_prefill']) || `Hi ${displayName}, I would like to know more.`
  );
  const waHref = `https://wa.me/${digits}?text=${prefillText}`;

  return (
    <div className="fixed bottom-20 md:bottom-6 right-4 md:right-6 z-40 flex flex-col items-end gap-3">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.96 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="w-[300px] rounded-[20px] bg-white border border-[#F2E4D0] shadow-[0_18px_40px_rgba(60,20,0,0.22)] overflow-hidden text-[#2E2520]"
            role="dialog"
            aria-label="WhatsApp quick chat"
          >
            <div className="bg-[#1E6B3E] text-white px-4 py-3.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center font-bold text-sm shrink-0">
                  {(displayName || 'W')[0]}
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-semibold truncate">{displayName}</div>
                  <div className="text-[11px] text-emerald-100 truncate">WhatsApp</div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close WhatsApp card"
                className="w-8 h-8 rounded-full hover:bg-white/15 flex items-center justify-center transition-colors shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 bg-[#FFF4E0] space-y-3">
              <div className="bg-white rounded-2xl rounded-tl-sm p-3.5 text-[13px] leading-relaxed text-[#2E2520] border border-[#F2E4D0] shadow-xs">
                {greeting}
              </div>
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full min-h-[44px] rounded-full bg-[#1E6B3E] hover:bg-[#175732] text-white text-sm font-semibold flex items-center justify-center gap-2 shadow-sm transition-colors"
              >
                <Send className="w-4 h-4" />
                <span>Chat on WhatsApp</span>
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={() => setIsOpen(prev => !prev)}
        aria-label={isOpen ? 'Close WhatsApp chat' : 'Open WhatsApp chat'}
        aria-expanded={isOpen}
        className="w-[58px] h-[58px] rounded-full bg-[#1E6B3E] hover:bg-[#175732] active:scale-[0.97] text-white shadow-[0_10px_24px_rgba(0,0,0,0.22)] flex items-center justify-center transition-all cursor-pointer"
      >
        {isOpen ? <X className="w-6 h-6" /> : <MessageCircle className="w-6 h-6" />}
      </button>
    </div>
  );
};
