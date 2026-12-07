import { cameraViewScale } from "./cameraScale";
import { FEEL } from "./feel";

/**
 * Knockoff Isle's camera (round 2, DESIGN section 2 "the first five seconds"): it frames the UNION of both fighters AND the main platform,
 * with margins, eased, so frame 0 shows the whole island. At a typical 1v1 spread a fighter is about 0.10 of the screen's height.
 * Pure functions: the renderer and wall CAM run the same two (target, step); render.ts clamps the result inside the blast-zone camera bounds.
 */
export interface FramedFighter {
  position: { x: number; y: number };
  size: { width: number; height: number };
  respawnFrames: number;
}
export interface FramedPlatform { left: number; right: number; top: number; bottom: number }
/** vx / vy / vz: the damped follower's velocities (round 6); a plain target carries none. */
export interface Cam { x: number; y: number; zoom: number; vx?: number; vy?: number; vz?: number }

export const KO_CAMERA = {
  /** World units of air around the union box (the platform's ends, the fighters' heads and feet). */
  marginX: 40,
  marginTop: 60,
  marginBottom: 30,
  /** The rim of the island (its top surface and this many units below it) is what must stay in frame when fighters are high. */
  rimH: 88,
  /** Below this zoom (x view scale) the island's underside stops being framed. 0.78 = a fighter 0.095 of the screen. */
  readableZoom: 0.78,
  /** Zoom limits at the 720 px reference height (x cameraViewScale). 0.74 = a fighter 0.0905 of the screen (a flung fighter may leave the frame: the off-screen indicator takes over); 0.98 = 0.12. */
  minZoom: 0.74,
  maxZoom: 0.98,
  /** Share of the screen width and of the safe band (0.05..0.95 of the height) the union box may fill. */
  fitWidth: 1.0,
  /** Round 5, upright: air at the platform's ends, and the share of the width the platform fills at rest. */
  portraitMarginX: 10,
  /** Round 5 (upright): the camera frames the fighters with this many H of air each side and zooms in to a fighter this many CSS px tall. */
  portraitMarginH: 2,
  portraitFighterPx: 48,
  safeTop: 0.05,
  safeBottom: 0.95,
  /** Where camera.y sits on the screen (render.ts CAMERA_SCREEN_ANCHOR_RATIO). */
  anchor: 0.42,
  followRate: 8,
  /** Round 6: the follow is a CRITICALLY DAMPED spring (Game Programming Gems 4 ch. 1.10, the SmoothDamp form): smooth time in seconds, no overshoot, velocity kept between frames. */
  followSmoothTime: 0.2,
  zoomOutSmoothTime: 0.14,
  zoomInSmoothTime: 0.32,
  /** Zooming OUT is quick (a fighter is flung: keep both in frame), zooming back IN is slow (no pumping). */
  zoomOutRate: 10,
  zoomInRate: 4,
  maxSpeed: 900,
  maxZoomOutSpeed: 1.2,
  maxZoomInSpeed: 0.7,
} as const;

/** The view scale of an upright view: the zoom at which the platform plus its small margins spans the width, taken as maxZoom. */
export const portraitViewScale = (platform: FramedPlatform, viewportWidth: number): number =>
  viewportWidth / Math.max(1, platform.right - platform.left + 2 * KO_CAMERA.portraitMarginX) / KO_CAMERA.maxZoom;

/** Upright only: the camera that frames the living fighters (2 H margin), fighter ~48 px tall, never zoomed out past the platform-wide zoom. */
const portraitTarget = (alive: readonly FramedFighter[], platform: FramedPlatform, vw: number, vh: number): Cam => {
  const K = KO_CAMERA; const H = FEEL.H;
  const minZoom = portraitViewScale(platform, vw) * K.maxZoom, maxZoom = K.portraitFighterPx / H;
  const pts = alive.length ? alive : [{ position: { x: (platform.left + platform.right) / 2, y: platform.top + H / 2 }, size: { width: 60, height: H }, respawnFrames: 0 }];
  let left = Infinity, right = -Infinity, top = -Infinity, low = Infinity;
  for (const f of pts) {
    left = Math.min(left, f.position.x - f.size.width * 0.6); right = Math.max(right, f.position.x + f.size.width * 0.6);
    top = Math.max(top, f.position.y + f.size.height * 0.67); low = Math.min(low, f.position.y - f.size.height * 0.5);
  }
  left -= K.portraitMarginH * H; right += K.portraitMarginH * H; top += K.marginTop;
  low = Math.min(low, platform.top - K.rimH) - K.marginBottom * 2; // the island's rim stays under the feet
  const fit = Math.min(vw / Math.max(1, right - left), vh * (K.safeBottom - K.safeTop) / Math.max(1, top - low));
  const zoom = Math.min(maxZoom, Math.max(minZoom, fit));
  const bandMiddle = (K.safeTop + K.safeBottom) / 2;
  return { x: (left + right) / 2, y: (top + low) / 2 + (bandMiddle - K.anchor) * vh / zoom, zoom };
};

export const knockoffCameraTarget = (
  fighters: readonly FramedFighter[],
  platform: FramedPlatform,
  viewportWidth: number,
  viewportHeight: number,
): Cam => {
  const K = KO_CAMERA;
  const alive = fighters.filter((f) => f.respawnFrames <= 0);
  let left = platform.left;
  let right = platform.right;
  let top = platform.top + FEEL.H * 0.5;
  let bottom = platform.bottom;
  for (const f of alive) {
    left = Math.min(left, f.position.x - f.size.width * 0.6);
    right = Math.max(right, f.position.x + f.size.width * 0.6);
    top = Math.max(top, f.position.y + f.size.height * 0.67);
    bottom = Math.min(bottom, f.position.y - f.size.height * 0.5);
  }
  // round 5 (upright, a phone): a fighting-game camera. It frames BOTH living fighters with about 2 H of air each side and zooms in until a fighter is about 48 CSS px tall,
  // zooming out only as far as the fighters' spread needs (never below the old platform-wide zoom); the platform may run off the sides. Landscape is untouched.
  const portrait = viewportWidth < viewportHeight;
  if (portrait) return portraitTarget(alive, platform, viewportWidth, viewportHeight);
  const marginX = K.marginX;
  left -= marginX; right += marginX; top += K.marginTop; bottom -= K.marginBottom;
  const viewScale = cameraViewScale(viewportWidth, viewportHeight);
  const fitFor = (lowest: number): number => Math.min(
    viewportWidth * K.fitWidth / Math.max(1, right - left),
    viewportHeight * (K.safeBottom - K.safeTop) / Math.max(1, top - lowest),
  );
  // The island's whole body (its underside) is framed while that keeps the fighters at a readable size; when fighters are
  // high above it, only its rim (the top surface and RIM_H below it) must stay in, so the fighters do not shrink.
  const fighterBottom = Math.min(bottom, ...alive.map((f) => f.position.y - f.size.height * 0.5 - K.marginBottom));
  const rimBottom = Math.min(fighterBottom, platform.top - K.rimH - K.marginBottom);
  const fullFit = fitFor(bottom);
  const useRim = fullFit < K.readableZoom * viewScale;
  const lowest = useRim ? rimBottom : bottom;
  const fit = Math.max(fullFit, useRim ? fitFor(rimBottom) : fullFit);
  const zoom = Math.min(K.maxZoom * viewScale, Math.max(K.minZoom * viewScale, fit));
  // put the box's middle at the middle of the safe band
  const bandMiddle = (K.safeTop + K.safeBottom) / 2;
  return {
    x: (left + right) / 2,
    y: (top + lowest) / 2 + (bandMiddle - K.anchor) * viewportHeight / zoom,
    zoom,
  };
};

/** One critically damped step (Game Programming Gems 4, 1.10): returns the new value and velocity; `maxSpeed` caps the approach, never the exit. */
export const smoothDamp = (current: number, target: number, velocity: number, smoothTime: number, dt: number, maxSpeed: number): { value: number; velocity: number } => {
  if (dt <= 0) return { value: current, velocity };
  const omega = 2 / Math.max(0.0001, smoothTime);
  const x = omega * dt;
  const decay = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x);
  const maxChange = maxSpeed * smoothTime;
  const change = Math.max(-maxChange, Math.min(maxChange, current - target));
  const goal = current - change;
  const temp = (velocity + omega * change) * dt;
  let v = (velocity - omega * temp) * decay;
  let out = goal + (change + temp) * decay;
  if (target - current > 0 === out > target) { out = target; v = 0; }
  return { value: out, velocity: v };
};

export const stepKnockoffCamera = (camera: Cam, target: Cam, dt: number, viewportWidth: number, viewportHeight: number): Cam => {
  const K = KO_CAMERA;
  const viewScale = viewportWidth < viewportHeight ? Math.max(cameraViewScale(viewportWidth, viewportHeight), target.zoom / K.maxZoom) : cameraViewScale(viewportWidth, viewportHeight);
  const x = smoothDamp(camera.x, target.x, camera.vx ?? 0, K.followSmoothTime, dt, K.maxSpeed);
  const y = smoothDamp(camera.y, target.y, camera.vy ?? 0, K.followSmoothTime, dt, K.maxSpeed);
  const out = target.zoom < camera.zoom;
  const z = smoothDamp(camera.zoom, target.zoom, camera.vz ?? 0, out ? K.zoomOutSmoothTime : K.zoomInSmoothTime, dt, (out ? K.maxZoomOutSpeed : K.maxZoomInSpeed) * viewScale);
  return { x: x.value, y: y.value, zoom: z.value, vx: x.velocity, vy: y.velocity, vz: z.velocity };
};

/** The main platform of a stage snapshot as a frame (its top surface and its underside). */
export const mainPlatformFrame = (
  platforms: readonly { id: string; position: { x: number; y: number }; width: number; height: number }[] | undefined,
): FramedPlatform => {
  const main = platforms?.find(({ id }) => id === "main") ?? platforms?.[0];
  if (!main) return { left: -300, right: 300, top: 0, bottom: -100 };
  return {
    left: main.position.x - main.width / 2,
    right: main.position.x + main.width / 2,
    top: main.position.y + main.height / 2,
    bottom: main.position.y - main.height / 2,
  };
};
