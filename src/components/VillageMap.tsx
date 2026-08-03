import type { GameSnapshot, LocationId, Npc } from "@/types/game";

const STATUS_STYLES: Record<string, string> = {
  open: "border-emerald-600/40 bg-emerald-950/20",
  blocked: "border-red-600/50 bg-red-950/20",
  closed: "border-amber-600/50 bg-amber-950/20",
};

const STATUS_LABEL: Record<string, string> = {
  open: "Open",
  blocked: "Blocked",
  closed: "Closed",
};

interface VillageMapProps {
  state: GameSnapshot;
  onMove: (locationId: LocationId) => void;
}

export function VillageMap({ state, onMove }: VillageMapProps) {
  const locationOrder: LocationId[] = ["square", "clinic", "shop", "gate", "tavern"];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
      {locationOrder.map((id) => {
        const location = state.locations[id];
        const isPlayerHere = state.playerLocation === id;
        const npcsHere: Npc[] = Object.values(state.npcs).filter((n) => n.locationId === id);

        return (
          <button
            key={id}
            type="button"
            onClick={() => onMove(id)}
            disabled={isPlayerHere}
            className={`text-left rounded-lg border p-3 transition-colors ${
              STATUS_STYLES[location.status]
            } ${isPlayerHere ? "ring-2 ring-sky-400" : "hover:border-sky-500/60 cursor-pointer"}`}
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-semibold text-sm">{location.name}</h3>
              <span className="text-[10px] uppercase tracking-wide opacity-70">
                {STATUS_LABEL[location.status]}
              </span>
            </div>
            <p className="text-xs opacity-70 mt-1">{location.description}</p>
            {location.statusNote && (
              <p className="text-xs mt-1 text-amber-400/90">{location.statusNote}</p>
            )}
            <div className="flex items-center gap-2 mt-3 flex-wrap">
              {isPlayerHere && (
                <span className="inline-flex items-center gap-1 rounded-full bg-sky-500/20 px-2 py-0.5 text-xs">
                  🧍 You
                </span>
              )}
              {npcsHere.map((npc) => (
                <span
                  key={npc.id}
                  className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2 py-0.5 text-xs"
                  title={npc.name}
                >
                  {npc.portrait} {npc.name}
                </span>
              ))}
            </div>
          </button>
        );
      })}
    </div>
  );
}
