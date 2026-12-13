import React from 'react';
import { DynpageContentItem, DynsiteFormField, DynsiteFormDetails } from '../../types';
import { DynsiteForm } from '../DynsiteForm';

interface FormRendererProps {
  item: DynpageContentItem;
  formFields?: (string | DynsiteFormField)[];
  forms?: Record<string, (string | DynsiteFormField)[] | DynsiteFormDetails>;
  formButtonText?: string;
  formGasUrl?: string;
  formId?: string;
  theme?: string;
}

export const FormRenderer: React.FC<FormRendererProps> = ({
  item,
  formFields = [],
  forms = {},
  formButtonText,
  formGasUrl,
  formId,
  theme = 'light'
}) => {
  // Collect candidate form keys in priority order
  const candidates = [
    item.ctaUrl,
    item.content,
    item.ctaLabel,
    item.styleOverride,
    formId
  ].map(k => (k ? k.toString().trim() : '')).filter(Boolean);

  let formObj: any = null;
  let resolvedFormKey = candidates[0] || 'default';

  // 1. Exact match
  for (const cand of candidates) {
    if (forms[cand]) {
      formObj = forms[cand];
      resolvedFormKey = cand;
      break;
    }
  }

  // 2. Case-insensitive match
  if (!formObj) {
    for (const cand of candidates) {
      const matchKey = Object.keys(forms).find(k => k.toLowerCase() === cand.toLowerCase());
      if (matchKey && forms[matchKey]) {
        formObj = forms[matchKey];
        resolvedFormKey = matchKey;
        break;
      }
    }
  }

  // 3. Fallback to first available form if forms exist
  const formKeys = Object.keys(forms);
  if (!formObj && formKeys.length > 0) {
    resolvedFormKey = formKeys[0];
    formObj = forms[resolvedFormKey];
  }

  let selectedFields: (string | DynsiteFormField)[] = [];
  let formTitle = '';
  let activeFormGasUrl = formGasUrl;
  let formContainerStyle = item.styleOverride || item.style_override || (item as any)['style override'] || item.style || '';

  if (formObj) {
    if (Array.isArray(formObj)) {
      selectedFields = formObj;
    } else {
      selectedFields = formObj.fields || [];
      formTitle = formObj.title || '';
      if (formObj.submitUrl) {
        activeFormGasUrl = formObj.submitUrl;
      }
      if (formObj.style) {
        formContainerStyle = `${formObj.style} ${formContainerStyle}`.trim();
      }
    }
  }

  if (!selectedFields || selectedFields.length === 0) {
    selectedFields = formFields;
  }

  let captionClass = "text-slate-600 mb-6 text-center text-base";
  if (theme === "sunrise") captionClass = "text-[#5C4F45] mb-6 text-center text-[17px] leading-[1.6]";
  else if (theme === "dark" || theme === "slate") captionClass = "text-zinc-400 mb-6 text-center text-base";
  else if (theme === "retro") captionClass = "text-[#1a1a1a] font-mono font-bold uppercase tracking-tight mb-6 text-center text-sm";
  else if (theme === "warm" || theme === "cream") captionClass = "text-[#5c4a40] font-serif mb-6 text-center text-lg";

  return (
    <div className="my-12 w-full">
      {item.content && <p className={captionClass}>{item.content}</p>}
      <DynsiteForm 
        fields={selectedFields} 
        title={formTitle || item.ctaLabel}
        buttonText={item.ctaLabel || formButtonText} 
        customFormGasUrl={activeFormGasUrl}
        formId={resolvedFormKey !== 'default' ? resolvedFormKey : formId}
        theme={theme}
        containerStyle={formContainerStyle}
      />
    </div>
  );
};
