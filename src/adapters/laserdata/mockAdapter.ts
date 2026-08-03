import "server-only";
import type { EventStreamAdapter } from "@/adapters/laserdata/types";

/** No-op stand-in used when LASER_CONNECTION_STRING isn't configured, or
 * as the honest result whenever the real adapter is configured but the
 * live publish attempt fails (see client.ts for the known upstream cause). */
export const mockAdapter: EventStreamAdapter = {
  async publishEvent() {
    return { ok: true, real: false };
  },
};
