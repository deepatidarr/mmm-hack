import "server-only";
import type { GuildAgentAdapter } from "@/adapters/guildai/types";

/** No-op stand-in used when Guild.ai isn't configured, or whenever the
 * real call fails/times out — the caller always falls back to the local
 * deterministic engine (src/lib/gameReducer.ts). */
export const mockAdapter: GuildAgentAdapter = {
  async decideLenaReport() {
    return null;
  },
};
