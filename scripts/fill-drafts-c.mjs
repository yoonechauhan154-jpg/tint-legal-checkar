// Drafts: LA, NJ, IN (retrieval failures / truncated clauses). published:false. Run: node ./scripts/fill-drafts-c.mjs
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
const blanks = () => V(w(null, TODO), w(null, TODO), w(null, TODO), w(null, TODO));

{ // LOUISIANA
  const s = by('louisiana');
  Object.assign(s, {
    abbr: 'LA', lastVerified: D, published: false, neighbours: ['texas', 'arkansas', 'mississippi'],
    sedan: blanks(), suvVan: blanks(),
    sources: [{ title: 'Louisiana State Legislature — law viewer (R.S. 32:361.1)', url: 'https://www.legis.la.gov/legis/Law.aspx?d=88483' }],
    notes: 'UNPUBLISHED: the Louisiana Legislature retrieval for R.S. 32:361.1 returned an unrelated section (brake fluid, R.S. 32:622), so no law value was read this session.',
    faqs: F('Louisiana', 'TODO_VERIFY', 'TODO_VERIFY', 'TODO_VERIFY')
  });
}

{ // NEW JERSEY
  const s = by('new-jersey');
  Object.assign(s, {
    abbr: 'NJ', lastVerified: D, published: false, neighbours: ['new-york', 'pennsylvania', 'delaware'],
    sedan: blanks(), suvVan: blanks(),
    medicalExemption: { allowed: 'TODO_VERIFY', process: 'TODO_VERIFY: the MVC tint medical-exemption form is widely cited but was not read from an official page this session.', notes: 'TODO_VERIFY' },
    sources: [{ title: 'New Jersey Legislature — Statutes search (LIS)', url: 'https://lis.njleg.state.nj.us/' }],
    notes: 'UNPUBLISHED: the NJ Legislature LIS site returned only its search shell and nj.gov MVC pages 404/failed, so R.S. 39:3-75 and N.J.A.C. 13:20 were not readable this session.',
    faqs: F('New Jersey', 'TODO_VERIFY: MVC exemption not read officially this session.', 'TODO_VERIFY', 'TODO_VERIFY')
  });
}

{ // INDIANA
  const s = by('indiana');
  Object.assign(s, {
    abbr: 'IN', lastVerified: D, published: false, neighbours: ['michigan', 'ohio', 'kentucky', 'illinois'],
    sedan: blanks(), suvVan: blanks(),
    medicalExemption: { allowed: true, process: 'The section does not apply where an individual is required for medical reasons to be shielded from direct sunlight; an installer may rely on a physician or optometrist statement described in subsection (b) (IC 9-19-19-4(b), (e)).', notes: 'Proof of FMVSS-205 compliance for factory tinting must be carried in the vehicle.' },
    inspectionNotes: 'A vehicle may be stopped to determine compliance, but may not be inspected, searched or detained solely for a violation of this section (IC 9-19-19-4(f)).',
    sources: [{ title: 'IC 9-19-19-4 (Indiana Code via FindLaw, archived)', url: 'https://web.archive.org/web/20250326223156/https://codes.findlaw.com/in/title-9-motor-vehicles/in-code-sect-9-19-19-4/' }],
    notes: 'UNPUBLISHED: subsections (c) and (d) (the operative percentage and AS-1 rules) were truncated in every retrieval. Exemptions and the enforcement limits in (a), (b), (e) and (f) were read.',
    faqs: F('Indiana', 'Yes — medical shielding need; an installer may rely on a physician or optometrist statement (subsections (b), (e)).', 'TODO_VERIFY: penalty subsection not read.', 'TODO_VERIFY: read subsections (c) and (d) before answering.')
  });
}
writeFileSync(file, JSON.stringify(states, null, 2) + '\n');
console.log('drafts written: LA, NJ, IN');
