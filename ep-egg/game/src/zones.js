// THE FIVE ZONES: one continuous world stacked in altitude (zone i = y in [i*ZH, (i+1)*ZH]); the camera and egg climb through it, so every item passes at the speed its depth gives (parallax).
// Every zone has 3+ depth layers of lit 3D things. NEW CODE: no open example of altitude-keyed layered sky exists (research/RESEARCH.md section 2).
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { A, whole } from './assets.js';
import { mulberry32, clamp, lerp, smooth } from './util.js';

const Q_HIDE = new URLSearchParams(location.search).get('hide'); export const CAM_Z = 12, FOV = 45, TAN = Math.tan(FOV * Math.PI / 360);
export const halfH = (z) => (CAM_Z - z) * TAN;
export const halfW = (z, aspect) => halfH(z) * aspect;
const hot = (root, k = 0.28) => root.traverse((o) => { if (o.isMesh && o.material && o.material.color && o.material.emissive && !o.userData.hot) { o.material = o.material.clone(); o.material.emissive.copy(o.material.color).multiplyScalar(k); o.userData.hot = 1; } });
const rnd = (seed) => mulberry32(seed);

// ---- shared bits
function instancedFrom(mesh, mats, mat) {
  const im = new THREE.InstancedMesh(mesh.geometry, mat || mesh.material, mats.length); mats.forEach((m, i) => im.setMatrixAt(i, m)); im.instanceMatrix.needsUpdate = true; im.frustumCulled = false; return im;
}
function cloudGeo(r, seed, big = 1) {
  const geos = [], n = 7 + Math.floor(r() * 5);
  for (let i = 0; i < n; i++) {
    const rad = (0.9 + r() * 0.9) * big, g = new THREE.SphereGeometry(rad, 14, 10);
    const x = (i - n / 2) * 0.95 * big + (r() - 0.5) * 0.5 * big, y = (Math.sin(i / n * Math.PI) * 0.8 + r() * 0.3) * big, z = (r() - 0.5) * 1.4 * big;
    g.translate(x, y, z);
    const p = g.attributes.position, col = new Float32Array(p.count * 3), c = new THREE.Color();
    const nrm = g.attributes.normal; for (let k = 0; k < p.count; k++) { const h = clamp((p.getY(k) + 0.9 * big) / (3.0 * big)); const lit = clamp(0.62 + 0.5 * (-nrm.getX(k) * 0.45 + nrm.getY(k) * 0.75 + nrm.getZ(k) * 0.3)); c.setRGB(0.2, 0.42, 0.95).lerp(new THREE.Color(1, 1, 1), smooth(0.12, 0.85, h)).multiplyScalar(0.42 + 0.45 * lit); col[k * 3] = c.r; col[k * 3 + 1] = c.g; col[k * 3 + 2] = c.b; }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3)); geos.push(g);
  }
  const m = mergeGeometries(geos); return m;
}
const cloudMat = new THREE.MeshBasicMaterial({ vertexColors: true });

// a bird: body + two wing triangles, flapped by update()
// a gull: round white body and head, a small orange beak, two grey wings that flap (about 0.04 H long at the flock's depth)
function makeBird(col) {
  const g = new THREE.Group(); const m = (c, e = 0.35) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.6, emissive: c, emissiveIntensity: e, side: THREE.DoubleSide });
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.26, 14, 10), m(0xffffff)); body.scale.set(1.25, 0.85, 0.85); g.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 8), m(0xffffff)); head.position.set(0.32, 0.1, 0); g.add(head);
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.16, 8), m(0xffa010, 0.5)); beak.rotation.z = -Math.PI / 2; beak.position.set(0.5, 0.08, 0); g.add(beak);
  const eye = new THREE.Mesh(new THREE.SphereGeometry(0.03, 6, 6), m(0x111111, 0)); eye.position.set(0.38, 0.16, 0.1); g.add(eye);
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.3, 6), m(0xdde4ee)); tail.rotation.z = Math.PI / 2; tail.position.set(-0.42, 0, 0); g.add(tail);
  const wing = () => { const w = new THREE.Mesh(new THREE.SphereGeometry(0.5, 12, 8), m(0x9aa4b4)); w.scale.set(0.34, 0.05, 0.9); w.position.z = 0.5; return w; };
  g.wl = new THREE.Group(); g.wr = new THREE.Group(); g.wl.position.set(0, 0.08, 0.15); g.wr.position.set(0, 0.08, -0.15);
  const a = wing(), b = wing(); b.position.z = -0.5; g.wl.add(a); g.wr.add(b); g.add(g.wl, g.wr); return g;
}
const bubbleMat = (col, inst = true) => new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending, uniforms: { c: { value: new THREE.Color(col) } },
  vertexShader: inst ? 'varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix*instanceMatrix*vec4(position,1.); vN = normalize(normalMatrix*mat3(instanceMatrix)*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }' : 'varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }',
  fragmentShader: 'uniform vec3 c; varying vec3 vN; varying vec3 vV; void main(){ float f = pow(1.-abs(dot(normalize(vN),normalize(vV))),2.2); gl_FragColor = vec4(c*(0.04+0.55*f)+vec3(0.9)*pow(f,6.)*0.05, 0.08+0.4*f); }',
});

function earthTexture() {
  const W = 1024, H = 512, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); const r = rnd(11);
  const grd = g.createLinearGradient(0, 0, 0, H); grd.addColorStop(0, '#1B5FD9'); grd.addColorStop(0.5, '#2E7DFF'); grd.addColorStop(1, '#1B5FD9'); g.fillStyle = grd; g.fillRect(0, 0, W, H);
  const blob = (col, n, sz, y0, y1) => { g.fillStyle = col; for (let i = 0; i < n; i++) { const x = r() * W, y = lerp(y0, y1, r()), rr = sz * (0.5 + r()); g.beginPath(); for (let k = 0; k < 11; k++) { const a = k / 11 * 6.283, d = rr * (0.55 + r() * 0.7); g.lineTo(x + Math.cos(a) * d * 1.5, y + Math.sin(a) * d); } g.closePath(); g.fill(); } };
  blob('#2fb83a', 16, 46, H * 0.2, H * 0.8); blob('#7ed34a', 14, 24, H * 0.2, H * 0.8); blob('#d9c36a', 5, 12, H * 0.3, H * 0.7);
  // white cloud swirls: curved strokes in bands
  g.lineCap = 'round'; for (let i = 0; i < 32; i++) { const x = r() * W, y = H * 0.12 + r() * H * 0.76, rad = 30 + r() * 80, a0 = r() * 6.28; g.strokeStyle = `rgba(255,255,255,${0.3 + r() * 0.35})`; g.lineWidth = 6 + r() * 14; g.beginPath(); g.arc(x, y, rad, a0, a0 + 1.0 + r() * 1.4); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = 8; return t;
}
function makeEarth(R) {
  const g = new THREE.Group();
  const tex = earthTexture(); const m = new THREE.Mesh(new THREE.SphereGeometry(R, 64, 48), new THREE.MeshStandardMaterial({ map: tex, emissiveMap: tex, roughness: 0.8, fog: false, emissive: 0xffffff, emissiveIntensity: 1.4 })); g.add(m);
  const rim = new THREE.Mesh(new THREE.SphereGeometry(R * 1.035, 64, 48), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.BackSide, blending: THREE.AdditiveBlending, fog: false,
    vertexShader: 'varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }',
    fragmentShader: 'varying vec3 vN; varying vec3 vV; void main(){ float f = pow(clamp(0.78-dot(normalize(-vN),normalize(vV)),0.,1.),2.6); gl_FragColor = vec4(vec3(0.2,0.95,1.0)*f*3.6, f); }' }));
  g.add(rim); g.userData.sphere = m; return g;
}

// ====================================================================== builders. Each returns { group, items:[{obj,z,nx,y,layer}], update(ctx) }
// the tower field: instanced shafts and crowns from the forma tower, three depth layers
function rooftops(i, ZH, plant) {
  const group = new THREE.Group(), items = [], y0 = i * ZH, T = A.tower, r = rnd(100 + i);
  const specs = [];
  const spec = (layer, z, sRange, nMax, count, nxRange) => { for (let k = 0; k < count; k++) { const s = lerp(sRange[0], sRange[1], r()); specs.push({ layer, z, s, sx: 0.45 + r() * 0.4, nx: lerp(nxRange[0], nxRange[1], (k + r() * 0.7) / count), n: r() < 0.72 ? 0 : 1 + Math.floor(r() * nMax) }); } };
  // three depths of COLUMN towers whose crowns (antenna, tank, AC, helipad) sit at evenly spread heights across the band, alternating sides, so crowns pass beside the egg all the way up
  const col = (layer, z, sc, list) => { for (const [n, x] of list) specs.push({ layer, z, s: sc, sx: 0.6, nxAbs: x, n }); };
  col('colnear', -8, 0.8, [[0, -2.0], [2, -3.4], [4, -4.8], [1, 2.0], [3, 3.4], [5, 4.8]]);
  col('colmid', -16, 1.0, [[1, -3.6], [3, -5.4], [0, 3.6], [2, 5.4], [4, 7.2]]);
  col('colfar', -30, 1.6, [[1, -5.6], [0, 5.6], [2, 8.4]]);
  spec('near', -22, [0.2, 0.42], 0, 9, [-1.2, 1.2]); spec('mid', -46, [0.5, 0.8], 1, 7, [-1.25, 1.25]); spec('far', -88, [0.8, 1.4], 2, 6, [-1.3, 1.3]);
  const shaftParts = ['body', 'fh', 'fv', 'glint'], crownParts = ['crown', 'cap', 'roof', 'mast', 'lamp', 'tank', 'tank_legs', 'acbox', 'helipad', 'hmark'];
  const shafts = {}, crowns = {};
  const countShafts = specs.reduce((a, s) => a + s.n + 1, 0);
  shaftParts.forEach((p) => { shafts[p] = new THREE.InstancedMesh(T[p].geometry, T[p].material, countShafts); shafts[p].frustumCulled = false; group.add(shafts[p]); });
  crownParts.forEach((p) => { crowns[p] = new THREE.InstancedMesh(T[p].geometry, T[p].material, specs.length); crowns[p].frustumCulled = false; group.add(crowns[p]); });
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), sc = new THREE.Vector3();
  // birds, a window cleaner's cradle
  const birds = []; const flockCol = [0xffd23c, 0xff5a5a, 0xffffff, 0xff9a2a];
  for (let k = 0; k < 9; k++) { const b = makeBird(flockCol[k % 4]); b.userData = { dx: (k % 2 ? -1 : 1) * (0.3 + 0.2 * Math.floor(k / 2)), dy: -0.28 * Math.floor((k + 1) / 2) * (k % 2 ? 1 : -1), ph: k * 0.7 }; birds.push(b); group.add(b); items.push({ obj: b, z: -3.5, nx: 0, y: y0 + ZH * 0.18, layer: 'birds', fixed: true }); }
  const cradle = new THREE.Group(); {
    const plat = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.16, 0.7), new THREE.MeshStandardMaterial({ color: 0xff8a1f, emissive: 0xff8a1f, emissiveIntensity: 0.3 })); cradle.add(plat);
    const rail = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.5, 0.05), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0.2, wireframe: false })); rail.position.set(0, 0.33, 0.33); cradle.add(rail);
    const person = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 0.45, 4, 10), new THREE.MeshStandardMaterial({ color: 0x25b8ff, emissive: 0x25b8ff, emissiveIntensity: 0.3 })); person.position.set(-0.3, 0.55, 0); cradle.add(person);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), new THREE.MeshStandardMaterial({ color: 0xffc99a, emissive: 0xffc99a, emissiveIntensity: 0.3 })); head.position.set(-0.3, 1.05, 0); cradle.add(head);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.21, 12, 8, 0, 6.28, 0, 1.2), new THREE.MeshStandardMaterial({ color: 0xffd23c, emissive: 0xffd23c, emissiveIntensity: 0.3 })); cap.position.set(-0.3, 1.08, 0); cradle.add(cap);
    const bucket = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.12, 0.28, 10), new THREE.MeshStandardMaterial({ color: 0xeeeeee, emissive: 0xffffff, emissiveIntensity: 0.2 })); bucket.position.set(0.55, 0.22, 0); cradle.add(bucket);
    const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 3, 4), new THREE.MeshBasicMaterial({ color: 0x8890a8 })); rope.position.set(-0.9, 1.5, 0); cradle.add(rope); const rope2 = rope.clone(); rope2.position.x = 0.9; cradle.add(rope2);
    group.add(cradle); items.push({ obj: cradle, z: -6.2, nx: 0.0, y: y0 + ZH * 0.62, layer: 'cradle', fixed: true });
  }
  const ringMat = new THREE.MeshBasicMaterial({ color: 0xffe14a, toneMapped: false }); const rings = [];
  [['colmid', 1], ['colnear', 3]].forEach(([ly, pick]) => { const sp = specs.filter((q) => q.layer === ly)[pick]; if (!sp) return; for (const k of [0.3, 0.55, 0.8]) { const g = new THREE.Group(); const w = 3.2; for (const [sx, sz, px, pz] of [[w, 0.14, 0, w / 2], [w, 0.14, 0, -w / 2], [0.14, w, w / 2, 0], [0.14, w, -w / 2, 0]]) { const m = new THREE.Mesh(new THREE.BoxGeometry(sx, 0.18, sz), ringMat); m.position.set(px, 0, pz); g.add(m); } group.add(g); rings.push({ g, sp, k }); } });
  function layout(aspect) {
    let si = 0;
    rings.forEach((r) => { const hw = halfW(r.sp.z, aspect); r.g.position.set(r.sp.nxAbs !== undefined ? r.sp.nxAbs : r.sp.nx * hw, y0 + ((r.sp.n + 1) * 16 * r.sp.s) * r.k + 3 * r.sp.s, r.sp.z); r.g.scale.set(r.sp.s * r.sp.sx, r.sp.s * 1.2, r.sp.s * r.sp.sx); });
    specs.forEach((s, ci) => {
      const hw = halfW(s.z, aspect); const x = s.nxAbs !== undefined ? s.nxAbs : s.nx * hw, step = 16 * s.s;
      for (let k = 0; k <= s.n; k++) { p.set(x, y0 + k * step, s.z); sc.set(s.s * s.sx, s.s, s.s * s.sx); m4.compose(p, q, sc); shaftParts.forEach((nm) => shafts[nm].setMatrixAt(si, m4)); si++; }
      p.set(x, y0 + (s.n + 1) * step, s.z); sc.set(s.s * s.sx, s.s, s.s * s.sx); m4.compose(p, q, sc); crownParts.forEach((nm) => crowns[nm].setMatrixAt(ci, m4));
    });
    shaftParts.forEach((nm) => (shafts[nm].instanceMatrix.needsUpdate = true)); crownParts.forEach((nm) => (crowns[nm].instanceMatrix.needsUpdate = true));
    // the cradle hangs from the near-layer tower
    cradle.position.x = -3.1;
  }
  group.userData.towers = specs;
  return { group, items, layout, towerLayers: specs, update(c) {
    birds.forEach((b, k) => { const u = b.userData; b.userData.wl; const f = Math.sin(c.t * 9 + u.ph) * 0.8; b.wl.rotation.x = -f; b.wr.rotation.x = f; });
    // the flock crosses left to right behind the egg as the camera climbs
    const z = -3.5, hw = halfW(z, c.aspect), cy = c.camY, base = y0 + 40;
    const prog = clamp((cy - 8) / 64, 0, 1); const lead = lerp(-hw * 1.4, hw * 1.4, prog);
    // the flock flies WITH the climb at 0.8 of its speed, so it stays in the frame about 1.3 s, crossing it
    birds.forEach((b) => { b.position.set(lead - b.userData.dx * 2.4, base + (cy - base) * 0.8 + 0.8 + b.userData.dy * 1.6 + Math.sin(c.t * 2 + b.userData.ph) * 0.1, z); b.scale.setScalar(0.9); b.rotation.y = 0; });
    cradle.position.y = y0 + ZH * 0.62 + Math.sin(c.t * 1.3) * 0.15; cradle.rotation.z = Math.sin(c.t * 1.1) * 0.04;
  } };
}

function cloudShelf(i, ZH) {
  const group = new THREE.Group(), items = [], y0 = i * ZH, r = rnd(200 + i); const layers = [];
  const add = (layer, nx, y, z, big, spin = 0) => { const m = new THREE.Mesh(cloudGeo(r, 0, big), cloudMat); m.userData.layer = layer; group.add(m); items.push({ obj: m, z, nx, y, layer }); return m; };
  // two thick shelves the egg punches through (clouds both sides and in front of the egg plane), at alt 1.3 and 1.75
  for (const [ly, ycen] of [['shelfA', y0 + ZH * 0.30], ['shelfB', y0 + ZH * 0.72]]) { layers.push(ycen);
    for (let k = 0; k < 7; k++) add(ly, lerp(-1.1, 1.1, k / 6) + (r() - 0.5) * 0.1, ycen + (r() - 0.5) * 2.5, -4 + r() * 4.6, 0.9 + r() * 0.5); }
  for (let k = 0; k < 4; k++) add('mid', lerp(-1.2, 1.2, (k + r()) / 4), y0 + r() * ZH, -14 - r() * 10, 0.7 + r() * 0.4);
  for (let k = 0; k < 3; k++) add('far', lerp(-1.3, 1.3, (k + r()) / 3), y0 + r() * ZH, -40 - r() * 30, 1.2 + r() * 0.8);
  const bal = whole('balloon'); bal.scale.setScalar(1.1); group.add(bal); items.push({ obj: bal, z: -9, nx: 0.55, y: y0 + ZH * 0.5, layer: 'balloon' }); bal.userData.layer = 'balloon';
  const bl = whole('blimp'); bl.scale.setScalar(1.4); group.add(bl); items.push({ obj: bl, z: -17, nx: -0.55, y: y0 + ZH * 0.86, layer: 'blimp' }); bl.userData.layer = 'blimp';
  return { group, items, shelves: layers, update(c) { bal.rotation.y = c.t * 0.4; bal.position.y = y0 + ZH * 0.5 + Math.sin(c.t * 0.9) * 0.4; bl.rotation.y = Math.sin(c.t * 0.5) * 0.15 + 0.3; bl.position.y = y0 + ZH * 0.86 + Math.sin(c.t * 0.7) * 0.3; } };
}

function thinBlue(i, ZH, ctx) {
  const group = new THREE.Group(), items = [], y0 = i * ZH;
  const s1 = whole('satellite'); s1.scale.setScalar(0.9); s1.userData.layer = 'sat1'; group.add(s1); items.push({ obj: s1, z: -7, nx: 0.5, y: y0 + ZH * 0.55, layer: 'sat1' });
  const s2 = whole('satellite'); s2.scale.setScalar(0.5); s2.userData.layer = 'sat2'; group.add(s2); items.push({ obj: s2, z: -24, nx: -0.6, y: y0 + ZH * 0.8, layer: 'sat2' });
  // the Earth's curve: a huge sphere below, with a fresnel atmosphere rim; it stays below the egg and sinks as the camera climbs
  const earth = makeEarth(50); earth.userData.layer = 'earth'; earth.rotation.set(0.5, 2.2, 0); group.add(earth);
  const rock = new THREE.Group(); { const mw = (c, e = 0.3) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: e, roughness: 0.5 });
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 2.2, 16), mw(0xffffff)); const nose = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.9, 16), mw(0xff3b3b)); nose.position.y = 1.55;
    const win = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 8), mw(0x6fe8ff, 0.7)); win.position.set(0, 0.5, 0.4);
    for (const a of [0, 2.09, 4.19]) { const fin = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.8, 0.6), mw(0x2a6bff)); fin.position.set(Math.sin(a) * 0.55, -0.9, Math.cos(a) * 0.55); fin.rotation.y = a; rock.add(fin); }
    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.3, 1.1, 10), new THREE.MeshBasicMaterial({ color: 0xffb020, toneMapped: false })); flame.position.y = -1.7; flame.rotation.x = Math.PI; rock.add(body, nose, win, flame); rock.rotation.z = -0.5; }
  group.add(rock); items.push({ obj: rock, z: -14, nx: -0.55, y: y0 + ZH * 0.52, layer: 'rocket' });
  const ufo = new THREE.Group(); { const dome = new THREE.Mesh(new THREE.SphereGeometry(0.7, 16, 10, 0, 6.28, 0, 1.6), new THREE.MeshStandardMaterial({ color: 0x7affff, emissive: 0x2ad8ff, emissiveIntensity: 0.7 })); dome.position.y = 0.15; const disc = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 0.22, 24), new THREE.MeshStandardMaterial({ color: 0xff3dcb, emissive: 0xff3dcb, emissiveIntensity: 0.5 })); ufo.add(dome, disc); }
  group.add(ufo); items.push({ obj: ufo, z: -10, nx: 0.62, y: y0 + ZH * 0.44, layer: 'ufo' });
  return { group, items, earth, update(c) {
    s1.rotation.set(0.3, c.t * 0.5, 0.2); s2.rotation.set(0.2, -c.t * 0.4, 0.1); rock.rotation.y = c.t * 0.8; ufo.rotation.z = Math.sin(c.t * 1.5) * 0.12;
    // egg-relative: the top of the Earth sits 24 u below the camera at the start of the zone, sinking away
    const rel = c.alt < 2.5 ? lerp(-120, -34, smooth(2.0, 2.5, c.alt)) : -34 - (c.alt - 2.5) * 60; earth.position.set(0, c.camY + rel - 50, -150); earth.rotation.set(0.5, 2.2, 0); earth.visible = c.alt > 2.0;
  } };
}

function moonside(i, ZH) {
  const group = new THREE.Group(), items = [], y0 = i * ZH;
  const moon = whole('moon'); moon.scale.setScalar(0.65); moon.userData.layer = 'moon'; group.add(moon); items.push({ obj: moon, z: -26, nx: 0.38, y: y0 + ZH * 0.58, layer: 'moon' });
  moon.traverse((o) => { if (o.isMesh) { o.material = o.material.clone(); o.material.emissive.set(0, 0, 0); o.material.fog = false; o.material.color.set(0.76, 0.7, 0.68); o.userData.skip = 1; } });
  const astro = whole('astro'); astro.scale.setScalar(0.8); astro.userData.layer = 'flag'; moon.add(astro); // planted on the near limb of the moon
  const n = new THREE.Vector3(-0.25, 0.62, 0.74).normalize(); astro.position.copy(n).multiplyScalar(10 * 0.99);
  astro.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), n); // forma +z (up) -> the surface normal; the model's up in glb is +y, so rebuild below
  astro.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), n);
  const eg = makeEarth(11); eg.userData.layer = 'earthfar'; group.add(eg); items.push({ obj: eg, z: -150, nx: -0.55, y: y0 + ZH * 0.62, layer: 'earthfar' });
  const ufoCol = new THREE.MeshStandardMaterial({ color: 0xbbaaff, emissive: 0x6655ff, emissiveIntensity: 0.6 });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.2, 0.18, 10, 32), ufoCol); ring.userData.layer = 'ring'; group.add(ring); items.push({ obj: ring, z: -9, nx: -0.6, y: y0 + ZH * 0.3, layer: 'ring' });
  const sat = whole('satellite'); sat.scale.setScalar(0.55); sat.userData.layer = 'sat3'; group.add(sat); items.push({ obj: sat, z: -12, nx: 0.7, y: y0 + ZH * 0.86, layer: 'sat3' });
  return { group, items, update(c) { moon.rotation.y = 0.35; ring.rotation.set(1.1, c.t * 0.6, 0); sat.rotation.set(0.2, c.t * 0.3, 0.3); } };
}

function fizz(i, ZH) {
  const group = new THREE.Group(), items = [], y0 = i * ZH, r = rnd(500);
  const N = 140; const geo = new THREE.SphereGeometry(1, 20, 14);
  const cols = [0x6fe9ff, 0xff7fe0, 0xb59bff, 0xffffff]; const bubs = [];
  cols.forEach((col, ci) => { const im = new THREE.InstancedMesh(geo, bubbleMat(col), N / 4); im.frustumCulled = false; group.add(im); bubs.push(im); items.push({ obj: im, z: 0, nx: 0, y: 0, layer: 'bubbles_' + ci, fixed: true }); });
  const data = []; for (let k = 0; k < N; k++) { const z = lerp(-70, 4, r() * r()); data.push({ ci: k % 4, idx: Math.floor(k / 4), nx: r() * 2 - 1, y: y0 + r() * ZH, z, s: lerp(0.25, 1.6, Math.pow(r(), 2.2)) * (1 + (-z) * 0.03), rise: 0.8 + r() * 1.6, ph: r() * 6.28 }); }
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), sc = new THREE.Vector3();
  // cyan forked lightning: thick ribbons, regenerated on each flash
  const boltMat = new THREE.MeshBasicMaterial({ color: 0x4af2ff, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, toneMapped: false, side: THREE.DoubleSide });
  const bolts = []; for (let k = 0; k < 5; k++) { const m = new THREE.Mesh(new THREE.BufferGeometry(), boltMat.clone()); m.frustumCulled = false; m.userData.layer = 'bolt'; group.add(m); bolts.push({ m, next: k * 0.4, life: 0 }); }
  function bolt(m, rr, x0, y0b, len, w) {
    const pos = []; const quad = (a, b, w0) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L * w0, ny = dx / L * w0;
      pos.push(a[0] - nx, a[1] - ny, 0, a[0] + nx, a[1] + ny, 0, b[0] + nx, b[1] + ny, 0, a[0] - nx, a[1] - ny, 0, b[0] + nx, b[1] + ny, 0, b[0] - nx, b[1] - ny, 0); };
    const walk = (x, y, ang, steps, w0, depth) => { let px = x, py = y; for (let s = 0; s < steps; s++) { ang += (rr() - 0.5) * 1.1; const l = len / 14 * (0.6 + rr() * 0.8); const nx = px + Math.sin(ang) * l, ny = py + Math.cos(ang) * l; quad([px, py], [nx, ny], w0 * (1 - s / steps * 0.5)); if (depth < 2 && rr() < 0.28) walk(nx, ny, ang + (rr() - 0.5) * 1.8, Math.floor(steps * 0.5), w0 * 0.55, depth + 1); px = nx; py = ny; } };
    walk(x0, y0b, Math.PI * (0.85 + rr() * 0.3), 15, w, 0); m.geometry.dispose(); m.geometry = new THREE.BufferGeometry(); m.geometry.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  }
  // big far glow-planets for depth
  const planets = []; [[-0.7, 0.3, -80, 9, 0xff5fd2], [0.8, 0.75, -110, 14, 0x6a2bd9]].forEach(([nx, fy, z, R, col], k) => { const m = new THREE.Mesh(new THREE.SphereGeometry(R, 32, 24), bubbleMat(col, false)); m.userData.layer = 'planet'; group.add(m); items.push({ obj: m, z, nx, y: y0 + ZH * fy, layer: 'planet_' + k }); });
  return { group, items, update(c) {
    data.forEach((d) => { const hw = halfW(d.z, c.aspect); const yy = d.y + ((c.t * d.rise) % ZH); const yw = y0 + ((yy - y0) % ZH + ZH) % ZH; p.set(d.nx * hw * 1.1 + Math.sin(c.t * 0.8 + d.ph) * 0.3, yw, d.z); sc.setScalar(d.s); m4.compose(p, q, sc); bubs[d.ci].setMatrixAt(d.idx, m4); });
    bubs.forEach((b) => (b.instanceMatrix.needsUpdate = true));
    bolts.forEach((b, k) => { b.next -= c.dt; b.life -= c.dt;
      if (b.next <= 0) { const z = -10 - ((k * 7) % 25); const hw = halfW(z, c.aspect); b.m.position.set((c.rand() * 2 - 1) * hw * 0.85, c.camY + halfH(z) * 1.0, z); bolt(b.m, c.rand, 0, 0, halfH(z) * 2.1, 0.09 * (1 + (-z) * 0.05)); b.life = 0.18 + c.rand() * 0.15; b.next = 0.5 + c.rand() * 1.2; }
      b.m.material.opacity = b.life > 0 ? clamp(b.life * 8) * (0.65 + 0.35 * Math.sin(c.t * 70)) : 0; b.m.visible = b.life > 0; });
  } };
}
export const BUILDERS = [rooftops, cloudShelf, thinBlue, moonside, fizz];

// ====================================================================== the whole stack
export function makeZones(ZH, plant) {
  const root = new THREE.Group(); root.name = 'zones'; const zs = [];
  for (let i = 0; i < 5; i++) {
    const b = (plant === 'samesky' ? BUILDERS[0] : BUILDERS[i])(i, ZH, plant);
    root.add(b.group); b.i = i; b.items.forEach((it) => { it.obj.userData.layer = it.layer; }); zs.push(b);
  }
  zs.forEach((z) => z.group.traverse((o) => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } }));
  let aspect = 0.46;
  const place = () => { for (const z of zs) { for (const it of z.items) { if (it.fixed) { it.obj.position.z = it.z; continue; } it.obj.position.set(it.nx * halfW(it.z, aspect) * 1.05, it.y, it.z); } if (z.layout) z.layout(aspect); } };
  // the star field (zones 3-5): instanced quads that follow the camera at a tiny parallax; stretch into streaks in The Fizz
  const SN = 220, sg = new THREE.PlaneGeometry(1, 1), sm = new THREE.MeshBasicMaterial({ color: 0xa8b0e8, transparent: true, depthWrite: false, fog: false, toneMapped: false });
  const stars = new THREE.InstancedMesh(sg, sm, SN); stars.frustumCulled = false; stars.name = 'stars'; stars.renderOrder = -5; root.add(stars);
  const sr = rnd(77), sd = []; for (let k = 0; k < SN; k++) sd.push({ nx: sr() * 2 - 1, f: sr(), z: -90 - sr() * 40, s: 0.12 + sr() * 0.25, par: 0.02 + sr() * 0.05 });
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), sc = new THREE.Vector3();
  const api = {
    root, zs, place, setAspect(a) { aspect = a; place(); },
    visibleLayers(cam, aspect) { // read-only: which depth layers have an item inside the frustum right now
      const f = new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); const out = {};
      for (const z of zs) { if (!z.group.visible) continue; for (const it of z.items) { const b = new THREE.Box3().setFromObject(it.obj); if (f.intersectsBox(b)) out[z.i + ':' + it.layer] = 1; }
        if (z.towerLayers) for (const s of z.towerLayers) { const hw = halfW(s.z, aspect), x = s.nxAbs !== undefined ? s.nxAbs : s.nx * hw; const hh = halfH(s.z); const yy0 = z.i * ZH, top = yy0 + (s.n + 1) * 16 * s.s + 21 * s.s; if (Math.abs(x) < hw * 1.2 && top > cam.position.y - hh) out[z.i + ':tower_' + s.layer] = 1; } }
      return Object.keys(out); },
    update(c) {
      c.aspect = aspect; const alt = c.alt, cy = c.camY;
      zs.forEach((z, i) => { z.group.visible = plant === 'samesky' ? (i === 0 || (alt > i - 0.3 && alt < i + 1.2)) : (alt > i - 0.3 && alt < i + 1.25); if (Q_HIDE === String(i)) z.group.visible = false; if (z.group.visible) z.update(c); });
      // stars
      const vis = plant === 'samesky' ? 0 : smooth(2.15, 2.9, alt) * (alt > 4.6 ? 1 : 1); stars.visible = vis > 0.01; sm.opacity = vis * (alt > 4 ? 0.45 : 1);
      if (stars.visible) { const streak = smooth(3.9, 4.3, alt) * (0.4 + Math.min(1.5, c.speedU / 25));
        sd.forEach((d, k) => { const z = d.z, hh = halfH(z), hw = halfW(z, aspect); const span = hh * 2.4; const yy = ((d.f * span - cy * d.par * (1 + streak * 6)) % span + span) % span - span / 2;
          p.set(d.nx * hw * 1.05, cy + yy, z); const w = d.s * (1 + (-z) * 0.01); sc.set(w * (streak > 0.1 ? 0.28 : 1), w + streak * hh * (0.05 + 0.2 * d.f), 1); m4.compose(p, q, sc); stars.setMatrixAt(k, m4); });
        stars.instanceMatrix.needsUpdate = true; }
    },
  };
  zs.forEach((z, i) => hot(z.group, i === 0 ? 0.36 : 0.22));
  place(); return api;
}
