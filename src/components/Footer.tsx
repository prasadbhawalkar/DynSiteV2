import React from 'react';
import { DynpageData, DynsiteData } from '../types';
import { NavigationNode, resolveImageUrl } from '../utils/themeUtils';
import { getSettingValue } from '../utils/configResolver';

interface FooterProps {
  pageData: DynpageData;
  siteData: DynsiteData;
  navTree: NavigationNode[];
  footerClass: string;
  handleNavClick: (node: NavigationNode) => void;
  onOpenLegalModal?: (title: string, content?: string, url?: string) => void;
  uiStyle?: 'default' | 'sunrise';
}

export const Footer: React.FC<FooterProps> = ({
  pageData,
  siteData,
  navTree,
  footerClass,
  handleNavClick,
  onOpenLegalModal,
  uiStyle = 'default',
}) => {
  const settings = siteData.settings || {};
  const isSunrise = uiStyle === 'sunrise';

  const pSiteName = pageData?.header?.siteName && pageData.header.siteName !== "Site Name" && pageData.header.siteName !== "Dynasite Demo Site"
    ? pageData.header.siteName
    : "";

  const siteName = pSiteName || 
    getSettingValue(settings, ['header_site_name', 'site_name', 'header_title', 'site_title', 'siteName', 'title', 'brand_name', 'app_name', 'company_name']) || 
    pageData?.header?.siteName || 
    "Site Name";

  const logoUrl = pageData?.header?.logoUrl || 
    getSettingValue(settings, ['header_logo_url', 'header_logo', 'logo_url', 'logo', 'site_logo', 'logo_image']);

  const footerDesc = getSettingValue(settings, ['footer_description', 'footer_desc', 'footer_about', 'site_description', 'description']);
  const footerText = getSettingValue(settings, ['footer_text', 'footer_copyright', 'copyright_text', 'copyright']);

  // Aggregate settings from site settings, themeMap, and page config items
  const combinedSettings: Record<string, string> = {};

  if (settings && typeof settings === 'object') {
    Object.entries(settings).forEach(([k, v]) => {
      if (v !== null && v !== undefined) combinedSettings[k] = String(v);
    });
  }

  if (siteData?.themeMap && typeof siteData.themeMap === 'object') {
    Object.entries(siteData.themeMap).forEach(([k, v]) => {
      if (v !== null && v !== undefined && !combinedSettings[k]) {
        combinedSettings[k] = String(v);
      }
    });
  }

  if (pageData?.items && Array.isArray(pageData.items)) {
    pageData.items.forEach((item: any) => {
      if (item?.type && String(item.type).toLowerCase() === 'config') {
        const key = (item.content || '').trim();
        const val = (item.value || item.override || item.ctaUrl || item.styleOverride || item.imageUrl || item.ctaLabel || '').trim();
        if (key && val) combinedSettings[key] = val;
      }
    });
  }

  const termsContent = getSettingValue(combinedSettings, ['terms_content', 'terms_text', 'terms_conditions', 'terms']);
  const termsUrl = getSettingValue(combinedSettings, ['terms_url', 'terms_link']);

  const privacyContent = getSettingValue(combinedSettings, ['privacy_content', 'privacy_text', 'privacy_policy', 'privacy']);
  const privacyUrl = getSettingValue(combinedSettings, ['privacy_url', 'privacy_link']);

  const disclaimerContent = getSettingValue(combinedSettings, ['disclaimer_content', 'disclaimer_text', 'legal_disclaimer', 'disclaimer']);
  const disclaimerUrl = getSettingValue(combinedSettings, ['disclaimer_url', 'disclaimer_link']);

  // Collect dynamic footer modal triggers starting with "footer_modal_"
  const modalGroups: Record<string, { title?: string; content?: string; url?: string }> = {};

  // Standard legal fallbacks
  if (termsContent || termsUrl) {
    modalGroups['terms'] = { title: 'Terms & Conditions', content: termsContent, url: termsUrl };
  }
  if (privacyContent || privacyUrl) {
    modalGroups['privacy'] = { title: 'Privacy Policy', content: privacyContent, url: privacyUrl };
  }
  if (disclaimerContent || disclaimerUrl) {
    modalGroups['disclaimer'] = { title: 'Legal Disclaimer', content: disclaimerContent, url: disclaimerUrl };
  }

  // Scan combinedSettings for any dynamic footer_modal_* keys (case and space insensitive)
  Object.entries(combinedSettings).forEach(([rawKey, val]) => {
    const rawVal = String(val).trim();
    if (!rawVal) return;

    const normKey = rawKey.toLowerCase().replace(/[\s_#-]+/g, '');
    if (!normKey.startsWith('footermodal')) return;

    const restNorm = normKey.substring('footermodal'.length); // e.g. "termscontent", "privacyurl", "terms"
    if (!restNorm) return;

    let groupKey = restNorm;
    let fieldType: 'content' | 'url' | 'title' = 'content';

    if (restNorm.endsWith('content')) {
      groupKey = restNorm.slice(0, -7);
      fieldType = 'content';
    } else if (restNorm.endsWith('text')) {
      groupKey = restNorm.slice(0, -4);
      fieldType = 'content';
    } else if (restNorm.endsWith('url')) {
      groupKey = restNorm.slice(0, -3);
      fieldType = 'url';
    } else if (restNorm.endsWith('link')) {
      groupKey = restNorm.slice(0, -4);
      fieldType = 'url';
    } else if (restNorm.endsWith('title') || restNorm.endsWith('label') || restNorm.endsWith('name')) {
      if (restNorm.endsWith('title')) groupKey = restNorm.slice(0, -5);
      else if (restNorm.endsWith('label')) groupKey = restNorm.slice(0, -5);
      else if (restNorm.endsWith('name')) groupKey = restNorm.slice(0, -4);
      fieldType = 'title';
    }

    if (!groupKey) groupKey = 'info';

    // Format human-readable title fallback
    if (!modalGroups[groupKey]) {
      let titleFallback = '';
      if (groupKey === 'terms') titleFallback = 'Terms & Conditions';
      else if (groupKey === 'privacy') titleFallback = 'Privacy Policy';
      else if (groupKey === 'disclaimer') titleFallback = 'Legal Disclaimer';
      else {
        const cleanedRaw = rawKey
          .replace(/^(footer_modal_|footer modal |footer-modal-)/i, '')
          .replace(/(_content|_text|_url|_link|_title|_label|_name| content| text| url| link| title| label| name)$/i, '');
        titleFallback = cleanedRaw
          .replace(/[\s_#-]+/g, ' ')
          .trim()
          .split(' ')
          .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
          .join(' ');
      }
      modalGroups[groupKey] = { title: titleFallback || 'Information' };
    }

    if (fieldType === 'title') {
      modalGroups[groupKey].title = rawVal;
    } else if (fieldType === 'url') {
      modalGroups[groupKey].url = rawVal;
    } else {
      modalGroups[groupKey].content = rawVal;
    }
  });

  const legalModalLinks = Object.entries(modalGroups)
    .map(([id, item]) => ({ id, ...item }))
    .filter((item) => item.content || item.url);

  const hasLegalLinks = legalModalLinks.length > 0;

  // Extract Footer_Link_Color from settings/themeMap
  const rawFooterLinkColor = getSettingValue(combinedSettings, [
    'footer_link_color',
    'footer_links_color',
    'footerlinkcolor',
    'footerlinkscolor',
    'footer_color',
  ]);
  const footerLinkColor = rawFooterLinkColor ? rawFooterLinkColor.trim() : undefined;
  const linkStyle = footerLinkColor ? { color: footerLinkColor } : undefined;

  // Scan combinedSettings for dynamic custom footer navigation links using paired keys:
  // Footer_URL_1_Label, Footer_URL_1_URL, Footer_URL_2_Label, Footer_URL_2_URL, etc.
  const customLinkGroups: Record<string, { label?: string; url?: string; index: number }> = {};

  Object.entries(combinedSettings).forEach(([rawKey, val]) => {
    const rawVal = String(val).trim();
    if (!rawVal) return;

    const normKey = rawKey.toLowerCase().replace(/[\s_#-]+/g, '');

    // CONFIRMED EXCLUSION: Exclude Footer_Link_Color, styles, modal triggers, descriptions, and copyrights
    // so color values (e.g. #ffffff) are NEVER rendered as a Footer_URL link!
    if (
      normKey.includes('color') ||
      normKey.includes('style') ||
      normKey.startsWith('footermodal') ||
      normKey === 'footerdescription' ||
      normKey === 'footerdesc' ||
      normKey === 'footertext' ||
      normKey === 'footercopyright'
    ) {
      return;
    }

    const isFooterUrlKey =
      normKey.startsWith('footerurl') ||
      normKey.startsWith('footerlink') ||
      normKey.startsWith('footernav');

    if (!isFooterUrlKey) return;

    let restNorm = normKey.replace(/^footer(url|link|nav)/, '');
    let fieldType: 'label' | 'url' = 'url';

    if (
      restNorm.endsWith('label') ||
      restNorm.endsWith('title') ||
      restNorm.endsWith('name') ||
      restNorm.endsWith('text')
    ) {
      if (restNorm.endsWith('label')) restNorm = restNorm.slice(0, -5);
      else if (restNorm.endsWith('title')) restNorm = restNorm.slice(0, -5);
      else if (restNorm.endsWith('name')) restNorm = restNorm.slice(0, -4);
      else if (restNorm.endsWith('text')) restNorm = restNorm.slice(0, -4);
      fieldType = 'label';
    } else if (
      restNorm.endsWith('url') ||
      restNorm.endsWith('link') ||
      restNorm.endsWith('href')
    ) {
      if (restNorm.endsWith('url')) restNorm = restNorm.slice(0, -3);
      else if (restNorm.endsWith('link')) restNorm = restNorm.slice(0, -4);
      else if (restNorm.endsWith('href')) restNorm = restNorm.slice(0, -4);
      fieldType = 'url';
    }

    const groupKey = restNorm || '1';
    const numMatch = groupKey.match(/\d+/);
    const itemIndex = numMatch ? parseInt(numMatch[0], 10) : 999;

    if (!customLinkGroups[groupKey]) {
      customLinkGroups[groupKey] = { index: itemIndex };
    }

    if (fieldType === 'label') {
      customLinkGroups[groupKey].label = rawVal;
    } else if (fieldType === 'url') {
      customLinkGroups[groupKey].url = rawVal;
    }
  });

  const parsedCustomFooterLinks = Object.entries(customLinkGroups)
    .map(([id, item]) => {
      let label = item.label;
      const url = item.url || '';
      if (!label) {
        label = url.replace(/^\//, '').replace(/[-_]/g, ' ');
        label = label.charAt(0).toUpperCase() + label.slice(1);
      }
      return { id, label: label || 'Link', url, index: item.index };
    })
    .filter((item) => Boolean(item.url))
    .sort((a, b) => a.index - b.index);

  const hasCustomFooterLinks = parsedCustomFooterLinks.length > 0;

  const effectiveFooterClass = isSunrise && !footerClass.includes('#3A2A1E')
    ? 'bg-[#3A2A1E] text-[#D8C7B5] py-14'
    : footerClass;
  const mutedLinkClass = isSunrise
    ? 'text-[#D8C7B5] hover:text-white text-sm font-medium transition-colors'
    : 'text-slate-400 hover:text-white text-sm font-medium transition-colors';

  return (
    <footer className={`${effectiveFooterClass} pb-24`}>
      <div className={`${isSunrise ? 'max-w-[1200px] px-[18px] md:px-10' : 'max-w-7xl px-4 sm:px-6 lg:px-8'} mx-auto`}>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 items-center font-sans">
          <div>
            <div className="flex items-center gap-3 mb-4">
              {resolveImageUrl(logoUrl) ? (
                <div className={isSunrise ? 'bg-white p-1.5 rounded-xl shadow-xs shrink-0' : 'shrink-0'}>
                  <img src={resolveImageUrl(logoUrl)} alt="Logo" className="h-8 w-auto" referrerPolicy="no-referrer" />
                </div>
              ) : (
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold ${isSunrise ? 'bg-white text-[#3A2A1E] font-sunrise-serif' : 'bg-indigo-500 text-white'}`}>
                  {(siteName || "S")[0]}
                </div>
              )}
              <span className={`text-xl tracking-tight ${isSunrise ? 'font-semibold font-sunrise-serif text-white' : 'font-black uppercase'}`}>{siteName}</span>
            </div>
            {footerDesc && (
              <p className={`${isSunrise ? 'text-[#D8C7B5]' : 'text-slate-400'} text-sm leading-relaxed`}>
                {footerDesc}
              </p>
            )}
          </div>
          
          <div className="flex flex-col items-center gap-3">
            {/* Custom or Default Navigation Links */}
            {hasCustomFooterLinks ? (
              <div className="flex flex-wrap justify-center gap-8">
                {parsedCustomFooterLinks.map((link) => {
                  const isExternal = link.url.startsWith('http://') || link.url.startsWith('https://');
                  return isExternal ? (
                    <a
                      key={`footer-custom-link-${link.id}`}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={mutedLinkClass}
                      style={linkStyle}
                    >
                      {link.label}
                    </a>
                  ) : (
                    <button
                      key={`footer-custom-link-${link.id}`}
                      onClick={() => handleNavClick({ name: link.label, fullPath: link.url })}
                      className={mutedLinkClass}
                      style={linkStyle}
                    >
                      {link.label}
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="flex flex-wrap justify-center gap-8">
                {navTree.slice(0, 5).map((node, idx) => (
                  <button 
                    key={`footer-nav-${idx}-${node.name}-${node.fullPath || ''}`} 
                    onClick={() => handleNavClick(node)}
                    className={mutedLinkClass}
                    style={linkStyle}
                  >
                    {node.name}
                  </button>
                ))}
              </div>
            )}

            {/* Dynamic Legal / Footer Links Modal Triggers */}
            {hasLegalLinks && onOpenLegalModal && (
              <div className={`flex flex-wrap justify-center gap-4 text-xs pt-2 border-t ${isSunrise ? 'text-[#D8C7B5]/85 border-white/15' : 'text-slate-400/80 border-slate-800/50'}`}>
                {legalModalLinks.map((link) => (
                  <button
                    key={`footer-modal-link-${link.id}`}
                    onClick={() => onOpenLegalModal(link.title || 'Info', link.content, link.url)}
                    className="hover:text-white hover:underline transition-colors"
                    style={linkStyle}
                  >
                    {link.title}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="md:text-right">
            <p className={`${isSunrise ? 'text-[#D8C7B5]/80' : 'text-slate-500'} text-xs uppercase tracking-widest font-bold mb-2`}>
              © {new Date().getFullYear()} {siteName}
            </p>
            {footerText && (
              <p className={`${isSunrise ? 'text-[#D8C7B5]' : 'text-slate-400'} text-sm`}>
                {footerText}
              </p>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
};
