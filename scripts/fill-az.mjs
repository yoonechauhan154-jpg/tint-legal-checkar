// AZ fill (ARS 28-959.01 read in full this session). Run: node ./scripts/fill-az.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const file = join(root, 'src', 'data', 'states.json');
const states = JSON.parse(readFileSync(file, 'utf8'));
const s = states.find((x) => x.slug === 'arizona');
const w = (v, n, t = 'N/A') => ({ minVLT: v, notes: n, allowedTop: t });
const V = (a, b, c, d) => ({ windshield: a, frontSide: b, backSide: c, rear: d });
const ws = w(100, 'Windshield: only transparent material on the topmost portion (bottom edge 29+ in above the undepressed driver seat, not red/amber); film below that strip is prohibited, so minVLT is modelled as 100 = "no film".', 'Topmost portion only: bottom edge at least 29 in above undepressed driver seat; not red/amber');
const fs = w(33, 'Front side windows: at least 33% VLT plus or minus 3%, luminous reflectance 35% plus or minus 3% (ARS 28-959.01(A)(1)).');
const bs = w(0, 'Side windows rear of the driver: no VLT minimum stated; reflectance capped at 35% plus or minus 3% (A)(6).');
const rw = w(0, 'Rear window: any darkness with outside mirrors on both sides reflecting 200+ ft (A)(10).');
Object.assign(s, {
  abbr: 'AZ', lastVerified: '2026-09-29', published: true, neighbours: ['california', 'nevada', 'utah', 'new-mexico'],
  sedan: V(ws, fs, bs, rw), suvVan: V(ws, fs, bs, rw),
  reflectivity: { front: '35% plus or minus 3% max luminous reflectance (front side)', back: '35% plus or minus 3% max luminous reflectance (rear side/rear)' },
  prohibitedColors: ['Red', 'Amber (windshield top strip)'],
  medicalExemption: { allowed: true, process: 'Application to the department supported by a written physician attestation (Title 32, ch. 13/14/17); the director may issue an exemption from this section.', notes: 'Covers side/rear windows for the person or a habitual passenger.' },
  stickerRequired: false, ticketFine: 'TODO_VERIFY',
  inspectionNotes: 'No periodic safety inspection in Arizona; enforced at stops. Manufacturers must certify reflectance/transmittance compliance.',
  notes: 'Front-side VLT and reflectance carry a plus or minus 3% tolerance. Sellers/installers must conspicuously warn that side-window treatment may be illegal in some states.',
  sources: [{ title: 'ARS 28-959.01 — Materials on windows or windshield (AZ Legislature)', url: 'https://www.azleg.gov/ars/28/00959-01.htm' }],
  faqs: [
    { q: 'What is the legal tint limit in Arizona?', a: 'Front side windows need at least 33% VLT (plus or minus 3%) with 35% max reflectance; rear side windows have no VLT minimum (35% reflectance cap); the rear window may be any darkness with dual 200-ft mirrors; windshields take a top strip only.' },
    { q: 'Is 5% tint legal in Arizona?', a: 'Behind the driver yes (dual mirrors for the rear window); not on front side windows, which need 33%+.' },
    { q: 'Is 20% tint legal in Arizona?', a: 'Only behind the driver — front side windows must allow 33%+.' },
    { q: 'Is 35% tint legal in Arizona?', a: 'Yes everywhere — 35% exceeds the 33% front-side minimum.' },
    { q: 'What is the Arizona front windshield tint rule?', a: 'Transparent material on the topmost portion only: bottom edge at least 29 inches above the undepressed driver seat, and it may not be red or amber.' },
    { q: 'Does Arizona allow medical exemption for window tint?', a: 'Yes — the department may issue an exemption on written physician attestation for side/rear windows.' },
    { q: 'What is the Arizona window tint ticket fine?', a: 'The amount was not stated in the section read — confirm with the court.' }
  ]
});
writeFileSync(file, JSON.stringify(states, null, 2) + '\n');
console.log('AZ published');
