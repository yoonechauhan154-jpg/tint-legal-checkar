// Draft states are skipped by validate:data, so guard verified IL/MA data here too.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  containsTodo,
  showIfVerified,
  visibleFields,
  OPTIONAL_TODO_FIELDS,
  unresolvedOptionalFields,
} from '../src/lib/visibility.ts';

const states = JSON.parse(readFileSync(new URL('../src/data/states.json', import.meta.url), 'utf8'));
const illinois = states.find((state) => state.slug === 'illinois');
const massachusetts = states.find((state) => state.slug === 'massachusetts');

function faqAnswer(state, question) {
  const faq = state.faqs.find(({ q }) => q === question);
  assert.ok(faq, `Missing FAQ: ${question}`);
  return faq.a;
}

test('Illinois permits any rear darkness with untreated front sides and compliant mirrors', () => {
  for (const vehicle of ['sedan', 'suvVan']) {
    for (const window of ['backSide', 'rear']) {
      const rule = illinois[vehicle][window];
      assert.equal(rule.minVLT, 0, `illinois.${vehicle}.${window}.minVLT`);
      assert.equal(rule.allowedTop, 'N/A');
      assert.match(rule.notes, /any darkness/i);
      assert.match(rule.notes, /only when no window treatment is applied to the front-side windows/i);
      assert.match(rule.notes, /With front-side tint.*\(a-5\)/);
      assert.match(rule.notes, /side mirrors on both sides/i);
      assert.match(rule.notes, /12-503\(b\)/);
      assert.match(rule.notes, /\(b-5\).*Section 12-502/);
    }
  }
  assert.ok(illinois.sources.some(({ url }) => url === 'https://www.ilga.gov/Legislation/publicacts/view/096-1056'));
  assert.doesNotMatch(illinois.notes, /truncated|re-read/i);
  assert.match(illinois.notes, /only when no window treatment is applied to the front-side windows/i);
  assert.match(faqAnswer(illinois, 'What is the legal tint limit in Illinois?'), /any darkness.*untreated front-side windows.*side mirrors on both sides/i);
  assert.doesNotMatch(faqAnswer(illinois, 'Is 35% tint legal in Illinois?'), /otherwise 50%\+ is required/i);
});

test('Illinois records no rear reflectance limit or color list in 12-503', () => {
  assert.equal(illinois.reflectivity.back, 'No limit stated in 12-503');
  assert.deepEqual(illinois.prohibitedColors, []);
  assert.equal(illinois.published, true);
  // The current consolidated text carries its own P.A. citation line.
  assert.ok(
    illinois.sources.some(({ title }) => /P\.A\. 102-111.*103-32, eff\. 1-1-24/.test(title)),
    'expected the current P.A. 102-111 / 103-32 citation in the Illinois sources',
  );
  // (b) permits screens/decorative applications; do not read it as blanket film permission.
  assert.match(illinois.notes, /perforated window screen or other decorative window application/);
  assert.match(illinois.notes, /states no rear transmittance minimum/);
});

test('Massachusetts records the explicit statutory reflectance clause and no named colors', () => {
  for (const window of ['front', 'back']) {
    assert.match(massachusetts.reflectivity[window], /§9D\(4\)/);
    assert.match(massachusetts.reflectivity[window], /reflectance of not more than 35% or visible light transmittance of not less than 35%/);
    assert.doesNotMatch(massachusetts.reflectivity[window], /TODO_VERIFY|no separate reflectivity/i);
  }
  // §9D names no color, but it delegates rulemaking to the registrar, so the field stays
  // TODO_VERIFY rather than being recorded as a verified empty list.
  assert.equal(massachusetts.prohibitedColors.length, 1);
  assert.match(massachusetts.prohibitedColors[0], /TODO_VERIFY/);
  assert.equal(containsTodo(massachusetts.prohibitedColors), true);
  assert.equal(showIfVerified(massachusetts.prohibitedColors), false);
  assert.match(massachusetts.notes, /no color name or color-prohibition clause/i);
  assert.match(massachusetts.notes, /prohibited-colors field stays unresolved pending 540 CMR/i);
  // The notes must not embed the TODO marker itself, or the field would hide itself.
  assert.doesNotMatch(massachusetts.notes, /TODO_VERIFY/);
  assert.match(massachusetts.notes, /§9D\(8\).*medical advisory board.*c\.90 s\.8C/is);
  assert.ok(massachusetts.sources.some(({ url }) => url === 'https://malegislature.gov/Laws/GeneralLaws/PartI/TitleXIV/Chapter90/Section9D'));
});

test('Massachusetts retains 35% side/rear VLT and strip-only windshield rules', () => {
  for (const vehicle of ['sedan', 'suvVan']) {
    for (const window of ['frontSide', 'backSide', 'rear']) {
      assert.equal(massachusetts[vehicle][window].minVLT, 35);
    }
    assert.equal(massachusetts[vehicle].windshield.minVLT, 100);
    assert.match(massachusetts[vehicle].windshield.allowedTop, /6 inches.*AS-1.*whichever is higher/i);
    for (const window of ['frontSide', 'backSide', 'rear']) assert.equal(massachusetts[vehicle][window].maxReflectance, 35);
    assert.match(massachusetts[vehicle].rear.notes, /two outside rearview mirrors/i);
  }
});

test('Massachusetts FAQs use verified limits, strip placement, and medical exemption process', () => {
  assert.equal(massachusetts.faqs.length, 7);
  for (const { q, a } of massachusetts.faqs) {
    assert.ok(q.length > 0 && a.length > 0);
    assert.doesNotMatch(a, /TODO_VERIFY|truncated|not published yet/i);
  }
  assert.match(faqAnswer(massachusetts, 'What is the legal tint limit in Massachusetts?'), /35%.*OR.*reflectance/i);
  for (const shade of [5, 20]) {
    const answer = faqAnswer(massachusetts, `Is ${shade}% tint legal in Massachusetts?`);
    assert.match(answer, new RegExp(`${shade}% VLT reading alone is below the 35% minimum`, 'i'));
    assert.match(answer, /reflectance is measured at no more than 35%/i);
  }
  assert.match(faqAnswer(massachusetts, 'Is 35% tint legal in Massachusetts?'), /^Yes\b.*35%.*OR.*reflectance/i);
  assert.match(faqAnswer(massachusetts, 'What is the Massachusetts front windshield tint rule?'), /6 inches.*AS-1.*whichever is higher/i);
  // The stored process is TODO_VERIFY while §9D(8) and the RMV waiver route are unreconciled,
  // so the page hides it. The FAQ may still describe the routes, but must not assert one.
  assert.equal(containsTodo(massachusetts.medicalExemption.process), true,
    'process must stay TODO_VERIFY until §9D(8)/s.8C and the RMV waiver route are reconciled');
  assert.match(massachusetts.medicalExemption.notes, /medical advisory board under s\.8C/i);
  assert.match(massachusetts.medicalExemption.notes, /Until the two are reconciled we do not state a process/i);
  const medicalAnswer = faqAnswer(massachusetts, 'Does Massachusetts allow medical exemption for window tint?');
  assert.match(medicalAnswer, /medical advisory board/i);
  assert.match(medicalAnswer, /not windshield tint below the AS-1 line/);
  assert.match(medicalAnswer, /January 16, 2025.*updated registration/);
  assert.doesNotMatch(medicalAnswer, /MassDOT\/RMV.*form.*physician/i,
    'the page must not present the RMV form as the settled process while the conflict is open');
  assert.ok(massachusetts.sources.some(({ url }) => url === 'https://www.mass.gov/how-to/apply-for-a-tinted-glass-waiver-for-your-vehicle'));
  assert.match(faqAnswer(massachusetts, 'What is the Massachusetts window tint ticket fine?'), /\$250.*90.day/i);
  assert.ok(massachusetts.sources.some(({ url }) => url === 'https://www.Cambridgema.gov/-/media/Files/licensecommission/Hackney/Advisories/Memo_WindowTinting_Updated.pdf'));
});

test('Illinois is published and its rear windows are conditional, not plain legal', () => {
  assert.equal(illinois.published, true);
  assert.match(illinois.lastVerified, /^\d{4}-\d{2}-\d{2}$/);
  for (const vehicle of ['sedan', 'suvVan']) {
    for (const window of ['rear', 'backSide']) {
      const rule = illinois[vehicle][window];
      assert.equal(rule.requiresCondition, true, `${vehicle}.${window} must require the mirror condition`);
      assert.match(rule.condition, /side mirror on each side/i, `${vehicle}.${window} must name the (b-5) mirrors`);
      assert.match(rule.condition, /12-502/);
    }
    // Front sides have their own (a-5) numeric conditions and are NOT mirror-gated.
    assert.notEqual(illinois[vehicle].frontSide.requiresCondition, true);
  }
  // The (b) decorative-application caveat stays visible in the notes.
  assert.match(illinois.notes, /perforated window screen or other decorative window application/);
});

test('§9D(4) is an OR rule, so the stored MA rules must expose both limits', () => {
  // Guards against a future edit dropping maxReflectance and silently collapsing the
  // dual test into a VLT-only rule.
  for (const vehicle of ['sedan', 'suvVan']) {
    for (const window of ['frontSide', 'backSide', 'rear']) {
      const rule = massachusetts[vehicle][window];
      assert.equal(typeof rule.maxReflectance, 'number', `${vehicle}.${window} lost maxReflectance`);
      assert.equal(rule.maxReflectance, 35);
      assert.equal(rule.minVLT, 35);
    }
  }
});

test('visibility helper gates every optional field', () => {
  // Massachusetts: inspectionNotes, prohibitedColors and medicalExemption.process are unresolved.
  const vis = visibleFields(massachusetts);
  assert.equal(vis.prohibitedColors, false, 'prohibitedColors must be hidden');
  assert.equal(vis.inspectionNotes, false, 'inspectionNotes must be hidden');
  assert.equal(vis['medicalExemption.process'], false,
    'the §9D(8) vs RMV-waiver process conflict must stay hidden, not printed');
  assert.equal(vis.ticketFine, true);
  assert.equal(vis['reflectivity.front'], true);
  assert.equal(vis['reflectivity.back'], true);
  assert.equal(vis.notes, true);
  assert.equal(vis['medicalExemption.notes'], true);
  // Illinois has no unresolved optional field left after the 12-503 re-read.
  assert.deepEqual(unresolvedOptionalFields(illinois), []);
  for (const field of OPTIONAL_TODO_FIELDS) {
    assert.equal(typeof visibleFields(illinois)[field], 'boolean', `missing visibility flag: ${field}`);
  }
});

test('containsTodo treats a resolved empty list as verified', () => {
  assert.equal(containsTodo([]), false, 'an empty prohibitedColors list is a real finding, not a TODO');
  assert.equal(showIfVerified([]), true);
  assert.equal(containsTodo(['red', 'amber']), false);
  assert.equal(containsTodo(['TODO_VERIFY: check 540 CMR']), true);
  assert.equal(containsTodo(undefined), false);
  assert.equal(containsTodo(null), false);
});
