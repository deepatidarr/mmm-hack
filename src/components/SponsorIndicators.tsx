import type { SponsorActivityCounts } from "@/types/game";

const INDICATORS: Array<{ key: keyof SponsorActivityCounts; label: string; icon: string }> = [
  { key: "laserData", label: "LaserData events", icon: "📡" },
  { key: "falkorDb", label: "FalkorDB memories", icon: "🧠" },
  { key: "guildAi", label: "Guild.ai activations", icon: "🤝" },
  { key: "rocketRide", label: "RocketRide actions", icon: "🚀" },
];

export function SponsorIndicators({ counts }: { counts: SponsorActivityCounts }) {
  return (
    <div className="flex flex-wrap gap-2">
      {INDICATORS.map(({ key, label, icon }) => (
        <div
          key={key}
          title={label}
          className="flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs"
        >
          <span>{icon}</span>
          <span className="opacity-70">{label}</span>
          <span className="font-mono font-semibold">{counts[key]}</span>
        </div>
      ))}
    </div>
  );
}
