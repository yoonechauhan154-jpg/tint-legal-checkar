// Generates one shared OG image + per-state SVG OG images (no paid APIs).
// Run: node ./scripts/generate-og.mjs  (also runs automatically pre-build if you wire it)
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const states = JSON.parse(readFileSync(join(root, 'src', 'data', 'states.json'), 'utf8'));
const outDir = join(root, 'public', 'og');
mkdirSync(outDir, { recursive: true });

function svg(title, sub) {
  const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
<rect width="1200" height="630" fill="#0f4c81"/>
<rect x="60" y="60" width="1080" height="510" rx="24" fill="#ffffff"/>
<text x="110" y="200" font-family="Arial,sans-serif" font-size="64" font-weight="bold" fill="#0f172a">${esc(title)}</text>
<text x="110" y="280" font-family="Arial,sans-serif" font-size="34" fill="#475569">${esc(sub)}</text>
<rect x="110" y="340" width="300" height="70" rx="12" fill="#0f4c81"/>
<text x="135" y="386" font-family="Arial,sans-serif" font-size="32" font-weight="bold" fill="#ffffff">Check my tint →</text>
<text x="110" y="500" font-family="Arial,sans-serif" font-size="24" fill="#64748b">Informational only — not legal advice. Confirm with DMV/statute.</text>
</svg>`;
}

const SITE_NAME = process.env.PUBLIC_SITE_NAME || 'IsMyTintLegal';

writeFileSync(join(outDir, 'default.svg'), svg(SITE_NAME, 'Check any US state tint limit in seconds'));
for (const s of states) {
  writeFileSync(join(outDir, `${s.slug}.svg`), svg(`${s.name} Tint Laws`, `${SITE_NAME} — limits, exemptions + sources`));
}
console.log(`OG SVGs written to ${outDir}`);
