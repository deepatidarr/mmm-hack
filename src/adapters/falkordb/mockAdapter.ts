import "server-only";
import type { MemoryGraphAdapter } from "@/adapters/falkordb/types";

/**
 * No-op stand-in used when FalkorDB env vars aren't configured. Writes are
 * discarded; the theft-belief read returns null so the caller always falls
 * back to the local deterministic engine (src/lib/engine/confidence.ts).
 * This keeps the game fully playable with zero external dependencies.
 */
export const mockAdapter: MemoryGraphAdapter = {
  isReal: false,
  async seedScenario() {},
  async recordTheftAndDeriveKaelBelief() {
    return null;
  },
  async recordBlame() {},
  async recordResolution() {},
};
