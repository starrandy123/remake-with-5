// DUMMY RUN: the world's skin (Builder B). Every texture is drawn in code (canvas), every mesh is ours.
// Materials are chosen by the stage mesh's userData.mat; world-scaled UVs keep a 6 m deck and a 0.3 m stair nose at the same band width.
import * as THREE from 'three';

// a small seeded random so the textures are the same every load
function rng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function tex(c, repeat = true, aniso = 8) {
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
const YEL = '#F2C230', BLK = '#14161a', NAVY = '#233047';

export function concreteTexture() {                       // two slabs across a 3 m tile: grout, edge wear, speckle, a few stains
  const c = canvas(512, 512), g = c.getContext('2d'), r = rng(7);
  g.fillStyle = '#C9C6BF'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 9000; i++) { const v = r(); g.fillStyle = v < 0.5 ? `rgba(120,116,108,${0.05 + r() * 0.08})` : `rgba(255,252,245,${0.05 + r() * 0.1})`; g.fillRect(r() * 512, r() * 512, 1 + r() * 2, 1 + r() * 2); }
  for (let i = 0; i < 14; i++) { const x = r() * 512, y = r() * 512, rad = 20 + r() * 50; const gr = g.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, 'rgba(110,105,95,0.10)'); gr.addColorStop(1, 'rgba(110,105,95,0)'); g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2); }
  for (const o of [0, 256]) for (const p of [0, 256]) {   // each slab: a worn lighter rim inside a dark grout line
    g.strokeStyle = 'rgba(255,255,255,0.18)'; g.lineWidth = 6; g.strokeRect(o + 5, p + 5, 246, 246);
    g.strokeStyle = 'rgba(70,66,60,0.55)'; g.lineWidth = 3; g.strokeRect(o + 1.5, p + 1.5, 253, 253);
  }
  return tex(c);
}
export function hazardTexture(period = 64) {              // 45 degree yellow/black, period divides the canvas so it tiles
  const c = canvas(128, 128), g = c.getContext('2d');
  g.fillStyle = BLK; g.fillRect(0, 0, 128, 128); g.fillStyle = YEL;
  for (let k = -256; k < 256; k += period) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k + period / 2, 0); g.lineTo(k + period / 2 + 128, 128); g.lineTo(k + 128, 128); g.closePath(); g.fill(); }
  g.fillStyle = 'rgba(0,0,0,0.07)'; const r = rng(3); for (let i = 0; i < 400; i++) g.fillRect(r() * 128, r() * 128, 1, 1);
  return tex(c);
}
export function plateTexture() {                          // the launch plate: diamond-plate steel, a hazard border, STAND HERE stencilled
  const c = canvas(512, 512), g = c.getContext('2d'), r = rng(11);
  g.fillStyle = '#8D949D'; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 22) for (let x = 0; x < 512; x += 22) { const o = (y / 22 % 2) * 11, a = ((x / 22 + y / 22) % 2) ? 0.5 : -0.5; g.save(); g.translate(x + o + 6, y + 6); g.rotate(a); g.fillStyle = 'rgba(255,255,255,0.26)'; g.fillRect(-5, -1.4, 10, 2.8); g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(-5, 1.4, 10, 1); g.restore(); }
  for (let i = 0; i < 2500; i++) { g.fillStyle = `rgba(0,0,0,${r() * 0.07})`; g.fillRect(r() * 512, r() * 512, 2, 2); }
  const bw = 44; g.fillStyle = BLK; g.fillRect(0, 0, 512, bw); g.fillRect(0, 512 - bw, 512, bw); g.fillRect(0, 0, bw, 512); g.fillRect(512 - bw, 0, bw, 512);
  g.save(); g.beginPath(); g.rect(0, 0, 512, bw); g.rect(0, 512 - bw, 512, bw); g.rect(0, 0, bw, 512); g.rect(512 - bw, 0, bw, 512); g.clip();
  g.fillStyle = YEL; for (let k = -512; k < 1024; k += 64) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k + 32, 0); g.lineTo(k + 32 + 512, 512); g.lineTo(k + 512, 512); g.closePath(); g.fill(); } g.restore();
  g.save(); g.translate(256, 256); g.fillStyle = YEL; g.globalAlpha = 0.92; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = '900 78px "Lilita One", Impact, sans-serif'; g.fillText('STAND', 0, -42); g.fillText('HERE', 0, 42);
  g.globalAlpha = 1; g.fillRect(-120, 2 - 3, 240, 6); g.restore();
  return tex(c, false);
}
function grassTexture() {
  const c = canvas(256, 256), g = c.getContext('2d'), r = rng(21);
  g.fillStyle = '#4DA83F'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 90; i++) { const x = r() * 256, y = r() * 256, rad = 14 + r() * 34, light = r() < 0.5; const gr = g.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, light ? 'rgba(130,215,90,0.22)' : 'rgba(40,120,50,0.2)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; for (const dx of [-256, 0, 256]) for (const dy of [-256, 0, 256]) g.fillRect(x + dx - rad, y + dy - rad, rad * 2, rad * 2); }
  for (let i = 0; i < 5000; i++) { g.fillStyle = r() < 0.5 ? 'rgba(30,110,40,0.18)' : 'rgba(170,235,110,0.18)'; g.fillRect(r() * 256, r() * 256, 1, 2 + r() * 2); }
  return tex(c);
}
function plazaTexture() {                                 // grey paving, 2 m slabs on a 4 m tile
  const c = canvas(512, 512), g = c.getContext('2d'), r = rng(31);
  g.fillStyle = '#BDC1C6'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 7000; i++) { g.fillStyle = r() < 0.5 ? 'rgba(90,95,105,0.07)' : 'rgba(255,255,255,0.09)'; g.fillRect(r() * 512, r() * 512, 1 + r() * 2, 1 + r() * 2); }
  for (const o of [0, 256]) for (const p of [0, 256]) { const sh = 0.05 * ((o + p) / 256 % 2 ? 1 : -1); g.fillStyle = sh > 0 ? 'rgba(255,255,255,0.05)' : 'rgba(60,70,85,0.05)'; g.fillRect(o, p, 256, 256); g.strokeStyle = 'rgba(70,78,92,0.6)'; g.lineWidth = 4; g.strokeRect(o + 2, p + 2, 252, 252); }
  return tex(c);
}

// the sign: black on safety yellow, hazard border, Lilita One (OFL). The font loads async, the texture refreshes when it lands.
function signTexture(text) {
  const c = canvas(2048, 400), g = c.getContext('2d');
  const paint = () => {
    g.clearRect(0, 0, 2048, 400); g.fillStyle = YEL; g.fillRect(0, 0, 2048, 400);
    g.fillStyle = BLK; g.fillRect(0, 0, 2048, 44); g.fillRect(0, 356, 2048, 44);
    g.save(); g.beginPath(); g.rect(0, 0, 2048, 44); g.rect(0, 356, 2048, 44); g.clip(); g.fillStyle = YEL;
    for (let k = -80; k < 2200; k += 80) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k + 40, 0); g.lineTo(k - 4, 44); g.lineTo(k - 44, 44); g.closePath(); g.fill(); g.beginPath(); g.moveTo(k, 356); g.lineTo(k + 40, 356); g.lineTo(k - 4, 400); g.lineTo(k - 44, 400); g.closePath(); g.fill(); }
    g.restore();
    g.fillStyle = BLK; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '196px "Lilita One", Impact, "Arial Black", sans-serif';
    g.fillText(text, 1024, 208);
  };
  paint(); const t = tex(c, false); t.anisotropy = 8;
  if (document.fonts && document.fonts.load) {
    const ff = new FontFace('Lilita One', 'url(assets/fonts/LilitaOne-Regular.ttf)');
    ff.load().then((f) => { document.fonts.add(f); paint(); t.needsUpdate = true; }).catch(() => {});
  }
  return t;
}

// world-scaled UVs by the face's dominant axis; the plate's top reads along +z with its up toward +x
function worldUV(mesh, tile, plateTop) {
  const geo = mesh.geometry.clone(); mesh.geometry = geo;
  const p = geo.attributes.position, n = geo.attributes.normal, uv = new Float32Array(p.count * 2), s = mesh.scale;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) * s.x, y = p.getY(i) * s.y, z = p.getZ(i) * s.z, ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i));
    let u, v;
    if (ay >= ax && ay >= az) { if (plateTop) { u = z / tile + 0.5; v = x / tile + 0.5; } else { u = x / tile; v = z / tile; } }
    else if (ax >= az) { u = z / tile; v = y / tile; } else { u = x / tile; v = y / tile; }
    uv[i * 2] = u; uv[i * 2 + 1] = v;
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
}

function steelTexture() {                                  // navy painted steel: brushed grain, scuffed edges, a few chips of bare metal
  const c = canvas(256, 256), g = c.getContext('2d'), r = rng(41);
  g.fillStyle = '#38507A'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 700; i++) { g.fillStyle = r() < 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.10)'; g.fillRect(r() * 256, r() * 256, 0.8, 10 + r() * 60); }
  for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(150,160,175,${0.15 + r() * 0.25})`; g.fillRect(r() * 256, r() * 256, 1 + r() * 3, 1 + r() * 2); }
  g.fillStyle = 'rgba(255,255,255,0.10)'; g.fillRect(0, 0, 256, 3); g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(0, 253, 256, 3);
  return tex(c);
}
function quiltTexture(color) {                             // a padded drum: diamond quilting, stitched seams, a darker rim of wear; also used as its own bump map
  const c = canvas(512, 256), g = c.getContext('2d'), r = rng(43);
  g.fillStyle = color; g.fillRect(0, 0, 512, 256);
  for (let y = -64; y < 320; y += 64) for (let x = -64; x < 576; x += 64) {
    const gr = g.createRadialGradient(x + 32, y + 32, 2, x + 32, y + 32, 40); gr.addColorStop(0, 'rgba(255,255,255,0.30)'); gr.addColorStop(1, 'rgba(0,0,0,0.20)');
    g.fillStyle = gr; g.beginPath(); g.moveTo(x + 32, y); g.lineTo(x + 64, y + 32); g.lineTo(x + 32, y + 64); g.lineTo(x, y + 32); g.closePath(); g.fill();
  }
  g.strokeStyle = 'rgba(40,25,0,0.55)'; g.lineWidth = 2; g.setLineDash([6, 4]);
  for (let k = -256; k < 768; k += 64) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k + 256, 256); g.stroke(); g.beginPath(); g.moveTo(k + 256, 0); g.lineTo(k, 256); g.stroke(); }
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(0,0,0,${r() * 0.08})`; g.fillRect(r() * 512, r() * 256, 2, 2); }
  return tex(c);
}
function bumpOf(t) { const b = t.clone(); b.colorSpace = THREE.NoColorSpace; b.needsUpdate = true; return b; }

export function makeMaterials() {
  const concrete = concreteTexture(), haz = hazardTexture(), plate = plateTexture(), steel = steelTexture(), quilt = quiltTexture('#F2C230');
  return {
    concrete: { m: new THREE.MeshStandardMaterial({ map: concrete, color: 0xf2efe8, roughness: 0.92, metalness: 0 }), tile: 3 },
    stepNose: { m: new THREE.MeshStandardMaterial({ map: haz, roughness: 0.6, metalness: 0.05 }), tile: 0.8 },
    hazard: { m: new THREE.MeshStandardMaterial({ map: haz, roughness: 0.6, metalness: 0.05 }), tile: 1.0 },
    rail: { m: new THREE.MeshStandardMaterial({ map: haz, roughness: 0.55, metalness: 0.1 }), tile: 0.5 },
    steel: { m: new THREE.MeshStandardMaterial({ color: 0x2f4468, roughness: 0.5, metalness: 0.08 }) },
    padRed: { m: new THREE.MeshPhysicalMaterial({ color: 0xD8282B, roughness: 0.55, clearcoat: 0.25, clearcoatRoughness: 0.4 }) },
    padYellow: { m: new THREE.MeshPhysicalMaterial({ color: 0xF2C230, roughness: 0.5, clearcoat: 0.2 }) },
    button: { m: new THREE.MeshPhysicalMaterial({ color: 0xE0262A, emissive: 0xB01418, emissiveIntensity: 1.05, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.12 }) },
    column: { m: new THREE.MeshStandardMaterial({ map: steel, roughness: 0.5, metalness: 0.08 }), tile: 2.5 },
    brace: { m: new THREE.MeshStandardMaterial({ map: steel, roughness: 0.5, metalness: 0.08 }), tile: 2.5 },
    stringer: { m: new THREE.MeshStandardMaterial({ map: steel, roughness: 0.5, metalness: 0.08 }), tile: 2.5 },
    drumHead: { m: new THREE.MeshPhysicalMaterial({ map: quilt, bumpMap: bumpOf(quilt), bumpScale: 2.2, roughness: 0.5, clearcoat: 0.25, clearcoatRoughness: 0.45 }) },
    drumBand: { m: new THREE.MeshStandardMaterial({ color: 0x23262d, roughness: 0.6, metalness: 0.25 }) },
    capWhite: { m: new THREE.MeshPhysicalMaterial({ color: 0xF4F1EA, roughness: 0.4, clearcoat: 0.3 }) },
    padWhite: { m: new THREE.MeshPhysicalMaterial({ color: 0xF4F1EA, roughness: 0.4, clearcoat: 0.3 }) },
    hazardBlack: { m: new THREE.MeshStandardMaterial({ color: 0x15171b, roughness: 0.55, metalness: 0.15 }) },
    ground: { m: new THREE.MeshStandardMaterial({ map: grassTexture(), roughness: 1 }), tile: 6 },
    plaza: { m: new THREE.MeshStandardMaterial({ map: plazaTexture(), roughness: 0.85 }), tile: 4 },
    plate: { m: new THREE.MeshStandardMaterial({ map: plate, roughness: 0.5, metalness: 0.45 }), tile: 1.6, plateTop: true },
  };
}

function ground(scene, lay) {
  const g = new THREE.Group(); g.name = 'ground'; const GR = (lay && lay.GROUND) || { plazaZ0: 19.8, plazaZ1: 30 };
  const gt = grassTexture(); gt.repeat.set(70, 70);
  const grass = new THREE.Mesh(new THREE.PlaneGeometry(420, 420), new THREE.MeshStandardMaterial({ map: gt, roughness: 1 }));
  grass.rotation.x = -Math.PI / 2; grass.position.set(0, -0.03, 20); grass.receiveShadow = true; g.add(grass);
  const pt = plazaTexture(); pt.repeat.set(7, 5.2);          // 28 x 20.8 m of 4 m tiles
  const plaza = new THREE.Mesh(new THREE.BoxGeometry(28, 0.06, GR.plazaZ1 - GR.plazaZ0 + 10.8), new THREE.MeshStandardMaterial({ map: pt, roughness: 0.85 }));
  plaza.position.set(0, 0.0, GR.plazaZ0 + (GR.plazaZ1 - GR.plazaZ0 + 10.8) / 2); plaza.receiveShadow = true; g.add(plaza);
  // a ring of soft hills for depth, in the fog's green
  const hm = new THREE.MeshStandardMaterial({ color: 0x58a64a, roughness: 1 });
  for (const [x, z, s, h] of [[-95, 90, 60, 14], [10, 150, 90, 20], [110, 80, 55, 12], [-150, 20, 50, 16], [150, -20, 60, 15], [-40, -110, 80, 18], [70, -120, 70, 14]]) {
    const hill = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), hm); hill.scale.set(s, h, s); hill.position.set(x, -0.5, z); g.add(hill);
  }
  scene.add(g); return g;
}

function trees(scene) {
  const g = new THREE.Group(); g.name = 'trees'; const r = rng(5);
  const trunkG = new THREE.CylinderGeometry(0.28, 0.42, 2.6, 7); trunkG.translate(0, 1.3, 0);
  const blobG = new THREE.IcosahedronGeometry(1, 1);
  const trunkM = new THREE.MeshStandardMaterial({ color: 0x8a5a38, roughness: 0.9, flatShading: true });
  const leafM = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8, flatShading: true });
  const spots = [];
  for (let i = 0; i < 26; i++) {                           // keep a clear lane around the stairs and the plaza; trees stand off to both sides and far back
    const side = i % 2 ? 1 : -1, x = side * (11 + r() * 28), z = -14 + r() * 80; spots.push([x, z, 0.8 + r() * 0.7]);
  }
  for (let i = 0; i < 12; i++) spots.push([-30 + r() * 60, 52 + r() * 22, 1 + r() * 0.8]);
  const trunks = new THREE.InstancedMesh(trunkG, trunkM, spots.length), leaves = new THREE.InstancedMesh(blobG, leafM, spots.length * 3);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color(), greens = [0x4fae3f, 0x62bd4a, 0x3e9a3a, 0x78c957];
  spots.forEach(([x, z, s], i) => {
    m.compose(new THREE.Vector3(x, 0, z), q, new THREE.Vector3(s, s, s)); trunks.setMatrixAt(i, m);
    const col = greens[(r() * greens.length) | 0];
    [[0, 3.6, 0, 1.7], [0.7, 4.5, 0.2, 1.25], [-0.6, 4.3, -0.3, 1.2]].forEach(([dx, dy, dz, rad], k) => {
      m.compose(new THREE.Vector3(x + dx * s, dy * s, z + dz * s), q, new THREE.Vector3(rad * s, rad * s * 0.9, rad * s));
      leaves.setMatrixAt(i * 3 + k, m); leaves.setColorAt(i * 3 + k, c.setHex(col).offsetHSL(0, 0, (r() - 0.5) * 0.04));
    });
  });
  trunks.castShadow = leaves.castShadow = true; trunks.receiveShadow = leaves.receiveShadow = true;
  g.add(trunks, leaves); scene.add(g); return g;
}

function fence(scene) {                                    // a far white-washed picket line behind the plaza
  const g = new THREE.Group(); g.name = 'fence';
  const mat = new THREE.MeshStandardMaterial({ color: 0xf1ede2, roughness: 0.8 });
  const posts = new THREE.InstancedMesh(new THREE.BoxGeometry(0.28, 1.5, 0.28), mat, 60), m = new THREE.Matrix4();
  for (let i = 0; i < 60; i++) { m.makeTranslation(-37 + i * 1.25, 0.75, 46); posts.setMatrixAt(i, m); }
  posts.castShadow = true; g.add(posts);
  for (const y of [0.55, 1.1]) { const rail = new THREE.Mesh(new THREE.BoxGeometry(75, 0.12, 0.1), mat); rail.position.set(0, y, 46); rail.castShadow = true; g.add(rail); }
  scene.add(g); return g;
}

function sign(scene, lay) {                                // THE LONG WAY DOWN: a roadside sign on two navy stilts beside the stairs, turned to frame 1's camera, two faces
  const g = new THREE.Group(); g.name = 'sign';
  const w = 10, h = 2.2, yc = 13.6, frame = new THREE.MeshStandardMaterial({ color: 0x2f4468, roughness: 0.5, metalness: 0.08 });
  const t = signTexture('THE LONG WAY DOWN');
  const mat = new THREE.MeshStandardMaterial({ map: t, roughness: 0.55, metalness: 0.05, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.12 });
  g.position.set(2.0, 0, 28.5); g.rotation.y = Math.atan2(-3.3 - 2.0, -4.7 - 28.5);   // round 5: moved from (10, 28.5) so frame 1 shows the whole panel   // the panel's +z face looks at the home camera
  for (const x of [-w / 2 - 0.25, w / 2 + 0.25]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.4, yc + 0.2, 0.4), frame); p.position.set(x, (yc + 0.2) / 2, -0.4); p.castShadow = true; g.add(p); }
  for (const y of [3, 8]) { const b = new THREE.Mesh(new THREE.BoxGeometry(w + 0.5, 0.14, 0.14), frame); b.position.set(0, y, 0); b.castShadow = true; g.add(b); }
  const box = new THREE.Mesh(new THREE.BoxGeometry(w + 0.3, h + 0.3, 0.2), frame); box.position.set(0, yc, 0); box.castShadow = true; g.add(box);
  const front = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); front.position.set(0, yc, 0.11); g.add(front);
  const back = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); back.rotation.y = Math.PI; back.position.set(0, yc, -0.11); g.add(back);
  scene.add(g); return g;
}

// the deck's own life (round 3: the frame-1 camera looks over the deck, so it carries what a test deck carries): floor decals (a lead-in chevron
// strip and the lip's safety line, painted on one canvas plane), traffic cones, a cable reel and a crate stack. Pure visuals, no colliders; kept
// clear of the plate (x +-1.2, z -2.6..-0.6) and the stairs' lip.
function deckProps(scene) {
  const g = new THREE.Group(); g.name = 'deckProps';
  const c = canvas(512, 512), x = c.getContext('2d'); x.clearRect(0, 0, 512, 512);
  x.fillStyle = 'rgba(242,194,48,0.92)';
  for (let i = 0; i < 5; i++) { const cy = 70 + i * 74; x.beginPath(); x.moveTo(256, cy - 34); x.lineTo(330, cy + 8); x.lineTo(330, cy + 36); x.lineTo(256, cy - 6); x.lineTo(182, cy + 36); x.lineTo(182, cy + 8); x.closePath(); x.fill(); }
  const t = tex(c, false), dm = new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -2, depthWrite: false });
  const lead = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 2.0), dm); lead.rotation.x = -Math.PI / 2; lead.rotation.z = Math.PI; lead.position.set(-0.2, 12.015, -3.7); lead.receiveShadow = true; g.add(lead);
  const line = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 0.16), new THREE.MeshStandardMaterial({ color: 0xF2C230, roughness: 0.7 })); line.rotation.x = -Math.PI / 2; line.position.set(0, 12.012, -0.28); line.receiveShadow = true; g.add(line);
  const cone = (px, pz) => { const k = new THREE.Group();
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.05, 0.46), new THREE.MeshStandardMaterial({ color: 0x23262d, roughness: 0.7 })); base.position.y = 0.025; k.add(base);
    const body = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.62, 20), new THREE.MeshStandardMaterial({ color: 0xFF6A1A, roughness: 0.5 })); body.position.y = 0.36; k.add(body);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.135, 0.12, 20), new THREE.MeshStandardMaterial({ color: 0xF4F1EA, roughness: 0.45 })); band.position.y = 0.4; k.add(band);
    k.position.set(px, 12, pz); k.traverse((o) => { o.castShadow = true; }); return k; };
  for (const [px, pz] of [[-2.4, -2.9], [-1.5, -3.5], [2.0, -3.4], [2.6, -1.0]]) g.add(cone(px, pz));
  const reel = new THREE.Group();
  const rimM = new THREE.MeshStandardMaterial({ color: 0xE6B422, roughness: 0.5 }), coreM = new THREE.MeshStandardMaterial({ color: 0x2f4468, roughness: 0.5 });
  for (const sx of [-0.28, 0.28]) { const d = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.06, 28), rimM); d.rotation.z = Math.PI / 2; d.position.x = sx; reel.add(d); }
  const core = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.5, 24), new THREE.MeshStandardMaterial({ color: 0x111418, roughness: 0.6 })); core.rotation.z = Math.PI / 2; reel.add(core);
  reel.position.set(2.3, 12.55, -2.5); reel.rotation.y = 0.4; reel.traverse((o) => { o.castShadow = true; o.receiveShadow = true; }); 
  const crateM = new THREE.MeshStandardMaterial({ color: 0xC98A4A, roughness: 0.8 }), strapM = new THREE.MeshStandardMaterial({ color: 0x2f4468, roughness: 0.6 });
  const crate = (px, py, pz, s, ry) => { const b = new THREE.Group(); const m = new THREE.Mesh(new THREE.BoxGeometry(s, s, s), crateM); b.add(m);
    for (const o of [-0.28, 0.28]) { const st = new THREE.Mesh(new THREE.BoxGeometry(s * 1.02, s * 1.02, 0.07 * s), strapM); st.position.z = o * s; b.add(st); }
    b.position.set(px, py + s / 2, pz); b.rotation.y = ry; b.traverse((o) => { o.castShadow = true; o.receiveShadow = true; }); return b; };
  g.add(crate(-2.55, 12, -1.3, 0.7, 0.3), crate(-2.5, 12.7, -1.4, 0.5, -0.4));   // by the left rail, behind the plate: clear of both home cameras' near field
  scene.add(g); return g;
}

// dress(scene, stageRoot): materials on the stage's meshes by userData.mat, plus the world. Returns what it made.
export function dress(scene, stageRoot, lay) {
  const mats = makeMaterials(), done = {}, missing = new Set();
  stageRoot.traverse((o) => {
    if (!o.isMesh) return;
    const k = o.userData && o.userData.mat; if (!k) return;
    const d = mats[k]; if (!d) { missing.add(k); return; }
    if (d.tile) worldUV(o, d.tile, d.plateTop);
    o.material = d.m; o.castShadow = true; o.receiveShadow = true; done[k] = (done[k] || 0) + 1;
  });
  const world = { ground: ground(scene, lay), trees: trees(scene), fence: fence(scene), sign: sign(scene, lay), deckProps: deckProps(scene) };
  return { mats, applied: done, missing: [...missing], world };
}
