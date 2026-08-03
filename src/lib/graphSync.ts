/**
 * Thin client-side fetch wrappers around the /api/memory/* routes. Every
 * call is best-effort: on any failure (network, timeout, non-2xx, or the
 * server having fallen back to the mock adapter) the caller just doesn't
 * get a graph-confirmed update — gameplay already proceeded synchronously
 * via the local deterministic engine, so nothing here can block or break
 * the demo.
 */

async function postJson<T>(url: string, body?: unknown, timeoutMs = 6000): Promise<T | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export interface StreamStatus {
  ok: boolean;
  real: boolean;
}

export interface GuildLenaDecision {
  action: "report_to_kael" | "confront_player" | "wait_for_more_information";
  dialogue: string;
  reason: string;
  confidence: number;
  trustDelta: number;
}

export interface GuildStatus {
  decision: GuildLenaDecision | null;
  real: boolean;
}

export interface TheftWitnessedResponse {
  ok: boolean;
  real: boolean;
  result: { kaelConfidence: number; trustUsed: number } | null;
  stream: StreamStatus;
  guild: GuildStatus;
}

export function seedGraph() {
  return postJson<{ ok: boolean; real: boolean; stream: StreamStatus }>("/api/memory/seed");
}

export function recordTheftWitnessed() {
  // Generous timeout: the Guild.ai call (once live) polls a session for up
  // to 15s server-side, running concurrently with the FalkorDB/LaserData
  // calls, not stacked on top of them.
  return postJson<TheftWitnessedResponse>("/api/memory/theft-witnessed", undefined, 20000);
}

export function recordBlame() {
  return postJson<{ ok: boolean; real: boolean; stream: StreamStatus }>("/api/memory/blame-recorded");
}

export function recordResolution(params: { medicineReturned: boolean; apologized: boolean }) {
  return postJson<{ ok: boolean; real: boolean; stream: StreamStatus }>(
    "/api/memory/resolution",
    params
  );
}
