import "server-only";
import { isConfigured } from "@/adapters/falkordb/client";
import { realAdapter } from "@/adapters/falkordb/realAdapter";
import { mockAdapter } from "@/adapters/falkordb/mockAdapter";
import type { MemoryGraphAdapter } from "@/adapters/falkordb/types";

export const memoryGraph: MemoryGraphAdapter = isConfigured() ? realAdapter : mockAdapter;

export type { MemoryGraphAdapter, NpcSeed, TheftWitnessResult } from "@/adapters/falkordb/types";
