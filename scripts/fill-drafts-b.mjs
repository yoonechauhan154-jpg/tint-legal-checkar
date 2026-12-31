// Drafts: WA + GA (only fragments readable this session). published:false. Run: node ./scripts/fill-drafts-b.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const file = join(root, 'src', 'data', 'states.json');
const states = JSON.parse(readFileSync(file, 'utf8'));
const by = (s) => states.find((x) => x.slug === s);
const D = '2026-09-29';
const TODO = 'TODO_VERIFY: numeric clause not readable this session — re-read the official statute before publishing.';
const w = (v, n, t = 'TODO_VERIFY') => ({ minVLT: v, notes: n, allowedTop: t });
const V = (a, b, c, d) => ({ windshield: a, frontSide: b, backSide: c, rear: d });
const F = (name, med, fine, shield) => [
  { q: `What is the legal tint limit in ${name}?`, a: `Not published yet: ${TODO}` },
  { q: `Is 5% tint legal in ${name}?`, a: 'TODO_VERIFY: answer from verified limits.' },
  { q: `Is 20% tint legal in ${name}?`, a: 'TODO_VERIFY: answer from verified limits.' },
  { q: `Is 35% tint legal in ${name}?`, a: 'TODO_VERIFY: answer from verified limits.' },
  { q: `What is the ${name} front windshield tint rule?`, a: shield },
  { q: `Does ${name} allow medical exemption for window tint?`, a: med },
  { q: `What is the ${name} window tint ticket fine?`, a: fine }
];

{ // WASHINGTON
  const s = by('washington');
  Object.assign(s, {
    abbr: 'WA', lastVerified: D, published: false, neighbours: ['oregon', 'idaho'],
    sedan: V(w(null, TODO), w(null, TODO), w(null, TODO), w(null, `${TODO} Sunscreening behind the driver may cut the driver's area of vision by no more than 50% on a horizontal plane; a rear-window device needs outside mirrors both sides (46.37.430(6)(c)).`)),
    suvVan: V(w(null, TODO), w(null, TODO), w(null, TODO), w(null, `${TODO} Same 50% vision-reduction rule and dual-mirror requirement.`)),
    reflectivity: { front: 'TODO_VERIFY: numeric reflectance clause not read', back: 'TODO_VERIFY: numeric reflectance clause not read' },
    prohibitedColors: ['Mirror finish products', 'Red, gold, yellow or black material'],
    medicalExemption: { allowed: 'TODO_VERIFY', process: 'TODO_VERIFY: confirm any exemption in RCW 46.37.430 / WAC.', notes: 'TODO_VERIFY' },
    stickerRequired: false,
    ticketFine: 'Traffic infraction to operate (46.37.430(7)); unlawful installation a misdemeanour; purchase/sale of installation services a gross misdemeanour (46.37.435).',
    inspectionNotes: 'TODO_VERIFY: confirm WSP inspection practice.',
    notes: 'UNPUBLISHED: transmittance/reflectance clauses of RCW 46.37.430(5)(a)-(c) were truncated in every retrieval. Confirmed by reading: no red, gold, yellow or black film; no mirror-finish or liquid film; clear UV-reducing film allowed on windshields; dual outside mirrors (200 ft) whenever film is applied to a window other than the windshield.',
    sources: [{ title: 'RCW 46.37.430 (WA Legislature)', url: 'https://app.leg.wa.gov/rcw/default.aspx?cite=46.37.430' }, { title: 'RCW 46.37.435 (WA Legislature)', url: 'https://app.leg.wa.gov/rcw/default.aspx?cite=46.37.435' }],
    faqs: F('Washington', 'Not confirmed in the text read — checking RCW 46.37.430 / WAC.', 'Traffic infraction to operate; installation misdemeanour; purchase/sale of installation services gross misdemeanour.', 'Clear UV film is allowed on windshields and film is otherwise limited near the top; the exact inches/percentage were in the truncated clause.')
  });
}

{ // GEORGIA
  const s = by('georgia');
  Object.assign(s, {
    abbr: 'GA', lastVerified: D, published: false, neighbours: ['florida', 'alabama', 'tennessee', 'south-carolina', 'north-carolina'],
    sedan: V(w(null, TODO), w(null, TODO), w(null, TODO), w(null, TODO)),
    suvVan: V(w(null, TODO), w(null, TODO), w(null, TODO), w(null, TODO)),
    reflectivity: { front: 'TODO_VERIFY: numeric clause truncated', back: 'TODO_VERIFY: numeric clause truncated' },
    prohibitedColors: ['TODO_VERIFY'],
    medicalExemption: { allowed: 'TODO_VERIFY', process: 'TODO_VERIFY: the operative subsection could not be read in full.', notes: 'TODO_VERIFY' },
    stickerRequired: false,
    ticketFine: 'Violating subsection (b) or (e) is a misdemeanour (O.C.G.A. 40-8-73.1(h)). Dollar amount not stated in the text read.',
    inspectionNotes: 'TODO_VERIFY: confirm Georgia enforcement/inspection practice.',
    notes: 'UNPUBLISHED: only part of the section was retrievable. Read: definitions of light reflectance, light transmission and manufacturer, plus the misdemeanour penalty. All numeric limits need a re-read of the official O.C.G.A. page.',
    sources: [{ title: 'O.C.G.A. 40-8-73.1 (GA Code via FindLaw, archived)', url: 'https://web.archive.org/web/20250326224124/https://codes.findlaw.com/ga/title-40-motor-vehicles-and-traffic/ga-code-sect-40-8-73-1/' }],
    faqs: F('Georgia', 'TODO_VERIFY: confirm from the full statute text.', 'A misdemeanour for violating subsection (b) or (e).', 'TODO_VERIFY: read the full section before answering.')
  });
}
writeFileSync(file, JSON.stringify(states, null, 2) + '\n');
console.log('drafts written: WA, GA');
