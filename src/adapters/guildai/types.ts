export interface LenaReportDecision {
  action: "report_to_kael" | "confront_player" | "wait_for_more_information";
  dialogue: string;
  reason: string;
  confidence: number;
  trustDelta: number;
}

export interface LenaReportInput {
  trustInPlayer: number;
  priorGoodwillMemory: string | null;
  currentEmotion: string;
}

/**
 * Server-only interface — same pattern as the FalkorDB/LaserData adapters.
 * The real implementation calls a published Guild.ai agent (see
 * ../../../../guild-agents/lena-report-decision) over Guild's session API;
 * the mock returns null so the caller always has the deterministic engine
 * to fall back on.
 */
export interface GuildAgentAdapter {
  decideLenaReport(input: LenaReportInput): Promise<LenaReportDecision | null>;
}
