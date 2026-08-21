export enum DynpageComponentType {
  HERO = "Hero",
  TEXT = "Text",
  IMAGE = "Image",
  URL = "URL",
  CAROUSEL = "Carousel",
  SLIDER = "Slider",
  COLLAPSIBLE = "Collapsible",
  FLASHCARDS = "Flashcards",
  FORM = "Form",
  KNOWLEDGE_MAP = "KnowledgeMap",
  STYLE = "Style",
  SPLIT = "Split",
  DATA_SVG_IMAGE = "data_svg_image",
  BADGE = "Badge",
  COMPARISON_TABLE = "ComparisonTable",
  TABS = "Tabs",
  TESTIMONIAL = "Testimonial",
  BANNER = "Banner",
  STATS = "Stats",
}

export interface DynpageHeader {
  siteName: string;
  pageTitle: string;
  description: string;
  logoUrl: string;
  validFrom?: string;
  validTo?: string;
  theme?: string;
}

export interface DynpageContentItem {
  type: DynpageComponentType;
  content: string;
  imageUrl?: string;
  ctaLabel?: string;
  ctaUrl?: string;
  tags?: string[];
  rating?: number;
  validFrom?: string; // ISO date
  validTo?: string;   // ISO date
  styleOverride?: string;
  style?: string;
  id: string;
}

export interface DynpageData {
  header: DynpageHeader;
  content: DynpageContentItem[];
  sheetName: string;
}

export interface DynsiteFormField {
  label: string;
  type?: string;
  options?: string[];
  style?: string;
  validFrom?: string;
  validTo?: string;
}

export interface DynsiteFormDetails {
  id: string;
  title?: string;
  submitUrl?: string;
  style?: string;
  fields: (string | DynsiteFormField)[];
}

export interface DynsiteData {
  pages: Record<string, DynpageData>;
  settings: Record<string, string>;
  formFields: (string | DynsiteFormField)[]; // Legacy support
  forms?: Record<string, (string | DynsiteFormField)[] | DynsiteFormDetails>; // New: Multiple named forms
  homePage: string;
  _source?: string;
  _firestoreError?: string;
  _supabaseError?: string;
}

export interface DynsiteFormConfig {
  sheetName: string;
  fields: string[];
}
