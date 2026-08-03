import React from 'react';
import { DynpageContentItem, DynpageComponentType, DynsiteFormField, DynsiteFormDetails } from '../types';
import { Flashcard } from './Flashcard';
import { TextRenderer } from './items/TextRenderer';
import { ImageRenderer } from './items/ImageRenderer';
import { SplitRenderer } from './items/SplitRenderer';
import { UrlRenderer } from './items/UrlRenderer';
import { FormRenderer } from './items/FormRenderer';
import { CollapsibleRenderer } from './items/CollapsibleRenderer';
import { KnowledgeMapRenderer } from './items/KnowledgeMapRenderer';

interface Props {
  item: DynpageContentItem;
  formFields?: (string | DynsiteFormField)[];
  forms?: Record<string, (string | DynsiteFormField)[] | DynsiteFormDetails>;
  formButtonText?: string;
  formGasUrl?: string;
  formId?: string;
  onNavigate?: (page: string) => void;
  theme?: string;
}

const isValidDate = (dateStr: string | null | undefined) => {
  if (!dateStr) return false;
  const d = new Date(dateStr);
  return !isNaN(d.getTime()) && d.getTime() > 0;
};

export const DynpageComponent: React.FC<Props> = ({ 
  item, 
  formFields = [], 
  forms = {}, 
  formButtonText, 
  formGasUrl, 
  formId, 
  onNavigate, 
  theme = "light" 
}) => {
  const now = new Date().getTime();
  if (isValidDate(item.validFrom) && new Date(item.validFrom!).getTime() > now) return null;
  if (isValidDate(item.validTo) && new Date(item.validTo!).getTime() < now) return null;

  // Safe checks to avoid runtime crash on mismatch formats
  const safeType = item.type ? item.type.toString().trim() : "";

  // Handle STYLE row type
  if (safeType.toLowerCase() === "style") {
    return <style dangerouslySetInnerHTML={{ __html: item.content }} />;
  }

  // Determine Component Type Match
  let componentType: DynpageComponentType | string = item.type;
  if (typeof item.type === "string") {
    const matched = Object.values(DynpageComponentType).find(
      val => val.toLowerCase() === (item.type as string).toLowerCase()
    );
    if (matched) componentType = matched;
  }

  switch (componentType) {
    case DynpageComponentType.TEXT:
      return <TextRenderer item={item} theme={theme} />;

    case DynpageComponentType.IMAGE:
      return <ImageRenderer item={item} theme={theme} />;

    case DynpageComponentType.SPLIT:
      return <SplitRenderer item={item} theme={theme} onNavigate={onNavigate} />;

    case DynpageComponentType.URL:
      return <UrlRenderer item={item} theme={theme} onNavigate={onNavigate} />;

    case DynpageComponentType.FORM:
      return (
        <FormRenderer
          item={item}
          formFields={formFields}
          forms={forms}
          formButtonText={formButtonText}
          formGasUrl={formGasUrl}
          formId={formId}
          theme={theme}
        />
      );

    case DynpageComponentType.CAROUSEL:
      return null; // Handled by carousel grouping logic in ContentRenderer

    case DynpageComponentType.COLLAPSIBLE:
      return <CollapsibleRenderer item={item} theme={theme} />;

    case DynpageComponentType.FLASHCARDS:
      return <Flashcard item={item} theme={theme} />;

    case DynpageComponentType.KNOWLEDGE_MAP:
      return <KnowledgeMapRenderer item={item} theme={theme} />;

    default:
      return null;
  }
};
