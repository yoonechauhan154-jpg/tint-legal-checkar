// One-off build-output audit. Not part of the test suite (the suite asserts the same rules
// from source); run manually with `node scripts/audit-build.mjs` after a build.
import fs from 'node:fs';

const states = JSON.parse(fs.readFileSync('src/data/states.json', 'utf8'));
const published = states.filter((s) => s.published);
const pending = states.filter((s) => !s.published);
const page = (slug) => fs.readFileSync(`dist/window-tint-laws/${slug}/index.html`, 'utf8');
const robots = (html) => (html.match(/<meta name="robots" content="([^"]+)"/) || [, 'MISSING'])[1];

console.log(`published: ${published.length}  pending: ${pending.length}\n`);

console.log('--- sitemap ---');
const xml = fs.readFileSync('dist/sitemap.xml', 'utf8');
console.log('  published missing:', published.filter((s) => !xml.includes(`/window-tint-laws/${s.slug}/`)).map((s) => s.slug).join(', ') || 'none');
console.log('  pending leaked   :', pending.filter((s) => xml.includes(`/window-tint-laws/${s.slug}/`)).map((s) => s.slug).join(', ') || 'none');

console.log('\n--- published state pages ---');
for (const s of published) {
  const h = page(s.slug);
  const ok = robots(h) === 'index,follow'
    && h.includes('Last verified: <strong>')
    && h.includes(s.sources[0].url)
    && !h.includes('TODO_VERIFY')
    && h.includes('FAQPage');
  console.log(`  ${ok ? 'OK  ' : 'FAIL'} ${s.slug.padEnd(15)} robots=${robots(h)} date=${h.includes('Last verified: <strong>')} src1=${h.includes(s.sources[0].url)} faqLD=${h.includes('FAQPage')} todo=${h.includes('TODO_VERIFY')}`);
}

console.log('\n--- pending state pages ---');
let leaks = 0;
for (const s of pending) {
  const h = page(s.slug);
  const issues = [];
  if (robots(h) !== 'noindex,follow') issues.push(`robots=${robots(h)}`);
  if (h.includes('Last verified: <strong>')) issues.push('claims date');
  if (h.includes('Not yet verified') === false) issues.push('no pending-date notice');
  if (h.includes('FAQPage')) issues.push('FAQ LD');
  if (h.includes('TODO_VERIFY')) issues.push('prints TODO');
  if (issues.length) { console.log(`  LEAK ${s.slug.padEnd(15)} ${issues.join(', ')}`); leaks++; }
}
console.log(leaks === 0
  ? `  clean: all ${pending.length} pending pages noindex, undated, no FAQ LD, no TODO print`
  : `  ${leaks} page(s) leaking`);

console.log('\n--- hub / footer / home ---');
const hub = fs.readFileSync('dist/window-tint-laws/index.html', 'utf8');
const home = fs.readFileSync('dist/index.html', 'utf8');
const linked = [...hub.matchAll(/\/window-tint-laws\/([a-z-]+)\//g)].map((m) => m[1]);
const uniq = [...new Set(linked)];
console.log('  hub links to states :', uniq.length);
console.log('  hub links pending   :', uniq.filter((s) => pending.some((p) => p.slug === s)).join(', ') || 'none');
console.log('  hub covers published:', published.filter((p) => uniq.includes(p.slug)).length + '/' + published.length);
console.log('  home links pending  :', [...home.matchAll(/\/window-tint-laws\/([a-z-]+)\//g)].map((m) => m[1]).filter((s) => pending.some((p) => p.slug === s)).join(', ') || 'none');
console.log('  footer links pending:', [...home.matchAll(/\/window-tint-laws\/([a-z-]+)\//g)].map((m) => m[1]).filter((s) => pending.some((p) => p.slug === s)).join(', ') || 'none');
