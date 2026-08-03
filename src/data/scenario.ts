import type { GameSnapshot } from "@/types/game";

/**
 * SCENARIO_START_TIME is a fixed constant, not Date.now(). The initial
 * snapshot is produced identically on the server (SSR) and during client
 * hydration; any wall-clock-dependent value here would cause a hydration
 * mismatch. Timestamps for events created after mount (player actions) are
 * safe to stamp with Date.now() since those only ever run client-side.
 */
const SCENARIO_START_TIME = new Date("2026-08-03T09:00:00Z").getTime();
const DAYS_AGO = (days: number) => SCENARIO_START_TIME - days * 24 * 60 * 60 * 1000;

export function createInitialSnapshot(): GameSnapshot {
  return {
    npcs: {
      lena: {
        id: "lena",
        name: "Lena",
        role: "The Healer",
        portrait: "🌿",
        locationId: "clinic",
        emotion: "calm",
        trustInPlayer: 65,
        trustInNpcs: { kael: 70, mira: 50, rowan: 45 },
        currentAction: "Tending to patients",
        currentBelief: "No concerns about the player right now.",
      },
      kael: {
        id: "kael",
        name: "Kael",
        role: "The Guard",
        portrait: "🛡️",
        locationId: "gate",
        emotion: "calm",
        trustInPlayer: 50,
        // Per the scenario brief: strongly trusts Lena, moderately trusts Mira.
        trustInNpcs: { lena: 80, mira: 55, rowan: 40 },
        currentAction: "Patrolling the gate",
        currentBelief: "No active investigations.",
      },
      mira: {
        id: "mira",
        name: "Mira",
        role: "The Shopkeeper",
        portrait: "🏺",
        locationId: "shop",
        emotion: "calm",
        trustInPlayer: 55,
        trustInNpcs: { lena: 55, kael: 60, rowan: 50 },
        currentAction: "Restocking shelves",
        currentBelief: "The player seems trustworthy enough.",
      },
      rowan: {
        id: "rowan",
        name: "Rowan",
        role: "The Tavern Keeper",
        portrait: "🍻",
        locationId: "tavern",
        emotion: "happy",
        trustInPlayer: 55,
        // Socially connected to everyone, per the scenario brief.
        trustInNpcs: { lena: 50, kael: 45, mira: 55 },
        currentAction: "Serving drinks and collecting gossip",
        currentBelief: "Hasn't heard anything interesting lately.",
      },
    },
    locations: {
      clinic: {
        id: "clinic",
        name: "Lena's Clinic",
        description: "Shelves of herbs and medicine, kept carefully organized.",
        status: "open",
      },
      shop: {
        id: "shop",
        name: "Mira's Shop",
        description: "A general store selling tools, food, and supplies.",
        status: "open",
      },
      gate: {
        id: "gate",
        name: "Village Gate",
        description: "The only way in or out of the village.",
        status: "open",
      },
      tavern: {
        id: "tavern",
        name: "Rowan's Tavern",
        description: "Warm, loud, and full of rumors.",
        status: "open",
      },
      square: {
        id: "square",
        name: "Village Square",
        description: "The heart of the village, where paths cross.",
        status: "open",
      },
    },
    playerLocation: "square",
    playerInventory: [],
    reputation: 70,
    events: [
      {
        id: "evt-seed-1",
        timestamp: SCENARIO_START_TIME,
        type: "game_started",
        summary: "The player arrives in the village square.",
      },
    ],
    memories: [
      {
        id: "mem-herb-help",
        ownerId: "lena",
        claim: "The player helped me gather rare herbs.",
        confidence: 1,
        sourceType: "direct_observation",
        sourceEntity: "player",
        timestamp: DAYS_AGO(6),
        emotionalWeight: 0.6,
        importance: 0.7,
        directlyObserved: true,
      },
    ],
    agentActivity: [
      {
        id: "activity-seed-1",
        npcId: "lena",
        summary: "Lena recalls the player fondly from the herb-gathering trip.",
        timestamp: SCENARIO_START_TIME,
      },
    ],
    sponsorActivity: {
      laserData: 1,
      falkorDb: 1,
      guildAi: 1,
      rocketRide: 0,
    },
    flags: {
      medicineStolen: false,
      medicineReturned: false,
      blamedMira: false,
      apologized: false,
      gateBlocked: false,
      resolutionReached: false,
    },
    selectedNpcId: null,
    falkorDbConnected: false,
    laserDataConnected: false,
    guildAiConnected: false,
  };
}
