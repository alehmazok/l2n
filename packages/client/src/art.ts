/**
 * Larger art: mobs, node scenes, character portraits, town NPCs, race
 * homelands and the world map, WebP files generated with Venice (see
 * `assets/art/manifest.json`). A file's name is the id of the mob, the node,
 * the race and archetype pair, the NPC or the race. Every lookup has a
 * fallback, so the game never depends on a picture.
 *
 * Portraits and NPCs are full-body pictures at 2:3; a small square tile shows
 * the head and shoulders by cropping from the top (see `.portrait img`).
 */
import type { ArchetypeId, RaceId } from "@l2n/shared";
import { esc } from "./ui.js";

const files = import.meta.glob<string>("./assets/art/*/*.webp", { eager: true, query: "?no-inline", import: "default" });

/** Folder ("mobs", "scenes", "portraits", "npcs", "homelands", "maps") to id to URL. */
export const ART: Record<string, Record<string, string>> = {};
for (const [path, url] of Object.entries(files)) {
  const [folder, file] = path.split("/").slice(-2) as [string, string];
  (ART[folder] ??= {})[file.slice(0, -".webp".length)] = url;
}

export const mobArt = (mobId: string) => ART.mobs?.[mobId];
export const sceneArt = (nodeId: string) => ART.scenes?.[nodeId];
export const homelandArt = (race: RaceId) => ART.homelands?.[`home_${race}`];
export const npcArt = (npcId: string) => ART.npcs?.[npcId];

/** The townsfolk: who stands at which place. They are pictures only; the game talks about them in its texts. */
export const NPCS: Record<string, { node: string; name: string }> = {
  npc_reeve: { node: "brackwell_notice_board", name: "The Reeve" },
  npc_trader: { node: "brackwell_market", name: "The Trader" },
  npc_smith: { node: "brackwell_smithy", name: "The Smith" },
  npc_warehouse_keeper: { node: "brackwell_warehouse", name: "The Keeper" },
  npc_hermit: { node: "thornwood_hermits_rise", name: "The Hermit" },
};
export const npcsAt = (nodeId: string) => Object.entries(NPCS).filter(([, n]) => n.node === nodeId).map(([id, n]) => ({ id, ...n }));

export const portraitArt = (race: RaceId, archetype: ArchetypeId) => ART.portraits?.[`${race}_${archetype}`];

/** A character's portrait; until its art exists, the first letter of `label` on a tile tinted by race. */
export function portrait(race: RaceId, archetype: ArchetypeId, label: string, extra = "") {
  const url = portraitArt(race, archetype);
  // Build-time URLs from Vite, never user input, so they need no escaping.
  const inner = url ? `<img src="${url}" alt="" decoding="async" />` : esc(label.charAt(0));
  return `<span class="portrait portrait-${race} ${extra}" aria-hidden="true">${inner}</span>`;
}
