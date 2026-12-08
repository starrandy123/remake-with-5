// The ground and the water, as CODE (no downloaded assets). A signed distance to the water (sea + tidal pools under the stilt
// buildings) drives the height, the sand colour and the water shader. Visual only: the sim's grid is untouched.
import * as THREE from 'three';

const RES = 4, X0 = -12, SPAN = 64, NC = SPAN * RES;           // fine grid: 4 cells per tile over -12..52
const rng = (s) => () => { s |= 0; s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const POOL_MODELS = new Set(['hearth', 'cottage', 'stilt_cottage', 'net_loft', 'boat_shed', 'cistern', 'bolt_post', 'smokehouse']);

function hash2(ix, iz) { let h = Math.imul(ix, 374761393) + Math.imul(iz, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
export function vnoise(x, z) { const ix = Math.floor(x), iz = Math.floor(z), fx = x - ix, fz = z - iz; const u = fx * fx * (3 - 2 * fx), v = fz * fz * (3 - 2 * fz);
  return (hash2(ix, iz) * (1 - u) + hash2(ix + 1, iz) * u) * (1 - v) + (hash2(ix, iz + 1) * (1 - u) + hash2(ix + 1, iz + 1) * u) * v; }

function blur(a, w, r) {              // separable box blur
  const t = new Float32Array(a.length), o = new Float32Array(a.length);
  for (let z = 0; z < w; z++) for (let x = 0; x < w; x++) { let s = 0, c = 0; for (let k = -r; k <= r; k++) { const xx = x + k; if (xx >= 0 && xx < w) { s += a[z * w + xx]; c++; } } t[z * w + x] = s / c; }
  for (let z = 0; z < w; z++) for (let x = 0; x < w; x++) { let s = 0, c = 0; for (let k = -r; k <= r; k++) { const zz = z + k; if (zz >= 0 && zz < w) { s += t[zz * w + x]; c++; } } o[z * w + x] = s / c; }
  return o;
}
// exact-ish euclidean distance by two chamfer passes (3-4 weights), in cells
function chamfer(mask, w) {          // distance (cells) from every cell to the nearest mask==1 cell
  const INF = 1e9, d = new Float32Array(mask.length);
  for (let i = 0; i < d.length; i++) d[i] = mask[i] ? 0 : INF;
  const a = 1, b = 1.4142;
  for (let z = 0; z < w; z++) for (let x = 0; x < w; x++) { const i = z * w + x; let v = d[i];
    if (x > 0) v = Math.min(v, d[i - 1] + a); if (z > 0) v = Math.min(v, d[i - w] + a); if (x > 0 && z > 0) v = Math.min(v, d[i - w - 1] + b); if (x < w - 1 && z > 0) v = Math.min(v, d[i - w + 1] + b); d[i] = v; }
  for (let z = w - 1; z >= 0; z--) for (let x = w - 1; x >= 0; x--) { const i = z * w + x; let v = d[i];
    if (x < w - 1) v = Math.min(v, d[i + 1] + a); if (z < w - 1) v = Math.min(v, d[i + w] + a); if (x < w - 1 && z < w - 1) v = Math.min(v, d[i + w + 1] + b); if (x > 0 && z < w - 1) v = Math.min(v, d[i + w - 1] + b); d[i] = v; }
  return d;
}

export function buildTerrain(base) {
  const N = base.size, T = base.terrain;
  const tileAt = (tx, tz) => (tx < 0 || tz < 0 || tx >= N || tz >= N) ? '~' : T[tz][tx];
  const water = new Uint8Array(NC * NC), mud = new Float32Array(NC * NC);
  const pools = [];
  for (const b of base.buildings) if (POOL_MODELS.has(b.model)) pools.push({ x0: b.x, z0: b.z, x1: b.x + b.w, z1: b.z + b.h, r: b.model === 'hearth' ? 0.9 : 0.62 });
  for (const p of [[22.6, 14.7, 0.7], [13.4, 20.3, 0.6], [26.4, 21.0, 0.55], [20.5, 26.2, 0.7], [9.6, 21.8, 0.5], [27.3, 16.2, 0.45]]) pools.push({ x0: p[0], z0: p[1], x1: p[0], z1: p[1], r: p[2] });
  const rr = rng(7);
  for (let j = 0; j < NC; j++) for (let i = 0; i < NC; i++) {
    const x = X0 + (i + 0.5) / RES, z = X0 + (j + 0.5) / RES, tx = Math.floor(x), tz = Math.floor(z), c = tileAt(tx, tz);
    let wv = c === '~' ? 1 : 0;
    if (!wv) for (const p of pools) { const dx = Math.max(p.x0 - x, 0, x - p.x1), dz = Math.max(p.z0 - z, 0, z - p.z1); if (Math.hypot(dx, dz) < p.r) { wv = 1; break; } }
    water[j * NC + i] = wv; mud[j * NC + i] = c === ',' ? 1 : 0;
  }
  const land = water.map((v) => (v ? 0 : 1));
  const dW = chamfer(water, NC), dL = chamfer(land, NC);               // cells to water (for land cells), cells to land (for water cells)
  let sd = new Float32Array(NC * NC);
  for (let i = 0; i < sd.length; i++) sd[i] = water[i] ? -(dL[i] / RES) : (dW[i] / RES);
  sd = blur(blur(sd, NC, 3), NC, 3);
  const mudS = blur(blur(mud, NC, 5), NC, 4);
  const at = (arr, x, z) => { const fx = (x - X0) * RES - 0.5, fz = (z - X0) * RES - 0.5; const i = Math.max(0, Math.min(NC - 2, Math.floor(fx))), j = Math.max(0, Math.min(NC - 2, Math.floor(fz))); const u = Math.min(1, Math.max(0, fx - i)), v = Math.min(1, Math.max(0, fz - j));
    return (arr[j * NC + i] * (1 - u) + arr[j * NC + i + 1] * u) * (1 - v) + (arr[(j + 1) * NC + i] * (1 - u) + arr[(j + 1) * NC + i + 1] * u) * v; };
  const WL = 0.04;
  const heightOf = (x, z) => { const s = at(sd, x, z), m = at(mudS, x, z);
    if (s <= 0) return WL + Math.max(-1.1, s * 0.17);
    return WL + 0.05 * smooth(0, 0.8, s) + 0.11 * m * smooth(0.2, 1.4, s) + (vnoise(x * 1.7, z * 1.7) - 0.5) * 0.03 * smooth(0.3, 1.0, s); };
  return { sd, mudS, at: (a, x, z) => at(a, x, z), sdAt: (x, z) => at(sd, x, z), mudAt: (x, z) => at(mudS, x, z), groundH: heightOf, WL, pools, X0, SPAN, NC, RES };
}

const SAND_WET = new THREE.Color(0xB9A27A), SAND_DRY = new THREE.Color(0xD2BE94), MUD = new THREE.Color(0x7C6448), TAR = new THREE.Color(0x3A2A21);
export function groundColour(T, x, z, out) {
  const s = T.sdAt(x, z), m = T.mudAt(x, z);
  const n1 = vnoise(x * 0.9, z * 0.9), n2 = vnoise(x * 4.1 + 9, z * 4.1 - 3), rip = 0.5 + 0.5 * Math.sin((x * 0.8 + z * 1.1) * 3.1 + n1 * 5.0);
  out.copy(SAND_DRY).lerp(SAND_WET, 0.35 + 0.35 * n1);
  out.multiplyScalar(0.96 + 0.07 * n2 + 0.025 * rip);
  out.lerp(MUD, m * smooth(0.1, 1.2, s) * (0.85 + 0.15 * n2));
  if (m > 0.3) out.multiplyScalar(0.92 + 0.14 * vnoise(x * 2.6, z * 2.6) - 0.03);
  const wet = 1 - smooth(0.0, 2.1, s);                             // the wet band along the tide line
  out.multiplyScalar(1 - 0.30 * wet);
  if (s < 0) { out.lerp(new THREE.Color(0x9A8963), 0.4); out.multiplyScalar(0.85); }   // sand seen under the water
  return out;
}

export function groundGeometry(T) {
  const x0 = -10, x1 = 50, cs = 0.4, n = Math.round((x1 - x0) / cs) + 1;
  const pos = new Float32Array(n * n * 3), col = new Float32Array(n * n * 3), idx = [];
  const c = new THREE.Color();
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = x0 + i * cs, z = x0 + j * cs, k = j * n + i;
    pos[k * 3] = x; pos[k * 3 + 1] = T.groundH(x, z); pos[k * 3 + 2] = z; groundColour(T, x, z, c); col[k * 3] = c.r; col[k * 3 + 1] = c.g; col[k * 3 + 2] = c.b; }
  for (let j = 0; j < n - 1; j++) for (let i = 0; i < n - 1; i++) { const a = j * n + i; idx.push(a, a + n, a + 1, a + 1, a + n, a + n + 1); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}

export function distanceTexture(T) {
  const D = 256, data = new Uint8Array(D * D);       // covers -12..52, 4 px a tile; value = (sd + 8) / 16
  for (let j = 0; j < D; j++) for (let i = 0; i < D; i++) { const x = X0 + (i + 0.5) / 4, z = X0 + (j + 0.5) / 4; data[j * D + i] = Math.round(Math.min(1, Math.max(0, (T.sdAt(x, z) + 8) / 16)) * 255); }
  const t = new THREE.DataTexture(data, D, D, THREE.RedFormat, THREE.UnsignedByteType);
  t.minFilter = t.magFilter = THREE.LinearFilter; t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.needsUpdate = true; return t;
}

const WATER_VS = `varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
const WATER_FS = `
uniform sampler2D uDist; uniform float uTime; uniform vec3 uSun; uniform vec3 uDeep; uniform vec3 uShallow; uniform vec3 uFoam; uniform vec3 uSky; uniform vec4 uRings[16]; uniform int uRingN; uniform float uReveal;
varying vec3 vW;
float h21(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
float vn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x), mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x), f.y); }
float hgt(vec2 p, float t){ return 0.5*sin(p.x*1.1+t*1.0+2.*vn(p*0.45)) + 0.35*sin(p.y*1.6-t*1.3+p.x*0.4) + 0.5*vn(p*2.3+vec2(t*0.6,-t*0.4)); }
void main(){
  vec2 p = vW.xz; float t = uTime;
  float sd = texture2D(uDist, (p - vec2(-12.0)) / 64.0).r * 16.0 - 8.0;
  float depth = max(0.0, -sd);
  vec3 col = mix(uShallow, uDeep, smoothstep(0.05, 5.5, depth));
  float alpha = mix(0.52, 0.97, smoothstep(0.0, 3.0, depth));
  float e = 0.12; float h0 = hgt(p,t);
  vec3 n = normalize(vec3(-(hgt(p+vec2(e,0.),t)-h0)/e*0.16, 1.0, -(hgt(p+vec2(0.,e),t)-h0)/e*0.16));
  vec3 V = normalize(cameraPosition - vW);
  float fres = pow(1.0 - max(dot(n, V), 0.0), 3.0);
  col = mix(col, uSky, fres * 0.30);
  // painterly light lines drifting over the water
  float c1 = abs(sin((p.x + sin(p.y*0.9 + t*0.6)*0.8)*2.3 + t*0.45)); col += uShallow * pow(1.0 - c1, 22.0) * 0.16 * (0.4 + 0.6*vn(p*0.8));
  // sun glints
  vec3 R = reflect(-uSun, n); float sp = pow(max(dot(R, V), 0.0), 90.0);
  float sparkle = smoothstep(0.50, 0.72, vn(p*7.0 + vec2(t*0.9, t*0.5)));
  col += vec3(1.0,0.86,0.62) * sp * (0.6 + 2.8*sparkle);
  // foam on the tide line, lapping in and out, broken by noise; plus the second band behind it
  float lap = 0.5 + 0.5*sin(t*0.9 + vn(p*0.5)*6.0);
  float f1 = smoothstep(0.20, 0.0, abs(sd + 0.10 + 0.34*lap));
  float f2 = smoothstep(0.12, 0.0, abs(sd + 0.55 + 0.34*lap)) * 0.55;
  float broken = smoothstep(0.30, 0.62, vn(p*3.2 + vec2(t*0.25, 0.0)) + 0.25*(1.0-lap));
  float foam = (f1 * (0.55 + 0.45*broken) + f2 * broken);
  foam += smoothstep(0.06, 0.0, abs(sd + 0.04)) * 0.35;
  for (int i = 0; i < 16; i++) { if (i >= uRingN) break; vec4 rg = uRings[i]; float r = distance(p, rg.xy); float k = 0.5+0.5*sin(t*1.6 + float(i)*1.7);
    foam += smoothstep(0.10, 0.0, abs(r - (rg.z + 0.07*k))) * (0.55 + 0.35*vn(p*6.0+float(i))) + smoothstep(0.06, 0.0, abs(r - rg.z*1.9 - 0.12*k)) * 0.25; }
  foam = clamp(foam, 0.0, 1.0) * (1.0 - smoothstep(uReveal - 5.0, uReveal, distance(p, vec2(20.0))));
  col = mix(col, uFoam, foam);
  alpha = max(alpha, foam * 0.95);
  gl_FragColor = vec4(col, alpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

export function makeWater(T, rings) {
  const sun = new THREE.Vector3(-Math.cos(22.5 * Math.PI / 180) * Math.cos(28 * Math.PI / 180), Math.sin(28 * Math.PI / 180), Math.sin(22.5 * Math.PI / 180) * Math.cos(28 * Math.PI / 180)).normalize();
  const ringArr = Array.from({ length: 16 }, () => new THREE.Vector4(0, 0, 0, 0));
  rings.slice(0, 16).forEach((r, i) => ringArr[i].set(r[0], r[1], r[2], 0));
  const mat = new THREE.ShaderMaterial({
    vertexShader: WATER_VS, fragmentShader: WATER_FS, transparent: true, depthWrite: false,
    uniforms: { uDist: { value: distanceTexture(T) }, uTime: { value: 0 }, uSun: { value: sun }, uDeep: { value: new THREE.Color(0x1F6F73) }, uShallow: { value: new THREE.Color(0x3FA39A) },
      uFoam: { value: new THREE.Color(0xE8F1E6) }, uSky: { value: new THREE.Color(0x9FD3D0) }, uRings: { value: ringArr }, uRingN: { value: Math.min(16, rings.length) }, uReveal: { value: 1e5 } },
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(260, 260), mat); m.rotation.x = -Math.PI / 2; m.position.set(20, T.WL, 20); m.renderOrder = 1; m.frustumCulled = false;
  return m;
}
