/**
 * The arena window (the Ember Ring in Brackwell Square): your standing, who
 * you can challenge and the ladder. The fight itself runs on the normal fight
 * screen (game.ts), with the echo drawn as a portrait instead of a mob.
 */
import { ARCHETYPES, ARENA_MIN_LEVEL, PROFESSIONS, type ArenaEntry, type ArenaView, type ArchetypeId, type ProfessionId } from "@l2n/shared";
import { portrait } from "../art.js";
import { esc, raceName } from "../ui.js";

/** "Dwarf Hexbinder", or "Orc Warrior" before a profession. */
export const buildName = (e: { race: ArenaEntry["race"]; archetype: ArchetypeId; profession: ProfessionId | null }) =>
  `${raceName(e.race)} ${e.profession ? PROFESSIONS[e.profession].name : ARCHETYPES[e.archetype].name}`;

const record = (e: ArenaEntry) => `${e.wins}–${e.losses}`;

/** What the window shows; `view` is null while it loads. */
export function arenaHtml(view: ArenaView | null, level: number): string {
  const intro = `<p class="small">Fight the echoes of other wayfarers, kept by the ring's lantern as they were when they last stood here.
    An echo fights on its own; you choose your moves. Sparring echoes take your level. Nothing is lost here but standing: no XP, no loot, no death.</p>`;
  if (!view) return `${intro}<p class="muted">The ring-keeper looks you over…</p>`;
  const me = view.entry;
  const standing = me
    ? `<p class="arena-standing"><b>Rating ${me.rating}</b>${view.rank ? ` · rank ${view.rank}` : ""} · ${record(me)} <span class="muted small">(wins–losses)</span></p>`
    : `<p class="muted">You enter the ring at level ${ARENA_MIN_LEVEL}${level < ARENA_MIN_LEVEL ? `; you are level ${level}` : ""}.</p>`;
  const offers = view.offers.length
    ? `<ul class="arena-offers">${view.offers
        .map(
          (o) => `<li>${portrait(o.race, o.archetype, o.name)}
            <div class="arena-who"><b>${esc(o.name)}</b>${o.botId ? ` <span class="tag" title="A sparring echo made by the ring">sparring</span>` : ""}
              <div class="small muted">Level ${o.level ?? level} ${esc(buildName(o))} · rating ${o.rating} · ${record(o)}</div></div>
            <button class="primary" data-arena="${o.id}">Challenge</button></li>`,
        )
        .join("")}</ul>`
    : "";
  const ladder = `<table class="arena-ladder small"><thead><tr><th>#</th><th>Name</th><th>Level</th><th>Rating</th><th>W–L</th></tr></thead><tbody>${view.ladder
    .map(
      (e, i) =>
        `<tr class="${me && e.id === me.id ? "me" : ""}"><td>${i + 1}</td><td>${esc(e.name)}${e.botId ? ` <span class="muted" title="Sparring echo">✦</span>` : ""}<div class="muted">${esc(buildName(e))}</div></td><td>${e.level ?? "—"}</td><td>${e.rating}</td><td>${record(e)}</td></tr>`,
    )
    .join("")}</tbody></table>`;
  return `${intro}${standing}${view.closed ? `<p class="notice">${esc(view.closed)}</p>` : ""}${offers}
    <h4>Ladder</h4>${ladder}<p class="muted small">✦ sparring echo. Players' echoes are offered within 2 levels of yours; your echo is refreshed each time you open the ring.</p>`;
}
