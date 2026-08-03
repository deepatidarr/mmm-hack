export type NpcId = "lena" | "kael" | "mira" | "rowan";

export type LocationId = "clinic" | "shop" | "gate" | "tavern" | "square";

export type Emotion =
  | "calm"
  | "happy"
  | "worried"
  | "suspicious"
  | "angry"
  | "afraid"
  | "relieved";

export type LocationStatus = "open" | "blocked" | "closed";

export interface Npc {
  id: NpcId;
  name: string;
  role: string;
  portrait: string;
  locationId: LocationId;
  emotion: Emotion;
  trustInPlayer: number;
  trustInNpcs: Partial<Record<NpcId, number>>;
  currentAction: string;
  currentBelief: string;
}

export interface Location {
  id: LocationId;
  name: string;
  description: string;
  status: LocationStatus;
  statusNote?: string;
}

export type GameEventType =
  | "game_started"
  | "player_moved"
  | "player_talked"
  | "item_stolen"
  | "item_returned"
  | "claim_made"
  | "claim_shared"
  | "belief_formed"
  | "belief_updated"
  | "npc_decision_requested"
  | "npc_decision_completed"
  | "world_action_requested"
  | "world_action_executed"
  | "reputation_changed"
  | "gate_blocked"
  | "gate_reopened"
  | "shop_price_changed"
  | "healing_refused"
  | "rumor_spread";

export interface GameEvent {
  id: string;
  timestamp: number;
  type: GameEventType;
  summary: string;
  actor?: NpcId | "player";
  locationId?: LocationId;
}

export type MemorySourceType =
  | "direct_observation"
  | "npc_report"
  | "rumor"
  | "player_statement";

export interface MemoryRecord {
  id: string;
  ownerId: NpcId;
  claim: string;
  confidence: number;
  sourceType: MemorySourceType;
  sourceEntity: NpcId | "player";
  timestamp: number;
  emotionalWeight: number;
  importance: number;
  directlyObserved: boolean;
  heardFrom?: NpcId;
  conflictsWithId?: string;
}

export interface AgentActivityEntry {
  id: string;
  npcId: NpcId;
  summary: string;
  timestamp: number;
}

export interface SponsorActivityCounts {
  laserData: number;
  falkorDb: number;
  guildAi: number;
  rocketRide: number;
}

export interface GameFlags {
  medicineStolen: boolean;
  medicineReturned: boolean;
  blamedMira: boolean;
  apologized: boolean;
  gateBlocked: boolean;
  resolutionReached: boolean;
}

export interface GameSnapshot {
  npcs: Record<NpcId, Npc>;
  locations: Record<LocationId, Location>;
  playerLocation: LocationId;
  playerInventory: string[];
  reputation: number;
  events: GameEvent[];
  memories: MemoryRecord[];
  agentActivity: AgentActivityEntry[];
  sponsorActivity: SponsorActivityCounts;
  flags: GameFlags;
  selectedNpcId: NpcId | null;
  /** True only once a real (non-mock) FalkorDB write has actually been
   * confirmed by the server this session — never assumed. */
  falkorDbConnected: boolean;
  /** Same honesty guarantee as falkorDbConnected, for LaserData. */
  laserDataConnected: boolean;
  /** Same honesty guarantee as falkorDbConnected, for Guild.ai. */
  guildAiConnected: boolean;
}

export interface PlayerActionDef {
  id: string;
  label: string;
  description: string;
  isAvailable: (state: GameSnapshot) => boolean;
}
