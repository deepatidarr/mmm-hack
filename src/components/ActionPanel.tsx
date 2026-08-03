import { ACTION_DEFS } from "@/lib/gameReducer";
import type { GameSnapshot } from "@/types/game";

interface ActionPanelProps {
  state: GameSnapshot;
  onAction: (actionId: string) => void;
}

export function ActionPanel({ state, onAction }: ActionPanelProps) {
  const available = ACTION_DEFS.filter((action) => action.isAvailable(state));

  return (
    <div className="rounded-lg border border-white/10 p-3">
      <h2 className="text-sm font-semibold mb-2">Your actions</h2>
      {available.length === 0 ? (
        <p className="text-xs opacity-60">Nothing to do here right now.</p>
      ) : (
        <div className="flex flex-wrap gap-2">
          {available.map((action) => (
            <button
              key={action.id}
              type="button"
              onClick={() => onAction(action.id)}
              title={action.description}
              className="text-xs rounded-md border border-white/15 px-3 py-1.5 hover:border-sky-400 hover:bg-sky-500/10 transition-colors"
            >
              {action.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
