import { describe, expect, it } from "vitest";
import { MemoryStore } from "../src/store/index.js";
import { EXPORT_FORMAT, parseExport, runCharacterCli, toExport, type CharacterExport } from "../src/transfer.js";
import { gear, setup, stack } from "./helpers.js";

const NOW = new Date("2026-11-30T12:00:00Z");

/** Run the CLI against a store with an in-memory file system. */
function cli(store: MemoryStore, files: Record<string, string> = {}) {
  const out: string[] = [];
  const err: string[] = [];
  const run = (...args: string[]) =>
    runCharacterCli(args, {
      store,
      now: () => NOW,
      out: (t) => out.push(t),
      err: (t) => err.push(t),
      read: async (p) => {
        if (!Object.hasOwn(files, p)) throw new Error("ENOENT");
        return files[p]!;
      },
      write: async (p, t) => {
        if (Object.hasOwn(files, p)) throw Object.assign(new Error("exists"), { code: "EEXIST" });
        files[p] = t;
      },
    });
  return { run, out, err, files };
}

/** A levelled character with gear, stacks, recipes and quests, on g@example.com. */
async function veteran() {
  const s = await setup({ archetype: "warrior" });
  await s.force({ level: 12, xp: 345, silver: 999, profession: null, location: "brackwell_smithy", autoCharges: false, recipes: ["whetstones_1"], quests: { mud_and_rats: { status: "done", progress: [5] } } });
  await s.give(stack("iron_scrap", 7), stack("iron_scrap", 3, "warehouse"), gear("ironbound_warrior_weapon", 9, { rarity: "rare", bonus: "hp" }));
  await s.store.createAccount("new@example.com", "h");
  return s;
}

const exported = async (store: MemoryStore) => {
  const c = cli(store);
  expect(await c.run("export", "grosh")).toBe(0);
  return JSON.parse(c.out.join("")) as CharacterExport;
};

describe("character export", () => {
  it("writes the character and everything it owns, without ids or account", async () => {
    const { store } = await veteran();
    const file = await exported(store);
    expect(file).toMatchObject({
      format: EXPORT_FORMAT,
      version: 1,
      exportedAt: NOW.toISOString(),
      character: { name: "Grosh", race: "orc", archetype: "warrior", level: 12, xp: 345, silver: 999, location: "brackwell_smithy", autoCharges: false, recipes: ["whetstones_1"], quests: { mud_and_rats: { status: "done", progress: [5] } } },
    });
    expect(file.items).toContainEqual({ templateId: "iron_scrap", itemLevel: null, rarity: null, bonus: null, quantity: 3, location: "warehouse" });
    expect(file.items).toContainEqual({ templateId: "ironbound_warrior_weapon", itemLevel: 9, rarity: "rare", bonus: "hp", quantity: 1, location: "bag" });
    expect(file.items.some((i) => i.location === "equipped")).toBe(true);
    expect(JSON.stringify(file)).not.toMatch(/"id"|example\.com/);
  });

  it("writes to a file and never overwrites one", async () => {
    const { store } = await veteran();
    const c = cli(store, { "taken.json": "{}" });
    expect(await c.run("export", "Grosh", "grosh.json")).toBe(0);
    expect(JSON.parse(c.files["grosh.json"]!).character.name).toBe("Grosh");
    expect(c.err.at(-1)).toMatch(/Exported Grosh \(level 12, \d+ items\) to grosh\.json/);
    expect(await c.run("export", "Grosh", "taken.json")).toBe(1);
    expect(c.err.at(-1)).toMatch(/already exists/);
    expect(c.files["taken.json"]).toBe("{}");
  });

  it("reports a missing character", async () => {
    const c = cli(new MemoryStore());
    expect(await c.run("export", "Nobody")).toBe(1);
    expect(c.err).toEqual(["No character named Nobody."]);
  });
});

describe("character import", () => {
  it("round-trips into another account under a new name", async () => {
    const { store, items, id } = await veteran();
    const file = await exported(store);
    const c = cli(store, { "g.json": JSON.stringify(file) });
    expect(await c.run("import", "g.json", "--account", "NEW@example.com", "--name", "brosh")).toBe(0);
    expect(c.err.at(-1)).toMatch(/Imported Brosh \(level 12, \d+ items\) into new@example\.com/);
    const found = await store.findCharacterByName("Brosh");
    const target = await store.findAccountByEmail("new@example.com");
    expect(found?.accountId).toBe(target!.id);
    const { id: _, createdAt: __, name, ...rest } = found!.character;
    const { name: _n, ...expected } = file.character;
    expect(rest).toEqual(expected);
    const strip = (xs: { id: number }[]) => xs.map(({ id: _i, ...x }) => x);
    expect(strip(await store.listItems(found!.character.id))).toEqual(strip(await items()));
    // The original stays where it was.
    expect((await store.findCharacterByName("Grosh"))?.character.id).toBe(id);
    expect(name).toBe("Brosh");
  });

  it("refuses a name that is taken and suggests --name", async () => {
    const { store } = await veteran();
    const c = cli(store, { "g.json": JSON.stringify(await exported(store)) });
    expect(await c.run("import", "g.json", "--account", "new@example.com")).toBe(1);
    expect(c.err.at(-1)).toMatch(/The name Grosh is taken\. Import under another one with --name/);
    expect(await c.run("import", "g.json", "--account", "new@example.com", "--name", "x1")).toBe(1);
    expect(c.err.at(-1)).toMatch(/Name must be/);
  });

  it("needs an existing account with room for the character", async () => {
    const { store } = await veteran();
    const c = cli(store, { "g.json": JSON.stringify(await exported(store)) });
    expect(await c.run("import", "g.json", "--account", "ghost@example.com", "--name", "Ghost")).toBe(1);
    expect(c.err.at(-1)).toMatch(/No account with email ghost@example\.com/);
    for (const n of ["Bea", "Ceb", "Dec"]) expect(await c.run("import", "g.json", "--account", "g@example.com", "--name", n)).toBe(0);
    expect(await c.run("import", "g.json", "--account", "g@example.com", "--name", "Fifth")).toBe(1);
    expect(c.err.at(-1)).toMatch(/already has 4 characters/);
  });

  it("rejects broken files with every problem listed", async () => {
    const { store } = await veteran();
    const good = await exported(store);
    const bad = structuredClone(good) as unknown as { character: Record<string, unknown>; items: Record<string, unknown>[] };
    Object.assign(bad.character, { race: "goblin", level: 99, silver: -1, location: "moon", recipes: ["nope"], profession: "stormcaller", quests: { mud_and_rats: { status: "done", progress: [] } } });
    bad.items.push({ templateId: "iron_scrap", itemLevel: null, rarity: null, bonus: null, quantity: 1, location: "equipped" });
    bad.items.push({ templateId: "unobtainium", quantity: 1, location: "bag" });
    const c = cli(store, { "bad.json": JSON.stringify(bad), "junk.json": "not json", "other.json": "{}" });
    expect(await c.run("import", "bad.json", "--account", "new@example.com")).toBe(1);
    const msg = c.err.at(-1)!;
    for (const part of ["unknown race", "character.level", "character.silver", "unknown place", "recipe ids", "not a profession of warrior", "character.quests.mud_and_rats", "cannot be worn", "unknown item"]) expect(msg).toContain(part);
    expect(await c.run("import", "junk.json", "--account", "new@example.com")).toBe(1);
    expect(c.err.at(-1)).toMatch(/Cannot read junk\.json/);
    expect(await c.run("import", "missing.json", "--account", "new@example.com")).toBe(1);
    expect(await c.run("import", "other.json", "--account", "new@example.com")).toBe(1);
    expect(c.err.at(-1)).toMatch(/Not an L2N character file/);
    expect(await store.findCharacterByName("Grosh")).toBeDefined();
    expect((await store.listCharacters((await store.findAccountByEmail("new@example.com"))!.id)).length).toBe(0);
  });
});

describe("parseExport", () => {
  const base = (): CharacterExport =>
    toExport(
      { id: 1, name: "Ilwen", race: "dawn_elf", archetype: "mage", profession: "stormcaller", level: 20, xp: 0, hp: 200, resource: 90, silver: 5, location: "brackwell_square", autoCharges: true, recipes: [], quests: {}, createdAt: "" },
      [],
      NOW,
    );

  it("accepts a valid file and drops unknown fields", () => {
    const f = { ...base(), extra: 1, character: { ...base().character, secret: "x" }, items: [{ ...gear("ironbound_mage_weapon", 5), location: "equipped", id: 7 }] };
    const r = parseExport(f);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.value.character).not.toHaveProperty("secret");
    expect(r.value).not.toHaveProperty("extra");
    expect(r.value.items[0]).not.toHaveProperty("id");
  });

  it("checks the version and item rules", () => {
    expect(parseExport({ ...base(), version: 2 })).toMatchObject({ ok: false, errors: [expect.stringMatching(/version 2/)] });
    expect(parseExport({ ...base(), character: undefined })).toMatchObject({ ok: false, errors: ["character is missing."] });
    const r = parseExport({
      ...base(),
      items: [
        { ...gear("ironbound_mage_weapon", 5), location: "equipped" },
        { ...gear("ironbound_mage_weapon", 6), location: "equipped" },
        { ...gear("ironbound_mage_head", 0), rarity: "epic", bonus: "crit", quantity: 2 },
        { ...stack("marsh_herb", 1), itemLevel: 3 },
        stack("marsh_herb", 1),
        stack("marsh_herb", 0),
        "nope",
      ],
    });
    expect(r.ok).toBe(false);
    if (r.ok) return;
    const all = r.errors.join("\n");
    for (const part of ["more than one item in the weapon slot", "itemLevel must be from 1", "rarity must be", "bonus must be null", "quantity 1", "only equipment has", "more than one item in a bag stack", "quantity must be", "items[6] must be an object"]) expect(all).toContain(part);
  });
});

describe("character command line", () => {
  it("prints usage for bad arguments", async () => {
    const c = cli(new MemoryStore());
    for (const args of [[], ["export"], ["import", "f.json"], ["import", "f.json", "--account"], ["export", "X", "--force"], ["dance"]]) {
      expect(await c.run(...args)).toBe(1);
      expect(c.err.at(-1)).toContain("Usage:");
    }
  });
});
