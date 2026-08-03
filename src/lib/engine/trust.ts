/**
 * Trust and emotional state change incrementally, per named rules rather
 * than magic numbers scattered through narrative code (spec section 18).
 */
export const TRUST_DELTA = {
  witnessedTheft: -20,
  falseBlame: -25,
  medicineReturned: 10,
  sincereApology: 10,
  resolvedLeniently: 5,
} as const;

/** A salient prior positive memory softens an otherwise harsh trust hit. */
export const PRIOR_GOODWILL_DAMPENING = 0.6;

export function adjustTrust(current: number, delta: number): number {
  return Math.max(0, Math.min(100, Math.round(current + delta)));
}
