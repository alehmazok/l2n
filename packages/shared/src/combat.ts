/**
 * Deterministic 1v1 turn-based combat. Pure functions: the server owns the
 * state and the seed; the client only sends actions and renders the log.
 *
 * Round order: mage mana regen, player action, enemy action (skipped if
 * stunned), then end of round: damage over time ticks and buffs count down.
 *
 * The enemy is a mob, which only makes basic attacks, or in the arena another
 * character's echo (a `PlayerCombatant`), which acts by the auto-battle
 * policy with every skill it knows. The rules are the same for both sides.
 */
import { ARCHETYPES } from "./data/archetypes.js";
import { skillById } from "./data/skills.js";
import {
  CHARGE_MULTIPLIER,
  CRIT_MULTIPLIER,
  DRAUGHT_RESTORE,
  MAX_FOCUS,
  attackPower,
  baseDamage,
  critChance,
  defensePower,
  fleeChance,
  hitChance,
  manaRegen,
  maxHp,
  maxMana,
  mobStats,
  type MobRole,
} from "./formulas.js";
import { between, createRng, roll, type Rng } from "./rng.js";
import type { ArchetypeId, DotName, ProfessionId, RaceId, Skill, Stats } from "./types.js";
import type { DraughtId } from "./data/items.js";

/**
 * Status effects. Buffs (`attack_up`, `guard`, `shield`) last for the rest of
 * the round they are cast in plus `turns` more rounds; `fresh` marks the cast
 * round. A dot ticks at the end of each round, `turns` ticks in total,
 * starting with the round it is applied in. A `weaken` curse on the enemy
 * lowers its next `turns` attacks.
 */
export type Effect =
  | { kind: "stun"; source: string }
  | { kind: "dot"; name: DotName; amount: number; turns: number; source: string }
  | { kind: "weaken"; value: number; turns: number; source: string }
  | { kind: "attack_up"; value: number; turns: number; source: string; fresh?: boolean }
  | { kind: "guard"; value: number; turns: number; source: string; fresh?: boolean }
  | { kind: "shield"; amount: number; turns: number; source: string; fresh?: boolean };

export interface Combatant {
  name: string;
  level: number;
  hp: number;
  maxHp: number;
  atk: number;
  def: number;
  agility: number;
  critBonus: number;
  damageBonus: number;
  effects: Effect[];
}

export interface PlayerCombatant extends Combatant {
  archetype: ArchetypeId;
  resource: number;
  maxResource: number;
  skills: string[];
  /** Charges loaded for this fight; each boosts one warrior basic attack or one damaging mage spell. */
  charges: number;
  /** Item the charges came from, so unused ones go back to the bag. */
  chargeItem?: string;
  /** Draughts carried into the fight. Missing on fights started before stage 3. */
  draughts?: Partial<Record<DraughtId, number>>;
  /** Extra damage over time from the Hexbinder passive. Missing before stage 5. */
  dotBonus?: number;
  /** Arena only: the max HP that heals and wards are a share of (max HP before the arena multiplier). */
  healBase?: number;
  /** Arena echoes only: chance each turn to make a plain attack instead of the best move. */
  blunder?: number;
}

/** An enemy that fights like a player (an arena echo) rather than a mob. */
export const isDuelist = (c: Combatant): c is PlayerCombatant => "archetype" in c && "skills" in c;

export type Action =
  | { type: "attack" }
  | { type: "skill"; skillId: string }
  | { type: "item"; itemId: DraughtId }
  | { type: "flee" };

export type Who = "player" | "enemy";

/**
 * One line of the fight log. `who` on a hit or a miss is the attacker. On the
 * other entries it is left out when it is the side a mob fight implies (see
 * `whoOf`) and set only when an arena echo does what a player usually does:
 * heals, buffs, stuns and curses are by the player, a lost turn and damage
 * over time land on the enemy, a fading buff is the player's and a fading
 * curse the enemy's.
 */
export type LogEntry =
  | { t: "hit"; who: Who; amount: number; crit: boolean; source: string; absorbed?: number }
  | { t: "miss"; who: Who; source: string }
  | { t: "heal"; amount: number; source: string; who?: Who }
  | { t: "draught"; item: DraughtId; amount: number; who?: Who }
  | { t: "flee"; success: boolean }
  | { t: "stun"; source: string; who?: Who }
  | { t: "stunned"; who?: Who }
  | { t: "dot"; name: DotName; amount: number; who?: Who }
  | { t: "buff"; kind: "attack_up" | "guard" | "shield"; source: string; amount?: number; who?: Who }
  | { t: "curse"; kind: "weaken"; source: string; who?: Who }
  | { t: "fade"; kind: "attack_up" | "guard" | "shield" | "weaken"; who?: Who }
  /** The arena's round limit was reached; the one with more of their HP left wins. */
  | { t: "time" };

/** The side an entry is about: who acts for a hit, miss, heal, draught, buff, stun or curse; who is affected for the rest. */
export function whoOf(e: LogEntry): Who {
  if (e.t === "time" || e.t === "flee") return "player";
  if (e.who) return e.who;
  if (e.t === "stunned" || e.t === "dot") return "enemy";
  if (e.t === "fade") return e.kind === "weaken" ? "enemy" : "player";
  return "player";
}

export type Outcome = "ongoing" | "won" | "lost" | "fled";

/** Who the player faces in an arena fight, as the ladder shows them. */
export interface ArenaFoe {
  /** The opponent's arena entry. */
  entryId: number;
  race: RaceId;
  archetype: ArchetypeId;
  profession: ProfessionId | null;
  rating: number;
  /** A sparring echo made by the arena, not another player's. */
  bot: boolean;
}

export interface FightState {
  round: number;
  rngState: number;
  player: PlayerCombatant;
  /** A mob, or in the arena another character's echo. */
  enemy: Combatant | PlayerCombatant;
  outcome: Outcome;
  log: LogEntry[];
  /** Set for arena fights: fleeing is yielding, and the fight ends after ARENA_MAX_ROUNDS. */
  arena?: ArenaFoe;
}

/** What the client is allowed to see: no RNG state, so outcomes cannot be predicted. */
export type PublicFightState = Omit<FightState, "rngState">;
export const publicFight = ({ rngState: _, ...s }: FightState): PublicFightState => s;

export interface PlayerInput {
  name: string;
  archetype: ArchetypeId;
  level: number;
  stats: Stats;
  weaponPower: number;
  armour: number;
  skills: string[];
  charges: number;
  chargeItem?: string;
  draughts?: Partial<Record<DraughtId, number>>;
  critBonus?: number;
  damageBonus?: number;
  hpBonus?: number;
  /** Defence multiplier bonus, e.g. 0.1 for +10% (professions). */
  defenceBonus?: number;
  dotBonus?: number;
  /** Current HP and Mana carried into the fight; default full. Focus always starts at 0. */
  hp?: number;
  mana?: number;
}

export function buildPlayer(p: PlayerInput): PlayerCombatant {
  const a = ARCHETYPES[p.archetype];
  const max = Math.round(maxHp(p.archetype, p.level, p.stats.vitality) * (1 + (p.hpBonus ?? 0)));
  const maxResource = a.resource === "mana" ? maxMana(p.level, p.stats.spirit) : MAX_FOCUS;
  const clampTo = (v: number | undefined, m: number) => Math.max(0, Math.min(m, v ?? m));
  return {
    name: p.name,
    archetype: p.archetype,
    level: p.level,
    hp: Math.max(1, clampTo(p.hp, max)),
    maxHp: max,
    atk: attackPower(p.level, p.stats[a.mainStat], p.weaponPower),
    def: defensePower(p.level, p.stats.vitality, p.armour) * (1 + (p.defenceBonus ?? 0)),
    agility: p.stats.agility,
    critBonus: p.critBonus ?? 0,
    damageBonus: p.damageBonus ?? 0,
    effects: [],
    resource: a.resource === "mana" ? clampTo(p.mana, maxResource) : 0,
    maxResource,
    skills: p.skills,
    charges: p.charges,
    ...(p.chargeItem && p.charges > 0 ? { chargeItem: p.chargeItem } : {}),
    ...(p.draughts ? { draughts: { ...p.draughts } } : {}),
    ...(p.dotBonus ? { dotBonus: p.dotBonus } : {}),
  };
}

export function buildMob(name: string, level: number, role: MobRole = "normal"): Combatant {
  const m = mobStats(level, role);
  return {
    name,
    level,
    hp: m.hp,
    maxHp: m.hp,
    atk: m.atk,
    def: m.def,
    agility: m.agility,
    critBonus: 0,
    damageBonus: 0,
    effects: [],
  };
}

export function startFight(player: PlayerCombatant, enemy: Combatant, seed: number): FightState {
  return { round: 1, rngState: seed >>> 0, player, enemy, outcome: "ongoing", log: [] };
}

export class InvalidAction extends Error {}

/** Arena fights end after this many rounds; the side with the larger share of its HP left wins. */
export const ARENA_MAX_ROUNDS = 30;

const opposite = (w: Who): Who => (w === "player" ? "enemy" : "player");
const usesMana = (c: PlayerCombatant) => ARCHETYPES[c.archetype].resource === "mana";

/** Add `who` to an entry only when it differs from what a mob fight implies, so mob fight logs stay as they were. */
function push(log: LogEntry[], e: LogEntry, who: Who) {
  log.push(whoOf(e) === who ? e : ({ ...e, who } as LogEntry));
}

const attackMultiplier = (c: Combatant) =>
  c.effects.reduce((m, e) => (e.kind === "attack_up" ? m * (1 + e.value) : e.kind === "weaken" ? m * (1 - e.value) : m), 1);

function strike(rng: Rng, att: Combatant, def: Combatant, power: number): { hit: boolean; amount: number; crit: boolean } {
  if (!roll(rng, hitChance(att.agility, def.agility, att.level - def.level))) {
    return { hit: false, amount: 0, crit: false };
  }
  const crit = roll(rng, critChance(att.agility, att.critBonus));
  const raw = baseDamage(att.atk * attackMultiplier(att), def.def, power) * between(rng, 0.9, 1.1) * (1 + att.damageBonus);
  const amount = Math.max(1, Math.round(raw * (crit ? CRIT_MULTIPLIER : 1)));
  return { hit: true, amount, crit };
}

/**
 * One blow from `att` (on side `side`) at `def`: roll, then the target's
 * guard and ward, then the log line. A warrior struck gains a point of
 * Focus. Returns the damage dealt to HP, or null on a miss.
 */
function blow(rng: Rng, att: Combatant, def: Combatant, power: number, source: string, side: Who, log: LogEntry[]): number | null {
  const r = strike(rng, att, def, power);
  if (!r.hit) {
    log.push({ t: "miss", who: side, source });
    return null;
  }
  let amount = r.amount;
  const guard = def.effects.find((e) => e.kind === "guard");
  if (guard?.kind === "guard") amount = Math.max(1, Math.round(amount * (1 - guard.value)));
  let absorbed = 0;
  const shield = def.effects.find((e) => e.kind === "shield");
  if (shield?.kind === "shield") {
    absorbed = Math.min(shield.amount, amount);
    shield.amount -= absorbed;
    amount -= absorbed;
    if (shield.amount <= 0) {
      def.effects = def.effects.filter((e) => e !== shield);
      push(log, { t: "fade", kind: "shield" }, opposite(side));
    }
  }
  def.hp -= amount;
  log.push({ t: "hit", who: side, amount, crit: r.crit, source, ...(absorbed ? { absorbed } : {}) });
  if (isDuelist(def) && !usesMana(def)) def.resource = Math.min(MAX_FOCUS, def.resource + 1);
  return amount;
}

const copy = <T extends Combatant>(c: T): T => {
  const out = { ...c, effects: c.effects.map((e) => ({ ...e })) };
  if ("draughts" in out && out.draughts) out.draughts = { ...(out.draughts as object) };
  return out;
};

/** Draughts of this kind the player still carries. */
export const draughtsLeft = (p: PlayerCombatant, id: DraughtId) => p.draughts?.[id] ?? 0;

/** Skills the player knows and can use right now (implemented, affordable). */
export function usableSkills(p: PlayerCombatant): Skill[] {
  return p.skills.map((id) => skillById(id)).filter((s): s is Skill => s !== undefined && s.cost <= p.resource);
}

/** Charges boost warriors' basic attacks and mages' damaging spells (decided 2026-11-25). */
export const chargesBoost = (archetype: ArchetypeId, action: "attack" | Skill) => {
  if (ARCHETYPES[archetype].resource !== "mana") return action === "attack";
  return action !== "attack" && (action.effect.damage !== undefined || action.effect.dot !== undefined);
};

/** Spend one charge if this action takes one; returns the damage multiplier. */
function spendCharge(player: PlayerCombatant, action: "attack" | Skill): number {
  if (player.charges <= 0 || !chargesBoost(player.archetype, action)) return 1;
  player.charges -= 1;
  if (player.charges === 0) delete player.chargeItem;
  return CHARGE_MULTIPLIER;
}

function useSkill(rng: Rng, skill: Skill, caster: PlayerCombatant, target: Combatant, log: LogEntry[], side: Who, boost = 1) {
  const e = skill.effect;
  if (e.heal !== undefined) {
    const amount = Math.min(caster.maxHp - caster.hp, Math.round((caster.healBase ?? caster.maxHp) * e.heal));
    caster.hp += amount;
    push(log, { t: "heal", amount, source: skill.id }, side);
  }
  if (e.buff) {
    const b = e.buff;
    caster.effects = caster.effects.filter((x) => x.kind !== b.kind);
    if (b.kind === "shield") {
      const amount = Math.round((caster.healBase ?? caster.maxHp) * b.shareOfMaxHp);
      caster.effects.push({ kind: "shield", amount, turns: b.turns, source: skill.id, fresh: true });
      push(log, { t: "buff", kind: "shield", source: skill.id, amount }, side);
    } else {
      caster.effects.push({ kind: b.kind, value: b.value, turns: b.turns, source: skill.id, fresh: true });
      push(log, { t: "buff", kind: b.kind, source: skill.id }, side);
    }
  }
  if (!e.damage && !e.dot && !e.weaken) return;

  // Offensive part: one hit roll decides the damage and every rider.
  let landed: boolean;
  if (e.damage) {
    const lowHp = e.damage.execute && target.hp < target.maxHp * e.damage.execute.belowHpShare;
    const dealt = blow(rng, caster, target, (lowHp ? e.damage.execute!.power : e.damage.power) * boost, skill.id, side, log);
    landed = dealt !== null;
    if (dealt !== null && e.drain !== undefined) {
      const amount = Math.min(caster.maxHp - caster.hp, Math.round(dealt * e.drain));
      caster.hp += amount;
      push(log, { t: "heal", amount, source: skill.id }, side);
    }
  } else {
    landed = roll(rng, hitChance(caster.agility, target.agility, caster.level - target.level));
    if (!landed) log.push({ t: "miss", who: side, source: skill.id });
  }
  if (!landed || target.hp <= 0) return;
  if (e.stun !== undefined && roll(rng, e.stun) && !target.effects.some((x) => x.kind === "stun")) {
    target.effects.push({ kind: "stun", source: skill.id });
    push(log, { t: "stun", source: skill.id }, side);
  }
  if (e.dot) {
    const d = e.dot;
    const amount = Math.max(
      1,
      Math.round(baseDamage(caster.atk * attackMultiplier(caster), target.def, d.power * boost) * (1 + caster.damageBonus) * (1 + (caster.dotBonus ?? 0))),
    );
    target.effects = target.effects.filter((x) => !(x.kind === "dot" && x.name === d.name));
    target.effects.push({ kind: "dot", name: d.name, amount, turns: d.turns, source: skill.id });
  }
  if (e.weaken) {
    target.effects = target.effects.filter((x) => x.kind !== "weaken");
    target.effects.push({ kind: "weaken", value: e.weaken.value, turns: e.weaken.turns, source: skill.id });
    push(log, { t: "curse", kind: "weaken", source: skill.id }, side);
  }
}

/** A stunned fighter loses this turn: the stun is used up. True if the turn is lost. */
function loseTurn(c: Combatant, side: Who, log: LogEntry[]): boolean {
  const stun = c.effects.findIndex((e) => e.kind === "stun");
  if (stun < 0) return false;
  c.effects.splice(stun, 1);
  push(log, { t: "stunned" }, side);
  return true;
}

/** Check an action against what `actor` knows and carries, before any roll. Returns the skill, if it is one. */
function validate(actor: PlayerCombatant, action: Action): Skill | undefined {
  if (action.type === "skill") {
    const skill = skillById(action.skillId);
    if (!skill || !actor.skills.includes(skill.id)) throw new InvalidAction("Unknown skill");
    return skill;
  }
  if (action.type === "item") {
    if (action.itemId !== "healing_draught" && action.itemId !== "mana_draught") throw new InvalidAction("Unknown item");
    if (draughtsLeft(actor, action.itemId) <= 0) throw new InvalidAction("You have none left");
    if (action.itemId === "mana_draught" && !usesMana(actor)) throw new InvalidAction("Warriors have no mana");
  }
  return undefined;
}

/** Carry out an attack, skill or draught for `actor` against `target`. Fleeing is handled by the caller. */
function perform(rng: Rng, actor: PlayerCombatant, target: Combatant, action: Action, skill: Skill | undefined, side: Who, log: LogEntry[]) {
  if (action.type === "item") {
    const id = action.itemId;
    actor.draughts![id] = draughtsLeft(actor, id) - 1;
    const amount =
      id === "healing_draught"
        ? Math.min(actor.maxHp - actor.hp, Math.round(actor.maxHp * DRAUGHT_RESTORE))
        : Math.min(actor.maxResource - actor.resource, Math.round(actor.maxResource * DRAUGHT_RESTORE));
    if (id === "healing_draught") actor.hp += amount;
    else actor.resource += amount;
    push(log, { t: "draught", item: id, amount }, side);
  } else if (action.type === "attack") {
    blow(rng, actor, target, spendCharge(actor, "attack"), "attack", side, log);
    if (!usesMana(actor)) actor.resource = Math.min(MAX_FOCUS, actor.resource + 1);
  } else if (skill) {
    actor.resource -= skill.cost;
    useSkill(rng, skill, actor, target, log, side, spendCharge(actor, skill));
  }
}

/** The enemy's turn: a mob strikes; an arena echo plays by the auto-battle policy. */
function enemyTurn(rng: Rng, player: PlayerCombatant, enemy: Combatant, log: LogEntry[]) {
  if (!isDuelist(enemy)) {
    if (loseTurn(enemy, "enemy", log)) return;
    blow(rng, enemy, player, 1, "attack", "enemy", log);
    return;
  }
  if (usesMana(enemy)) enemy.resource = Math.min(enemy.maxResource, enemy.resource + manaRegen(enemy.maxResource));
  if (loseTurn(enemy, "enemy", log)) return;
  let action = chooseAction(enemy, player, false);
  if (enemy.blunder && action.type !== "attack" && roll(rng, enemy.blunder)) action = { type: "attack" };
  perform(rng, enemy, player, action, validate(enemy, action), "enemy", log);
}

/** Damage over time ticks, curses and buffs count down, for one side. */
function tick(c: Combatant, side: Who, log: LogEntry[]) {
  for (const e of c.effects) {
    if (e.kind === "weaken") e.turns -= 1;
    if (e.kind !== "dot") continue;
    c.hp -= e.amount;
    e.turns -= 1;
    push(log, { t: "dot", name: e.name, amount: e.amount }, side);
  }
  for (const e of c.effects) if (e.kind === "weaken" && e.turns <= 0) push(log, { t: "fade", kind: "weaken" }, side);
  c.effects = c.effects.filter((e) => (e.kind !== "dot" && e.kind !== "weaken") || e.turns > 0);
  const kept: Effect[] = [];
  for (const e of c.effects) {
    if (e.kind === "attack_up" || e.kind === "guard" || e.kind === "shield") {
      if (e.fresh) delete e.fresh;
      else e.turns -= 1;
      if (e.turns <= 0) {
        push(log, { t: "fade", kind: e.kind }, side);
        continue;
      }
    }
    kept.push(e);
  }
  c.effects = kept;
}

/** Resolve one round: player acts, then the enemy (if both still stand). */
export function resolveRound(state: FightState, action: Action): FightState {
  if (state.outcome !== "ongoing") throw new InvalidAction("Fight is over");
  const player = copy(state.player);
  const enemy = copy(state.enemy);
  const isMage = usesMana(player);

  // Validate before touching the RNG so a rejected action changes nothing.
  const skill = validate(player, action);

  const rng = createRng(state.rngState);
  const log: LogEntry[] = [];
  let outcome: Outcome = "ongoing";

  if (isMage) player.resource = Math.min(player.maxResource, player.resource + manaRegen(player.maxResource));

  if (action.type === "flee" && state.arena) {
    // Yielding in the arena always works and counts as a loss.
    log.push({ t: "flee", success: true });
    outcome = "fled";
  } else if (loseTurn(player, "player", log)) {
    // Stunned by an arena echo: the chosen action is lost.
  } else {
    if (skill && player.resource < skill.cost) throw new InvalidAction("Not enough " + (isMage ? "mana" : "focus"));
    if (action.type === "flee") {
      const success = roll(rng, fleeChance(player.agility, enemy.agility));
      log.push({ t: "flee", success });
      if (success) outcome = "fled";
    } else perform(rng, player, enemy, action, skill, "player", log);
  }

  if (outcome === "ongoing" && enemy.hp <= 0) outcome = "won";

  if (outcome === "ongoing") {
    enemyTurn(rng, player, enemy, log);
    if (player.hp <= 0) outcome = "lost";
  }

  if (outcome === "ongoing") {
    tick(enemy, "enemy", log);
    tick(player, "player", log);
    if (enemy.hp <= 0) outcome = "won";
    else if (player.hp <= 0) outcome = "lost";
  }

  if (outcome === "ongoing" && state.arena && state.round >= ARENA_MAX_ROUNDS) {
    log.push({ t: "time" });
    outcome = player.hp / player.maxHp > enemy.hp / enemy.maxHp ? "won" : "lost";
  }

  player.hp = Math.max(0, player.hp);
  enemy.hp = Math.max(0, enemy.hp);
  return { ...state, round: state.round + 1, rngState: rng.state(), player, enemy, outcome, log: [...state.log, ...log] };
}

/** Expected value of a skill as a damage multiplier, for the auto-battle policy. */
function skillScore(s: Skill, enemy: Combatant): number {
  const e = s.effect;
  let score = 0;
  if (e.damage) {
    const low = e.damage.execute && enemy.hp < enemy.maxHp * e.damage.execute.belowHpShare;
    score += low ? e.damage.execute!.power : e.damage.power;
  }
  if (e.dot && !enemy.effects.some((x) => x.kind === "dot" && x.name === e.dot!.name)) score += e.dot.power * e.dot.turns;
  return score;
}

/**
 * The auto-battle policy for `p` against `foe`. `beforeRegen` is true when a
 * mage's mana regeneration for this turn is still to come.
 */
function chooseAction(p: PlayerCombatant, foe: Combatant, beforeRegen: boolean): Action {
  const resource = beforeRegen && usesMana(p) ? Math.min(p.maxResource, p.resource + manaRegen(p.maxResource)) : p.resource;
  const usable = usableSkills({ ...p, resource });
  if (p.hp / p.maxHp < 0.35) {
    const heal = usable.find((s) => s.effect.heal !== undefined);
    if (heal) return { type: "skill", skillId: heal.id };
    if (draughtsLeft(p, "healing_draught") > 0) return { type: "item", itemId: "healing_draught" };
  }
  const boosted = (a: "attack" | Skill) => (p.charges > 0 && chargesBoost(p.archetype, a) ? CHARGE_MULTIPLIER : 1);
  const attack = boosted("attack");
  let best: { id: string; score: number } | undefined;
  for (const s of usable) {
    const score = skillScore(s, foe) * boosted(s);
    if (score > attack && (!best || score > best.score)) best = { id: s.id, score };
  }
  return best ? { type: "skill", skillId: best.id } : { type: "attack" };
}

/**
 * Auto-battle policy (used for weak mobs, the balance simulation and arena
 * echoes): heal under 35% HP with a skill or a healing draught if possible,
 * else the affordable skill with the most expected damage if it beats a
 * basic attack, else a basic attack.
 */
export function autoAction(state: FightState): Action {
  // Mages regenerate before acting; plan with the mana they will have.
  return chooseAction(state.player, state.enemy, true);
}

export function autoResolve(state: FightState, maxRounds = 50): FightState {
  let s = state;
  while (s.outcome === "ongoing" && s.round <= maxRounds) s = resolveRound(s, autoAction(s));
  return s;
}
