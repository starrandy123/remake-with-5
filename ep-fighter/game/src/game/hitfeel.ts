import type { GameSnapshot } from "./engine";

/**
 * Round 6: hit-pause that is felt (Masahiro Sakurai's hitstop principle, "Sakurai's Famous Game Design" / Smash Bros. development notes: the pause is frozen on the ATTACKER and a
 * small shake on the VICTIM, so contact reads as weight). Render-only: the sim's hit-pause (F3) is untouched.
 *  - the victim vibrates through the pause, alternating +-LIGHT_PX / +-HEAVY_PX along the hit direction, decaying;
 *  - the attacker draws nothing different: the sim holds its strike frame for the whole pause (the wall reads that);
 *  - the launch EASES OUT of the pause: the drawn body starts at a fifth of its launch speed and catches up to the real position over EASE_FRAMES with no velocity jump.
 */
export const HITLAG = { lightPx: 2, heavyPx: 4, decayPerFrame: 0.1, floor: 0.3, easeFrames: 8, easeStart: 0.8 } as const;

interface Rec { start: number; heavy: boolean; dir: { x: number; y: number }; v: { x: number; y: number }; end: number | null }

/** Screen-space offset in px of the victim's vibration, `k` frames after contact (k = 0 is the contact frame). Pure. */
export const vibration = (k: number, heavy: boolean, dir: { x: number; y: number }): { x: number; y: number } => {
  if (k < 0) return { x: 0, y: 0 };
  const amp = (heavy ? HITLAG.heavyPx : HITLAG.lightPx) * Math.max(HITLAG.floor, 1 - k * HITLAG.decayPerFrame);
  const s = (k % 2 === 0 ? 1 : -1) * amp;
  return { x: dir.x * s, y: -dir.y * s };
};
/** Frames of travel the drawn launched body trails the real one, `k` frames after the pause ended: 0 at both ends, smooth at the end, a fifth-speed start. Pure. */
export const easeLag = (k: number): number => {
  const n = HITLAG.easeFrames;
  if (k < 0 || k >= n) return 0;
  const t = k / n;
  return HITLAG.easeStart * n * t * (1 - t) * (1 - t);
};

export class HitFeel {
  private readonly recs = new Map<number, Rec>();
  private lastFrame = -1;

  /** Once per sim frame, with the raw snapshot: new hit events open a record, a victim whose pause ended closes it. */
  consume(snapshot: GameSnapshot): void {
    if (snapshot.frame === this.lastFrame) return;
    this.lastFrame = snapshot.frame;
    for (const e of snapshot.events) {
      if (e.type !== "hit" || e.target === undefined || e.armored) continue;
      const v = e.velocity ?? { x: snapshot.fighters[e.slot ?? 0]!.facing * 300, y: 0 };
      const len = Math.hypot(v.x, v.y) || 1;
      this.recs.set(e.target, { start: e.frame ?? snapshot.frame, heavy: e.sound === "hit-heavy" || e.sound === "hit-medium", dir: { x: v.x / len, y: v.y / len }, v, end: null });
    }
    for (const [slot, r] of this.recs) {
      const f = snapshot.fighters[slot as 0 | 1]!;
      if (r.end === null && f.hitTint === null && snapshot.frame > r.start) r.end = snapshot.frame;
      if (r.end !== null && snapshot.frame - r.end > HITLAG.easeFrames) this.recs.delete(slot);
    }
  }
  reset(): void { this.recs.clear(); this.lastFrame = -1; }

  /** The vibration of `slot`'s victim in px on `frame` (zero outside the pause). */
  shake(slot: number, frame: number, pausing: boolean): { x: number; y: number } {
    const r = this.recs.get(slot);
    return r && pausing && r.end === null ? vibration(frame - r.start, r.heavy, r.dir) : { x: 0, y: 0 };
  }
  /** World-unit offset of the drawn launched body (behind the real one) `frame`s into the ease-out. */
  easing(slot: number, frame: number): { x: number; y: number } {
    const r = this.recs.get(slot);
    if (!r || r.end === null) return { x: 0, y: 0 };
    const lag = easeLag(frame - r.end) / 60;
    return { x: -r.v.x * lag, y: -r.v.y * lag };
  }
}
