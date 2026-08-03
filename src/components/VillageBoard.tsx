"use client";

import { useEffect, useReducer } from "react";
import { createInitialSnapshot } from "@/data/scenario";
import { gameReducer } from "@/lib/gameReducer";
import {
  recordBlame,
  recordResolution,
  recordTheftWitnessed,
  seedGraph,
  type StreamStatus,
} from "@/lib/graphSync";
import type { LocationId, NpcId } from "@/types/game";
import { VillageMap } from "@/components/VillageMap";
import { NpcStatusPanel } from "@/components/NpcStatusPanel";
import { ActionPanel } from "@/components/ActionPanel";
import { EventFeed } from "@/components/EventFeed";
import { AgentActivityPanel } from "@/components/AgentActivityPanel";
import { MemoryPanel } from "@/components/MemoryPanel";
import { SponsorIndicators } from "@/components/SponsorIndicators";
import { ResetControl } from "@/components/ResetControl";

export function VillageBoard() {
  const [state, dispatch] = useReducer(gameReducer, undefined, createInitialSnapshot);

  const confirmStream = (stream: StreamStatus | undefined) => {
    if (stream?.ok && stream.real) dispatch({ type: "STREAM_WRITE_CONFIRMED" });
  };

  // Seed the FalkorDB graph (and publish a LaserData event) once per
  // session. Best-effort: seedGraph() resolves to null on any failure, and
  // the game is already fully playable locally regardless of whether this
  // succeeds.
  useEffect(() => {
    seedGraph().then((res) => {
      if (res?.ok && res.real) dispatch({ type: "GRAPH_WRITE_CONFIRMED" });
      confirmStream(res?.stream);
    });
  }, []);

  const handleMove = (locationId: LocationId) => {
    dispatch({ type: "PLAYER_ACTION", actionId: `move_${locationId}` });
  };

  const handleAction = (actionId: string) => {
    dispatch({ type: "PLAYER_ACTION", actionId });

    // The local deterministic engine already resolved this action
    // synchronously above — everything below is a best-effort graph/stream
    // round-trip that reconciles state if and when it comes back.
    if (actionId === "steal_medicine") {
      recordTheftWitnessed().then((res) => {
        if (res?.ok && res.result) {
          dispatch({
            type: "GRAPH_KAEL_CONFIDENCE_RESOLVED",
            confidence: res.result.kaelConfidence,
            trustUsed: res.result.trustUsed,
          });
        }
        if (res?.guild?.decision) {
          const { action: lenaAction, dialogue, reason, trustDelta } = res.guild.decision;
          dispatch({ type: "GUILD_LENA_DECISION_RESOLVED", action: lenaAction, dialogue, reason, trustDelta });
        }
        confirmStream(res?.stream);
      });
    } else if (actionId === "blame_mira") {
      recordBlame().then((res) => {
        if (res?.ok && res.real) dispatch({ type: "GRAPH_WRITE_CONFIRMED" });
        confirmStream(res?.stream);
      });
    } else if (actionId === "return_medicine" || actionId === "apologize") {
      const medicineReturned = actionId === "return_medicine" ? true : state.flags.medicineReturned;
      const apologized = actionId === "apologize" ? true : state.flags.apologized;
      recordResolution({ medicineReturned, apologized }).then((res) => {
        if (res?.ok && res.real) dispatch({ type: "GRAPH_WRITE_CONFIRMED" });
        confirmStream(res?.stream);
      });
    }
  };

  const handleSelectNpc = (npcId: NpcId) => {
    dispatch({ type: "SELECT_NPC", npcId: state.selectedNpcId === npcId ? null : npcId });
  };

  const handleReset = () => {
    dispatch({ type: "RESET" });
  };

  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-6 space-y-4">
      <header className="space-y-2">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div>
            <h1 className="text-xl font-bold">EchoTown</h1>
            <p className="text-xs opacity-60">
              Every action becomes a memory. Every memory changes the world.
            </p>
          </div>
          <ResetControl onReset={handleReset} />
        </div>
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <SponsorIndicators counts={state.sponsorActivity} />
          <span
            className={`text-[10px] uppercase tracking-wide rounded-full border px-2 py-1 ${
              state.falkorDbConnected || state.laserDataConnected || state.guildAiConnected
                ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                : "border-amber-500/40 bg-amber-500/10 text-amber-300"
            }`}
          >
            {(() => {
              const connected = [
                state.falkorDbConnected && "FalkorDB",
                state.laserDataConnected && "LaserData",
                state.guildAiConnected && "Guild.ai",
              ].filter(Boolean);
              const mocked = [
                !state.falkorDbConnected && "FalkorDB",
                !state.laserDataConnected && "LaserData",
                !state.guildAiConnected && "Guild.ai",
                "RocketRide",
              ].filter(Boolean);
              if (connected.length === 0) return "Mock adapters — no sponsor APIs connected yet";
              return `${connected.join(" + ")} connected — ${mocked.join(" / ")} still mocked`;
            })()}
          </span>
        </div>
        <div className="text-xs opacity-70">
          Village reputation: <span className="font-mono font-semibold">{state.reputation}</span>/100
        </div>
      </header>

      <section>
        <h2 className="text-sm font-semibold mb-2">Village map</h2>
        <VillageMap state={state} onMove={handleMove} />
      </section>

      <section>
        <h2 className="text-sm font-semibold mb-2">Villagers</h2>
        <NpcStatusPanel state={state} selectedNpcId={state.selectedNpcId} onSelect={handleSelectNpc} />
      </section>

      <ActionPanel state={state} onAction={handleAction} />

      <section className="grid grid-cols-1 lg:grid-cols-3 gap-3">
        <EventFeed events={state.events} />
        <AgentActivityPanel activity={state.agentActivity} />
        <MemoryPanel state={state} selectedNpcId={state.selectedNpcId} />
      </section>
    </div>
  );
}
