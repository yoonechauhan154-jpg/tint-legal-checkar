// Brand and URL consistency. PUBLIC_SITE_URL must be the single source for every absolute
// URL, and the value documented in .env.example must match what netlify.toml actually deploys
// — otherwise canonical tags, the sitemap and robots.txt disagree with the live domain.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import fs from 'node:fs';
import { join } from 'node:path';

const root = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const read = (p) => readFileSync(join(root, p), 'utf8');

const SITE_NAME = 'IsMyTintLegal';
const SITE_URL = 'https://ismytintlegal.netlify.app';

const envExample = read('.env.example');
const netlify = read('netlify.toml');
const astroConfig = read('astro.config.mjs');
const site = read('src/lib/site.ts');
const seo = read('src/components/SEO.astro');
const states = JSON.parse(read('src/data/states.json'));
const published = states.filter((s) => s.published);
const pending = states.filter((s) => !s.published);

const tomlValue = (key) => (netlify.match(new RegExp(`${key}\\s*=\\s*"([^"]+)"`)) || [, ''])[1];
const envValue = (key) => (envExample.match(new RegExp(`^${key}=(\\S+)`, 'm')) || [, ''])[1];

test('.env.example and netlify.toml agree on the site URL and name', () => {
  assert.equal(envValue('PUBLIC_SITE_URL'), SITE_URL, '.env.example PUBLIC_SITE_URL');
  assert.equal(tomlValue('PUBLIC_SITE_URL'), SITE_URL, 'netlify.toml PUBLIC_SITE_URL');
  assert.equal(envValue('PUBLIC_SITE_NAME'), SITE_NAME);
  assert.equal(tomlValue('PUBLIC_SITE_NAME'), SITE_NAME);
  assert.equal(envValue('PUBLIC_CONTACT_EMAIL'), tomlValue('PUBLIC_CONTACT_EMAIL'),
    'the contact email must match between .env.example and netlify.toml');
  assert.ok(envValue('PUBLIC_CONTACT_EMAIL').includes('@'), 'a contact email placeholder is required');
});

test('the site URL is lowercase with no trailing path', () => {
  assert.equal(SITE_URL, SITE_URL.toLowerCase(), 'URL must be lowercase');
  assert.doesNotMatch(SITE_URL, /\/$/, 'URL must not end with a slash');
  assert.equal(new URL(SITE_URL).pathname, '/', 'URL must be origin-only, no path');
  assert.match(SITE_URL, /^https:\/\//, 'URL must be https');
});

test('the Search Console token is set consistently and rendered in <head>', () => {
  const TOKEN = 'M1YjQAW4yUcGdfV3wzRKm0Jg1PF62shxCUXvw33pRqE';
  assert.equal(envValue('PUBLIC_GSC_VERIFICATION'), TOKEN, '.env.example');
  assert.equal(tomlValue('PUBLIC_GSC_VERIFICATION'), TOKEN, 'netlify.toml');
  // SEO.astro must emit it as a meta tag, and must still omit it cleanly when empty.
  assert.match(seo, /<meta name="google-site-verification" content=\{SEARCH_CONSOLE_VERIFICATION\}/);
  assert.match(seo, /SEARCH_CONSOLE_VERIFICATION &&/, 'the tag must be conditional on the value');

  if (!existsSync(join(root, 'dist'))) return;
  const tag = `<meta name="google-site-verification" content="${TOKEN}"`;
  const offenders = [];
  const walkHtml = (d) => {
    for (const e of readdirSync(d, { withFileTypes: true })) {
      const p = join(d, e.name);
      if (e.isDirectory()) { walkHtml(p); continue; }
      if (!e.name.endsWith('.html')) continue;
      const html = readFileSync(p, 'utf8');
      const headEnd = html.indexOf('</head>');
      const rel = p.slice(join(root, 'dist').length + 1);
      if (headEnd === -1) { offenders.push(`${rel}: no <head>`); continue; }
      // Must be in <head>, before <body>, and appear exactly once per page.
      if (!html.slice(0, headEnd).includes(tag)) offenders.push(`${rel}: token not in <head>`);
      const n = (html.match(/google-site-verification/g) || []).length;
      if (n !== 1) offenders.push(`${rel}: ${n} occurrences, expected 1`);
    }
  };
  walkHtml(join(root, 'dist'));
  assert.deepEqual(offenders, [], `Search Console tag problems:\n  ${offenders.join('\n  ')}`);
});

test('noindex is only ever set where it is intentional', () => {
  // 404 is legitimately noindex. The state page must derive it from `published`. Every other
  // page must omit the prop entirely, so the template's default (index,follow) applies —
  // otherwise a stray noindex could quietly deindex a real page. The word "noindex" also
  // appears in page copy on purpose, so only the prop is checked.
  const intentional = {
    'src/pages/404.astro': 'true',
    'src/pages/window-tint-laws/[slug].astro': '!s.published',
  };
  const files = [
    'src/pages/404.astro', 'src/pages/about/index.astro', 'src/pages/contact/index.astro',
    'src/pages/disclaimer/index.astro', 'src/pages/index.astro', 'src/pages/privacy/index.astro',
    'src/pages/terms/index.astro', 'src/pages/compare/index.astro',
    'src/pages/medical-exemption-window-tint/index.astro',
    'src/pages/tint-percentage/[pct].astro', 'src/pages/window-tint-laws/index.astro',
    'src/pages/window-tint-ticket-fine/index.astro', 'src/pages/windshield-tint-strip-laws/index.astro',
    'src/pages/window-tint-laws/[slug].astro',
  ];
  const offenders = [];
  for (const file of files) {
    const prop = (read(file).match(/noindex=\{([^}]*)\}/) || [, null])[1];
    const want = intentional[file] ?? null;
    if (prop !== want) offenders.push(`${file}: noindex={${prop ?? 'absent'}}, expected {${want ?? 'absent'}}`);
  }
  assert.deepEqual(offenders, [], `unexpected noindex usage:\n  ${offenders.join('\n  ')}`);
});

test('every built page carries the robots meta its data requires', () => {
  // Guards the whole site: a stray noindex on a real page costs traffic silently, and a
  // published page that is accidentally noindex is just as bad.
  if (!existsSync(join(root, 'dist'))) return;
  const publishedSlugs = new Set(published.map((s) => s.slug));
  const offenders = [];
  const walkHtml = (d) => {
    for (const e of readdirSync(d, { withFileTypes: true })) {
      const p = join(d, e.name);
      if (e.isDirectory()) { walkHtml(p); continue; }
      if (!e.name.endsWith('.html')) continue;
      const html = readFileSync(p, 'utf8');
      const robots = (html.match(/name="robots" content="([^"]*)"/) || [, 'MISSING'])[1];
      const rel = p.slice(join(root, 'dist').length + 1).replace(/\\/g, '/');
      // 404 is the only deindexed non-state page; state pages follow `published`.
      const stateMatch = rel.match(/^window-tint-laws\/([a-z-]+)\/index\.html$/);
      const expected = stateMatch
        ? (publishedSlugs.has(stateMatch[1]) ? 'index,follow' : 'noindex,follow')
        : (rel === '404.html' ? 'noindex,follow' : 'index,follow');
      if (robots !== expected) offenders.push(`${rel}: robots=${robots}, expected ${expected}`);
    }
  };
  walkHtml(join(root, 'dist'));
  assert.deepEqual(offenders, [], `robots meta problems:\n  ${offenders.join('\n  ')}`);
});

test('every page title carries the site name or is a page type that should', () => {
  // Titles without the brand are fine for utility pages; the legal/trust pages must have it.
  const mustHaveBrand = {
    'src/pages/about/index.astro': 'About',
    'src/pages/privacy/index.astro': 'Privacy',
    'src/pages/terms/index.astro': 'Terms',
    'src/pages/disclaimer/index.astro': 'Disclaimer',
    'src/pages/contact/index.astro': 'Contact',
  };
  for (const [file, label] of Object.entries(mustHaveBrand)) {
    assert.match(read(file), new RegExp(`${label}[^\\n]*\\$\\{SITE_NAME\\}`),
      `${file} title must include SITE_NAME`);
  }
});

test('the contact email is the real inbox everywhere, with no stale placeholder', () => {
  // The old netlify.app placeholder would otherwise survive in the site.ts fallback and
  // keep shipping on every page.
  const CONTACT = 'yoonechauahan154@gmail.com';
  assert.equal(envValue('PUBLIC_CONTACT_EMAIL'), CONTACT, '.env.example');
  assert.equal(tomlValue('PUBLIC_CONTACT_EMAIL'), CONTACT, 'netlify.toml');
  assert.ok(site.includes(`'${CONTACT}'`), 'site.ts fallback must be the real address');

  for (const file of [
    '.env.example', 'netlify.toml', 'src/lib/site.ts', 'src/layouts/Base.astro',
    'src/pages/contact/index.astro', 'src/pages/privacy/index.astro',
    'src/pages/terms/index.astro', 'src/pages/disclaimer/index.astro',
    'src/pages/about/index.astro',
  ]) {
    assert.doesNotMatch(read(file), /hello@ismytintlegal/,
      `${file} still contains the old placeholder address`);
  }
});

test('built pages show the contact address and no stale one', () => {
  if (!existsSync(join(root, 'dist'))) return;
  const offenders = [];
  for (const file of [
    'index.html', 'about/index.html', 'contact/index.html', 'privacy/index.html',
    'terms/index.html', 'disclaimer/index.html', 'window-tint-laws/texas/index.html',
  ]) {
    const p = join(root, 'dist', file);
    if (!existsSync(p)) continue;
    const html = readFileSync(p, 'utf8');
    if (!html.includes('yoonechauahan154@gmail.com')) offenders.push(`${file}: no contact address`);
    if (html.includes('hello@ismytintlegal')) offenders.push(`${file}: stale placeholder`);
    if (!html.includes('mailto:yoonechauahan154@gmail.com')) offenders.push(`${file}: no mailto link`);
  }
  assert.deepEqual(offenders, [], `contact email problems:\n  ${offenders.join('\n  ')}`);
});

test('netlify.toml keeps the required build settings', () => {
  assert.match(netlify, /command\s*=\s*"npm run build"/);
  assert.match(netlify, /publish\s*=\s*"dist"/);
  assert.match(netlify, /NODE_VERSION\s*=\s*"\d+"/);
  assert.match(netlify, /NODE_VERSION\s*=\s*"2\d"/, 'pin a current Node LTS');
});

test('site.ts exposes SITE_NAME, SITE_URL and a contact email', () => {
  assert.match(site, /SITE_NAME\s*=\s*import\.meta\.env\.PUBLIC_SITE_NAME \|\| 'IsMyTintLegal'/);
  assert.match(site, /SITE_URL\s*=\s*normaliseUrl\(import\.meta\.env\.PUBLIC_SITE_URL/);
  assert.match(site, /CONTACT_EMAIL\s*=\s*import\.meta\.env\.PUBLIC_CONTACT_EMAIL/);
  // The URL must be normalised so `${SITE_URL}/path/` never doubles up its slash.
  assert.match(site, /function normaliseUrl/, 'normaliseUrl helper must exist');
  assert.ok(site.includes('.trim()'), 'normaliseUrl must trim the env value');
  assert.ok(site.includes('+$/, \'\')'), 'normaliseUrl must strip trailing slashes');
  assert.match(site, /export function absoluteUrl/);
});

test('astro.config.mjs site matches the documented URL', () => {
  assert.ok(astroConfig.includes(SITE_URL), 'astro.config.mjs must default to the same domain');
});

test('canonical, OG and JSON-LD all build URLs from SITE_URL', () => {
  // SEO.astro must not construct URLs from a hardcoded origin.
  assert.doesNotMatch(seo, /example-tint-checker/);
  assert.match(seo, /const canonical = absoluteUrl\(canonicalPath\)/);
  assert.match(seo, /const og = absoluteUrl\(/);
  assert.match(seo, /og:url" content=\{canonical\}/);
  assert.match(seo, /twitter:image" content=\{og\}/);
});

test('robots.txt is generated from SITE_URL, not a static file with a hardcoded domain', () => {
  assert.ok(!existsSync(join(root, 'public', 'robots.txt')),
    'a static public/robots.txt would drift from PUBLIC_SITE_URL — use the endpoint instead');
  const endpoint = read('src/pages/robots.txt.ts');
  assert.match(endpoint, /Sitemap: \$\{SITE_URL\}\/sitemap\.xml/);
  assert.match(endpoint, /export const GET/);
});

test('sitemap.xml is generated from SITE_URL and published states only', () => {
  const sitemap = read('src/pages/sitemap.xml.ts');
  assert.match(sitemap, /import \{ SITE_URL \}/);
  assert.match(sitemap, /STATES\.filter\(\(s\) => s\.published\)/);
  assert.doesNotMatch(sitemap, /STATES\.map\(\(s\) => \(\{ loc: `\/window-tint-laws/);
});

test('legal pages name the site and expose the contact email', () => {
  const pages = {
    about: 'src/pages/about/index.astro',
    privacy: 'src/pages/privacy/index.astro',
    terms: 'src/pages/terms/index.astro',
    disclaimer: 'src/pages/disclaimer/index.astro',
    contact: 'src/pages/contact/index.astro',
  };
  for (const [name, file] of Object.entries(pages)) {
    const src = read(file);
    assert.match(src, /SITE_NAME/, `${name} must use SITE_NAME, not a literal`);
    assert.match(src, /CONTACT_EMAIL/, `${name} must expose the contact email`);
    assert.match(src, /mailto:/, `${name} must link the contact address`);
    assert.doesNotMatch(src, /corrections@example\.com/, `${name} still has the old placeholder email`);
    assert.doesNotMatch(src, /replace before launch/, `${name} still has a launch reminder`);
  }
});

test('generated OG images carry the current brand, not the old one', () => {
  const dir = join(root, 'public', 'og');
  if (!existsSync(dir)) return;
  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.svg'));
  assert.ok(files.length > 0, 'expected generated OG images');
  const stale = files.filter((f) => {
    const svg = readFileSync(join(dir, f), 'utf8');
    return /TintLegal Checker|Is My Window Tint Legal|example-tint/.test(svg);
  });
  assert.deepEqual(stale, [], `run "npm run generate:og" — ${stale.length} OG image(s) still show the old brand`);
  const def = readFileSync(join(dir, 'default.svg'), 'utf8');
  assert.ok(def.includes(SITE_NAME), 'default OG image must show the site name');
});

test('no legacy brand or domain placeholders survive in shipped content', () => {
  const shipped = [
    'src/lib/site.ts', 'src/components/SEO.astro', 'src/layouts/Base.astro',
    'src/pages/index.astro', 'src/pages/404.astro', 'src/pages/compare/index.astro',
    'src/pages/sitemap.xml.ts', 'src/pages/robots.txt.ts',
    'src/pages/about/index.astro', 'src/pages/privacy/index.astro',
    'src/pages/terms/index.astro', 'src/pages/disclaimer/index.astro',
    'src/pages/contact/index.astro', 'src/pages/window-tint-laws/index.astro',
    'src/pages/window-tint-laws/[slug].astro', 'src/components/Checker.astro',
    'src/components/LimitsTable.astro', 'astro.config.mjs', 'netlify.toml',
    'vercel.json', 'README.md', '.env.example',
  ];
  for (const file of shipped) {
    const src = read(file);
    // "IsMyTintLegal" legitimately contains "TintLegal", so match the old brand as a word.
    assert.doesNotMatch(src, /(?<!Is)MyTintLegal(?!\s*—)|TintLegal Checker|example-tint-checker/,
      `${file} still contains a legacy brand or domain placeholder`);
  }
});

test('every shipped page carries the site name in title and og:site_name', () => {
  if (!existsSync(join(root, 'dist'))) return;
  const offenders = [];
  for (const file of [
    'index.html', 'about/index.html', 'privacy/index.html', 'terms/index.html',
    'disclaimer/index.html', 'contact/index.html', 'window-tint-laws/index.html',
    'window-tint-laws/texas/index.html', 'window-tint-laws/illinois/index.html',
  ]) {
    const p = join(root, 'dist', file);
    if (!existsSync(p)) continue;
    const html = readFileSync(p, 'utf8');
    if (!html.includes(`og:site_name" content="${SITE_NAME}`)) offenders.push(`${file}: og:site_name`);
    if (!html.includes(SITE_URL)) offenders.push(`${file}: no absolute ${SITE_URL} URL`);
    if (html.includes('example-tint-checker')) offenders.push(`${file}: old domain`);
  }
  assert.deepEqual(offenders, [], `brand problems:\n  ${offenders.join('\n  ')}`);
});

test('unpublished states stay out of the sitemap and stay noindex in the build', () => {
  if (!existsSync(join(root, 'dist', 'sitemap.xml'))) return;
  const xml = readFileSync(join(root, 'dist', 'sitemap.xml'), 'utf8');
  const robots = readFileSync(join(root, 'dist', 'robots.txt'), 'utf8');
  assert.match(robots, new RegExp(`Sitemap: ${SITE_URL.replace(/[.]/g, '\\.')}/sitemap\\.xml`));
  for (const s of pending) {
    assert.ok(!xml.includes(`/window-tint-laws/${s.slug}/`), `${s.slug} must not be in the sitemap`);
  }
  for (const s of published) {
    assert.ok(xml.includes(`/window-tint-laws/${s.slug}/`), `${s.slug} must be in the sitemap`);
    const html = readFileSync(join(root, 'dist', 'window-tint-laws', s.slug, 'index.html'), 'utf8');
    assert.match(html, /<meta name="robots" content="index,follow"/, `${s.slug} must be indexable`);
  }
  for (const s of pending) {
    const html = readFileSync(join(root, 'dist', 'window-tint-laws', s.slug, 'index.html'), 'utf8');
    assert.match(html, /<meta name="robots" content="noindex,follow"/, `${s.slug} must be noindex,follow`);
  }
});
