import type { GameSnapshot, WeaponSnapshot } from "./engine";
import type { WeaponKind } from "./weapons";
import { publicAsset } from "./publicAsset";

/**
 * The weapons on screen (round 3): the ground pickups are EP/art/icons/pickup_<kind>.png, a thrown weapon is the 8-frame throw strip spinning
 * at 2.5 rev/s (measured, SPECS second pass), glowing SUN while charged; the fall streak is SUN over CREAM. The plant and pickup rings are the
 * VFX module's (vfx.json "plant_ring", "pickup_ring"). The weapon in hand is part of the fighter's pack frames, not drawn here.
 */
export const WEAPON_COLORS: Readonly<Record<WeaponKind, { main: string; edge: string }>> = {
  cleaver: { main: "#F2E6C9", edge: "#23304D" },
  mallet: { main: "#D2582C", edge: "#23304D" },
};
const SUN = "#F5C13D";
const CREAM = "#F2E6C9";
/** Throw strip: 8 frames, one turn of the weapon. 2.5 turns a second at 60 sim frames a second. */
export const THROW_FRAMES = 8;
export const SPIN_REV_PER_SEC = 2.5;
/** The strip frame of a thrown weapon `ageFrames` after leaving the hand (a thrown-left weapon spins the other way). */
export const throwFrame = (ageFrames: number, direction: 1 | -1): number => {
  const turns = (ageFrames / 60) * SPIN_REV_PER_SEC;
  const f = Math.floor(turns * THROW_FRAMES) % THROW_FRAMES;
  return direction === 1 ? f : (THROW_FRAMES - f) % THROW_FRAMES;
};

export class WeaponLayer {
  private readonly images = new Map<string, HTMLImageElement>();

  prepare(): Promise<void[]> {
    const loads: Promise<void>[] = [];
    for (const kind of ["cleaver", "mallet"] as const) for (const file of [`pickup_${kind}`, `throw_${kind}`]) {
      if (this.images.has(file)) continue;
      const image = new Image();
      image.crossOrigin = "anonymous"; // the panel runs the page on an opaque origin: pixel reads need CORS images
      image.decoding = "async";
      image.src = publicAsset(`assets/knockoff/icons/${file}.webp`);
      this.images.set(file, image);
      loads.push(image.decode().catch(() => undefined));
    }
    return Promise.all(loads);
  }

  decodedBytes(): number {
    let n = 0;
    for (const image of this.images.values()) if (image.complete) n += image.naturalWidth * image.naturalHeight * 4;
    return n;
  }

  /** Falling streaks, ground weapons (blinking in their last 2.5 s), thrown weapons. */
  draw(
    ctx: CanvasRenderingContext2D,
    snapshot: GameSnapshot,
    worldToScreen: (p: { x: number; y: number }) => { x: number; y: number },
    zoom: number,
    now: number,
  ): void {
    for (const weapon of snapshot.weapons) this.drawOne(ctx, weapon, worldToScreen, zoom, now);
  }

  private drawOne(
    ctx: CanvasRenderingContext2D,
    weapon: WeaponSnapshot,
    worldToScreen: (p: { x: number; y: number }) => { x: number; y: number },
    zoom: number,
    now: number,
  ): void {
    if (weapon.blinking && Math.floor(now * 12) % 2 === 0) return;
    const p = worldToScreen(weapon.position);
    const size = 88 * zoom; // one H: the icon's 128 px frame
    ctx.save();
    if (weapon.mode === "falling") {
      // the fall streak: a SUN-to-CREAM light trail above it
      const length = 260 * zoom;
      const gradient = ctx.createLinearGradient(p.x, p.y - length, p.x, p.y);
      gradient.addColorStop(0, "rgba(245,193,61,0)");
      gradient.addColorStop(0.6, "rgba(245,193,61,0.55)");
      gradient.addColorStop(1, "rgba(242,230,201,0.95)");
      ctx.fillStyle = gradient;
      ctx.fillRect(p.x - 5 * zoom, p.y - length, 10 * zoom, length);
    }
    if (weapon.mode === "thrown") {
      const image = this.images.get(`throw_${weapon.kind}`);
      if (image?.complete && image.naturalWidth > 0) {
        const frame = throwFrame(weapon.age, weapon.velocity.x >= 0 ? 1 : -1);
        if (weapon.charge > 0.05) { ctx.shadowColor = SUN; ctx.shadowBlur = (8 + 26 * weapon.charge) * zoom; }
        const fw = image.naturalWidth / THROW_FRAMES;
        ctx.drawImage(image, frame * fw, 0, fw, image.naturalHeight, p.x - size / 2, p.y - size / 2, size, size);
      }
    } else {
      const image = this.images.get(`pickup_${weapon.kind}`);
      if (image?.complete && image.naturalWidth > 0) {
        if (weapon.mode === "ground") { ctx.shadowColor = SUN; ctx.shadowBlur = (10 + 5 * Math.sin(now * 5)) * zoom; }
        ctx.translate(p.x, p.y - (weapon.mode === "ground" ? size * 0.12 : 0));
        if (weapon.mode === "falling") ctx.rotate(-0.4);
        ctx.drawImage(image, -size / 2, -size / 2, size, size);
      }
    }
    ctx.restore();
    void CREAM;
  }
}
