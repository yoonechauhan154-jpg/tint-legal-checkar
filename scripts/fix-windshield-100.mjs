// Applies the documented convention: strip-only windshields where the statute bans
// film below the AS-1 line / top N inches get minVLT 100 = "no film below the strip".
// Run: node ./scripts/fix-windshield-100.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const file = join(root, 'src', 'data', 'states.json');
const states = JSON.parse(readFileSync(file, 'utf8'));
const by = (s) => states.find((x) => x.slug === s);
const set = (slug, notes, allowedTop) => {
  const s = by(slug);
  s.sedan.windshield = { minVLT: 100, notes, allowedTop };
  s.suvVan.windshield = { minVLT: 100, notes, allowedTop };
};

set('florida',
  'Windshield: sunscreening material is prohibited except a transparent strip at the top that does not encroach on the AS-1 forward viewing area (316.2952(2)(b)). The statute states no full-windshield VLT, so minVLT is modelled as 100 = "no film below the strip".',
  'Transparent strip at top, not encroaching on the AS-1 forward viewing area');

set('north-carolina',
  'Windshield: tinting is allowed only along the top — no more than 5 inches below the top or below the AS1 line, whichever is longer; untinted UV-clear film is allowed (G.S. 20-127(b)). minVLT is modelled as 100 = "no film below the strip".',
  'Top of windshield only: not more than 5 in below the top or below the AS1 line, whichever is longer');

set('maryland',
  'Windshield: no tinting material may be added below the AS1 line or below 5 inches from the top of the windshield (22-406(i)(4)(iv)). minVLT is modelled as 100 = "no film below the strip".',
  'Top of windshield only: not below the AS1 line or below 5 inches from the top');

writeFileSync(file, JSON.stringify(states, null, 2) + '\n');
console.log('windshield convention applied to TX?/FL/NC/MD (TX keeps its stated 25% strip value)');
