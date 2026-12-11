// THE SET PIECES (10 Dec, round 4): the big things the original flies past on its way to the edge of the universe, each keyed to the COUNTER (light years / km), so they come at the counter heights theirs do, on the way up AND, in reverse, on the way down.
//   B5 a black hole with a lensed accretion ring (~10K ly) · B7 a giant plasma sphere with a burning rim (~1.4M ly; a white ring portal beside it on the way down) · B8 a field of plasma orbs (8M-29M ly)
//   B10 a magenta-black checker sphere at the entry of Dead Pixel · B4 a block sun with a block moon under a red sky (~3.4M km, the Moonside band)  (B9, the Kaleido's fly-through, is in zones.js + zones_world.js)
// Everything is ours: shaders written for this game from published techniques (sources: research/SETPIECES_SOURCES.md, game/CREDITS.md):
//   ridged simplex noise for the lightning (glsl.js: McEwan/Gustavson, MIT; the ridge 1-|n| is the standard "ridged multifractal", Musgrave 1994/2003) · fresnel rim (Schlick 1994, 1-n.v) · the accretion disc = a tilted ellipse band
//   with orbit-aligned streaks plus a lensed second image over the top and a photon ring (the construction of James/von Tunzelmann/Franklin/Thorne, "Gravitational lensing by spinning black holes in astrophysics, and in the movie Interstellar", 2015, drawn flat as screen-space art)
//   voxel spheres = instanced cubes on a sphere shell (three.js InstancedMesh).
// Each piece is a SCREEN-SPACE or camera-anchored object (the world's Y barely moves between the counter's flashes), so its place on screen is a function of the counter: sliding past as the counter climbs, back the other way as it falls.
import * as THREE from 'three';
import { clamp, lerp, smooth, mulberry32 } from './util.js';
import { SIMPLEX3 } from './glsl.js';
import { logOfAlt } from './sim.js';

const LOG_LY = Math.log10(9.4607e15);
const VS_QUAD = 'varying vec2 vU; void main(){ vU = uv; gl_Position = vec4(position.xy * 2.0, 0.9999, 1.0); }';   // a PlaneGeometry(1,1) covers the clip square
const TAN = Math.tan(45 * Math.PI / 360), CAM_Z = 12;
const halfH = (z) => (CAM_Z - z) * TAN;
// the world radius of a sphere at depth z whose disc has the radius r (in frame heights: 0.5 = the disc as tall as the frame)
const worldR = (rH, z) => { const d = CAM_Z - z, th = Math.atan(rH * 2 * TAN); return d * Math.sin(th); };
// what share of the frame a disc (centre cx, cy and radius r, in frame heights, y up) covers, sampled
export function discCover(cx, cy, r, aspect) { let n = 0, tot = 0; for (let j = 0; j < 24; j++) for (let i = 0; i < 24; i++) { const x = ((i + 0.5) / 24 - 0.5) * aspect, y = (0.5 - (j + 0.5) / 24); tot++; if ((x - cx) ** 2 + (y - cy) ** 2 <= r * r) n++; } return n / tot; }

// ---------------------------------------------------------------- B5 the black hole: a screen-space shader
const BH_FS = SIMPLEX3 + `varying vec2 vU; uniform float t; uniform float asp; uniform float k; uniform vec2 c; uniform float R;
void main(){
  vec2 p = (vU - 0.5) * vec2(asp, 1.0) - c; float r = length(p), rr = r / R;
  float core = 1.0 - smoothstep(0.985, 1.0, rr);                                              // the black disc
  vec3 col = vec3(0.0);
  // the tilted accretion disc: an ellipse band with streaks that run ALONG the orbit (noise fast across the radius, slow around it)
  float ang = -0.42; vec2 q = vec2(cos(ang) * p.x - sin(ang) * p.y, sin(ang) * p.x + cos(ang) * p.y); q.y /= 0.24;
  float dr = length(q) / R, th = atan(q.y, q.x);
  float band = smoothstep(1.12, 1.45, dr) * (1.0 - smoothstep(2.5, 4.4, dr));
  float st = snoise(vec3(cos(th) * 1.3, sin(th) * 1.3, dr * 6.5 - t * 0.5)) * 0.5 + 0.5; float st2 = snoise(vec3(cos(th) * 2.6 + 4.0, sin(th) * 2.6, dr * 15.0 - t * 0.9)) * 0.5 + 0.5;
  float streak = 0.42 + 0.58 * st * (0.55 + 0.45 * st2);
  vec3 hot = mix(vec3(1.0, 0.95, 0.7), vec3(1.0, 0.45, 0.06), smoothstep(1.15, 2.1, dr)); hot = mix(hot, vec3(0.55, 0.07, 0.03), smoothstep(2.0, 3.6, dr));
  float doppler = 0.65 + 0.55 * smoothstep(-0.9, 0.9, cos(th - 0.2));                       // the approaching side is brighter
  vec3 disc = hot * band * streak * doppler * 0.92;
  float front = step(q.y, 0.0), back = 1.0 - front;                                           // the near half passes in FRONT of the hole, the far half is hidden by it
  col += disc * (1.0 - core);
  // the lensed second image of the far side of the disc: a wide arc bent up and over the top of the hole
  float up = smoothstep(-0.35, 0.75, p.y / R);
  float lens = exp(-pow((rr - 1.38) / 0.34, 2.0)) * up * (0.5 + 0.5 * snoise(vec3(th * 2.0, rr * 9.0, t * 0.3)));
  col += mix(vec3(1.0, 0.5, 0.08), vec3(1.0, 0.9, 0.6), smoothstep(1.2, 1.0, rr)) * lens * 0.8;
  // the photon ring hugging the hole: thin, white-hot, with a wider orange halo outside it
  float ring = exp(-pow((rr - 1.035) / 0.032, 2.0)); float halo = exp(-(rr - 1.0) * 4.2) * step(1.0, rr);
  col += vec3(1.0, 0.93, 0.78) * ring * 0.86 + vec3(1.0, 0.42, 0.05) * halo * 0.4;
  col *= (1.0 - core);
  float a = clamp(core + max(col.r, max(col.g, col.b)) * 1.15, 0.0, 1.0) * k;
  gl_FragColor = vec4(col, a);
}`;
function makeBlackHole() {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: true, fog: false, uniforms: { t: { value: 0 }, asp: { value: 0.46 }, k: { value: 0 }, c: { value: new THREE.Vector2() }, R: { value: 0.3 } }, vertexShader: VS_QUAD, fragmentShader: BH_FS }));
  m.frustumCulled = false; m.renderOrder = -850; m.userData.layer = 'blackhole'; return m;
}

// ---------------------------------------------------------------- B7 the giant plasma sphere (and, on the way down, its white ring portal): a screen-space shader
const PS_FS = SIMPLEX3 + `varying vec2 vU; uniform float t; uniform float asp; uniform float k; uniform vec2 c; uniform float R; uniform float portal; uniform vec2 pc; uniform float pr;
void main(){
  vec2 p = (vU - 0.5) * vec2(asp, 1.0) - c; float r = length(p) / R; vec3 col = vec3(0.0); float a = 0.0;
  if (r < 1.0) {
    vec3 n = vec3(p / R, sqrt(max(0.0, 1.0 - r * r)));
    float cy = cos(t * 0.17), sy = sin(t * 0.17); vec3 sp = vec3(cy * n.x + sy * n.z, n.y, -sy * n.x + cy * n.z) * 2.4;               // the ball turns slowly
    float a1 = 1.0 - abs(snoise(sp + vec3(0.0, t * 0.12, 0.0))), a2 = 1.0 - abs(snoise(sp * 2.1 + 7.0 + t * 0.1)), a3 = 1.0 - abs(snoise(sp * 4.6 + 13.0 - t * 0.2)), a4 = 1.0 - abs(snoise(sp * 9.0 + 3.0));
    float web = pow(a1, 6.0) * 0.55 + pow(a2, 8.0) * 0.5 + pow(a3, 10.0) * 0.45 + pow(a4, 14.0) * 0.3;
    vec3 base = vec3(0.02, 0.01, 0.27) * (0.55 + 0.5 * snoise(sp * 0.7));
    col = base + vec3(0.2, 0.12, 1.0) * (web * 0.7 + pow(a1, 3.0) * 0.1) + vec3(0.82, 0.7, 1.0) * pow(web, 3.0) * 0.95;
    col *= 0.74;
    col *= 0.8;
    float f = 1.0 - n.z;                                                                                                                  // fresnel: 0 facing the camera, 1 at the limb
    col = mix(col, vec3(0.9, 0.38, 0.05), smoothstep(0.72, 0.98, f) * 0.9); col += vec3(1.0, 0.55, 0.1) * pow(f, 3.5) * 0.5;
    a = 1.0 - smoothstep(0.992, 1.0, r);
  }
  float g = exp(-(r - 1.0) * 5.0) * step(1.0, r); col += vec3(1.0, 0.42, 0.05) * g * 0.62; a = max(a, g * 0.7);
  // the white ring portal beside it (the way down only)
  vec2 q = (vU - 0.5) * vec2(asp, 1.0) - pc; float qr = length(q) / pr;
  float pring = exp(-pow((qr - 1.0) / 0.13, 2.0)), pglow = exp(-pow(qr, 2.0) * 0.9) * 0.35 + exp(-max(0.0, qr - 1.0) * 2.5) * step(1.0, qr) * 0.35;
  vec3 pcol = vec3(1.0) * pring * 1.4 + vec3(0.7, 0.85, 1.0) * pglow; col += pcol * portal; a = max(a, clamp(max(pcol.r, pcol.b) * portal, 0.0, 1.0));
  gl_FragColor = vec4(col, clamp(a, 0.0, 1.0) * k);
}`;
function makePlasmaSphere() {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: true, fog: false, uniforms: { t: { value: 0 }, asp: { value: 0.46 }, k: { value: 0 }, c: { value: new THREE.Vector2() }, R: { value: 0.5 }, portal: { value: 0 }, pc: { value: new THREE.Vector2() }, pr: { value: 0.08 } }, vertexShader: VS_QUAD, fragmentShader: PS_FS }));
  m.frustumCulled = false; m.renderOrder = -840; m.userData.layer = 'plasmasphere'; return m;
}

// ---------------------------------------------------------------- B8 the orb field: instanced lightning balls (a fresnel rim, a ridged-noise core), four hues
const ORB_VS = 'attribute vec3 aCol; attribute float aSeed; varying vec3 vN; varying vec3 vV; varying vec3 vO; varying vec3 vC; varying float vS; void main(){ vec4 mv = modelViewMatrix * instanceMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * mat3(instanceMatrix) * normal); vV = normalize(-mv.xyz); vO = position; vC = aCol; vS = aSeed; gl_Position = projectionMatrix * mv; }';
const ORB_FS = SIMPLEX3 + 'varying vec3 vN; varying vec3 vV; varying vec3 vO; varying vec3 vC; varying float vS; uniform float t; uniform float pastel; void main(){ float f = 1.0 - abs(dot(normalize(vN), normalize(vV)));\n' +
  '  vec3 sp = vO * 2.4 + vS * 17.0 + vec3(0.0, t * 0.5, t * 0.3); float a = 1.0 - abs(snoise(sp)), b = 1.0 - abs(snoise(sp * 2.3 + 5.0)); float web = pow(a, 22.0) * 1.0 + pow(b, 30.0) * 0.8; float webOld = pow(a, 5.0) * 0.8 + pow(b, 8.0) * 0.7;\n' +
  '  vec3 inner = vC * 0.004 + vec3(0.0, 0.0, 0.004) + vC * 1.15 * web + vec3(1.0) * pow(web, 3.0) * 0.18;   // round 5: a DARK core (deep red / navy / green) with thin bright crackling filaments (theirs: research/setpieces_ours.png row 4)\n' +
  '  vec3 innerOld = vC * 0.07 + vec3(0.02, 0.0, 0.12) + mix(vC, vec3(0.7, 0.55, 1.0), 0.5) * webOld + vec3(1.0) * pow(webOld, 3.0) * 0.3; inner = mix(inner, innerOld, pastel);   // plant pastelorbs: the old bright bubbles\n' +
  '  float rim = mix(smoothstep(0.4, 0.86, f), smoothstep(0.62, 0.92, f), pastel); vec3 col = mix(inner, vC * mix(1.9, 1.3, pastel), rim * rim * (3.0 - 2.0 * rim)); gl_FragColor = vec4(col, 1.0); }';
function makeOrbs(plant, N = 72) {
  const geo = new THREE.SphereGeometry(1, 20, 14); const aCol = new Float32Array(N * 3), aSeed = new Float32Array(N);
  const HUES = [[1.0, 0.1, 0.12], [0.28, 0.45, 1.0], [0.2, 0.95, 0.3], [1.0, 0.55, 0.06], [1.0, 0.1, 0.12], [0.28, 0.45, 1.0]];   // red, blue, green, orange; red and blue the most
  const r = mulberry32(8081), data = [];
  for (let i = 0; i < N; i++) { const h = HUES[i % HUES.length]; aCol.set(h, i * 3); aSeed[i] = r(); const z = -5 - Math.pow(r(), 1.3) * 32; const near = (-z - 5) / 32;
    data.push({ x: (r() - 0.5) * 1.1, y: (r() - 0.5) * 1.1, z, d: lerp(0.04, 0.025, near) * (0.55 + r() * 0.9) * (i % 9 === 0 ? 1.5 : 1), fh: lerp(1.9, 0.5, near) * (0.8 + r() * 0.4) }); }   // x, y: the place at the middle of the window, in frame widths and heights
  geo.setAttribute('aCol', new THREE.InstancedBufferAttribute(aCol, 3)); geo.setAttribute('aSeed', new THREE.InstancedBufferAttribute(aSeed, 1));
  const mat = new THREE.ShaderMaterial({ fog: false, transparent: true, uniforms: { t: { value: 0 }, pastel: { value: plant === 'pastelorbs' ? 1 : 0 } }, vertexShader: ORB_VS, fragmentShader: ORB_FS });
  const im = new THREE.InstancedMesh(geo, mat, N); im.frustumCulled = false; im.userData.layer = 'orbs'; im.renderOrder = -800;
  return { mesh: im, data, N };
}

// ---------------------------------------------------------------- B10 the checker sphere: a magenta-black checker on a sphere, with row glitches and a green-cyan fringe
const CHK_FS = 'varying vec3 vP; varying vec3 vN; varying vec3 vV; uniform float t; uniform float k; float h1(float x){ return fract(sin(x * 91.17) * 43758.5453); }\n' +
  'void main(){ vec3 p = normalize(vP); float lon = atan(p.z, p.x) / 6.2831853 + 0.5, lat = asin(clamp(p.y, -1.0, 1.0)) / 3.14159265 + 0.5;\n' +
  '  float row = floor(lat * 18.0); float gl = step(0.93, h1(row + floor(t * 11.0))); lon += gl * (h1(row * 3.1 + floor(t * 11.0)) - 0.5) * 0.22;\n' +
  '  float chk = mod(floor(lon * 36.0) + row, 2.0); vec3 col = mix(vec3(0.03, 0.0, 0.03), vec3(1.0, 0.16, 0.85), chk);\n' +
  '  float f = 1.0 - clamp(dot(normalize(vN), normalize(vV)), 0.0, 1.0); col += vec3(0.1, 1.0, 0.6) * pow(f, 4.0) * 0.9 * gl + vec3(0.1, 0.9, 0.7) * pow(f, 6.0) * 0.6; gl_FragColor = vec4(col, 1.0); }';
function makeCheckerSphere() {
  const m = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), new THREE.ShaderMaterial({ fog: false, uniforms: { t: { value: 0 }, k: { value: 1 } }, vertexShader: 'varying vec3 vP; varying vec3 vN; varying vec3 vV; void main(){ vP = position; vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }', fragmentShader: CHK_FS }));
  m.frustumCulled = false; m.userData.layer = 'checkersphere'; return m;
}

// ---------------------------------------------------------------- B4 the block sun and the block moon: instanced cubes on a hemisphere shell facing the camera, a red sky behind them
function voxelSphere(n, palette, seed) {   // n cubes along the radius; only the camera-facing shell (+z) is built
  const r = mulberry32(seed), cells = []; const R = n;
  for (let x = -n; x <= n; x++) for (let y = -n; y <= n; y++) for (let z = -2; z <= n; z++) { const d = Math.hypot(x, y, z); if (d <= R && d > R - 1.15) cells.push([x, y, z, d]); }
  // transparent only so that it draws AFTER the backdrop quad (the transparent pass sorts by renderOrder)
  const im = new THREE.InstancedMesh(new THREE.BoxGeometry(0.94, 0.94, 0.94), new THREE.MeshBasicMaterial({ toneMapped: false, fog: false, transparent: true }), cells.length); im.frustumCulled = false; im.renderOrder = -980;
  const m4 = new THREE.Matrix4(), col = new THREE.Color();
  // f: 0 at the bright face turned to the frame, 1 at the limb (the sun sits off the frame's left, so its visible side is its right: the limb ramp runs along x)
  cells.forEach(([x, y, z, d], i) => { m4.makeTranslation(x, y, z); im.setMatrixAt(i, m4); const nx = x / d, hsh = r(); im.setColorAt(i, palette(smooth(0.0, 1.0, nx), hsh, x / n, y / n, col)); });
  im.instanceMatrix.needsUpdate = true; im.instanceColor.needsUpdate = true; return { mesh: im, n };
}
const sunPalette = (f, h, nx, ny, col) => { const lava = Math.sin(nx * 9.0 + 2.0) * Math.cos(ny * 7.0 - 1.0) + (h - 0.5) * 0.9;
  if (lava > 0.55) return col.setRGB(1.0, 0.96, 0.62); if (lava < -0.55) return col.setRGB(0.78, 0.12, 0.02);
  return col.setRGB(1.0 - 0.15 * smooth(0.6, 1.0, f), lerp(0.88, 0.16, smooth(0.1, 0.95, f + (h - 0.5) * 0.3)), lerp(0.22, 0.02, smooth(0.05, 0.6, f))); };
const moonPalette = (f, h, nx, ny, col) => { const crater = Math.sin(nx * 11.0 + 1.0) * Math.cos(ny * 9.0) + (h - 0.5) * 0.8; const g = 0.92 - 0.22 * smooth(0.5, 1.0, f) - (crater > 0.5 ? 0.18 : 0) + (h - 0.5) * 0.08; return col.setRGB(g * 0.78, g * 0.9, g); };
const BACK_FS = 'varying vec2 vU; uniform float k; uniform vec3 c0; uniform vec3 c1; void main(){ vec3 c = mix(c0, c1, smoothstep(0.1, 0.9, vU.y)); gl_FragColor = vec4(c, k); }';
const GLOW_FS = 'varying vec2 vU; uniform float k; void main(){ vec2 d = vU - 0.5; float r = length(d) * 2.0; float g = exp(-r * r * 3.0); gl_FragColor = vec4(vec3(1.0, 0.5, 0.1) * g * 0.7, g * k * 0.7); }';
function makeSun() {
  const g = new THREE.Group(); g.userData.layer = 'sunzone';
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, fog: false, uniforms: { k: { value: 0 }, c0: { value: new THREE.Color(0.34, 0.02, 0.03) }, c1: { value: new THREE.Color(0.06, 0.0, 0.02) } }, vertexShader: VS_QUAD, fragmentShader: BACK_FS }));
  sky.frustumCulled = false; sky.renderOrder = -990; g.add(sky);
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, uniforms: { k: { value: 0 } }, vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: GLOW_FS }));
  glow.frustumCulled = false; glow.renderOrder = -60; g.add(glow);
  const sun = voxelSphere(30, sunPalette, 31), moon = voxelSphere(14, moonPalette, 32); g.add(sun.mesh, moon.mesh);
  return { group: g, sky, glow, sun, moon };
}

// ---------------------------------------------------------------- the whole set
export function makeSetpieces(plant0) {
  const NONE = plant0 === 'nosetpieces', plant = NONE ? 'noblackhole' : plant0;   // `nosetpieces` (a measuring plant, not a wall's): every piece off
  const off = (name) => NONE || plant === name;
  const group = new THREE.Group(); group.name = 'setpieces';
  const back = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, fog: false, uniforms: { k: { value: 0 }, c0: { value: new THREE.Color(0.02, 0.1, 0.33) }, c1: { value: new THREE.Color(0.02, 0.03, 0.17) } }, vertexShader: VS_QUAD, fragmentShader: BACK_FS })); back.frustumCulled = false; back.renderOrder = -990;
  const bh = makeBlackHole(), ps = makePlasmaSphere(), orbs = makeOrbs(plant), chk = makeCheckerSphere(), sun = makeSun();
  group.add(back, bh, ps, orbs.mesh, chk, sun.group);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), P = new THREE.Vector3(), S = new THREE.Vector3();
  const M = { dim: { bolts: 0, web: 0 }, blackhole: { k: 0 }, plasma: { k: 0 }, orbs: { k: 0, onScreen: 0 }, checker: { k: 0 }, sun: { k: 0 } };
  let prevAlt = 0, down = false;
  function update(c) {
    const alt = c.alt, asp = c.aspect, cy0 = c.camY - 0.4;
    if (alt > prevAlt + 1e-6) down = false; else if (alt < prevAlt - 1e-6) down = true; prevAlt = alt;
    const lm = c.ground ? 0 : logOfAlt(alt), L = lm - LOG_LY;                                    // the counter: metres (log10), light years (log10)
    // ---- B5 the black hole: ~10K ly (log 4.0); in view from 2.5K to 45K ly, sliding down as the counter climbs
    { const k = off('noblackhole') ? 0 : smooth(3.35, 3.7, L) * (1 - smooth(4.35, 4.65, L)); bh.visible = k > 0.003; M.blackhole.k = k;
      if (bh.visible) { const u = (L - 3.35) / 1.3, R = Math.min(0.37, asp * 0.42) * (0.82 + 0.3 * smooth(0, 0.6, u)); const u2 = u - 0.45;
        const U = bh.material.uniforms; U.t.value = c.t; U.asp.value = asp; U.k.value = k; U.R.value = R; U.c.value.set(asp * 0.3 + 0.0, -0.1 - u2 * 0.55); M.blackhole.R = R; } }
    // ---- B7 the plasma sphere: ~1.4M ly (log 6.15); it grows toward the camera and slips below; the way down shows the white ring portal as well
    { const k = off('noplasma') ? 0 : smooth(5.8, 5.92, L) * (1 - smooth(6.17, 6.23, L)); ps.visible = k > 0.003; M.plasma.k = k;
      if (ps.visible) { const R = (0.4 + 0.7 * smooth(5.9, 6.3, L)) * Math.min(1, asp * 1.1 + 0.28), cy = -0.05 - 0.9 * smooth(5.95, 6.3, L), cx = 0.02 * asp;
        const U = ps.material.uniforms; U.t.value = c.t; U.asp.value = asp; U.k.value = k; U.R.value = R; U.c.value.set(cx, cy);
        const pk = down ? smooth(5.9, 6.0, L) * (1 - smooth(6.25, 6.4, L)) : 0; U.portal.value = pk; U.pr.value = 0.085; U.pc.value.set(-Math.min(asp * 0.4, 0.62), -0.04 + cy * 0.15);
        M.plasma.R = R; M.plasma.cy = cy; M.plasma.cx = cx; M.plasma.portal = pk; } }
    // ---- B8 the orb field: 8M to 29M ly (log 6.9-7.46); the orbs drift down past the camera, nearer ones faster
    { const u = clamp((L - 6.85) / 0.75), k = off('noorbs') ? 0 : smooth(0, 0.12, u) * (1 - smooth(0.86, 1, u)); orbs.mesh.visible = k > 0.003; M.orbs.k = k;
      if (orbs.mesh.visible) { let on = 0; const hues = new Set();
        orbs.data.forEach((d, i) => { const hh = halfH(d.z), hw = hh * asp, sy = d.y + d.fh * (0.5 - u) * 0.9, sx = d.x * (asp > 1 ? 1 : 1.9) + Math.sin(c.t * 0.7 + i) * 0.006, rad = d.d * (0.7 + 0.3 * k), rw = rad * 2 * hh; // rw: the world radius
          P.set(sx * 2 * hw, cy0 + sy * 2 * hh, d.z); S.setScalar(rw * k + 1e-4); m4.compose(P, q, S); orbs.mesh.setMatrixAt(i, m4);
          if (k > 0.9 && Math.abs(sx) < 0.5 - rad / asp && Math.abs(sy) < 0.5 - rad) { on++; hues.add(i % 6 === 4 ? 0 : i % 6 === 5 ? 1 : i % 6); } });
        orbs.mesh.instanceMatrix.needsUpdate = true; orbs.mesh.material.uniforms.t.value = c.t; M.orbs.onScreen = on; M.orbs.hues = hues.size; } }
    // ---- B10 the checker sphere: the entry of Dead Pixel (alt 6.0); it comes toward the camera and fills the frame, then the world carries on
    { const k = off('nochecker') ? 0 : smooth(5.9, 5.97, alt) * (1 - smooth(6.15, 6.24, alt)); chk.visible = k > 0.003; M.checker.k = k;
      if (chk.visible) { const rH = 0.12 + 0.5 * smooth(5.93, 6.06, alt) + 0.9 * smooth(6.09, 6.2, alt), z = -40, sc = worldR(rH, z);
        chk.position.set(asp * 0.05 * 2 * halfH(z) * 0.3, cy0 - 0.06 * 2 * halfH(z), z); chk.scale.setScalar(sc); chk.rotation.set(0.3, c.t * 0.35, 0.2); chk.material.uniforms.t.value = c.t; M.checker.rH = rH; } }
    // ---- B4 the block sun: ~3.4M km (log m 9.5), in Moonside's band, a red sky behind it, a block moon low on the right; it rises up the frame as the counter falls
    { const u = clamp((lm - 8.7) / 1.8), k = off('nosun') || !down ? 0 : smooth(0, 0.18, u) * (1 - smooth(0.78, 1, u)); sun.group.visible = k > 0.003; M.sun.k = k;
      if (sun.group.visible) { const zs = -60, hh = halfH(zs), Rh = Math.min(0.78, asp * 1.08), limbX = -asp * 0.5 + asp * 0.4, slide = -(u - 0.45) * 0.55;
        const cxh = limbX - Rh, cyh = 0.02 + slide; const s = sun.sun.mesh; s.position.set(cxh * 2 * hh, cy0 + cyh * 2 * hh, zs); s.scale.setScalar(worldR(Rh, zs) / sun.sun.n); s.rotation.set(0, 0.25, 0);
        sun.sky.material.uniforms.k.value = k * 0.97; sun.glow.material.uniforms.k.value = k; sun.glow.position.set(cxh * 2 * hh, cy0 + cyh * 2 * hh, zs - 3); sun.glow.scale.setScalar(worldR(Rh, zs) * 3.2);
        const zm = -40, hm = halfH(zm), Rm = Math.min(0.27, asp * 0.5); const mo = sun.moon.mesh; mo.position.set((asp * 0.22) * 2 * hm, cy0 + (-0.27 + slide * 0.7) * 2 * hm, zm); mo.scale.setScalar(worldR(Rm, zm) / sun.moon.n); mo.rotation.set(0.3, -0.5, 0);
        M.sun.Rh = Rh; M.sun.cx = cxh; M.sun.cy = cyh; } }
    // the set pieces own the picture while they are on: the fizz's bubbles and bolts go (a black hole's core is black), its web dims
    back.material.uniforms.k.value = Math.max(M.orbs.k * (plant === 'pastelorbs' ? 0.92 : 1.0), M.plasma.k * 0.8);
    { const og = plant === 'pastelorbs' ? 0 : M.orbs.k / Math.max(1e-3, M.orbs.k + M.plasma.k); back.material.uniforms.c0.value.setRGB(lerp(0.02, 0.0, og), lerp(0.1, 0.008, og), lerp(0.33, 0.02, og)); back.material.uniforms.c1.value.setRGB(0.02 * (1 - og), lerp(0.03, 0.003, og), lerp(0.17, 0.009, og)); } back.visible = back.material.uniforms.k.value > 0.003;   // the orb field's space is a dark teal-navy (theirs), the plasma sphere keeps the blue
    c.spDim = Math.max(M.blackhole.k, M.plasma.k); c.spSoft = Math.max(c.spDim, M.orbs.k * (plant === 'pastelorbs' ? 0.85 : 1.0)); M.dim.bolts = c.spDim;
    group.visible = !c.ground;
  }
  return { group, update, metrics: () => JSON.parse(JSON.stringify(M)) };
}
