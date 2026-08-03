import "server-only";
import { isConfigured } from "@/adapters/guildai/client";
import { realAdapter } from "@/adapters/guildai/realAdapter";
import { mockAdapter } from "@/adapters/guildai/mockAdapter";
import type { GuildAgentAdapter } from "@/adapters/guildai/types";

export const guildAgent: GuildAgentAdapter = isConfigured() ? realAdapter : mockAdapter;
export const guildAgentIsReal = isConfigured();

export type { GuildAgentAdapter, LenaReportDecision, LenaReportInput } from "@/adapters/guildai/types";
