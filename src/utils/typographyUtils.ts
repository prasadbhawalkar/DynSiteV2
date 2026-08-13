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
