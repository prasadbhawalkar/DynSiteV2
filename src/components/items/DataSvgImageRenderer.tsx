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

export const DataSvgImageRenderer: React.FC<DataSvgImageRendererProps> = ({
  item,
  theme = 'light',
  settings = {},
  onNavigate,
}) => {
  const anyItem = item as any;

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

  // Extract template key candidates (e.g., SVG_Image1, SVG_Image2, SVG_Header, etc.)
  const templateKeyCandidate = rawStyle
    .split(' ')
    .find(token => token.toUpperCase().startsWith('SVG_') || token.toUpperCase().startsWith('SVG') || token.toLowerCase().includes('template')) || rawStyle;

  // 2. Locate SVG Template in Settings / Theme
  let svgTemplate = '';

  // Check direct settings lookup
  if (templateKeyCandidate && settings) {
    const normKey = templateKeyCandidate.toLowerCase().replace(/[\s_-]+/g, '');
    const settingKeys = Object.keys(settings);
    
    // Try exact match
    if (settings[templateKeyCandidate]) {
      svgTemplate = settings[templateKeyCandidate];
    } else {
      // Try normalized match
      const matchedSettingKey = settingKeys.find(
        k => k.toLowerCase().replace(/[\s_-]+/g, '') === normKey
      );
      if (matchedSettingKey) {
        svgTemplate = settings[matchedSettingKey];
      }
    }
  }

  // If not found in settings, check if item.content or item.imageUrl or rawStyle itself is direct SVG code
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

  // 3. Fallback built-in SVG Templates if no template was found in settings
  if (!svgTemplate) {
    const isDark = theme === 'dark';
    const primaryColor = settings?.primary_color || settings?.accent_color || '#6366f1';
    const secondaryColor = settings?.secondary_color || '#a855f7';
    const bgFill = isDark ? '%230f172a' : '%23f8fafc';
    const cardStroke = isDark ? '%231e293b' : '%23e2e8f0';

    // Stylish fallback vector template with dynamic gradient and centered text anchor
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

  // 4. Extract Dynamic Values for Substitution
  const ctaLabelVal = item.ctaLabel || item.title || item.content || 'Explore';
  const titleVal = item.title || item.ctaLabel || item.content || '';
  const subtitleVal = item.subtitle || item.content || item.description || (item.title ? item.content : '') || '';
  const priceVal = item.price || anyItem.price || '';
  const descriptionVal = item.content || item.description || '';
  const textVal = ctaLabelVal;

  // Substitute Placeholders in SVG Template
  let processedSvg = svgTemplate
    .replace(/\{ctaLabel\}|\{cta_label\}|\{CTALabel\}|\{CTA_Label\}|\{ctalabel\}|\{CTA\}/g, ctaLabelVal)
    .replace(/\{title\}|\{TITLE\}|\{Title\}/g, titleVal)
    .replace(/\{subtitle\}|\{SUBTITLE\}|\{Subtitle\}/g, subtitleVal)
    .replace(/\{description\}|\{content\}|\{CONTENT\}/g, descriptionVal)
    .replace(/\{price\}|\{PRICE\}/g, priceVal)
    .replace(/\{text\}|\{TEXT\}/g, textVal)
    .replace(/\{primaryColor\}|\{primary_color\}|\{color\}/g, settings?.primary_color || '#6366f1')
    .replace(/\{bgColor\}|\{bg_color\}|\{bg\}/g, settings?.bg_color || '#0f172a');

  // If processedSvg is raw SVG and doesn't contain text-anchor, ensure proper SVG formatting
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

  // Determine container styling
  const parsedClasses = parseCssAndTailwind(resolvedContainerClasses);
  const containerClass = `relative w-full max-w-5xl mx-auto my-6 overflow-hidden transition-all duration-300 ${
    isInteractive ? 'cursor-pointer group hover:opacity-98 hover:scale-[1.005]' : ''
  } ${parsedClasses.tailwindClasses || resolvedContainerClasses}`.trim();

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
      {/* SVG Image Output */}
      <img
        src={finalSvgDataUri}
        alt={titleVal || ctaLabelVal || 'Data SVG Graphic'}
        className="w-full h-auto object-contain block shadow-lg rounded-2xl"
        referrerPolicy="no-referrer"
      />

      {/* Hotspots Overlay */}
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
                {/* Pulsing Pin Ring */}
                <span className="absolute -inset-2 rounded-full bg-indigo-500/40 animate-ping" />
                
                {/* Pin Button */}
                <button
                  type="button"
                  className="relative flex items-center justify-center w-7 h-7 rounded-full bg-indigo-600 text-white font-bold text-xs shadow-xl border-2 border-white hover:bg-indigo-500 transition-transform hover:scale-110"
                >
                  +
                </button>

                {/* Hotspot Popover Tooltip */}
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
