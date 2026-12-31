// Confirms the Search Console verification tag lands in <head> on every built page.
import fs from 'node:fs';
import path from 'node:path';

const TOKEN = 'M1YjQAW4yUcGdfV3wzRKm0Jg1PF62shxCUXvw33pRqE';
const metaRe = new RegExp(`<meta name="google-site-verification" content="${TOKEN}"`);

const offenders = [];
let checked = 0;

function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) { walk(p); continue; }
    if (!e.name.endsWith('.html')) continue;
    checked++;
    const html = fs.readFileSync(p, 'utf8');
    const headEnd = html.indexOf('</head>');
    if (headEnd === -1) { offenders.push(`${p}: no <head>`); continue; }
    const head = html.slice(0, headEnd);
    if (!metaRe.test(head)) offenders.push(`${path.relative('dist', p)}: token missing from <head>`);
    const count = (html.match(/google-site-verification/g) || []).length;
    if (count !== 1) offenders.push(`${path.relative('dist', p)}: ${count} occurrences, expected 1`);
  }
}

walk('dist');
console.log(`pages checked: ${checked}`);
if (offenders.length) {
  console.log(`\nFAIL — ${offenders.length} problem(s):`);
  for (const o of offenders.slice(0, 15)) console.log('  ' + o);
  process.exit(1);
}
console.log(`OK — google-site-verification token present exactly once, in <head>, on all ${checked} pages`);
