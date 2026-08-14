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
export function resolveThemeStyle(
  rawStyle: string | undefined | null,
  themeMap?: Record<string, string> | null,
  fallback: string = ''
): string {
  if (!rawStyle) return fallback;

  const trimmed = rawStyle.trim();
  if (!trimmed) return fallback;

  // Split space-separated tokens/classes
  const tokens = trimmed.split(/\s+/);
  const resolvedParts: string[] = [];

  for (const token of tokens) {
    let matchedValue: string | undefined = undefined;

    if (themeMap && Object.keys(themeMap).length > 0) {
      // 1. Direct match
      if (themeMap[token]) {
        matchedValue = themeMap[token];
      } else {
        // 2. Case-insensitive & normalized match
        const lowerToken = token.toLowerCase().replace(/[^a-z0-9_]/g, '');
        const foundKey = Object.keys(themeMap).find(
          k => k.toLowerCase().replace(/[^a-z0-9_]/g, '') === lowerToken
        );
        if (foundKey) {
          matchedValue = themeMap[foundKey];
        }
      }
    }

    if (matchedValue) {
      // Recursively expand nested token references if any
      resolvedParts.push(resolveThemeStyle(matchedValue, themeMap, matchedValue));
    } else {
      resolvedParts.push(token);
    }
  }

  const combined = resolvedParts.join(' ');
  return cleanTailwindClassString(combined) || fallback;
}
