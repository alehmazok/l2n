import { describe, expect, it } from "vitest";
import { dropSourcesHtml, dropSourcesText } from "../src/screens/items.js";

describe("drop sources in item descriptions", () => {
  it("groups the monsters by zone with level, chance and stack size", () => {
    const html = dropSourcesHtml("iron_scrap");
    expect(html).toContain("Dropped by");
    expect(html).toContain(`<span class="drop-zone">Mossgate Fields</span>`);
    expect(html).toContain(`<span class="drop-zone">Thornwood Hollow</span>`);
    expect(html).toContain("Drowned Scavenger <span class=\"muted\">(L5, 50%, up to 2)</span>");
    expect(html).toContain("Burrow Queen <span class=\"muted\">(L7 elite, 40%, up to 2)</span>");
    expect(html.indexOf("Mossgate Fields")).toBeLessThan(html.indexOf("Thornwood Hollow"));
  });

  it("names the places a monster is met in the hover hint", () => {
    expect(dropSourcesHtml("ember_shard")).toContain("Ashen Warden");
    expect(dropSourcesHtml("rough_hide")).toMatch(/title="[^"]+">Mire Rat/);
  });

  it("is empty for items no monster drops", () => {
    expect(dropSourcesHtml("healing_draught")).toBe("");
    expect(dropSourcesText("healing_draught")).toBe("");
  });

  it("has a plain-text form for recipe inputs", () => {
    expect(dropSourcesText("marsh_herb")).toMatch(/^Dropped by Mire Rat \(L1, Mossgate Fields\)/);
  });
});
