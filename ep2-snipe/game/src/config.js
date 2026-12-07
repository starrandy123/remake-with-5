// every tuned number of round 1 lives here.
// The camera is solved from the reference frame's geometry (wall-foot lines through (600,300) and (1112,590), vanishing point (406,190)):
// 0.5 m right of the axis, yawed 17 degrees right, pitched 15.4 down. The original counts in studs, so its canyon is short and narrow
// in metres at this eye height (12 m wide, the yellow zone from 13 m): the proportions follow the frames, not the first sketch.
export const CAMERA = { x: -0.5, eye: 3.2, fovDeg: 70, pitchDeg: -15.2, yawDeg: -18.1, z: 0 };
export const CANYON = {
  halfWidth: 6,         // floor 12 m wide
  length: 170,
  mouth: 6,             // the floor starts this far in front of the camera
  tile: 0.6,
  lodDist: 45,          // floor: studded tile up to here, the flat twin past it
  zone2: 13, zone3: 36,
  wall: { cliffRight: 5.0, cliffLeft: 5.0, capLayers: 4, brick: 0.5, brickNear: 1.0, lod: 30, lean: 0.5 },   // a brick cliff with a grass cap on top (the reference's wall)
  rangeMarker: { x: -3.6, y: 1.5, z: -30, size: 2.3 },
};
export const FOG = { near: 60, far: 240 };
export const SEED = 20261205;

// tuning hook for tools/fit_world.mjs: ?cfg={"wall":{...},"camera":{...}} overrides numbers for one page load (never used by the film or the checks)
if (typeof location !== 'undefined') {
  try { const o = JSON.parse(new URLSearchParams(location.search).get('cfg') || '{}'); Object.assign(CANYON.wall, o.wall || {}); Object.assign(CAMERA, o.camera || {}); } catch (e) { /* ignore */ }
}
