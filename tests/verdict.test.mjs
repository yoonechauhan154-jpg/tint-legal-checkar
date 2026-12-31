// Pure-function tests for verdict logic (node:test, no deps).
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  verdictForWindow, applyCondition, vltDifference, describeDifference, recommendedFilm, isValidVLT, isShadeLegalFront
} from '../src/lib/tint.ts';

test('LEGAL when user VLT >= minimum', () => {
  assert.equal(verdictForWindow(35, 35), 'LEGAL');
  assert.equal(verdictForWindow(50, 35), 'LEGAL');
});

test('Massachusetts VLT-or-reflectance rule', () => {
  assert.equal(verdictForWindow(35, 35, null, 35), 'LEGAL');
  assert.equal(verdictForWindow(20, 35, 35, 35), 'LEGAL');
  assert.equal(verdictForWindow(20, 35, 36, 35), 'ILLEGAL');
  assert.equal(verdictForWindow(20, 35, null, 35), 'UNKNOWN');
  assert.equal(verdictForWindow(null, 35, 35, 35), 'LEGAL');
});

test('a documented condition downgrades LEGAL to LEGAL WITH CONDITIONS', () => {
  // Illinois 12-503(b)/(b-5): rear darkness is legal on the numbers only while the vehicle
  // carries compliant side mirrors, so the checker must not print a bare LEGAL.
  assert.equal(applyCondition('LEGAL', true), 'CONDITIONAL');
  assert.equal(applyCondition('LEGAL', false), 'LEGAL');
  // A condition must never soften a failure or an unknown.
  assert.equal(applyCondition('ILLEGAL', true), 'ILLEGAL');
  assert.equal(applyCondition('UNKNOWN', true), 'UNKNOWN');
  // Already conditional stays conditional, not stacked.
  assert.equal(applyCondition('CONDITIONAL', true), 'CONDITIONAL');
});

test('requiresCondition is passed through verdictForWindow for the dual-condition path', () => {
  // Signature guard: the 5th parameter must reach the function, otherwise the mirror
  // condition would be silently dropped for states that also use maxReflectance.
  assert.equal(verdictForWindow(20, 35, 30, 35, true), 'CONDITIONAL', 'reflectance satisfied, mirrors missing');
  assert.equal(verdictForWindow(20, 35, 36, 35, true), 'ILLEGAL', 'a condition cannot rescue a real failure');
  assert.equal(verdictForWindow(20, 35, null, 35, true), 'UNKNOWN', 'unknown stays unknown');
  // A windshield strip rule (minVLT 100) is already CONDITIONAL and is not affected.
  assert.equal(verdictForWindow(5, 100, null, null, true), 'CONDITIONAL');
});

test('ILLEGAL when darker than minimum', () => {
  assert.equal(verdictForWindow(20, 35), 'ILLEGAL');
  assert.equal(verdictForWindow(5, 70), 'ILLEGAL');
});

test('UNKNOWN on null limit or null input', () => {
  assert.equal(verdictForWindow(35, null), 'UNKNOWN');
  assert.equal(verdictForWindow(null, 35), 'UNKNOWN');
  assert.equal(verdictForWindow(Number.NaN, 35), 'UNKNOWN');
});

test('minVLT <= 0 means any tint allowed', () => {
  assert.equal(verdictForWindow(5, 0), 'LEGAL');
  assert.equal(verdictForWindow(5, -1), 'LEGAL');
});

test('minVLT 100 means film prohibited (strip-only windshield)', () => {
  assert.equal(verdictForWindow(5, 100), 'CONDITIONAL');   // film exists -> depends on strip placement
  assert.equal(verdictForWindow(35, 100), 'CONDITIONAL');
  assert.equal(verdictForWindow(100, 100), 'LEGAL');       // no film at all
  assert.equal(verdictForWindow(5, 100, 20, 35), 'CONDITIONAL'); // reflectance does not override strip rule
});

test('difference sign convention', () => {
  assert.equal(vltDifference(20, 35), -15);
  assert.equal(vltDifference(50, 35), 15);
  assert.match(describeDifference(20, 35), /darker/);
  assert.match(describeDifference(50, 35), /lighter/);
  assert.match(describeDifference(35, null), /not yet verified|No verified/i);
});

test('recommendedFilm rounds up to common shade', () => {
  assert.equal(recommendedFilm(35), 35);
  assert.equal(recommendedFilm(32), 35);
  assert.equal(recommendedFilm(null), null);
  assert.equal(recommendedFilm(0), 5);
});

test('isValidVLT range', () => {
  assert.equal(isValidVLT(35), true);
  assert.equal(isValidVLT(-1), false);
  assert.equal(isValidVLT(101), false);
  assert.equal(isValidVLT('35'), false);
});

test('shade helper for percentage pages', () => {
  assert.equal(isShadeLegalFront(35, 35), true);
  assert.equal(isShadeLegalFront(20, 35), false);
  assert.equal(isShadeLegalFront(20, null), null);
});
