// CO fill (CRS 42-4-227 read via Public.Law mirror of leg.colorado.gov). Run: node ./scripts/fill-co.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const file = join(root, 'src', 'data', 'states.json');
const states = JSON.parse(readFileSync(file, 'utf8'));
const s = states.find((x) => x.slug === 'colorado');
const w = (v, n, t = 'N/A') => ({ minVLT: v, notes: n, allowedTop: t });
const V = (a, b, c, d) => ({ windshield: a, frontSide: b, backSide: c, rear: d });
const ws = w(70, 'Windshield must allow at least 70% light transmittance (42-4-227(1)(a)(I)); a nontransparent top strip is allowed only if its bottom edge is no more than 4 inches from the top, is not red/amber and does not increase glare ((1)(b)).', 'Topmost portion only: bottom edge no more than 4 inches from the top; not red/amber; must not reflect glare');
const fs = w(27, 'Any window except the windshield: at least 27% light transmittance; opaque, nontransparent or metallic/mirrored appearance banned ((1)(a)(I), (1)(d)).');
const bs = w(27, 'Rear side windows: 27%+ unless the windshield and front sides allow at least 70%, in which case windows rear of the driver may be darker ((1)(a)(II)).');
const rw = w(27, 'Rear window: 27%+ unless the windshield and front sides allow at least 70% (then any darkness) ((1)(a)(II)).');
Object.assign(s, {
  abbr: 'CO', lastVerified: '2026-09-29', published: true, neighbours: ['wyoming', 'nebraska', 'kansas', 'oklahoma', 'new-mexico', 'utah'],
  sedan: V(ws, fs, bs, rw), suvVan: V(ws, fs, bs, rw),
  reflectivity: { front: 'Metallic or mirrored appearance prohibited on any window ((1)(d)); no numeric percentage in the statute', back: 'Metallic or mirrored appearance prohibited on any window ((1)(d)); no numeric percentage in the statute' },
  prohibitedColors: ['Red', 'Amber (windshield top strip)', 'Metallic or mirrored appearance prohibited on all windows'],
  medicalExemption: { allowed: false, process: 'TODO_VERIFY: no medical exception found in the CRS 42-4-227 text read; confirm with Colorado DMV.', notes: 'TODO_VERIFY' },
  stickerRequired: false,
  ticketFine: 'Driver violation: class B traffic infraction; installing or covering glass out of compliance: class A traffic infraction (42-4-227(3)). Dollar amounts were not stated in the text read.',
  inspectionNotes: 'No periodic safety inspection in Colorado; enforced at stops.',
  notes: 'The rear-window exception is conditional: it applies only while the windshield AND front side windows allow at least 70%.',
  sources: [{ title: 'CRS 42-4-227 — Windows unobstructed (Colorado statute text via Public.Law mirror; original source leg.colorado.gov)', url: 'https://colorado.public.law/codes/crs_42-4-227' }],
  faqs: [
    { q: 'What is the legal tint limit in Colorado?', a: 'Windshield 70%+; other windows 27%+; windows to the rear of the driver may be darker only if the windshield and front side windows are 70%+. Windshield strip: top 4 inches only.' },
    { q: 'Is 5% tint legal in Colorado?', a: 'Only behind the driver and only while the windshield and front sides are 70%+.' },
    { q: 'Is 20% tint legal in Colorado?', a: 'Only behind the driver under the 70%-up-front condition; not on front side windows (27%+) or the windshield (70%+).' },
    { q: 'Is 35% tint legal in Colorado?', a: 'Yes — 35% exceeds the 27% minimum on non-windshield windows.' },
    { q: 'What is the Colorado front windshield tint rule?', a: 'At least 70% light transmittance; a nontransparent top strip only if its bottom edge is no more than 4 inches from the top, is not red or amber, and does not increase glare.' },
    { q: 'Does Colorado allow medical exemption for window tint?', a: 'No medical exception appears in CRS 42-4-227; we are confirming with the DMV before publishing a definitive answer.' },
    { q: 'What is the Colorado window tint ticket fine?', a: 'Class B traffic infraction for the driver and class A for installing non-complying glass; dollar amounts were not in the statute text read.' }
  ]
});
writeFileSync(file, JSON.stringify(states, null, 2) + '\n');
console.log('CO published');
