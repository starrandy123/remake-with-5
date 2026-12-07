import scene from "./stageScene.json";
import { publicAsset } from "./publicAsset";

/**
 * The stage as DATA (round 3, DESIGN section 12): a list of layers read from stageScene.json, drawn back to front with parallax and animation.
 * Round 4 drops a new stageScene.json (and the images under public/assets/knockoff/stage/); this file does not change.
 *
 * Every animation is a pure function of the MATCH CLOCK (snapshot.frame / 60 s), never of wall time, so a replay and the film repeat exactly.
 * World layers sit in world units: x right, y UP, the main platform's top surface at (0, 0), 88 units = 1 H. `unitsPerPx` is the world size of one
 * source pixel (the platform: 1 / 1.3636). `parallax` is the share of the camera's motion the layer follows: 0 = fixed on the screen, 1 = world-locked.
 * Animation amounts are in the layer's SOURCE pixels unless said (path: world units).
 *
 *   layer: { id, kind: image | flipbook | beam | particles, depth: back | front, image, parallax, x, y, anchor [fx,fy], unitsPerPx, alpha,
 *            tileX (source px: repeat sideways), screen (cover the screen: the sky), flipbook {frames, fps}, anim: [ ... ] }
 *   anim:  { type: rotate, pivot [fx,fy], revPerSec } | { bob, amp, period } | { path, from [x,y], to [x,y], duration, wrap, startPhase } |
 *          { sway, deg, period, pivot, phase } | { drift, pxPerSec, loopWidth } | { pulse, alpha [a,b], period, phase }   (phase in cycles)
 *   beam:  { pivot [x,y], length, spreadDeg, baseDeg, sweepDeg, period, color, alpha }   (a flat wedge, swept out and back once a period)
 *   particles: { count, seed, speed [a,b] px/s leftward, fall [a,b] px/s, wobble px, spin [a,b] deg/s, size, area [w,h] ref px }  (sprites of the layer's sheet)
 * Round 4B: stage v2 (stage_layout_v2.json through scripts/import_stage_v2.mjs): flipX, screenAt (a screen-fixed layer placed on the sky's cover transform),
 * extendDown (the picture's last row is stretched to the bottom of the screen), flipbook.start, path.startPhase, sway / pulse phase.
 */
export type SceneAnim =
  | { type: "rotate"; pivot?: [number, number]; revPerSec: number }
  | { type: "bob"; amp: number; period: number }
  | { type: "path"; from: [number, number]; to: [number, number]; duration: number; wrap?: boolean; startPhase?: number }
  | { type: "sway"; deg: number; period: number; pivot?: [number, number]; phase?: number }
  | { type: "drift"; pxPerSec: number; loopWidth: number }
  | { type: "pulse"; alpha: [number, number]; period: number; phase?: number };

export interface SceneLayer {
  id: string;
  kind?: "image" | "flipbook" | "beam" | "particles";
  depth?: "back" | "front";
  image?: string;
  parallax: number;
  screen?: boolean;
  /** Screen-fixed layers only: where the anchor sits in the 1280 x 720 reference picture (mapped like the sky's cover transform). */
  screenAt?: [number, number];
  flipX?: boolean;
  extendDown?: boolean;
  frames?: number;
  frameSize?: [number, number];
  x?: number;
  y?: number;
  anchor?: [number, number];
  unitsPerPx?: number;
  alpha?: number;
  tileX?: number;
  flipbook?: { frames: number; fps: number; start?: number };
  anim?: SceneAnim[];
  beam?: { pivot: [number, number]; length: number; spreadDeg: number; baseDeg: number; sweepDeg: number; period: number; color: string; alpha: number };
  particles?: { count: number; seed: number; speed: [number, number]; fall: [number, number]; wobble: number; spin: [number, number]; size: number; area: [number, number] };
}
export interface SceneData {
  version: number;
  /** The camera the authored x / y are relative to (parallax layers sit at their authored place when the camera is here). */
  referenceCamera: { x: number; y: number };
  layers: SceneLayer[];
}
export interface SceneView { width: number; height: number; camera: { x: number; y: number; zoom: number } }
export interface Placement {
  /** Screen px of the layer's anchor point. */
  x: number;
  y: number;
  /** Screen px per source px. */
  scale: number;
  rotation: number;
  alpha: number;
  /** Flipbook frame index (0 for a still). */
  frame: number;
  /** Sideways offset of a looping drift, in source px (applied to the tile origin). */
  scroll: number;
}

export const SCENE: SceneData = scene as unknown as SceneData;
const TAU = Math.PI * 2;

/** THE placement of a layer at a match clock and camera: a pure function the renderer and the wall SC share. */
export const placeLayer = (layer: SceneLayer, clockSeconds: number, view: SceneView, data: SceneData = SCENE): Placement => {
  const { camera } = view;
  const ref = data.referenceCamera;
  const p = layer.parallax;
  const unitsPerPx = layer.unitsPerPx ?? 1;
  const scale = unitsPerPx * camera.zoom;
  let wx = layer.x ?? 0;
  let wy = layer.y ?? 0;
  const ox = 0;
  let oy = 0;
  let rotation = 0;
  let alpha = layer.alpha ?? 1;
  let scroll = 0;
  for (const a of layer.anim ?? []) {
    if (a.type === "bob") oy += a.amp * Math.sin((clockSeconds / a.period) * TAU);
    else if (a.type === "sway") rotation += ((a.deg * Math.PI) / 180) * Math.sin((clockSeconds / a.period + (a.phase ?? 0)) * TAU);
    else if (a.type === "rotate") rotation += a.revPerSec * clockSeconds * TAU;
    else if (a.type === "pulse") alpha *= a.alpha[0] + (a.alpha[1] - a.alpha[0]) * (0.5 + 0.5 * Math.sin((clockSeconds / a.period + (a.phase ?? 0)) * TAU));
    else if (a.type === "drift") scroll += (a.pxPerSec * clockSeconds) % a.loopWidth;
    else if (a.type === "path") {
      // a path REPLACES the authored x / y (it names the start and the end in world units)
      const raw = clockSeconds / a.duration + (a.startPhase ?? 0);
      const t = a.wrap ? raw - Math.floor(raw) : Math.min(1, raw);
      wx = a.from[0] + (a.to[0] - a.from[0]) * t;
      wy = a.from[1] + (a.to[1] - a.from[1]) * t;
    }
  }
  const camX = camera.x * p + ref.x * (1 - p);
  const camY = camera.y * p + ref.y * (1 - p);
  const x = view.width / 2 + (wx - camX) * camera.zoom + ox * scale;
  const y = view.height * 0.42 - (wy - camY) * camera.zoom + oy * scale;
  const fb = layer.flipbook;
  const frame = fb ? (Math.floor(clockSeconds * fb.fps) + (fb.start ?? 0)) % fb.frames : 0;
  return { x, y, scale, rotation, alpha, frame, scroll };
};

/** Deterministic PRNG for the particles (mulberry32). */
const rng = (seed: number): (() => number) => {
  let s = seed >>> 0;
  return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
};

export class StageScene {
  private readonly images = new Map<string, HTMLImageElement>();
  constructor(private readonly data: SceneData = SCENE) {}

  /** Starts every image loading (the match's preload awaits this). */
  prepare(): Promise<void[]> {
    const loads: Promise<void>[] = [];
    for (const layer of this.data.layers) {
      if (!layer.image || this.images.has(layer.image)) continue;
      const image = new Image();
      image.crossOrigin = "anonymous"; // the panel runs the page on an opaque origin: pixel reads need CORS images
      image.decoding = "async";
      image.src = publicAsset(`assets/knockoff/${layer.image}`);
      this.images.set(layer.image, image);
      loads.push(image.decode().catch(() => undefined));
    }
    return Promise.all(loads);
  }

  /** The decoded size of every image the scene holds, in bytes (what the memory wall counts). */
  decodedBytes(): number {
    let total = 0;
    for (const image of this.images.values()) if (image.complete) total += image.naturalWidth * image.naturalHeight * 4;
    return total;
  }

  get ready(): boolean {
    for (const layer of this.data.layers) {
      if (!layer.image) continue;
      const image = this.images.get(layer.image);
      if (!image || !image.complete || image.naturalWidth <= 0) return false;
    }
    return this.images.size > 0;
  }

  draw(ctx: CanvasRenderingContext2D, view: SceneView, clockSeconds: number, depth: "back" | "front"): void {
    for (const layer of this.data.layers) {
      if ((layer.depth ?? "back") !== depth) continue;
      const kind = layer.kind ?? "image";
      if (kind === "beam") this.drawBeam(ctx, layer, view, clockSeconds);
      else if (kind === "particles") this.drawParticles(ctx, layer, view, clockSeconds);
      else this.drawImage(ctx, layer, view, clockSeconds);
    }
  }

  private drawImage(ctx: CanvasRenderingContext2D, layer: SceneLayer, view: SceneView, clock: number): void {
    const image = layer.image ? this.images.get(layer.image) : undefined;
    if (!image || !image.complete || image.naturalWidth <= 0) return;
    if (layer.screen) {
      // the sky covers the screen and never moves; a screenAt layer (the sun's rays) sits on the same cover transform and turns
      const s = Math.max(view.width / 1280, view.height / 720);
      const sky = this.images.get(this.data.layers.find((l) => l.id === "sky")?.image ?? "") ?? image;
      const sw = (layer.screenAt ? 1280 : sky.naturalWidth || image.naturalWidth) * s, sh = (layer.screenAt ? 720 : sky.naturalHeight || image.naturalHeight) * s;
      ctx.save();
      ctx.globalAlpha = layer.alpha ?? 1;
      if (layer.screenAt) {
        const ox = (view.width - 1280 * s) / 2, oy = (view.height - 720 * s) / 2;
        const [ax, ay] = layer.anchor ?? [0.5, 0.5];
        const rot = (layer.anim?.find((a) => a.type === "rotate") as { revPerSec: number } | undefined)?.revPerSec ?? 0;
        const k = (layer.unitsPerPx ?? 1) * s;
        ctx.translate(ox + layer.screenAt[0] * s, oy + layer.screenAt[1] * s);
        ctx.rotate(rot * clock * TAU);
        ctx.drawImage(image, -ax * image.naturalWidth * k, -ay * image.naturalHeight * k, image.naturalWidth * k, image.naturalHeight * k);
      } else {
        const cover = Math.max(view.width / image.naturalWidth, view.height / image.naturalHeight);
        const w = image.naturalWidth * cover, h = image.naturalHeight * cover;
        ctx.drawImage(image, (view.width - w) / 2, (view.height - h) / 2, w, h);
      }
      ctx.restore();
      void sw; void sh;
      return;
    }
    const pl = placeLayer(layer, clock, view, this.data);
    const fb = layer.flipbook;
    const fw = fb ? image.naturalWidth / fb.frames : image.naturalWidth;
    const fh = image.naturalHeight;
    const [ax, ay] = layer.anchor ?? [0.5, 0.5];
    const pivotAnim = layer.anim?.find((a) => a.type === "rotate" || a.type === "sway") as { pivot?: [number, number] } | undefined;
    const [px, py] = pivotAnim?.pivot ?? [ax, ay];
    ctx.save();
    ctx.globalAlpha = pl.alpha;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.translate(pl.x, pl.y);
    ctx.rotate(-pl.rotation);
    if (layer.flipX) ctx.scale(-1, 1);
    if (layer.tileX) {
      const tw = layer.tileX * pl.scale;
      const left = -ax * fw * pl.scale - ((pl.scroll * pl.scale) % tw);
      const start = Math.floor((-pl.x - left) / tw) - 1;
      const count = Math.ceil(view.width / tw) + 3;
      const bottom = (1 - ay) * fh * pl.scale; // the picture's lower edge, in the translated frame
      const below = view.height - pl.y - bottom;
      for (let i = start; i < start + count; i++) {
        ctx.drawImage(image, fb ? pl.frame * fw : 0, 0, fw, fh, left + i * tw, -ay * fh * pl.scale, fw * pl.scale + 1, fh * pl.scale);
        // "fills to the bottom of the frame": the last row of the picture is stretched down to the screen's edge
        if (layer.extendDown && below > 0) ctx.drawImage(image, 0, fh - 1, fw, 1, left + i * tw, bottom - 1, fw * pl.scale + 1, below + 2);
      }
    } else {
      // rotate / sway about their pivot: shift the origin so the pivot stays at the anchor point
      ctx.translate((ax - px) * fw * pl.scale, (ay - py) * fh * pl.scale);
      ctx.drawImage(image, fb ? pl.frame * fw : 0, 0, fw, fh, -px * fw * pl.scale, -py * fh * pl.scale, fw * pl.scale, fh * pl.scale);
    }
    ctx.restore();
  }

  /** A soft wedge (flat alpha, no gradient) swept out and back once a period: the lighthouse's beam, drawn by code. */
  private drawBeam(ctx: CanvasRenderingContext2D, layer: SceneLayer, view: SceneView, clock: number): void {
    const b = layer.beam;
    if (!b) return;
    const ref = this.data.referenceCamera;
    const p = layer.parallax;
    const cx = view.camera.x * p + ref.x * (1 - p), cy = view.camera.y * p + ref.y * (1 - p);
    const x = view.width / 2 + (b.pivot[0] - cx) * view.camera.zoom;
    const y = view.height * 0.42 - (b.pivot[1] - cy) * view.camera.zoom;
    const angle = beamAngleDeg(b, clock) * (Math.PI / 180);
    const half = (b.spreadDeg * Math.PI) / 360;
    const len = b.length * view.camera.zoom;
    ctx.save();
    ctx.fillStyle = withAlpha(b.color, b.alpha);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.arc(x, y, len, -angle - half, -angle + half);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  /** Sprites of the layer's sheet (petals): leftward drift, a slow fall, a wobble, a spin; every number a pure function of the clock and the seed. */
  private drawParticles(ctx: CanvasRenderingContext2D, layer: SceneLayer, view: SceneView, clock: number): void {
    const d = layer.particles;
    const image = layer.image ? this.images.get(layer.image) : undefined;
    if (!d || !image || !image.complete || image.naturalWidth <= 0) return;
    for (const q of particlePlacements(layer, clock, view, this.data)) {
      ctx.save();
      ctx.globalAlpha = layer.alpha ?? 1;
      ctx.translate(q.x, q.y);
      ctx.rotate(q.rot);
      const fw = image.naturalWidth / (layer.frames ?? 1), fh = image.naturalHeight, w = fw * q.size, h = fh * q.size;
      ctx.drawImage(image, q.frame * fw, 0, fw, fh, -w / 2, -h / 2, w, h);
      ctx.restore();
    }
  }
}

export const beamAngleDeg = (b: NonNullable<SceneLayer["beam"]>, clock: number): number => b.baseDeg + b.sweepDeg * Math.sin((clock / b.period) * TAU);

/** The petals' screen placements at a clock (pure; the wall V2 reads it). */
export const particlePlacements = (layer: SceneLayer, clock: number, view: SceneView, data: SceneData = SCENE): { x: number; y: number; rot: number; frame: number; size: number }[] => {
  const d = layer.particles;
  if (!d) return [];
  const rand = rng(d.seed);
  const k = view.height / 720;
  const [aw, ah] = d.area;
  const margin = 40;
  const span = aw + margin * 2;
  const shift = -(view.camera.x - data.referenceCamera.x) * layer.parallax * view.camera.zoom / k;
  const out: { x: number; y: number; rot: number; frame: number; size: number }[] = [];
  for (let i = 0; i < d.count; i++) {
    const x0 = rand() * span, y0 = rand() * ah, speed = d.speed[0] + rand() * (d.speed[1] - d.speed[0]), fall = d.fall[0] + rand() * (d.fall[1] - d.fall[0]);
    const phase = rand() * TAU, spin = ((d.spin[0] + rand() * (d.spin[1] - d.spin[0])) * Math.PI) / 180, frame = Math.floor(rand() * (layer.frames ?? 1));
    const x = ((((x0 - speed * clock + shift + d.wobble * Math.sin(clock * 0.9 + phase)) % span) + span) % span) - margin;
    const y = (((y0 + fall * clock + 6 * Math.sin(clock * 1.3 + phase)) % ah) + ah) % ah;
    out.push({ x: (x / aw) * view.width, y: y * k, rot: phase + spin * clock, frame, size: d.size * k });
  }
  return out;
};

const withAlpha = (hex: string, alpha: number): string => {
  const n = Number.parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${alpha})`;
};
