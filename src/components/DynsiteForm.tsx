import React, { useState } from 'react';
import { dynsiteService } from '../services/dynasiteService';
import { motion } from 'motion/react';
import { Send, CheckCircle2, AlertCircle } from 'lucide-react';
import { getThemeClasses } from '../utils/themeUtils';

import { DynsiteFormField } from '../types';

interface Props {
  fields: (string | DynsiteFormField)[];
  buttonText?: string;
  customFormGasUrl?: string;
  formId?: string;
  theme?: string;
  title?: string;
  containerStyle?: string;
}

const isValidDate = (dateStr: string | null | undefined) => {
  if (!dateStr) return false;
  const d = new Date(dateStr);
  return !isNaN(d.getTime()) && d.getTime() > 0;
};

export const DynsiteForm: React.FC<Props> = ({ fields, buttonText, customFormGasUrl, formId, theme = 'light', title, containerStyle = '' }) => {
  const [formData, setFormData] = useState<Record<string, string>>({});
  const [honeypot, setHoneypot] = useState('');
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');

  const { formContainerClass, formLabelClass, formInputClass, formBtnClass } = getThemeClasses(theme);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (honeypot) {
      // Silently ignore bot submission
      setStatus('success');
      return;
    }
    setStatus('submitting');
    try {
      await dynsiteService.submitForm(formData, customFormGasUrl, formId);
      setStatus('success');
      setFormData({});
    } catch (err) {
      console.error(err);
      setStatus('error');
    }
  };

  if (status === 'success') {
    return (
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="p-8 bg-emerald-50 border border-emerald-200 rounded-2xl text-center"
      >
        <CheckCircle2 className="mx-auto text-emerald-500 mb-4" size={48} />
        <h3 className="text-xl font-bold text-emerald-900 mb-2 font-sans">Thank you!</h3>
        <p className="text-emerald-700 text-sm">Your response has been recorded.</p>
        <button 
          onClick={() => setStatus('idle')}
          className="mt-6 text-emerald-600 font-bold hover:underline text-xs uppercase tracking-wider"
        >
          Send another response
        </button>
      </motion.div>
    );
  }

  const now = new Date().getTime();
  const visibleFields = fields.filter(f => {
    const field = typeof f === 'string' ? { label: f } : f;
    if (isValidDate(field.validFrom) && new Date(field.validFrom!).getTime() > now) return false;
    if (isValidDate(field.validTo) && new Date(field.validTo!).getTime() < now) return false;
    return true;
  });

  if (visibleFields.length === 0) {
    return (
      <div className="p-8 bg-amber-50 border border-amber-200 rounded-2xl text-center">
        <AlertCircle className="mx-auto text-amber-500 mb-4" size={32} />
        <h3 className="text-lg font-bold text-amber-900 mb-2">Form Configuration Missing</h3>
        <p className="text-amber-700 text-sm">
          No fields were found for this form. Please ensure your Settings tab has a 
          <strong> UserForm</strong> marker with fields listed below it.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className={`space-y-6 ${formContainerClass} ${containerStyle}`}>
      <h3 className="text-2xl font-black tracking-tight mb-4">{title || 'Contact Us'}</h3>
      {visibleFields.map((f, idx) => {
        const field = typeof f === 'string' ? { label: f } : f;
        const label = field.label;
        const type = field.type?.toLowerCase() || (
          label.toLowerCase().includes('comment') || label.toLowerCase().includes('message') ? 'textarea' :
          label.toLowerCase().includes('email') ? 'email' :
          label.toLowerCase().includes('date') ? 'date' :
          'text'
        );

        const fieldStyle = field.style || '';

        return (
          <div key={`field-${formId || 'f'}-${idx}-${label || ''}`} className={`space-y-2 ${fieldStyle}`}>
            <label className={formLabelClass}>
              {label}
            </label>
            
            {type === 'textarea' ? (
              <textarea
                required
                className={`w-full min-h-[120px] outline-none ${formInputClass}`}
                value={formData[label] || ''}
                onChange={e => setFormData({ ...formData, [label]: e.target.value })}
              />
            ) : type === 'select' && field.options ? (
              <select
                required
                className={`w-full outline-none ${formInputClass}`}
                value={formData[label] || ''}
                onChange={e => setFormData({ ...formData, [label]: e.target.value })}
              >
                <option value="">Select an option</option>
                {field.options.map((opt, oIdx) => (
                  <option key={`opt-${formId || 'f'}-${idx}-${oIdx}-${opt}`} value={opt}>{opt}</option>
                ))}
              </select>
            ) : type === 'radio' && field.options ? (
              <div className="flex flex-wrap gap-4 pt-1">
                {field.options.map((opt, oIdx) => (
                  <label key={`radio-${formId || 'f'}-${idx}-${oIdx}-${opt}`} className="flex items-center gap-2 cursor-pointer group">
                    <input
                      type="radio"
                      name={label}
                      required
                      className="w-4 h-4 text-indigo-600 border-slate-300 focus:ring-indigo-500 cursor-pointer"
                      value={opt}
                      checked={formData[label] === opt}
                      onChange={e => setFormData({ ...formData, [label]: e.target.value })}
                    />
                    <span className="text-sm font-medium transition-colors">{opt}</span>
                  </label>
                ))}
              </div>
            ) : (
              <input
                type={type}
                required
                className={`w-full outline-none ${formInputClass}`}
                value={formData[label] || ''}
                onChange={e => setFormData({ ...formData, [label]: e.target.value })}
              />
            )}
          </div>
        );
      })}

      {/* Honeypot field - hidden from users */}
      <div className="hidden" aria-hidden="true">
        <input 
          type="text" 
          name="website_url" 
          tabIndex={-1} 
          autoComplete="off"
          value={honeypot}
          onChange={e => setHoneypot(e.target.value)}
        />
      </div>
      
      <button
        type="submit"
        disabled={status === 'submitting'}
        className={formBtnClass}
      >
        <span>{status === 'submitting' ? 'Sending...' : (buttonText || 'Submit')}</span>
        <Send size={16} />
      </button>

      {status === 'error' && (
        <p className="text-red-500 text-sm text-center font-medium">Something went wrong. Please try again.</p>
      )}
    </form>
  );
};
