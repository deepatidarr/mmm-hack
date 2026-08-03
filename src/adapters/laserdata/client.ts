import "server-only";
import { Laser } from "@laserdata/laser-sdk";

export function isConfigured(): boolean {
  return Boolean(process.env.LASER_CONNECTION_STRING);
}

// Known issue as of laser-sdk@0.0.1: TLS is auto-enabled for any
// *.laserdata.cloud host, but this SDK's VSR wire framing does not support
// TLS ("VSR framing currently supports the TCP transport only"), so cloud
// connections currently fail every time. reconnection_retries=0 is set
// explicitly here (rather than the SDK's unlimited-retry default) so that
// failure surfaces in milliseconds instead of hanging each request — the
// mock adapter is the working fallback until LaserData ships a fix.
function connectionString(): string {
  const base = process.env.LASER_CONNECTION_STRING!;
  const separator = base.includes("?") ? "&" : "?";
  return base.includes("reconnection_retries")
    ? base
    : `${base}${separator}reconnection_retries=0`;
}

const globalForLaser = globalThis as unknown as {
  laserPromise?: ReturnType<typeof Laser.connect>;
};

const CONNECT_TIMEOUT_MS = 5000;

export function getLaser(): ReturnType<typeof Laser.connect> {
  if (!globalForLaser.laserPromise) {
    globalForLaser.laserPromise = Promise.race([
      Laser.connect(connectionString()),
      new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error("LaserData connect timed out")), CONNECT_TIMEOUT_MS)
      ),
    ]).catch((err) => {
      // Let the next call retry from a clean slate instead of caching a
      // permanently-rejected promise.
      globalForLaser.laserPromise = undefined;
      throw err;
    });
  }
  return globalForLaser.laserPromise;
}
