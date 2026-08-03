import "server-only";
import { FalkorDB } from "falkordb";
import type Graph from "falkordb/dist/src/graph";

export function isConfigured(): boolean {
  return Boolean(
    process.env.FALKORDB_HOST && process.env.FALKORDB_PORT && process.env.FALKORDB_PASSWORD
  );
}

// Cached across hot-reloads in dev and warm serverless invocations, same
// pattern as the standard Prisma-client-singleton trick.
const globalForFalkor = globalThis as unknown as { falkorDbPromise?: Promise<FalkorDB> };

function getDb(): Promise<FalkorDB> {
  if (!globalForFalkor.falkorDbPromise) {
    globalForFalkor.falkorDbPromise = FalkorDB.connect({
      username: process.env.FALKORDB_USERNAME || undefined,
      password: process.env.FALKORDB_PASSWORD,
      socket: {
        host: process.env.FALKORDB_HOST!,
        port: Number(process.env.FALKORDB_PORT),
        connectTimeout: 8000,
      },
    });
  }
  return globalForFalkor.falkorDbPromise;
}

export async function getGraph(): Promise<Graph> {
  const db = await getDb();
  return db.selectGraph(process.env.FALKORDB_GRAPH_NAME || "echotown");
}
