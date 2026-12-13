import { getSettingValue, resolveConfigValue } from './configResolver';

export type UiStyleMode = 'default' | 'sunrise';

export type SunriseSectionKey =
  | 'section_one'
  | 'section_two'
  | 'section_three'
  | 'section_four'
  | 'section_five'
  | 'section_six'
  | 'section_seven'
  | 'section_eight';

export interface SunriseSectionSpec {
  key: SunriseSectionKey;
  cssClass: string;
  bgHex: string;
  eyebrowHex: string;
  isDarkTextSurface?: boolean;
  hasSunCircles?: boolean;
}

export const SUNRISE_SECTIONS: Record<SunriseSectionKey, SunriseSectionSpec> = {
  section_one: {
    key: 'section_one',
    cssClass: 'sunrise-section sunrise-section-one relative overflow-hidden scroll-mt-[72px]',
    bgHex: '#FFF1D6',
    eyebrowHex: '#B04F06',
    hasSunCircles: true,
  },
  section_two: {
    key: 'section_two',
    cssClass: 'sunrise-section sunrise-section-two relative scroll-mt-[72px]',
    bgHex: '#EAF4FB',
    eyebrowHex: '#1F66A3',
  },
  section_three: {
    key: 'section_three',
    cssClass: 'sunrise-section sunrise-section-three relative scroll-mt-[72px]',
    bgHex: '#FFFFFF',
    eyebrowHex: '#B04F06',
  },
  section_four: {
    key: 'section_four',
    cssClass: 'sunrise-section sunrise-section-four relative scroll-mt-[72px]',
    bgHex: '#E9F6EE',
    eyebrowHex: '#2A7048',
  },
  section_five: {
    key: 'section_five',
    cssClass: 'sunrise-section sunrise-section-five relative scroll-mt-[72px]',
    bgHex: '#FDE9DC',
    eyebrowHex: '#A84A05',
  },
  section_six: {
    key: 'section_six',
    cssClass: 'sunrise-section sunrise-section-six relative scroll-mt-[72px]',
    bgHex: '#FFE3A8',
    eyebrowHex: '#A84A05',
  },
  section_seven: {
    key: 'section_seven',
    cssClass: 'sunrise-section sunrise-section-seven relative scroll-mt-[72px]',
    bgHex: '#F2EDFA',
    eyebrowHex: '#6B4BA8',
  },
  section_eight: {
    key: 'section_eight',
    cssClass: 'sunrise-section sunrise-section-eight relative scroll-mt-[72px] text-white',
    bgHex: '#A84A0C',
    eyebrowHex: '#FFFFFF',
    isDarkTextSurface: true,
  },
};

const SECTION_TOKEN_ALIASES: Array<[RegExp, SunriseSectionKey]> = [
  [/\bsection[_\s-]*(one|1)\b/i, 'section_one'],
  [/\bsection[_\s-]*(two|2)\b/i, 'section_two'],
  [/\bsection[_\s-]*(three|3)\b/i, 'section_three'],
  [/\bsection[_\s-]*(four|4)\b/i, 'section_four'],
  [/\bsection[_\s-]*(five|5)\b/i, 'section_five'],
  [/\bsection[_\s-]*(six|6)\b/i, 'section_six'],
  [/\bsection[_\s-]*(seven|7)\b/i, 'section_seven'],
  [/\bsection[_\s-]*(eight|8)\b/i, 'section_eight'],
];

/**
 * Resolves global UI style mode from URL (?ui=sunrise) or spreadsheet _Settings (UI_Style = sunrise).
 */
export function resolveUiStyle(settings?: Record<string, any> | null): UiStyleMode {
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    const paramVal = (params.get('ui') || params.get('design') || params.get('ui_style') || '')
      .trim()
      .toLowerCase();
    if (paramVal === 'sunrise' || paramVal === 'v2' || paramVal === 'design_v2') {
      return 'sunrise';
    }
    if (paramVal === 'default' || paramVal === 'classic') {
      return 'default';
    }
  }

  const fromConfig = resolveConfigValue('UI_Style', settings as Record<string, string>);
  const fromAliases = getSettingValue(settings, [
    'ui_style',
    'uiStyle',
    'ui_design',
    'uiDesign',
    'design_system',
    'designSystem',
    'design_mode',
    'designMode',
    'ui_variant',
  ]);

  const raw = String(fromConfig || fromAliases || '').trim().toLowerCase();
  if (raw === 'sunrise' || raw === 'sunrise_v2' || raw === 'design_v2' || raw === 'warm_sunrise') {
    return 'sunrise';
  }
  return 'default';
}

/**
 * Detects `section_one` .. `section_eight` (or `section_1` .. `section_8`) in a Style Override string.
 */
export function resolveSunriseSection(rawStyle?: string | null): SunriseSectionSpec | null {
  if (!rawStyle) return null;
  for (const [pattern, key] of SECTION_TOKEN_ALIASES) {
    if (pattern.test(rawStyle)) {
      return SUNRISE_SECTIONS[key];
    }
  }
  return null;
}

/**
 * Strips section_one..section_eight control tokens from a class string.
 */
export function stripSunriseSectionTokens(rawStyle: string): string {
  if (!rawStyle) return '';
  let out = rawStyle;
  for (const [pattern] of SECTION_TOKEN_ALIASES) {
    out = out.replace(new RegExp(pattern.source, 'gi'), '');
  }
  return out.replace(/\s+/g, ' ').trim();
}

/**
 * Extracts a YouTube video ID from watch, share, shorts, or embed URLs.
 */
export function extractYoutubeId(url?: string | null): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  const match = trimmed.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/
  );
  return match ? match[1] : null;
}
