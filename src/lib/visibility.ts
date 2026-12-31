// Single source of truth for which fields may stay unresolved on a published page
// and for how templates decide to hide them.
//
// Why this exists: an unpublished state must never be guessed at, but a *published*
// state may legitimately have fields we have not verified yet (a fine amount, an
// inspection practice, a colour list). The rule is therefore not "no TODO_VERIFY on
// published pages" but "no TODO_VERIFY is ever *printed* on a published page".
//
// Adding a field here is a deliberate act: scripts/validate-data.mjs fails if a
// template stops routing that field through showIfVerified(), and fails if a
// published state holds a TODO_VERIFY in a field that is NOT listed here.

import type { StateTintLaw } from './schema';

export const TODO = 'TODO_VERIFY';

/** True when a value is, or contains, an unresolved marker. Handles arrays. */
export function containsTodo(value: unknown): boolean {
  if (value === TODO) return true;
  if (Array.isArray(value)) return value.some(containsTodo);
  return typeof value === 'string' && value.includes(TODO);
}

/**
 * Fields that may hold TODO_VERIFY on a `published: true` state.
 * Every one of these MUST be rendered through showIfVerified() in templates.
 * Dotted paths are read with getPath().
 */
export const OPTIONAL_TODO_FIELDS = [
  'ticketFine',
  'inspectionNotes',
  'medicalExemption.process',
  'medicalExemption.notes',
  'notes',
  'reflectivity.front',
  'reflectivity.back',
  'prohibitedColors',
] as const;

export type OptionalTodoField = (typeof OPTIONAL_TODO_FIELDS)[number];

/** Read a dotted path off a state, e.g. getPath(s, 'reflectivity.back'). */
export function getPath(state: StateTintLaw, path: string): unknown {
  return path.split('.').reduce<unknown>((acc, key) => {
    if (acc === null || acc === undefined || typeof acc !== 'object') return undefined;
    return (acc as Record<string, unknown>)[key];
  }, state);
}

/** Template guard: true when the value is verified and safe to print. */
export function showIfVerified(value: unknown): boolean {
  return !containsTodo(value);
}

/** True when this optional field is still unresolved for the given state. */
export function isUnresolved(state: StateTintLaw, path: OptionalTodoField): boolean {
  return containsTodo(getPath(state, path));
}

/**
 * The show/hide decisions for the state page, keyed by the field they gate.
 * Returning one object (instead of ad-hoc booleans per page) is what lets the
 * validator assert that every optional field is actually covered.
 */
export function visibleFields(state: StateTintLaw): Record<OptionalTodoField, boolean> {
  return Object.fromEntries(
    OPTIONAL_TODO_FIELDS.map((path) => [path, showIfVerified(getPath(state, path))]),
  ) as Record<OptionalTodoField, boolean>;
}

/** Optional fields still unresolved for a state, for reporting. */
export function unresolvedOptionalFields(state: StateTintLaw): OptionalTodoField[] {
  return OPTIONAL_TODO_FIELDS.filter((path) => isUnresolved(state, path));
}
