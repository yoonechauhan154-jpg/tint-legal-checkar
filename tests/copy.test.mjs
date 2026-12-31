// Copy and legal-posture guard. A verdict is a comparison against a published figure, so the
// site must not present it as a legal opinion or a promise. These rules fail on overclaiming
// language, and on the required independence/not-advice disclaimer going missing.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const root = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const read = (p) => readFileSync(join(root, p), 'utf8');

const checker = read('public/js/checker.js');
const site = read('src/lib/site.ts');
const base = read('src/layouts/Base.astro');

/**
 * Phrases that assert legality more strongly than a comparison against a published figure.
 * The bare word "guarantee" is handled separately by NEGATED_GUARANTEE, because the correct
 * copy has to say "not a guarantee" in order to disclaim it.
 */
const OVERCLAIM = [
  /\bwe guarantee\b/i,
  /\bguaranteed (legal|compliant|to be)\b/i,
  /\b100% legal\b/i,
  /\balways legal\b/i,
  /\bcertain to be legal\b/i,
  /\bno risk of (a )?(ticket|citation|fine)\b/i,
  /\bproof of legality\b/i,
  /\bfully (legal|compliant)\b/i,
];

/**
 * "Guarantee" is only acceptable when the sentence is denying it. A window of a few words
 * before the match must contain a negator, otherwise it reads as a promise.
 */
const NEGATORS = /\b(not|no|never|cannot|can't|without|nothing|nobody|isn't|aren't|does not|do not|neither)\b/i;
const GUARANTEE_WORD = /\bguarantee(s|d)?\b/gi;   // global: matchAll requires /g
const HAS_GUARANTEE_WORD = /\bguarantee(s|d)?\b/i; // test-only form

function isDisclaiming(line) {
  for (const m of line.matchAll(GUARANTEE_WORD)) {
    const before = line.slice(Math.max(0, m.index - 60), m.index);
    if (!NEGATORS.test(before)) return false;
  }
  return true;
}

/** "cannot be cited" is only allowed as the thing the reader must NOT infer. */
function isInvertingCited(line) {
  return /\b(never|not|do not|don't|never as)\b/i.test(line.slice(0, 120));
}

/** Text the user sees, as opposed to internal identifiers. */
const USER_FACING = [
  'public/js/checker.js',
  'src/components/Checker.astro',
  'src/components/LimitsTable.astro',
  'src/lib/site.ts',
  'src/layouts/Base.astro',
  'src/pages/index.astro',
  'src/pages/about/index.astro',
  'src/pages/privacy/index.astro',
  'src/pages/terms/index.astro',
  'src/pages/disclaimer/index.astro',
  'src/pages/contact/index.astro',
  'src/pages/window-tint-laws/index.astro',
  'src/pages/window-tint-laws/[slug].astro',
  'src/pages/tint-percentage/[pct].astro',
  'src/pages/medical-exemption-window-tint/index.astro',
  'src/pages/window-tint-ticket-fine/index.astro',
  'src/pages/windshield-tint-strip-laws/index.astro',
  'src/pages/compare/index.astro',
  'src/lib/states.ts',
];

/**
 * Comments explain the rule to maintainers and are never shown to a visitor, so they are
 * stripped before scanning. A stray "guaranteed" inside a comment must not fail the build,
 * but it must still fail if it appears in shipped copy.
 */
function stripComments(src) {
  return src
    .replace(/\/\*[\s\S]*?\*\//g, ' ')       // block comments
    .replace(/(^|[^:])\/\/[^\n]*/g, '$1')   // line comments, keeping the http:// case alive
    .split('\n');
}

test('no user-facing text overclaims the verdict', () => {
  const offenders = [];
  for (const file of USER_FACING) {
    stripComments(read(file)).forEach((line, i) => {
      const text = line.trim();
      if (!text) return;
      for (const re of OVERCLAIM) {
        if (re.test(line)) offenders.push(`${file}:${i + 1} ${re} → ${text.slice(0, 90)}`);
      }
      if (HAS_GUARANTEE_WORD.test(line) && !isDisclaiming(line)) {
        offenders.push(`${file}:${i + 1} "guarantee" not used as a disclaimer → ${text.slice(0, 90)}`);
      }
      if (/\bcannot be (cited|ticketed)\b/i.test(line) && !isInvertingCited(line)) {
        offenders.push(`${file}:${i + 1} "cannot be cited" must be presented as what NOT to infer`);
      }
    });
  }
  assert.deepEqual(offenders, [], `overclaiming copy:\n  ${offenders.join('\n  ')}`);
});

test('the verdict labels compare against the stated limit, not a verdict of legality', () => {
  // The internal tokens stay LEGAL/ILLEGAL; only the words shown to a visitor change.
  assert.match(checker, /MEETS THE STATED LIMIT/);
  assert.match(checker, /BELOW THE STATED LIMIT/);
  assert.match(checker, /CONDITIONS APPLY/);
  assert.doesNotMatch(checker, /'✅ LEGAL'/, 'the bare word LEGAL must not be shown to visitors');
  assert.doesNotMatch(checker, /'⛔ ILLEGAL'/, 'the bare word ILLEGAL must not be shown to visitors');
  // The internal verdict computation is unchanged.
  assert.match(checker, /return 'LEGAL'/);
  assert.match(checker, /return 'ILLEGAL'/);
});

test('the checker states that a verdict is not advice and not a guarantee', () => {
  assert.match(checker, /not a guarantee/i);
  assert.match(checker, /not legal advice/i);
  assert.match(checker, /compares your reading with the limit on record/i);
});

test('the independence disclaimer is present verbatim in site config and footer', () => {
  const required = 'independent informational site, not affiliated with any government agency. Not legal advice. Verify with your state';
  assert.ok(site.includes(required), 'DISCLAIMER_TEXT must carry the independence + not-advice wording');
  assert.ok(base.includes('independent informational site, not affiliated with any government agency'),
    'the footer must repeat the independence line');
  assert.ok(base.includes("Verify with your state's DMV or statute"), 'the footer must name the DMV/statute check');
});

test('the disclaimer page explains what "meets the stated limit" means', () => {
  const d = read('src/pages/disclaimer/index.astro');
  assert.match(d, /meets the stated limit/i);
  assert.match(d, /not a legal opinion/i);
  assert.match(d, /not a guarantee/i);
  assert.match(d, /never as “this cannot be cited”/);
});

test('every built page carries the disclaimer and the footer independence line', () => {
  if (!existsSync(join(root, 'dist'))) return;
  const offenders = [];
  const walk = (d) => {
    for (const e of readdirSync(d, { withFileTypes: true })) {
      const p = join(d, e.name);
      if (e.isDirectory()) { walk(p); continue; }
      if (!e.name.endsWith('.html')) continue;
      const html = readFileSync(p, 'utf8');
      const rel = p.slice(join(root, 'dist').length + 1);
      if (!html.includes('not affiliated with any government agency')) offenders.push(`${rel}: no independence line`);
      if (!html.includes('Not legal advice')) offenders.push(`${rel}: no not-advice text`);
      if (!html.includes('not a guarantee') && /verdict/i.test(html)) offenders.push(`${rel}: verdict shown without a not-a-guarantee note`);
    }
  };
  walk(join(root, 'dist'));
  assert.deepEqual(offenders, [], `disclaimer coverage problems:\n  ${offenders.join('\n  ')}`);
});

test('the checker labels rendered in the build do not overclaim', () => {
  // The label function lives in the client bundle, so check the shipped asset too.
  if (!existsSync(join(root, 'dist', 'js', 'checker.js'))) return;
  const shipped = readFileSync(join(root, 'dist', 'js', 'checker.js'), 'utf8');
  for (const re of OVERCLAIM) {
    assert.doesNotMatch(shipped, re, `shipped checker.js must not contain ${re}`);
  }
  for (const line of stripComments(shipped)) {
    if (!line.trim()) continue;
    if (HAS_GUARANTEE_WORD.test(line)) {
      assert.ok(isDisclaiming(line), `shipped checker.js uses "guarantee" as a promise: ${line.trim().slice(0, 90)}`);
    }
  }
  assert.ok(shipped.includes('MEETS THE STATED LIMIT'));
  assert.ok(shipped.includes('not a guarantee'));
});
