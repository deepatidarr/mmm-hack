import type { GameSnapshot, Npc, NpcId } from "@/types/game";

const EMOTION_STYLES: Record<string, string> = {
  calm: "bg-slate-500/20 text-slate-300",
  happy: "bg-emerald-500/20 text-emerald-300",
  worried: "bg-amber-500/20 text-amber-300",
  suspicious: "bg-yellow-500/20 text-yellow-300",
  angry: "bg-red-500/20 text-red-300",
  afraid: "bg-purple-500/20 text-purple-300",
  relieved: "bg-sky-500/20 text-sky-300",
};

interface NpcStatusPanelProps {
  state: GameSnapshot;
  selectedNpcId: NpcId | null;
  onSelect: (npcId: NpcId) => void;
}

function TrustBar({ value }: { value: number }) {
  return (
    <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
      <div
        className="h-full bg-sky-400"
        style={{ width: `${Math.max(0, Math.min(100, value))}%` }}
      />
    </div>
  );
}

function NpcCard({
  npc,
  locationName,
  selected,
  onSelect,
}: {
  npc: Npc;
  locationName: string;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={`w-full text-left rounded-lg border p-3 transition-colors ${
        selected ? "border-sky-400 bg-sky-500/10" : "border-white/10 hover:border-white/30"
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-xl">{npc.portrait}</span>
          <div>
            <p className="font-semibold text-sm leading-tight">{npc.name}</p>
            <p className="text-xs opacity-60 leading-tight">{npc.role}</p>
          </div>
        </div>
        <span className={`text-[10px] px-2 py-0.5 rounded-full ${EMOTION_STYLES[npc.emotion]}`}>
          {npc.emotion}
        </span>
      </div>
      <dl className="mt-2 space-y-1 text-xs">
        <div className="flex justify-between opacity-70">
          <dt>Location</dt>
          <dd>{locationName}</dd>
        </div>
        <div>
          <div className="flex justify-between opacity-70 mb-0.5">
            <dt>Trust in player</dt>
            <dd>{npc.trustInPlayer}/100</dd>
          </div>
          <TrustBar value={npc.trustInPlayer} />
        </div>
        <div className="opacity-70">
          <dt className="inline">Doing: </dt>
          <dd className="inline">{npc.currentAction}</dd>
        </div>
      </dl>
      <p className="text-xs mt-2 italic opacity-80">&ldquo;{npc.currentBelief}&rdquo;</p>
    </button>
  );
}

export function NpcStatusPanel({ state, selectedNpcId, onSelect }: NpcStatusPanelProps) {
  const npcOrder: NpcId[] = ["lena", "kael", "mira", "rowan"];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      {npcOrder.map((id) => {
        const npc = state.npcs[id];
        return (
          <NpcCard
            key={id}
            npc={npc}
            locationName={state.locations[npc.locationId].name}
            selected={selectedNpcId === id}
            onSelect={() => onSelect(id)}
          />
        );
      })}
    </div>
  );
}
