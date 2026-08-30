import React from 'react';
import { DynpageContentItem, DynpageComponentType, DynsiteFormField, DynsiteFormDetails } from '../types';
import { Flashcard } from './Flashcard';
import { DynsiteSlider } from './DynsiteSlider';
import { TextRenderer } from './items/TextRenderer';
import { ImageRenderer } from './items/ImageRenderer';
import { SplitRenderer } from './items/SplitRenderer';
import { UrlRenderer } from './items/UrlRenderer';
import { FormRenderer } from './items/FormRenderer';
import { CollapsibleRenderer } from './items/CollapsibleRenderer';
import { KnowledgeMapRenderer } from './items/KnowledgeMapRenderer';
import { HeroRenderer } from './items/HeroRenderer';
import { DataSvgImageRenderer } from './items/DataSvgImageRenderer';
import { BadgeRenderer } from './items/BadgeRenderer';
import { ComparisonTableRenderer } from './items/ComparisonTableRenderer';
import { TabsRenderer } from './items/TabsRenderer';
import { TestimonialRenderer } from './items/TestimonialRenderer';
import { BannerRenderer } from './items/BannerRenderer';
import { StatsRenderer } from './items/StatsRenderer';

import { cleanTailwindClassString } from '../utils/typographyUtils';

interface Props {
  item: DynpageContentItem;
  formFields?: (string | DynsiteFormField)[];
  forms?: Record<string, (string | DynsiteFormField)[] | DynsiteFormDetails>;
  formButtonText?: string;
  formGasUrl?: string;
  formId?: string;
  onNavigate?: (page: string) => void;
  theme?: string;
  settings?: Record<string, string>;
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
  theme = "light",
  settings = {}
}) => {
  const now = new Date().getTime();
  if (isValidDate(item.validFrom) && new Date(item.validFrom!).getTime() > now) return null;
  if (isValidDate(item.validTo) && new Date(item.validTo!).getTime() < now) return null;

  // Safe checks to avoid runtime crash on mismatch formats
  const safeType = item.type ? item.type.toString().trim() : "";
  const lowerType = safeType.toLowerCase();

  // Handle STYLE row type
  if (lowerType === "style") {
    return <style dangerouslySetInnerHTML={{ __html: item.content }} />;
  }

  // Handle DIVIDER row type
  if (lowerType === "divider") {
    const rawStyle = cleanTailwindClassString(item.styleOverride || item.style_override || (item as any)['style override'] || item.style || '');
    const hasStyle = rawStyle !== "";
    return (
      <div className={hasStyle ? rawStyle : "my-8 flex flex-col items-center justify-center gap-2"}>
        {item.content && <span>{item.content}</span>}
        <div className="w-px h-8 bg-current opacity-30 animate-ce-drop"></div>
      </div>
    );
  }

  // Handle SECTION or GROUP structural wrappers, form markers, and config rows
  if ([
    'section', 'section_start', 'section-start', 'sectionstart',
    'section_end', 'section-end', 'sectionend',
    'group', 'group_start', 'group-start', 'groupstart',
    'group_end', 'group-end', 'groupend',
    'config', 'setting', 'theme', 'formfield', 'field',
    'form_start', 'formstart', 'form_end', 'formend', 'header'
  ].includes(lowerType)) {
    return null;
  }

  // Handle BUTTONS or BUTTON type
  if (lowerType === "buttons" || lowerType === "button") {
    return <UrlRenderer item={item} theme={theme} onNavigate={onNavigate} />;
  }

  // Handle HEADING, PARAGRAPH, EYEBROW, SUB text variants
  if (['heading', 'paragraph', 'eyebrow', 'sub', 'subtitle', 'title', 'text', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6'].includes(lowerType)) {
    return <TextRenderer item={item} theme={theme} settings={settings} />;
  }

  // Handle DATA_SVG_IMAGE variants directly
  if (['data_svg_image', 'data_svg', 'datasvg', 'data_svg_img', 'datasvgimage', 'svg_image'].includes(lowerType)) {
    return <DataSvgImageRenderer item={item} theme={theme} settings={settings} onNavigate={onNavigate} />;
  }

  // Handle IMAGE & FRAME variants directly
  const isImageOrFrame = [
    'image', 'img', 'photo', 'picture',
    'frame_browser', 'frame_circle', 'frame_glass',
    'browser_frame', 'circle_frame', 'glass_frame',
    'browser', 'circle', 'glass',
    'image_circle', 'image_glass', 'image_browser'
  ].includes(lowerType) || lowerType.includes('circle') || lowerType.includes('glass') || lowerType.includes('browser');

  if (isImageOrFrame) {
    return <ImageRenderer item={item} theme={theme} settings={settings} />;
  }

  if (['badge', 'pill', 'tag', 'chip', 'label'].includes(lowerType)) {
    return <BadgeRenderer item={item} theme={theme} settings={settings} onNavigate={onNavigate} />;
  }

  if (['comparisontable', 'pricingtable', 'comparison_table', 'pricing_table', 'table', 'pricing'].includes(lowerType)) {
    return <ComparisonTableRenderer item={item} theme={theme} settings={settings} onNavigate={onNavigate} />;
  }

  if (['tabs', 'tab', 'segmented_control'].includes(lowerType)) {
    return <TabsRenderer item={item} theme={theme} settings={settings} onNavigate={onNavigate} />;
  }

  if (['testimonial', 'testimonials', 'review', 'quote'].includes(lowerType)) {
    return <TestimonialRenderer item={item} theme={theme} settings={settings} />;
  }

  if (['banner', 'notificationbanner', 'announcement', 'notification_banner', 'alert'].includes(lowerType)) {
    return <BannerRenderer item={item} theme={theme} settings={settings} onNavigate={onNavigate} />;
  }

  if (['stats', 'stat', 'metrics', 'kpi', 'metric'].includes(lowerType)) {
    return <StatsRenderer item={item} theme={theme} settings={settings} />;
  }

  // Determine Component Type Match
  let componentType: DynpageComponentType | string = item.type;
  if (typeof item.type === "string") {
    const matched = Object.values(DynpageComponentType).find(
      val => val.toLowerCase() === (item.type as string).toLowerCase()
    );
    if (matched) componentType = matched;
  }

  if (['hero', 'hero_title', 'hero_subtitle', 'hero_button', 'hero_cta'].includes(lowerType)) {
    return <HeroRenderer item={item} theme={theme} settings={settings} onNavigate={onNavigate} />;
  }

  switch (componentType) {
    case DynpageComponentType.HERO:
      return <HeroRenderer item={item} theme={theme} settings={settings} onNavigate={onNavigate} />;

    case DynpageComponentType.TEXT:
      return <TextRenderer item={item} theme={theme} settings={settings} />;

    case DynpageComponentType.IMAGE:
      return <ImageRenderer item={item} theme={theme} settings={settings} />;

    case DynpageComponentType.SPLIT:
      return <SplitRenderer item={item} theme={theme} settings={settings} onNavigate={onNavigate} />;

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

    case DynpageComponentType.SLIDER:
      return <DynsiteSlider items={[item]} theme={theme} settings={settings} onNavigate={onNavigate} />;

    case DynpageComponentType.COLLAPSIBLE:
      return <CollapsibleRenderer item={item} theme={theme} settings={settings} />;

    case DynpageComponentType.FLASHCARDS:
      return <Flashcard item={item} theme={theme} settings={settings} />;

    case DynpageComponentType.KNOWLEDGE_MAP:
      return <KnowledgeMapRenderer item={item} theme={theme} />;

    case DynpageComponentType.BADGE:
      return <BadgeRenderer item={item} theme={theme} settings={settings} onNavigate={onNavigate} />;

    case DynpageComponentType.COMPARISON_TABLE:
      return <ComparisonTableRenderer item={item} theme={theme} settings={settings} onNavigate={onNavigate} />;

    case DynpageComponentType.TABS:
      return <TabsRenderer item={item} theme={theme} settings={settings} onNavigate={onNavigate} />;

    case DynpageComponentType.TESTIMONIAL:
      return <TestimonialRenderer item={item} theme={theme} settings={settings} />;

    case DynpageComponentType.BANNER:
      return <BannerRenderer item={item} theme={theme} settings={settings} onNavigate={onNavigate} />;

    case DynpageComponentType.STATS:
      return <StatsRenderer item={item} theme={theme} settings={settings} />;

    default:
      return null;
  }
};
