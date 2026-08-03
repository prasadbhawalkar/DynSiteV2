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
  const formKey = item.ctaUrl || 'default';
  const formObj = forms[formKey];
  
  let selectedFields: (string | DynsiteFormField)[] = [];
  let formTitle = '';
  let activeFormGasUrl = formGasUrl;

  if (formObj) {
    if (Array.isArray(formObj)) {
      selectedFields = formObj;
    } else {
      selectedFields = formObj.fields || [];
      formTitle = formObj.title || '';
      if (formObj.submitUrl) {
        activeFormGasUrl = formObj.submitUrl;
      }
    }
  } else {
    selectedFields = formFields;
  }

  let captionClass = "text-slate-600 mb-6 text-center text-base";
  if (theme === "dark" || theme === "slate") captionClass = "text-zinc-400 mb-6 text-center text-base";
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
        formId={formKey !== 'default' ? formKey : formId}
        theme={theme}
      />
    </div>
  );
};
