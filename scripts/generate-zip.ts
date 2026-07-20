import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import AdmZip from 'adm-zip';

dotenv.config();

function generateExportZip() {
  const siteUrl = process.env.VITE_SITE_URL || 'https://yourdomain.com';
  const dataPath = path.resolve('public/site-data.json');
  const publicDir = path.resolve('public');

  if (!fs.existsSync(dataPath)) {
    console.warn('public/site-data.json does not exist yet. Running data fetch is required before running this script.');
    return;
  }

  try {
    const rawData = fs.readFileSync(dataPath, 'utf-8');
    const siteData = JSON.parse(rawData);

    if (!siteData) {
      console.warn('Invalid site data structure inside site-data.json. Skipping Export ZIP build.');
      return;
    }

    const settings = siteData.settings || {};
    const siteName = settings.site_name || settings.siteName || 'Dynasite System';
    const tagline = settings.tagline || 'Optimized Dynamic Site';
    const siteDesc = settings.description || settings.footer_description || 'A dynamic spreadsheet-powered website.';
    const logoUrl = settings.logo_url || settings.logoUrl || '';
    const email = settings.email || '';
    const phone = settings.phone || '';

    const pages = Object.keys(siteData.pages || {}).filter(p => !p.startsWith('_'));

    console.log('Generating AI Export assets in-memory...');

    // 1. Generate site.md (A beautiful Markdown documentation summary)
    let siteMd = `# AI Export - Site Summary: ${siteName}\n`;
    siteMd += `> ${tagline}\n\n`;
    siteMd += `## General Information\n`;
    siteMd += `- **Site Title**: ${siteName}\n`;
    siteMd += `- **Tagline**: ${tagline}\n`;
    siteMd += `- **Description**: ${siteDesc}\n`;
    siteMd += `- **Export Date**: ${new Date().toISOString()}\n`;
    if (email) siteMd += `- **Contact Email**: ${email}\n`;
    if (phone) siteMd += `- **Contact Phone**: ${phone}\n`;
    siteMd += `- **Live Site URL**: [${siteUrl}](${siteUrl})\n\n`;

    siteMd += `## Site Pages & Structured Architecture\n\n`;

    pages.forEach(p => {
      const pageData = siteData.pages[p];
      const pageHeader = pageData.header || {};
      siteMd += `### 📄 Page: ${p}\n`;
      siteMd += `- **Navigation Label**: ${p}\n`;
      siteMd += `- **Page Heading**: ${pageHeader.pageTitle || p}\n`;
      siteMd += `- **Meta Description**: ${pageHeader.description || 'N/A'}\n`;
      siteMd += `- **URL**: [${siteUrl}/?page=${encodeURIComponent(p)}](${siteUrl}/?page=${encodeURIComponent(p)})\n\n`;

      if (pageData.content && pageData.content.length > 0) {
        siteMd += `#### Content Sections:\n`;
        pageData.content.forEach((item: any, idx: number) => {
          siteMd += `##### Section ${idx + 1}: [Type: ${item.type}]\n`;
          if (item.content) {
            siteMd += `${item.content.trim()}\n\n`;
          }
          if (item.ctaLabel || item.ctaUrl) {
            siteMd += `- **Call to Action**: [${item.ctaLabel || 'Action'}](${item.ctaUrl || '#'})\n`;
          }
          if (item.imageUrl) {
            siteMd += `- **Attached Image**: ![Section Image](${item.imageUrl})\n`;
          }
          siteMd += `\n---\n\n`;
        });
      } else {
        siteMd += `*This page has no additional text components.*\n\n---\n\n`;
      }
    });

    if (siteData.formFields && siteData.formFields.length > 0) {
      siteMd += `## Interactive Ingestion Forms\n`;
      siteMd += `The site is equipped with secure dynamic lead/feedback ingestion forms mapped to the Google Sheets backend.\n\n`;
      siteMd += `### Configured Form Fields\n`;
      siteData.formFields.forEach((field: any) => {
        siteMd += `- **Field Name**: \`${field.content}\` | **Input Type**: \`${field.ctaLabel || 'text'}\`${field.ctaUrl ? ` | **Predefined Options**: \`${field.ctaUrl}\`` : ''}\n`;
      });
      siteMd += `\n`;
    }

    // 2. Generate pages.json
    const pagesJson = siteData.pages || {};

    // 3. Generate schema.json (Search-engine ready structured JSON-LD schemas)
    const schemaGraph = [
      {
        "@context": "https://schema.org",
        "@type": "WebSite",
        "name": siteName,
        "url": siteUrl,
        "description": siteDesc,
        "publisher": {
          "@type": "Organization",
          "name": siteName,
          ...(logoUrl ? { "logo": { "@type": "ImageObject", "url": logoUrl } } : {})
        }
      }
    ];

    if (email || phone) {
      schemaGraph.push({
        "@context": "https://schema.org",
        "@type": "LocalBusiness",
        "name": siteName,
        "url": siteUrl,
        "description": siteDesc,
        ...(email ? { "email": email } : {}),
        ...(phone ? { "telephone": phone } : {}),
        ...(logoUrl ? { "logo": logoUrl } : {})
      } as any);
    }

    const schemaJson = {
      "@context": "https://schema.org",
      "@graph": schemaGraph
    };

    // 4. Generate metadata.json
    const metadataJson = {
      siteName,
      tagline,
      description: siteDesc,
      contact: {
        email,
        phone
      },
      exportTimestamp: new Date().toISOString(),
      siteUrl,
      social: {
        facebook: settings.facebook || '',
        twitter: settings.twitter || '',
        instagram: settings.instagram || '',
        linkedin: settings.linkedin || ''
      },
      styles: {
        themeColor: settings.theme_color || '#4f46e5',
        buttonStyle: settings.button_style || 'rounded-full'
      }
    };

    // 5. Generate faqs.json
    const faqs: Array<{ page: string; question: string; answer: string }> = [];
    pages.forEach(p => {
      const pageData = siteData.pages[p];
      if (pageData && pageData.content) {
        pageData.content.forEach((item: any) => {
          if (item.type === 'Collapsible') {
            faqs.push({
              page: p,
              question: item.ctaLabel || '',
              answer: item.content || ''
            });
          }
        });
      }
    });

    // 6. Fetch / Generate Sitemap XML & Robots.txt
    const sitemapPath = path.join(publicDir, 'sitemap.xml');
    const robotsPath = path.join(publicDir, 'robots.txt');

    const sitemapXml = fs.existsSync(sitemapPath) 
      ? fs.readFileSync(sitemapPath, 'utf-8') 
      : '<!-- Sitemap not compiled yet -->';

    const robotsTxt = fs.existsSync(robotsPath)
      ? fs.readFileSync(robotsPath, 'utf-8')
      : 'User-agent: *\nAllow: /';

    // 7. Assemble ZIP in-memory
    console.log('Writing assets to ZIP container under "site_export/" folder...');
    const zip = new AdmZip();

    zip.addFile('site_export/site.md', Buffer.from(siteMd, 'utf-8'));
    zip.addFile('site_export/pages.json', Buffer.from(JSON.stringify(pagesJson, null, 2), 'utf-8'));
    zip.addFile('site_export/sitemap.xml', Buffer.from(sitemapXml, 'utf-8'));
    zip.addFile('site_export/robots.txt', Buffer.from(robotsTxt, 'utf-8'));
    zip.addFile('site_export/schema.json', Buffer.from(JSON.stringify(schemaJson, null, 2), 'utf-8'));
    zip.addFile('site_export/metadata.json', Buffer.from(JSON.stringify(metadataJson, null, 2), 'utf-8'));
    zip.addFile('site_export/faqs.json', Buffer.from(JSON.stringify(faqs, null, 2), 'utf-8'));

    // Write the output ZIP
    const outputPath = path.join(publicDir, 'site-export.zip');
    zip.writeZip(outputPath);
    console.log(`Successfully generated dynamic AI ZIP package at: ${outputPath}`);

  } catch (error) {
    console.error('Error in build-time Export ZIP generation:', error);
  }
}

generateExportZip();
