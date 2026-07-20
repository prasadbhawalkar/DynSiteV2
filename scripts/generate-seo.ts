import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';

dotenv.config();

function generateSEO() {
  const siteUrl = process.env.VITE_SITE_URL || 'https://yourdomain.com';
  const dataPath = path.resolve('public/site-data.json');
  
  if (!fs.existsSync(dataPath)) {
    console.warn('public/site-data.json does not exist yet. Please run fetch-data first.');
    return;
  }
  
  try {
    const rawData = fs.readFileSync(dataPath, 'utf-8');
    const siteData = JSON.parse(rawData);
    
    if (!siteData || !siteData.pages) {
      console.warn('Invalid site data structure inside site-data.json. Skipping SEO build.');
      return;
    }
    
    const pages = Object.keys(siteData.pages).filter(p => !p.startsWith('_'));
    
    // 1. Generate Sitemap XML
    let sitemap = '<?xml version="1.0" encoding="UTF-8"?>\n';
    sitemap += '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n';
    
    // Add default root page
    sitemap += '  <url>\n';
    sitemap += `    <loc>${siteUrl}/</loc>\n`;
    sitemap += '    <changefreq>daily</changefreq>\n';
    sitemap += '    <priority>1.0</priority>\n';
    sitemap += '  </url>\n';
    
    pages.forEach(p => {
      if (p.toLowerCase() !== 'home') {
        const pageUrl = `${siteUrl}/?page=${encodeURIComponent(p)}`;
        sitemap += '  <url>\n';
        sitemap += `    <loc>${pageUrl}</loc>\n`;
        sitemap += '    <changefreq>weekly</changefreq>\n';
        sitemap += '    <priority>0.8</priority>\n';
        sitemap += '  </url>\n';
      }
    });
    
    sitemap += '</urlset>\n';
    
    const publicDir = path.resolve('public');
    if (!fs.existsSync(publicDir)) {
      fs.mkdirSync(publicDir);
    }
    
    fs.writeFileSync(path.join(publicDir, 'sitemap.xml'), sitemap);
    console.log('Successfully generated public/sitemap.xml');
    
    // 2. Generate Robots.txt
    let robots = 'User-agent: *\n';
    robots += 'Allow: /\n';
    robots += `Sitemap: ${siteUrl}/sitemap.xml\n\n`;
    robots += '# Optimized for AI Agents and Search Crawlers\n';
    robots += 'User-agent: GPTBot\n';
    robots += 'Allow: /\n';
    robots += 'User-agent: ChatGPT-User\n';
    robots += 'Allow: /\n';
    robots += 'User-agent: PerplexityBot\n';
    robots += 'Allow: /\n';
    robots += 'User-agent: Google-Extended\n';
    robots += 'Allow: /\n';
    
    fs.writeFileSync(path.join(publicDir, 'robots.txt'), robots);
    console.log('Successfully generated public/robots.txt');
    
    // 3. Generate llms.txt (GEO LLM crawling optimization standard)
    let llms = `# ${siteData.settings?.site_name || 'Dynasite System'}\n`;
    llms += `> ${siteData.settings?.tagline || 'Optimized Dynamic Site'}\n\n`;
    llms += `## About\n`;
    llms += `This is an AI-friendly, dynamically structured website rendering components from Google Sheets. Below are the registered navigation paths, metadata, and core readable text summaries.\n\n`;
    
    llms += `## Directory of Pages\n`;
    pages.forEach(p => {
      const pageData = siteData.pages[p];
      llms += `### Page: ${p}\n`;
      llms += `- **Title**: ${pageData.header?.pageTitle || p}\n`;
      llms += `- **Description**: ${pageData.header?.description || 'N/A'}\n`;
      llms += `- **URL**: ${siteUrl}/?page=${encodeURIComponent(p)}\n\n`;
      
      // Extract structural text content
      const textContents = pageData.content
        ?.map((item: any) => {
          if (item.type === 'Text') {
            return `Content Block: ${item.content}`;
          }
          if (item.type === 'Collapsible') {
            return `FAQ Q: ${item.ctaLabel || ''} | A: ${item.content || ''}`;
          }
          if (item.type === 'Flashcards') {
            return `Flashcard Q: ${item.ctaLabel || ''} | A: ${item.content || ''}`;
          }
          return null;
        })
        .filter(Boolean);
        
      if (textContents && textContents.length > 0) {
        llms += `Primary Text Assets for ${p}:\n`;
        textContents.forEach((tc: string) => {
          llms += `  - ${tc}\n`;
        });
        llms += `\n`;
      }
    });
    
    llms += `## Dynamic Forms and Endpoints\n`;
    if (siteData.formFields && siteData.formFields.length > 0) {
      llms += `The site includes interactive custom forms for input ingestion. Here is the form structure:\n`;
      siteData.formFields.forEach((field: any) => {
        llms += `- Field: **${field.content}** (${field.ctaLabel || 'text'}) ${field.ctaUrl ? `options: ${field.ctaUrl}` : ''}\n`;
      });
      llms += `\n`;
    }
    
    llms += `## System Info\n`;
    llms += `- **Authoritative Schema**: Yes (JSON-LD integrated)\n`;
    if (siteData.settings?.email) llms += `- **Site Contact**: ${siteData.settings.email}\n`;
    if (siteData.settings?.phone) llms += `- **Site Phone**: ${siteData.settings.phone}\n`;
    llms += `- **Optimized with**: Generative Engine Optimization (GEO)\n`;
    
    fs.writeFileSync(path.join(publicDir, 'llms.txt'), llms);
    console.log('Successfully generated public/llms.txt for AI/GEO crawlers');
    
  } catch (error) {
    console.error('Error in SEO/GEO asset generation:', error);
  }
}

generateSEO();
