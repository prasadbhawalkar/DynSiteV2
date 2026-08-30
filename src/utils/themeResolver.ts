import { cleanTailwindClassString } from './typographyUtils';

/**
 * Schema for a Theme row in the _Theme tab
 */
export interface ThemeTokenEntry {
  key: string;
  value: string;
  category?: string;
  description?: string;
  darkValue?: string;
}

/**
 * Resolves a style_override string against the theme tokens dictionary.
 * Supports token aliases (e.g., "hero_style_waves") as well as direct Tailwind classes
 * or mixed combinations (e.g. "hero_style_waves my-6 shadow-2xl").
 */
function findThemeValue(token: string, themeMap: Record<string, string>): string | undefined {
  if (themeMap[token]) return themeMap[token];
  
  const norm = token.toLowerCase().replace(/[^a-z0-9]/g, '');
  for (const [key, val] of Object.entries(themeMap)) {
    const normKey = key.toLowerCase().replace(/[^a-z0-9]/g, '');
    if (
      normKey === norm ||
      normKey === `theme${norm}` ||
      normKey === `sitetheme${norm}` ||
      normKey.replace(/^theme|^sitetheme/, '') === norm ||
      normKey === `${norm}class` ||
      normKey === `${norm}style` ||
      normKey.replace(/class$/, '') === norm ||
      normKey.replace(/style$/, '') === norm
    ) {
      return val;
    }
  }
  return undefined;
}

export function resolveThemeStyle(
  rawStyle: string | undefined | null,
  themeMap?: Record<string, string> | null,
  fallback: string = ''
): string {
  if (!rawStyle) return fallback;

  let trimmed = rawStyle.trim();
  if ((trimmed.startsWith('"') && trimmed.endsWith('"')) || (trimmed.startsWith("'") && trimmed.endsWith("'"))) {
    trimmed = trimmed.slice(1, -1).trim();
  }
  if (!trimmed) return fallback;

  if (themeMap && Object.keys(themeMap).length > 0) {
    const directMatch = findThemeValue(trimmed, themeMap);
    if (directMatch) {
      return resolveThemeStyle(directMatch, themeMap, directMatch);
    }
  }

  const tokens = trimmed.split(/\s+/);
  const resolvedParts: string[] = [];

  for (const token of tokens) {
    let matchedValue: string | undefined = undefined;

    if (themeMap && Object.keys(themeMap).length > 0) {
      matchedValue = findThemeValue(token, themeMap);
    }

    if (matchedValue) {
      resolvedParts.push(resolveThemeStyle(matchedValue, themeMap, matchedValue));
    } else {
      resolvedParts.push(token);
    }
  }

  const combined = resolvedParts.join(' ');
  return cleanTailwindClassString(combined) || fallback;
}
