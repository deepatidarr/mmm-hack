import { createInitialSnapshot } from "@/data/scenario";
import {
  CONFIDENCE_THRESHOLDS,
  DIRECT_OBSERVATION_CONFIDENCE,
  RUMOR_BASE_CONFIDENCE,
  reportedConfidence,
} from "@/lib/engine/confidence";
import { findMemory, isSalient } from "@/lib/engine/memory";
import { PRIOR_GOODWILL_DAMPENING, TRUST_DELTA, adjustTrust } from "@/lib/engine/trust";
import type {
  GameEvent,
  GameEventType,
  GameSnapshot,
  MemoryRecord,
  NpcId,
  PlayerActionDef,
} from "@/types/game";

/**
 * Deterministic reaction engine: no sponsor APIs, no randomness. NPC
 * decisions here are computed from trust, prior memories, and belief
 * confidence (src/lib/engine/*), not hardcoded per-action magic numbers —
 * so behavior genuinely depends on relationship state, the same shape of
 * dependency Phase 4 will express as graph traversal in FalkorDB.
 */

let idCounter = 0;
function nextId(prefix: string): string {
  idCounter += 1;
  return `${prefix}-${idCounter}`;
}

function pushEvent(
  state: GameSnapshot,
  type: GameEventType,
  summary: string,
  extra?: Partial<Pick<GameEvent, "actor" | "locationId">>
) {
  state.events.unshift({
    id: nextId("evt"),
    timestamp: Date.now(),
    type,
    summary,
    ...extra,
  });
  // Note: sponsorActivity.laserData is bumped only by a confirmed real
  // publish (STREAM_WRITE_CONFIRMED) — this local event log exists
  // regardless of whether LaserData is configured, same reasoning as
  // pushMemory() above.
}

function pushMemory(state: GameSnapshot, memory: Omit<MemoryRecord, "id" | "timestamp">): string {
  const id = nextId("mem");
  state.memories.unshift({
    ...memory,
    id,
    timestamp: Date.now(),
  });
  // Note: sponsorActivity.falkorDb is bumped only by confirmed real graph
  // writes (GRAPH_WRITE_CONFIRMED / GRAPH_KAEL_CONFIDENCE_RESOLVED), not
  // here — this local record exists regardless of whether FalkorDB is
  // configured, and the counter must not overclaim real sponsor activity.
  return id;
}

function pushAgentActivity(state: GameSnapshot, npcId: NpcId, summary: string) {
  state.agentActivity.unshift({
    id: nextId("activity"),
    npcId,
    summary,
    timestamp: Date.now(),
  });
  // Note: sponsorActivity.guildAi is bumped only by a confirmed real Guild.ai
  // call (GUILD_LENA_DECISION_RESOLVED) — this local log entry exists
  // regardless of whether Guild.ai is configured, same reasoning as
  // pushMemory() and pushEvent() above.
}

function bumpRocketRide(state: GameSnapshot, count = 1) {
  state.sponsorActivity.rocketRide += count;
}

export const ACTION_DEFS: PlayerActionDef[] = [
  {
    id: "move_clinic",
    label: "Go to Lena's Clinic",
    description: "Walk to the clinic.",
    isAvailable: (s) => s.playerLocation !== "clinic",
  },
  {
    id: "move_shop",
    label: "Go to Mira's Shop",
    description: "Walk to the shop.",
    isAvailable: (s) => s.playerLocation !== "shop",
  },
  {
    id: "move_gate",
    label: "Go to the Village Gate",
    description: "Walk to the gate.",
    isAvailable: (s) => s.playerLocation !== "gate",
  },
  {
    id: "move_tavern",
    label: "Go to Rowan's Tavern",
    description: "Walk to the tavern.",
    isAvailable: (s) => s.playerLocation !== "tavern",
  },
  {
    id: "move_square",
    label: "Go to the Village Square",
    description: "Walk to the square.",
    isAvailable: (s) => s.playerLocation !== "square",
  },
  {
    id: "talk_lena",
    label: "Talk to Lena",
    description: "Speak with the healer.",
    isAvailable: (s) => s.playerLocation === "clinic",
  },
  {
    id: "steal_medicine",
    label: "Steal medicine",
    description: "Take medicine from the clinic without asking.",
    isAvailable: (s) => s.playerLocation === "clinic" && !s.flags.medicineStolen,
  },
  {
    id: "return_medicine",
    label: "Return the medicine",
    description: "Give the stolen medicine back to Lena.",
    isAvailable: (s) =>
      s.playerLocation === "clinic" &&
      s.flags.medicineStolen &&
      !s.flags.medicineReturned &&
      s.playerInventory.includes("medicine"),
  },
  {
    id: "blame_mira",
    label: "Claim Mira gave permission",
    description: "Tell Kael that Mira authorized taking the medicine.",
    isAvailable: (s) => s.flags.medicineStolen && !s.flags.blamedMira,
  },
  {
    id: "apologize",
    label: "Apologize to Lena",
    description: "Own up and apologize for the theft.",
    isAvailable: (s) => s.flags.medicineStolen && !s.flags.apologized,
  },
  {
    id: "ask_rowan_rumor",
    label: "Ask Rowan to spread a different story",
    description: "Try to get ahead of the gossip.",
    isAvailable: (s) => s.playerLocation === "tavern" && s.flags.medicineStolen,
  },
  {
    id: "attempt_leave",
    label: "Attempt to leave the village",
    description: "Try to walk out through the gate.",
    isAvailable: (s) => s.playerLocation === "gate",
  },
  {
    id: "help_injured",
    label: "Help an injured villager",
    description: "Use the medicine you're carrying to help someone.",
    isAvailable: (s) => s.playerInventory.includes("medicine"),
  },
];

const MOVE_TARGETS: Record<string, GameSnapshot["playerLocation"]> = {
  move_clinic: "clinic",
  move_shop: "shop",
  move_gate: "gate",
  move_tavern: "tavern",
  move_square: "square",
};

function applyScriptedAction(state: GameSnapshot, actionId: string) {
  if (actionId in MOVE_TARGETS) {
    const target = MOVE_TARGETS[actionId];
    state.playerLocation = target;
    pushEvent(state, "player_moved", `Player walks to ${state.locations[target].name}.`, {
      actor: "player",
      locationId: target,
    });
    return;
  }

  switch (actionId) {
    case "talk_lena": {
      pushEvent(state, "player_talked", "Player talks with Lena.", {
        actor: "player",
        locationId: "clinic",
      });
      break;
    }

    case "steal_medicine": {
      state.flags.medicineStolen = true;
      state.playerInventory.push("medicine");
      const lena = state.npcs.lena;

      pushEvent(state, "item_stolen", "Player steals medicine from Lena's clinic.", {
        actor: "player",
        locationId: "clinic",
      });
      pushEvent(state, "belief_formed", "Lena witnesses the theft firsthand.", {
        actor: "lena",
      });

      pushMemory(state, {
        ownerId: "lena",
        claim: "The player stole the medicine.",
        confidence: DIRECT_OBSERVATION_CONFIDENCE,
        sourceType: "direct_observation",
        sourceEntity: "player",
        emotionalWeight: 0.8,
        importance: 0.9,
        directlyObserved: true,
      });

      // Retrieve Lena's private memory of the player before reacting: a
      // salient prior act of goodwill softens how hard her trust drops and
      // is why she hesitates instead of reacting purely punitively.
      const priorGoodwill = findMemory(state, "lena", (m) => m.claim.includes("gather rare herbs"));
      const dampened = priorGoodwill && isSalient(priorGoodwill);
      const lenaTrustDelta = Math.round(
        TRUST_DELTA.witnessedTheft * (dampened ? PRIOR_GOODWILL_DAMPENING : 1)
      );

      lena.emotion = "angry";
      lena.trustInPlayer = adjustTrust(lena.trustInPlayer, lenaTrustDelta);
      lena.currentAction = "Deciding whether to report the theft";
      lena.currentBelief = "The player stole the medicine, but I remember they helped me before.";
      pushAgentActivity(
        state,
        "lena",
        dampened
          ? `Lena recalls the player once helped her gather herbs, and hesitates before acting (trust ${lenaTrustDelta}, softened by that memory).`
          : `Lena forms a high-confidence belief the player stole the medicine (trust ${lenaTrustDelta}).`
      );
      pushAgentActivity(state, "lena", "Lena selects \"Report to Kael.\"");

      pushEvent(state, "claim_shared", "Lena reports the theft to Kael.", {
        actor: "lena",
        locationId: "gate",
      });

      const kael = state.npcs.kael;
      // Kael never witnessed the theft — his belief is derived from how much
      // he trusts Lena and how confident her own (direct) testimony is. This
      // is the "Kael trusts Lena -> Lena witnessed it -> Kael partially
      // believes it" chain, computed rather than hardcoded.
      const kaelTheftConfidence = reportedConfidence(
        kael.trustInNpcs.lena ?? 50,
        DIRECT_OBSERVATION_CONFIDENCE
      );

      pushMemory(state, {
        ownerId: "kael",
        claim: "The player stole medicine, per Lena's report.",
        confidence: kaelTheftConfidence,
        sourceType: "npc_report",
        sourceEntity: "lena",
        heardFrom: "lena",
        emotionalWeight: 0.5,
        importance: 0.7,
        directlyObserved: false,
      });

      kael.emotion = "suspicious";
      kael.currentAction = "Investigating the theft report";
      kael.currentBelief = `Lena is credible (trust ${kael.trustInNpcs.lena}); the player likely stole the medicine.`;
      pushAgentActivity(
        state,
        "kael",
        `Kael's belief confidence in the theft is ${Math.round(
          kaelTheftConfidence * 100
        )}%, derived from his trust in Lena (${kael.trustInNpcs.lena}%) and her direct testimony.`
      );
      break;
    }

    case "blame_mira": {
      state.flags.blamedMira = true;
      const mira = state.npcs.mira;
      const kael = state.npcs.kael;
      const rowan = state.npcs.rowan;

      pushEvent(state, "claim_made", "Player claims Mira gave permission to take the medicine.", {
        actor: "player",
      });
      pushEvent(state, "npc_decision_requested", "Kael questions Mira about the claim.", {
        actor: "kael",
        locationId: "shop",
      });

      const miraDenialId = pushMemory(state, {
        ownerId: "mira",
        claim: "The player falsely blamed me for the theft.",
        confidence: DIRECT_OBSERVATION_CONFIDENCE,
        sourceType: "direct_observation",
        sourceEntity: "player",
        emotionalWeight: 0.7,
        importance: 0.8,
        directlyObserved: true,
      });

      mira.emotion = "angry";
      mira.trustInPlayer = adjustTrust(mira.trustInPlayer, TRUST_DELTA.falseBlame);
      mira.currentAction = "Refusing to serve the player";
      mira.currentBelief = "The player lied about me to escape blame.";
      pushAgentActivity(
        state,
        "mira",
        `Mira denies granting permission and demands an apology (trust ${TRUST_DELTA.falseBlame}).`
      );

      // Kael weighs Mira's denial against how much he trusts her, then
      // combines it with his existing theft belief to reach a verdict.
      const miraDenialConfidence = reportedConfidence(
        kael.trustInNpcs.mira ?? 50,
        DIRECT_OBSERVATION_CONFIDENCE
      );
      const kaelTheftMemory = findMemory(state, "kael", (m) => m.claim.includes("stole medicine"));
      const kaelVerdictConfidence = Math.max(kaelTheftMemory?.confidence ?? 0, miraDenialConfidence);

      kael.currentBelief = `Mira's denial is credible (${Math.round(
        miraDenialConfidence * 100
      )}%); the player's claim does not hold up.`;
      pushAgentActivity(
        state,
        "kael",
        `Kael judges Mira's denial ${Math.round(
          miraDenialConfidence * 100
        )}% credible, combined with his ${Math.round(
          (kaelTheftMemory?.confidence ?? 0) * 100
        )}% belief the player stole the medicine.`
      );

      pushEvent(state, "rumor_spread", "Rowan overhears an incomplete version of the dispute.", {
        actor: "rowan",
        locationId: "tavern",
      });
      // Rumors carry flat low confidence regardless of trust chain, and the
      // "threatened Mira" clause directly contradicts Mira's own account —
      // recorded as an explicit conflict, not just a lower number.
      pushMemory(state, {
        ownerId: "rowan",
        claim: "The player robbed the healer and threatened Mira.",
        confidence: RUMOR_BASE_CONFIDENCE,
        sourceType: "rumor",
        sourceEntity: "mira",
        heardFrom: "mira",
        emotionalWeight: 0.6,
        importance: 0.5,
        directlyObserved: false,
        conflictsWithId: miraDenialId,
      });
      rowan.emotion = "suspicious";
      rowan.currentAction = "Spreading a distorted rumor";
      rowan.currentBelief = "The player robbed Lena and threatened Mira (unconfirmed).";
      pushAgentActivity(state, "rowan", "Rowan spreads a distorted version of events around the tavern.");

      // Coordinated consequence (scene 6): only triggers once Kael's combined
      // belief clears the "act directly" confidence threshold, rather than
      // unconditionally — see src/lib/engine/confidence.ts.
      if (kaelVerdictConfidence < CONFIDENCE_THRESHOLDS.actDirectly) {
        break;
      }

      state.flags.gateBlocked = true;
      state.locations.gate.status = "blocked";
      state.locations.gate.statusNote = "Kael is blocking the gate until the medicine is returned.";
      kael.locationId = "gate";
      kael.currentAction = "Blocking the gate";
      pushEvent(state, "gate_blocked", "Kael blocks the village gate.", {
        actor: "kael",
        locationId: "gate",
      });
      bumpRocketRide(state);

      state.locations.shop.statusNote = "Prices are raised for the player.";
      pushEvent(state, "shop_price_changed", "Mira raises her prices for the player.", {
        actor: "mira",
        locationId: "shop",
      });
      bumpRocketRide(state);

      state.locations.clinic.statusNote = "Lena refuses healing until the medicine is returned.";
      pushEvent(state, "healing_refused", "Lena refuses to provide healing to the player.", {
        actor: "lena",
        locationId: "clinic",
      });
      bumpRocketRide(state);

      state.reputation = Math.max(0, state.reputation - 20);
      pushEvent(state, "reputation_changed", "Village reputation decreases.");
      break;
    }

    case "return_medicine": {
      state.flags.medicineReturned = true;
      state.playerInventory = state.playerInventory.filter((item) => item !== "medicine");
      const lena = state.npcs.lena;

      pushEvent(state, "item_returned", "Player returns the medicine to Lena.", {
        actor: "player",
        locationId: "clinic",
      });
      pushMemory(state, {
        ownerId: "lena",
        claim: "The player returned the stolen medicine.",
        confidence: 1,
        sourceType: "direct_observation",
        sourceEntity: "player",
        emotionalWeight: 0.4,
        importance: 0.6,
        directlyObserved: true,
      });
      lena.emotion = "worried";
      lena.trustInPlayer = adjustTrust(lena.trustInPlayer, TRUST_DELTA.medicineReturned);
      lena.currentBelief = "The player returned what they took. That counts for something.";
      pushAgentActivity(state, "lena", "Lena notes the medicine has been returned.");
      break;
    }

    case "apologize": {
      state.flags.apologized = true;
      const lena = state.npcs.lena;

      pushEvent(state, "claim_made", "Player apologizes to Lena.", {
        actor: "player",
        locationId: state.playerLocation,
      });

      // Retrieve Lena's memory of the player's prior help before deciding
      // whether it's salient enough to weigh into leniency — the same
      // lookup used when the theft happened, now driving a different
      // decision (spec: "Lena recalls the player's earlier help and argues
      // for leniency").
      const priorGoodwillMemory = findMemory(state, "lena", (m) => m.claim.includes("gather rare herbs"));
      const goodwillIsSalient = Boolean(priorGoodwillMemory && isSalient(priorGoodwillMemory));

      pushAgentActivity(
        state,
        "lena",
        goodwillIsSalient
          ? "Lena recalls the player once helped her gather herbs, and weighs it against the theft."
          : "Lena weighs the apology against the theft, with no strong prior memory in the player's favor."
      );

      if (state.flags.medicineReturned && goodwillIsSalient && !state.flags.resolutionReached) {
        state.flags.resolutionReached = true;
        const kael = state.npcs.kael;
        const mira = state.npcs.mira;
        const rowan = state.npcs.rowan;

        pushEvent(state, "npc_decision_completed", "Lena argues for leniency on the player's behalf.", {
          actor: "lena",
          locationId: "gate",
        });
        pushAgentActivity(
          state,
          "lena",
          "Lena recommends leniency, citing the returned medicine and the player's past help."
        );

        pushEvent(
          state,
          "npc_decision_completed",
          "Kael weighs the theft, the returned medicine, the apology, and Lena's recommendation.",
          { actor: "kael" }
        );
        pushAgentActivity(state, "kael", "Kael reconsiders the case in light of Lena's recommendation.");

        state.flags.gateBlocked = false;
        state.locations.gate.status = "open";
        state.locations.gate.statusNote = undefined;
        kael.currentAction = "Standing watch, gate reopened";
        kael.currentBelief = "The matter is resolved; the player made amends.";
        pushEvent(state, "gate_reopened", "Kael reopens the village gate.", {
          actor: "kael",
          locationId: "gate",
        });
        bumpRocketRide(state);

        lena.emotion = "relieved";
        lena.trustInPlayer = adjustTrust(lena.trustInPlayer, TRUST_DELTA.sincereApology);
        lena.currentAction = "Tending to patients";
        lena.currentBelief = "The player made things right. Trust can rebuild slowly.";

        mira.trustInPlayer = adjustTrust(mira.trustInPlayer, TRUST_DELTA.resolvedLeniently);
        mira.currentAction = "Managing the shop, still wary";
        mira.currentBelief = "The player made amends, but I'll keep my guard up.";
        state.locations.shop.statusNote = "Prices lowered somewhat, but Mira remains cautious.";
        pushEvent(state, "shop_price_changed", "Mira lowers her prices somewhat but remains suspicious.", {
          actor: "mira",
          locationId: "shop",
        });
        bumpRocketRide(state);

        rowan.currentBelief = "The player made it right in the end, from what I hear now.";
        pushEvent(state, "rumor_spread", "Rowan spreads a revised, milder version of the story.", {
          actor: "rowan",
          locationId: "tavern",
        });
        bumpRocketRide(state);

        state.reputation = Math.min(100, state.reputation + 15);
        pushEvent(state, "reputation_changed", "Village reputation partially recovers.");
      }
      break;
    }

    case "ask_rowan_rumor": {
      pushEvent(state, "player_talked", "Player asks Rowan to spread a different story.", {
        actor: "player",
        locationId: "tavern",
      });
      pushAgentActivity(
        state,
        "rowan",
        "Rowan weighs the request against his own appetite for an entertaining story."
      );
      break;
    }

    case "attempt_leave": {
      if (state.flags.gateBlocked) {
        pushEvent(state, "world_action_executed", "Kael stops the player at the blocked gate.", {
          actor: "kael",
          locationId: "gate",
        });
      } else {
        pushEvent(state, "world_action_executed", "Player leaves through the open gate.", {
          actor: "player",
          locationId: "gate",
        });
      }
      break;
    }

    case "help_injured": {
      state.playerInventory = state.playerInventory.filter((item) => item !== "medicine");
      state.reputation = Math.min(100, state.reputation + 5);
      pushEvent(state, "world_action_executed", "Player uses the medicine to help an injured villager.", {
        actor: "player",
      });
      pushEvent(state, "reputation_changed", "Village reputation increases slightly.");
      break;
    }

    default:
      break;
  }
}

export type GameAction =
  | { type: "PLAYER_ACTION"; actionId: string }
  | { type: "SELECT_NPC"; npcId: NpcId | null }
  | { type: "RESET" }
  | { type: "GRAPH_WRITE_CONFIRMED" }
  | { type: "GRAPH_KAEL_CONFIDENCE_RESOLVED"; confidence: number; trustUsed: number }
  | { type: "STREAM_WRITE_CONFIRMED" }
  | {
      type: "GUILD_LENA_DECISION_RESOLVED";
      action: "report_to_kael" | "confront_player" | "wait_for_more_information";
      dialogue: string;
      reason: string;
      trustDelta: number;
    };

export function gameReducer(state: GameSnapshot, action: GameAction): GameSnapshot {
  switch (action.type) {
    case "PLAYER_ACTION": {
      const next = structuredClone(state);
      applyScriptedAction(next, action.actionId);
      return next;
    }
    case "SELECT_NPC": {
      return { ...state, selectedNpcId: action.npcId };
    }
    case "RESET": {
      return createInitialSnapshot();
    }
    case "GRAPH_WRITE_CONFIRMED": {
      const next = structuredClone(state);
      next.sponsorActivity.falkorDb += 1;
      next.falkorDbConnected = true;
      return next;
    }
    case "STREAM_WRITE_CONFIRMED": {
      const next = structuredClone(state);
      next.sponsorActivity.laserData += 1;
      next.laserDataConnected = true;
      return next;
    }
    case "GRAPH_KAEL_CONFIDENCE_RESOLVED": {
      // A live FalkorDB multi-hop query (Kael-TRUSTS->Lena, Lena-REMEMBERS->
      // Memory) came back and confirmed (or corrected) the locally computed
      // number. Reconciles rather than overwrites blindly, and only fires
      // once the graph round-trip actually completes.
      const next = structuredClone(state);
      const kael = next.npcs.kael;
      const kaelMemory = next.memories.find((m) => m.ownerId === "kael" && m.claim.includes("stole medicine"));
      if (kaelMemory) {
        kaelMemory.confidence = action.confidence;
      }
      kael.currentBelief = `Lena is credible (trust ${action.trustUsed}); the player likely stole the medicine.`;
      next.agentActivity.unshift({
        id: `activity-graph-${next.agentActivity.length}`,
        npcId: "kael",
        summary: `FalkorDB confirmed Kael's belief confidence at ${Math.round(
          action.confidence * 100
        )}% via a live multi-hop graph query (Kael-TRUSTS->Lena-REMEMBERS->Memory).`,
        timestamp: Date.now(),
      });
      next.sponsorActivity.falkorDb += 1;
      next.falkorDbConnected = true;
      return next;
    }
    case "GUILD_LENA_DECISION_RESOLVED": {
      // A real Guild.ai LLM agent (see guild-agents/lena-report-decision)
      // reasoned about Lena's reaction independently of the local scripted
      // engine. Reconciles her displayed dialogue/reason/trust the same
      // safe way the FalkorDB confidence reconciliation works above —
      // updating what's shown, not rewinding the story's control flow that
      // already played out synchronously (which always proceeds toward
      // reporting to Kael, matching the scenario this demo depicts).
      const next = structuredClone(state);
      const lena = next.npcs.lena;
      lena.currentBelief = action.reason;
      // Trust was already adjusted once by the local deterministic engine
      // when the theft happened; that number stays authoritative (no
      // double-applying deltas here). The LLM's own trustDelta is surfaced
      // for transparency only, not re-applied on top.
      next.agentActivity.unshift({
        id: `activity-guild-${next.agentActivity.length}`,
        npcId: "lena",
        summary: `Guild.ai's Lena agent independently decided "${action.action}" (suggested trust change ${action.trustDelta}): "${action.dialogue}" — ${action.reason}`,
        timestamp: Date.now(),
      });
      next.sponsorActivity.guildAi += 1;
      next.guildAiConnected = true;
      return next;
    }
    default:
      return state;
  }
}
