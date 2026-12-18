import type { APIRoute } from 'astro';
import { LANGS, PAGE_SLUGS, type PageKey, pagePath, BUILD_DATE } from '../lib/i18n';

export const GET: APIRoute = ({ site }) => {
  const base = site ?? new URL('https://example.github.io');
  const keys = Object.keys(PAGE_SLUGS) as PageKey[];
  const urls = keys.flatMap((key) =>
    LANGS.map((lang) => {
      const loc = new URL(pagePath(key, lang), base).href;
      const alternates = LANGS.map(
        (l) => `    <xhtml:link rel="alternate" hreflang="${l}" href="${new URL(pagePath(key, l), base).href}"/>`,
      ).join('\n');
      return `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${BUILD_DATE}</lastmod>\n${alternates}\n  </url>`;
    }),
  );
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>\n`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
