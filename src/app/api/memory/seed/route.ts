import { NextResponse } from "next/server";
import { memoryGraph } from "@/adapters/falkordb";
import { eventStream } from "@/adapters/laserdata";
import { createInitialSnapshot } from "@/data/scenario";
import type { NpcSeed } from "@/adapters/falkordb/types";

export const runtime = "nodejs";

export async function POST() {
  const npcs: NpcSeed[] = Object.values(createInitialSnapshot().npcs).map((npc) => ({
    id: npc.id,
    name: npc.name,
    role: npc.role,
    trustInPlayer: npc.trustInPlayer,
    trustInNpcs: npc.trustInNpcs,
  }));

  // FalkorDB and LaserData are independent external calls — run concurrently
  // rather than paying their latencies sequentially.
  const [seedResult, stream] = await Promise.all([
    memoryGraph.seedScenario(npcs).then(
      () => ({ ok: true as const }),
      (err) => {
        console.error("[falkordb] seed failed:", err);
        return { ok: false as const };
      }
    ),
    eventStream.publishEvent({
      type: "game_started",
      summary: "The player arrives in the village square.",
      timestamp: Date.now(),
    }),
  ]);

  return NextResponse.json({ ok: seedResult.ok, real: memoryGraph.isReal, stream });
}
