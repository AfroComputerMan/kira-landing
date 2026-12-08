import type { APIRoute } from 'astro';
import { sitemapPaths } from '../lib/sitemap';

const pages = import.meta.glob<string>('./**/*.astro', { query: '?raw', import: 'default', eager: true });

export const GET: APIRoute = ({ site }) => {
  const urls = sitemapPaths(pages).map((path) => `  <url><loc>${new URL(path, site)}</loc></url>`);
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`,
    { headers: { 'Content-Type': 'application/xml; charset=utf-8' } },
  );
};
