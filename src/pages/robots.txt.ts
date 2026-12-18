import type { APIRoute } from 'astro';
import { u } from '../lib/i18n';

export const GET: APIRoute = ({ site }) => {
  const base = site ?? new URL('https://example.github.io');
  const sitemap = new URL(u('sitemap.xml'), base).href;
  return new Response(`User-agent: *\nAllow: /\n\nSitemap: ${sitemap}\n`, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
