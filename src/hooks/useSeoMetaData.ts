import { useEffect } from 'react';
import { DynsiteData } from '../types';
import { resolveConfigValue } from '../utils/configResolver';
import { isValidDate } from '../utils/themeUtils';

export function useSeoMetaData(siteData: DynsiteData | null, currentPage: string) {
  useEffect(() => {
    if (!siteData) return;

    const pageData = siteData.pages[currentPage];
    if (!pageData) return;

    // Dynamically update document & browser tab title
    const siteName = pageData.header.siteName ? pageData.header.siteName.trim() : "";
    const pageTitle = pageData.header.pageTitle ? pageData.header.pageTitle.trim() : "";
    if (siteName && pageTitle && siteName !== pageTitle) {
      document.title = `${siteName} | ${pageTitle}`;
    } else if (siteName) {
      document.title = siteName;
    } else if (pageTitle) {
      document.title = pageTitle;
    }

    // Google Site Verification Dynamic Insertion
    const verificationId = resolveConfigValue('VITE_GOOGLE_SITE_VERIFICATION');
    let verificationMeta: HTMLMetaElement | null = null;
    if (verificationId) {
      verificationMeta = document.createElement('meta');
      verificationMeta.name = 'google-site-verification';
      verificationMeta.content = verificationId;
      document.head.appendChild(verificationMeta);
    }

    // Dynamic Meta Description Action
    let metaDesc: HTMLMetaElement | null = null;
    if (pageData.header.description) {
      metaDesc = document.createElement('meta');
      metaDesc.name = 'description';
      metaDesc.content = pageData.header.description;
      document.head.appendChild(metaDesc);
    }

    // Dynamic Open Graph Optimization
    let ogTitle: HTMLMetaElement | null = null;
    let ogDesc: HTMLMetaElement | null = null;

    ogTitle = document.createElement('meta');
    ogTitle.setAttribute('property', 'og:title');
    ogTitle.content = pageTitle || siteName;
    document.head.appendChild(ogTitle);

    if (pageData.header.description) {
      ogDesc = document.createElement('meta');
      ogDesc.setAttribute('property', 'og:description');
      ogDesc.content = pageData.header.description;
      document.head.appendChild(ogDesc);
    }

    const schemas: any[] = [
      {
        "@context": "https://schema.org",
        "@type": "WebPage",
        "name": pageData.header.pageTitle,
        "description": pageData.header.description,
        "publisher": {
          "@type": "Organization",
          "name": pageData.header.siteName,
          "logo": pageData.header.logoUrl
        }
      }
    ];

    // Add FAQPage schema if there are collapsible items
    const collapsibles = pageData.content.filter(item => item.type === 'Collapsible');
    if (collapsibles.length > 0) {
      schemas.push({
        "@context": "https://schema.org",
        "@type": "FAQPage",
        "mainEntity": collapsibles.map(item => ({
          "@type": "Question",
          "name": item.ctaLabel || "Question",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": item.content
          }
        }))
      });
    }

    const scripts: HTMLScriptElement[] = [];
    schemas.forEach(schema => {
      const script = document.createElement('script');
      script.type = 'application/ld+json';
      script.text = JSON.stringify(schema);
      document.head.appendChild(script);
      scripts.push(script);
    });

    return () => {
      scripts.forEach(script => {
        if (document.head.contains(script)) {
          document.head.removeChild(script);
        }
      });
      if (verificationMeta && document.head.contains(verificationMeta)) {
        document.head.removeChild(verificationMeta);
      }
      if (metaDesc && document.head.contains(metaDesc)) {
        document.head.removeChild(metaDesc);
      }
      if (ogTitle && document.head.contains(ogTitle)) {
        document.head.removeChild(ogTitle);
      }
      if (ogDesc && document.head.contains(ogDesc)) {
        document.head.removeChild(ogDesc);
      }
    };
  }, [siteData, currentPage]);
}
