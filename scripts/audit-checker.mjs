// Verifies the client checker's real logic (public/js/checker.js) against the stored data,
// so the shipped browser behaviour is checked rather than a re-implementation of it.
// The IIFE is loaded with a stubbed DOM/fetch; the pure functions are then invoked directly.
import fs from 'node:fs';

const states = JSON.parse(fs.readFileSync('src/data/states.json', 'utf8'));
const source = fs.readFileSync('public/js/checker.js', 'utf8');

function extract(name) {
  const start = source.indexOf(`function ${name}(`);
  if (start === -1) throw new Error(`${name} not found in checker.js`);
  let depth = 0;
  for (let i = source.indexOf('{', start); i < source.length; i++) {
    if (source[i] === '{') depth++;
    else if (source[i] === '}') {
      depth--;
      if (depth === 0) return source.slice(start, i + 1);
    }
  }
  throw new Error(`unbalanced braces for ${name}`);
}

const verdict = eval(`(${extract('verdict')})`);
const applyCondition = eval(`(${extract('applyCondition')})`);
const label = eval(`(${extract('label')})`);

const il = states.find((s) => s.slug === 'illinois');
// The user-facing labels are checked by tests/copy.test.mjs; here we only need the verdict
// tokens, so normalise away the label copy.
const plain = (v) => (v === 'LEGAL' ? 'LEGAL' : v === 'ILLEGAL' ? 'ILLEGAL' : v === 'CONDITIONAL' ? 'CONDITIONAL' : 'UNKNOWN');

const results = [];
for (const w of ['rear', 'backSide', 'frontSide', 'windshield']) {
  const r = il.sedan[w];
  let v = verdict(5, r.minVLT, null, r.maxReflectance);
  if (r.requiresCondition) v = applyCondition(v, true);
  results.push([`5% on ${w}`, label(v), !!r.requiresCondition]);
}

for (const [win, out, cond] of results) {
  console.log(`  ${win.padEnd(18)} -> ${out}${cond ? '  (requiresCondition)' : ''}`);
}

// Massachusetts: the §9D(4) OR rule through the client path.
const ma = states.find((s) => s.slug === 'massachusetts');
const mr = ma.sedan.rear;
const maCases = [
  ['MA 20% VLT, refl 30', verdict(20, mr.minVLT, 30, mr.maxReflectance)],
  ['MA 20% VLT, refl 36', verdict(20, mr.minVLT, 36, mr.maxReflectance)],
  ['MA 20% VLT, no refl', verdict(20, mr.minVLT, null, mr.maxReflectance)],
  ['MA 40% VLT, no refl', verdict(40, mr.minVLT, null, mr.maxReflectance)],
];
for (const [n, v] of maCases) console.log(`  ${n.padEnd(18)} -> ${label(v)}`);

// Compare against the verdict tokens rather than the label copy, so this audit does not
// break when the wording changes. tests/copy.test.mjs guards the wording itself.
const rear = plain(verdict(5, il.sedan.rear.minVLT, null, il.sedan.rear.maxReflectance));
const rearFinal = plain(applyCondition(rear, !!il.sedan.rear.requiresCondition));
const front = plain(verdict(5, il.sedan.frontSide.minVLT, null, il.sedan.frontSide.maxReflectance));

const checks = [
  ['IL rear 5% is CONDITIONAL, not LEGAL', rearFinal === 'CONDITIONAL', rearFinal],
  ['IL backSide 5% is CONDITIONAL', plain(applyCondition(plain(verdict(5, il.sedan.backSide.minVLT, null, il.sedan.backSide.maxReflectance)), true)) === 'CONDITIONAL', ''],
  ['IL front side 5% stays ILLEGAL', front === 'ILLEGAL', front],
  ['IL windshield 5% stays CONDITIONAL (strip rule)', plain(verdict(5, il.sedan.windshield.minVLT, null, null)) === 'CONDITIONAL', ''],
  ['MA 20%/refl 30 is LEGAL (OR satisfied)', maCases[0][1] === 'LEGAL', maCases[0][1]],
  ['MA 20%/refl 36 is ILLEGAL (both fail)', maCases[1][1] === 'ILLEGAL', maCases[1][1]],
  ['MA 20%/no refl is UNKNOWN (OR unresolved)', maCases[2][1] === 'UNKNOWN', maCases[2][1]],
  ['MA 40%/no refl is LEGAL (VLT satisfied)', maCases[3][1] === 'LEGAL', maCases[3][1]],
];
let ok = true;
console.log('');
for (const [name, pass, actual] of checks) {
  if (!pass) ok = false;
  console.log(`  ${pass ? 'OK  ' : 'FAIL'} ${name}${actual && !pass ? `  (got ${actual})` : ''}`);
}
console.log(ok ? '\nclient checker behaves as required' : '\nUNEXPECTED client behaviour');
process.exit(ok ? 0 : 1);
