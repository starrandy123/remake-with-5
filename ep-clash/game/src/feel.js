// EVERY feel number of the raid in ONE file (the lead retunes here). Frame counts are at 30 fps (the reference read's clock).
// Beats from research/REFERENCE_READ.md (V1, 30 fps); where DESIGN differs, the read wins (lead's note, 7 Dec).
export const FPS = 30;
export const fr = (n) => n / FPS;

export const FEEL = {
  camera: {
    fov: 19,                 // narrow, near-orthographic (original's diamond is 1.68:1 and reads orthographic)
    yaw: 45,                 // fixed
    pitch: 36,               // degrees above the horizon (read: 30-37)
    fitMargin: 0.95,         // the whole village inside this fraction of the frame at the opening
    zoomClose: 0.40,         // closest zoom as a fraction of the fitted distance
    panEase: 0.18,
    // the village's bounding box on the ground that the opening frame must hold (tiles) and the height to include
    fitBox: { x0: 5, x1: 34, z0: 6, z1: 35.5, h: 7.5 },
    panBox: { x0: 3, x1: 37, z0: 3, z1: 37 },
  },
  light: { sun: 0xFFD9A8, sunI: 2.6, hemiSky: 0xB4DCD8, hemiGround: 0xA08764, hemiI: 1.9, exposure: 1.15, sunElev: 28, sunAzi: 22.5 },
  landing: {
    ringFrames: 2, ringSize: 1.5,          // pale ground ring at the tap
    puffFrames: 11, puffSize: 2.0,         // grey-white puff about 2 tiles wide
    emergeFrames: 13,                      // raiders step out of the puff 12-14 frames after the tap (render-side delay, sim unchanged)
    popSeconds: 0.25, squash: 0.30,
  },
  shot: {
    turnRate: 6,                          // rad/s turret turn
    recoilSeconds: 0.08, recoilDist: 0.16,
    glowFrames: 3, glowSize: 2.4,          // yellow-white ground glow about 2 tiles
    muzzleFrames: 3, muzzleStar: 2.2,     // white muzzle puff / star
    smokeFrames: 14, smokeMin: 14,         // grey smoke lingers at least 14 frames
    lobberArmUp: 1.9, lobberSwing: 0.22, lobberReturn: 1.4,
  },
  hitTroop: { flashFrames: 2, sparks: 5 },
  hitBuilding: { flashFrames: 2, flashPeak: 0.36, shake: 0.04, shakeSeconds: 0.15, splinters: [3, 5] },
  damage: { smokeBelow: 0.5, fireBelow: 0.25 },
  keg: { flashFrames: 3, smokeStart: 3, smokeSeconds: 1.1, splinterStart: 5, splinterSeconds: 1.5, throwTiles: 2.0, ring: 0.45, stakes: 8, shake: 0.12 },
  crumble: {
    flashFrames: 2,
    debrisSeconds: 0.8,                    // the building's own parts burst out, tumble and sink
    burstUp: [3.0, 5.0], burstOut: [2.0, 4.0], gravity: 12,
    dustSize: 1.0, dustFrames: 9,          // about 1x the footprint
    lingerSmoke: 3.0,
    hearthShake: { amp: 0.28, seconds: 0.5 },
    rubbleSameFrame: true,                 // read: the original swaps to rubble in ONE frame
  },
  pct: { jumpOnEvent: true },              // the % jumps on the building_down frame
  star: { delayFrames: 1, growFrames: 8, overshoot: 1.25, glintSeconds: 0.5 },
  results: { delaySeconds: 1.6 },
  troops: { scale: 1.55, stride: 0.9, deadTumble: 0.3, deadSink: 0.35, blobAlpha: 0.38 },
  refusal: { seconds: 1.5, ripple: 0.7 },
  ui: { hintSeconds: 6 },
  perf: { maxPixelRatio: 2, shadowDesktop: 2048, shadowTouch: 1024 },
};
