export const cleanTailwindClassString = (str: string | undefined): string => {
  if (!str) return '';
  let raw = str.trim();
  if ((raw.startsWith('"') && raw.endsWith('"')) || (raw.startsWith("'") && raw.endsWith("'"))) {
    raw = raw.slice(1, -1).trim();
  }
  return raw.replace(/\[([^\]]+)\]/g, (_, inner) => {
    const fixed = inner.replace(/,\s+/g, ',').replace(/\s+/g, '_');
    return `[${fixed}]`;
  });
};

export const getOverrideTypographyClasses = (styleOverride: string | undefined) => {
  const result: {
    fontSizeClass?: string;
    colorClass?: string;
    alignClass?: string;
    weightClass?: string;
    familyClass?: string;
    leadingClass?: string;
    otherTextClasses: string[];
  } = {
    otherTextClasses: []
  };
  
  const cleaned = cleanTailwindClassString(styleOverride);
  if (!cleaned) return result;
  
  const classes = cleaned.split(/\s+/).filter(Boolean);
  classes.forEach(cls => {
    result.otherTextClasses.push(cls);
  });
  
  return result;
};

export const parseCssAndTailwind = (styleStr: string | undefined) => {
  const result = {
    tailwindClasses: '',
    inlineStyle: {} as Record<string, string>
  };

  if (!styleStr) return result;

  let raw = styleStr.trim();
  if ((raw.startsWith('"') && raw.endsWith('"')) || (raw.startsWith("'") && raw.endsWith("'"))) {
    raw = raw.slice(1, -1).trim();
  }
  if (!raw) return result;

  const TAILWIND_VARIANTS = new Set(['sm', 'md', 'lg', 'xl', '2xl', 'hover', 'focus', 'active', 'group-hover', 'dark', 'light']);
  const tailwindTokens: string[] = [];

  const segments = raw.split(';').map(s => s.trim()).filter(Boolean);

  for (const segment of segments) {
    const colonIdx = segment.indexOf(':');

    // Check if segment is a direct CSS property declaration like "color: #FCFBFB" or "font: 400 clamp(...)"
    if (colonIdx > 0 && !segment.startsWith('text-[') && !segment.startsWith('bg-[')) {
      const possibleProp = segment.substring(0, colonIdx).trim();
      const possibleVal = segment.substring(colonIdx + 1).trim();

      if (possibleProp && possibleVal && /^[a-zA-Z-]+$/.test(possibleProp) && !TAILWIND_VARIANTS.has(possibleProp.toLowerCase())) {
        const camelProp = possibleProp.replace(/-([a-z])/g, (_, letter) => letter.toUpperCase());
        result.inlineStyle[camelProp] = possibleVal;
        continue;
      }
    }

    // Split space-separated tokens
    const tokens = segment.split(/\s+/).filter(Boolean);
    for (const token of tokens) {
      // 1. Check arbitrary Tailwind bracket syntax e.g. text-[#FCFBFB], text-[clamp(...)], bg-[#123], leading-[1.12], tracking-[-.015em]
      const arbMatch = token.match(/^(text|bg|font|leading|tracking|opacity|m|p|my|mx|py|px|w|h|max-w|min-h|min-w|border)-\[([^\]]+)\]$/);
      if (arbMatch) {
        const [, prefix, val] = arbMatch;
        const cleanVal = val.replace(/_/g, ' ');

        if (prefix === 'text') {
          if (cleanVal.startsWith('#') || cleanVal.startsWith('rgb') || cleanVal.startsWith('hsl') || cleanVal.startsWith('var(')) {
            result.inlineStyle.color = cleanVal;
          } else {
            result.inlineStyle.fontSize = cleanVal;
          }
        } else if (prefix === 'bg') {
          if (cleanVal.includes('url(') || cleanVal.includes('gradient(') || cleanVal.includes('http://') || cleanVal.includes('https://')) {
            result.inlineStyle.backgroundImage = cleanVal;
            result.inlineStyle.backgroundSize = 'cover';
            result.inlineStyle.backgroundPosition = 'center';
            result.inlineStyle.backgroundRepeat = 'no-repeat';
          } else if (cleanVal.startsWith('#') || cleanVal.startsWith('rgb') || cleanVal.startsWith('hsl') || cleanVal.startsWith('var(')) {
            result.inlineStyle.backgroundColor = cleanVal;
          } else {
            result.inlineStyle.background = cleanVal;
          }
        } else if (prefix === 'font') {
          result.inlineStyle.fontFamily = cleanVal;
        } else if (prefix === 'leading') {
          result.inlineStyle.lineHeight = cleanVal;
        } else if (prefix === 'tracking') {
          result.inlineStyle.letterSpacing = cleanVal;
        } else if (prefix === 'opacity') {
          result.inlineStyle.opacity = cleanVal;
        } else if (prefix === 'm') {
          result.inlineStyle.margin = cleanVal;
        } else if (prefix === 'p') {
          result.inlineStyle.padding = cleanVal;
        } else if (prefix === 'w') {
          result.inlineStyle.width = cleanVal;
        } else if (prefix === 'h') {
          result.inlineStyle.height = cleanVal;
        } else if (prefix === 'max-w') {
          result.inlineStyle.maxWidth = cleanVal;
        } else {
          tailwindTokens.push(token);
        }
        continue;
      }

      // Check direct background image url syntax e.g. url('https://...') or standalone http(s):// URLs
      if (token.startsWith('url(') || token.startsWith('http://') || token.startsWith('https://') || token.startsWith('data:image/')) {
        const urlValue = token.startsWith('url(') ? token : `url("${token}")`;
        result.inlineStyle.backgroundImage = urlValue;
        result.inlineStyle.backgroundSize = 'cover';
        result.inlineStyle.backgroundPosition = 'center';
        result.inlineStyle.backgroundRepeat = 'no-repeat';
        continue;
      }

      // Check CSS column count syntax e.g. columns-2, columns-3, columns-4, columns-[2]
      const colsMatch = token.match(/^(?:[a-z0-9]+:)?columns-(\d+|\[\d+\])$/);
      if (colsMatch) {
        const num = colsMatch[1].replace(/[\[\]]/g, '');
        result.inlineStyle.columnCount = num;
        result.inlineStyle.columns = num;
        tailwindTokens.push(token);
        continue;
      }

      // Check gap syntax for columns e.g. gap-4, gap-6, gap-8
      const gapMatch = token.match(/^(?:[a-z0-9]+:)?gap-(\d+)$/);
      if (gapMatch) {
        const gapPx = `${parseInt(gapMatch[1], 10) * 0.25}rem`;
        result.inlineStyle.columnGap = gapPx;
        result.inlineStyle.gap = gapPx;
        tailwindTokens.push(token);
        continue;
      }

      if (token.includes('break-inside-avoid')) {
        result.inlineStyle.breakInside = 'avoid';
        (result.inlineStyle as any).WebkitColumnBreakInside = 'avoid';
        tailwindTokens.push(token);
        continue;
      }

      // 2. Check key:val style syntax like color:#FCFBFB or letter-spacing:-.015em
      const keyValMatch = token.match(/^([a-zA-Z-]+):(#?[a-fA-F0-9]{3,8}|rgba?\(.+\)|hsla?\(.+\)|[^\s]+)$/);
      if (keyValMatch && !TAILWIND_VARIANTS.has(keyValMatch[1].toLowerCase())) {
        const prop = keyValMatch[1];
        let val = keyValMatch[2];
        if (prop === 'color' && !val.startsWith('#') && !val.startsWith('rgb') && !val.startsWith('hsl') && /^[a-fA-F0-9]{3,8}$/.test(val)) {
          val = `#${val}`;
        }
        const camelProp = prop.replace(/-([a-z])/g, (_, letter) => letter.toUpperCase());
        result.inlineStyle[camelProp] = val;
        continue;
      }

      tailwindTokens.push(token);
    }
  }

  result.tailwindClasses = tailwindTokens.join(' ');
  return result;
};

export const applyTypographyOverrides = (baseTextStyle: string, styleOverride?: string): string => {
  const cleanOverride = cleanTailwindClassString(styleOverride);
  if (!cleanOverride) return baseTextStyle;

  const overrideTokens = cleanOverride.split(/\s+/).filter(Boolean);
  const baseTokens = baseTextStyle.split(/\s+/).filter(Boolean);

  const isSizeClass = (t: string) => t.startsWith('text-[') || /^(?:[a-z0-9]+:)?text-(xs|sm|base|lg|xl|[2-9]xl)$/.test(t);
  const isColorClass = (t: string) => (
    t.startsWith('text-[#') || t.startsWith('text-rgb') || t.startsWith('text-hsl') || 
    /^(?:[a-z0-9]+:)?text-(red|blue|green|yellow|indigo|purple|pink|gray|slate|zinc|neutral|stone|amber|emerald|teal|cyan|sky|violet|fuchsia|rose|black|white)(?:-\d+)?(?:\/\d+)?$/.test(t)
  );
  const isFamilyClass = (t: string) => /^(?:[a-z0-9]+:)?font-(sans|serif|mono)$/.test(t) || t.startsWith('font-[');
  const isLeadingClass = (t: string) => t.startsWith('leading-');
  const isTrackingClass = (t: string) => t.startsWith('tracking-');
  const isAlignClass = (t: string) => /^(?:[a-z0-9]+:)?text-(left|center|right|justify)$/.test(t);
  const isWeightClass = (t: string) => /^(?:[a-z0-9]+:)?font-(thin|extralight|light|normal|medium|semibold|bold|extrabold|black)$/.test(t) || t.startsWith('font-[');

  const hasCustomSize = overrideTokens.some(isSizeClass);
  const hasCustomColor = overrideTokens.some(isColorClass);
  const hasCustomFamily = overrideTokens.some(isFamilyClass);
  const hasCustomLeading = overrideTokens.some(isLeadingClass);
  const hasCustomTracking = overrideTokens.some(isTrackingClass);
  const hasCustomAlign = overrideTokens.some(isAlignClass);
  const hasCustomWeight = overrideTokens.some(isWeightClass);

  const filteredBase = baseTokens.filter(b => {
    if (hasCustomSize && isSizeClass(b)) return false;
    if (hasCustomColor && isColorClass(b)) return false;
    if (hasCustomFamily && isFamilyClass(b)) return false;
    if (hasCustomLeading && isLeadingClass(b)) return false;
    if (hasCustomTracking && isTrackingClass(b)) return false;
    if (hasCustomAlign && isAlignClass(b)) return false;
    if (hasCustomWeight && isWeightClass(b)) return false;
    return true;
  });

  return [...filteredBase, ...overrideTokens].join(' ');
};
