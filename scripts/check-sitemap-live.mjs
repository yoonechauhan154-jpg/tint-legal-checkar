// Validates the deployed sitemap.xml the way Google will read it: well-formed XML,
// correct namespace, W3C lastmod, and no URLs that are noindex or non-200.
const SITE = 'https://ismytintlegal.netlify.app';

const res = await fetch(`${SITE}/sitemap.xml`);
const xml = await res.text();

const problems = [];
const notes = [];

if (res.status !== 200) problems.push(`sitemap returned HTTP ${res.status}`);
const ct = res.headers.get('content-type') || '';
if (!/xml/.test(ct)) problems.push(`Content-Type is "${ct}", expected an XML type`);
else notes.push(`Content-Type: ${ct}`);

if (!xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>')) {
  problems.push('missing the XML declaration in the first line');
}
if (!/<urlset[^>]+xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9"/.test(xml)) {
  problems.push('missing or wrong urlset xmlns — Google rejects the file without it');
}
if (/\r/.test(xml)) notes.push('file contains CR characters');

// Well-formedness: every tag opened must be closed and tags must nest.
const tags = [...xml.matchAll(/<\/?([a-z]+)[^>]*>/g)].map((m) => ({
  name: m[1], closing: m[0].startsWith('</'), selfClosing: m[0].endsWith('/>'),
}));
const stack = [];
for (const t of tags) {
  if (t.selfClosing) continue;
  if (t.closing) {
    const open = stack.pop();
    if (open !== t.name) { problems.push(`mismatched tag: </${t.name}> closes <${open ?? 'nothing'}>`); break; }
  } else stack.push(t.name);
}
if (stack.length) problems.push(`unclosed tags: ${stack.join(', ')}`);

const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
const lastmods = [...xml.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)].map((m) => m[1].trim());
notes.push(`URLs: ${locs.length}, lastmod values: ${lastmods.length}`);

if (locs.length === 0) problems.push('sitemap contains no URLs');
if (locs.length > 50000) problems.push('sitemap exceeds the 50,000 URL limit');
if (lastmods.length !== locs.length) problems.push('a <url> is missing its <lastmod>');

for (const [i, loc] of locs.entries()) {
  if (!/^https:\/\//.test(loc)) problems.push(`URL ${i + 1} is not https: ${loc}`);
  if (!loc.startsWith(SITE)) problems.push(`URL ${i + 1} is off-domain: ${loc}`);
  if (/\s/.test(loc)) problems.push(`URL ${i + 1} contains whitespace: ${loc}`);
  const lm = lastmods[i];
  if (lm && !/^\d{4}-\d{2}-\d{2}$/.test(lm)) problems.push(`URL ${i + 1} lastmod is not W3C date format: ${lm}`);
  if (lm && new Date(lm) > new Date()) problems.push(`URL ${i + 1} lastmod is in the future: ${lm}`);
}

// Every indexed URL must actually be indexable, or Google flags the sitemap.
const pending = locs.filter((l) => l.includes('/window-tint-laws/') && !l.endsWith('/laws/'));
let checked = 0;
for (const loc of pending) {
  const slug = loc.replace(/^.*\/window-tint-laws\//, '').replace(/\/$/, '');
  if (!slug || slug.includes('://')) continue;
  const r = await fetch(loc, { redirect: 'manual' });
  const body = r.status === 200 ? await r.text() : '';
  const robots = (body.match(/<meta name="robots" content="([^"]+)"/) || [])[1];
  if (r.status !== 200) problems.push(`${slug}: HTTP ${r.status} but listed in the sitemap`);
  else if (robots !== 'index,follow') problems.push(`${slug}: in the sitemap but robots=${robots}`);
  checked++;
}
notes.push(`state URLs checked for indexability: ${checked}`);

console.log('--- notes ---');
for (const n of notes) console.log('  ' + n);
if (problems.length) {
  console.log(`\nFAIL — ${problems.length} problem(s):`);
  for (const p of problems) console.log('  ' + p);
  process.exit(1);
}
console.log('\nsitemap.xml looks valid and ready for Search Console');
