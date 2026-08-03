import type { AgentActivityEntry, NpcId } from "@/types/game";

const NPC_LABEL: Record<NpcId, string> = {
  lena: "Lena",
  kael: "Kael",
  mira: "Mira",
  rowan: "Rowan",
};

function formatTime(timestamp: number): string {
  return new Date(timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
}

export function AgentActivityPanel({ activity }: { activity: AgentActivityEntry[] }) {
  return (
    <div className="rounded-lg border border-white/10 p-3 flex flex-col min-h-0">
      <h2 className="text-sm font-semibold mb-2 shrink-0">Agent activity</h2>
      <div className="space-y-1.5 overflow-y-auto pr-1 max-h-72">
        {activity.map((entry) => (
          <div key={entry.id} className="text-xs">
            <span className="font-medium">{NPC_LABEL[entry.npcId]}: </span>
            <span className="opacity-90">{entry.summary}</span>
            <p className="opacity-40 text-[10px]">{formatTime(entry.timestamp)}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
