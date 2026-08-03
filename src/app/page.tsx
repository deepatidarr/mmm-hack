"use client";

import dynamic from "next/dynamic";

// EchoTown is a client-only interactive game with no server-renderable
// content; event timestamps use toLocaleTimeString(), which can differ
// between server and browser locale/timezone. Skipping SSR for the board
// avoids that hydration mismatch entirely (ssr: false requires a Client
// Component boundary, hence "use client" above).
const VillageBoard = dynamic(
  () => import("@/components/VillageBoard").then((m) => m.VillageBoard),
  { ssr: false }
);

export default function Home() {
  return (
    <div className="flex-1 bg-zinc-50 dark:bg-black text-zinc-900 dark:text-zinc-50">
      <VillageBoard />
    </div>
  );
}
