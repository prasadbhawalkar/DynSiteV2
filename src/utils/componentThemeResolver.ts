import { resolveThemeStyle } from './themeResolver';

/**
 * Unified Component Theme Engine
 * 
 * Provides structured, hierarchical theme resolution for components, variants, and sub-properties
 * with robust fallback handling to prevent errors when _Theme data is missing or malformed.
 */

export interface ComponentThemeQuery {
  component: string;     // e.g., 'Hero', 'Header', 'Footer', 'Card', 'Form'
  variant?: string;      // e.g., 'Waves', 'Particles', 'Grid', 'Sticky', 'Glass'
  property?: string;     // e.g., 'Color1', 'Background', 'Border', 'Text', 'Title_Color'
  fallback?: string;     // Safe fallback value
  alpha?: number;        // Optional opacity overlay (0 to 1)
}

/**
 * Normalizes a key string by removing case, underscores, hyphens, and whitespace
 * to allow flexible matching across _Theme tab variations.
 */
export function normalizeThemeKey(key: string): string {
  if (!key) return '';
  return key.toLowerCase().replace(/[^a-z0-9]/g, '');
}

/**
 * Safely retrieves a setting value from a settings or theme dictionary
 * by matching normalized key variations.
 */
export function lookupThemeToken(
  candidateKeys: string[],
  settings?: Record<string, any> | null,
  fallback: string = ''
): string {
  if (!settings || typeof settings !== 'object') {
    return fallback;
  }

  try {
    // 1. Direct key lookups
    for (const key of candidateKeys) {
      if (settings[key] !== undefined && settings[key] !== null && String(settings[key]).trim() !== '') {
        return String(settings[key]).trim();
      }
    }

    // 2. Normalized key lookups
    const normalizedCandidates = candidateKeys.map(k => normalizeThemeKey(k)).filter(Boolean);
    
    for (const [sKey, sVal] of Object.entries(settings)) {
      if (sVal === undefined || sVal === null || String(sVal).trim() === '') continue;
      const normSKey = normalizeThemeKey(sKey);
      
      for (const normCand of normalizedCandidates) {
        if (normSKey === normCand) {
          return String(sVal).trim();
        }
      }
    }
  } catch (error) {
    console.warn('Unified Theme Engine lookup warning:', error);
  }

  return fallback;
}

/**
 * Formats color strings safely into RGBA or solid colors with optional opacity.
 * Accepts Hex (#fff, #ffffff), rgb, rgba, hsl, or CSS color names.
 */
export function formatColorToken(
  rawColor: string | undefined | null,
  fallbackColor: string,
  alpha?: number
): string {
  try {
    if (!rawColor || typeof rawColor !== 'string') return fallbackColor;
    const trimmed = rawColor.trim();
    if (!trimmed) return fallbackColor;

    if (alpha === undefined) {
      return trimmed;
    }

    // Hex handling (#fff, #ffffff)
    if (trimmed.startsWith('#')) {
      let hex = trimmed.slice(1);
      if (hex.length === 3) {
        hex = hex.split('').map(c => c + c).join('');
      }
      if (hex.length === 6) {
        const r = parseInt(hex.substring(0, 2), 16);
        const g = parseInt(hex.substring(2, 4), 16);
        const b = parseInt(hex.substring(4, 6), 16);
        if (!isNaN(r) && !isNaN(g) && !isNaN(b)) {
          return `rgba(${r}, ${g}, ${b}, ${alpha})`;
        }
      }
    }

    // Existing rgba handling - replace alpha
    if (trimmed.startsWith('rgba')) {
      return trimmed.replace(/[\d\.]+\)$/, `${alpha})`);
    }

    // Existing rgb handling - convert to rgba
    if (trimmed.startsWith('rgb(')) {
      return trimmed.replace('rgb(', 'rgba(').replace(')', `, ${alpha})`);
    }

    return trimmed;
  } catch (err) {
    console.warn('Error formatting color token:', err);
    return fallbackColor;
  }
}

/**
 * Core method of the Unified Component Theme Engine.
 * Resolves component-specific layout styles and sub-property tokens with full hierarchy fallback.
 * 
 * Lookup Hierarchy:
 * 1. [Component]_Style_[Variant]_[Property] (e.g., Hero_Style_Waves_Color1)
 * 2. [Component]_[Variant]_[Property]       (e.g., Hero_Waves_Color1)
 * 3. [Component]_[Property]                 (e.g., Hero_Color1)
 * 4. Global Brand Token                     (e.g., Primary Color, Accent Color)
 * 5. Provided Fallback
 */
export function resolveComponentToken(
  query: ComponentThemeQuery,
  settings?: Record<string, any> | null
): string {
  const { component, variant, property, fallback = '', alpha } = query;

  if (!component) return fallback;

  // Build candidate keys in order of specificity
  const candidates: string[] = [];

  const cleanComp = component.trim();
  const cleanVar = variant ? variant.trim() : '';
  const cleanProp = property ? property.trim() : '';

  if (cleanVar && cleanProp) {
    // 1. Full Specific: Component_Style_Variant_Property
    candidates.push(`${cleanComp}_Style_${cleanVar}_${cleanProp}`);
    candidates.push(`${cleanComp}_${cleanVar}_${cleanProp}`);
    // Plural/singular variants (e.g. Waves vs Wave)
    if (cleanVar.endsWith('s')) {
      const singVar = cleanVar.slice(0, -1);
      candidates.push(`${cleanComp}_Style_${singVar}_${cleanProp}`);
      candidates.push(`${cleanComp}_${singVar}_${cleanProp}`);
    } else {
      candidates.push(`${cleanComp}_Style_${cleanVar}s_${cleanProp}`);
      candidates.push(`${cleanComp}_${cleanVar}s_${cleanProp}`);
    }
  }

  if (cleanProp) {
    // 2. Component Property: Component_Property
    candidates.push(`${cleanComp}_${cleanProp}`);
    candidates.push(`${cleanComp}_Style_${cleanProp}`);
  }

  if (cleanVar && !cleanProp) {
    // 3. Component Variant Style: Component_Style_Variant
    candidates.push(`${cleanComp}_Style_${cleanVar}`);
    candidates.push(`${cleanComp}_${cleanVar}`);
    candidates.push(`Style_${cleanComp}_${cleanVar}`);
  }

  // Global Brand fallbacks for color properties
  if (cleanProp) {
    const propLower = cleanProp.toLowerCase();
    if (propLower.includes('color1') || propLower.includes('primary')) {
      candidates.push('Primary Color', 'color_primary', 'primary_color', 'PrimaryColor');
    } else if (propLower.includes('color2') || propLower.includes('secondary')) {
      candidates.push('Secondary Color', 'color_secondary', 'secondary_color', 'SecondaryColor');
    } else if (propLower.includes('color3') || propLower.includes('accent') || propLower.includes('grid') || propLower.includes('particle')) {
      candidates.push('Accent Color', 'color_accent', 'accent_color', 'AccentColor');
    }
  }

  const resolved = lookupThemeToken(candidates, settings, fallback);

  if (alpha !== undefined) {
    return formatColorToken(resolved, fallback, alpha);
  }

  return resolved;
}

/**
 * Resolves a component's container/layout class string from _Theme with tailwind clean resolution.
 */
export function getComponentStyle(
  component: string,
  variant?: string,
  settings?: Record<string, any> | null,
  fallback: string = ''
): string {
  try {
    const tokenVal = resolveComponentToken(
      { component, variant, fallback },
      settings
    );
    return resolveThemeStyle(tokenVal, settings as Record<string, string>, fallback);
  } catch (err) {
    console.warn(`Error resolving style for ${component}_${variant}:`, err);
    return fallback;
  }
}

/**
 * Resolves a color token for a component with optional alpha opacity and fallback protection.
 */
export function getComponentColor(
  component: string,
  variant: string | undefined,
  property: string,
  settings?: Record<string, any> | null,
  fallbackColor: string = '',
  alpha?: number
): string {
  try {
    const rawVal = resolveComponentToken(
      { component, variant, property, fallback: fallbackColor },
      settings
    );
    return formatColorToken(rawVal, fallbackColor, alpha);
  } catch (err) {
    console.warn(`Error resolving color for ${component}_${variant}_${property}:`, err);
    return fallbackColor;
  }
}
