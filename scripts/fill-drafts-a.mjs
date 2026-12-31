// Drafts: MA + MN (numeric clauses unreadable this session). published:false.
// Run: node ./scripts/fill-drafts-a.mjs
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

{ // MASSACHUSETTS
  const s = by('massachusetts');
  Object.assign(s, {
    abbr: 'MA', lastVerified: D, published: false, neighbours: ['rhode-island', 'connecticut', 'new-york', 'new-hampshire', 'vermont'],
    sedan: V(w(null, TODO), w(null, TODO), w(null, TODO), w(null, TODO)),
    suvVan: V(w(null, TODO), w(null, TODO), w(null, TODO), w(null, TODO)),
    reflectivity: { front: 'TODO_VERIFY: reflectance clause truncated', back: 'TODO_VERIFY: reflectance clause truncated' },
    prohibitedColors: ['TODO_VERIFY'],
    medicalExemption: { allowed: true, process: 'Application to the Medical Advisory Board (c.90 s.8C) with a physician attestation; on grant the Registrar issues a sticker for the window adjacent to the operator.', notes: 'Registrar keeps records and may issue compliance statements used as prima facie evidence.' },
    stickerRequired: true,
    ticketFine: 'Not more than $250; third or subsequent conviction: licence suspension up to 90 days (s.9D).',
    inspectionNotes: 'TODO_VERIFY: confirm Registry standard 540 CMR 4.04.',
    notes: 'UNPUBLISHED: the operative percentage sentence is in the truncated middle of s.9D. Penalties, the window list and the medical process were read.',
    sources: [{ title: 'M.G.L. c.90 s.9D (via archive)', url: 'https://web.archive.org/web/20250911053714/https://malegislature.gov/Laws/GeneralLaws/PartI/TitleXIV/Chapter90/Section9D' }],
    faqs: F('Massachusetts', 'Yes — Medical Advisory Board application with physician attestation; Registrar-issued driver-window sticker.', 'Up to $250; third/subsequent conviction up to 90-day suspension.', 's.9D limits what may be affixed to the windshield; the permitted measurement was in the truncated portion.')
  });
}

{ // MINNESOTA
  const s = by('minnesota');
  Object.assign(s, {
    abbr: 'MN', lastVerified: D, published: false, neighbours: ['wisconsin', 'iowa', 'south-dakota', 'north-dakota'],
    sedan: V(w(null, TODO), w(null, TODO), w(null, TODO), w(null, TODO)),
    suvVan: V(w(null, TODO), w(null, TODO), w(null, `${TODO} Van windows behind the driver are exempt (s.168.002 subd.40).`), w(null, `${TODO} Pickup-truck rear windows are exempt (s.168.002 subd.26).`)),
    reflectivity: { front: 'TODO_VERIFY: numeric clause not read', back: 'TODO_VERIFY: numeric clause not read' },
    prohibitedColors: ['TODO_VERIFY'],
    medicalExemption: { allowed: true, process: 'Driver or passenger must carry a prescription or physician statement giving the minimum transmittance reduction, temporary/permanent status and an expiry of at most two years unless permanent; may name up to two vehicles and be issued to a relative or personal-care recipient.', notes: 'Subd. 5 makes selling or applying non-complying glazing a misdemeanour.' },
    stickerRequired: false,
    ticketFine: 'Misdemeanour for selling/applying non-complying glazing (subd. 5(b)); driver amounts not read.',
    inspectionNotes: 'TODO_VERIFY: confirm DVS procedure.',
    notes: 'UNPUBLISHED: limits exclude FMVSS-205 factory glazing, medical needs and (among others) pickup-truck rear windows and van windows behind the driver. The numeric limit sentence was truncated in every retrieval.',
    sources: [{ title: 'Minn. Stat. 169.71 (MN Revisor)', url: 'https://www.revisor.mn.gov/statutes/cite/169.71' }],
    faqs: F('Minnesota', 'Yes — prescription or physician statement carried in the vehicle (reduction needed + expiry of at most two years).', 'Misdemeanour for selling/applying non-complying glazing; driver amounts not read.', 'TODO_VERIFY: read the numeric sentence in subd. 4 before answering.')
  });
}
writeFileSync(file, JSON.stringify(states, null, 2) + '\n');
console.log('drafts written: MA, MN');
