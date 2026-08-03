import "server-only";
import { authHeader, sessionsUrl } from "@/adapters/guildai/client";
import type { GuildAgentAdapter, LenaReportDecision, LenaReportInput } from "@/adapters/guildai/types";

const POLL_INTERVAL_MS = 1000;
const POLL_TIMEOUT_MS = 15000;
const TERMINAL_STATUSES = new Set(["DONE", "FAILED", "ERROR", "CANCELLED"]);

const VALID_ACTIONS = new Set(["report_to_kael", "confront_player", "wait_for_more_information"]);

function isLenaReportDecision(value: unknown): value is LenaReportDecision {
  if (!value || typeof value !== "object") return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.action === "string" &&
    VALID_ACTIONS.has(v.action) &&
    typeof v.dialogue === "string" &&
    typeof v.reason === "string" &&
    typeof v.confidence === "number" &&
    typeof v.trustDelta === "number"
  );
}

/**
 * Walks a Guild session's event list (verified shape via `guild session
 * events` against a real chat session — see project memory) looking for
 * text content that parses as our expected decision JSON. The exact event
 * shape for a coded agent's structured output (as opposed to a chat
 * agent's freeform text) is unverified, since publishing this agent is
 * currently blocked by a Guild platform bug — this walks every text-typed
 * content field defensively rather than assuming one exact path.
 */
function extractDecision(events: unknown): LenaReportDecision | null {
  if (!events || typeof events !== "object" || !Array.isArray((events as { items?: unknown }).items)) {
    return null;
  }
  const items = (events as { items: unknown[] }).items;
  for (const item of items.reverse()) {
    const text = findTextContent(item);
    if (!text) continue;
    try {
      const parsed = JSON.parse(text);
      if (isLenaReportDecision(parsed)) return parsed;
    } catch {
      // Not JSON, or not our shape — keep looking.
    }
  }
  return null;
}

function findTextContent(node: unknown, depth = 0): string | null {
  if (depth > 6 || !node || typeof node !== "object") return null;
  const obj = node as Record<string, unknown>;
  const content = obj.content;
  if (content && typeof content === "object") {
    const c = content as Record<string, unknown>;
    if (c.type === "text" && typeof c.data === "string") return c.data;
  }
  for (const value of Object.values(obj)) {
    if (value && typeof value === "object") {
      const found = findTextContent(value, depth + 1);
      if (found) return found;
    }
  }
  return null;
}

async function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export const realAdapter: GuildAgentAdapter = {
  async decideLenaReport(input: LenaReportInput): Promise<LenaReportDecision | null> {
    try {
      const createRes = await fetch(sessionsUrl(), {
        method: "POST",
        headers: {
          Authorization: authHeader(),
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          session_type: "api_trigger",
          agent_input: input,
        }),
      });
      if (!createRes.ok) {
        console.error("[guildai] session create failed:", createRes.status, await createRes.text());
        return null;
      }
      const session = (await createRes.json()) as { id?: string };
      if (!session.id) return null;

      const deadline = Date.now() + POLL_TIMEOUT_MS;
      let status = "DISPATCHED";
      while (Date.now() < deadline && !TERMINAL_STATUSES.has(status)) {
        await sleep(POLL_INTERVAL_MS);
        const pollRes = await fetch(`https://app.guild.ai/api/sessions/${session.id}`, {
          headers: { Authorization: authHeader() },
        });
        if (!pollRes.ok) continue;
        const polled = (await pollRes.json()) as { root_task?: { status?: string } };
        status = polled.root_task?.status ?? status;
      }
      if (status !== "DONE") return null;

      const eventsRes = await fetch(`https://app.guild.ai/api/sessions/${session.id}/events`, {
        headers: { Authorization: authHeader() },
      });
      if (!eventsRes.ok) return null;
      return extractDecision(await eventsRes.json());
    } catch (err) {
      console.error("[guildai] decideLenaReport failed:", err instanceof Error ? err.message : err);
      return null;
    }
  },
};
