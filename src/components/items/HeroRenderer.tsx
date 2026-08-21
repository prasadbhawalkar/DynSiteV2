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

export const HeroRenderer: React.FC<HeroRendererProps> = ({ item, settings, onNavigate }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const rawStyle = item.styleOverride || item.style_override || (item as any)['style override'] || item.style || '';
  const itemType = (item.type || '').toString().toLowerCase().trim();

  // 1. Handle standalone hero_title row
  if (itemType === 'hero_title') {
    const explicitTitleStyle = (item as any).titleStyle || (item as any).title_style || (item as any).headlineStyle || (item as any).headline_style;
    const headlineToken = explicitTitleStyle || rawStyle || getThemeTokenValue(['hero_headline', 'hero_title', 'hero_heading', 'hero_h1'], settings);
    const headlineClass = headlineToken
      ? resolveThemeStyle(headlineToken, settings, headlineToken)
      : "text-4xl md:text-6xl font-black tracking-tight leading-tight text-center my-4";
    return <h1 className={headlineClass}>{item.content}</h1>;
  }

  // 2. Handle standalone hero_subtitle row
  if (itemType === 'hero_subtitle') {
    const explicitSubtitleStyle = (item as any).subtitleStyle || (item as any).subtitle_style || (item as any).descriptionStyle || (item as any).description_style;
    const subtitleToken = explicitSubtitleStyle || rawStyle || getThemeTokenValue(['hero_subtitle', 'hero_description', 'hero_subheading', 'hero_sub'], settings);
    const subtitleClass = subtitleToken
      ? resolveThemeStyle(subtitleToken, settings, subtitleToken)
      : "text-lg md:text-xl opacity-90 max-w-2xl mx-auto leading-relaxed text-center my-3";
    return <p className={subtitleClass}>{item.content}</p>;
  }

  // 3. Handle standalone hero_button / hero_cta row
  if (itemType === 'hero_button' || itemType === 'hero_cta') {
    const explicitCtaStyle = (item as any).ctaStyle || (item as any).cta_style || (item as any).buttonStyle || (item as any).button_style;
    const ctaToken = explicitCtaStyle || rawStyle || getThemeTokenValue(['hero_cta', 'hero_button', 'hero_cta_button', 'hero_ctabutton'], settings);
    const defaultCtaStyle = "inline-flex items-center gap-2 px-8 py-3.5 rounded-xl font-bold bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg transition-all transform hover:-translate-y-0.5 active:translate-y-0 cursor-pointer";
    const ctaClass = ctaToken
      ? resolveThemeStyle(ctaToken, settings, ctaToken)
      : defaultCtaStyle;

    const ctaUrl = item.ctaUrl || item.content || '#';
    const label = item.ctaLabel || (item.content && item.ctaUrl ? item.content : 'Get Started');

    const handleCtaClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
      if (ctaUrl.startsWith('/') && onNavigate) {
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

  // Parse ctaLabel for subtitle and button text separation using '||' or '|'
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

  const defaultHeroStyle = "relative py-20 px-6 text-center rounded-3xl bg-slate-900 text-white shadow-2xl overflow-hidden my-8";
  
  // Resolve class names against the _Theme / settings tokens
  const heroClass = resolveThemeStyle(rawStyle, settings, defaultHeroStyle);
  const { tailwindClasses, inlineStyle } = parseCssAndTailwind(heroClass);

  const rawBgUrl = item.imageUrl || (item as any).image_url || (item as any).bgImage || (item as any).bg_image || (item as any).backgroundImage;
  const resolvedBgUrl = resolveImageUrl(rawBgUrl);

  const heroStyle: React.CSSProperties = {
    ...inlineStyle,
    ...(resolvedBgUrl ? {
      backgroundImage: `linear-gradient(to bottom, rgba(15, 23, 42, 0.6), rgba(15, 23, 42, 0.85)), url("${resolvedBgUrl}")`,
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      backgroundRepeat: 'no-repeat'
    } : {})
  };

  // Sub-part style resolutions from _Theme tokens or item properties
  const explicitTitleStyle = (item as any).titleStyle || (item as any).title_style || (item as any).headlineStyle || (item as any).headline_style;
  const headlineToken = explicitTitleStyle || getThemeTokenValue(['hero_headline', 'hero_title', 'hero_heading', 'hero_h1'], settings);
  const headlineClass = headlineToken
    ? resolveThemeStyle(headlineToken, settings, headlineToken)
    : "text-4xl md:text-6xl font-black tracking-tight leading-tight";

  const explicitSubtitleStyle = (item as any).subtitleStyle || (item as any).subtitle_style || (item as any).descriptionStyle || (item as any).description_style;
  const subtitleToken = explicitSubtitleStyle || getThemeTokenValue(['hero_subtitle', 'hero_description', 'hero_subheading', 'hero_sub'], settings);
  const subtitleClass = subtitleToken
    ? resolveThemeStyle(subtitleToken, settings, subtitleToken)
    : "text-lg md:text-xl opacity-90 max-w-2xl mx-auto leading-relaxed";

  const explicitCtaStyle = (item as any).ctaStyle || (item as any).cta_style || (item as any).buttonStyle || (item as any).button_style;
  const ctaToken = explicitCtaStyle || getThemeTokenValue(['hero_cta', 'hero_button', 'hero_cta_button', 'hero_ctabutton'], settings);
  const defaultCtaStyle = "inline-flex items-center gap-2 px-8 py-3.5 rounded-xl font-bold bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg transition-all transform hover:-translate-y-0.5 active:translate-y-0 cursor-pointer";
  const ctaClass = ctaToken
    ? resolveThemeStyle(ctaToken, settings, ctaToken)
    : defaultCtaStyle;

  const isWaves = heroClass.includes('canvas-waves') || rawStyle.includes('waves');
  const isParticles = heroClass.includes('canvas-particles') || rawStyle.includes('particles');
  const isGrid = heroClass.includes('canvas-grid') || rawStyle.includes('grid');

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

    // Particles array if isParticles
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
        // Draw 3 layered animated sine waves via Unified Component Theme Engine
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
    if (ctaUrl.startsWith('#') || ctaUrl.startsWith('/') || !ctaUrl.includes('://')) {
      e.preventDefault();
      const pageTarget = ctaUrl.replace(/^[#/]/, '');
      if (onNavigate && pageTarget) {
        onNavigate(pageTarget);
      }
    }
  };

  return (
    <section className={tailwindClasses || heroClass} style={heroStyle}>
      {(isWaves || isParticles || isGrid) && (
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full pointer-events-none z-0"
        />
      )}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="max-w-4xl mx-auto space-y-6 relative z-10"
      >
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
    </section>
  );
};
