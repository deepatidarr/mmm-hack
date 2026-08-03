import "server-only";
import { isConfigured } from "@/adapters/laserdata/client";
import { realAdapter } from "@/adapters/laserdata/realAdapter";
import { mockAdapter } from "@/adapters/laserdata/mockAdapter";
import type { EventStreamAdapter } from "@/adapters/laserdata/types";

export const eventStream: EventStreamAdapter = isConfigured() ? realAdapter : mockAdapter;

export type { EventStreamAdapter, PublishableEvent, PublishResult } from "@/adapters/laserdata/types";
