/**
 * The async arena (the Ember Ring in Brackwell Square): you fight the echo of
 * another character as it was when its owner last visited the ring, played by
 * the auto-battle policy. Sparring echoes (bots) fill the ladder while there
 * are few players. Source: docs/design.md, section "Arena".
 */
import { buildPlayer, type PlayerCombatant } from "./combat.js";
import { clamp } from "./formulas.js";
import { fullSet, gearStats, type GearStats } from "./items.js";
import { playerInputFor } from "./progression.js";
import type { Rarity } from "./data/items.js";
import type { ArchetypeId, ProfessionId, RaceId } from "./types.js";

/** The `mobId` an arena fight is stored with. */
export const ARENA_MOB_ID = "arena";

/** Level needed to enter the ring. */
export const ARENA_MIN_LEVEL = 5;
/** Players' echoes are offered only within this many levels of you. Sparring echoes take your level. */
export const ARENA_LEVEL_RANGE = 2;
export const ARENA_START_RATING = 1000;
/** Elo K factor for the challenger; the defender's rating moves by half as much. */
export const ARENA_K = 32;
/** Opponents offered at a time. */
export const ARENA_OFFERS = 3;
/**
 * The ring's ward multiplies max HP. Players hit far harder than mobs of
 * their level, so without it a duel would be over in two or three blows and
 * decided by who strikes first. Heals and wards stay a share of the HP
 * before the multiplier. Mages get more, as warriors outlast them in long
 * fights; the balance test in test/arena.test.ts checks the result.
 */
export const ARENA_HP_MULTIPLIER: Record<ArchetypeId, number> = { warrior: 3, mage: 4 };

/** What an echo is made from: the character's build when it last visited the ring. */
export interface ArenaSnapshot {
  name: string;
  race: RaceId;
  archetype: ArchetypeId;
  profession: ProfessionId | null;
  level: number;
  gear: GearStats;
}

/** A row of the ladder: a character's echo or a sparring echo. */
export interface ArenaEntry {
  id: number;
  /** Null for a sparring echo. */
  characterId: number | null;
  /** Set for a sparring echo (an id in ARENA_BOTS). */
  botId: string | null;
  name: string;
  race: RaceId;
  archetype: ArchetypeId;
  profession: ProfessionId | null;
  /** Null for a sparring echo, which takes the challenger's level. */
  level: number | null;
  rating: number;
  wins: number;
  losses: number;
}

/** What the arena window shows (GET /api/characters/:id/arena). */
export interface ArenaView {
  /** Why the character cannot fight in the ring right now, if it cannot. */
  closed: string | null;
  /** The character's own row, once it has entered the ring (from level ARENA_MIN_LEVEL). */
  entry: ArenaEntry | null;
  rank: number | null;
  /** Who can be challenged; a sparring echo's level is the challenger's. */
  offers: ArenaEntry[];
  ladder: ArenaEntry[];
}

/** A fighter for the ring, the challenger or an echo: full HP and Mana, no charges, no draughts, the ring's ward on HP. */
export function arenaFighter(s: ArenaSnapshot, blunder = 0): PlayerCombatant {
  const p = buildPlayer(
    playerInputFor({ name: s.name, race: s.race, archetype: s.archetype, profession: s.profession, level: s.level, xp: 0, hp: Infinity, resource: Infinity, gear: s.gear }),
  );
  p.healBase = p.maxHp;
  p.maxHp = Math.round(p.maxHp * ARENA_HP_MULTIPLIER[s.archetype]);
  p.hp = p.maxHp;
  if (blunder > 0) p.blunder = blunder;
  return p;
}

/** Chance the challenger wins, by rating. */
export const expectedScore = (rating: number, foe: number) => 1 / (1 + 10 ** ((foe - rating) / 400));

/** How both ratings move after a fight: the challenger by K, the defender by half as much the other way. */
export function ratingChange(challenger: number, defender: number, won: boolean): { challenger: number; defender: number } {
  const delta = Math.round(ARENA_K * ((won ? 1 : 0) - expectedScore(challenger, defender)));
  return { challenger: delta, defender: -Math.round(delta / 2) };
}

/** A sparring echo: a made-up fighter the ring conjures. Rating is where it starts on the ladder. */
export interface ArenaBot {
  id: string;
  name: string;
  race: RaceId;
  archetype: ArchetypeId;
  /** Taken once the echo fights a level 20 challenger. */
  profession: ProfessionId;
  rating: number;
}

const bot = (name: string, race: RaceId, archetype: ArchetypeId, profession: ProfessionId, rating: number): ArenaBot => ({
  id: name.toLowerCase(),
  name,
  race,
  archetype,
  profession,
  rating,
});

/** Sparring echoes, from weakest to strongest. Names are our own. */
export const ARENA_BOTS: ArenaBot[] = [
  bot("Pell", "human", "warrior", "vanguard", 760),
  bot("Mirren", "dawn_elf", "mage", "hexbinder", 790),
  bot("Grusk", "orc", "warrior", "reaver", 820),
  bot("Tobba", "dwarf", "mage", "stormcaller", 850),
  bot("Isolde", "dusk_elf", "mage", "stormcaller", 880),
  bot("Harl", "human", "mage", "hexbinder", 910),
  bot("Brannoc", "dwarf", "warrior", "vanguard", 940),
  bot("Seyla", "dawn_elf", "warrior", "reaver", 970),
  bot("Ulgar", "orc", "mage", "hexbinder", 1000),
  bot("Vesk", "dusk_elf", "warrior", "reaver", 1020),
  bot("Corwen", "human", "warrior", "reaver", 1040),
  bot("Aelith", "dawn_elf", "mage", "stormcaller", 1060),
  bot("Durna", "dwarf", "warrior", "vanguard", 1080),
  bot("Mokra", "orc", "warrior", "vanguard", 1100),
  bot("Nyssa", "dusk_elf", "mage", "hexbinder", 1130),
  bot("Edric", "human", "mage", "stormcaller", 1160),
  bot("Thrain", "dwarf", "mage", "hexbinder", 1190),
  bot("Lirael", "dawn_elf", "warrior", "vanguard", 1220),
  bot("Skarn", "orc", "warrior", "reaver", 1260),
  bot("Vaelis", "dusk_elf", "mage", "stormcaller", 1300),
  bot("Rowan", "human", "warrior", "vanguard", 1340),
  bot("Kethra", "dusk_elf", "warrior", "reaver", 1380),
  bot("Oskar", "dwarf", "warrior", "vanguard", 1420),
  bot("Ysolde", "dawn_elf", "mage", "hexbinder", 1460),
];
export const ARENA_BOT_BY_ID: Record<string, ArenaBot> = Object.fromEntries(ARENA_BOTS.map((b) => [b.id, b]));

/**
 * How well a sparring echo is kitted at a rating: below 900 its gear is two
 * item levels behind, below 1100 one behind; from 1150 it is Uncommon, from
 * 1300 Rare (warriors' rare pieces add HP, mages' crit).
 */
export function botGear(archetype: ArchetypeId, level: number, rating: number): GearStats {
  const behind = rating < 900 ? 2 : rating < 1100 ? 1 : 0;
  const rarity: Rarity = rating >= 1300 ? "rare" : rating >= 1150 ? "uncommon" : "common";
  const items = fullSet(archetype, clamp(level - behind, 1, level)).map((i) => ({
    ...i,
    rarity,
    bonus: rarity === "rare" ? (archetype === "warrior" ? ("hp" as const) : ("crit" as const)) : null,
  }));
  return gearStats(items);
}

/** Chance a sparring echo makes a plain attack instead of its best move: 35% at 900 and below, none from 1250. */
export const botBlunder = (rating: number) => clamp((1250 - rating) / 1000, 0, 0.35);

/** The echo a sparring bot shows to a challenger of `level`. */
export function botSnapshot(b: ArenaBot, level: number, rating: number): ArenaSnapshot {
  return {
    name: b.name,
    race: b.race,
    archetype: b.archetype,
    profession: level >= 20 ? b.profession : null,
    level,
    gear: botGear(b.archetype, level, rating),
  };
}

/**
 * Who the ring offers: the players' echoes nearest your rating (the server
 * passes only those within ARENA_LEVEL_RANGE levels and of other accounts),
 * topped up with the nearest sparring echoes. Strongest first.
 */
export function pickOpponents(rating: number, players: ArenaEntry[], bots: ArenaEntry[], n = ARENA_OFFERS): ArenaEntry[] {
  const near = (a: ArenaEntry, b: ArenaEntry) => Math.abs(a.rating - rating) - Math.abs(b.rating - rating) || a.id - b.id;
  const picked = [...players].sort(near).slice(0, n);
  picked.push(...[...bots].sort(near).slice(0, n - picked.length));
  return picked.sort((a, b) => b.rating - a.rating || a.id - b.id);
}

/** Whether a character may challenge an entry: never itself, a player's echo only within the level range. */
export function challengeProblem(me: { characterId: number; accountId: number; level: number }, foe: ArenaEntry & { accountId: number | null }): string | null {
  if (foe.characterId === me.characterId) return "You cannot fight your own echo.";
  if (foe.botId) return null;
  if (foe.accountId === me.accountId) return "You cannot fight the echoes of your own characters.";
  if (foe.level === null || Math.abs(foe.level - me.level) > ARENA_LEVEL_RANGE) return `That echo is not within ${ARENA_LEVEL_RANGE} levels of you.`;
  return null;
}
