import { NextResponse } from "next/server";
import { memoryGraph } from "@/adapters/falkordb";
import { eventStream } from "@/adapters/laserdata";
import { guildAgent, guildAgentIsReal } from "@/adapters/guildai";
import { DIRECT_OBSERVATION_CONFIDENCE } from "@/lib/engine/confidence";
import { createInitialSnapshot } from "@/data/scenario";

export const runtime = "nodejs";

export async function POST() {
  const lena = createInitialSnapshot().npcs.lena;

  const [theftResult, stream, guildDecision] = await Promise.all([
    memoryGraph.recordTheftAndDeriveKaelBelief(DIRECT_OBSERVATION_CONFIDENCE).catch((err) => {
      console.error("[falkordb] theft-witnessed failed:", err);
      return undefined;
    }),
    eventStream.publishEvent({
      type: "item_stolen",
      summary: "Player steals medicine from Lena's clinic.",
      timestamp: Date.now(),
      actor: "player",
      locationId: "clinic",
    }),
    guildAgent.decideLenaReport({
      trustInPlayer: lena.trustInPlayer,
      priorGoodwillMemory: "The player helped me gather rare herbs.",
      currentEmotion: "angry",
    }),
  ]);

  const guild = { decision: guildDecision, real: guildAgentIsReal };

  if (theftResult === undefined) {
    return NextResponse.json({ ok: false, real: memoryGraph.isReal, result: null, stream, guild });
  }
  if (theftResult === null) {
    return NextResponse.json({ ok: true, real: false, result: null, stream, guild });
  }
  return NextResponse.json({ ok: true, real: memoryGraph.isReal, result: theftResult, stream, guild });
}
