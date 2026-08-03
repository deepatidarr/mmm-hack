import type { NpcId } from "@/types/game";

export interface NpcSeed {
  id: NpcId;
  name: string;
  role: string;
  trustInPlayer: number;
  trustInNpcs: Partial<Record<NpcId, number>>;
}

export interface TheftWitnessResult {
  /** Kael's belief confidence, derived from a live multi-hop graph query:
   *  (Kael)-[:TRUSTS]->(Lena)-[:REMEMBERS]->(Memory)-[:ABOUT]->(Player) */
  kaelConfidence: number;
  trustUsed: number;
}

/**
 * Server-only interface — implementations hold a live socket connection
 * (or, for the mock, none at all) and must never be imported into client
 * components. Two implementations exist: a real FalkorDB-backed adapter
 * and a mock that no-ops writes and returns null for reads, so the caller
 * always has a deterministic local fallback to fall back on.
 */
export interface MemoryGraphAdapter {
  readonly isReal: boolean;

  seedScenario(npcs: NpcSeed[]): Promise<void>;

  /** Writes Lena's direct-observation memory of the theft, then runs the
   * multi-hop query that derives Kael's belief confidence from it. */
  recordTheftAndDeriveKaelBelief(directObservationConfidence: number): Promise<TheftWitnessResult | null>;

  recordBlame(params: {
    miraDenialConfidence: number;
    rumorConfidence: number;
  }): Promise<void>;

  recordResolution(params: {
    medicineReturned: boolean;
    apologized: boolean;
  }): Promise<void>;
}
