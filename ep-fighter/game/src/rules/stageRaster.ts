// A small software compositor for the wall CONTRAST: it paints the BACK layers of the v2 stage (the same placeLayer the renderer uses) into a pixel buffer for a
// rectangle of the screen, so the background around a fighter can be measured without a browser. Nearest sampling, straight-alpha source-over.
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { SCENE, beamAngleDeg, placeLayer, type SceneLayer, type SceneView } from "../game/stageScene";
import { webpSize } from "./webp";

const TAU = Math.PI * 2;
export interface Img { w: number; h: number; px: Uint8Array }
const cache = new Map<string, Img>();
export const decode = (file: string): Img => {
  const hit = cache.get(file); if (hit) return hit;
  const { w, h } = webpSize(file);
  const buf = execFileSync("ffmpeg", ["-v", "error", "-i", file, "-f", "rawvideo", "-pix_fmt", "rgba", "-"], { maxBuffer: 1 << 28 });
  const img = { w, h, px: new Uint8Array(buf.buffer, buf.byteOffset, buf.length) };
  cache.set(file, img); return img;
};

export interface Region { x0: number; y0: number; w: number; h: number; px: Float32Array } // RGB 0..1, opaque
export const newRegion = (x0: number, y0: number, w: number, h: number): Region => ({ x0, y0, w, h, px: new Float32Array(w * h * 3) });
const over = (r: Region, X: number, Y: number, sr: number, sg: number, sb: number, a: number): void => {
  const i = ((Y - r.y0) * r.w + (X - r.x0)) * 3;
  r.px[i] = sr * a + r.px[i]! * (1 - a); r.px[i + 1] = sg * a + r.px[i + 1]! * (1 - a); r.px[i + 2] = sb * a + r.px[i + 2]! * (1 - a);
};
const sample = (img: Img, u: number, v: number): [number, number, number, number] | null => {
  const x = Math.floor(u), y = Math.floor(v);
  if (x < 0 || y < 0 || x >= img.w || y >= img.h) return null;
  const i = (y * img.w + x) * 4;
  return [img.px[i]! / 255, img.px[i + 1]! / 255, img.px[i + 2]! / 255, img.px[i + 3]! / 255];
};
const hex = (h: string): [number, number, number] => { const n = Number.parseInt(h.slice(1), 16); return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; };

/** Paints every BACK layer of the scene at (clock, view) into `region`. `dir` is the folder the layer images are resolved against (public/assets/knockoff). */
export const paintBackground = (region: Region, view: SceneView, clock: number, dir: string): void => {
  for (const layer of SCENE.layers) {
    if ((layer.depth ?? "back") !== "back") continue;
    if ((layer.kind ?? "image") === "beam") { beam(region, layer, view, clock); continue; }
    if (!layer.image) continue;
    image(region, layer, view, clock, decode(join(dir, layer.image)));
  }
};

const beam = (r: Region, layer: SceneLayer, view: SceneView, clock: number): void => {
  const b = layer.beam!; const ref = SCENE.referenceCamera, p = layer.parallax;
  const cx = view.camera.x * p + ref.x * (1 - p), cy = view.camera.y * p + ref.y * (1 - p);
  const ox = view.width / 2 + (b.pivot[0] - cx) * view.camera.zoom, oy = view.height * 0.42 - (b.pivot[1] - cy) * view.camera.zoom;
  const ang = (beamAngleDeg(b, clock) * Math.PI) / 180, half = (b.spreadDeg * Math.PI) / 360, len = b.length * view.camera.zoom, [cr, cg, cb] = hex(b.color);
  for (let Y = r.y0; Y < r.y0 + r.h; Y += 1) for (let X = r.x0; X < r.x0 + r.w; X += 1) {
    const dx = X - ox, dy = oy - Y, d = Math.hypot(dx, dy); if (d > len) continue;
    let da = Math.atan2(dy, dx) - ang; while (da > Math.PI) da -= TAU; while (da < -Math.PI) da += TAU;
    if (Math.abs(da) <= half) over(r, X, Y, cr, cg, cb, b.alpha);
  }
};

const image = (r: Region, layer: SceneLayer, view: SceneView, clock: number, img: Img): void => {
  const fb = layer.flipbook;
  const fw = fb ? img.w / fb.frames : img.w, fh = img.h;
  for (let Y = r.y0; Y < r.y0 + r.h; Y += 1) for (let X = r.x0; X < r.x0 + r.w; X += 1) {
    let s: [number, number, number, number] | null = null; let alpha = layer.alpha ?? 1;
    if (layer.screen) {
      const k = Math.max(view.width / 1280, view.height / 720);
      if (layer.screenAt) {
        const pl = SCENE.layers.find((l) => l.id === layer.id)!; const rot = (pl.anim?.find((a) => a.type === "rotate") as { revPerSec: number } | undefined)?.revPerSec ?? 0;
        const ox = (view.width - 1280 * k) / 2 + layer.screenAt[0] * k, oy = (view.height - 720 * k) / 2 + layer.screenAt[1] * k, sc = (layer.unitsPerPx ?? 1) * k, [ax, ay] = layer.anchor ?? [0.5, 0.5];
        const vx = X - ox, vy = Y - oy, c = Math.cos(-rot * clock * TAU), sn = Math.sin(-rot * clock * TAU);
        s = sample(img, ((vx * c - vy * sn) / sc) + ax * img.w, ((vx * sn + vy * c) / sc) + ay * img.h);
      } else {
        const cover = Math.max(view.width / img.w, view.height / img.h);
        s = sample(img, (X - (view.width - img.w * cover) / 2) / cover, (Y - (view.height - img.h * cover) / 2) / cover);
      }
    } else {
      const pl = placeLayer(layer, clock, view);
      alpha *= pl.alpha; const sc = pl.scale; const [ax, ay] = layer.anchor ?? [0.5, 0.5];
      const pv = (layer.anim?.find((a) => a.type === "rotate" || a.type === "sway") as { pivot?: [number, number] } | undefined)?.pivot ?? [ax, ay];
      const vx = X - pl.x, vy = Y - pl.y, c = Math.cos(pl.rotation), sn = Math.sin(pl.rotation);
      let lx = vx * c - vy * sn; const ly = vx * sn + vy * c;
      if (layer.flipX) lx = -lx;
      if (layer.tileX) {
        const tw = layer.tileX * sc, left = -ax * fw * sc - ((pl.scroll * sc) % tw);
        const ux = (((lx - left) % tw) + tw) % tw / sc; let vv = (ly + ay * fh * sc) / sc;
        if (layer.extendDown && vv >= fh) vv = fh - 1;
        s = sample(img, ux + (fb ? pl.frame * fw : 0), vv);
      } else {
        const u = (lx - (ax - pv[0]) * fw * sc + pv[0] * fw * sc) / sc, v = (ly - (ay - pv[1]) * fh * sc + pv[1] * fh * sc) / sc;
        if (u < 0 || v < 0 || u >= fw || v >= fh) continue;
        s = sample(img, u + (fb ? pl.frame * fw : 0), v);
      }
    }
    if (s && s[3] > 0) over(r, X, Y, s[0], s[1], s[2], s[3] * alpha);
  }
};
