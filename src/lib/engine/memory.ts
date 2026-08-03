import type { GameSnapshot, MemoryRecord, NpcId } from "@/types/game";

/** Private memory retrieval: an NPC only ever sees their own memories. */
export function findMemory(
  state: GameSnapshot,
  ownerId: NpcId,
  predicate: (m: MemoryRecord) => boolean
): MemoryRecord | undefined {
  return state.memories.find((m) => m.ownerId === ownerId && predicate(m));
}

/** High-emotion or high-importance memories are recalled more strongly. */
export function isSalient(memory: MemoryRecord): boolean {
  return memory.importance >= 0.6 || memory.emotionalWeight >= 0.6;
}
