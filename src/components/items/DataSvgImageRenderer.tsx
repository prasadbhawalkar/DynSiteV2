import React from 'react';
import { motion } from 'motion/react';
import { DynpageContentItem } from '../../types';
import { resolveImageUrl } from '../../utils/themeUtils';
import { resolveThemeStyle } from '../../utils/themeResolver';
import { cleanTailwindClassString, parseCssAndTailwind } from '../../utils/typographyUtils';

interface DataSvgImageRendererProps {
  item: DynpageContentItem;
  theme?: string;
  settings?: Record<string, string>;
  onNavigate?: (page: string) => void;
}

interface Hotspot {
  x: number;
  y: number;
  label: string;
  url?: string;
  price?: string;
}

// XML Escape helper so text like "Sale 50% & More" doesn't break SVG parser
const escapeXml = (str: string): string => {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
};

export const DataSvgImageRenderer: React.FC<DataSvgImageRendererProps> = ({
  item,
  theme = 'light',
  settings = {},
  onNavigate,
}) => {
  const anyItem = item as any;

  // Helper function to extract field values from item/anyItem flexibly with recursion guard
  const getFieldValue = (keyName: string, depth = 0): string => {
    if (!keyName || depth > 2) return '';
    const cleanKey = keyName.trim();

    // 1. Exact match on item or anyItem
    if (item[cleanKey as keyof DynpageContentItem] !== undefined && item[cleanKey as keyof DynpageContentItem] !== null) {
      const val = String(item[cleanKey as keyof DynpageContentItem]).trim();
      if (val) return val;
    }
    if (anyItem[cleanKey] !== undefined && anyItem[cleanKey] !== null) {
      const val = String(anyItem[cleanKey]).trim();
      if (val) return val;
    }

    // 2. Normalized key match (case-insensitive & space/dash/underscore agnostic)
    const normKey = cleanKey.toLowerCase().replace(/[\s_-]+/g, '');
    const allItemKeys = Object.keys(anyItem);
    const matchedKey = allItemKeys.find(
      k => k.toLowerCase().replace(/[\s_-]+/g, '') === normKey
    );

    if (matchedKey && anyItem[matchedKey] !== undefined && anyItem[matchedKey] !== null) {
      const val = String(anyItem[matchedKey]).trim();
      if (val) return val;
    }

    // 3. Known field aliases fallback (direct property check without recursion)
    const directGet = (k: string): string => {
      const v = item[k as keyof DynpageContentItem] ?? anyItem[k];
      return v !== undefined && v !== null ? String(v).trim() : '';
    };

    if (['ctalabel', 'cta', 'ctatext', 'buttonlabel', 'button', 'text'].includes(normKey)) {
      const found = directGet('ctaLabel') || directGet('CTA Label') || directGet('cta_label') || directGet('cta label') || directGet('CTALabel') || directGet('title') || directGet('content');
      if (found) return found;
    }
    if (['title', 'heading', 'header', 'name'].includes(normKey)) {
      const found = directGet('title') || directGet('Title') || directGet('ctaLabel') || directGet('content');
      if (found) return found;
    }
    if (['subtitle', 'sub', 'eyebrow', 'tagline'].includes(normKey)) {
      const found = directGet('subtitle') || directGet('Subtitle') || directGet('content') || directGet('description');
      if (found) return found;
    }
    if (['description', 'content', 'details', 'body'].includes(normKey)) {
      const found = directGet('content') || directGet('description') || directGet('Description');
      if (found) return found;
    }
    if (['price', 'cost', 'amount', 'rate'].includes(normKey)) {
      const found = directGet('price') || directGet('Price');
      if (found) return found;
    }

    // 4. Check settings for global site variables like primaryColor, logo, etc.
    if (settings) {
      if (settings[cleanKey]) return settings[cleanKey];
      const matchedSetting = Object.keys(settings).find(
        s => s.toLowerCase().replace(/[\s_-]+/g, '') === normKey
      );
      if (matchedSetting && settings[matchedSetting]) {
        return settings[matchedSetting];
      }
    }

    return '';
  };

  // 1. Determine raw style & styleOverride template key
  const rawStyle = (
    item.styleOverride ||
    item.style_override ||
    anyItem['style override'] ||
    item.style ||
    ''
  ).toString().trim();

  // Clean class string for container
  const resolvedContainerClasses = resolveThemeStyle(rawStyle, settings, cleanTailwindClassString(rawStyle));

  // 2. Locate SVG Template in Settings / Theme
  let svgTemplate = '';

  if (settings && Object.keys(settings).length > 0) {
    const tokens = rawStyle.split(/\s+/).filter(Boolean);
    const settingKeys = Object.keys(settings);

    // Try matching tokens in styleOverride against settings keys (e.g., SVG_Image1, SVG_Header, etc.)
    for (const token of tokens) {
      const normToken = token.toLowerCase().replace(/[\s_-]+/g, '');
      const matchedKey = settingKeys.find(
        k => k.toLowerCase().replace(/[\s_-]+/g, '') === normToken
      );
      if (matchedKey && settings[matchedKey]) {
        svgTemplate = settings[matchedKey];
        break;
      }
    }

    if (!svgTemplate && rawStyle) {
      const normStyle = rawStyle.toLowerCase().replace(/[\s_-]+/g, '');
      const matchedKey = settingKeys.find(
        k => k.toLowerCase().replace(/[\s_-]+/g, '') === normStyle
      );
      if (matchedKey && settings[matchedKey]) {
        svgTemplate = settings[matchedKey];
      }
    }
  }

  // If not found in settings, check if item.content or item.imageUrl or rawStyle itself contains direct SVG code
  if (!svgTemplate) {
    const contentStr = (item.content || '').trim();
    const imageStr = (item.imageUrl || '').trim();

    if (contentStr.startsWith('<svg') || contentStr.startsWith('data:image/svg+xml')) {
      svgTemplate = contentStr;
    } else if (imageStr.startsWith('<svg') || imageStr.startsWith('data:image/svg+xml')) {
      svgTemplate = imageStr;
    } else if (rawStyle.startsWith('<svg') || rawStyle.startsWith('data:image/svg+xml')) {
      svgTemplate = rawStyle;
    }
  }

  // 3. Fallback built-in SVG Template if no template was found in settings
  if (!svgTemplate) {
    const isDark = theme === 'dark';
    const anySettings = (settings || {}) as Record<string, string>;
    const primaryColor = anySettings.primary_color || anySettings.accent_color || '#6366f1';
    const secondaryColor = anySettings.secondary_color || '#a855f7';
    const bgFill = isDark ? '%230f172a' : '%23f8fafc';
    const cardStroke = isDark ? '%231e293b' : '%23e2e8f0';

    svgTemplate = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="600" viewBox="0 0 1200 600">
      <defs>
        <linearGradient id="grad1" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${primaryColor}" stop-opacity="0.85" />
          <stop offset="100%" stop-color="${secondaryColor}" stop-opacity="0.95" />
        </linearGradient>
        <filter id="shadow" x="-10%" y="-10%" width="120%" height="120%">
          <feDropShadow dx="0" dy="8" stdDeviation="16" flood-color="%23000" flood-opacity="0.2"/>
        </filter>
      </defs>
      <rect width="1200" height="600" rx="32" fill="${bgFill}" stroke="${cardStroke}" stroke-width="2"/>
      <rect x="40" y="40" width="1120" height="520" rx="24" fill="url(#grad1)" filter="url(#shadow)" />
      <circle cx="200" cy="150" r="180" fill="%23ffffff" opacity="0.1" />
      <circle cx="1000" cy="450" r="220" fill="%23ffffff" opacity="0.08" />
      <text x="50%" y="42%" text-anchor="middle" dominant-baseline="middle" fill="%23ffffff" font-size="52" font-weight="bold" font-family="system-ui, -apple-system, sans-serif" letter-spacing="-1">{title}</text>
      <g transform="translate(600, 320)">
        <rect x="-180" y="-35" width="360" height="70" rx="35" fill="%23ffffff" opacity="0.25" stroke="%23ffffff" stroke-width="2" />
        <text x="0" y="2" text-anchor="middle" dominant-baseline="middle" fill="%23ffffff" font-size="28" font-weight="700" font-family="system-ui, -apple-system, sans-serif">{ctaLabel}</text>
      </g>
      <text x="50%" y="82%" text-anchor="middle" dominant-baseline="middle" fill="%23ffffff" opacity="0.85" font-size="22" font-family="system-ui, -apple-system, sans-serif">{subtitle}</text>
    </svg>`;
  }

  // Decode data: URI if passed as template
  if (svgTemplate.startsWith('data:image/svg+xml;utf8,')) {
    svgTemplate = decodeURIComponent(svgTemplate.replace('data:image/svg+xml;utf8,', ''));
  } else if (svgTemplate.startsWith('data:image/svg+xml;base64,')) {
    try {
      svgTemplate = atob(svgTemplate.replace('data:image/svg+xml;base64,', ''));
    } catch {
      // ignore
    }
  }

  // 4. Substitute ALL Dynamic Placeholders (e.g. {ctaLabel}, {title}, {subtitle}, {price}, {anyColumnName})
  let processedSvg = svgTemplate;

  // Normalize URL-encoded curly braces if present
  if (processedSvg.includes('%7B') || processedSvg.includes('%7b')) {
    processedSvg = processedSvg.replace(/%7B/gi, '{').replace(/%7D/gi, '}');
  }

  // Replace every {placeholder} or {placeholder_name} or {Placeholder Name}
  processedSvg = processedSvg.replace(/\{([^}]+)\}/g, (_fullMatch, rawPlaceholderKey) => {
    const key = rawPlaceholderKey.trim();
    const val = getFieldValue(key);

    if (val) {
      return escapeXml(val);
    }

    // Default fallbacks for standard keys if value was empty
    const normKey = key.toLowerCase().replace(/[\s_-]+/g, '');
    if (normKey === 'ctalabel' || normKey === 'cta') {
      const fallback = getFieldValue('title') || getFieldValue('content') || 'Explore';
      return escapeXml(fallback);
    }
    if (normKey === 'title') {
      const fallback = getFieldValue('ctaLabel') || getFieldValue('content') || '';
      return escapeXml(fallback);
    }

    // If no value found, replace with empty string so unreplaced tag isn't visible in image
    return '';
  });

  // Ensure text-anchor positioning if missing on text tags
  if (!processedSvg.includes('text-anchor=') && processedSvg.includes('<text')) {
    processedSvg = processedSvg.replace(/<text\b/g, '<text text-anchor="middle" dominant-baseline="middle" ');
  }

  // Build Data URI for Image Rendering
  const finalSvgDataUri = resolveImageUrl(processedSvg);

  // 5. Hotspots Parsing
  const parseHotspots = (): Hotspot[] => {
    if (Array.isArray(anyItem.hotspots)) return anyItem.hotspots;

    let rawHotspotsVal =
      anyItem.hotspot ||
      anyItem.hotspots ||
      anyItem.Hotspot ||
      anyItem.Hotspots ||
      anyItem.pins ||
      anyItem.Pins ||
      '';

    if (!rawHotspotsVal) {
      const keys = Object.keys(anyItem);
      const matchedKey = keys.find(k => {
        const nk = k.toLowerCase().replace(/[\s_-]+/g, '');
        return nk === 'hotspot' || nk === 'hotspots' || nk === 'pins' || nk === 'pin';
      });
      if (matchedKey) rawHotspotsVal = anyItem[matchedKey];
    }

    const str = String(rawHotspotsVal || '').trim();
    if (!str) return [];

    return str
      .split(/[|\n]+/)
      .filter(Boolean)
      .map(part => {
        const hObj: Partial<Hotspot> = { x: 50, y: 50, label: '' };
        part.split(/[,;]/).forEach(pair => {
          const colonIdx = pair.indexOf(':');
          if (colonIdx === -1) return;
          const k = pair.substring(0, colonIdx).trim().toLowerCase().replace(/[\s_-]+/g, '');
          const v = pair.substring(colonIdx + 1).trim();
          if (!k || !v) return;

          if (k === 'x' || k === 'left' || k === 'posx') {
            const p = parseFloat(v.replace('%', ''));
            if (!isNaN(p)) hObj.x = p;
          } else if (k === 'y' || k === 'top' || k === 'posy') {
            const p = parseFloat(v.replace('%', ''));
            if (!isNaN(p)) hObj.y = p;
          } else if (['label', 'title', 'name', 'text'].includes(k)) {
            hObj.label = v;
          } else if (['url', 'link', 'href'].includes(k)) {
            hObj.url = v;
          } else if (['price', 'cost'].includes(k)) {
            hObj.price = v;
          }
        });
        return hObj as Hotspot;
      })
      .filter(h => h.label);
  };

  const hotspots = parseHotspots();

  // 6. Navigation Link Handler
  const targetUrl = item.ctaUrl || anyItem.url || anyItem.link || '';
  const isInteractive = Boolean(targetUrl);

  const handleClick = () => {
    if (!targetUrl) return;
    if (targetUrl.startsWith('http://') || targetUrl.startsWith('https://')) {
      window.open(targetUrl, '_blank', 'noopener,noreferrer');
    } else if (onNavigate) {
      onNavigate(targetUrl.replace(/^\//, ''));
    }
  };

  const parsedClasses = parseCssAndTailwind(resolvedContainerClasses);
  const containerClass = `relative w-full max-w-5xl mx-auto my-6 overflow-hidden transition-all duration-300 ${
    isInteractive ? 'cursor-pointer group hover:opacity-98 hover:scale-[1.005]' : ''
  } ${parsedClasses.tailwindClasses || resolvedContainerClasses}`.trim();

  const titleVal = getFieldValue('title') || getFieldValue('ctaLabel') || 'Data SVG Graphic';

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4 }}
      className={containerClass}
      style={parsedClasses.inlineStyle}
      onClick={isInteractive ? handleClick : undefined}
    >
      <img
        src={finalSvgDataUri}
        alt={titleVal}
        className="w-full h-auto object-contain block shadow-lg rounded-2xl"
        referrerPolicy="no-referrer"
      />

      {hotspots.length > 0 && (
        <div className="absolute inset-0 pointer-events-none z-10">
          {hotspots.map((hs, hIdx) => {
            const hsUrl = hs.url || targetUrl;
            return (
              <div
                key={`data-svg-hs-${hIdx}-${hs.label}`}
                className="absolute transform -translate-x-1/2 -translate-y-1/2 pointer-events-auto group/pin"
                style={{ left: `${hs.x}%`, top: `${hs.y}%` }}
                onClick={(e) => {
                  if (hsUrl) {
                    e.stopPropagation();
                    if (hsUrl.startsWith('http')) {
                      window.open(hsUrl, '_blank', 'noopener,noreferrer');
                    } else if (onNavigate) {
                      onNavigate(hsUrl.replace(/^\//, ''));
                    }
                  }
                }}
              >
                <span className="absolute -inset-2 rounded-full bg-indigo-500/40 animate-ping" />
                <button
                  type="button"
                  className="relative flex items-center justify-center w-7 h-7 rounded-full bg-indigo-600 text-white font-bold text-xs shadow-xl border-2 border-white hover:bg-indigo-500 transition-transform hover:scale-110"
                >
                  +
                </button>
                <div className="absolute left-1/2 bottom-full mb-2 -translate-x-1/2 opacity-0 group-hover/pin:opacity-100 transition-all duration-200 pointer-events-none group-hover/pin:pointer-events-auto min-w-[140px] p-2.5 bg-slate-900/95 backdrop-blur-md text-white rounded-xl shadow-2xl border border-slate-700/60 text-xs text-center z-20">
                  <div className="font-semibold text-slate-100">{hs.label}</div>
                  {hs.price && <div className="text-emerald-400 font-bold mt-0.5">{hs.price}</div>}
                  {hsUrl && <div className="text-[10px] text-indigo-300 mt-1 underline">Click to view</div>}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </motion.div>
  );
};
