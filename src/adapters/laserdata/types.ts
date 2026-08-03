export interface PublishableEvent {
  type: string;
  summary: string;
  timestamp: number;
  actor?: string;
  locationId?: string;
}

export interface PublishResult {
  /** Whether the publish actually reached LaserData. */
  ok: boolean;
  /** Whether this adapter is the real one (vs. the no-op mock). */
  real: boolean;
}

/**
 * Server-only interface — mirrors the FalkorDB adapter pattern. The real
 * implementation holds a live TCP connection to LaserData; the mock
 * no-ops. Every call is best-effort: publishEvent() never throws, it
 * reports failure via `ok: false` so callers can always fall back.
 */
export interface EventStreamAdapter {
  publishEvent(event: PublishableEvent): Promise<PublishResult>;
}
