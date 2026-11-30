import { describe, expect, it } from "vitest";
import { ITEMS, MOBS, NODES, dropSources, mobNodes } from "../src/index.js";

describe("drop sources", () => {
  it("lists every mob whose drop table has the item, lowest level first", () => {
    const hide = dropSources("rough_hide");
    const expected = Object.values(MOBS).filter((m) => m.drops.some((d) => d.item === "rough_hide")).map((m) => m.id);
    expect(hide.map((s) => s.mob.id).sort()).toEqual(expected.sort());
    expect(hide[0]!.mob.id).toBe("mire_rat");
    for (let i = 1; i < hide.length; i++) expect(hide[i]!.mob.level).toBeGreaterThanOrEqual(hide[i - 1]!.mob.level);
  });

  it("carries the chance, the stack size and where the mob is met", () => {
    const scrap = dropSources("iron_scrap").find((s) => s.mob.id === "drowned_scavenger")!;
    expect(scrap).toMatchObject({ chance: 0.5, max: 2, zone: "mossgate_fields", nodes: ["mossgate_drowned_mill"] });
    expect(dropSources("marsh_herb").find((s) => s.mob.id === "mire_rat")!.max).toBe(1);
  });

  it("finds bosses and quest foes too, not only hunting mobs", () => {
    expect(mobNodes("ashen_warden").map((n) => NODES[n]!.boss)).toEqual(["ashen_warden"]);
    expect(mobNodes("burrow_queen").map((n) => NODES[n]!.questFoe?.mob)).toEqual(["burrow_queen"]);
    const blade = dropSources("recipe_steelsworn_blade").map((s) => s.mob.id);
    expect(blade).toEqual(["brood_matron", "bone_colossus", "ashen_warden"]);
  });

  it("is empty for items no mob drops", () => {
    expect(dropSources("healing_draught")).toEqual([]);
    expect(dropSources("no_such_item")).toEqual([]);
  });

  it("every resource drops somewhere, and every mob is met on the map", () => {
    for (const t of Object.values(ITEMS)) if (t.kind === "resource") expect(dropSources(t.id).length, t.id).toBeGreaterThan(0);
    for (const m of Object.values(MOBS)) expect(mobNodes(m.id).length, m.id).toBeGreaterThan(0);
  });
});
