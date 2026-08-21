import React, { useState } from 'react';
import { DynpageContentItem } from '../../types';
import { getComponentStyle, getComponentColor } from '../../utils/componentThemeResolver';
import { resolveThemeStyle } from '../../utils/themeResolver';
import { Check, X, Sparkles } from 'lucide-react';

interface ComparisonTableRendererProps {
  item: DynpageContentItem;
  theme?: string;
  settings?: Record<string, string>;
  onNavigate?: (page: string) => void;
}

interface Plan {
  name: string;
  price: string;
  period?: string;
  description?: string;
  features: string[];
  highlight?: boolean;
  ctaLabel?: string;
  ctaUrl?: string;
}

export const ComparisonTableRenderer: React.FC<ComparisonTableRendererProps> = ({
  item,
  theme = 'light',
  settings = {},
  onNavigate
}) => {
  const rawStyle = item.styleOverride || item.style_override || (item as any)['style override'] || item.style || '';
  
  let variant = 'Clean';
  if (rawStyle.toLowerCase().includes('glass')) variant = 'Glass';
  else if (rawStyle.toLowerCase().includes('featured') || rawStyle.toLowerCase().includes('highlight')) variant = 'Featured';
  else if (rawStyle.toLowerCase().includes('dark')) variant = 'Dark';

  // Parse plans from content JSON or pipe-delimited format
  let plans: Plan[] = [];
  try {
    if (item.content.trim().startsWith('[') || item.content.trim().startsWith('{')) {
      const parsed = JSON.parse(item.content);
      plans = Array.isArray(parsed) ? parsed : [parsed];
    } else {
      // Pipe/line delimited format: Plan: Starter | Price: $19 | Features: Feature 1, Feature 2 | Highlight: true
      const lines = item.content.split('\n').filter(l => l.trim().length > 0);
      plans = lines.map(line => {
        const parts = line.split('|').map(p => p.trim());
        const plan: Plan = { name: 'Plan', price: 'Free', features: [] };
        parts.forEach(part => {
          const [key, ...valArr] = part.split(':');
          const val = valArr.join(':').trim();
          if (!key || !val) return;
          const kLower = key.toLowerCase().trim();
          if (kLower === 'plan' || kLower === 'name' || kLower === 'title') plan.name = val;
          else if (kLower === 'price') plan.price = val;
          else if (kLower === 'period') plan.period = val;
          else if (kLower === 'description' || kLower === 'desc') plan.description = val;
          else if (kLower === 'features' || kLower === 'feature') plan.features = val.split(',').map(f => f.trim());
          else if (kLower === 'highlight' || kLower === 'featured') plan.highlight = val.toLowerCase() === 'true';
          else if (kLower === 'cta' || kLower === 'button') plan.ctaLabel = val;
          else if (kLower === 'url' || kLower === 'link') plan.ctaUrl = val;
        });
        return plan;
      });
    }
  } catch (err) {
    console.warn('Fallback parsing for Comparison Table:', err);
  }

  // Fallback plans if content parsing is empty
  if (plans.length === 0) {
    plans = [
      {
        name: 'Starter',
        price: '$0',
        period: '/month',
        description: 'For individuals and personal projects',
        features: ['Up to 3 Sheets', 'Standard Support', 'Basic Analytics', 'Community Access'],
        highlight: false,
        ctaLabel: 'Get Started Free',
        ctaUrl: 'signup'
      },
      {
        name: 'Pro',
        price: '$29',
        period: '/month',
        description: 'For growing teams & businesses',
        features: ['Unlimited Sheets', 'Priority 24/7 Support', 'Advanced Analytics', 'Custom Domain', 'Team Collaboration'],
        highlight: true,
        ctaLabel: 'Start Pro Trial',
        ctaUrl: 'pricing'
      },
      {
        name: 'Enterprise',
        price: '$99',
        period: '/month',
        description: 'Dedicated resources & SLA',
        features: ['Dedicated Support', 'Custom Integrations', 'SAML SSO & Audit Logs', '99.9% Uptime SLA', 'Unlimited Team Members'],
        highlight: false,
        ctaLabel: 'Contact Sales',
        ctaUrl: 'contact'
      }
    ];
  }

  const defaultContainerClass = theme === 'dark' || variant === 'Glass' || variant === 'Dark'
    ? 'my-8 p-6 md:p-8 rounded-3xl bg-slate-900/80 backdrop-blur-xl border border-slate-800 text-white shadow-2xl'
    : 'my-8 p-6 md:p-8 rounded-3xl bg-white border border-slate-200/80 text-slate-900 shadow-xl';

  let containerClass = getComponentStyle('ComparisonTable', variant, settings, defaultContainerClass);

  if (rawStyle) {
    const customResolved = resolveThemeStyle(rawStyle, settings, rawStyle);
    if (customResolved) {
      containerClass = `${defaultContainerClass} ${customResolved}`;
    }
  }

  const checkColor = getComponentColor('ComparisonTable', variant, 'Checkmark_Color', settings, '#6366f1');
  const badgeBg = getComponentColor('ComparisonTable', variant, 'Badge_Color', settings, '#4f46e5');

  const handleCtaClick = (url?: string) => {
    if (!url) return;
    if (url.startsWith('/') || !url.includes('://')) {
      onNavigate?.(url.replace(/^\//, ''));
    } else {
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <div className={containerClass}>
      {item.content && !item.content.includes('|') && !item.content.trim().startsWith('[') && (
        <div className="text-center mb-8 max-w-2xl mx-auto">
          <h3 className="text-2xl font-bold tracking-tight mb-2">{item.content}</h3>
          {item.ctaLabel && <p className="text-sm opacity-80">{item.ctaLabel}</p>}
        </div>
      )}

      <div className={`grid grid-cols-1 md:grid-cols-${Math.min(plans.length, 4)} gap-6 items-stretch`}>
        {plans.map((plan, idx) => {
          const isFeatured = plan.highlight;
          const cardClass = isFeatured
            ? 'relative flex flex-col p-6 md:p-8 rounded-2xl bg-indigo-950/40 dark:bg-indigo-950/60 border-2 border-indigo-500 shadow-2xl ring-1 ring-indigo-500/50'
            : 'flex flex-col p-6 md:p-8 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/60 shadow-sm';

          return (
            <div key={idx} className={cardClass}>
              {isFeatured && (
                <div
                  className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full text-xs font-bold text-white shadow-md flex items-center gap-1"
                  style={{ backgroundColor: badgeBg }}
                >
                  <Sparkles className="w-3 h-3 animate-spin" /> Most Popular
                </div>
              )}

              <div className="mb-4">
                <h4 className="text-lg font-bold tracking-tight">{plan.name}</h4>
                {plan.description && <p className="text-xs opacity-75 mt-1 min-h-[32px]">{plan.description}</p>}
              </div>

              <div className="mb-6 flex items-baseline gap-1">
                <span className="text-4xl font-extrabold tracking-tight">{plan.price}</span>
                {plan.period && <span className="text-sm opacity-70">{plan.period}</span>}
              </div>

              <ul className="space-y-3 mb-8 flex-1 text-sm">
                {plan.features.map((feat, fIdx) => (
                  <li key={fIdx} className="flex items-center gap-2.5 opacity-90">
                    <Check className="w-4 h-4 shrink-0" style={{ color: checkColor }} />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>

              <button
                onClick={() => handleCtaClick(plan.ctaUrl || item.ctaUrl)}
                className={`w-full py-3 px-4 rounded-xl font-medium text-sm transition-all shadow-md ${
                  isFeatured
                    ? 'bg-indigo-600 hover:bg-indigo-500 text-white'
                    : 'bg-slate-900 dark:bg-slate-100 hover:opacity-90 text-white dark:text-slate-900'
                }`}
              >
                {plan.ctaLabel || item.ctaLabel || 'Choose Plan'}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
