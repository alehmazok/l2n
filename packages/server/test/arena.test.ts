import { ARENA_BOTS, ARENA_MIN_LEVEL, ARENA_START_RATING, characterMaxHp, ratingChange } from "@l2n/shared";
import { describe, expect, it } from "vitest";
import { setup, type App } from "./helpers.js";

/** A second account with one character, on the same app and store. */
async function rival(app: App, name: string, email: string) {
  const res = await app.inject({ method: "POST", url: "/api/auth/signup", payload: { email, password: "long enough" } });
  const cookie = `l2n_session=${res.cookies.find((x) => x.name === "l2n_session")!.value}`;
  const created = await app.inject({ method: "POST", url: "/api/characters", headers: { cookie }, payload: { name, race: "dwarf", archetype: "mage" } });
  const id = created.json().character.id as number;
  const accountId = (await app.inject({ method: "GET", url: "/api/auth/me", headers: { cookie } })).json().account.id as number;
  const arena = () => app.inject({ method: "GET", url: `/api/characters/${id}/arena`, headers: { cookie } });
  return { cookie, id, accountId, arena };
}

describe("arena", () => {
  it("is closed below the level gate and away from town", async () => {
    const { app, cookie, id, post, force } = await setup();
    const view = (await app.inject({ method: "GET", url: `/api/characters/${id}/arena`, headers: { cookie } })).json();
    expect(view).toMatchObject({ closed: expect.stringMatching(/level 5/), entry: null, rank: null, offers: [] });
    // The ladder is there to look at, sparring echoes and all.
    expect(view.ladder.length).toBeGreaterThan(0);
    expect(view.ladder.every((e: { botId: string | null }) => e.botId)).toBe(true);
    const bot = view.ladder[0].id;
    expect((await post("/arena/challenge", { opponentId: bot })).json().error).toBe("arena_closed");

    await force({ level: ARENA_MIN_LEVEL, location: "mossgate_old_road" });
    const away = (await app.inject({ method: "GET", url: `/api/characters/${id}/arena`, headers: { cookie } })).json();
    expect(away.closed).toMatch(/Brackwell/);
    expect(away.entry).toMatchObject({ rating: ARENA_START_RATING, level: ARENA_MIN_LEVEL });
    expect(away.offers).toEqual([]);
    expect((await post("/arena/challenge", { opponentId: bot })).json().error).toBe("arena_closed");
  });

  it("saves the echo on a visit and offers sparring echoes at your level", async () => {
    const { app, cookie, id, force } = await setup();
    await force({ level: 10 });
    const res = await app.inject({ method: "GET", url: `/api/characters/${id}/arena`, headers: { cookie } });
    expect(res.statusCode).toBe(200);
    const view = res.json();
    expect(view.closed).toBeNull();
    expect(view.entry).toMatchObject({ characterId: id, name: "Grosh", level: 10, rating: ARENA_START_RATING, wins: 0, losses: 0 });
    expect(view.rank).toBeGreaterThan(1);
    expect(view.offers).toHaveLength(3);
    for (const o of view.offers) expect(o).toMatchObject({ botId: expect.any(String), level: 10 });
    expect(view.ladder).toHaveLength(20);
    expect(view.ladder[0].rating).toBe(Math.max(...ARENA_BOTS.map((b) => b.rating)));
    expect((await app.inject({ method: "GET", url: `/api/characters/${id + 999}/arena`, headers: { cookie } })).statusCode).toBe(404);
  });

  it("fights a sparring echo, and yielding costs only rating", async () => {
    const { app, cookie, id, post, force, get } = await setup();
    await force({ level: 10, hp: 50 });
    const offer = (await app.inject({ method: "GET", url: `/api/characters/${id}/arena`, headers: { cookie } })).json().offers[0];
    const started = await post("/arena/challenge", { opponentId: offer.id });
    expect(started.statusCode).toBe(200);
    const fight = started.json().fight;
    expect(fight).toMatchObject({ mobId: "arena", nodeId: "brackwell_square", canAuto: false });
    expect(fight.state.arena).toMatchObject({ entryId: offer.id, race: offer.race, archetype: offer.archetype, rating: offer.rating, bot: true });
    expect(fight.state.enemy).toMatchObject({ name: offer.name, level: 10, skills: expect.any(Array) });
    // Both start whole, whatever HP the character walked in with; the ring's ward triples a warrior's HP.
    expect(fight.state.player.hp).toBe(characterMaxHp("orc", "warrior", 10, 0) * 3);
    expect(fight.state).not.toHaveProperty("rngState");

    expect((await post("/arena/challenge", { opponentId: offer.id })).json().error).toBe("in_fight");
    expect((await post("/fight", { action: { type: "auto" } })).json().error).toBe("auto_not_allowed");

    const yielded = (await post("/fight", { action: { type: "flee" } })).json();
    const change = ratingChange(ARENA_START_RATING, offer.rating, false).challenger;
    expect(yielded.result).toEqual({ outcome: "fled", xpGained: 0, xpLost: 0, levelsGained: 0, level: 10, arena: { rating: ARENA_START_RATING + change, change } });
    expect(yielded.fight).toBeNull();
    expect(yielded.ended.state.outcome).toBe("fled");
    // No death penalty, no respawn, HP as it was.
    expect((await get()).json().character).toMatchObject({ hp: 50, xp: 0, location: "brackwell_square" });
    const after = (await app.inject({ method: "GET", url: `/api/characters/${id}/arena`, headers: { cookie } })).json();
    expect(after.entry).toMatchObject({ rating: ARENA_START_RATING + change, wins: 0, losses: 1 });
    const bot = after.ladder.find((e: { id: number }) => e.id === offer.id);
    expect(bot).toMatchObject({ rating: offer.rating - Math.round(change / 2), wins: 1 });
  });

  it("fights to the end and moves the rating by the result", async () => {
    const { app, cookie, id, post, force } = await setup();
    await force({ level: 12 });
    const offer = (await app.inject({ method: "GET", url: `/api/characters/${id}/arena`, headers: { cookie } })).json().offers.at(-1);
    await post("/arena/challenge", { opponentId: offer.id });
    let body;
    for (let i = 0; i < 40 && !body?.result; i++) body = (await post("/fight", { action: { type: "attack" } })).json();
    expect(body.result.outcome).toMatch(/won|lost/);
    const change = ratingChange(ARENA_START_RATING, offer.rating, body.result.outcome === "won").challenger;
    expect(body.result.arena).toEqual({ rating: ARENA_START_RATING + change, change });
  });

  it("offers other players' echoes within the level range and refuses your own", async () => {
    const { app, cookie, id, post, force, store } = await setup();
    await force({ level: 10 });
    const r = await rival(app, "Ilwen", "rival@example.com");
    // Below the gate the rival is not on the ladder; at level 11 its visit saves its echo.
    expect((await r.arena()).json().entry).toBeNull();
    const accountOf = await store.findCharacterByName("Ilwen");
    await store.withCharacter(accountOf!.accountId, r.id, (tx) => tx.updateCharacter({ level: 11 }));
    const theirs = (await r.arena()).json().entry;
    expect(theirs).toMatchObject({ name: "Ilwen", level: 11 });

    const view = (await app.inject({ method: "GET", url: `/api/characters/${id}/arena`, headers: { cookie } })).json();
    expect(view.offers.map((o: { id: number }) => o.id)).toContain(theirs.id);
    const started = (await post("/arena/challenge", { opponentId: theirs.id })).json();
    expect(started.fight.state.arena).toMatchObject({ entryId: theirs.id, bot: false, race: "dwarf", archetype: "mage" });
    expect(started.fight.state.enemy).toMatchObject({ name: "Ilwen", level: 11, archetype: "mage" });
    const done = (await post("/fight", { action: { type: "flee" } })).json();
    expect(done.result.arena.change).toBeLessThan(0);
    expect((await r.arena()).json().entry).toMatchObject({ wins: 1, losses: 0 });

    // Out of range, your own echo, a missing one.
    await store.withCharacter(accountOf!.accountId, r.id, (tx) => tx.updateCharacter({ level: 13 }));
    await r.arena();
    expect((await post("/arena/challenge", { opponentId: theirs.id })).json().error).toBe("bad_opponent");
    expect((await app.inject({ method: "GET", url: `/api/characters/${id}/arena`, headers: { cookie } })).json().offers.map((o: { id: number }) => o.id)).not.toContain(theirs.id);
    expect((await post("/arena/challenge", { opponentId: view.entry.id })).json().error).toBe("bad_opponent");
    expect((await post("/arena/challenge", { opponentId: 999_999 })).json().error).toBe("no_opponent");
  });

  it("refuses the echoes of your own other characters", async () => {
    const { app, cookie, id, post, force, store } = await setup();
    await force({ level: 10 });
    const alt = await app.inject({ method: "POST", url: "/api/characters", headers: { cookie }, payload: { name: "Altie", race: "human", archetype: "mage" } });
    const altId = alt.json().character.id as number;
    const owner = await store.findCharacterByName("Altie");
    await store.withCharacter(owner!.accountId, altId, (tx) => tx.updateCharacter({ level: 10 }));
    const altEntry = (await app.inject({ method: "GET", url: `/api/characters/${altId}/arena`, headers: { cookie } })).json().entry;
    const view = (await app.inject({ method: "GET", url: `/api/characters/${id}/arena`, headers: { cookie } })).json();
    expect(view.offers.map((o: { id: number }) => o.id)).not.toContain(altEntry.id);
    expect((await post("/arena/challenge", { opponentId: altEntry.id })).json()).toMatchObject({ error: "bad_opponent", message: expect.stringMatching(/own characters/) });
  });
});
