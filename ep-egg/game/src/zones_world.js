// THE WHOLE-FRAME ZONES (10 Dec): the pieces that make each zone a world rather than a tint. Everything here is ours (code-built); the KINDS come from what the original's frames show (research/FRAME_ELEMENTS_world.json).
//   block clouds + a block airliner + saucers (sky) · a red-orange planet horizon (deep space) · a violet PLASMA WEB (The Fizz) · a GIANT RAINBOW CELL SPHERE with white radial rays (The Kaleido) · a glitch world (Dead Pixel)
// Noise: simplex (McEwan/Gustavson, MIT) and Worley cells, see glsl.js for sources.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { mulberry32, clamp, lerp, smooth } from './util.js';
import { SIMPLEX3, WORLEY3, HSV2RGB } from './glsl.js';

const FULLQUAD_VS = 'varying vec2 vU; void main(){ vU = uv; gl_Position = vec4(position.xy * 2.0, 0.9999, 1.0); }';   // PlaneGeometry(1,1): position in -0.5..0.5, so x2 covers the clip square

// ---- BLOCK CLOUDS: stacks of white cubes (columns 1-3 high) with the top face white, the sides pale blue, the underside deeper blue; unlit, vertex coloured, merged into one geometry
export function blockCloud(r, big = 1) {
  const parts = [], u = 0.9 * big, n = 6 + Math.floor(r() * 4);
  const shade = (g, k) => { const nr = g.attributes.normal, col = new Float32Array(nr.count * 3); for (let i = 0; i < nr.count; i++) { const y = nr.getY(i), top = y > 0.5, bot = y < -0.5; const c = top ? [0.8, 0.9, 1] : bot ? [0.38, 0.6, 1.0] : [0.62 - 0.1 * Math.abs(nr.getX(i)), 0.78 - 0.06 * Math.abs(nr.getX(i)), 1.0]; col.set(c.map((x) => x * k), i * 3); } g.setAttribute('color', new THREE.BufferAttribute(col, 3)); };
  for (let i = 0; i < n; i++) { const hh = 1 + Math.floor(r() * (i > 1 && i < n - 2 ? 3 : 2)), depth = 1 + Math.floor(r() * 2);
    for (let d = 0; d < depth; d++) for (let h = 0; h < hh; h++) { const g = new THREE.BoxGeometry(u, u, u); g.translate((i - n / 2) * u, h * u + u / 2, (d - depth / 2) * u); shade(g, 0.94 + r() * 0.06); parts.push(g); } }
  return mergeGeometries(parts);
}
// ---- A BLOCK AIRLINER: a long white box fuselage with a blue stripe and a row of dark windows, swept wings, a tail fin; nose to +x
export function makeAirliner() {
  const parts = []; const add = (sx, sy, sz, x, y, z, c, rot = [0, 0, 0]) => { const g = new THREE.BoxGeometry(sx, sy, sz); g.rotateX(rot[0]); g.rotateY(rot[1]); g.rotateZ(rot[2]); g.translate(x, y, z); const col = new Float32Array(g.attributes.position.count * 3), cc = new THREE.Color(c); for (let i = 0; i < col.length; i += 3) { col[i] = cc.r; col[i + 1] = cc.g; col[i + 2] = cc.b; } g.setAttribute('color', new THREE.BufferAttribute(col, 3)); parts.push(g); };
  add(7.2, 0.95, 0.95, 0, 0, 0, 0xf6f9ff); add(1.2, 0.7, 0.7, 4.1, -0.05, 0, 0xf6f9ff); add(0.5, 0.45, 0.45, 4.85, -0.1, 0, 0xd8e4ff);   // fuselage, nose steps
  add(6.4, 0.16, 0.98, -0.2, -0.12, 0, 0x2a6bff); add(0.9, 0.28, 0.5, 3.2, 0.3, 0, 0x1a2a55);                                              // the blue stripe, the cockpit glass
  for (let i = 0; i < 12; i++) add(0.28, 0.22, 1.0, -3.0 + i * 0.46, 0.18, 0, 0x1d3f7a);                                                       // windows
  add(2.6, 0.14, 3.9, 0.3, -0.15, 1.9, 0xe6efff, [0, -0.55, 0]); add(2.6, 0.14, 3.9, 0.3, -0.15, -1.9, 0xe6efff, [0, 0.55, 0]);              // swept wings
  add(1.4, 1.5, 0.12, -3.5, 0.95, 0, 0x2a6bff, [0, 0, -0.35]); add(1.4, 0.12, 1.8, -3.5, 0.35, 0, 0xe6efff);                                // the fin and the tail plane
  add(1.0, 0.45, 0.45, 0.4, -0.55, 1.2, 0x9aa8c8); add(1.0, 0.45, 0.45, 0.4, -0.55, -1.2, 0x9aa8c8);                                        // engines
  return new THREE.Mesh(mergeGeometries(parts), new THREE.MeshBasicMaterial({ vertexColors: true }));
}
// ---- A SAUCER: a flat violet disc with a rim of lights and a cyan glass dome
export function makeSaucer(col = 0xb06bff) {
  const g = new THREE.Group(); const m = (c, e) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: e, roughness: 0.4 });
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 0.22, 24), m(col, 0.5)); const under = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 1.2, 0.3, 20), m(0x5a3a9a, 0.4)); under.position.y = -0.22;
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.72, 16, 10, 0, 6.28, 0, 1.6), m(0x7affff, 0.8)); dome.position.y = 0.12;
  g.add(disc, under, dome); for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283, l = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 0.16), new THREE.MeshBasicMaterial({ color: i % 2 ? 0xffe14a : 0x6aff9a })); l.position.set(Math.cos(a) * 1.38, 0.02, Math.sin(a) * 1.38); g.add(l); }
  return g;
}
// ---- A PLANET HORIZON: a very large red-orange sphere below the frame whose top limb shows at the bottom edge (deep space); banded by simplex noise, a bright orange limb glow
export function makePlanetFloor() {
  const m = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 40), new THREE.ShaderMaterial({ fog: false, uniforms: { t: { value: 0 } },
    vertexShader: 'varying vec3 vP; varying vec3 vN; varying vec3 vV; void main(){ vP = position; vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }',
    fragmentShader: SIMPLEX3 + 'varying vec3 vP; varying vec3 vN; varying vec3 vV; uniform float t; void main(){ vec3 p = normalize(vP); float n = snoise(p * vec3(1.6, 5.0, 1.6) + 3.0) * 0.5 + snoise(p * 9.0) * 0.18; float band = smoothstep(-0.4, 0.5, n);\n' +
      '  vec3 c = mix(vec3(0.45, 0.02, 0.03), vec3(1.0, 0.42, 0.06), band); float f = 1.0 - clamp(dot(normalize(vN), normalize(vV)), 0.0, 1.0); c += vec3(1.0, 0.55, 0.15) * pow(f, 2.2) * 1.4; c *= 0.55 + 0.6 * pow(f, 0.8); gl_FragColor = vec4(c, 1.0); }' }));
  m.userData.planet = 1; return m;
}
// ---- THE PLASMA WEB (The Fizz): a full-screen shader behind everything: ridged simplex noise makes electric filaments (violet, blue, white-hot cores) on a deep violet field; it drifts and boils with the game clock
export function makePlasma() {
  const mat = new THREE.ShaderMaterial({ depthTest: true, depthWrite: false, transparent: true, fog: false, uniforms: { t: { value: 0 }, k: { value: 1 }, y: { value: 0 } }, vertexShader: FULLQUAD_VS,
    fragmentShader: SIMPLEX3 + 'varying vec2 vU; uniform float t; uniform float k; uniform float y; void main(){ vec2 q = (vU - 0.5) * vec2(2.4, 3.2); vec3 p = vec3(q, t * 0.18); p.y += y * 0.07;\n' +
      '  float a = 1.0 - abs(snoise(p * 0.9)); float b = 1.0 - abs(snoise(p * 1.9 + 7.0)); float c2 = 1.0 - abs(snoise(p * 3.7 + 13.0)); float web = pow(a, 7.0) * 0.8 + pow(b, 9.0) * 0.4 + pow(c2, 12.0) * 0.2;\n' +
      '  float glow = pow(a, 3.5) * 0.3 + pow(b, 3.5) * 0.08; vec3 base = vec3(0.04, 0.0, 0.16) * (0.8 + 0.5 * snoise(p * 0.5)); vec3 col = base + vec3(0.30, 0.0, 1.0) * (glow * 0.8 + web) + vec3(0.8, 0.45, 1.0) * pow(web, 3.0) * 0.9;\n' +
      '  col += vec3(0.0, 0.3, 0.9) * pow(b, 4.0) * 0.4; gl_FragColor = vec4(col * 0.11, k); }' });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat); m.frustumCulled = false; m.renderOrder = -900; m.userData.layer = 'plasma'; return m;
}
// ---- THE KALEIDO: a giant sphere of Worley cells, each a saturated rainbow fill with its own hue and topographic rings, thin white cell borders, a white seed in each cell, a bright rim; white radial rays behind it
const KALEIDO_FS = SIMPLEX3 + WORLEY3 + HSV2RGB + 'varying vec3 vP; varying vec3 vN; varying vec3 vV; uniform float t;\n' +
  'void main(){ vec3 p = normalize(vP); vec3 q = p * 4.4 + vec3(0.0, t * 0.25, 0.0) + 0.35 * vec3(snoise(p * 1.7 + t * 0.1), snoise(p * 1.7 + 5.0), snoise(p * 1.7 + 9.0)); vec3 w = worley(q);\n' +
  '  float swirl = snoise(p * 2.2 + vec3(w.z * 9.0, t * 0.15, 0.0)); float hue = fract(w.z + 0.22 * swirl + 0.04 * t); vec3 col = hsv2rgb(vec3(hue, 1.0, 1.0));\n' +
  '  float ring = smoothstep(0.35, 0.5, abs(sin(swirl * 13.0 + w.x * 6.0))); col *= 0.34 + 0.66 * ring;                                  // contour lines inside the cell\n' +
  '  float edge = 1.0 - smoothstep(0.02, 0.085, w.y - w.x); col *= 0.62; col = mix(col, vec3(0.9, 0.97, 1.0), edge * 0.6);                              // thin white borders\n' +
  '  col = mix(col, vec3(1.0), (1.0 - smoothstep(0.05, 0.11, w.x)) * 0.9);                                                               // the seed dot\n' +
  '  float f = gl_FrontFacing ? 1.0 - clamp(dot(normalize(vN), normalize(vV)), 0.0, 1.0) : 0.0; col += vec3(0.35, 1.0, 0.7) * pow(f, 3.5) * 0.9; col = mix(col, vec3(1.0), pow(f, 7.0) * 0.4); gl_FragColor = vec4(col, 1.0); }';
export function makeKaleido() {
  const g = new THREE.Group(); g.userData.layer = 'sphere';
  const sph = new THREE.Mesh(new THREE.SphereGeometry(1, 72, 48), new THREE.ShaderMaterial({ fog: false, uniforms: { t: { value: 0 } }, vertexShader: 'varying vec3 vP; varying vec3 vN; varying vec3 vV; void main(){ vP = position; vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }', fragmentShader: KALEIDO_FS }));
  sph.userData.layer = 'sphere'; g.add(sph);
  const rays = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: true, blending: THREE.AdditiveBlending, fog: false, uniforms: { t: { value: 0 }, asp: { value: 0.46 } }, vertexShader: FULLQUAD_VS,
    fragmentShader: 'varying vec2 vU; uniform float t; uniform float asp; void main(){ vec2 p = (vU - 0.5) * vec2(asp, 1.0) * 2.0; float r = length(p); float a = atan(p.y, p.x); float ray = pow(max(0.0, sin(a * 18.0 + t * 0.4) * 0.5 + 0.5), 7.0) * (0.5 + 0.5 * sin(a * 7.0 - t * 0.3)); float f = smoothstep(0.15, 1.2, r); gl_FragColor = vec4(vec3(0.85, 1.0, 0.95) * ray * f * 0.75, ray * f); }' }));
  rays.frustumCulled = false; rays.renderOrder = 1; rays.userData.layer = 'rays'; g.add(rays); g.userData.sph = sph; g.userData.rays = rays; return g;
}
// ---- DEAD PIXEL: a glitch world. Magenta-black checker slabs, a colour-bar slab, green equaliser bars, scattered pixel squares, on a dark green field; slabs jitter sideways in short glitches
function checkerTex() { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { g.fillStyle = (i + j) & 1 ? '#ff2fd0' : '#12020e'; g.fillRect(i * 16, j * 16, 16, 16); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.NearestFilter; return t; }
function barsTex() { const c = document.createElement('canvas'); c.width = 128; c.height = 64; const g = c.getContext('2d'); const cols = ['#e8e8e8', '#e8e83a', '#3ae8e8', '#3ae83a', '#e83ae8', '#e83a3a', '#3a3ae8']; cols.forEach((col, i) => { g.fillStyle = col; g.fillRect(i * 18, 0, 19, 44); }); g.fillStyle = '#3a3ae8'; g.fillRect(0, 44, 128, 6); const low = ['#1a1a8a', '#fafafa', '#6a1a8a', '#101010', '#202020', '#303030']; low.forEach((col, i) => { g.fillStyle = col; g.fillRect(i * 21, 50, 22, 14); }); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.NearestFilter; return t; }
export function makeDeadPixel(ZH, i, rnd) {
  const group = new THREE.Group(), items = [], y0 = i * ZH; const ct = checkerTex(), bt = barsTex();
  const lit = (map) => new THREE.MeshBasicMaterial({ map, color: 0xa8a8a8, toneMapped: false });
  const slabs = []; const slabSpec = [[-0.55, 0.62, -16, 7, 0.6, 0.55], [0.5, 0.18, -22, 10, -0.4, 0.3], [-0.2, 0.9, -34, 14, 0.3, -0.5], [0.7, 0.5, -46, 17, 0.7, 0.2], [-0.8, 0.3, -58, 19, -0.6, 0.6]];
  slabSpec.forEach(([nx, fy, z, s, rz, ry], k) => { const m = new THREE.Mesh(new THREE.BoxGeometry(s, s, s * 0.08), lit(ct)); m.rotation.set(0.5, ry, rz); m.userData.layer = 'slab' + k; group.add(m); items.push({ obj: m, z, nx, y: y0 + ZH * fy, layer: 'slab' + k }); slabs.push(m); });
  const bars = new THREE.Mesh(new THREE.BoxGeometry(6, 3.2, 0.3), lit(bt)); group.add(bars); items.push({ obj: bars, z: -14, nx: 0.55, y: y0 + ZH * 0.3, layer: 'bars' }); bars.userData.layer = 'bars';
  // equaliser: sixteen bars of growing height, greens, aqua and white
  const eq = new THREE.Group(); const eqBars = []; for (let k = 0; k < 16; k++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.46, 1, 0.46), new THREE.MeshBasicMaterial({ color: [0x3aff5a, 0x1fe0a0, 0xe8ffe8, 0x7aff3a][k % 4], toneMapped: false })); m.position.x = k * 0.5; eq.add(m); eqBars.push(m); } eq.userData.layer = 'eq'; group.add(eq); items.push({ obj: eq, z: -12, nx: -0.45, y: y0 + ZH * 0.45, layer: 'eq' });
  const eq2 = eq.clone(); eq2.traverse((o) => { if (o.isMesh) o.material = o.material.clone(); }); eq2.userData.layer = 'eq2'; group.add(eq2); items.push({ obj: eq2, z: -26, nx: 0.3, y: y0 + ZH * 0.75, layer: 'eq2' }); const eq2Bars = eq2.children;
  // pixel squares: 170 small cubes through the zone's height, in the glitch palette
  const N = 80, px = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 0.3), new THREE.MeshBasicMaterial({ toneMapped: false }), N); px.frustumCulled = false; const pc = new THREE.Color(), pal = [0xff2fd0, 0x3aff5a, 0x28e0ff, 0x3aff5a, 0xffe83a, 0x9aff1a, 0xffffff]; const pd = [];
  for (let k = 0; k < N; k++) { pd.push({ nx: rnd() * 2 - 1, y: y0 + rnd() * ZH, z: -8 - rnd() * 40, s: 0.3 + rnd() * 0.85 }); px.setColorAt(k, pc.set(pal[k % pal.length])); } px.userData.layer = 'pixels'; group.add(px); items.push({ obj: px, z: 0, nx: 0, y: 0, layer: 'pixels', fixed: true });
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), sc = new THREE.Vector3();
  let jit = 0, nextJit = 0.4;
  return { group, items, update(c) {
    nextJit -= c.dt; if (nextJit <= 0) { jit = 0.07 + c.rand() * 0.06; nextJit = 0.45 + c.rand() * 0.9; } jit -= c.dt;
    slabs.forEach((m, k) => { m.rotation.z += c.dt * (0.15 + 0.07 * k) * (k % 2 ? -1 : 1); m.rotation.x = 0.5 + 0.1 * Math.sin(c.t * 0.7 + k); if (jit > 0) m.position.x += (c.rand() - 0.5) * 2.2; });
    eqBars.forEach((m, k) => { const h = 0.6 + 6.5 * Math.abs(Math.sin(c.t * 2.6 + k * 0.55) * Math.cos(c.t * 1.3 + k * 0.9)); m.scale.y = h; m.position.y = h / 2; }); eq2Bars.forEach((m, k) => { const h = 0.5 + 5.0 * Math.abs(Math.sin(c.t * 2.1 + k * 0.7 + 1.0)); m.scale.y = h; m.position.y = h / 2; });
    bars.rotation.y = 0.35 + 0.2 * Math.sin(c.t * 0.6); bars.position.x += jit > 0 ? (c.rand() - 0.5) * 1.5 : 0;
    const hw = (z) => (12 - z) * Math.tan(22.5 * Math.PI / 180) * c.aspect;
    for (let k = 0; k < N; k++) { const d = pd[k]; p.set(d.nx * hw(d.z) * 1.05 + (jit > 0 && k % 7 === 0 ? (c.rand() - 0.5) * 1.5 : 0), d.y, d.z); const on = Math.sin(c.t * 5 + k * 3.7) > -0.5 ? 1 : 0.0001; sc.set(d.s * on, d.s * on, d.s); m4.compose(p, q, sc); px.setMatrixAt(k, m4); }
    px.instanceMatrix.needsUpdate = true; px.instanceColor.needsUpdate = true;
  } };
}
