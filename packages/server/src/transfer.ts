/**
 * Moving a character between accounts or servers as a JSON file: what goes
 * into the file, how a file is checked before it is trusted, and the
 * `character` command line (src/character-cli.ts is its entry point).
 *
 * A file holds the character and everything it owns. It leaves out the
 * account (email, password), the fight in progress, chat lines, chronicle
 * entries and fallen markers: those belong to the world, not the character.
 */
import { readFile, writeFile } from "node:fs/promises";
import {
  MAX_CHARACTERS_PER_ACCOUNT,
  MAX_LEVEL,
  NODES,
  PROFESSIONS,
  QUESTS,
  RARITIES,
  RECIPES,
  isArchetypeId,
  isEquipment,
  isProfessionId,
  isRaceId,
  itemTemplate,
  normalizeCharacterName,
  normalizeEmail,
  slotOf,
  validateCharacterName,
  type ArchetypeId,
  type CharacterSummary,
  type Item,
  type NewItem,
  type QuestLog,
  type RaceId,
} from "@l2n/shared";
import type { CharacterProgress, Store } from "./store/index.js";

export const EXPORT_FORMAT = "l2n-character";
export const EXPORT_VERSION = 1;

export interface CharacterExport {
  format: typeof EXPORT_FORMAT;
  version: typeof EXPORT_VERSION;
  exportedAt: string;
  character: { name: string; race: RaceId; archetype: ArchetypeId; hp: number; resource: number } & CharacterProgress;
  items: NewItem[];
}

export function toExport(c: CharacterSummary, items: Item[], now: Date): CharacterExport {
  return {
    format: EXPORT_FORMAT,
    version: EXPORT_VERSION,
    exportedAt: now.toISOString(),
    character: {
      name: c.name,
      race: c.race,
      archetype: c.archetype,
      profession: c.profession,
      level: c.level,
      xp: c.xp,
      hp: c.hp,
      resource: c.resource,
      silver: c.silver,
      location: c.location,
      autoCharges: c.autoCharges,
      recipes: [...c.recipes],
      quests: structuredClone(c.quests),
    },
    items: items.map(({ id: _, ...i }) => ({ ...i })),
  };
}

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const isInt = (v: unknown, min: number, max = Number.MAX_SAFE_INTEGER): v is number =>
  typeof v === "number" && Number.isInteger(v) && v >= min && v <= max;
const ITEM_LOCATIONS = ["bag", "equipped", "warehouse"];
const BONUSES = ["crit", "hp"];

/**
 * Check a parsed file against the game's data and rules. Returns the export,
 * or every problem found. Files are edited by hand and come from other
 * servers, so nothing in them is trusted.
 */
export function parseExport(data: unknown): { ok: true; value: CharacterExport } | { ok: false; errors: string[] } {
  const errors: string[] = [];
  const fail = (msg: string) => ({ ok: false as const, errors: [...errors, msg] });
  if (!isObject(data) || data.format !== EXPORT_FORMAT) return fail(`Not an L2N character file (format must be "${EXPORT_FORMAT}").`);
  if (data.version !== EXPORT_VERSION) return fail(`Unsupported file version ${String(data.version)}; this server reads version ${EXPORT_VERSION}.`);
  const c = data.character;
  if (!isObject(c)) return fail("character is missing.");

  if (typeof c.name !== "string" || validateCharacterName(c.name)) errors.push(`character.name: ${typeof c.name === "string" ? validateCharacterName(c.name) : "missing."}`);
  if (!isRaceId(c.race)) errors.push(`character.race: unknown race ${JSON.stringify(c.race)}.`);
  if (!isArchetypeId(c.archetype)) errors.push(`character.archetype: unknown class ${JSON.stringify(c.archetype)}.`);
  if (c.profession !== null && !(isProfessionId(c.profession) && PROFESSIONS[c.profession].archetype === c.archetype))
    errors.push(`character.profession: ${JSON.stringify(c.profession)} is not a profession of ${String(c.archetype)}.`);
  if (!isInt(c.level, 1, MAX_LEVEL)) errors.push(`character.level must be a whole number from 1 to ${MAX_LEVEL}.`);
  for (const k of ["xp", "hp", "resource", "silver"] as const) if (!isInt(c[k], 0)) errors.push(`character.${k} must be a whole number, 0 or more.`);
  if (typeof c.location !== "string" || !Object.hasOwn(NODES, c.location)) errors.push(`character.location: unknown place ${JSON.stringify(c.location)}.`);
  if (typeof c.autoCharges !== "boolean") errors.push("character.autoCharges must be true or false.");
  if (!Array.isArray(c.recipes) || c.recipes.some((r) => typeof r !== "string" || !Object.hasOwn(RECIPES, r)))
    errors.push("character.recipes must list known recipe ids.");
  else if (new Set(c.recipes).size !== c.recipes.length) errors.push("character.recipes lists a recipe twice.");
  if (!isObject(c.quests)) errors.push("character.quests must be an object.");
  else
    for (const [id, e] of Object.entries(c.quests)) {
      if (!Object.hasOwn(QUESTS, id)) errors.push(`character.quests: unknown quest ${id}.`);
      else if (
        !isObject(e) ||
        (e.status !== "active" && e.status !== "done") ||
        !Array.isArray(e.progress) ||
        e.progress.length !== QUESTS[id]!.objectives.length ||
        e.progress.some((n) => !isInt(n, 0))
      )
        errors.push(`character.quests.${id} must be { status: "active" | "done", progress: [one count per objective] }.`);
    }

  if (!Array.isArray(data.items)) errors.push("items must be a list.");
  else {
    const seen = new Set<string>();
    data.items.forEach((i: unknown, n) => {
      const at = `items[${n}]`;
      if (!isObject(i)) return errors.push(`${at} must be an object.`);
      const t = typeof i.templateId === "string" ? itemTemplate(i.templateId) : undefined;
      if (!t) return errors.push(`${at}: unknown item ${JSON.stringify(i.templateId)}.`);
      if (!isInt(i.quantity, 1)) errors.push(`${at}.quantity must be a whole number, 1 or more.`);
      if (typeof i.location !== "string" || !ITEM_LOCATIONS.includes(i.location)) errors.push(`${at}.location must be bag, equipped or warehouse.`);
      if (isEquipment(t)) {
        if (!isInt(i.itemLevel, 1, MAX_LEVEL)) errors.push(`${at}.itemLevel must be from 1 to ${MAX_LEVEL} for equipment.`);
        if (typeof i.rarity !== "string" || !(RARITIES as string[]).includes(i.rarity)) errors.push(`${at}.rarity must be common, uncommon or rare.`);
        if (i.bonus !== null && (i.rarity !== "rare" || !BONUSES.includes(i.bonus as string))) errors.push(`${at}.bonus must be null, or crit or hp on a rare item.`);
        if (i.quantity !== 1) errors.push(`${at}: equipment comes one piece at a time (quantity 1).`);
      } else {
        if (i.itemLevel !== null || i.rarity !== null || i.bonus !== null) errors.push(`${at}: only equipment has itemLevel, rarity and bonus (set them to null).`);
        if (i.location === "equipped") errors.push(`${at}: ${t.name} cannot be worn.`);
      }
      // The same rules as the database: one item per worn slot, one stack per place.
      const key = i.location === "equipped" ? `the ${slotOf(t.id)} slot` : isEquipment(t) ? undefined : `a ${String(i.location)} stack of ${t.id}`;
      if (key && seen.has(key)) errors.push(`${at}: more than one item in ${key}.`);
      if (key) seen.add(key);
    });
  }
  if (errors.length) return { ok: false, errors };
  // Copy only known fields, so extra keys in a hand-edited file go nowhere.
  const v = data as unknown as CharacterExport;
  const quests: QuestLog = Object.fromEntries(Object.entries(v.character.quests).map(([id, e]) => [id, { status: e.status, progress: [...e.progress] }]));
  const clean = toExport(
    { ...v.character, quests, id: 0, createdAt: "" },
    v.items.map((i) => ({ id: 0, templateId: i.templateId, itemLevel: i.itemLevel, rarity: i.rarity, bonus: i.bonus, quantity: i.quantity, location: i.location })),
    new Date(0),
  );
  return { ok: true, value: { ...clean, exportedAt: typeof data.exportedAt === "string" ? data.exportedAt : "" } };
}

export type ImportResult =
  | { ok: true; character: CharacterSummary }
  | { ok: false; error: string };

/** Create the character in the file on an existing account, optionally under another name. */
export async function importCharacter(store: Store, file: CharacterExport, accountEmail: string, rename?: string): Promise<ImportResult> {
  const name = normalizeCharacterName(rename ?? file.character.name);
  const bad = validateCharacterName(name);
  if (bad) return { ok: false, error: bad };
  const account = await store.findAccountByEmail(normalizeEmail(accountEmail));
  if (!account) return { ok: false, error: `No account with email ${accountEmail}. The player signs up first.` };
  const { hp, resource, race, archetype, ...rest } = file.character;
  const progress: CharacterProgress = {
    profession: rest.profession,
    level: rest.level,
    xp: rest.xp,
    silver: rest.silver,
    location: rest.location,
    autoCharges: rest.autoCharges,
    recipes: rest.recipes,
    quests: rest.quests,
  };
  const created = await store.createCharacter({
    accountId: account.id,
    name,
    race,
    archetype,
    hp,
    resource,
    maxPerAccount: MAX_CHARACTERS_PER_ACCOUNT,
    items: file.items,
    progress,
  });
  if (created === "name_taken") return { ok: false, error: `The name ${name} is taken. Import under another one with --name <Name>.` };
  if (created === "limit_reached")
    return { ok: false, error: `${account.email} already has ${MAX_CHARACTERS_PER_ACCOUNT} characters, the most an account can have.` };
  return { ok: true, character: created };
}

export const USAGE = `Usage:
  character export <Name> [file]                          write the character to file (or stdout)
  character import <file> --account <email> [--name <Name>]   create it on that account ("-" reads stdin)`;

export interface CliIo {
  store: Store;
  now?: () => Date;
  out: (text: string) => void;
  err: (text: string) => void;
  /** Read a file, or stdin for "-". */
  read?: (path: string) => Promise<string>;
  write?: (path: string, text: string) => Promise<void>;
}

const readStdin = async () => {
  const chunks: Buffer[] = [];
  for await (const c of process.stdin) chunks.push(c as Buffer);
  return Buffer.concat(chunks).toString("utf8");
};

/** Run `character <args>`; resolves to the process exit code. */
export async function runCharacterCli(args: string[], io: CliIo): Promise<number> {
  const read = io.read ?? ((p: string) => (p === "-" ? readStdin() : readFile(p, "utf8")));
  const write = io.write ?? ((p: string, t: string) => writeFile(p, t, { flag: "wx" }));
  const [command, target, ...rest] = args;
  const flags = new Map<string, string>();
  const positional: string[] = [];
  for (let i = 0; i < rest.length; i++) {
    const a = rest[i]!;
    if (a === "--account" || a === "--name") {
      const v = rest[++i];
      if (v === undefined) return usage(io, `${a} needs a value.`);
      flags.set(a, v);
    } else if (a.startsWith("--")) return usage(io, `Unknown option ${a}.`);
    else positional.push(a);
  }

  if (command === "export" && target && positional.length <= 1 && flags.size === 0) {
    const found = await io.store.findCharacterByName(target);
    if (!found) {
      io.err(`No character named ${target}.`);
      return 1;
    }
    const items = await io.store.listItems(found.character.id);
    const text = JSON.stringify(toExport(found.character, items, (io.now ?? (() => new Date()))()), null, 2) + "\n";
    const file = positional[0];
    if (!file || file === "-") io.out(text);
    else {
      try {
        await write(file, text);
      } catch (e) {
        io.err((e as { code?: string }).code === "EEXIST" ? `${file} already exists; not overwriting it.` : `Cannot write ${file}: ${(e as Error).message}`);
        return 1;
      }
      io.err(`Exported ${found.character.name} (level ${found.character.level}, ${items.length} items) to ${file}.`);
    }
    return 0;
  }

  if (command === "import" && target && positional.length === 0) {
    const email = flags.get("--account");
    if (!email) return usage(io, "import needs --account <email>.");
    let data: unknown;
    try {
      data = JSON.parse(await read(target));
    } catch (e) {
      io.err(`Cannot read ${target}: ${(e as Error).message}`);
      return 1;
    }
    const parsed = parseExport(data);
    if (!parsed.ok) {
      io.err(`${target} is not a valid character file:\n  ${parsed.errors.join("\n  ")}`);
      return 1;
    }
    const result = await importCharacter(io.store, parsed.value, email, flags.get("--name"));
    if (!result.ok) {
      io.err(result.error);
      return 1;
    }
    io.err(`Imported ${result.character.name} (level ${result.character.level}, ${parsed.value.items.length} items) into ${normalizeEmail(email)}.`);
    return 0;
  }

  return usage(io);
}

function usage(io: CliIo, problem?: string) {
  io.err(problem ? `${problem}\n${USAGE}` : USAGE);
  return 1;
}
