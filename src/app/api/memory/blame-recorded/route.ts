import { NextResponse } from "next/server";
import { memoryGraph } from "@/adapters/falkordb";
import { eventStream } from "@/adapters/laserdata";
import {
  DIRECT_OBSERVATION_CONFIDENCE,
  RUMOR_BASE_CONFIDENCE,
  reportedConfidence,
} from "@/lib/engine/confidence";
import { createInitialSnapshot } from "@/data/scenario";

export const runtime = "nodejs";

export async function POST() {
  const kael = createInitialSnapshot().npcs.kael;
  const miraDenialConfidence = reportedConfidence(
    kael.trustInNpcs.mira ?? 50,
    DIRECT_OBSERVATION_CONFIDENCE
  );

  const [blameOk, stream] = await Promise.all([
    memoryGraph
      .recordBlame({ miraDenialConfidence, rumorConfidence: RUMOR_BASE_CONFIDENCE })
      .then(
        () => true,
        (err) => {
          console.error("[falkordb] blame-recorded failed:", err);
          return false;
        }
      ),
    eventStream.publishEvent({
      type: "rumor_spread",
      summary: "Player blames Mira; Rowan spreads a distorted rumor.",
      timestamp: Date.now(),
      actor: "rowan",
      locationId: "tavern",
    }),
  ]);

  return NextResponse.json({ ok: blameOk, real: memoryGraph.isReal, stream });
}
