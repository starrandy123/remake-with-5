import vfxData from "./vfx.json";
import type { FighterSnapshot, GameEvent, GameSnapshot } from "./engine";
import { moveAnimationFrame, remoteAnimationSlotForFighter } from "./characterAssets";
import { getFighterDefinition, type Vec2 } from "./roster";
import { weaponDefinition } from "./weapons";
import { resolvePackSlot, socketOffset, PACK_DATA, UNITS_PER_ART_PX } from "./packArt";
import MARKERS from "./packArtMarkers.generated.json";
import { damageColor } from "../ui/hudDamage";

/**
 * The VFX module (round 3): small, data-driven, deterministic. Everything it draws is a pure function of (effect data, spawn frame, match frame,
 * seed): positions are analytic (a chunk's arc is x0 + v t, y0 + v t - g t^2 / 2), so there is no stepped state and a replay draws the same pixels.
 * Shapes: star, ring, crescent, streaks/rays, puff, chunk (gravity), decal (a fading crack), cone, plus screen parts: shake, flash, dim.
 * Triggers: sim events (vfx.json "events"), launch trails, dodges, the weapon swoosh (from the hand sockets), and move TIMELINES keyed to a move's
 * frames (vfx.json "timelines": "<pack>:<move>": [{ frame, effect, at }]) - empty this round, round 4 fills it.
 */
type Json = typeof vfxData;
export interface VfxPart {
  shape: string;
  life: number;
  delay?: number;
  color?: string;
  edge?: string;
  size?: [number, number];
  alpha?: [number, number];
  count?: number;
  points?: number;
  inner?: number;
  length?: [number, number];
  from?: number;
  width?: number;
  /** Round 5: a ring with a fill is a disc (alpha share of its colour). */
  fill?: number;
  spreadDeg?: number;
  speed?: [number, number];
  gravity?: number;
  flat?: number;
  rise?: number;
  jitter?: number;
  ink?: boolean;
  noEdge?: boolean;
  px?: number;
  dim?: number;
  atBody?: boolean;
  screenEdge?: boolean;
  flatSpread?: boolean;
  radius?: number;
  a0?: number;
  a1?: number;
  /** Round 4B: an offset from the anchor in H (x faces the way the fighter faces), anchored to the live fighter, a hold before the fade, geometry of the new shapes. */
  dx?: number;
  dy?: number;
  follow?: boolean;
  hold?: number;
  vertical?: boolean;
  inward?: boolean;
  height?: number;
  ahead?: boolean;
}
export interface VfxEffect { parts: VfxPart[] }
export interface VfxView {
  worldToScreen: (p: Vec2) => Vec2;
  zoom: number;
  width: number;
  height: number;
}
interface Instance { effect: string; t0: number; x: number; y: number; dir: 1 | -1; victim: string; percent: number; seed: number; aim: number; slot: number; ox: number; oy: number }
interface SwooshPoint { frame: number; x: number; y: number; rx: number; ry: number }
export interface SwooshStyle { color: string; edge: string; inner?: string; widthH: number; fade: number; fan?: number[] }
interface Strike { slot: number; move: string; style: SwooshStyle; pts: SwooshPoint[]; first: number; last: number; cx: number; cy: number }
interface TrailPoint { frame: number; x: number; y: number; percent: number; victim: string }
/** One cross-section of a ribbon: a world point and the full width of the ribbon there (world units). */
export interface RibbonPoint { x: number; y: number; w: number }
export interface Ribbon { points: RibbonPoint[]; alpha: number; style: SwooshStyle }
export interface AfterImage { slot: number; x: number; y: number; alpha: number }

const DATA = vfxData as unknown as Json & { effects: Record<string, VfxEffect>; signatures: Record<string, { name: string; swoosh?: Partial<SwooshStyle>; hit?: string; impact?: boolean }> };
const H = 88;
const TAU = Math.PI * 2;
const pal = (name: string | undefined, instance?: Instance): string => {
  if (!name) return "#ffffff";
  if (name === "victim" || name === "attacker") return (DATA.fighterColors as Record<string, string>)[instance?.victim ?? ""] ?? "#1FA39A";
  if (name === "damage") return damageColor(instance?.percent ?? 0);
  return (DATA.palette as Record<string, string>)[name] ?? name;
};
const unit = (seed: number, i: number): number => { let x = (seed * 374761393 + i * 668265263) >>> 0; x = Math.imul(x ^ (x >>> 13), 1274126177) >>> 0; return ((x ^ (x >>> 16)) >>> 0) / 4294967296; };
const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
const easeOut = (t: number): number => 1 - (1 - t) * (1 - t);
/** A move's name as the data keys it: "forward-smash" -> "forward_smash". */
export const moveSlotName = (move: string): string => move.replace(/-/g, "_");
/** The ART slot of the move a fighter is in (the engine's air heavy rows are the art's up_special / down_special): the key of every signature, timeline and sound. */
export const artSlotOf = (fighter: FighterSnapshot): string => (fighter.currentMove ? (remoteAnimationSlotForFighter(fighter) ?? moveSlotName(fighter.currentMove)) : "");
/** Crescent profile: 0 at both ends, 1 in the middle. */
const crescent = (u: number): number => Math.pow(Math.max(0, Math.sin(Math.PI * u)), 0.85);
/** The ribbon of a path: widths follow the crescent profile (thin, full at the middle, thin), `maxWidth` in world units. Pure: the walls read it. */
export const ribbonOf = (pts: readonly { x: number; y: number }[], maxWidth: number): RibbonPoint[] =>
  pts.map((p, i) => ({ x: p.x, y: p.y, w: maxWidth * crescent(pts.length <= 1 ? 0 : i / (pts.length - 1)) }));
/**
 * The tip's recorded path (offsets from the fighter's centre) as ONE clean arc: the angle around the shoulder runs from the first sample to the last (unwrapped, so a
 * spin is a spiral), the radius is the samples' own, smoothed. The atlas's sockets jump from frame to frame; an arc through them is what the blade really swept.
 */
export const arcPath = (rel: readonly { x: number; y: number }[], pivot: { x: number; y: number }): { x: number; y: number }[] => {
  if (rel.length < 2) return [];
  const raw = rel.map((p) => ({ a: Math.atan2(p.y - pivot.y, p.x - pivot.x), r: Math.hypot(p.x - pivot.x, p.y - pivot.y) }));
  let turn = 0, prev = raw[0]!.a;
  const ang = raw.map((q) => { let d = q.a - prev; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU; turn += d; prev = q.a; return raw[0]!.a + turn; });
  const smooth = raw.map((_, i) => { let sum = 0, n = 0; for (let j = Math.max(0, i - 2); j <= Math.min(raw.length - 1, i + 2); j += 1) { sum += raw[j]!.r; n += 1; } return sum / n; });
  let a0 = ang[0]!, a1 = ang[ang.length - 1]!;
  if (Math.abs(a1 - a0) < 0.5) { const mid = (a0 + a1) / 2, dir = a1 >= a0 ? 1 : -1; a0 = mid - dir * 0.25; a1 = mid + dir * 0.25; }
  const n = Math.max(10, Math.min(72, Math.round((Math.abs(a1 - a0) * 180) / Math.PI / 5)));
  const out: { x: number; y: number }[] = [];
  for (let i = 0; i < n; i += 1) {
    const u = i / (n - 1), a = a0 + (a1 - a0) * u, f = u * (smooth.length - 1), lo = Math.floor(f), hi = Math.min(smooth.length - 1, lo + 1);
    const r = smooth[lo]! + (smooth[hi]! - smooth[lo]!) * (f - lo);
    out.push({ x: pivot.x + Math.cos(a) * r, y: pivot.y + Math.sin(a) * r });
  }
  return out;
};
const tierOf = (percent: number): { color: string; edge: string } => {
  let hit = DATA.trails.tiers[0]!;
  for (const t of DATA.trails.tiers) if (percent >= t.minPercent) hit = t;
  return hit;
};

export class Vfx {
  private instances: Instance[] = [];
  private lastFrame = -1;
  private frame = 0;
  private nextSeed = 1;
  private strikes: Strike[] = [];
  private lastTip: Map<number, { move: string; frame: number; off: Vec2 }> = new Map();
  private trails: Map<number, TrailPoint[]> = new Map();
  private tl: Map<number, { move: string; prev: number }> = new Map();
  private live: Map<number, { x: number; y: number; facing: number; height: number }> = new Map();
  private history: Map<number, { frame: number; x: number; y: number }[]> = new Map();
  private spotDodgeStart: Map<number, number> = new Map();
  private chaseUntil: Map<number, number> = new Map();
  private shakeUntil = { frame: -1, px: 0, life: 1 };
  private dimUntil = { frame: -1, alpha: 0 };
  /** Every effect id spawned, in order (the walls and the film's cue sheet read it). */
  readonly spawned: { frame: number; effect: string }[] = [];
  /** Disabled by the shake setting (render.ts multiplies by settings.shake). */
  shakeEnabled = true;

  reset(): void {
    this.instances = []; this.strikes = []; this.lastTip.clear(); this.trails.clear(); this.tl.clear(); this.history.clear(); this.spotDodgeStart.clear(); this.chaseUntil.clear(); this.lastFrame = -1;
    this.spawned.length = 0;
    this.shakeUntil = { frame: -1, px: 0, life: 1 }; this.dimUntil = { frame: -1, alpha: 0 };
  }

  spawn(effect: string, at: Vec2, opts: { dir?: 1 | -1; victim?: string; percent?: number; aim?: number; slot?: number } = {}): void {
    if (!DATA.effects[effect]) return;
    const slot = opts.slot ?? -1;
    const body = this.live.get(slot);
    this.instances.push({ effect, t0: this.frame, x: at.x, y: at.y, dir: opts.dir ?? 1, victim: opts.victim ?? "", percent: opts.percent ?? 0, seed: this.nextSeed++, aim: opts.aim ?? 0, slot, ox: body ? at.x - body.x : 0, oy: body ? at.y - body.y : 0 });
    this.spawned.push({ frame: this.frame, effect });
    for (const part of DATA.effects[effect]!.parts) {
      if (part.shape === "shake") this.shakeUntil = { frame: this.frame + (part.delay ?? 0) + part.life, px: Math.max(this.shakeUntil.px, part.px ?? 4), life: part.life };
      if (part.shape === "dim") this.dimUntil = { frame: this.frame + (part.delay ?? 0) + part.life, alpha: part.dim ?? 0.3 };
    }
  }

  /** Takes a new sim frame: events, timelines, trails, dodges, the swoosh. Call once per snapshot (repeats of a frame are ignored). */
  consume(snapshot: GameSnapshot): void {
    if (snapshot.frame === this.lastFrame) return;
    if (snapshot.frame < this.lastFrame) this.reset();
    this.lastFrame = snapshot.frame;
    this.frame = snapshot.frame;
    for (const f of snapshot.fighters) this.live.set(f.slot, { x: f.position.x, y: f.position.y, facing: f.facing, height: f.size.height });
    for (const event of snapshot.events) this.fromEvent(event, snapshot);
    for (const fighter of snapshot.fighters) {
      this.trail(fighter, snapshot);
      this.dodge(fighter);
      this.swoosh(fighter, snapshot);
      this.timeline(fighter);
      const h = this.history.get(fighter.slot) ?? [];
      h.push({ frame: snapshot.frame, x: fighter.position.x, y: fighter.position.y });
      while (h.length > 8) h.shift();
      this.history.set(fighter.slot, h);
    }
    this.instances = this.instances.filter((i) => this.frame - i.t0 <= Math.max(...DATA.effects[i.effect]!.parts.map((p) => (p.delay ?? 0) + p.life)) + 1);
    this.strikes = this.strikes.filter((k) => this.frame - k.last <= k.style.fade + 2);
  }

  private fromEvent(event: GameEvent, snapshot: GameSnapshot): void {
    const raw = event as unknown as Record<string, unknown>;
    if ((event.type as string) === "chase-dodge" && event.slot !== undefined) this.chaseUntil.set(event.slot, snapshot.frame + 18);
    const rows = (DATA.events as unknown as { type: string; when?: Record<string, unknown>; effect: string; at: string }[]).filter((r) => r.type === event.type);
    for (const row of rows) {
      const w = row.when as { minDamage?: number; maxDamage?: number; source?: string[]; minImpact?: number; weapon?: string[]; spent?: boolean } | undefined;
      const victimSlot = event.type === "hit" ? event.target : event.slot;
      const victim = victimSlot === undefined ? undefined : snapshot.fighters[victimSlot];
      const attacker = event.slot === undefined ? undefined : snapshot.fighters[event.slot];
      if (w) {
        const dmg = event.damage ?? event.value ?? 0;
        if (w.minDamage !== undefined && dmg < w.minDamage) continue;
        if (w.maxDamage !== undefined && dmg > w.maxDamage) continue;
        if (w.source && event.source && !w.source.includes(event.source)) continue;
        if (w.minImpact !== undefined && (event.impactSpeed ?? 0) < w.minImpact) continue;
        if (w.weapon) { const have = (raw.weapon as string | undefined) ?? attacker?.weapon ?? "unarmed"; if (!w.weapon.includes(have)) continue; }
        if (w.spent !== undefined && Boolean(raw.spent) !== w.spent) continue;
      }
      let at: Vec2 = event.position ?? victim?.position ?? { x: 0, y: 0 };
      if (row.at === "feet" && (victim ?? attacker)) at = { x: at.x, y: at.y - ((victim ?? attacker)!.size.height / 2) };
      if (row.at === "event" && event.type === "weapon-land") at = event.position ?? at;
      let aim = 0;
      if (row.at === "ko") {
        // the burst is drawn at the blast line the fighter crossed, pointing back at the stage
        const z = snapshot.stage.blastZone;
        at = { x: Math.max(z.left, Math.min(z.right, at.x)), y: Math.max(z.bottom, Math.min(z.top, at.y)) };
        aim = Math.atan2(-at.y, -at.x);
      }
      this.spawn(row.effect, at, { dir: (attacker?.facing ?? 1) as 1 | -1, victim: victim?.fighter, percent: victim?.percent ?? 0, aim, slot: victimSlot });
    }
    // a signature that lands: its own hit effect on the victim, and at red damage the impact frame
    if (event.type === "hit" && event.slot !== undefined && event.target !== undefined) {
      const attacker = snapshot.fighters[event.slot], victim = snapshot.fighters[event.target];
      if (attacker && victim && attacker.currentMove) {
        const sig = DATA.signatures[`${attacker.renderPack}:${artSlotOf(attacker)}`] as { hit?: string; impact?: boolean } | undefined;
        if (sig) {
          const at = event.position ?? victim.position;
          if (sig.hit) this.spawn(sig.hit, at, { dir: attacker.facing, victim: victim.fighter, percent: victim.percent, slot: victim.slot });
          // round 6: the red-damage impact frame is folded into the BLAST FRAMES (blast.ts), which fire on every signature hit and every heavy hit at 100%+
        }
      }
    }
  }

  /**
   * Where the striking point is on art frame `artFrame`, as an offset from the body's centre (world units, facing applied): the weapon's TIP from the art's own markers
   * (packArtMarkers: the blade's real end), for an unarmed move the striking limb of that hit (the markers' `strikers`, `socketStrike` for the signatures).
   * Without markers for the slot the old hand-socket estimate stands.
   */
  private strikeOffset(fighter: FighterSnapshot, artFrame: number): Vec2 | null {
    const slot = artSlotOf(fighter);
    const sd = PACK_DATA.packs[fighter.renderPack]?.slots[resolvePackSlot(fighter.renderPack, slot)] as { socketR?: number[][]; bottoms?: number[]; anchor?: number[]; frames?: number } | undefined;
    const art = (MARKERS as unknown as Record<string, Record<string, { kind?: string; hits?: number[]; strikers?: Record<string, string>; tip?: (number[] | null)[] | null; socketStrike?: (number[] | null)[] | null; ext?: (number[] | null)[] | null } & Record<string, unknown>>>)[fighter.renderPack]?.[slot];
    if (!sd || !art || art.kind === "old") return null;
    const a = Math.max(0, Math.min(artFrame, (sd.frames ?? 1) - 1));
    let p: number[] | null | undefined;
    if (fighter.weapon) p = art.tip?.[a];
    else if (art.kind === "sig") p = (art.socketStrike ?? art.ext)?.[a];
    else {
      let hit = art.hits?.[0] ?? 0; for (const h of art.hits ?? []) if (a >= h) hit = h;
      const name = art.strikers?.[String(hit)];
      p = name === "handR" || !name ? sd.socketR?.[a] : (art[name] as (number[] | null)[] | undefined)?.[a];
    }
    if (!p) return null;
    const air = !fighter.grounded && sd.anchor, base = (air ? sd.anchor![a] : sd.bottoms?.[a]) ?? PACK_DATA.cell - 8;
    return { x: (p[0]! - PACK_DATA.cell / 2) * UNITS_PER_ART_PX * fighter.facing, y: -fighter.size.height / 2 + (base - p[1]!) * UNITS_PER_ART_PX };
  }

  /** The tip of the weapon (the fist or foot of an unarmed move) now, in world units; null when the pack draws no marker. */
  private tipPoint(fighter: FighterSnapshot, extension: number): Vec2 | null {
    if (!fighter.currentMove) return null;
    const off = this.tipOffsetNow(fighter, extension);
    return off ? { x: fighter.position.x + off.x, y: fighter.position.y + off.y } : null;
  }

  /** The strike offset on the fighter's current art frame (markers first, the hand socket x `extension` as the fallback). */
  private tipOffsetNow(fighter: FighterSnapshot, extension: number): Vec2 | null {
    const f = (fighter as unknown as { artFrame?: number | null }).artFrame;
    if (f !== null && f !== undefined) { const m = this.strikeOffset(fighter, f); if (m) return m; }
    const def = weaponDefinition(getFighterDefinition(fighter.fighter), fighter.weapon).attacks[fighter.currentMove!];
    if (!def) return null;
    const slot = resolvePackSlot(fighter.renderPack, remoteAnimationSlotForFighter(fighter) ?? "jab");
    const data = PACK_DATA.packs[fighter.renderPack]?.slots[slot];
    const index = moveAnimationFrame(fighter.moveFrame, def, data?.frames ?? 1, data?.strike ?? undefined);
    const off = socketOffset(fighter.renderPack, slot, index, fighter.facing, fighter.size.height);
    return off ? { x: off.x * extension, y: off.y * extension } : null;
  }

  /** The smoke ribbon of a strong launch: one point a frame while the victim flies fast, drawn as a tapering ribbon (see drawTrails). */
  private trail(fighter: FighterSnapshot, snapshot: GameSnapshot): void {
    const cfg = DATA.trails;
    const list = (this.trails.get(fighter.slot) ?? []).filter((p) => snapshot.frame - p.frame < cfg.lifeFrames);
    const speed = Math.hypot(fighter.velocity.x, fighter.velocity.y) / 60 / H;
    if (fighter.hitstunFrames > 0 && speed >= cfg.minSpeedHPerFrame) list.push({ frame: snapshot.frame, x: fighter.position.x, y: fighter.position.y, percent: fighter.percent, victim: fighter.fighter });
    this.trails.set(fighter.slot, list);
  }

  /** The trail's ribbon of a slot: newest point first, each point's width (0.35 H at the victim, 0 at the tail) and age; the wall TRAIL reads it. */
  trailRibbon(slot: number): { x: number; y: number; w: number; age: number; alpha: number; percent: number }[] {
    const cfg = DATA.trails;
    return [...(this.trails.get(slot) ?? [])].reverse().map((p) => {
      const age = this.frame - p.frame, life = 1 - age / cfg.lifeFrames;
      return { x: p.x, y: p.y, w: Math.max(0, cfg.widthH * H * life), age, alpha: Math.max(0, Math.min(1, life)) * cfg.alpha, percent: p.percent };
    }).filter((p) => p.age < cfg.lifeFrames);
  }

  private dodge(fighter: FighterSnapshot): void {
    const d = DATA.dodge;
    if (fighter.state !== "dodge") { this.spotDodgeStart.delete(fighter.slot); return; }
    if (fighter.dodgeKind === "spot" && !this.spotDodgeStart.has(fighter.slot)) {
      this.spotDodgeStart.set(fighter.slot, this.frame);
      this.spawn(d.spotRing, fighter.position, { victim: fighter.fighter });
    }
  }

  /** 1 normally; the 50% ghost for the rest of a spot dodge after its ring frames. */
  fighterAlpha(fighter: FighterSnapshot): number {
    const start = this.spotDodgeStart.get(fighter.slot);
    if (fighter.state === "dodge" && fighter.dodgeKind === "spot" && start !== undefined && this.frame - start >= DATA.dodge.ringFrames) return DATA.dodge.ghostAlpha;
    return 1;
  }

  /** The 3 fading after-images of a directional dodge, an air dodge and a CHASE dodge: where the fighter was 2, 4, 6 frames ago. */
  afterImages(snapshot: GameSnapshot): AfterImage[] {
    const d = DATA.dodge;
    const out: AfterImage[] = [];
    for (const f of snapshot.fighters) {
      const chase = (this.chaseUntil.get(f.slot) ?? -1) >= snapshot.frame;
      const dodging = f.state === "dodge" && f.dodgeKind !== "spot" && f.dodgeKind !== null;
      if (!dodging && !chase) continue;
      const h = this.history.get(f.slot) ?? [];
      for (let i = 1; i <= d.afterImages; i += 1) {
        const past = h[h.length - i * d.afterImageEveryFrames];
        if (past) out.push({ slot: f.slot, x: past.x, y: past.y, alpha: d.afterImageAlpha[i - 1] ?? 0.1 });
      }
    }
    return out;
  }

  /** The swoosh style of a move: the weapon's (or the unarmed streak's), widened and re-coloured by the move's signature row. */
  private styleFor(fighter: FighterSnapshot): SwooshStyle {
    const cfg = DATA.swoosh;
    const base = fighter.weapon ? (cfg.weapons as Record<string, { color: string; edge: string }>)[fighter.weapon] : cfg.unarmed;
    const sig = DATA.signatures[`${fighter.renderPack}:${artSlotOf(fighter)}`]?.swoosh;
    const unarmed = !fighter.weapon;
    return {
      color: sig?.color ?? base?.color ?? "CREAM", edge: sig?.edge ?? base?.edge ?? "INK", inner: sig?.inner,
      widthH: sig?.widthH ?? (unarmed ? cfg.unarmed.widthH : cfg.width), fade: sig?.fade ?? (unarmed ? cfg.unarmed.fadeFrames : cfg.fadeFrames), fan: sig?.fan,
    };
  }

  /** The tip's path on the ACTIVE frames: a strike collects a point per sub-sample, and is drawn as a tapered crescent that fades in over 4 f and out over its own fade. */
  private swoosh(fighter: FighterSnapshot, snapshot: GameSnapshot): void {
    const cfg = DATA.swoosh;
    if (!fighter.currentMove || fighter.hitstunFrames > 0) { this.lastTip.delete(fighter.slot); return; }
    const k = fighter.weapon ? cfg.tipExtension : cfg.unarmed.tipExtension;
    const off = this.tipOffsetNow(fighter, k);
    // the previous frame's strike point (kept through the wind-up, so the first active frame sweeps in from where the blade was)
    const was = this.lastTip.get(fighter.slot);
    const before = was && was.move === fighter.currentMove && snapshot.frame - was.frame <= 2 ? was.off : null;
    if (off) this.lastTip.set(fighter.slot, { move: fighter.currentMove, frame: snapshot.frame, off });
    const def = weaponDefinition(getFighterDefinition(fighter.fighter), fighter.weapon).attacks[fighter.currentMove];
    if (!def || fighter.moveFrame < def.startup || fighter.moveFrame >= def.startup + def.active || !off) return;
    let strike = [...this.strikes].reverse().find((s) => s.slot === fighter.slot && s.move === fighter.currentMove && snapshot.frame - s.last <= 3);
    if (!strike) { strike = { slot: fighter.slot, move: fighter.currentMove, style: this.styleFor(fighter), pts: [], first: snapshot.frame, last: snapshot.frame, cx: 0, cy: 0 }; this.strikes.push(strike); }
    // three sub-samples between the previous atlas frame's socket and this one's: the arc is a curve, not a dot per frame
    for (const t of [1 / 3, 2 / 3, 1]) {
      const o = before ? { x: before.x + (off.x - before.x) * t, y: before.y + (off.y - before.y) * t } : off;
      strike.pts.push({ frame: snapshot.frame, x: fighter.position.x + o.x, y: fighter.position.y + o.y, rx: o.x, ry: o.y });
    }
    strike.last = snapshot.frame; strike.cx = fighter.position.x; strike.cy = fighter.position.y;
  }

  /** The crescents alive now: the points of each strike as a ribbon (thin ends, `widthH` at the middle) and its alpha (4 f fade-in, then the fade-out). */
  swooshRibbons(slot?: number): Ribbon[] {
    const cfg = DATA.swoosh;
    return this.strikes.filter((s) => slot === undefined || s.slot === slot).filter((s) => s.pts.length >= 2).map((s) => {
      const fadeIn = Math.min(1, (this.frame - s.first + 1) / cfg.fadeInFrames);
      const fadeOut = this.frame <= s.last ? 1 : 1 - (this.frame - s.last) / s.style.fade;
      const arc = arcPath(s.pts.map((p) => ({ x: p.rx, y: p.ry })), { x: 0, y: 0.1 * H }).map((p) => ({ x: s.cx + p.x, y: s.cy + p.y }));
      return { points: ribbonOf(arc, s.style.widthH * H), alpha: Math.max(0, Math.min(1, fadeIn * fadeOut)), style: s.style };
    }).filter((r) => r.alpha > 0 && r.points.length >= 2);
  }

  private timeline(fighter: FighterSnapshot): void {
    const move = fighter.currentMove;
    if (!move || fighter.hitstunFrames > 0) { this.tl.delete(fighter.slot); return; }
    const key = `${fighter.renderPack}:${artSlotOf(fighter)}`;
    const rows = (DATA.timelines as unknown as Record<string, TimelineRow[]>)[key];
    let st = this.tl.get(fighter.slot);
    if (!st || st.move !== move || fighter.moveFrame < st.prev) st = { move, prev: -1 };
    if (rows) {
      const def = weaponDefinition(getFighterDefinition(fighter.fighter), fighter.weapon).attacks[move];
      const startup = def?.startup ?? 6, active = def?.active ?? 4;
      for (const row of rows) {
        const first = row.on === "start" ? 0 : row.on === "startup" ? startup + (row.offset ?? 0) : row.on === "end" ? startup + active - 1 + (row.offset ?? 0) : row.frame ?? 0;
        const times = row.every ? Math.floor(((row.until ?? first) - first) / row.every) + 1 : 1;
        for (let n = 0; n < times; n += 1) {
          const f = first + n * (row.every ?? 0);
          if (f > st.prev && f <= fighter.moveFrame) this.spawn(row.effect, this.anchor(fighter, row), { dir: fighter.facing, victim: fighter.fighter, percent: fighter.percent, slot: fighter.slot });
        }
      }
    }
    st.prev = fighter.moveFrame;
    this.tl.set(fighter.slot, st);
  }

  private anchor(fighter: FighterSnapshot, row: TimelineRow): Vec2 {
    const feet = fighter.position.y - fighter.size.height / 2;
    const tip = row.at === "tip" || row.at === "ground-tip" ? this.tipPoint(fighter, fighter.weapon ? DATA.swoosh.tipExtension : DATA.swoosh.unarmed.tipExtension) : null;
    let x = fighter.position.x, y = fighter.position.y;
    if (row.at === "feet") y = feet;
    else if (row.at === "front") x += fighter.facing * 0.55 * H;
    else if (row.at === "ground-front") { x += fighter.facing * 0.55 * H; y = feet; }
    else if (row.at === "tip" && tip) { x = tip.x; y = tip.y; }
    else if (row.at === "ground-tip") { x = tip ? tip.x : x + fighter.facing * 0.9 * H; y = feet; }
    else if (row.at === "tip") x += fighter.facing * 0.9 * H;
    return { x: x + (row.dx ?? 0) * H * fighter.facing, y: y + (row.dy ?? 0) * H };
  }

  /** Screen shake in px this frame (0 when disabled). */
  shakePx(): number {
    if (!this.shakeEnabled || this.frame > this.shakeUntil.frame) return 0;
    const left = (this.shakeUntil.frame - this.frame) / Math.max(1, this.shakeUntil.life);
    return this.shakeUntil.px * left;
  }
  /** 0..1: how dark the screen is under the fighters this frame (the impact frame). */
  dimAmount(): number { return this.frame <= this.dimUntil.frame ? this.dimUntil.alpha : 0; }

  /** Rings and decals: under the fighters. */
  drawBehind(ctx: CanvasRenderingContext2D, view: VfxView): void { this.draw(ctx, view, true); }
  /** Sparks, bursts, trails, the swoosh: over the fighters. */
  drawFront(ctx: CanvasRenderingContext2D, view: VfxView): void {
    this.drawTrails(ctx, view);
    this.draw(ctx, view, false);
    this.drawSwooshes(ctx, view);
  }

  private draw(ctx: CanvasRenderingContext2D, view: VfxView, behind: boolean): void {
    for (const i of this.instances) {
      for (const part of DATA.effects[i.effect]!.parts) {
        const under = part.shape === "decal" || (part.shape === "ring" && !part.atBody) || part.shape === "cone" || (part.shape === "puff" && Boolean(part.flatSpread)) || part.shape === "shock";
        if (under !== behind) continue;
        const age = this.frame - i.t0 - (part.delay ?? 0);
        if (age < 0 || age > part.life) continue;
        this.drawPart(ctx, view, i, part, age / part.life, age);
      }
    }
  }

  private drawPart(ctx: CanvasRenderingContext2D, view: VfxView, i: Instance, p: VfxPart, t: number, age: number): void {
    if (p.shape === "shake" || p.shape === "dim") return;
    const k = H * view.zoom;
    const body = p.follow ? this.live.get(i.slot) : undefined;
    let at = view.worldToScreen(body ? { x: body.x + i.ox, y: body.y + i.oy } : { x: i.x, y: i.y });
    if (p.dx || p.dy) at = { x: at.x + (p.dx ?? 0) * i.dir * k, y: at.y - (p.dy ?? 0) * k };
    const alpha = p.hold !== undefined ? (t < p.hold ? 1 : 1 - (t - p.hold) / (1 - p.hold)) * (p.alpha?.[0] ?? 1) : p.alpha ? lerp(p.alpha[0], p.alpha[1], t) : 1 - t;
    const color = pal(p.color, i);
    const edge = p.edge ? pal(p.edge, i) : undefined;
    const lw = (p.width ?? 3) * view.zoom;
    const size = p.size ? lerp(p.size[0], p.size[1], easeOut(t)) * k : k * 0.3;
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
    ctx.fillStyle = color;
    ctx.strokeStyle = color;
    ctx.lineWidth = lw;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    let aim = i.aim;
    if (p.screenEdge) {
      // the KO burst sits where the fighter crossed the blast line, clamped inside the picture, its rays pointing back into the stage
      const m = Math.max(48, view.height * 0.08);
      at = { x: Math.max(m, Math.min(view.width - m, at.x)), y: Math.max(m, Math.min(view.height - m, at.y)) };
      aim = Math.atan2(-(view.height * 0.45 - at.y), view.width / 2 - at.x);
    }
    if (p.shape === "star") {
      const n = p.points ?? 6, inner = p.inner ?? 0.45, rot = (p.points === 4 ? Math.PI / 4 : 0) + unit(i.seed, 1) * (p.points === 4 ? 0 : TAU);
      ctx.translate(at.x, at.y); ctx.rotate(rot);
      ctx.beginPath();
      for (let q = 0; q < n * 2; q += 1) { const r = q % 2 === 0 ? size : size * inner; const a = (q / (n * 2)) * TAU; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
      ctx.closePath(); ctx.fill();
      if (edge && !p.noEdge) { ctx.strokeStyle = edge; ctx.lineWidth = lw * 1.2; ctx.stroke(); }
    } else if (p.shape === "flash") {
      ctx.beginPath(); ctx.arc(at.x, at.y, Math.max(1, size), 0, TAU); ctx.fill();
    } else if (p.shape === "cross") {
      ctx.translate(at.x, at.y);
      for (const deg of [-38, 38]) {
        ctx.save(); ctx.rotate((deg * Math.PI) / 180);
        const half = size, w = size * 0.16;
        ctx.beginPath(); ctx.moveTo(-half, 0); ctx.lineTo(0, -w); ctx.lineTo(half, 0); ctx.lineTo(0, w); ctx.closePath();
        ctx.fill(); if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = lw; ctx.stroke(); }
        ctx.restore();
      }
    } else if (p.shape === "shock") {
      // the ground shock: two flat teardrops running out along the ground from the point, both ways
      const reach = lerp(p.length?.[0] ?? 0.3, p.length?.[1] ?? 3, easeOut(t)) * k, tail = Math.max(0, reach - (p.size?.[1] ?? 1) * k), h = (p.height ?? 0.2) * k;
      for (const side of [-1, 1]) {
        ctx.beginPath(); ctx.moveTo(at.x + side * tail, at.y); ctx.quadraticCurveTo(at.x + side * (tail + reach) / 2, at.y - h * 1.7, at.x + side * reach, at.y);
        ctx.quadraticCurveTo(at.x + side * (tail + reach) / 2, at.y + h * 0.25, at.x + side * tail, at.y); ctx.closePath(); ctx.fill();
        if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = lw; ctx.stroke(); }
      }
    } else if (p.shape === "speedlines") {
      const n = p.count ?? 5;
      for (let q = 0; q < n; q += 1) {
        const along = (unit(i.seed, q) - 0.5) * (p.vertical ? 0.9 : 1.1) * k;
        const len = lerp(p.length?.[0] ?? 0.6, p.length?.[1] ?? 1.3, unit(i.seed, q + 30)) * k;
        const drift = age * 0.09 * k;
        if (p.vertical) { const x = at.x + along, y0 = at.y - len - drift * 0.4; ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, y0 + len); if (edge) { ctx.save(); ctx.strokeStyle = edge; ctx.lineWidth = lw + 3 * view.zoom; ctx.stroke(); ctx.restore(); } ctx.stroke(); }
        else { const sd = p.ahead ? -i.dir : i.dir, y = at.y + along * 0.9, x0 = at.x - sd * (0.2 * k + drift); ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x0 - sd * len, y); if (edge) { ctx.save(); ctx.strokeStyle = edge; ctx.lineWidth = lw + 3 * view.zoom; ctx.stroke(); ctx.restore(); } ctx.stroke(); }
      }
    } else if (p.shape === "ring") {
      const flat = p.flat ?? 1;
      ctx.beginPath(); ctx.ellipse(at.x, at.y, size, size * flat, 0, 0, TAU);
      if (p.fill) { ctx.save(); ctx.globalAlpha *= p.fill; ctx.fillStyle = color; ctx.fill(); ctx.restore(); } // round 5: the KO burst's ring is a filled disc
      if (edge) { ctx.lineWidth = lw + 3 * view.zoom; ctx.strokeStyle = edge; ctx.stroke(); ctx.lineWidth = lw; ctx.strokeStyle = color; ctx.beginPath(); ctx.ellipse(at.x, at.y, size, size * flat, 0, 0, TAU); }
      ctx.stroke();
    } else if (p.shape === "streaks" || p.shape === "rays") {
      const n = p.count ?? 4, spread = ((p.spreadDeg ?? 90) * Math.PI) / 180;
      const base = p.shape === "rays" ? aim : 0;
      for (let q = 0; q < n; q += 1) {
        const a = (p.shape === "rays" ? base : unit(i.seed, 9) * TAU) + (n === 1 ? 0 : (q / (n - 1) - 0.5) * spread * (p.shape === "rays" ? 1 : 2)) + (p.shape === "streaks" ? (unit(i.seed, q) - 0.5) * 0.6 : 0);
        const len = lerp(p.length?.[0] ?? 0.3, p.length?.[1] ?? 0.6, easeOut(t)) * k * (0.7 + unit(i.seed, q + 20) * 0.6);
        const from = p.inward ? (1 - t) * (p.from ?? 0.5) * k : (p.from ?? 0) * k * (1 + t);
        const reach = p.inward ? len * 0.5 : len * (0.35 + 0.65 * t);
        ctx.beginPath(); ctx.moveTo(at.x + Math.cos(a) * from, at.y - Math.sin(a) * from); ctx.lineTo(at.x + Math.cos(a) * (from + reach), at.y - Math.sin(a) * (from + reach));
        if (edge) { ctx.save(); ctx.strokeStyle = edge; ctx.lineWidth = lw + 3 * view.zoom; ctx.stroke(); ctx.restore(); }
        ctx.stroke();
      }
    } else if (p.shape === "puff") {
      const n = p.count ?? 1;
      for (let q = 0; q < n; q += 1) {
        const a = p.flatSpread ? (q % 2 ? 0 : Math.PI) + (unit(i.seed, q) - 0.5) * 0.5 : unit(i.seed, q) * TAU;
        const sp = lerp(p.speed?.[0] ?? 0, p.speed?.[1] ?? 0, unit(i.seed, q + 5)) * H * age * view.zoom * 4;
        const jx = (p.jitter ?? 0) * k * (unit(i.seed, q + 40) - 0.5), jy = (p.jitter ?? 0) * k * (unit(i.seed, q + 50) - 0.5);
        const px = at.x + Math.cos(a) * sp + jx, py = at.y - Math.sin(a) * sp * (p.flatSpread ? 0.1 : 1) - (p.rise ?? 0) * H * age * age * view.zoom + jy;
        ctx.beginPath(); ctx.arc(px, py, Math.max(0.5, size), 0, TAU); ctx.fill();
        if (edge) { ctx.lineWidth = lw; ctx.strokeStyle = p.ink ? pal("INK") : edge; if (!p.ink) ctx.stroke(); }
      }
    } else if (p.shape === "chunk") {
      const n = p.count ?? 5;
      const origin = body ? { x: body.x + i.ox, y: body.y + i.oy } : { x: i.x, y: i.y };
      for (let q = 0; q < n; q += 1) {
        const a = (unit(i.seed, q) * 0.8 + 0.1) * Math.PI;
        const v = lerp(p.speed?.[0] ?? 0.03, p.speed?.[1] ?? 0.08, unit(i.seed, q + 7)) * H;
        const g = (p.gravity ?? 0.004) * H;
        const x = origin.x + Math.cos(a) * v * age, y = origin.y + Math.sin(a) * v * age - 0.5 * g * age * age;
        const s = view.worldToScreen({ x, y });
        ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(unit(i.seed, q + 3) * TAU + age * 0.3);
        const r = size * (0.6 + unit(i.seed, q + 11) * 0.6);
        ctx.beginPath(); ctx.moveTo(-r, -r * 0.4); ctx.lineTo(r * 0.8, -r * 0.7); ctx.lineTo(r, r * 0.5); ctx.lineTo(-r * 0.4, r); ctx.closePath(); ctx.fill();
        if (edge) { ctx.lineWidth = lw; ctx.strokeStyle = edge; ctx.stroke(); }
        ctx.restore();
      }
    } else if (p.shape === "decal") {
      // the crack: a jagged line each way from the impact with two branches, INK under RUST, held then faded
      ctx.translate(at.x, at.y);
      const reach = size;
      for (const side of [-1, 1]) {
        let x = 0, y = 0; const seg: [number, number][] = [[0, 0]];
        for (let q = 1; q <= 7; q += 1) { x += side * reach * 0.14 * (0.7 + unit(i.seed + side, q) * 0.6); y += reach * 0.05 * (unit(i.seed + side, q + 9) - 0.5); seg.push([x, y]); }
        const branches: [number, number][][] = [2, 4].map((from) => { const [bx, by] = seg[from]!; return [[bx, by], [bx + side * reach * 0.07, by + reach * 0.09], [bx + side * reach * 0.13, by + reach * 0.12]]; });
        for (const pass of [0, 1]) {
          ctx.strokeStyle = pass === 0 ? pal("INK") : color; ctx.lineWidth = pass === 0 ? lw + 4 * view.zoom : lw;
          ctx.beginPath(); seg.forEach(([sx, sy], n) => (n ? ctx.lineTo(sx, sy) : ctx.moveTo(sx, sy))); ctx.stroke();
          for (const b of branches) { ctx.beginPath(); b.forEach(([sx, sy], n) => (n ? ctx.lineTo(sx, sy) : ctx.moveTo(sx, sy))); ctx.stroke(); }
        }
      }
    } else if (p.shape === "crescent") {
      const r = (p.radius ?? 0.8) * k, a0 = ((p.a0 ?? -70) * Math.PI) / 180, a1 = ((p.a1 ?? 70) * Math.PI) / 180, w = size;
      ctx.translate(at.x, at.y); ctx.scale(i.dir, 1);
      ctx.beginPath(); ctx.arc(0, 0, r, -a1, -a0); ctx.arc(w * 0.0, 0, r - w, -a0, -a1, true); ctx.closePath(); ctx.fill();
      if (edge) { ctx.strokeStyle = edge; ctx.stroke(); }
    } else if (p.shape === "cone") {
      const half = (((p.spreadDeg ?? 40) * Math.PI) / 180) / 2, len = lerp(p.length?.[0] ?? 0.5, p.length?.[1] ?? 6, easeOut(t)) * k;
      ctx.beginPath(); ctx.moveTo(at.x, at.y);
      ctx.lineTo(at.x + Math.cos(aim - half) * len, at.y - Math.sin(aim - half) * len);
      ctx.lineTo(at.x + Math.cos(aim + half) * len, at.y - Math.sin(aim + half) * len);
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }

  /** The smoke ribbons of strong launches: a tapering ribbon (0.35 H at the victim to 0 at the tail), one point a frame, coloured by the damage tier, fading over 18 f. */
  private drawTrails(ctx: CanvasRenderingContext2D, view: VfxView): void {
    for (const slot of this.trails.keys()) {
      const r = this.trailRibbon(slot);
      if (r.length < 2) continue;
      const tier = tierOf(r[0]!.percent);
      const pts = r.map((p) => ({ ...view.worldToScreen(p), w: p.w * view.zoom, alpha: p.alpha }));
      // the smoke: a billowing polygon along the path (the edge wobbles by a seeded noise so it reads as smoke, not a stripe)
      const side = (sgn: number) => pts.map((p, n) => {
        const a = pts[Math.max(0, n - 1)]!, b = pts[Math.min(pts.length - 1, n + 1)]!;
        const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1;
        const wob = 1 + 0.18 * Math.sin(n * 2.1 + slot * 1.7 + this.frame * 0.0);
        return { x: p.x + (-dy / len) * (p.w / 2) * wob * sgn, y: p.y + (dx / len) * (p.w / 2) * wob * sgn };
      });
      const left = side(1), right = side(-1);
      ctx.save();
      ctx.lineJoin = "round";
      ctx.globalAlpha = Math.min(1, pts[0]!.alpha);
      ctx.fillStyle = pal(tier.color); ctx.strokeStyle = pal(tier.edge); ctx.lineWidth = 2 * view.zoom;
      ctx.beginPath(); left.forEach((q, n) => (n ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y))); for (let n = right.length - 1; n >= 0; n -= 1) ctx.lineTo(right[n]!.x, right[n]!.y); ctx.closePath();
      ctx.fill(); ctx.stroke();
      // billows along the ribbon
      ctx.fillStyle = pal("CREAM");
      pts.forEach((p, n) => { if (n % 3 !== 1) return; ctx.globalAlpha = Math.max(0, p.alpha * 0.35); ctx.beginPath(); ctx.arc(p.x, p.y, Math.max(0.5, p.w * 0.32), 0, TAU); ctx.fill(); });
      ctx.restore();
    }
  }

  /** The weapon's crescent: each strike's ribbon as a filled, edged crescent in the weapon's colour (CREAM cleaver, RUST mallet), with a bright inner line. */
  private drawSwooshes(ctx: CanvasRenderingContext2D, view: VfxView): void {
    for (const r of this.swooshRibbons()) {
      const rotations = [0, ...(r.style.fan ?? [])];
      rotations.forEach((deg, fanIndex) => {
        const strike = this.strikes.find((s) => s.style === r.style)!;
        const rad = (deg * Math.PI) / 180 * (this.live.get(strike.slot)?.facing ?? 1);
        const cs = Math.cos(rad), sn = Math.sin(rad);
        const pts = r.points.map((p) => { const dx = p.x - strike.cx, dy = p.y - strike.cy; return { ...view.worldToScreen({ x: strike.cx + dx * cs - dy * sn, y: strike.cy + dx * sn + dy * cs }), w: p.w * view.zoom }; });
        const edgeOf = (sgn: number) => pts.map((p, n) => {
          const a = pts[Math.max(0, n - 1)]!, b = pts[Math.min(pts.length - 1, n + 1)]!;
          const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1;
          // a crescent, not a lens: the outer edge bulges, the inner edge is flatter
          const half = (p.w / 2) * (sgn > 0 ? 1.3 : 0.7);
          return { x: p.x + (-dy / len) * half * sgn, y: p.y + (dx / len) * half * sgn };
        });
        const left = edgeOf(1), right = edgeOf(-1);
        ctx.save();
        ctx.globalAlpha = r.alpha * (fanIndex === 0 ? 1 : 0.5 / fanIndex);
        ctx.lineJoin = "round"; ctx.lineCap = "round";
        ctx.beginPath(); left.forEach((q, n) => (n ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y))); for (let n = right.length - 1; n >= 0; n -= 1) ctx.lineTo(right[n]!.x, right[n]!.y); ctx.closePath();
        ctx.fillStyle = pal(r.style.color); ctx.fill();
        ctx.strokeStyle = pal(r.style.edge); ctx.lineWidth = 6 * view.zoom; ctx.stroke();
        if (r.style.inner) { ctx.strokeStyle = pal(r.style.inner); ctx.lineWidth = 2 * view.zoom; ctx.beginPath(); right.forEach((q, n) => (n ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y))); ctx.stroke(); }
        ctx.strokeStyle = pal(r.style.color); ctx.lineWidth = 2 * view.zoom; ctx.globalAlpha *= 0.8;
        ctx.beginPath(); pts.forEach((q, n) => (n ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y))); ctx.stroke();
        ctx.restore();
      });
    }
  }

  /** The swoosh points of a slot (wall VX reads them: the tip's world position per active frame). */
  swooshPoints(slot: number): readonly { frame: number; x: number; y: number }[] { return this.strikes.filter((s) => s.slot === slot).flatMap((s) => s.pts); }

  /** What the walls read: how many effect instances are alive. */
  get alive(): number { return this.instances.length; }
}

interface TimelineRow { on?: "start" | "startup" | "end" | "frame"; frame?: number; offset?: number; every?: number; until?: number; effect: string; at?: string; dx?: number; dy?: number }
