// Seeds src/data/states.json with all 51 jurisdictions as TODO_VERIFY templates.
// Run: node ./scripts/seed-states.mjs
// NEVER invent law values — every limit stays null / TODO_VERIFY until you supply verified data.
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'src', 'data', 'states.json');

const STATES = [
  ['alabama', 'Alabama', 'AL'], ['alaska', 'Alaska', 'AK'], ['arizona', 'Arizona', 'AZ'],
  ['arkansas', 'Arkansas', 'AR'], ['california', 'California', 'CA'], ['colorado', 'Colorado', 'CO'],
  ['connecticut', 'Connecticut', 'CT'], ['delaware', 'Delaware', 'DE'], ['district-of-columbia', 'District of Columbia', 'DC'],
  ['florida', 'Florida', 'FL'], ['georgia', 'Georgia', 'GA'], ['hawaii', 'Hawaii', 'HI'],
  ['idaho', 'Idaho', 'ID'], ['illinois', 'Illinois', 'IL'], ['indiana', 'Indiana', 'IN'],
  ['iowa', 'Iowa', 'IA'], ['kansas', 'Kansas', 'KS'], ['kentucky', 'Kentucky', 'KY'],
  ['louisiana', 'Louisiana', 'LA'], ['maine', 'Maine', 'ME'], ['maryland', 'Maryland', 'MD'],
  ['massachusetts', 'Massachusetts', 'MA'], ['michigan', 'Michigan', 'MI'], ['minnesota', 'Minnesota', 'MN'],
  ['mississippi', 'Mississippi', 'MS'], ['missouri', 'Missouri', 'MO'], ['montana', 'Montana', 'MT'],
  ['nebraska', 'Nebraska', 'NE'], ['nevada', 'Nevada', 'NV'], ['new-hampshire', 'New Hampshire', 'NH'],
  ['new-jersey', 'New Jersey', 'NJ'], ['new-mexico', 'New Mexico', 'NM'], ['new-york', 'New York', 'NY'],
  ['north-carolina', 'North Carolina', 'NC'], ['north-dakota', 'North Dakota', 'ND'], ['ohio', 'Ohio', 'OH'],
  ['oklahoma', 'Oklahoma', 'OK'], ['oregon', 'Oregon', 'OR'], ['pennsylvania', 'Pennsylvania', 'PA'],
  ['rhode-island', 'Rhode Island', 'RI'], ['south-carolina', 'South Carolina', 'SC'], ['south-dakota', 'South Dakota', 'SD'],
  ['tennessee', 'Tennessee', 'TN'], ['texas', 'Texas', 'TX'], ['utah', 'Utah', 'UT'],
  ['vermont', 'Vermont', 'VT'], ['virginia', 'Virginia', 'VA'], ['washington', 'Washington', 'WA'],
  ['west-virginia', 'West Virginia', 'WV'], ['wisconsin', 'Wisconsin', 'WI'], ['wyoming', 'Wyoming', 'WY']
];

const NEIGHBOURS = {
  texas: ['new-mexico', 'oklahoma', 'arkansas', 'louisiana'],
  california: ['oregon', 'nevada', 'arizona'],
  florida: ['georgia', 'alabama'],
  'north-carolina': ['virginia', 'tennessee', 'georgia', 'south-carolina'],
  pennsylvania: ['new-york', 'new-jersey', 'delaware', 'maryland', 'west-virginia', 'ohio'],
  ohio: ['michigan', 'indiana', 'kentucky', 'west-virginia', 'pennsylvania'],
  illinois: ['wisconsin', 'iowa', 'missouri', 'kentucky', 'indiana'],
  michigan: ['ohio', 'indiana', 'wisconsin'],
  maryland: ['pennsylvania', 'delaware', 'virginia', 'west-virginia'],
  virginia: ['maryland', 'west-virginia', 'kentucky', 'tennessee', 'north-carolina']
};

function win() {
  return { minVLT: null, notes: 'TODO_VERIFY: verify against current statute before publishing.', allowedTop: 'TODO_VERIFY' };
}

const data = STATES.map(([slug, name, abbr]) => ({
  slug,
  name,
  abbr,
  lastVerified: 'TODO_VERIFY',
  published: false,
  sources: [{ title: `${name} statute / DMV — TODO_VERIFY: paste official source`, url: 'https://example.com/todo-verify' }],
  sedan: { windshield: win(), frontSide: win(), backSide: win(), rear: win() },
  suvVan: { windshield: win(), frontSide: win(), backSide: win(), rear: win() },
  reflectivity: { front: 'TODO_VERIFY', back: 'TODO_VERIFY' },
  prohibitedColors: ['TODO_VERIFY'],
  medicalExemption: { allowed: 'TODO_VERIFY', process: 'TODO_VERIFY: describe application process.', notes: 'TODO_VERIFY' },
  stickerRequired: 'TODO_VERIFY',
  ticketFine: 'TODO_VERIFY: verify fine/penalty.',
  inspectionNotes: 'TODO_VERIFY',
  notes: 'TODO_VERIFY: any notable quirks.',
  faqs: [
    { q: `What is the legal tint limit in ${name}?`, a: `TODO_VERIFY: summarize ${name} front/rear limits once verified.` },
    { q: `Is 5% tint legal in ${name}?`, a: 'TODO_VERIFY: answer from verified front/back limits.' },
    { q: `Is 20% tint legal in ${name}?`, a: 'TODO_VERIFY: answer from verified front/back limits.' },
    { q: `Is 35% tint legal in ${name}?`, a: 'TODO_VERIFY: answer from verified front/back limits.' },
    { q: `What is the ${name} front windshield tint rule?`, a: 'TODO_VERIFY: AS-1 line / strip allowance.' },
    { q: `Does ${name} allow medical exemption for window tint?`, a: 'TODO_VERIFY: eligibility + process.' },
    { q: `What is the ${name} window tint ticket fine?`, a: 'TODO_VERIFY: fine, points, fix-it rules.' }
  ],
  neighbours: NEIGHBOURS[slug] || []
}));

mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, JSON.stringify(data, null, 2) + '\n');
console.log(`Wrote ${data.length} states to ${out}`);
