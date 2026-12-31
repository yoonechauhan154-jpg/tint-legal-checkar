// src/pages/sitemap.xml.ts — Astro static endpoint.
// NOTE: no `---` frontmatter fence and no top-level `return`; an endpoint module must
// export a handler (GET). The fence form is only valid inside .astro files, where Astro
// strips it, and a bare `return` is illegal in an ES module — both failed the esbuild step.
import type { APIRoute } from 'astro';
import { STATES } from '../lib/states';
import { SITE_URL } from '../lib/site';

// Unverified states are noindex,follow, so they are kept out of the sitemap to point the
// crawl budget at verified pages. Inclusion is derived from the same `published` flag the
// robots meta uses — see tests/seo.test.mjs.
const published = STATES.filter((s) => s.published);

// Auto sitemap with lastmod from lastVerified (fallback: today)
const today = new Date().toISOString().slice(0, 10);
const lm = (s) => (/^\d{4}-\d{2}-\d{2}$/.test(s.lastVerified || '') ? s.lastVerified : today);
const urls = [
  { loc: '/', lastmod: today },
  { loc: '/window-tint-laws/', lastmod: today },
  ...published.map((s) => ({ loc: `/window-tint-laws/${s.slug}/`, lastmod: lm(s) })),
  ...[5, 20, 35, 50, 70].map((p) => ({ loc: `/tint-percentage/${p}-percent/`, lastmod: today })),
  { loc: '/medical-exemption-window-tint/', lastmod: today },
  { loc: '/window-tint-ticket-fine/', lastmod: today },
  { loc: '/windshield-tint-strip-laws/', lastmod: today },
  { loc: '/compare/', lastmod: today },
  { loc: '/about/', lastmod: today },
];

export const GET: APIRoute = () => {
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${SITE_URL}${u.loc}</loc><lastmod>${u.lastmod}</lastmod></url>`).join('\n')}\n</urlset>`;
  return new Response(xml, { headers: { 'content-type': 'application/xml; charset=utf-8' } });
};
