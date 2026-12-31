// Verdict for the Massachusetts §9D(4) dual test and the shared field-visibility rule.
// Pure functions only — no DOM. `verdictForWindow` is unit-tested in verdict.test.mjs.
export {
  verdictForWindow,
  vltDifference,
  describeDifference,
  recommendedFilm,
  isValidVLT,
  isShadeLegalFront,
} from './tint';

export {
  TODO,
  OPTIONAL_TODO_FIELDS,
  containsTodo,
  getPath,
  showIfVerified,
  isUnresolved,
  visibleFields,
  unresolvedOptionalFields,
} from './visibility';
