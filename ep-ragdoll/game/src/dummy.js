// DR-01, the crash-test dummy (ours). A THREE.Bone skeleton built in code (the bone names are painted-ronin's / the Unreal mannequin's,
// so ragdoll.js's LIMBS table maps onto it); rigid part meshes are children of bones (Roblox's own body is rigid parts too).
// Before the kick the bones are posed by this file's procedural idle + flinch (the Motor6Ds: stiff, no physics bodies); at the kick
// ragdoll.js builds the Jolt bodies from the current pose and from then on the bones follow the bodies.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { LIMBS, restPose } from './ragdoll.js';

export const COLORS = { body: 0xEFE8D8, graphite: 0x2B2F36, yellow: 0xF2C230, black: 0x111111 };

function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
// black-and-yellow quadrant target (the crash-test dummy's calibration mark)
function targetTexture() {
  return canvasTex(256, 256, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.beginPath(); g.arc(128, 128, 124, 0, Math.PI * 2); g.fillStyle = '#EFE8D8'; g.fill();
    g.save(); g.beginPath(); g.arc(128, 128, 108, 0, Math.PI * 2); g.clip();
    g.fillStyle = '#F2C230'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#111'; g.fillRect(0, 0, 128, 128); g.fillRect(128, 128, 128, 128);
    g.restore();
    g.lineWidth = 7; g.strokeStyle = '#111'; g.beginPath(); g.arc(128, 128, 108, 0, Math.PI * 2); g.stroke();
  });
}
function stencilTexture() {
  return canvasTex(512, 256, (g, w, h) => {
    g.clearRect(0, 0, w, h); g.fillStyle = '#15171a'; g.font = '900 150px "Arial Black", Impact, sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('DR-01', w / 2, h / 2 + 6);
    g.fillStyle = 'rgba(239,232,216,0.9)';   // stencil bridges
    g.fillRect(0, h / 2 - 3, w, 5);
  });
}
// a tapered limb segment (Lathe, rounded ends) from `from` to `to` in the bone's own frame, shortened by `gap` at each end so the joint shows
function segment(from, to, r0, r1, mat, gap = 0.024, bulge = 0) {
  const dirV = to.clone().sub(from), len = dirV.length(), dir = dirV.clone().normalize();
  const L = len - gap * 2, pts = [], n = 6, c0 = r0 * 0.65, c1 = r1 * 0.65;
  pts.push(new THREE.Vector2(0.0001, 0));
  for (let k = 1; k <= n; k++) { const a = k / n * Math.PI / 2; pts.push(new THREE.Vector2(r0 * Math.sin(a), c0 * (1 - Math.cos(a)))); }
  const mid = 5; for (let k = 1; k < mid; k++) { const t = k / mid; pts.push(new THREE.Vector2(r0 + (r1 - r0) * t + bulge * Math.sin(Math.PI * t), c0 + (L - c0 - c1) * t)); }
  for (let k = 0; k <= n; k++) { const a = k / n * Math.PI / 2; pts.push(new THREE.Vector2(r1 * Math.cos(a), L - c1 + c1 * Math.sin(a))); }
  const m = new THREE.Mesh(new THREE.LatheGeometry(pts, 24), mat);
  m.position.copy(from).addScaledVector(dir, gap); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
  m.castShadow = true; return m;
}

export function createDummy() {
  const root = new THREE.Group(); root.name = 'dummy';
  const bones = {};
  const mk = (name, parent, x, y, z) => { const b = new THREE.Bone(); b.name = name; b.position.set(x, y, z); (parent || root).add(b); bones[name] = b; return b; };
  // ---- the skeleton, bind pose (all rotations identity, 1.77 m: ankles 0.055, knees 0.455, hips 0.885, neck 1.485)
  mk('pelvis', null, 0, 0.885, 0); mk('spine_02', bones.pelvis, 0, 0.14, 0); mk('neck_01', bones.spine_02, 0, 0.46, 0); mk('Head', bones.neck_01, 0, 0, 0);
  for (const [s, k] of [['l', 1], ['r', -1]]) {
    mk('upperarm_' + s, bones.spine_02, 0.2 * k, 0.40, 0); mk('lowerarm_' + s, bones['upperarm_' + s], 0.05 * k, -0.29, 0); mk('hand_' + s, bones['lowerarm_' + s], 0.04 * k, -0.26, 0);
    mk('thigh_' + s, bones.pelvis, 0.1 * k, 0, 0); mk('calf_' + s, bones['thigh_' + s], 0, -0.43, 0); mk('foot_' + s, bones['calf_' + s], 0, -0.40, 0);
  }
  const skeleton = new THREE.Skeleton(Object.values(bones));
  root.updateMatrixWorld(true);

  // ---- materials (names in userData.mat for B's dressing, though the dummy is finished here)
  const mBody = new THREE.MeshPhysicalMaterial({ color: COLORS.body, roughness: 0.45, metalness: 0, clearcoat: 0.3, clearcoatRoughness: 0.4 }); mBody.userData.mat = 'dummyBody';
  const mJoint = new THREE.MeshStandardMaterial({ color: COLORS.graphite, roughness: 0.55, metalness: 0.25 }); mJoint.userData.mat = 'dummyJoint';
  const tTarget = targetTexture(), tStencil = stencilTexture();
  const decal = (map, w, h) => { const m = new THREE.MeshStandardMaterial({ map, transparent: true, roughness: 0.5, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, depthWrite: false }); m.userData.mat = 'dummyDecal'; return m; };
  const mTarget = decal(tTarget), mStencil = decal(tStencil);
  const mEye = new THREE.MeshBasicMaterial({ color: 0x0c0d10, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }); mEye.userData.mat = 'dummyEye';
  const bodyMats = [mBody, mJoint, mTarget, mStencil, mEye];
  const add = (bone, mesh, name) => { mesh.name = name; mesh.castShadow = true; mesh.userData.part = bone.name; bones[bone.name ? bone.name : bone].add(mesh); return mesh; };
  const addTo = (boneName, mesh, name) => { mesh.name = name; mesh.userData.part = boneName; bones[boneName].add(mesh); return mesh; };
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const disc = (boneName, r, h, axis) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 24), mJoint); if (axis === 'x') m.rotation.z = Math.PI / 2; m.castShadow = true; return addTo(boneName, m, 'joint_' + boneName); };
  const rb = (w, h, d, r, mat) => { const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 5, r), mat); m.castShadow = true; return m; };

  // pelvis, spine, chest
  const pelvis = addTo('pelvis', rb(0.30, 0.17, 0.21, 0.05, mBody), 'pelvis'); pelvis.position.set(0, 0.035, 0);
  const spine = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.16, 20), mJoint); spine.position.set(0, 0.075, 0); spine.castShadow = true; addTo('pelvis', spine, 'spine');
  const chest = addTo('spine_02', rb(0.37, 0.36, 0.225, 0.08, mBody), 'chest'); chest.position.set(0, 0.255, 0);
  const abd = addTo('spine_02', rb(0.30, 0.10, 0.19, 0.04, mBody), 'abdomen'); abd.position.set(0, 0.04, 0);
  const sten = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.11), mStencil); sten.position.set(0, 0.27, 0.1135); addTo('spine_02', sten, 'stencil_DR01');
  // head: an ellipsoid, a graphite neck ring, two painted eyes, the target on each side
  const head = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 28), mBody); head.scale.set(0.10, 0.118, 0.11); head.position.set(0, 0.118, 0); head.castShadow = true; addTo('Head', head, 'head');
  disc('neck_01', 0.062, 0.03, 'y').position.set(0, 0.0, 0);
  for (const k of [1, -1]) {
    const eye = new THREE.Mesh(new THREE.CircleGeometry(1, 20), mEye); eye.scale.set(0.0125, 0.021, 1); eye.position.set(0.038 * k, 0.128, 0.1045); eye.rotation.y = 0.42 * k; addTo('Head', eye, 'eye');
    const t = new THREE.Mesh(new THREE.CircleGeometry(0.047, 32), mTarget); t.position.set(0.1015 * k, 0.1, -0.005); t.rotation.y = Math.PI / 2 * k; addTo('Head', t, 'target_head');
    const ht = new THREE.Mesh(new THREE.CircleGeometry(0.045, 32), mTarget); ht.position.set(0.1525 * k, 0.04, 0); ht.rotation.y = Math.PI / 2 * k; addTo('pelvis', ht, 'target_hip');
  }
  // limbs, joint discs, mitten hands, boots
  for (const s of ['l', 'r']) {
    const k = s === 'l' ? 1 : -1;
    addTo('upperarm_' + s, segment(V(0, 0, 0), bones['lowerarm_' + s].position, 0.052, 0.042, mBody), 'upperarm');
    addTo('lowerarm_' + s, segment(V(0, 0, 0), bones['hand_' + s].position, 0.042, 0.034, mBody), 'forearm');
    addTo('thigh_' + s, segment(V(0, 0, 0), bones['calf_' + s].position, 0.088, 0.066, mBody, 0.026), 'thigh');
    addTo('calf_' + s, segment(V(0, 0, 0), bones['foot_' + s].position, 0.064, 0.044, mBody, 0.026, 0.008), 'shin');
    disc('upperarm_' + s, 0.058, 0.034, 'x'); disc('lowerarm_' + s, 0.046, 0.032, 'x'); disc('hand_' + s, 0.038, 0.03, 'x');
    disc('thigh_' + s, 0.07, 0.034, 'x'); disc('calf_' + s, 0.062, 0.034, 'x'); disc('foot_' + s, 0.05, 0.03, 'x');
    const mitt = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), mBody); mitt.scale.set(0.04, 0.072, 0.052); mitt.position.set(0.004 * k, -0.07, 0.004); mitt.castShadow = true; addTo('hand_' + s, mitt, 'hand');
    const boot = rb(0.115, 0.115, 0.27, 0.045, mBody); boot.position.set(0, -0.0, 0.06); addTo('foot_' + s, boot, 'boot');
    const sole = rb(0.12, 0.03, 0.28, 0.012, mJoint); sole.position.set(0, -0.052, 0.062); addTo('foot_' + s, sole, 'sole');
  }

  const bind = Object.values(bones).map((b) => ({ b, p: b.position.clone(), q: b.quaternion.clone() }));
  root.updateMatrixWorld(true);
  const rest = restPose({ root, bones });
  const person = { root, bones, skeleton, rest, mixer: { stopAllAction() {} }, dead: false, bodyMats };

  // ---- the procedural animation: channels are Euler angles per bone
  const hipY = (a, b) => 0.055 + 0.40 * Math.cos(b - a) + 0.43 * Math.cos(a);
  const idleChannels = (t) => {
    const br = Math.sin(t * 2 * Math.PI / 3.4), sh = Math.sin(t * 0.9), lk = Math.sin(t * 0.55) * 0.55 + Math.sin(t * 1.3 + 1) * 0.2;
    const fid = Math.max(0, Math.sin(t * 1.7)) ** 3;   // a hand comes up and goes back down
    // faces the camera; every few seconds it glances back over its shoulder at the stairs (the dummy's own -x side: the stairs are behind and slightly to that side)
    const gl = Math.min(1, Math.max(0, Math.sin(t * 0.95 - 0.4) * 2.2 - 0.6)), glE = gl * gl * (3 - 2 * gl);
    return {
      pelvis: [0, 0.04 * sh, 0.03 * sh], spine_02: [0.018 * br, -0.03 * sh, -0.02 * sh], neck_01: [0.02 * Math.sin(t * 1.1), 0.12 * lk - 0.75 * glE, 0],
      Head: [0.06 * Math.sin(t * 0.8 + 0.5), 0.2 * lk - 0.7 * glE, 0.03 * Math.sin(t * 0.6)],
      upperarm_l: [0.04 * br - 0.25 * fid, 0, 0.1 + 0.02 * br], lowerarm_l: [-0.12 - 1.1 * fid, 0, 0], hand_l: [0.04 * Math.sin(t * 2.3), 0, 0],
      upperarm_r: [-0.03 * br, 0, -0.1 - 0.02 * br], lowerarm_r: [-0.14, 0, 0], hand_r: [0.04 * Math.sin(t * 2.0 + 1), 0, 0],
      thigh_l: [-0.02 * sh, 0, 0.02], calf_l: [0.03 + 0.02 * sh, 0, 0], foot_l: [-0.01, 0, 0],
      thigh_r: [-0.02 + 0.02 * sh, 0, -0.02], calf_r: [0.03, 0, 0], foot_r: [-0.01, 0, 0],
    };
  };
  const A = 0.45, B = 0.9;   // flinch knee: the thigh forward 26 degrees, the calf back 52
  const flinchChannels = {
    pelvis: [0, 0, 0], spine_02: [0.30, 0, 0], neck_01: [0.15, -0.65, 0], Head: [0.25, -0.6, 0],   // the flinch looks at the button (the dummy's -x side)
    upperarm_l: [-1.15, 0, 0.12], lowerarm_l: [-1.55, 0, 0], hand_l: [0, 0, 0], upperarm_r: [-1.15, 0, -0.12], lowerarm_r: [-1.55, 0, 0], hand_r: [0, 0, 0],
    thigh_l: [-A, 0, 0.05], calf_l: [B, 0, 0], foot_l: [A - B, 0, 0], thigh_r: [-A, 0, -0.05], calf_r: [B, 0, 0], foot_r: [A - B, 0, 0],
  };
  const ease = (p) => 1 - Math.pow(1 - Math.min(1, Math.max(0, p)), 3);
  // mode 'idle' | 'flinch' (p 0..1); t the world clock
  person.animate = (t, mode = 'idle', p = 0) => {
    const idle = idleChannels(t), e = mode === 'flinch' ? ease(p) : 0;
    for (const name in idle) {
      const a = idle[name], f = flinchChannels[name];
      bones[name].rotation.set(a[0] + (f[0] - a[0]) * e, a[1] + (f[1] - a[1]) * e, a[2] + (f[2] - a[2]) * e);
    }
    const th = bones.thigh_l.rotation.x * -1, cb = bones.calf_l.rotation.x;
    bones.pelvis.position.set(0.012 * Math.sin(t * 0.9) * (1 - e), hipY(th, cb), 0);
    root.updateMatrixWorld(true);
  };
  person.resetPose = () => { for (const { b, p, q } of bind) { b.position.copy(p); b.quaternion.copy(q); } person.dead = false; root.updateMatrixWorld(true); };
  person.setGhost = (o) => { for (const m of [mBody, mJoint]) { m.transparent = o < 1; m.opacity = o; m.depthWrite = o >= 1; m.needsUpdate = true; } for (const m of [mTarget, mStencil]) m.opacity = o; };

  // ---- JOINT VIEW (DESIGN section 7), legible at a 950 px reel column: a LOCKED white cube (10 cm) at every joint before the kick; at the kick a
  // yellow ball with the swing cone drawn FILLED and translucent, the twist fan in orange and the hinge arc as a filled sector, all at the true
  // limits, edged with thick tube lines (the vendored three addons carry no Line2, so the lines are thin tubes). Attached to each joint's
  // PARENT bone, in the rest frame.
  const jv = new THREE.Group(); jv.name = 'jointView'; jv.visible = false; root.add(jv);
  const fill = (c, o) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, side: THREE.DoubleSide, depthTest: false, depthWrite: false });
  const solid = (c) => new THREE.MeshBasicMaterial({ color: c, depthTest: false });
  const mCone = fill(0xffd21a, 0.30), mTwist = fill(0xff8a1a, 0.42), mHinge = fill(0xffd21a, 0.38), mEdge = solid(0xffe14a), mEdgeTw = solid(0xff9a2a);
  const cubeMat = solid(0xffffff), ballMat = solid(0xffd21a);
  const markers = [];
  const TUBE = 0.0065;
  const fanMesh = (apex, pts, material, closed) => {   // a triangle fan from the apex over the points
    const pos = []; const n = pts.length;
    for (let k = 0; k < (closed ? n : n - 1); k++) { const a = pts[k], b2 = pts[(k + 1) % n]; pos.push(apex.x, apex.y, apex.z, a.x, a.y, a.z, b2.x, b2.y, b2.z); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); const m = new THREE.Mesh(g, material); m.renderOrder = 998; return m;
  };
  const tubeLine = (pts, material, closed) => { const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, closed, 'catmullrom', 0.0), pts.length * 2, TUBE, 6, closed), material); m.renderOrder = 999; return m; };
  const segTube = (a, b2, material) => { const d = b2.clone().sub(a), m = new THREE.Mesh(new THREE.CylinderGeometry(TUBE, TUBE, d.length(), 6), material); m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); m.renderOrder = 999; return m; };
  const R = 0.2;
  LIMBS.forEach((L, i) => {
    if (L.parent < 0) return;
    const parentBone = bones[LIMBS[L.parent].bone], childBone = bones[L.bone];
    const g = new THREE.Group(); g.position.copy(parentBone.worldToLocal(childBone.getWorldPosition(new THREE.Vector3()))); g.name = 'joint_view_' + L.name; parentBone.add(g);
    const cube = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.10, 0.10), cubeMat); cube.renderOrder = 1000; g.add(cube);
    const loose = new THREE.Group(); loose.visible = false; g.add(loose);
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.058, 18, 12), ballMat); ball.renderOrder = 1000; loose.add(ball);
    const t = rest[L.name].dir.clone(); const j = L.joint, O = new THREE.Vector3();
    if (j.hinge) {
      const h = rest[L.name].hinge.clone(), arc = [];
      for (let a = j.hinge[0]; a <= j.hinge[1] + 0.01; a += 5) arc.push(t.clone().applyAxisAngle(h, a * Math.PI / 180).multiplyScalar(R));
      loose.add(fanMesh(O, arc, mHinge, false)); loose.add(tubeLine(arc, mEdge, false));
      loose.add(segTube(O, arc[0], mEdge)); loose.add(segTube(O, arc[arc.length - 1], mEdge));
    } else {
      const pl = new THREE.Vector3(0, 0, 1).addScaledVector(t, -t.z).normalize(), nm = t.clone().cross(pl).normalize();
      const ring = [];
      for (let k = 0; k < 40; k++) {
        const f = k / 40 * Math.PI * 2, x = Math.sin(j.swing[1] * Math.PI / 180) * Math.cos(f), y = Math.sin(j.swing[0] * Math.PI / 180) * Math.sin(f), z = Math.sqrt(Math.max(0, 1 - x * x - y * y));
        ring.push(t.clone().multiplyScalar(z).addScaledVector(pl, x).addScaledVector(nm, y).multiplyScalar(R));
      }
      loose.add(fanMesh(O, ring, mCone, true)); loose.add(tubeLine(ring, mEdge, true));
      for (let k = 0; k < 4; k++) loose.add(segTube(O, ring[k * 10], mEdge));
      const fan = [], r2 = R * 0.6, ref = pl.clone();
      for (let a = -j.twist; a <= j.twist + 0.01; a += 5) fan.push(ref.clone().applyAxisAngle(t, a * Math.PI / 180).multiplyScalar(r2));
      loose.add(fanMesh(O, fan, mTwist, false)); loose.add(tubeLine(fan, mEdgeTw, false));
    }
    markers.push({ cube, loose });
  });
  person.jointView = {
    group: jv,
    set(on) { jv.visible = on; for (const m of markers) { m.cube.parent.visible = on; } person.setGhost(on ? 0.6 : 1); },
    loosen(isLoose) { for (const m of markers) { m.cube.visible = !isLoose; m.loose.visible = isLoose; } },
  };
  person.jointView.set(false);
  person.animate(0, 'idle', 0);
  return person;
}
