// the pen on the canyon floor: a square of fence segments (one a side, posts meet at the corners), 6 pet slots, pets with a 3-line label that
// walk slowly inside it, a brown-brick sign of our own beside it, and the money that ticks up by the pets' rates.
import * as THREE from 'three';
import P from '../palette.json';
import { Animal, buildTemplate } from './animals.js';
import { setHud } from './hud.js';

const OUTLINE = '-webkit-text-stroke:0.016em #111;paint-order:stroke fill;text-shadow:0 .05em 0 #111,.045em 0 0 #111,-.045em 0 0 #111,0 -.045em 0 #111,0 .1em .06em rgba(0,0,0,.4);';

// a sign board: brown brick frame on two posts around a gold panel with our words and a grey button
function signTexture(top, price) {
  const cv = document.createElement('canvas'); cv.width = 640; cv.height = 400; const g = cv.getContext('2d');
  g.fillStyle = '#e0a02a'; g.fillRect(0, 0, 640, 400);
  g.lineJoin = 'round'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = '86px "Lilita One"'; g.lineWidth = 16; g.strokeStyle = '#2a1608'; g.fillStyle = '#fff';
  g.strokeText(top, 320, 110); g.fillText(top, 320, 110);
  g.fillStyle = '#8f8f98'; g.strokeStyle = '#3a3a42'; g.lineWidth = 10; const r = (x, y, w, h, rad) => { g.beginPath(); g.roundRect(x, y, w, h, rad); };
  r(110, 210, 420, 140, 28); g.fill(); g.stroke();
  g.font = '92px "Lilita One"'; g.lineWidth = 14; g.strokeStyle = '#2a1608'; g.fillStyle = '#fff'; g.strokeText(price, 320, 284); g.fillText(price, 320, 284);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

export function makePen(scene, A, rng, { cx, cz, side = 4 }, { lookFrom } = {}) {
  const root = new THREE.Group(); root.position.set(cx, 0, cz); scene.add(root);
  // fence: the glb's bounding box ends at its outer posts, so a side's centre line sits half a rail thickness inside the square: corners share one post
  const fence = A.fence, k = side / fence.size.x, t = fence.size.z * k;
  const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.55, metalness: 0 });
  const place = (x, z, ry) => { for (const p of fence.parts) { const m = new THREE.Mesh(p.geometry, mat); m.position.set(x, 0, z); m.rotation.y = ry; m.scale.setScalar(k); m.castShadow = true; m.receiveShadow = true; root.add(m); } };
  const h = side / 2 - t / 2;
  place(0, -h, 0); place(0, h, 0); place(-h, 0, Math.PI / 2); place(h, 0, Math.PI / 2);
  // 6 slots (3 x 2), pale pads on the floor
  const slots = [], flat = A.tile_floor_flat;
  for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) {
    const x = (r - 0.5) * 0.9, z = (c - 1) * 1.3; slots.push(new THREE.Vector3(x, 0, z));
    if (flat) { const p = flat.parts[0]; const mm = new THREE.Mesh(p.geometry, new THREE.MeshStandardMaterial({ color: new THREE.Color(P.colors.floor_b).lerp(new THREE.Color(0xffffff), 0.35), roughness: 0.55 })); const s = 0.85 / flat.size.x; mm.scale.set(s, s * 0.5, s); mm.position.set(x, -flat.size.y * s * 0.5 + 0.02, z); mm.receiveShadow = true; root.add(mm); }
  }
  // the sign, beside the pen, turned to face the camera it is seen from
  if (lookFrom && A.block_wall) {
    const sg = new THREE.Group(); const bw = A.block_wall.parts[0]; bw.geometry.computeBoundingBox(); const bb = bw.geometry.boundingBox, bs = 0.3 / (bb.max.x - bb.min.x);
    const dirt = [new THREE.Color(P.colors.dirt_a), new THREE.Color(P.colors.dirt_b)];
    const W = 2.1, H = 1.3, cell = 0.3, nx = Math.round(W / cell), ny = Math.round(H / cell), mats = [], cols = [];
    const yc = (bb.min.y + bb.max.y) / 2, o = new THREE.Object3D();
    const put = (x, y, i) => { o.position.set(x, y - yc * bs, 0); o.scale.setScalar(bs); o.updateMatrix(); mats.push(o.matrix.clone()); cols.push(dirt[i & 1]); };
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) if (i === 0 || j === 0 || i === nx - 1 || j === ny - 1) put((i - nx / 2 + 0.5) * cell, 0.55 + j * cell + cell / 2, i + j);
    for (const px of [-W / 2 + cell / 2, W / 2 - cell / 2]) for (let j = 0; j < 2; j++) put(px, j * cell + cell / 2, j);
    const im = new THREE.InstancedMesh(bw.geometry, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.55 }), mats.length);
    mats.forEach((m, i) => { im.setMatrixAt(i, m); im.setColorAt(i, cols[i]); }); im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false; sg.add(im);
    const panel = new THREE.Mesh(new THREE.PlaneGeometry(W - 2 * cell, H - 2 * cell), new THREE.MeshBasicMaterial({ map: signTexture('PEN SPACE 6 ›  8', '$5K'), toneMapped: false }));
    panel.position.set(0, 0.55 + H / 2, 0.1); sg.add(panel);
    sg.position.set(cx - 0.8, 0, cz + side / 2 + 2.3); sg.rotation.y = Math.atan2(lookFrom.x - sg.position.x, lookFrom.z - sg.position.z); scene.add(sg);
  }
  const tpl = {}; const pets = []; let money = 0, ticking = false, lastTick = 0, visible = true;
  const label = (lines) => {
    const d = document.createElement('div');
    d.style.cssText = `position:fixed;left:0;top:0;pointer-events:none;font-family:"Lilita One",sans-serif;text-align:center;line-height:1.05;white-space:nowrap;z-index:3;opacity:0;color:#fff;${OUTLINE}`;
    d.innerHTML = lines.map(([tx, css]) => `<div style="${css}">${tx}</div>`).join(''); document.body.appendChild(d); return d;
  };
  return {
    root, pets, get money() { return money; },
    // a pet stands in a slot and walks slowly inside the pen; its rate ticks from `now`
    addPet(kind, { name, size, rate }, now, slot = 1, { walk = true, fit = 1 } = {}) {
      const key = 'animal_' + kind; tpl[kind] ||= buildTemplate(A[key]);
      const sp = slots[slot];
      const a = new Animal(kind, tpl[kind], { x: sp.x, z: sp.z, zone: { x: sp.x, z: sp.z, rx: 0.3, rz: 0.08 } }, rng, {});
      a.sp = { speed: 0.35, stride: a.sp.stride };           // a slow amble
      root.add(a.group);
      const el = label([[name, 'font-size:4.2vh;color:#fff'], [size, 'font-size:3.5vh;color:#a9d8ff'], [`$${rate}/s`, 'font-size:4.0vh;color:#49e34a']]);
      pets.push({ a, el, rate, born: now, walk, fit });
      if (!ticking) { ticking = true; lastTick = -1; }
    },
    setVisible(v) { visible = v; },
    update(now, camera, dt, rect = null) {
      for (const p of pets) {
        const t = now - p.born, pop = t < 0.3 ? 0.4 + 0.6 * (1 - Math.pow(1 - t / 0.3, 3)) + 0.1 * Math.sin(t / 0.3 * Math.PI) : 1;
        if (t > 0) p.a.update(dt);
        p.a.group.scale.setScalar(pop * p.fit);
        const wp = new THREE.Vector3(); p.a.group.getWorldPosition(wp); wp.y += p.a.height + 0.4;
        const q = wp.project(camera); p.el.style.opacity = visible && t > 0.2 && q.z < 1 ? '1' : '0';
        const rx = rect ? rect.x : 0, ry = rect ? rect.y : 0, rw = rect ? rect.w : innerWidth, rh = rect ? rect.h : innerHeight, sc = rect ? Math.max(0.45, rect.w / innerWidth * 2.4) : 1;
        p.el.style.transform = `translate(${rx + (q.x * 0.5 + 0.5) * rw}px,${ry + (-q.y * 0.5 + 0.5) * rh}px) translate(-50%,-50%) scale(${sc})`;
      }
      if (ticking && lastTick < 0) lastTick = now;       // the clock of the rates starts at the first look at the pen
      if (ticking) { while (now - lastTick >= 1 - 1e-9) { lastTick += 1; for (const p of pets) money += p.rate; setHud({ money }); } }
    },
  };
}
