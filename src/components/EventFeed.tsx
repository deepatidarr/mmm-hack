import type { GameEvent } from "@/types/game";

const TYPE_ICON: Record<string, string> = {
  game_started: "🏁",
  player_moved: "🚶",
  player_talked: "💬",
  item_stolen: "🫳",
  item_returned: "↩️",
  claim_made: "🗣️",
  claim_shared: "📨",
  belief_formed: "🧠",
  belief_updated: "🔄",
  npc_decision_requested: "❓",
  npc_decision_completed: "✅",
  world_action_requested: "⚙️",
  world_action_executed: "⚡",
  reputation_changed: "📊",
  gate_blocked: "🚧",
  gate_reopened: "🔓",
  shop_price_changed: "💰",
  healing_refused: "🚫",
  rumor_spread: "📣",
};

function formatTime(timestamp: number): string {
  return new Date(timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
}

export function EventFeed({ events }: { events: GameEvent[] }) {
  return (
    <div className="rounded-lg border border-white/10 p-3 flex flex-col min-h-0">
      <h2 className="text-sm font-semibold mb-2 shrink-0">Live event feed</h2>
      <div className="space-y-1.5 overflow-y-auto pr-1 max-h-72">
        {events.map((event) => (
          <div key={event.id} className="text-xs flex items-start gap-2">
            <span>{TYPE_ICON[event.type] ?? "•"}</span>
            <div className="flex-1">
              <p className="opacity-90">{event.summary}</p>
              <p className="opacity-40 text-[10px]">{formatTime(event.timestamp)}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
