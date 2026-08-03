import "server-only";
import { getLaser } from "@/adapters/laserdata/client";
import type { EventStreamAdapter, PublishableEvent, PublishResult } from "@/adapters/laserdata/types";

const STREAM = "echotown";
const TOPIC = "events";

export const realAdapter: EventStreamAdapter = {
  async publishEvent(event: PublishableEvent): Promise<PublishResult> {
    try {
      const laser = await getLaser();
      const topic = laser.stream(STREAM).topic(TOPIC);
      await topic.ensure(1);
      await topic.publish().json(event).send();
      return { ok: true, real: true };
    } catch (err) {
      console.error("[laserdata] publish failed:", err instanceof Error ? err.message : err);
      return { ok: false, real: true };
    }
  },
};
