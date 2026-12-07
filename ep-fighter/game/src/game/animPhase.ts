import type { FighterSnapshot } from "./engine";
import { PACK_DATA, hasPack, resolvePackSlot } from "./packArt";

/**
 * Round 6: the movement clips are chosen by PHASE, not by time. A fighter's vertical speed names the phase (rise, apex, fall, fast fall), a landing and a double jump are events
 * the animator remembers, a launch plays the tumble loop. Sprites cannot crossfade, so every clip is entered on the frame that matches the pose it follows: a rise starts on the
 * jump clip's first frame and walks to its last as the speed drops to the apex, the apex clip holds while |vy| is small, the fall loop starts at its first frame and runs at a speed
 * tied to the fall speed, the landing clip starts on its planted frame. Pure: one `step` per sim frame (idempotent within a frame), deterministic, no wall clock (wall ANIM).
 * Speeds are the engine's world units per second, y up.
 */
export type PhaseName = "rise" | "apex" | "fall" | "fast_fall" | "land" | "double_jump" | "contact" | "tumble" | "hurt";
export interface PhaseClip { phase: PhaseName; slot: string; index: number; frames: number; own: boolean }

export const PHASE = {
  /** |vy| below this (u/s) is the top of the jump (0.05 H/f). */
  apexSpeed: 260,
  /** Sim frames the apex clip is spread over. */
  apexFrames: 6,
  /** Art frames of the fall loop per sim frame at a standstill, and added at the terminal fall speed (1425 u/s = 0.27 H/f). */
  fallBase: 0.3,
  fallExtra: 0.55,
  terminalFall: 1425,
  fastFallRate: 0.6,
  /** A vertical speed gain of at least this between two sim frames in the air is a new jump (double jump). */
  newJumpImpulse: 400,
  /** Sim frames of the landing clip (it plays one art frame a sim frame, cancelled by any action). */
  landFrames: 5,
  /** The launch is a tumble above this speed (u/s), else a flinch. */
  tumbleSpeed: 180,
  tumbleBase: 0.35,
  tumbleExtra: 0.6,
  tumbleTop: 1500,
} as const;

/** Candidate slots, nearest first: `apex` and `land` are new clips, until a pack draws them they stand on the clips they sit between. */
const CANDIDATES: Readonly<Record<string, readonly string[]>> = {
  apex: ["apex", "jump", "fall"], land: ["land", "crouch"], double_jump: ["double_jump", "jump"], fast_fall: ["fast_fall", "fall"],
  knockback: ["knockback", "hurt"], hurt: ["hurt", "knockback"], jump: ["jump"], fall: ["fall"],
};
export const clipOf = (pack: string, slot: string): { slot: string; frames: number; own: boolean } | null => {
  if (!hasPack(pack)) return null;
  const data = PACK_DATA.packs[pack]!;
  for (const c of CANDIDATES[slot] ?? [slot]) if (data.slots[c]) return { slot: c, frames: data.slots[c]!.frames, own: c === slot };
  const r = resolvePackSlot(pack, slot);
  return data.slots[r] ? { slot: r, frames: data.slots[r]!.frames, own: r === slot } : null;
};

interface Mem {
  frame: number; last: PhaseClip | null; air: boolean; lastVy: number; peak: number; apexAge: number; cursor: number;
  landAge: number; riseP: number; lastPhase: PhaseName | null; djAge: number; hurtFrame: number; wasHit: boolean;
}
export const BUSY = new Set(["dodge", "grab", "grabbed", "shield", "ledge", "taunt", "victory", "entrance", "respawn", "jump-squat", "turn", "dash"]);

export class PhaseAnimator {
  private readonly mem = new Map<number, Mem>();
  reset(): void { this.mem.clear(); }

  /** The movement clip this fighter shows on sim frame `frame`, or null when something else (a move, a dodge, a throw, the ground clips) draws it. */
  step(f: FighterSnapshot, frame: number, pack: string): PhaseClip | null {
    let m = this.mem.get(f.slot);
    if (!m) { m = { frame: -1, last: null, air: false, lastVy: 0, peak: 1, apexAge: 0, cursor: 0, landAge: 99, riseP: 0, lastPhase: null, djAge: 99, hurtFrame: 0, wasHit: false }; this.mem.set(f.slot, m); }
    if (m.frame === frame) return m.last;
    m.frame = frame;
    m.last = this.pick(f, frame, pack, m);
    m.lastPhase = m.last?.phase ?? null;
    m.lastVy = f.velocity.y;
    return m.last;
  }

  private clip(pack: string, phase: PhaseName, slot: string, p: number, m: Mem, cursor?: number): PhaseClip | null {
    const c = clipOf(pack, slot);
    if (!c) return null;
    let index = cursor !== undefined ? Math.floor(cursor) % c.frames : Math.min(c.frames - 1, Math.max(0, Math.floor(p * c.frames)));
    // a borrowed clip stands on the pose nearest the phase: the apex on the jump's last frame, the landing on the crouch's own progress
    if (!c.own && phase === "apex") index = c.slot === "jump" ? c.frames - 1 : 0;
    void m;
    return { phase, slot: c.slot, index, frames: c.frames, own: c.own };
  }

  private pick(f: FighterSnapshot, frame: number, pack: string, m: Mem): PhaseClip | null {
    if (!hasPack(pack)) return null;
    const wasAir = m.air;
    const hit = f.state === "hitstun" && f.statusEffect !== "bury";
    const ko = f.state === "ko";
    // ---- a launch: the contact frame held through the hit-pause, then the tumble loop (fast) or the flinch
    if (hit || ko) {
      m.air = !f.grounded; m.landAge = 99; m.djAge = 99;
      if (!m.wasHit) { m.hurtFrame = frame; m.cursor = 0; }
      m.wasHit = true;
      const speed = Math.hypot(f.velocity.x, f.velocity.y);
      if (f.hitTint && !ko) return this.clip(pack, "contact", "hurt", 0, m, 0);
      if (speed > PHASE.tumbleSpeed || ko) {
        if (m.lastPhase !== "tumble") m.cursor = 0; else m.cursor += PHASE.tumbleBase + PHASE.tumbleExtra * Math.min(1, speed / PHASE.tumbleTop);
        return this.clip(pack, "tumble", "knockback", 0, m, m.cursor);
      }
      return this.clip(pack, "hurt", "hurt", Math.min(0.999, (frame - m.hurtFrame) / 10), m);
    }
    m.wasHit = false;
    if (f.currentMove || f.itemAction || BUSY.has(f.state)) { m.air = !f.grounded; m.landAge = 99; return null; }
    // ---- in the air
    if (!f.grounded) {
      const vy = f.velocity.y;
      if (!wasAir) { m.peak = Math.max(1, vy); m.apexAge = 0; m.cursor = 0; m.djAge = 99; m.lastPhase = null; }
      else if (vy - m.lastVy > PHASE.newJumpImpulse) { m.djAge = 0; m.peak = Math.max(1, vy); m.apexAge = 0; }
      m.air = true; m.landAge = 99;
      if (m.djAge < 99) {
        const c = clipOf(pack, "double_jump");
        if (c && m.djAge < c.frames) { const out = this.clip(pack, "double_jump", "double_jump", m.djAge / c.frames, m); m.djAge += 1; return out; }
        m.djAge = 99;
      }
      if (f.fastFalling && vy < 0) {
        if (m.lastPhase !== "fast_fall") m.cursor = 0; else m.cursor += PHASE.fastFallRate;
        return this.clip(pack, "fast_fall", "fast_fall", 0, m, m.cursor);
      }
      if (Math.abs(vy) < PHASE.apexSpeed) {
        const p = Math.min(0.999, m.apexAge / PHASE.apexFrames); m.apexAge += 1;
        return this.clip(pack, "apex", "apex", p, m);
      }
      if (vy > 0) {
        m.peak = Math.max(m.peak, vy);
        const span = Math.max(1, m.peak - PHASE.apexSpeed);
        // the index only walks forward through a rise (a push that raises the peak never rewinds the clip)
        m.riseP = m.lastPhase === "rise" ? Math.max(m.riseP, 1 - (vy - PHASE.apexSpeed) / span) : Math.max(0, 1 - (vy - PHASE.apexSpeed) / span);
        return this.clip(pack, "rise", "jump", Math.min(0.999, m.riseP), m);
      }
      if (m.lastPhase !== "fall") m.cursor = 0; else m.cursor += PHASE.fallBase + PHASE.fallExtra * Math.min(1, -vy / PHASE.terminalFall);
      return this.clip(pack, "fall", "fall", 0, m, m.cursor);
    }
    // ---- on the ground: a landing from the air plays once, cancelled by any action
    if (wasAir && m.lastPhase && m.lastPhase !== "tumble") m.landAge = 0;
    m.air = false;
    if (m.landAge < PHASE.landFrames && (f.state === "idle" || f.state === "crouch") && Math.abs(f.velocity.x) <= 35) {
      const out = this.clip(pack, "land", "land", m.landAge / PHASE.landFrames, m);
      m.landAge += 1;
      return out;
    }
    m.landAge = 99;
    return null;
  }
}
