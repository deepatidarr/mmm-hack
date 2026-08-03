/**
 * Belief confidence model (spec section 17):
 *   direct observation      -> very high confidence
 *   report from trusted NPC -> high confidence
 *   report from moderately trusted NPC -> medium confidence
 *   tavern rumor            -> low confidence
 *   contradicted claim      -> confidence decreases
 *   supporting independent report -> confidence increases
 */

export const DIRECT_OBSERVATION_CONFIDENCE = 0.95;
export const RUMOR_BASE_CONFIDENCE = 0.3;

export type TrustTier = "high" | "medium" | "low";

export function trustTier(trust: number): TrustTier {
  if (trust >= 70) return "high";
  if (trust >= 40) return "medium";
  return "low";
}

const REPORT_MULTIPLIER: Record<TrustTier, number> = {
  high: 0.85,
  medium: 0.6,
  low: 0.3,
};

/**
 * Confidence an NPC places in a claim reported by another NPC: scaled by
 * how much they trust the source and how confident the source itself is.
 * This is the "Kael trusts Lena -> Lena witnessed the theft -> Kael
 * partially believes it" chain, expressed as a number instead of prose.
 */
export function reportedConfidence(trustInSource: number, sourceConfidence: number): number {
  return round2(REPORT_MULTIPLIER[trustTier(trustInSource)] * sourceConfidence);
}

export function contradict(confidence: number): number {
  return round2(confidence * 0.6);
}

export function corroborate(confidence: number): number {
  return round2(Math.min(1, confidence + 0.15));
}

/** Low confidence -> ask questions; medium -> monitor/warn; high -> direct action. */
export const CONFIDENCE_THRESHOLDS = {
  actDirectly: 0.65,
  warn: 0.4,
};

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}
