import { describe, expect, it } from "vitest";
import {
  ARENA_BOTS,
  ARENA_HP_MULTIPLIER,
  ARENA_MAX_ROUNDS,
  arenaFighter,
  autoAction,
  botBlunder,
  botGear,
  botSnapshot,
  buildMob,
  challengeProblem,
  characterMaxHp,
  expectedScore,
  isDuelist,
  pickOpponents,
  ratingChange,
  referenceGear,
  resolveRound,
  startFight,
  whoOf,
  type ArchetypeId,
  type ArenaEntry,
  type ArenaSnapshot,
  type FightState,
  type ProfessionId,
  type RaceId,
} from "../src/index.js";

const RACES: RaceId[] = ["human", "dawn_elf", "dusk_elf", "orc", "dwarf"];

const snap = (race: RaceId, archetype: ArchetypeId, level: number, profession: ProfessionId | null = null, name = "Echo"): ArenaSnapshot => ({
  name,
  race,
  archetype,
  profession,
  level,
  gear: referenceGear(archetype, level),
});

/** An arena fight between two snapshots, the first one challenging. */
function duel(a: ArenaSnapshot, d: ArenaSnapshot, seed: number, blunder = 0): FightState {
  const s = startFight(arenaFighter(a), arenaFighter(d, blunder), seed);
  return { ...s, arena: { entryId: 1, race: d.race, archetype: d.archetype, profession: d.profession, rating: 1000, bot: false } };
}

const play = (s: FightState) => {
  while (s.outcome === "ongoing") s = resolveRound(s, autoAction(s));
  return s;
};

describe("arena fighters", () => {
  it("are at full HP and Mana with the ring's ward, and carry nothing", () => {
    for (const archetype of ["warrior", "mage"] as ArchetypeId[]) {
      const f = arenaFighter(snap("orc", archetype, 12));
      const base = characterMaxHp("orc", archetype, 12);
      expect(f.maxHp).toBe(Math.round(base * ARENA_HP_MULTIPLIER[archetype]));
      expect(f.hp).toBe(f.maxHp);
      expect(f.healBase).toBe(base);
      expect(f.resource).toBe(archetype === "mage" ? f.maxResource : 0);
      expect(f.charges).toBe(0);
      expect(f.draughts).toBeUndefined();
      expect(isDuelist(f)).toBe(true);
    }
    expect(isDuelist(buildMob("Rat", 3))).toBe(false);
  });

  it("measure heals against the HP before the ward", () => {
    const p = arenaFighter(snap("human", "mage", 13));
    const hurt: FightState = { ...duel(snap("human", "mage", 13), snap("human", "warrior", 13), 1), player: { ...p, hp: 10 } };
    const after = resolveRound(hurt, { type: "skill", skillId: "mend" });
    const heal = after.log.find((e) => e.t === "heal");
    expect(heal).toMatchObject({ amount: Math.round(p.healBase! * 0.3) });
  });
});

describe("arena duels", () => {
  it("are deterministic", () => {
    const a = play(duel(snap("human", "warrior", 10), snap("dusk_elf", "mage", 10), 7));
    const b = play(duel(snap("human", "warrior", 10), snap("dusk_elf", "mage", 10), 7));
    expect(a).toEqual(b);
    expect(a.outcome).not.toBe("ongoing");
  });

  it("let the echo use its skills, marked as the enemy's", () => {
    const s = play(duel(snap("human", "warrior", 16), snap("human", "mage", 16), 3));
    const own = s.log.filter((e) => e.t === "hit" && e.who === "enemy").map((e) => (e.t === "hit" ? e.source : ""));
    expect(own.some((src) => src !== "attack")).toBe(true);
    // A warrior echo gains Focus and spends it.
    const w = play(duel(snap("human", "mage", 10), snap("orc", "warrior", 10), 5));
    expect(w.log.some((e) => e.t === "hit" && e.who === "enemy" && e.source === "heavy_blow")).toBe(true);
  });

  it("tag what the echo does to itself and to the player", () => {
    const base = duel(snap("human", "warrior", 20), snap("human", "mage", 20, "stormcaller"), 1);
    const seen = { stun: false, stunned: false, dot: false, heal: false };
    for (let seed = 1; seed < 40; seed++) {
      // An echo that knows only Storm Lash (stuns), Searing Brand (burns) and Mend, and starts hurt.
      let s: FightState = { ...base, rngState: seed, enemy: { ...base.enemy, skills: ["storm_lash", "searing_brand", "mend"], hp: Math.round(base.enemy.maxHp * 0.3) } };
      s = play(s);
      for (const e of s.log) {
        if (e.t === "stun" && e.who === "enemy") seen.stun = true;
        if (e.t === "stunned" && e.who === "player") seen.stunned = true;
        if (e.t === "dot" && e.who === "player") seen.dot = true;
        if (e.t === "heal" && e.who === "enemy") seen.heal = true;
      }
    }
    expect(seen).toEqual({ stun: true, stunned: true, dot: true, heal: true });
  });

  it("make a stunned player lose the chosen action", () => {
    const s = duel(snap("human", "warrior", 10), snap("human", "warrior", 10), 1);
    const stunned: FightState = { ...s, player: { ...s.player, effects: [{ kind: "stun", source: "shield_bash" }] } };
    const after = resolveRound(stunned, { type: "attack" });
    const fresh = after.log.slice(stunned.log.length);
    expect(fresh[0]).toEqual({ t: "stunned", who: "player" });
    expect(fresh.some((e) => e.t === "hit" && e.who === "player")).toBe(false);
    expect(after.player.effects.some((e) => e.kind === "stun")).toBe(false);
  });

  it("let the player yield at once, which ends the fight as fled", () => {
    const s = resolveRound(duel(snap("human", "warrior", 10), snap("human", "warrior", 10), 1), { type: "flee" });
    expect(s.outcome).toBe("fled");
    expect(s.log).toEqual([{ t: "flee", success: true }]);
  });

  it("end at the round limit with the larger share of HP winning", () => {
    let s = duel(snap("orc", "warrior", 10), snap("orc", "warrior", 10), 1);
    // Both sides become nearly unkillable, so the clock decides.
    s = { ...s, player: { ...s.player, hp: 1e6, maxHp: 1e6 }, enemy: { ...s.enemy, hp: 1e6, maxHp: 2e6 } };
    while (s.outcome === "ongoing") s = resolveRound(s, { type: "attack" });
    expect(s.round).toBe(ARENA_MAX_ROUNDS + 1);
    expect(s.log.at(-1)).toEqual({ t: "time" });
    expect(s.outcome).toBe("won");
  });

  it("have echoes blunder at the given rate", () => {
    let best = 0;
    let fumbled = 0;
    for (let seed = 1; seed <= 40; seed++) {
      const clean = play(duel(snap("human", "warrior", 12), snap("human", "mage", 12), seed));
      const sloppy = play(duel(snap("human", "warrior", 12), snap("human", "mage", 12), seed, 1));
      best += clean.log.filter((e) => e.t === "hit" && e.who === "enemy" && e.source !== "attack").length;
      fumbled += sloppy.log.filter((e) => e.t === "hit" && e.who === "enemy" && e.source !== "attack").length;
    }
    expect(best).toBeGreaterThan(0);
    expect(fumbled).toBe(0);
  });
});

describe("whoOf", () => {
  it("reads the side a mob fight implies when an entry has none", () => {
    expect(whoOf({ t: "heal", amount: 1, source: "mend" })).toBe("player");
    expect(whoOf({ t: "heal", amount: 1, source: "mend", who: "enemy" })).toBe("enemy");
    expect(whoOf({ t: "dot", name: "burn", amount: 1 })).toBe("enemy");
    expect(whoOf({ t: "stunned" })).toBe("enemy");
    expect(whoOf({ t: "fade", kind: "weaken" })).toBe("enemy");
    expect(whoOf({ t: "fade", kind: "guard" })).toBe("player");
    expect(whoOf({ t: "hit", who: "enemy", amount: 1, crit: false, source: "attack" })).toBe("enemy");
  });
});

describe("ratings", () => {
  it("follow Elo for the challenger and move the defender half as much", () => {
    expect(expectedScore(1000, 1000)).toBeCloseTo(0.5);
    expect(ratingChange(1000, 1000, true)).toEqual({ challenger: 16, defender: -8 });
    expect(ratingChange(1000, 1000, false)).toEqual({ challenger: -16, defender: 8 });
    const upset = ratingChange(800, 1200, true);
    expect(upset.challenger).toBeGreaterThan(28);
    expect(ratingChange(1200, 800, true).challenger).toBeLessThan(4);
  });
});

describe("matchmaking", () => {
  const entry = (id: number, rating: number, bot = false): ArenaEntry => ({
    id,
    characterId: bot ? null : id,
    botId: bot ? `b${id}` : null,
    name: `E${id}`,
    race: "human",
    archetype: "warrior",
    profession: null,
    level: bot ? null : 10,
    rating,
    wins: 0,
    losses: 0,
  });

  it("offers the nearest players first and tops up with sparring echoes", () => {
    const players = [entry(1, 1500), entry(2, 1010), entry(3, 990)];
    const bots = [entry(10, 1000, true), entry(11, 2000, true)];
    expect(pickOpponents(1000, players, bots).map((e) => e.id)).toEqual([1, 2, 3]);
    expect(pickOpponents(1000, [entry(2, 1010)], bots).map((e) => e.id)).toEqual([11, 2, 10]);
    expect(pickOpponents(1000, [], bots, 1).map((e) => e.id)).toEqual([10]);
  });

  it("refuses your own echoes and players out of level range", () => {
    const me = { characterId: 5, accountId: 1, level: 10 };
    expect(challengeProblem(me, { ...entry(5, 1000), accountId: 1 })).toMatch(/own echo/);
    expect(challengeProblem(me, { ...entry(6, 1000), accountId: 1 })).toMatch(/own characters/);
    expect(challengeProblem(me, { ...entry(7, 1000), level: 13, accountId: 2 })).toMatch(/levels/);
    expect(challengeProblem(me, { ...entry(7, 1000), level: 12, accountId: 2 })).toBeNull();
    expect(challengeProblem(me, { ...entry(8, 1000, true), accountId: null })).toBeNull();
  });
});

describe("sparring echoes", () => {
  it("have unique ids and names that are valid character names", () => {
    expect(new Set(ARENA_BOTS.map((b) => b.id)).size).toBe(ARENA_BOTS.length);
    for (const b of ARENA_BOTS) expect(b.name).toMatch(/^[A-Z][a-z]{2,15}$/);
  });

  it("get better gear and make fewer mistakes as their rating climbs", () => {
    const weak = botGear("warrior", 15, 800);
    const mid = botGear("warrior", 15, 1000);
    const strong = botGear("warrior", 15, 1400);
    expect(weak.weaponPower).toBeLessThan(mid.weaponPower);
    expect(mid.weaponPower).toBeLessThan(strong.weaponPower);
    expect(strong.hpBonus).toBeGreaterThan(0);
    expect(botGear("mage", 15, 1400).critBonus).toBeGreaterThan(0);
    expect(botGear("warrior", 1, 800).weaponPower).toBeGreaterThan(0);
    expect(botBlunder(800)).toBe(0.35);
    expect(botBlunder(1100)).toBeCloseTo(0.15);
    expect(botBlunder(1300)).toBe(0);
    expect(botSnapshot(ARENA_BOTS[0]!, 20, 1000).profession).toBe(ARENA_BOTS[0]!.profession);
    expect(botSnapshot(ARENA_BOTS[0]!, 19, 1000).profession).toBeNull();
  });

  it("are easy at the bottom of the ladder and hard at the top", () => {
    const rate = (rating: number) => {
      let won = 0;
      let n = 0;
      for (const level of [8, 14, 20])
        for (const race of RACES)
          for (const archetype of ["warrior", "mage"] as ArchetypeId[])
            for (const b of ARENA_BOTS.filter((x) => Math.abs(x.rating - rating) <= 60))
              for (let seed = 1; seed <= 3; seed++) {
                const me = snap(race, archetype, level, level === 20 ? (archetype === "warrior" ? "vanguard" : "stormcaller") : null, "Me");
                const s = startFight(arenaFighter(me), arenaFighter(botSnapshot(b, level, b.rating), botBlunder(b.rating)), seed * 31 + level);
                if (play({ ...s, arena: { entryId: 1, race: b.race, archetype: b.archetype, profession: null, rating: b.rating, bot: true } }).outcome === "won") won++;
                n++;
              }
      return won / n;
    };
    const low = rate(800);
    const high = rate(1420);
    expect(low).toBeGreaterThan(0.7);
    expect(high).toBeLessThan(0.45);
  });
});

describe("arena balance", () => {
  // Every build fights every build at four levels, the reference gear of its level on both sides.
  const builds = (level: number) =>
    RACES.flatMap((race) =>
      (["warrior", "mage"] as ArchetypeId[]).flatMap((archetype) =>
        (level === 20 ? (archetype === "warrior" ? (["vanguard", "reaver"] as const) : (["stormcaller", "hexbinder"] as const)) : [null]).map((p) => snap(race, archetype, level, p)),
      ),
    );

  for (const level of [5, 10, 15, 20]) {
    it(`keeps level ${level} duels fair to both archetypes and to who goes first`, () => {
      const bs = builds(level);
      let first = 0;
      let n = 0;
      let rounds = 0;
      const wins: Record<ArchetypeId, [number, number]> = { warrior: [0, 0], mage: [0, 0] };
      for (const a of bs)
        for (const d of bs)
          for (let seed = 1; seed <= 8; seed++) {
            const s = play(duel(a, d, seed * 104729));
            const won = s.outcome === "won";
            n++;
            rounds += s.round - 1;
            if (won) first++;
            wins[a.archetype][0] += won ? 1 : 0;
            wins[a.archetype][1]++;
            wins[d.archetype][0] += won ? 0 : 1;
            wins[d.archetype][1]++;
          }
      expect(first / n).toBeGreaterThan(0.4);
      expect(first / n).toBeLessThan(0.6);
      expect(rounds / n).toBeGreaterThan(6);
      expect(rounds / n).toBeLessThan(ARENA_MAX_ROUNDS * 0.8);
      for (const [w, t] of Object.values(wins)) {
        expect(w / t).toBeGreaterThan(0.25);
        expect(w / t).toBeLessThan(0.75);
      }
    });
  }
});
