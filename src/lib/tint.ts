// Pure verdict logic — no DOM. Unit-tested in /tests/verdict.test.mjs
// VLT convention: higher % = lighter / more light passes. Lower % = darker.
//
// SPECIAL VALUE 100 = "no aftermarket film permitted on this window"
// (used for strip-only windshields where the statute prohibits film below the
// AS-1 line / top N inches and states no full-window VLT). Never a guessed law
// value — it encodes a film prohibition documented in the state's notes.

export type Verdict = 'LEGAL' | 'ILLEGAL' | 'CONDITIONAL' | 'UNKNOWN';

/**
 * Single-window verdict.
 * @param userVLT user's film VLT (0-100, higher = lighter)
 * @param minVLT legal minimum VLT (higher = stricter). null = unknown. 100 = film prohibited (strip-only).
 * @param userReflectance optional measured total visible-light reflectance percentage
 * @param maxReflectance optional maximum; when present, VLT OR reflectance can satisfy the rule
 */
export function verdictForWindow(
  userVLT: number | null,
  minVLT: number | null | undefined,
  userReflectance: number | null = null,
  maxReflectance: number | null | undefined = null,
  /**
   * When true, a window that is legal on its numbers alone is downgraded to CONDITIONAL
   * because a second, separate requirement must also be met — e.g. Illinois 12-503(b),
   * where rear darkness is permitted only if the vehicle carries a side mirror on each
   * side in conformance with Section 12-502 (subsection (b-5)). Without this the checker
   * would print a bare "LEGAL" for a window that is legal only while the mirrors are fitted.
   */
  requiresCondition: boolean = false,
): Verdict {
  return applyCondition(verdictFromNumbers(userVLT, minVLT, userReflectance, maxReflectance), requiresCondition);
}

/** The numeric half of the verdict, before any documented extra condition is applied. */
function verdictFromNumbers(
  userVLT: number | null,
  minVLT: number | null | undefined,
  userReflectance: number | null,
  maxReflectance: number | null | undefined,
): Verdict {
  const hasVLT = typeof userVLT === 'number' && Number.isFinite(userVLT);
  const hasReflectance = typeof userReflectance === 'number' && Number.isFinite(userReflectance);
  const hasVLTLimit = minVLT !== null && minVLT !== undefined;
  const hasReflectanceLimit = maxReflectance !== null && maxReflectance !== undefined && Number.isFinite(maxReflectance);
  if (!hasVLT && !hasReflectance) return 'UNKNOWN';
  if (!hasVLTLimit && !hasReflectanceLimit) return 'UNKNOWN';
  // Film below a windshield strip is still prohibited regardless of reflectance.
  if (hasVLTLimit && minVLT >= 100) return hasVLT && userVLT >= 100 ? 'LEGAL' : 'CONDITIONAL';
  if (hasVLTLimit && hasVLT && (minVLT <= 0 || userVLT >= minVLT)) return 'LEGAL';
  if (hasReflectanceLimit) {
    if (hasReflectance && userReflectance <= maxReflectance) return 'LEGAL';
    // An OR rule cannot fail until the alternate reflectance measurement is known.
    if (!hasReflectance) return 'UNKNOWN';
  }
  if (!hasVLTLimit || !hasVLT) return 'UNKNOWN';
  return 'ILLEGAL';
}

/**
 * Apply a documented extra condition to a computed verdict.
 * CONDITIONAL is preserved (it is already "legal with conditions"); an UNKNOWN or
 * ILLEGAL verdict is never softened by a condition.
 */
export function applyCondition(verdict: Verdict, hasCondition: boolean): Verdict {
  if (!hasCondition) return verdict;
  return verdict === 'LEGAL' ? 'CONDITIONAL' : verdict;
}

/** How far is the user from the limit? Positive = lighter than required (headroom), negative = darker (over-limit). */
export function vltDifference(userVLT: number, minVLT: number): number {
  return Math.round((userVLT - minVLT) * 10) / 10;
}

export function describeDifference(userVLT: number, minVLT: number | null): string {
  if (minVLT === null || minVLT === undefined) return 'No verified limit for this window yet.';
  if (minVLT >= 100) return 'No full-window film is permitted on this window — only the top strip described in the notes.';
  const diff = vltDifference(userVLT, minVLT);
  if (diff === 0) return 'Exactly at the legal limit.';
  if (diff > 0) return `${diff}% lighter (more legal headroom) than the ${minVLT}% minimum.`;
  return `${Math.abs(diff)}% darker than the ${minVLT}% minimum — likely illegal without an exemption.`;
}

/** Recommended (safe) film: round up to a common shade at or above the limit. */
export function recommendedFilm(minVLT: number | null): number | null {
  if (minVLT === null || minVLT === undefined) return null;
  if (minVLT >= 100) return 90; // film not permitted: lightest available if used as a legal strip
  if (minVLT <= 0) return 5; // any darkness allowed — darkest common film
  const common = [5, 15, 20, 30, 35, 40, 50, 70, 90];
  for (const c of common) {
    if (c >= minVLT) return c;
  }
  return 90;
}

export function isValidVLT(v: unknown): v is number {
  return typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= 100;
}

/** tint-percentage hub helper: is a given film shade legal in a state for front sides? */
export function isShadeLegalFront(shade: number, minVLT: number | null): boolean | null {
  if (minVLT === null || minVLT === undefined) return null;
  if (minVLT >= 100) return false; // no film allowed
  return shade >= minVLT;
}
