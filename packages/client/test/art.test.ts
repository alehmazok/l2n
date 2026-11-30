import { describe, expect, it } from "vitest";
import { ARCHETYPES, MOBS, NODES, RACES } from "@l2n/shared";
import { ART, NPCS, homelandArt, mobArt, npcArt, npcsAt, portrait, portraitArt, sceneArt } from "../src/art.js";
import manifest from "../src/assets/art/manifest.json";

const FOLDERS: Record<string, string> = { portrait: "portraits", npc: "npcs", mob: "mobs", scene: "scenes", homeland: "homelands", map: "maps" };
const BLOCKS: Record<string, string> = {
  portrait: manifest.style.characterBlock,
  npc: manifest.style.characterBlock,
  mob: manifest.style.mobBlock,
  scene: manifest.style.locationBlock,
  homeland: manifest.style.locationBlock,
};
const pairs = () => Object.keys(RACES).flatMap((r) => Object.keys(ARCHETYPES).map((a) => `${r}_${a}`));
const ids = (kind: string) => manifest.images.filter((i) => i.kind === kind).map((i) => i.id).sort();

describe("art manifest", () => {
  it("names files by kind and id, starts each prompt with its style block and records the seed", () => {
    const all = manifest.images.map((i) => i.id);
    expect(new Set(all).size).toBe(all.length);
    for (const i of manifest.images) {
      expect(FOLDERS[i.kind], i.id).toBeDefined();
      expect(i.file).toBe(`${FOLDERS[i.kind]}/${i.id}.webp`);
      if (BLOCKS[i.kind]) expect(i.prompt.startsWith(BLOCKS[i.kind]!), i.id).toBe(true);
      expect(i.negative.startsWith(manifest.style.negative), i.id).toBe(true);
      expect(Number.isInteger(i.seed), i.id).toBe(true);
    }
  });

  it("has a picture for every mob, node, race and archetype pair, race homeland, townsperson, and the map", () => {
    expect(ids("mob")).toEqual(Object.keys(MOBS).sort());
    expect(ids("scene")).toEqual(Object.keys(NODES).sort());
    expect(ids("portrait")).toEqual(pairs().sort());
    expect(ids("homeland")).toEqual(Object.keys(RACES).map((r) => `home_${r}`).sort());
    expect(ids("npc")).toEqual(Object.keys(NPCS).sort());
    expect(ids("map")).toEqual(["hollowreach"]);
  });

  it("bundles exactly the pictures the manifest describes", () => {
    const files = Object.entries(ART).flatMap(([folder, byId]) => Object.keys(byId).map((id) => `${folder}/${id}.webp`));
    expect(files.sort()).toEqual(manifest.images.map((i) => i.file).sort());
  });
});

describe("art lookups", () => {
  it("finds art by id and falls back to a letter", () => {
    expect(mobArt("dell_spider")).toBe(ART.mobs!.dell_spider);
    expect(sceneArt("mossgate_old_road")).toBeTruthy();
    expect(homelandArt("orc")).toBe(ART.homelands!.home_orc);
    expect(mobArt("no_such_mob")).toBeUndefined();
    expect(portrait("orc", "warrior", "Grok")).toContain(`src="${portraitArt("orc", "warrior")}"`);
  });

  it("puts each townsperson at a town place that exists", () => {
    for (const [id, n] of Object.entries(NPCS)) {
      expect(NODES[n.node], id).toBeDefined();
      expect(npcArt(id), id).toBeTruthy();
    }
    expect(npcsAt("brackwell_smithy").map((n) => n.id)).toEqual(["npc_smith"]);
    expect(npcsAt("mossgate_burrows")).toEqual([]);
  });
});
