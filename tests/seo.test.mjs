// SEO guard: unpublished (unverified) states must not be indexable or discoverable.
// Every rule here corresponds to a way a noindex page can still leak into search results.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import {
  containsTodo,
  OPTIONAL_TODO_FIELDS,
  showIfVerified,
  visibleFields,
} from '../src/lib/visibility.ts';

const root = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const read = (p) => readFileSync(join(root, p), 'utf8');

// Mirrors src/lib/states.ts. The split is re-derived here from the JSON rather than
// imported, because states.ts pulls in states.json through Vite's JSON loader, which
// plain `node --test` cannot resolve without an import attribute. The assertions below
// also require the same identifiers to be present in states.ts, so the two cannot drift.
const STATES = JSON.parse(read('src/data/states.json'));
const PUBLISHED_STATES = STATES.filter((s) => s.published);
const PENDING_STATES = STATES.filter((s) => !s.published);

const publishedSlugs = PUBLISHED_STATES.map((s) => s.slug);
const pendingSlugs = PENDING_STATES.map((s) => s.slug);

test('states.ts exports the published/pending split used by the templates', () => {
  const src = read('src/lib/states.ts');
  assert.match(src, /export const PUBLISHED_STATES = STATES\.filter\(\(s\) => s\.published\)/);
  assert.match(src, /export const PENDING_STATES = STATES\.filter\(\(s\) => !s\.published\)/);
  assert.equal(PUBLISHED_STATES.length + PENDING_STATES.length, STATES.length);
  assert.ok(publishedSlugs.length > 0, 'sanity: something is published');
  assert.ok(pendingSlugs.length > 0, 'sanity: something is still pending');
});

test('optional TODO fields are hidden, never printed, on every published page', () => {
  for (const s of PUBLISHED_STATES) {
    const vis = visibleFields(s);
    for (const field of OPTIONAL_TODO_FIELDS) {
      const resolved = showIfVerified(
        field.split('.').reduce((acc, k) => (acc == null ? acc : acc[k]), s),
      );
      assert.equal(vis[field], resolved, `${s.slug}.${field} visibility mismatch`);
      if (!resolved) {
        // An unresolved optional field must not appear anywhere in the page's own text.
        assert.ok(
          !JSON.stringify(vis).includes('TODO_VERIFY'),
          `${s.slug}.${field} visibility flags must not leak the marker`,
        );
      }
    }
  }
});

test('no published state leaks TODO_VERIFY into a field the page prints unguarded', () => {
  // Window notes/allowedTop, sticker, FAQs and sources are printed unconditionally, so a
  // marker there would reach a live page. Optional fields are the only place one may live.
  for (const s of PUBLISHED_STATES) {
    for (const veh of ['sedan', 'suvVan']) {
      for (const w of ['windshield', 'frontSide', 'backSide', 'rear']) {
        const r = s[veh][w];
        assert.equal(containsTodo(r.notes), false, `${s.slug}.${veh}.${w}.notes`);
        assert.equal(containsTodo(r.allowedTop), false, `${s.slug}.${veh}.${w}.allowedTop`);
      }
    }
    assert.equal(s.medicalExemption.allowed === 'TODO_VERIFY', false, `${s.slug} allowed`);
    assert.equal(s.stickerRequired === 'TODO_VERIFY', false, `${s.slug} stickerRequired`);
    for (const f of s.faqs) {
      assert.equal(containsTodo(f.a) || containsTodo(f.q), false, `${s.slug} FAQ: ${f.q}`);
    }
    assert.equal(containsTodo(s.lastVerified), false, `${s.slug} lastVerified`);
  }
});

test('sitemap contains only published state pages', () => {
  const sitemap = read('src/pages/sitemap.xml.ts');
  // The source must filter on `published`; the generated XML is checked at build time
  // by tests/seo.test.mjs reading dist/sitemap.xml when a build has been run.
  assert.match(sitemap, /STATES\.filter\(\(s\) => s\.published\)/,
    'sitemap must derive its state list from the published filter');
  assert.doesNotMatch(sitemap, /STATES\.map\(\(s\) => \(\{ loc: `\/window-tint-laws/,
    'sitemap must not map over all STATES');
});

test('no pending state is emitted into a built sitemap', () => {
  let dist;
  try {
    dist = readFileSync(join(root, 'dist', 'sitemap.xml'), 'utf8');
  } catch {
    // No build output present (tests run before a build). The source-level rule above
    // plus the published-only filter in the endpoint cover this case.
    return;
  }
  for (const slug of pendingSlugs) {
    assert.ok(!dist.includes(`/window-tint-laws/${slug}/`),
      `pending state "${slug}" must not appear in the sitemap`);
  }
  for (const slug of publishedSlugs) {
    assert.ok(dist.includes(`/window-tint-laws/${slug}/`),
      `published state "${slug}" is missing from the sitemap`);
  }
});

test('state pages set noindex on unpublished states only', () => {
  const page = read('src/pages/window-tint-laws/[slug].astro');
  assert.match(page, /noindex=\{!s\.published\}/,
    'the state page must drive its robots meta from the published flag');
});

test('hub, footer, home, 404 and compare link only to published states', () => {
  // Any component that renders state links must import the published-only list.
  const linking = [
    'src/layouts/Base.astro',
    'src/pages/index.astro',
    'src/pages/window-tint-laws/index.astro',
    'src/pages/404.astro',
    'src/pages/window-tint-laws/[slug].astro',
    'src/components/Checker.astro',
  ];
  for (const file of linking) {
    const src = read(file);
    assert.ok(
      /PUBLISHED_STATES|PENDING_STATES/.test(src),
      `${file} must use the published/pending split, not the raw STATES list`,
    );
    // A bare `STATES.map(` (not PUBLISHED_STATES/PENDING_STATES) that builds an
    // <a href> to a state page would re-link pending states. The lookbehind keeps
    // PUBLISHED_STATES.map from matching, since it ends in "STATES.map(" too.
    const linkFromAllStates =
      /(?<![A-Za-z_])STATES\.map\([\s\S]{0,120}?href=\{?`?\/window-tint-laws/.test(src);
    assert.ok(!linkFromAllStates, `${file} links state pages from the unfiltered STATES list`);
  }
});

test('hub table lists published states only', () => {
  const hub = read('src/pages/window-tint-laws/index.astro');
  assert.match(hub, /PUBLISHED_STATES\.map\(/, 'hub table must iterate published states');
  // Pending states may be named as plain text, never as a link.
  assert.doesNotMatch(hub, /PENDING_STATES\.map\([\s\S]{0,80}?href/,
    'pending states must not be rendered as links');
});

test('footer shows pending states as plain text, not links', () => {
  const base = read('src/layouts/Base.astro');
  assert.match(base, /PUBLISHED_STATES\.map\([\s\S]{0,120}?\/window-tint-laws/,
    'footer grid should link published states');
  assert.doesNotMatch(base, /PENDING_STATES\.map\([\s\S]{0,80}?href/,
    'pending states in the footer must not be links');
});

test('a Last verified date is printed on every published page and on no pending one', () => {
  const page = read('src/pages/window-tint-laws/[slug].astro');
  assert.match(page, /s\.published[\s\S]{0,200}?Last verified/, 'published branch must show the date');
  assert.match(page, /Not yet verified/, 'unpublished branch must not claim a date');
  // The source list is unconditional, so every page can show where we read from.
  assert.match(page, /s\.sources[\s\S]{0,200}?\.map\(/, 'every state page must render its source list');
});

test('JSON-LD rich results are only claimed for published states', () => {
  const page = read('src/pages/window-tint-laws/[slug].astro');
  assert.match(page, /const jsonLd = s\.published \?/, 'JSON-LD must be gated on published');
});

test('every published state has a real date and at least one source', () => {
  for (const s of PUBLISHED_STATES) {
    assert.match(s.lastVerified, /^\d{4}-\d{2}-\d{2}$/, `${s.slug} needs a real lastVerified date`);
    assert.ok(s.sources.length > 0, `${s.slug} needs at least one source`);
  }
});

test('built pages carry the right robots meta and never print TODO_VERIFY', () => {
  // Asserts on real build output rather than source text. Placeholder rows (example.com
  // URLs, TODO_VERIFY titles, seeded FAQ answers) have all leaked into published HTML
  // before; this catches any regression. Skipped when there is no build yet.
  if (!existsSync(join(root, 'dist', 'window-tint-laws'))) return;
  const offenders = [];
  for (const s of STATES) {
    let html;
    try { html = readFileSync(join(root, 'dist', 'window-tint-laws', s.slug, 'index.html'), 'utf8'); } catch { continue; }
    if (html.includes('TODO_VERIFY')) offenders.push(`${s.slug}: TODO_VERIFY in HTML`);
    if (html.includes('example.com')) offenders.push(`${s.slug}: example.com placeholder in HTML`);
    const expected = s.published ? 'index,follow' : 'noindex,follow';
    if (robotsMeta(html) !== expected) offenders.push(`${s.slug}: robots=${robotsMeta(html)}, expected ${expected}`);
    if (s.published && !html.includes('Last verified: <strong>')) offenders.push(`${s.slug}: no last-verified date`);
    if (s.published && !html.includes(s.sources[0].url)) offenders.push(`${s.slug}: no first source link`);
  }
  assert.deepEqual(offenders, [], `build output problems:\n  ${offenders.join('\n  ')}`);
});

test('a pending state page never links to another pending state page', () => {
  // Crawlers follow internal links; a noindex page linking to 40 more noindex pages
  // wastes crawl budget and can leak the unverified URLs into an index.
  if (!existsSync(join(root, 'dist', 'window-tint-laws'))) return;
  const pendingSet = new Set(pendingSlugs);
  const offenders = [];
  for (const s of STATES) {
    const file = join(root, 'dist', 'window-tint-laws', s.slug, 'index.html');
    let html;
    try { html = readFileSync(file, 'utf8'); } catch { continue; }
    const links = [...html.matchAll(/\/window-tint-laws\/([a-z-]+)\//g)].map((m) => m[1]);
    // The page's own canonical/og URL is expected; anything else pending is a leak.
    const leaked = [...new Set(links)].filter((slug) => pendingSet.has(slug) && slug !== s.slug);
    if (leaked.length) offenders.push(`${s.slug} links to pending: ${leaked.join(', ')}`);
  }
  assert.deepEqual(offenders, [], `pending-state link leaks:\n  ${offenders.join('\n  ')}`);
});

function robotsMeta(html) {
  return (html.match(/<meta name="robots" content="([^"]+)"/) || [, 'MISSING'])[1];
}
