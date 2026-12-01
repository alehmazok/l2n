import { describe, expect, it } from "vitest";
import type { ArenaEntry, ArenaView } from "@l2n/shared";
import { arenaHtml, buildName } from "../src/screens/arena.js";

const entry = (id: number, extra: Partial<ArenaEntry> = {}): ArenaEntry => ({
  id,
  characterId: id,
  botId: null,
  name: `Hero${id}`,
  race: "orc",
  archetype: "warrior",
  profession: null,
  level: 10,
  rating: 1000,
  wins: 2,
  losses: 1,
  ...extra,
});

describe("arena window", () => {
  it("names a build by profession once there is one", () => {
    expect(buildName({ race: "dusk_elf", archetype: "mage", profession: null })).toBe("Dusk Elf Mage");
    expect(buildName({ race: "dwarf", archetype: "mage", profession: "hexbinder" })).toBe("Dwarf Hexbinder");
  });

  it("shows standing, offers with a challenge button and the ladder", () => {
    const me = entry(1, { name: "Grosh" });
    const view: ArenaView = {
      closed: null,
      entry: me,
      rank: 3,
      offers: [entry(2, { name: "<b>Evil</b>" }), entry(3, { characterId: null, botId: "pell", name: "Pell", level: 10 })],
      ladder: [entry(4, { rating: 1200, level: null, botId: "x", characterId: null }), me],
    };
    const html = arenaHtml(view, 10);
    expect(html).toContain("Rating 1000");
    expect(html).toContain("rank 3");
    expect(html).toContain(`data-arena="2"`);
    expect(html).toContain(`data-arena="3"`);
    expect(html).toContain("&lt;b&gt;Evil&lt;/b&gt;");
    expect(html).not.toContain("<b>Evil</b>");
    expect(html).toContain("sparring");
    expect(html).toMatch(/<tr class="me">/);
  });

  it("explains why the ring is closed and shows a loading line", () => {
    expect(arenaHtml(null, 3)).toContain("looks you over");
    const html = arenaHtml({ closed: "The ring takes fighters from level 5.", entry: null, rank: null, offers: [], ladder: [] }, 3);
    expect(html).toContain("you are level 3");
    expect(html).toContain("from level 5");
    expect(html).not.toContain("data-arena");
  });
});
