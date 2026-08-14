import React, { useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { DynpageContentItem } from '../../types';
import { resolveThemeStyle } from '../../utils/themeResolver';

interface HeroRendererProps {
  item: DynpageContentItem;
  theme?: string;
  settings?: Record<string, string>;
  onNavigate?: (page: string) => void;
}

export const HeroRenderer: React.FC<HeroRendererProps> = ({ item, settings, onNavigate }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const rawStyle = item.styleOverride || item.style_override || (item as any)['style override'] || item.style || '';

  const title = item.content || '';
  const subtitle = item.ctaLabel || (item as any).description || '';
  const ctaUrl = item.ctaUrl || '';

  const defaultHeroStyle = "relative py-20 px-6 text-center rounded-3xl bg-slate-900 text-white shadow-2xl overflow-hidden my-8";
  
  // Resolve class names against the _Theme / settings tokens
  const heroClass = resolveThemeStyle(rawStyle, settings, defaultHeroStyle);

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
        // Draw 3 layered animated sine waves
        const waveLayers = [
          { color: 'rgba(99, 102, 241, 0.28)', speed: 1.0, freq: 0.007, amp: 35, yOffset: 0.55 },
          { color: 'rgba(168, 85, 247, 0.22)', speed: 1.4, freq: 0.011, amp: 28, yOffset: 0.60 },
          { color: 'rgba(56, 189, 248, 0.20)', speed: 0.8, freq: 0.005, amp: 45, yOffset: 0.50 }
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
          ctx.fillStyle = `rgba(52, 211, 153, ${p.alpha})`;
          ctx.fill();
        });
      } else if (isGrid) {
        ctx.strokeStyle = 'rgba(6, 182, 212, 0.18)';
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
    <section className={heroClass}>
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
          <h1 className="text-4xl md:text-6xl font-black tracking-tight leading-tight">
            {title}
          </h1>
        )}

        {subtitle && (
          <p className="text-lg md:text-xl opacity-90 max-w-2xl mx-auto leading-relaxed">
            {subtitle}
          </p>
        )}

        {ctaUrl && (
          <div className="pt-4">
            <a
              href={ctaUrl}
              onClick={handleCtaClick}
              className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl font-bold bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg transition-all transform hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
            >
              {item.ctaLabel || 'Get Started'}
            </a>
          </div>
        )}
      </motion.div>
    </section>
  );
};
