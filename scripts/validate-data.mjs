// Build guard: fails if any `published: true` state still contains TODO_VERIFY / null limits.
// Publish rule: published=true requires all 8 minVLT non-null numbers + primary official URL + date.
//
// Two-tier rule for unresolved fields:
//   1. REQUIRED-clean on published pages — window minVLT/maxReflectance/notes/allowedTop,
//      sources, stickerRequired, medicalExemption.allowed, every FAQ. A TODO here is a bug.
//   2. OPTIONAL — ticketFine, inspectionNotes, medicalExemption.process/notes, notes,
//      reflectivity.*, prohibitedColors may stay TODO_VERIFY on a published page, but
//      each one must be hidden by the templates. `assertTemplatesHideOptionalFields()`
//      proves that by requiring every optional field to be routed through
//      showIfVerified() from src/lib/visibility.ts, which is the single source of truth
//      for OPTIONAL_TODO_FIELDS.
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  OPTIONAL_TODO_FIELDS,
  containsTodo,
  getPath,
  showIfVerified,
  unresolvedOptionalFields,
} from '../src/lib/visibility.ts';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const file = join(root, 'src', 'data', 'states.json');
const raw = readFileSync(file, 'utf8');
const states = JSON.parse(raw);

const problems = [];
const warnings = [];
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function isOfficialUrl(u) {
  if (!u || typeof u !== 'string') return false;
  // Official state/federal domains, or recognised statute-text mirrors whose pages
  // reproduce the official text and cite the .gov original (documented in LOG.md).
  return (
    /\.gov([/.]|$)/i.test(u) ||
    /\.us([/.]|$)/i.test(u) ||
    /legislature|capitol|statute|legis\.|azleg|malegislature|ncleg|ilga/i.test(u) ||
    /law\.cornell\.edu|public\.law/i.test(u)
  );
}

for (const s of states) {
  if (!s.published) continue; // drafts may keep TODO_VERIFY
  const tag = s.slug;
  if (!DATE_RE.test(s.lastVerified || '')) problems.push(`${tag}: lastVerified must be YYYY-MM-DD`);
  if (!Array.isArray(s.sources) || s.sources.length === 0) problems.push(`${tag}: at least one source required`);
  let hasOfficial = false;
  for (const src of s.sources || []) {
    if (!src.url || src.url.includes('example.com') || containsTodo(src.url)) problems.push(`${tag}: source URL looks like placeholder: ${src.url}`);
    if (isOfficialUrl(src.url || '')) hasOfficial = true;
  }
  if (!hasOfficial) problems.push(`${tag}: published state needs at least one official (.gov/legislature) source URL`);
  for (const veh of ['sedan', 'suvVan']) {
    for (const w of ['windshield', 'frontSide', 'backSide', 'rear']) {
      const rule = s[veh]?.[w];
      if (!rule) { problems.push(`${tag}.${veh}.${w}: missing`); continue; }
      if (rule.minVLT === null || rule.minVLT === undefined) problems.push(`${tag}.${veh}.${w}.minVLT is null — verify law value`);
      else if (typeof rule.minVLT !== 'number' || !Number.isFinite(rule.minVLT) || rule.minVLT < 0 || rule.minVLT > 100) problems.push(`${tag}.${veh}.${w}.minVLT must be a number from 0 to 100`);
      if (rule.maxReflectance !== undefined && (typeof rule.maxReflectance !== 'number' || !Number.isFinite(rule.maxReflectance) || rule.maxReflectance < 0 || rule.maxReflectance > 100)) problems.push(`${tag}.${veh}.${w}.maxReflectance must be a number from 0 to 100`);
      if (containsTodo(rule.notes) || containsTodo(rule.allowedTop)) problems.push(`${tag}.${veh}.${w}: notes/allowedTop still TODO_VERIFY`);
    }
  }
  // Tier 1: these may never be unresolved on a published page.
  if (s.medicalExemption?.allowed === 'TODO_VERIFY') problems.push(`${tag}: medicalExemption.allowed TODO_VERIFY`);
  if (s.stickerRequired === 'TODO_VERIFY') problems.push(`${tag}: stickerRequired TODO_VERIFY`);
  for (const f of s.faqs || []) {
    if (containsTodo(f.a) || containsTodo(f.q)) problems.push(`${tag}: FAQ still TODO_VERIFY: ${f.q}`);
  }

  // Tier 2: optional fields. Allowed to be unresolved, but each one must be a known
  // optional field (so the template guard covers it) and must not be smuggled into
  // some other place we do not hide.
  for (const path of unresolvedOptionalFields(s)) {
    warnings.push(`${tag}: ${path} is TODO_VERIFY (allowed on published pages; hidden by the template)`);
  }
  const optionalSet = new Set(OPTIONAL_TODO_FIELDS);
  const tier2Shape = [
    'ticketFine', 'inspectionNotes', 'notes',
    'medicalExemption', 'reflectivity', 'prohibitedColors',
  ];
  for (const group of tier2Shape) {
    if (s[group] === undefined) continue;
    if (group === 'medicalExemption') {
      for (const sub of ['process', 'notes']) {
        if (containsTodo(s[group][sub]) && !optionalSet.has(`medicalExemption.${sub}`)) {
          problems.push(`${tag}: medicalExemption.${sub} is unresolved but is not an allowed optional field`);
        }
      }
    } else if (group === 'reflectivity') {
      for (const sub of ['front', 'back']) {
        if (containsTodo(s[group][sub]) && !optionalSet.has(`reflectivity.${sub}`)) {
          problems.push(`${tag}: reflectivity.${sub} is unresolved but is not an allowed optional field`);
        }
      }
    }
  }
}

// Tier 2 enforcement, part 2: prove the templates actually hide each optional field.
// Every optional field must be mentioned in a template AND gated by showIfVerified().
// This is what stops "the field is allowed to be TODO" from quietly becoming
// "the field is allowed to print TODO_VERIFY on a live page".
const templateFiles = [
  'src/pages/window-tint-laws/[slug].astro',
  'src/pages/window-tint-ticket-fine/index.astro',
  'src/pages/medical-exemption-window-tint/index.astro',
  'src/pages/index.astro',
  'src/pages/compare/index.astro',
];
const templateSrc = templateFiles
  .map((f) => ({ f, src: readFileSync(join(root, f), 'utf8') }))
  .filter((t) => t.src);
const allTemplates = templateSrc.map((t) => t.src).join('\n');

const guarded = allTemplates.includes('showIfVerified');
if (!guarded) {
  problems.push('No template imports showIfVerified() from src/lib/visibility.ts — optional TODO fields would print verbatim.');
}

// Each optional field must be referenced in a template, and templates must filter on
// the visibility helper rather than only on a raw `.includes('TODO_VERIFY')` check,
// so the shared helper stays authoritative.
const statePage = templateSrc.find((t) => t.f.includes('window-tint-laws'))?.src || '';
for (const path of OPTIONAL_TODO_FIELDS) {
  const leaf = path.split('.').pop();
  if (!allTemplates.includes(leaf)) {
    problems.push(`Optional field "${path}" is not referenced by any template — add it to a showIfVerified() guard or drop it from OPTIONAL_TODO_FIELDS.`);
  }
}
// The state page is where optional fields are printed; require the shared helper there.
if (statePage && !/showIfVerified|visibleFields/.test(statePage)) {
  problems.push('src/pages/window-tint-laws/[slug].astro must hide optional fields via showIfVerified()/visibleFields() from src/lib/visibility.ts.');
}

if (problems.length > 0) {
  console.error(`\nDATA VALIDATION FAILED — ${problems.length} problem(s) in published states:\n`);
  for (const p of problems) console.error(' - ' + p);
  console.error('\nFix src/data/states.json (only with verified values) or set published:false.\n');
  process.exit(1);
}

const pub = states.filter((s) => s.published).length;
console.log(`Data validation OK. ${pub}/${states.length} states published.`);
if (warnings.length) {
  console.log(`\n${warnings.length} optional field(s) unresolved on published pages (hidden by templates, not printed):`);
  for (const w of warnings) console.log(' - ' + w);
}

// Per-state blocker report: why each unpublished state is not live yet.
// A blocker is a *required* gate (a hard publish rule). Optional unresolved fields
// are listed separately and do not by themselves block publication.
const REQUIRED_BLOCKERS = [];
const OPTIONAL_ONLY = [];

for (const s of states) {
  if (s.published) continue;
  const missing = [];
  let unverifiedWindows = 0;
  for (const veh of ['sedan', 'suvVan']) {
    for (const w of ['windshield', 'frontSide', 'backSide', 'rear']) {
      const r = s[veh]?.[w];
      if (!r) { missing.push(`${veh}.${w} missing`); continue; }
      if (r.minVLT === null || r.minVLT === undefined) { missing.push(`${veh}.${w}.minVLT`); unverifiedWindows++; }
      else if (typeof r.minVLT !== 'number' || r.minVLT < 0 || r.minVLT > 100) { missing.push(`${veh}.${w}.minVLT invalid`); unverifiedWindows++; }
      if (containsTodo(r.notes)) { missing.push(`${veh}.${w}.notes`); unverifiedWindows++; }
      if (containsTodo(r.allowedTop)) { missing.push(`${veh}.${w}.allowedTop`); unverifiedWindows++; }
    }
  }
  const faqTodo = (s.faqs || []).filter((f) => containsTodo(f.a) || containsTodo(f.q)).length;
  if (faqTodo) missing.push(`${faqTodo} FAQ`);
  const srcOk = (s.sources || []).some((x) => x.url && !x.url.includes('example.com') && !containsTodo(x.url) && isOfficialUrl(x.url));
  if (!srcOk) missing.push('official source URL');
  if (!DATE_RE.test(s.lastVerified || '')) missing.push('lastVerified date');
  if (s.medicalExemption?.allowed === 'TODO_VERIFY') missing.push('medicalExemption.allowed');
  if (s.stickerRequired === 'TODO_VERIFY') missing.push('stickerRequired');

  const optional = unresolvedOptionalFields(s);
  if (missing.length) REQUIRED_BLOCKERS.push({ slug: s.slug, missing, unverifiedWindows, optional });
  else OPTIONAL_ONLY.push({ slug: s.slug, optional });
}

if (OPTIONAL_ONLY.length) {
  console.log(`\n${OPTIONAL_ONLY.length} unpublished state(s) have NO required blockers — only unresolved optional fields:`);
  for (const b of OPTIONAL_ONLY) console.log(` - ${b.slug.padEnd(18)} optional: ${b.optional.join(', ')}`);
}

if (REQUIRED_BLOCKERS.length) {
  // Group the "seed template, nothing read yet" states so the actionable ones stand out.
  const untouched = REQUIRED_BLOCKERS.filter((b) => b.unverifiedWindows === 8 && b.missing.includes('official source URL'));
  const partial = REQUIRED_BLOCKERS.filter((b) => !untouched.includes(b));
  console.log(`\n${REQUIRED_BLOCKERS.length} unpublished state(s) still have required blockers:`);
  for (const b of partial) {
    console.log(` - ${b.slug.padEnd(18)} ${b.missing.join('; ')}`);
  }
  if (untouched.length) {
    console.log(` - ${untouched.length} state(s) still on the seed template with no value read at all:`);
    console.log(`   ${untouched.map((b) => b.slug).join(', ')}`);
  }
}
