// Central site config — the single place to change brand, URL and contact details.
//
// PUBLIC_SITE_URL is the one env var that drives every absolute URL on the site:
// canonical tags, hreflang, Open Graph, Twitter cards, JSON-LD, sitemap.xml and the
// Sitemap line in robots.txt. Change it in .env / netlify.toml and rebuild; nothing
// else needs editing. Keep it lowercase and without a trailing path.

/** Trailing slashes are stripped so `${SITE_URL}/path/` never doubles up. */
function normaliseUrl(raw: string): string {
  return String(raw || '').trim().replace(/\/+$/, '');
}

const DEFAULT_SITE_URL = 'https://ismytintlegal.netlify.app';

export const SITE_NAME = import.meta.env.PUBLIC_SITE_NAME || 'IsMyTintLegal';

/** Public contact address. Set PUBLIC_CONTACT_EMAIL in .env / netlify.toml to override. */
export const CONTACT_EMAIL = import.meta.env.PUBLIC_CONTACT_EMAIL || 'yoonechauahan154@gmail.com';

export const SITE_URL = normaliseUrl(import.meta.env.PUBLIC_SITE_URL || DEFAULT_SITE_URL);

/** Convenience for building absolute URLs in one call. */
export function absoluteUrl(path: string): string {
  return `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`;
}

export const CURRENT_YEAR = new Date().getFullYear().toString();

export const ANALYTICS = {
  // Set PUBLIC_CF_BEACON_TOKEN to enable Cloudflare Web Analytics, or PUBLIC_GA4_ID for GA4.
  cfBeaconToken: import.meta.env.PUBLIC_CF_BEACON_TOKEN || '',
  ga4Id: import.meta.env.PUBLIC_GA4_ID || '',
};

export const ADS_ENABLED = (import.meta.env.PUBLIC_ADS_ENABLED || 'false') === 'true';
export const SEARCH_CONSOLE_VERIFICATION = import.meta.env.PUBLIC_GSC_VERIFICATION || '';

// High-volume states to polish first (monthly searches for main query).
export const PRIORITY_STATES = [
  'texas', 'california', 'florida', 'north-carolina', 'pennsylvania', 'ohio',
  'illinois', 'michigan', 'maryland', 'virginia', 'new-jersey', 'georgia',
  'louisiana', 'arizona', 'massachusetts', 'colorado', 'minnesota', 'indiana',
  'washington', 'south-carolina'
];

export const PERCENT_PAGES = [5, 20, 35, 50, 70];

// Interpolated from SITE_NAME so a rename does not leave a stale brand string in the
// disclaimer that appears on every page.
export const DISCLAIMER_TEXT =
  `${SITE_NAME} is an independent informational site, not affiliated with any government agency. Not legal advice. Verify with your state’s DMV or statute.`;

export const DISCLAIMER_DETAIL =
  'Tint laws change and enforcement varies, and officers use calibrated meters that differ between models and states, many with a tolerance allowance. A reading near the limit can go either way, and a window that meets the stated limit on paper can still be unlawful on other grounds such as film colour, reflectivity, position, a required sticker or a medical certificate. Nothing here is guaranteed. Confirm with your state DMV or the current statute before buying film or driving.';
