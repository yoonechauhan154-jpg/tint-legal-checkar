// Applies per-state patch files in scripts/patches/*.json onto src/data/states.json.
// Run: node ./scripts/apply-patches.mjs
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const file = join(root, 'src', 'data', 'states.json');
const states = JSON.parse(readFileSync(file, 'utf8'));
const dir = join(root, 'scripts', 'patches');
let n = 0;
for (const f of readdirSync(dir)) {
  if (!f.endsWith('.json')) continue;
  const patch = JSON.parse(readFileSync(join(dir, f), 'utf8'));
  const s = states.find((x) => x.slug === patch.slug);
  if (!s) { console.error('unknown slug in ' + f); process.exit(1); }
  Object.assign(s, patch);
  n++;
}
writeFileSync(file, JSON.stringify(states, null, 2) + '\n');
console.log(`applied ${n} patches`);
