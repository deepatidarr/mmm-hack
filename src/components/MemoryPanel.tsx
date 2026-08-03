import type { GameSnapshot, NpcId } from "@/types/game";

const NPC_LABEL: Record<NpcId, string> = {
  lena: "Lena",
  kael: "Kael",
  mira: "Mira",
  rowan: "Rowan",
};

const SOURCE_LABEL: Record<string, string> = {
  direct_observation: "Direct observation",
  npc_report: "Reported by another NPC",
  rumor: "Rumor",
  player_statement: "Player statement",
};

function ConfidenceBar({ value }: { value: number }) {
  return (
    <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
      <div
        className="h-full bg-violet-400"
        style={{ width: `${Math.round(value * 100)}%` }}
      />
    </div>
  );
}

interface MemoryPanelProps {
  state: GameSnapshot;
  selectedNpcId: NpcId | null;
}

export function MemoryPanel({ state, selectedNpcId }: MemoryPanelProps) {
  const npcOrder: NpcId[] = ["lena", "kael", "mira", "rowan"];
  const memories = selectedNpcId
    ? state.memories.filter((m) => m.ownerId === selectedNpcId)
    : [];

  return (
    <div className="rounded-lg border border-white/10 p-3 flex flex-col min-h-0">
      <h2 className="text-sm font-semibold mb-2 shrink-0">Memory graph</h2>
      <div className="flex gap-1.5 mb-2 flex-wrap">
        {npcOrder.map((id) => (
          <span
            key={id}
            className={`text-[10px] px-2 py-0.5 rounded-full border ${
              selectedNpcId === id
                ? "border-violet-400 bg-violet-500/20"
                : "border-white/10 opacity-60"
            }`}
          >
            {NPC_LABEL[id]}
          </span>
        ))}
      </div>
      {!selectedNpcId ? (
        <p className="text-xs opacity-60">Select an NPC card to inspect their private memories.</p>
      ) : memories.length === 0 ? (
        <p className="text-xs opacity-60">{NPC_LABEL[selectedNpcId]} has no notable memories yet.</p>
      ) : (
        <div className="space-y-2 overflow-y-auto pr-1 max-h-72">
          {memories.map((memory) => (
            <div key={memory.id} className="text-xs border border-white/10 rounded-md p-2">
              <p className="opacity-90">&ldquo;{memory.claim}&rdquo;</p>
              <div className="flex justify-between opacity-60 mt-1 mb-0.5">
                <span>{SOURCE_LABEL[memory.sourceType]}</span>
                <span>{Math.round(memory.confidence * 100)}% confidence</span>
              </div>
              <ConfidenceBar value={memory.confidence} />
              {!memory.directlyObserved && memory.heardFrom && (
                <p className="opacity-50 mt-1 text-[10px]">
                  Heard from {NPC_LABEL[memory.heardFrom]}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
