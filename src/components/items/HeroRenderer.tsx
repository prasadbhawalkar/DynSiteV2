import React, { useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { DynpageContentItem } from '../../types';
import { resolveThemeStyle } from '../../utils/themeResolver';
import { resolveImageUrl } from '../../utils/themeUtils';
import { parseCssAndTailwind } from '../../utils/typographyUtils';
import { getComponentColor, resolveComponentToken } from '../../utils/componentThemeResolver';

interface HeroRendererProps {
  item: DynpageContentItem;
  theme?: string;
  settings?: Record<string, string>;
  onNavigate?: (page: string) => void;
}

/**
 * Looks up custom token values from settings matching any of the candidate key names.
 */
function getThemeTokenValue(keys: string[], settings?: Record<string, string> | null): string | undefined {
  if (!settings || Object.keys(settings).length === 0) return undefined;
  
  for (const candidateKey of keys) {
    const normCandidate = candidateKey.toLowerCase().replace(/[^a-z0-9]/g, '');
    for (const [sKey, sVal] of Object.entries(settings)) {
      if (!sVal || !sVal.toString().trim()) continue;
      const normSKey = sKey.toLowerCase().replace(/[^a-z0-9]/g, '');
      if (
        normSKey === normCandidate ||
        normSKey === `theme${normCandidate}` ||
        normSKey.replace(/^theme|^sitetheme/, '') === normCandidate
      ) {
        return sVal.toString().trim();
      }
    }
  }
  return undefined;
}

function formatWaveColor(colorStr: string | undefined, defaultColor: string, defaultOpacity: number): string {
  if (!colorStr) return defaultColor;
  const trimmed = colorStr.trim();
  if (trimmed.startsWith('rgba') || trimmed.startsWith('rgb') || trimmed.startsWith('hsl')) {
    return trimmed;
  }
  if (trimmed.startsWith('#')) {
    let hex = trimmed.slice(1);
    if (hex.length === 3) hex = hex.split('').map(c => c + c).join('');
    if (hex.length === 6) {
      const r = parseInt(hex.substring(0, 2), 16);
      const g = parseInt(hex.substring(2, 4), 16);
      const b = parseInt(hex.substring(4, 6), 16);
      return `rgba(${r}, ${g}, ${b}, ${defaultOpacity})`;
    }
  }
  return trimmed;
}

function formatParticleColor(colorStr: string | undefined, alpha: number): string {
  if (!colorStr) return `rgba(52, 211, 153, ${alpha})`;
  const trimmed = colorStr.trim();
  if (trimmed.startsWith('#')) {
    let hex = trimmed.slice(1);
    if (hex.length === 3) hex = hex.split('').map(c => c + c).join('');
    if (hex.length === 6) {
      const r = parseInt(hex.substring(0, 2), 16);
      const g = parseInt(hex.substring(2, 4), 16);
      const b = parseInt(hex.substring(4, 6), 16);
      return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    }
  }
  if (trimmed.startsWith('rgba')) {
    return trimmed.replace(/[\d\.]+\)$/, `${alpha})`);
  }
  if (trimmed.startsWith('rgb')) {
    return trimmed.replace('rgb', 'rgba').replace(')', `, ${alpha})`);
  }
  return trimmed;
}

function findCountdownTimestamp(item: DynpageContentItem): number | null {
  const anyItem = item as any;
  const candidates: string[] = [];
  if (anyItem.eventDate) candidates.push(String(anyItem.eventDate));
  if (anyItem.countdownDate) candidates.push(String(anyItem.countdownDate));
  if (Array.isArray(item.tags)) {
    for (const t of item.tags) {
      if (t) candidates.push(String(t));
    }
  }
  const now = Date.now();
  for (const raw of candidates) {
    const clean = raw.replace(/^(countdown|date|event):/i, '').trim();
    if (!/\d{4}/.test(clean)) continue;
    const ms = Date.parse(clean);
    if (!isNaN(ms) && ms > now) {
      return ms;
    }
  }
  return null;
}

export const HeroRenderer: React.FC<HeroRendererProps> = ({ item, theme = 'light', settings, onNavigate }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [nowMs, setNowMs] = React.useState(() => Date.now());

  const rawStyle = (item.styleOverride || item.style_override || (item as any)['style override'] || item.style || '').trim();
  const isSunrise = theme === 'sunrise' || /\bsunrise\b/i.test(rawStyle);
  const cleanedRawStyle = rawStyle.replace(/\bsunrise\b/gi, '').trim();
  const itemType = (item.type || '').toString().toLowerCase().trim();

  const countdownTargetMs = React.useMemo(() => findCountdownTimestamp(item), [item]);

  useEffect(() => {
    if (!countdownTargetMs) return;
    const timer = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [countdownTargetMs]);

  // 1. Handle standalone hero_title row
  if (itemType === 'hero_title') {
    const explicitTitleStyle = (item as any).titleStyle || (item as any).title_style || (item as any).headlineStyle || (item as any).headline_style;
    const headlineToken = explicitTitleStyle || cleanedRawStyle || getThemeTokenValue(['hero_headline', 'hero_title', 'hero_heading', 'hero_h1'], settings);
    const defaultTitleClass = isSunrise
      ? "font-sunrise-serif text-[clamp(34px,5.2vw,56px)] font-semibold tracking-[-0.01em] leading-[1.15] text-[#3A2A1E] text-center my-4"
      : "text-4xl md:text-6xl font-black tracking-tight leading-tight text-center my-4";
    const headlineClass = headlineToken
      ? resolveThemeStyle(headlineToken, settings, headlineToken)
      : defaultTitleClass;
    return <h1 className={headlineClass}>{item.content}</h1>;
  }

  // 2. Handle standalone hero_subtitle row
  if (itemType === 'hero_subtitle') {
    const explicitSubtitleStyle = (item as any).subtitleStyle || (item as any).subtitle_style || (item as any).descriptionStyle || (item as any).description_style;
    const subtitleToken = explicitSubtitleStyle || cleanedRawStyle || getThemeTokenValue(['hero_subtitle', 'hero_description', 'hero_subheading', 'hero_sub'], settings);
    const defaultSubClass = isSunrise
      ? "text-[clamp(17px,2vw,19px)] text-[#5C4F45] max-w-[540px] mx-auto leading-[1.6] text-center my-3"
      : "text-lg md:text-xl opacity-90 max-w-2xl mx-auto leading-relaxed text-center my-3";
    const subtitleClass = subtitleToken
      ? resolveThemeStyle(subtitleToken, settings, subtitleToken)
      : defaultSubClass;
    return <p className={subtitleClass}>{item.content}</p>;
  }

  // 3. Handle standalone hero_button / hero_cta row
  if (itemType === 'hero_button' || itemType === 'hero_cta') {
    const explicitCtaStyle = (item as any).ctaStyle || (item as any).cta_style || (item as any).buttonStyle || (item as any).button_style;
    const ctaToken = explicitCtaStyle || cleanedRawStyle || getThemeTokenValue(['hero_cta', 'hero_button', 'hero_cta_button', 'hero_ctabutton'], settings);
    const defaultCtaStyle = isSunrise
      ? "inline-flex items-center justify-center gap-2 min-h-[46px] px-7 py-3 rounded-full font-semibold bg-[#C2560F] hover:bg-[#A94A0C] active:scale-[0.97] text-white shadow-sm transition-all cursor-pointer"
      : "inline-flex items-center gap-2 px-8 py-3.5 rounded-xl font-bold bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg transition-all transform hover:-translate-y-0.5 active:translate-y-0 cursor-pointer";
    const ctaClass = ctaToken
      ? resolveThemeStyle(ctaToken, settings, ctaToken)
      : defaultCtaStyle;

    const ctaUrl = item.ctaUrl || item.content || '#';
    const label = item.ctaLabel || (item.content && item.ctaUrl ? item.content : 'Get Started');

    const handleCtaClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
      if (onNavigate && ctaUrl && !ctaUrl.startsWith('http://') && !ctaUrl.startsWith('https://')) {
        e.preventDefault();
        onNavigate(ctaUrl);
      }
    };

    return (
      <div className="pt-4 text-center">
        <a href={ctaUrl} onClick={handleCtaClick} className={ctaClass}>
          {label}
        </a>
      </div>
    );
  }

  // 4. Default combined 'hero' row logic
  const title = item.content || '';
  const ctaUrl = item.ctaUrl || '';

  const rawCtaLabel = item.ctaLabel || '';
  let parsedSubtitle = (item as any).description || '';
  let parsedCtaLabel = '';

  if (rawCtaLabel.includes('||')) {
    const parts = rawCtaLabel.split('||');
    if (!parsedSubtitle) parsedSubtitle = parts[0].trim();
    parsedCtaLabel = parts[1]?.trim() || '';
  } else if (rawCtaLabel.includes('|')) {
    const parts = rawCtaLabel.split('|');
    if (!parsedSubtitle) parsedSubtitle = parts[0].trim();
    parsedCtaLabel = parts[1]?.trim() || '';
  } else {
    if (!parsedSubtitle && !ctaUrl) parsedSubtitle = rawCtaLabel;
    if (ctaUrl) parsedCtaLabel = rawCtaLabel;
  }

  const subtitle = parsedSubtitle;
  const ctaLabel = parsedCtaLabel || 'Get Started';

  const rawBgUrl = item.imageUrl || (item as any).image_url || (item as any).bgImage || (item as any).bg_image || (item as any).backgroundImage;
  const resolvedBgUrl = resolveImageUrl(rawBgUrl);

  const defaultHeroStyle = isSunrise
    ? "relative py-12 sm:py-16 px-6 sm:px-10 rounded-[28px] bg-[#FFF1D6] text-[#2E2520] border border-[#F2E4D0] overflow-hidden my-6"
    : "relative py-20 px-6 text-center rounded-3xl bg-slate-900 text-white shadow-2xl overflow-hidden my-8";

  const heroClass = resolveThemeStyle(cleanedRawStyle, settings, defaultHeroStyle);
  const { tailwindClasses, inlineStyle } = parseCssAndTailwind(heroClass);

  const useSunrisePortraitLayout = isSunrise && Boolean(resolvedBgUrl);

  const heroStyle: React.CSSProperties = {
    ...inlineStyle,
    ...(!isSunrise && resolvedBgUrl ? {
      backgroundImage: `linear-gradient(to bottom, rgba(15, 23, 42, 0.6), rgba(15, 23, 42, 0.85)), url("${resolvedBgUrl}")`,
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      backgroundRepeat: 'no-repeat'
    } : {})
  };

  const explicitTitleStyle = (item as any).titleStyle || (item as any).title_style || (item as any).headlineStyle || (item as any).headline_style;
  const headlineToken = explicitTitleStyle || getThemeTokenValue(['hero_headline', 'hero_title', 'hero_heading', 'hero_h1'], settings);
  const defaultHeadlineClass = isSunrise
    ? `font-sunrise-serif text-[clamp(34px,5.2vw,54px)] font-semibold tracking-[-0.01em] leading-[1.15] text-[#3A2A1E] ${useSunrisePortraitLayout ? 'text-left' : 'text-center'}`
    : "text-4xl md:text-6xl font-black tracking-tight leading-tight";
  const headlineClass = headlineToken
    ? resolveThemeStyle(headlineToken, settings, headlineToken)
    : defaultHeadlineClass;

  const explicitSubtitleStyle = (item as any).subtitleStyle || (item as any).subtitle_style || (item as any).descriptionStyle || (item as any).description_style;
  const subtitleToken = explicitSubtitleStyle || getThemeTokenValue(['hero_subtitle', 'hero_description', 'hero_subheading', 'hero_sub'], settings);
  const defaultSubtitleClass = isSunrise
    ? `text-[clamp(17px,2vw,19px)] text-[#5C4F45] leading-[1.6] max-w-[540px] ${useSunrisePortraitLayout ? '' : 'mx-auto text-center'}`
    : "text-lg md:text-xl opacity-90 max-w-2xl mx-auto leading-relaxed";
  const subtitleClass = subtitleToken
    ? resolveThemeStyle(subtitleToken, settings, subtitleToken)
    : defaultSubtitleClass;

  const explicitCtaStyle = (item as any).ctaStyle || (item as any).cta_style || (item as any).buttonStyle || (item as any).button_style;
  const ctaToken = explicitCtaStyle || getThemeTokenValue(['hero_cta', 'hero_button', 'hero_cta_button', 'hero_ctabutton'], settings);
  const defaultCtaStyle = isSunrise
    ? "inline-flex items-center justify-center gap-2 min-h-[46px] px-7 py-3 rounded-full font-semibold bg-[#C2560F] hover:bg-[#A94A0C] active:scale-[0.97] text-white shadow-sm transition-all cursor-pointer"
    : "inline-flex items-center gap-2 px-8 py-3.5 rounded-xl font-bold bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg transition-all transform hover:-translate-y-0.5 active:translate-y-0 cursor-pointer";
  const ctaClass = ctaToken
    ? resolveThemeStyle(ctaToken, settings, ctaToken)
    : defaultCtaStyle;

  const isWaves = heroClass.includes('canvas-waves') || rawStyle.includes('waves');
  const isParticles = heroClass.includes('canvas-particles') || rawStyle.includes('particles');
  const isGrid = heroClass.includes('canvas-grid') || rawStyle.includes('canvas-grid');

  useEffect(() => {
    if (!isWaves && !isParticles && !isGrid) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = canvas.parentElement?.offsetWidth || 800);
    let height = (canvas.height = canvas.parentElement?.offsetHeight || 400);

    const handleResize = () => {
      if (canvas && canvas.parentElement) {
        width = canvas.width = canvas.parentElement.offsetWidth;
        height = canvas.height = canvas.parentElement.offsetHeight;
      }
    };

    window.addEventListener('resize', handleResize);

    let step = 0;

    const particles = Array.from({ length: 40 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: Math.random() * 2 + 1,
      vx: (Math.random() - 0.5) * 0.8,
      vy: (Math.random() - 0.5) * 0.8,
      alpha: Math.random() * 0.7 + 0.3
    }));

    const render = () => {
      ctx.clearRect(0, 0, width, height);
      step += 0.015;

      if (isWaves) {
        const w1 = getComponentColor('Hero', 'Waves', 'Color1', settings, 'rgba(99, 102, 241, 0.28)', 0.28);
        const w2 = getComponentColor('Hero', 'Waves', 'Color2', settings, 'rgba(168, 85, 247, 0.22)', 0.22);
        const w3 = getComponentColor('Hero', 'Waves', 'Color3', settings, 'rgba(56, 189, 248, 0.20)', 0.20);

        const waveLayers = [
          { color: w1, speed: 1.0, freq: 0.007, amp: 35, yOffset: 0.55 },
          { color: w2, speed: 1.4, freq: 0.011, amp: 28, yOffset: 0.60 },
          { color: w3, speed: 0.8, freq: 0.005, amp: 45, yOffset: 0.50 }
        ];

        waveLayers.forEach(layer => {
          ctx.beginPath();
          ctx.fillStyle = layer.color;
          ctx.moveTo(0, height);

          for (let x = 0; x <= width; x += 5) {
            const y = Math.sin(x * layer.freq + step * layer.speed) * layer.amp + (height * layer.yOffset);
            ctx.lineTo(x, y);
          }

          ctx.lineTo(width, height);
          ctx.closePath();
          ctx.fill();
        });
      } else if (isParticles) {
        particles.forEach(p => {
          p.x += p.vx;
          p.y += p.vy;
          if (p.x < 0) p.x = width;
          if (p.x > width) p.x = 0;
          if (p.y < 0) p.y = height;
          if (p.y > height) p.y = 0;

          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
          ctx.fillStyle = getComponentColor('Hero', 'Particles', 'Color', settings, 'rgba(52, 211, 153, 0.8)', p.alpha);
          ctx.fill();
        });
      } else if (isGrid) {
        ctx.strokeStyle = getComponentColor('Hero', 'Grid', 'Color', settings, 'rgba(6, 182, 212, 0.18)', 0.18);
        ctx.lineWidth = 1;
        const gridSize = 40;
        const offset = (step * 20) % gridSize;

        for (let x = 0; x <= width; x += gridSize) {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, height);
          ctx.stroke();
        }
        for (let y = offset; y <= height; y += gridSize) {
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(width, y);
          ctx.stroke();
        }
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, [isWaves, isParticles, isGrid]);

  const handleCtaClick = (e: React.MouseEvent) => {
    if (!ctaUrl) return;
    if (onNavigate && !ctaUrl.startsWith('http://') && !ctaUrl.startsWith('https://')) {
      e.preventDefault();
      onNavigate(ctaUrl);
    }
  };

  // Format countdown segments when countdownTargetMs is in the future
  const remainingSec = countdownTargetMs ? Math.max(0, Math.floor((countdownTargetMs - nowMs) / 1000)) : 0;
  const countdownDays = Math.floor(remainingSec / 86400);
  const countdownHours = Math.floor((remainingSec % 86400) / 3600);
  const countdownMins = Math.floor((remainingSec % 3600) / 60);
  const countdownSecs = remainingSec % 60;

  const nonDateTags = (item.tags || []).filter(t => {
    const clean = String(t).replace(/^(countdown|date|event):/i, '').trim();
    return !(/\d{4}/.test(clean) && !isNaN(Date.parse(clean)));
  });

  const eyebrowLabel = nonDateTags[0];
  const portraitCaption = (item as any).caption || nonDateTags[1];

  return (
    <section className={tailwindClasses || heroClass} style={heroStyle}>
      {(isWaves || isParticles || isGrid) && (
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full pointer-events-none z-0"
        />
      )}

      {isSunrise && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden z-0" aria-hidden="true">
          <div className="absolute -top-24 -right-20 w-[300px] h-[300px] rounded-full bg-[#FFC531]/30" />
          <div className="absolute -bottom-24 -left-16 w-[220px] h-[220px] rounded-full bg-[#FFC531]/20" />
        </div>
      )}

      {useSunrisePortraitLayout ? (
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="relative z-10 grid grid-cols-1 lg:grid-cols-[1.15fr_0.85fr] gap-8 lg:gap-12 items-center max-w-6xl mx-auto"
        >
          <div className="space-y-5 text-left">
            {eyebrowLabel && (
              <p className="text-[13px] font-semibold uppercase tracking-[0.12em] text-[#B04F06]">
                {eyebrowLabel}
              </p>
            )}

            {title && (
              <h1 className={headlineClass}>
                {title}
              </h1>
            )}

            {subtitle && (
              <p className={subtitleClass}>
                {subtitle}
              </p>
            )}

            {countdownTargetMs && remainingSec > 0 && (
              <div className="inline-flex flex-wrap items-center gap-3 px-4 py-2.5 rounded-2xl bg-white/90 border border-[#F2E4D0] shadow-xs">
                {[
                  { val: countdownDays, label: 'Days' },
                  { val: countdownHours, label: 'Hrs' },
                  { val: countdownMins, label: 'Min' },
                  { val: countdownSecs, label: 'Sec' },
                ].map((unit, uIdx) => (
                  <div key={unit.label} className={`flex items-baseline gap-1 ${uIdx > 0 ? 'pl-3 border-l border-[#F2E4D0]' : ''}`}>
                    <span className="text-lg font-bold tabular-nums text-[#C2560F]">
                      {String(unit.val).padStart(2, '0')}
                    </span>
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#6B5D52]">
                      {unit.label}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {ctaUrl && (
              <div className="pt-2">
                <a
                  href={ctaUrl}
                  onClick={handleCtaClick}
                  className={ctaClass}
                >
                  {ctaLabel}
                </a>
              </div>
            )}
          </div>

          <div className="w-full max-w-[400px] mx-auto lg:ml-auto">
            <div className="relative aspect-[4/5] rounded-[28px] overflow-hidden border-[6px] border-white shadow-[0_14px_34px_rgba(74,51,38,0.12)] bg-[#FFE2B0]">
              <img
                src={resolvedBgUrl}
                alt={portraitCaption || title || 'Featured portrait'}
                className="w-full h-full object-cover object-[center_20%]"
                referrerPolicy="no-referrer"
              />
              {portraitCaption && (
                <div className="absolute bottom-3.5 left-3.5 right-3.5 bg-white/95 backdrop-blur-sm text-[#3A2A1E] text-xs font-semibold px-3.5 py-2 rounded-xl shadow-sm">
                  {portraitCaption}
                </div>
              )}
            </div>
          </div>
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className={`max-w-4xl mx-auto space-y-6 relative z-10 ${isSunrise ? 'text-center' : ''}`}
        >
          {isSunrise && eyebrowLabel && (
            <p className="text-[13px] font-semibold uppercase tracking-[0.12em] text-[#B04F06]">
              {eyebrowLabel}
            </p>
          )}

          {title && (
            <h1 className={headlineClass}>
              {title}
            </h1>
          )}

          {subtitle && (
            <p className={subtitleClass}>
              {subtitle}
            </p>
          )}

          {isSunrise && countdownTargetMs && remainingSec > 0 && (
            <div className="inline-flex flex-wrap items-center gap-3 px-4 py-2.5 rounded-2xl bg-white/90 border border-[#F2E4D0] shadow-xs">
              {[
                { val: countdownDays, label: 'Days' },
                { val: countdownHours, label: 'Hrs' },
                { val: countdownMins, label: 'Min' },
                { val: countdownSecs, label: 'Sec' },
              ].map((unit, uIdx) => (
                <div key={unit.label} className={`flex items-baseline gap-1 ${uIdx > 0 ? 'pl-3 border-l border-[#F2E4D0]' : ''}`}>
                  <span className="text-lg font-bold tabular-nums text-[#C2560F]">
                    {String(unit.val).padStart(2, '0')}
                  </span>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#6B5D52]">
                    {unit.label}
                  </span>
                </div>
              ))}
            </div>
          )}

          {ctaUrl && (
            <div className="pt-4">
              <a
                href={ctaUrl}
                onClick={handleCtaClick}
                className={ctaClass}
              >
                {ctaLabel}
              </a>
            </div>
          )}
        </motion.div>
      )}
    </section>
  );
};
