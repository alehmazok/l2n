/**
 * The async arena (docs/design.md, "Arena"). Visiting the ring saves the
 * character's echo, which other players can then challenge; challenging
 * starts an ordinary fight against an echo that the server plays. Ratings
 * move when the fight ends (see `settleArenaFight`, called by the fight route).
 */
import {
  ARENA_BOTS,
  ARENA_BOT_BY_ID,
  ARENA_LEVEL_RANGE,
  ARENA_MIN_LEVEL,
  ARENA_MOB_ID,
  ARENA_OFFERS,
  NODES,
  arenaFighter,
  botBlunder,
  botSnapshot,
  challengeProblem,
  gearStats,
  pickOpponents,
  ratingChange,
  startFight,
  type ArenaEntry,
  type ArenaView,
  type ArenaSnapshot,
  type CharacterSummary,
  type FightResult,
  type FightState,
  type Item,
} from "@l2n/shared";
import type { FastifyInstance } from "fastify";
import type { CharacterTx, Store } from "../store/index.js";
import { GameError, idParam, makeAct, notFighting } from "./act.js";
import { requireAccount } from "./auth.js";

/** Entries on the ladder the ring window shows. */
export const LADDER_SIZE = 20;

const snapshotOf = (c: CharacterSummary, items: Item[]): ArenaSnapshot => ({
  name: c.name,
  race: c.race,
  archetype: c.archetype,
  profession: c.profession,
  level: c.level,
  gear: gearStats(items),
});

/** Why a character cannot fight in the ring now, or null. */
function closedReason(c: CharacterSummary): string | null {
  if (c.level < ARENA_MIN_LEVEL) return `The ring takes fighters from level ${ARENA_MIN_LEVEL}.`;
  if (NODES[c.location]?.kind !== "town") return "The ring is in Brackwell. Come back to town to fight.";
  return null;
}

/** Settle a finished arena fight: ratings and records move, nothing else changes (no XP, loot or death penalty). */
export async function settleArenaFight(tx: CharacterTx, state: FightState): Promise<FightResult> {
  const foe = state.arena!;
  const won = state.outcome === "won";
  const self = await tx.arenaEntry();
  const delta = ratingChange(self?.rating ?? 0, foe.rating, won);
  const entry = await tx.settleArena({ opponentId: foe.entryId, won, change: delta.challenger, opponentChange: delta.defender });
  const c = tx.character;
  return {
    outcome: state.outcome as FightResult["outcome"],
    xpGained: 0,
    xpLost: 0,
    levelsGained: 0,
    level: c.level,
    arena: { rating: entry.rating, change: entry.rating - (self?.rating ?? entry.rating) },
  };
}

export async function arenaRoutes(app: FastifyInstance, opts: { store: Store; random: () => number }) {
  const { store, random } = opts;
  app.addHook("preHandler", requireAccount);
  const act = makeAct(store);

  // Sparring echoes get their ladder rows the first time anyone opens the ring.
  let seeded: Promise<void> | null = null;
  const seedBots = () => (seeded ??= store.ensureArenaBots(ARENA_BOTS).catch((err) => ((seeded = null), Promise.reject(err))));

  app.get<{ Params: { id: string } }>("/api/characters/:id/arena", { schema: { params: idParam } }, async (req, reply) => {
    await seedBots();
    const accountId = req.account!.id;
    const out = await store.withCharacter(accountId, Number(req.params.id), async (tx) => {
      const c = tx.character;
      const closed = closedReason(c);
      // Visiting the ring refreshes the echo others fight; below the level gate nothing is saved.
      const entry = c.level >= ARENA_MIN_LEVEL ? await tx.saveArenaSnapshot(snapshotOf(c, tx.items)) : ((await tx.arenaEntry()) ?? null);
      return { c, closed, entry };
    });
    if (!out) return reply.code(404).send({ error: "not_found", message: "Character not found." });
    const { c, closed, entry } = out;
    let offers: ArenaEntry[] = [];
    if (entry && !closed) {
      const players = await store.arenaCandidates(entry.rating, c.level - ARENA_LEVEL_RANGE, c.level + ARENA_LEVEL_RANGE, accountId, ARENA_OFFERS);
      offers = pickOpponents(entry.rating, players, await store.arenaBots()).map((e) => (e.botId ? { ...e, level: c.level } : e));
    }
    const view: ArenaView = {
      closed,
      entry,
      rank: entry ? await store.arenaRank(entry.rating) : null,
      offers,
      ladder: await store.arenaLadder(LADDER_SIZE),
    };
    return view;
  });

  app.post<{ Params: { id: string }; Body: { opponentId: number } }>(
    "/api/characters/:id/arena/challenge",
    {
      schema: {
        params: idParam,
        body: {
          type: "object",
          required: ["opponentId"],
          additionalProperties: false,
          properties: { opponentId: { type: "integer", minimum: 1 } },
        },
      },
    },
    async (req, reply) => {
      await seedBots();
      const foe = await store.getArenaEntry(req.body.opponentId);
      return act(req, reply, async (tx) => {
        notFighting(tx);
        const c = tx.character;
        const closed = closedReason(c);
        if (closed) throw new GameError(400, "arena_closed", closed);
        if (!foe) throw new GameError(404, "no_opponent", "That echo has faded from the ring.");
        const problem = challengeProblem({ characterId: c.id, accountId: req.account!.id, level: c.level }, foe);
        if (problem) throw new GameError(400, "bad_opponent", problem);
        // Challenging refreshes your own echo too, and makes sure you are on the ladder.
        await tx.saveArenaSnapshot(snapshotOf(c, tx.items));
        const bot = foe.botId ? ARENA_BOT_BY_ID[foe.botId] : undefined;
        if (foe.botId && !bot) throw new GameError(404, "no_opponent", "That echo has faded from the ring.");
        const echo = bot
          ? arenaFighter(botSnapshot(bot, c.level, foe.rating), botBlunder(foe.rating))
          : arenaFighter({ name: foe.name, race: foe.race, archetype: foe.archetype, profession: foe.profession, level: foe.level!, gear: foe.gear! });
        const seed = Math.floor(random() * 2 ** 32);
        const state = startFight(arenaFighter(snapshotOf(c, tx.items)), echo, seed);
        state.arena = {
          entryId: foe.id,
          race: foe.race,
          archetype: foe.archetype,
          profession: bot ? (c.level >= 20 ? bot.profession : null) : foe.profession,
          rating: foe.rating,
          bot: Boolean(bot),
        };
        await tx.createFight({ mobId: ARENA_MOB_ID, nodeId: c.location, state });
      });
    },
  );
}
