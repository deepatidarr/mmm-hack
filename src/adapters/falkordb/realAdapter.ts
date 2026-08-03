import "server-only";
import { getGraph } from "@/adapters/falkordb/client";
import { reportedConfidence } from "@/lib/engine/confidence";
import type { MemoryGraphAdapter, NpcSeed, TheftWitnessResult } from "@/adapters/falkordb/types";

/**
 * Graph schema (spec section 8, scoped to what this demo's engine actually
 * uses — not the full entity list):
 *   (:Player {id})
 *   (:NPC {id, name, role})
 *   (:Memory {id, ownerId, claim, confidence, sourceType, directlyObserved, timestamp})
 *   (NPC)-[:TRUSTS {value}]->(NPC)
 *   (NPC)-[:TRUSTS {value}]->(Player)
 *   (NPC)-[:REMEMBERS]->(Memory)
 *   (Memory)-[:ABOUT]->(Player)
 *   (Memory)-[:REPORTED_BY]->(NPC)      -- provenance: who told them
 *   (Memory)-[:CONFLICTS_WITH]->(Memory)
 */
export const realAdapter: MemoryGraphAdapter = {
  isReal: true,

  async seedScenario(npcs: NpcSeed[]) {
    const graph = await getGraph();
    await graph.query("MERGE (:Player {id: 'player'})");

    for (const npc of npcs) {
      await graph.query(
        "MERGE (n:NPC {id: $id}) SET n.name = $name, n.role = $role",
        { params: { id: npc.id, name: npc.name, role: npc.role } }
      );
      await graph.query(
        `MATCH (n:NPC {id: $id}), (p:Player {id: 'player'})
         MERGE (n)-[t:TRUSTS]->(p)
         SET t.value = $trust`,
        { params: { id: npc.id, trust: npc.trustInPlayer } }
      );
      for (const [otherId, value] of Object.entries(npc.trustInNpcs)) {
        await graph.query(
          `MATCH (n:NPC {id: $id})
           MERGE (o:NPC {id: $otherId})
           MERGE (n)-[t:TRUSTS]->(o)
           SET t.value = $value`,
          { params: { id: npc.id, otherId, value } }
        );
      }
    }

    // The pre-existing herb-help memory the whole leniency arc depends on.
    await graph.query(
      `MATCH (lena:NPC {id: 'lena'}), (p:Player {id: 'player'})
       MERGE (m:Memory {id: 'mem-herb-help'})
       SET m.ownerId = 'lena', m.claim = 'The player helped me gather rare herbs.',
           m.confidence = 1.0, m.sourceType = 'direct_observation',
           m.directlyObserved = true, m.importance = 0.7, m.emotionalWeight = 0.6
       MERGE (lena)-[:REMEMBERS]->(m)
       MERGE (m)-[:ABOUT]->(p)`
    );
  },

  async recordTheftAndDeriveKaelBelief(directObservationConfidence: number): Promise<TheftWitnessResult> {
    const graph = await getGraph();

    await graph.query(
      `MATCH (lena:NPC {id: 'lena'}), (p:Player {id: 'player'})
       MERGE (m:Memory {id: 'mem-theft-lena'})
       SET m.ownerId = 'lena', m.claim = 'The player stole the medicine.',
           m.confidence = $confidence, m.sourceType = 'direct_observation',
           m.directlyObserved = true, m.timestamp = timestamp()
       MERGE (lena)-[:REMEMBERS]->(m)
       MERGE (m)-[:ABOUT]->(p)`,
      { params: { confidence: directObservationConfidence } }
    );

    // The multi-hop read this whole endpoint exists for: Kael's trust in
    // Lena, combined with the memory node just written above.
    const result = await graph.query<{ trust: number; sourceConfidence: number }>(
      `MATCH (kael:NPC {id: 'kael'})-[t:TRUSTS]->(lena:NPC {id: 'lena'})
       MATCH (lena)-[:REMEMBERS]->(m:Memory {id: 'mem-theft-lena'})
       RETURN t.value AS trust, m.confidence AS sourceConfidence`
    );
    const row = result.data?.[0];
    if (!row) {
      throw new Error("Trust or memory edge missing — was the scenario seeded?");
    }

    const kaelConfidence = reportedConfidence(row.trust, row.sourceConfidence);

    await graph.query(
      `MATCH (kael:NPC {id: 'kael'}), (lena:NPC {id: 'lena'}), (p:Player {id: 'player'})
       MERGE (m:Memory {id: 'mem-theft-kael'})
       SET m.ownerId = 'kael', m.claim = $claim,
           m.confidence = $confidence, m.sourceType = 'npc_report',
           m.directlyObserved = false, m.timestamp = timestamp()
       MERGE (kael)-[:REMEMBERS]->(m)
       MERGE (m)-[:ABOUT]->(p)
       MERGE (m)-[:REPORTED_BY]->(lena)`,
      {
        params: {
          confidence: kaelConfidence,
          claim: "The player stole medicine, per Lena's report.",
        },
      }
    );

    return { kaelConfidence, trustUsed: row.trust };
  },

  async recordBlame({ miraDenialConfidence, rumorConfidence }) {
    const graph = await getGraph();
    await graph.query(
      `MATCH (mira:NPC {id: 'mira'}), (p:Player {id: 'player'})
       MERGE (m:Memory {id: 'mem-blame-mira'})
       SET m.ownerId = 'mira', m.claim = 'The player falsely blamed me for the theft.',
           m.confidence = $confidence, m.sourceType = 'direct_observation',
           m.directlyObserved = true, m.timestamp = timestamp()
       MERGE (mira)-[:REMEMBERS]->(m)
       MERGE (m)-[:ABOUT]->(p)`,
      { params: { confidence: miraDenialConfidence } }
    );
    await graph.query(
      `MATCH (rowan:NPC {id: 'rowan'}), (p:Player {id: 'player'}), (mira:NPC {id: 'mira'})
       MATCH (mira)-[:REMEMBERS]->(denial:Memory {id: 'mem-blame-mira'})
       MERGE (m:Memory {id: 'mem-rumor-rowan'})
       SET m.ownerId = 'rowan', m.claim = 'The player robbed the healer and threatened Mira.',
           m.confidence = $confidence, m.sourceType = 'rumor',
           m.directlyObserved = false, m.timestamp = timestamp()
       MERGE (rowan)-[:REMEMBERS]->(m)
       MERGE (m)-[:ABOUT]->(p)
       MERGE (m)-[:REPORTED_BY]->(mira)
       MERGE (m)-[:CONFLICTS_WITH]->(denial)`,
      { params: { confidence: rumorConfidence } }
    );
  },

  async recordResolution({ medicineReturned, apologized }) {
    const graph = await getGraph();
    await graph.query(
      `MATCH (lena:NPC {id: 'lena'}), (p:Player {id: 'player'})
       MERGE (m:Memory {id: 'mem-resolution'})
       SET m.ownerId = 'lena', m.claim = 'The player returned the medicine and apologized.',
           m.confidence = 1.0, m.sourceType = 'direct_observation', m.directlyObserved = true,
           m.medicineReturned = $medicineReturned, m.apologized = $apologized, m.timestamp = timestamp()
       MERGE (lena)-[:REMEMBERS]->(m)
       MERGE (m)-[:ABOUT]->(p)`,
      { params: { medicineReturned, apologized } }
    );
  },
};
