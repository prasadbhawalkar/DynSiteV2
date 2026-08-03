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
  
  if (!styleOverride) return result;
  
  let rawStyle = styleOverride.trim();
  if ((rawStyle.startsWith('"') && rawStyle.endsWith('"')) || (rawStyle.startsWith("'") && rawStyle.endsWith("'"))) {
    rawStyle = rawStyle.slice(1, -1).trim();
  }
  
  const classes = rawStyle.split(/\s+/);
  
  const sizeRegex = /^(?:[a-z0-9]+:)?text-(xs|sm|base|lg|xl|2xl|3xl|4xl|5xl|6xl|7xl|8xl|9xl)$/;
  const weightRegex = /^(?:[a-z0-9]+:)?font-(thin|extralight|light|normal|medium|semibold|bold|extrabold|black)$/;
  const familyRegex = /^(?:[a-z0-9]+:)?font-(sans|serif|mono)$/;
  const alignRegex = /^(?:[a-z0-9]+:)?text-(left|center|right|justify)$/;
  const leadingRegex = /^(?:[a-z0-9]+:)?leading-/;
  
  classes.forEach(cls => {
    if (sizeRegex.test(cls)) {
      result.fontSizeClass = cls;
    } else if (weightRegex.test(cls)) {
      result.weightClass = cls;
    } else if (familyRegex.test(cls)) {
      result.familyClass = cls;
    } else if (alignRegex.test(cls)) {
      result.alignClass = cls;
    } else if (leadingRegex.test(cls)) {
      result.leadingClass = cls;
    } else if (
      cls === 'italic' || 
      cls === 'not-italic' || 
      cls === 'underline' || 
      cls === 'line-through' || 
      cls === 'no-underline' ||
      cls === 'uppercase' || 
      cls === 'lowercase' || 
      cls === 'capitalize' || 
      cls === 'normal-case'
    ) {
      result.otherTextClasses.push(cls);
    } else if ((cls.includes('text-') || cls.includes(':text-')) && !cls.startsWith('text-opacity') && !sizeRegex.test(cls) && !alignRegex.test(cls)) {
      result.colorClass = cls;
    }
  });
  
  return result;
};

export const applyTypographyOverrides = (baseTextStyle: string, styleOverride?: string): string => {
  const overrides = getOverrideTypographyClasses(styleOverride);
  let finalClasses = baseTextStyle.split(/\s+/);

  if (overrides.fontSizeClass) {
    finalClasses = finalClasses.filter(c => !/^(?:[a-z0-9]+:)?text-(xs|sm|base|lg|xl|2xl|3xl|4xl|5xl|6xl|7xl|8xl|9xl)$/.test(c));
    finalClasses.push(overrides.fontSizeClass);
  }
  if (overrides.colorClass) {
    finalClasses = finalClasses.filter(c => {
      if (!c.includes('text-')) return true;
      if (/^(?:[a-z0-9]+:)?text-(xs|sm|base|lg|xl|2xl|3xl|4xl|5xl|6xl|7xl|8xl|9xl)$/.test(c)) return true;
      if (/^(?:[a-z0-9]+:)?text-(left|center|right|justify)$/.test(c)) return true;
      return false;
    });
    finalClasses.push(overrides.colorClass);
  }
  if (overrides.alignClass) {
    finalClasses = finalClasses.filter(c => !/^(?:[a-z0-9]+:)?text-(left|center|right|justify)$/.test(c));
    finalClasses.push(overrides.alignClass);
  }
  if (overrides.weightClass) {
    finalClasses = finalClasses.filter(c => !/^(?:[a-z0-9]+:)?font-(thin|extralight|light|normal|medium|semibold|bold|extrabold|black)$/.test(c));
    finalClasses.push(overrides.weightClass);
  }
  if (overrides.familyClass) {
    finalClasses = finalClasses.filter(c => !/^(?:[a-z0-9]+:)?font-(sans|serif|mono)$/.test(c));
    finalClasses.push(overrides.familyClass);
  }
  if (overrides.leadingClass) {
    finalClasses = finalClasses.filter(c => !/^(?:[a-z0-9]+:)?leading-/.test(c));
    finalClasses.push(overrides.leadingClass);
  }
  if (overrides.otherTextClasses.length > 0) {
    finalClasses.push(...overrides.otherTextClasses);
  }

  return finalClasses.join(' ');
};
