// src/pages/robots.txt.ts — generated at build time so the Sitemap line always matches
// SITE_URL. A static public/robots.txt would drift the moment the domain changes.
// Endpoints must export an uppercase HTTP-method handler (a lowercase `get` is ignored).
import type { APIRoute } from 'astro';
import { SITE_URL } from '../lib/site';

export const GET: APIRoute = () => {
  const body = [
    'User-agent: *',
    'Allow: /',
    // Unverified state pages carry <meta name="robots" content="noindex,follow">, which this
    // Allow rule does not override, and they are absent from the sitemap.
    `Sitemap: ${SITE_URL}/sitemap.xml`,
    '',
  ].join('\n');
  return new Response(body, { headers: { 'content-type': 'text/plain; charset=utf-8' } });
};
