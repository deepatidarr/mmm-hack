import { NextResponse } from "next/server";
import { memoryGraph } from "@/adapters/falkordb";
import { eventStream } from "@/adapters/laserdata";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const medicineReturned = Boolean(body?.medicineReturned);
  const apologized = Boolean(body?.apologized);

  const [resolutionOk, stream] = await Promise.all([
    memoryGraph.recordResolution({ medicineReturned, apologized }).then(
      () => true,
      (err) => {
        console.error("[falkordb] resolution failed:", err);
        return false;
      }
    ),
    eventStream.publishEvent({
      type: "world_action_executed",
      summary: "Player returns the medicine and apologizes; village reconsiders.",
      timestamp: Date.now(),
      actor: "player",
    }),
  ]);

  return NextResponse.json({ ok: resolutionOk, real: memoryGraph.isReal, stream });
}
