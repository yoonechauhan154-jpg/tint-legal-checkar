import { defineConfig } from 'astro/config';

// Static output for Netlify / Vercel / Cloudflare Pages free tier.
// https://docs.astro.build/en/guides/deploy/
export default defineConfig({
  output: 'static',
  // Same value as src/lib/site.ts and netlify.toml — PUBLIC_SITE_URL is the single source
  // for every absolute URL. Astro uses it for sitemap/asset resolution; the canonical tags
  // themselves are emitted by src/components/SEO.astro from SITE_URL.
  site: process.env.PUBLIC_SITE_URL || 'https://ismytintlegal.netlify.app',
  trailingSlash: 'always',
  build: {
    inlineStylesheets: 'auto'
  }
});
