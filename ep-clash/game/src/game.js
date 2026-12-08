// STILTWATER RAID: the orchestrator. The sim runs in a fixed 20 Hz accumulator (imported untouched from ../../sim); the render interpolates
// prev -> curr; every effect is driven by a sim EVENT. A manual clock (window.__advance(n)) steps a fixed 1/60 s per frame for deterministic capture.
import * as THREE from 'three';
import { createSim } from '../../sim/sim.js';
import { RULES } from '../../sim/rules.js';
import base from '../../sim/base.json';
import { FEEL, fr } from './feel.js';
import { loadModels, models, mergeParts, p3 } from './assets.js';
import { U, litMaterial } from './materials.js';
import { buildTerrain, groundGeometry, makeWater, distanceTexture } from './terrain.js';
import { buildDecor } from './decor.js';
import { Buildings, Walls } from './buildings.js';
import { Raiders } from './raiders.js';
import { FX, Projectiles } from './fx.js';
import { CameraRig } from './camera.js';
import { Input } from './input.js';
import { Margin } from './margin.js';
import { Hud, fmt } from './hud.js';
import * as sound from './sound.js';
import { Assembler } from './assemble.js';
import { DebugPaths } from './debug.js';
import { layoutOf, applyLayout, hashLayout } from './layout.js';
import { Harbour } from './harbour.js';
import { RaidRecorder, makeRaidRow, RaidsPanel, HarboursPanel } from './raids.js';

// what a refused tap says on screen (the reason is the sim's own word): the player is told, never left guessing why nothing landed
const REFUSAL_SAYS = { island: 'Land on the SAND ring, not inland', margin: 'Too close to a building', water: 'Land on the SAND, not the water', bounds: 'Land on the SAND ring', army: 'None left: pick another raider' };
const TICK = 1 / RULES.hz, TYPES = ['brute', 'slinger', 'bulwark', 'breacher'];
const replayFiles = import.meta.glob('../../sim/replays/*.json', { eager: true, import: 'default' });
export const getReplay = (n) => replayFiles[`../../sim/replays/${n}.json`];
export const BASE = base;

export class Game {
  static async create(opts) { const g = new Game(opts); await g.init(); return g; }
  constructor(o) {
    this.o = { w: innerWidth, h: innerHeight, seed: 1, manual: false, hud: true, touch: matchMedia('(pointer: coarse)').matches, cam: 'wide', ...o };
    this.time = 0; this.acc = 0; this.frameNo = 0; this.selected = 'brute'; this.started = !this.o.touch || !this.o.hud; this.deferred = []; this.painted = false; this.over = false; this.resultsShown = false;
    this.camMode = this.o.cam; this.camHold = 0;
    this.baseOrig = BASE; this.base = this.o.base || BASE; this.mode = 'raid'; this.speed = 1; this.harbourCtx = null; this.store = this.o.store || null;
  }
  async init() {
    const o = this.o; const base = this.base;
    const canvas = o.canvas; const r = this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: !!o.preserve });
    const dpr = o.pixelRatio ?? Math.min(devicePixelRatio || 1, FEEL.perf.maxPixelRatio); r.setPixelRatio(dpr); r.setSize(o.w, o.h, o.fixedSize ?? false);
    r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = FEEL.light.exposure;
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.shadowMap.autoUpdate = false;
    this.scene = new THREE.Scene(); this.scene.background = new THREE.Color(0x1F6F73);
    await loadModels();
    const L = FEEL.light; const hemi = new THREE.HemisphereLight(L.hemiSky, L.hemiGround, L.hemiI); this.scene.add(hemi);
    const sunDir = new THREE.Vector3(-Math.cos(L.sunAzi * Math.PI / 180), 0, Math.sin(L.sunAzi * Math.PI / 180)).multiplyScalar(Math.cos(L.sunElev * Math.PI / 180)); sunDir.y = Math.sin(L.sunElev * Math.PI / 180);
    const sun = this.sun = new THREE.DirectionalLight(L.sun, L.sunI); sun.castShadow = true; const sm = o.touch ? FEEL.perf.shadowTouch : FEEL.perf.shadowDesktop; sun.shadow.mapSize.set(sm, sm); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.04;
    sun.position.set(20, 0, 20).addScaledVector(sunDir, 90); sun.target.position.set(20, 0, 20); const s = 31; Object.assign(sun.shadow.camera, { left: -s, right: s, top: s, bottom: -s, near: 5, far: 200 }); sun.shadow.camera.updateProjectionMatrix(); this.scene.add(sun, sun.target);
    this.rules = RULES;
    this.T = buildTerrain(base);
    const gm = new THREE.Mesh(groundGeometry(this.T), new THREE.MeshLambertMaterial({ vertexColors: true })); gm.receiveShadow = true; this.scene.add(gm); this.ground = gm;
    const decor = buildDecor(base, this.T);
    const dm = new THREE.Mesh(decor.geometry, litMaterial()); dm.castShadow = true; dm.receiveShadow = true; this.scene.add(dm); this.decorMesh = dm;
    this.water = makeWater(this.T, decor.dockRings); this.scene.add(this.water);
    this.buildings = new Buildings(this.scene, base, this.T.groundH); this.walls = new Walls(this.scene, base, this.T.groundH);
    this.raiders = new Raiders(this.scene, r); this.raiders.groundH = this.T.groundH;
    this.fx = new FX(this.scene, null); this.fx.groundH = this.T.groundH;
    this.proj = new Projectiles(this.scene, this.fx.tex, this.buildings, this.T.groundH); this.proj.fx = this.fx;
    this.margin = new Margin(this.scene, base, RULES);
    this._ambient();
    this.rig = new CameraRig(o.w / o.h); this.fx.camera = this.rig.cam;
    this.newSim();
    if (o.debug) this.dbg = new DebugPaths(this.scene, base);
    if (o.assemble) this.assembler = new Assembler(this);
    if (o.hud) { this.hud = new Hud(this); this.hud.setPortraits(this._portraits()); this.hud.setSelected(this.selected); this.hud.setArmy(this.curr.army); this.hud.showStart(!this.started); this.input = new Input(canvas, this); this.harbour = new Harbour(this, layoutOf(this.base)); this.harbourUi(); }
    if (o.replay && !o.assemble) this.loadReplay(o.replay);
    this.resize(o.w, o.h); if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => this.refit());
    if (o.hud && !this.o.touch && !o.replay) this.hud.showHint(true);
    this.trayAt = o.manual ? 0 : 1.4; this.trayShown = false;
    if (o.hud && o.manual) { this.hud.showTray(true, true); }
  }
  newSim() {
    this.sim = createSim({ base: this.base, rules: RULES, seed: this.o.seed, debug: !!this.o.debug });
    this.prev = this.curr = this.sim.snapshot(); this.acc = 0; this.over = false; this.resultsShown = false; this.endEv = null; this.finalDone = false; this.pending = []; this.spent = 0; this.rec = new RaidRecorder();
  }
  _portraits() {
    const out = {}; const r = this.renderer; const S = 160; const rt = new THREE.WebGLRenderTarget(S, S, { colorSpace: THREE.SRGBColorSpace }); const sc = new THREE.Scene(); sc.add(new THREE.HemisphereLight(0xCFE8E4, 0x9B8462, 1.7)); const dl = new THREE.DirectionalLight(0xFFE2B8, 1.7); dl.position.set(-3, 5, 4); sc.add(dl);
    const cam = new THREE.OrthographicCamera(-0.62, 0.62, 0.82, -0.42, 0.1, 20); const buf = new Uint8Array(S * S * 4); const cv = document.createElement('canvas'); cv.width = cv.height = S; const cx = cv.getContext('2d'); const img = cx.createImageData(S, S);
    for (const t of TYPES) { const m = models[t]; const geom = mergeParts(m.parts); geom.deleteAttribute('emis'); const mesh = new THREE.Mesh(geom, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true })); const bb = geom.boundingBox; const c = bb.getCenter(new THREE.Vector3());
      mesh.rotation.y = -0.9; sc.add(mesh); const hh = (bb.max.y - bb.min.y); const k = 0.95 / Math.max(hh, (bb.max.x - bb.min.x) * 0.9); mesh.scale.setScalar(k); mesh.position.set(-c.x * k, -bb.min.y * k + 0.0, -c.z * k); mesh.updateMatrixWorld();
      cam.position.set(0, 0.6, 6); cam.lookAt(0, 0.4, 0);
      const oldRT = r.getRenderTarget(), ca = r.getClearAlpha(); const cc = new THREE.Color(); r.getClearColor(cc); r.setClearColor(0x000000, 0); r.setRenderTarget(rt); r.clear(); r.render(sc, cam); r.readRenderTargetPixels(rt, 0, 0, S, S, buf); r.setRenderTarget(oldRT); r.setClearColor(cc, ca);
      for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const a = ((S - 1 - y) * S + x) * 4, b = (y * S + x) * 4; img.data[b] = buf[a]; img.data[b + 1] = buf[a + 1]; img.data[b + 2] = buf[a + 2]; img.data[b + 3] = buf[a + 3]; }
      cx.putImageData(img, 0, 0); out[t] = cv.toDataURL('image/png'); sc.remove(mesh); geom.dispose(); }
    rt.dispose(); return out;
  }
  // gulls, the two rowboats, chimney smoke: the village is alive before any tap
  _ambient() {
    const bm = models.rowboat; this.boats = [];
    for (const [x, z, ry] of [[15.9, 39.9, 0.55], [21.3, 40.9, -0.35]]) { const m = new THREE.Mesh(mergeParts(bm.parts), litMaterial()); m.castShadow = true; m.receiveShadow = true; m.position.set(x, this.T.WL, z); m.rotation.y = ry; this.scene.add(m); this.boats.push({ m, x, z, ry, ph: x }); }
    const gg = this._gullGeom(); this.gulls = []; const gm = litMaterial(); gm.side = THREE.DoubleSide;
    for (const [rad, sp, alt, ph] of [[8, 0.33, 8.2, 0], [11.5, -0.26, 9.6, 2.2]]) { const m = new THREE.Mesh(gg, gm); m.frustumCulled = false; this.scene.add(m); this.gulls.push({ m, rad, sp, alt, ph }); }
    for (const o of this.buildings.list) if (o.smokeAt && (o.model === 'hearth' || o.model === 'smokehouse')) o.chimneyPs = this.fx.chimney(new THREE.Vector3(o.cx + o.smokeAt.x, o.y0 + o.smokeAt.y + 0.1, o.cz + o.smokeAt.z), o.model === 'hearth' ? 1.25 : 1);
  }
  _gullGeom() {
    const pos = [], col = [], wave = [], bone = new THREE.Color(0xF2ECDD), tip = new THREE.Color(0x5C5F66), dark = new THREE.Color(0xB8AE98);
    const tri = (a, b, c, ca, cb, cc, wa, wb, wc) => { for (const [p, cl, w] of [[a, ca, wa], [b, cb, wb], [c, cc, wc]]) { pos.push(...p); col.push(cl.r, cl.g, cl.b); wave.push(...w); } };
    const z = [0, 0, 0], fl = (zz) => [0, Math.abs(zz) * 0.5, 0];
    for (const sgn of [-1, 1]) { tri([0.1, 0, sgn * 0.06], [-0.15, 0, sgn * 0.5], [-0.32, 0, sgn * 0.06], bone, tip, bone, z, fl(0.5), z); tri([0.1, 0, sgn * 0.06], [-0.1, 0, sgn * 0.62], [-0.15, 0, sgn * 0.5], bone, tip, tip, z, fl(0.62), fl(0.5)); }
    const body = (x0, x1, w) => { tri([x1, 0.02, 0], [x0, 0.06, w], [x0, 0.06, -w], bone, bone, bone, z, z, z); tri([x1, 0.02, 0], [x0, -0.05, -w], [x0, -0.05, w], dark, dark, dark, z, z, z); tri([x0, 0.06, w], [x0, -0.05, w], [x0, -0.05, -w], bone, dark, dark, z, z, z); tri([x0, 0.06, w], [x0, -0.05, -w], [x0, 0.06, -w], bone, dark, bone, z, z, z); };
    body(-0.3, 0.22, 0.07); tri([-0.3, 0.03, 0], [-0.55, 0.02, 0.07], [-0.55, 0.02, -0.07], bone, bone, bone, z, z, z);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('wave', new THREE.Float32BufferAttribute(wave, 3)); g.setAttribute('emis', new THREE.Float32BufferAttribute(new Float32Array(pos.length), 3)); g.computeVertexNormals(); g.scale(0.5, 0.5, 0.5); return g;
  }
  // ---------------------------------------------------------------------------------------------------- replays
  loadReplay(name) { const r = typeof name === 'string' ? getReplay(name) : name; if (!r) throw new Error('no replay ' + name); this.replay = { list: r.deploys.map((d, i) => ({ ...d, i })).sort((a, b) => a.t - b.t || a.i - b.i), k: 0, retreatAt: r.retreatAt ?? null, seed: r.seed, name: r.name }; this.o.seed = r.seed ?? 1; this.newSim(); this.fullReset(); this.started = true; if (this.hud) { this.hud.showStart(false); this.hud.showHint(false); this.hud.hintT = 0; } }
  userGesture() { if (!this.firstGesture) { this.firstGesture = true; sound.startSound(); } if (!this.started && this.mode === 'raid') { this.started = true; this.hud && this.hud.showStart(false); this.hud && this.hud.setStars([false, false, false]); sound.play('tap'); } }
  // ---------------------------------------------------------------------------------------------------- player actions
  selectType(t) { this.selected = t; this.hud && this.hud.setSelected(t); sound.play('tap'); }
  tryDeploy(x, z, opts = {}) {
    if (!this.started || this.over || this.replay || this.mode !== 'raid') return;
    const r = this.rec.deploy(this.sim, this.selected, x, z, opts);
    if (!r.ok) { this.refusal(r.reason, x, z); return r; }
    this.spent += r.count; if (this.hud) { this.hud.setArmy(this.sim.snapshot().army); this.hud.fadeHint(); } return r;
  }
  refusal(reason, x, z) { this.margin.show(this.curr); if (this.hud) this.hud.say(REFUSAL_SAYS[reason] || REFUSAL_SAYS.island); this.fx.ring(x, z, 1.3, FEEL.refusal.ripple, 0xB4532A, 0.95, 0.15, this.T.groundH(x, z)); sound.play('refuse'); }
  retreat() { if (this.over) return; this.rec.retreat(this.sim); }
  again() { this.fullReset(); }
  fullReset() { this.newSim(); this.buildings.reset(); this.walls.reset(); this.raiders.reset(); this.fx.reset(); for (const o of this.buildings.list) this.fx.setDamage(o.id, new THREE.Vector3(0, -50, 0), 0, 0);
    if (this.replay) { this.replay.k = 0; } if (this.hud) { this.hud.hideResults(); this.hud.setPct(0); this.hud.setStars([false, false, false]); this.hud.setArmy(this.curr.army); this.hud.showTray(true); } this.shadowKick = true; }
  // READ-ONLY: the screen point (CSS px) of the landable sand nearest a world point that is really visible (the canvas is on top of it and no button is within a finger's reach of it); the player walk taps with it
  visibleSandNear(wx, wz) { const el = this.renderer.domElement, r = el.getBoundingClientRect(), snap = this.sim.snapshot(), M = RULES.deploy.margin + 0.3;
    for (let d = 0; d <= 16; d += 0.5) for (let k = 0; k < (d === 0 ? 1 : 24); k++) { const a = k / 24 * Math.PI * 2, x = wx + d * Math.cos(a), z = wz + d * Math.sin(a), tx = Math.floor(x), tz = Math.floor(z);
      if (tx < 0 || tz < 0 || tx >= this.base.size || tz >= this.base.size || this.base.terrain[tz][tx] !== '.') continue; if (snap.buildings.some((b) => b.alive && Math.hypot(Math.max(b.x - x, 0, x - (b.x + b.w)), Math.max(b.z - z, 0, z - (b.z + b.h))) < M)) continue;
      const v = new THREE.Vector3(x, 0.1, z).project(this.rig.cam), sx = r.left + (v.x + 1) / 2 * r.width, sy = r.top + (1 - v.y) / 2 * r.height; if (sx < 6 || sy < 6 || sx > r.width - 6 || sy > r.height - 6) continue;
      if ([[0, 0], [26, 0], [-26, 0], [0, 26], [0, -26], [18, 18], [-18, 18], [18, -18], [-18, -18]].every(([ox, oy]) => document.elementFromPoint(sx + ox, sy + oy) === el)) return { x: sx, y: sy }; }   // a finger snaps to a button within ~26 px, so the point keeps that clear of every button
    return null; }
  camUser() { this.camMode = 'user'; }
  // ---------------------------------------------------------------------------------------------------- sim stepping and events
  stepSim() {
    const sim = this.sim;
    if (this.replay) { const R = this.replay; while (R.k < R.list.length && R.list[R.k].t <= sim.tick) { const d = R.list[R.k++]; sim.deploy(d.type, d.x, d.z, d.count == null ? {} : { count: d.count }); } if (R.retreatAt != null && sim.tick >= R.retreatAt) sim.retreat(); }
    const evs = sim.step(); this.prev = this.curr; this.curr = sim.snapshot();
    for (const e of evs) this.onEvent(e);
    if (sim.phase === 'over' && !this.finalDone) { this.finalDone = true; if (this.replay) { for (const e of sim.step()) this.onEvent(e); this.curr = sim.snapshot(); } this.finish(); }
  }
  finish() { this.over = true; this.hash = this.sim.hash(); this.result = { hash: this.hash, stars: this.curr.stars.filter(Boolean).length, pct: this.curr.pct, ticks: this.sim.tick, reason: this.endEv ? this.endEv.reason : null, battleTicks: this.endEv ? this.endEv.battleTicks : null }; this.resultsAt = this.time + FEEL.results.delaySeconds; window.__result = this.result; if (!this.replay) this.recordRaid(); }
  onEvent(e) {
    const B = this.buildings, F = this.fx, H = this.hud, tr = this.troopMap();
    switch (e.type) {
      case 'deploy': if (H) H.showHint(false); this.raiders.deploy(e, this.time); F.landing(e.x, e.z); sound.play('puff'); break;
      case 'shot': {
        if (e.src && e.src.kind === 'defense') { const o = B.get(e.src.id); if (o) { B.fire(o.id); const mz = B.muzzleWorld(o); F.defenseShot(o, mz, e.kind); sound.play(e.kind === 'harpoon' ? 'harpoon' : e.kind === 'dart' ? 'dart' : 'pot'); } }
        else if (e.src && e.src.kind === 'troop') { this.raiders.swing(e.src.id); sound.play('sling', 0.6); }
        break; }
      case 'hit': {
        if (e.dst.kind === 'troop') { const t = tr.get(e.dst.id); this.raiders.flash(e.dst.id); if (t) F.hitTroop(t.x, t.z); sound.play('stone', 0.5); }
        else if (e.dst.kind === 'building') { const o = B.get(e.dst.id); if (o) { B.hit(o.id); const src = e.src && e.src.kind === 'troop' ? tr.get(e.src.id) : null; const sx = src ? Math.max(-o.sim.w / 2 + 0.2, Math.min(o.sim.w / 2 - 0.2, src.x - o.cx)) : 0, sz = src ? Math.max(-o.sim.h / 2 + 0.2, Math.min(o.sim.h / 2 - 0.2, src.z - o.cz)) : 0; F.hitBuilding(o, new THREE.Vector3(o.cx + sx, o.y0 + 1.1, o.cz + sz)); sound.play('splinter', 0.7); } }
        else if (e.dst.kind === 'wall') { this.walls.hit(e.dst.id); sound.play('thud', 0.5); }
        if (e.src && e.src.kind === 'troop') { const t = tr.get(e.src.id); if (t && t.type !== 'slinger') this.raiders.swing(e.src.id); }
        break; }
      case 'wall_down': { const ps = this.walls.down(e.id); if (ps) for (const p of ps) F.wallDown(new THREE.Vector3(p.x, 0, p.z), e.cause); sound.play('splinter'); break; }
      case 'blast': F.kegBlast(e.x, e.z, e.radius); this.rig.shake(FEEL.keg.shake, 0.3); sound.play('boom'); break;
      case 'building_down': { const info = B.fall(e.id); if (info) { F.buildingDown(info, null, e.model === 'hearth'); F.setDamage(e.id, new THREE.Vector3(0, -50, 0), 0, 0); } if (e.model === 'hearth') this.rig.shake(FEEL.crumble.hearthShake.amp, FEEL.crumble.hearthShake.seconds); sound.play('crumble'); break; }
      case 'troop_down': F.troopDown(e.x, e.z); break;
      case 'pct': if (H) H.setPct(e.pct); break;
      case 'star': if (H) this.deferred.push({ t: this.time + fr(FEEL.star.delayFrames), fn: () => { H.starPop(e.n); sound.play('chime'); } }); break;
      case 'end': this.endEv = e; break;
      default: break;
    }
  }
  troopMap() { const m = new Map(); for (const t of this.curr.troops) m.set(t.id, t); return m; }
  // ---------------------------------------------------------------------------------------------------- the frame
  update(dt) {
    dt *= this.speed;
    if (this.assembler) this.assembler.update(dt);
    this.time += dt; U.time.value = this.time; this.water.material.uniforms.uTime.value = this.time; this.frameNo++;
    if (this.started && !this.over && this.mode === 'raid') { this.acc += dt; let n = 0; while (this.acc >= TICK - 1e-9 && n++ < 8) { this.acc -= TICK; this.stepSim(); if (this.over) break; } }
    const alpha = this.over ? 1 : Math.min(1, this.acc / TICK);
    const tm = this.troopMap(); this.buildings.update(dt, this.curr, (id) => tm.get(id) || null, this.time); this.walls.update(dt);
    this.raiders.update(dt, this.prev, this.curr, alpha, this.time); this.proj.update(dt, this.curr, this.time); this.fx.update(dt);
    this.damageFx(); if (this.harbour) this.harbour.update(dt); this.syncHarbourUi();
    for (let i = this.deferred.length - 1; i >= 0; i--) if (this.deferred[i].t <= this.time) this.deferred.splice(i, 1)[0].fn();
    this.margin.hold(!!this.hud && this.mode === 'raid' && this.started && !this.over && !this.replay && this.spent === 0, this.curr); this.margin.update(dt);
    // ambient
    for (const b of this.boats) { const t = this.time + b.ph; b.m.position.y = this.T.WL + 0.02 + Math.sin(t * 1.3) * 0.04; b.m.rotation.set(Math.sin(t * 1.1) * 0.05, b.ry + Math.sin(t * 0.4) * 0.05, Math.cos(t * 0.9) * 0.06); }
    for (const g of this.gulls) { const a = g.ph + this.time * g.sp; g.m.position.set(20 + Math.cos(a) * g.rad, g.alt + Math.sin(this.time * 0.8 + g.ph) * 0.4, 20 + Math.sin(a) * g.rad * 0.8); g.m.rotation.set(0, -a + (g.sp > 0 ? 0 : Math.PI) + Math.PI / 2 * (g.sp > 0 ? -1 : 1) + (g.sp > 0 ? 0 : 0), Math.sign(g.sp) * -0.35); }
    // hud
    if (this.hud) { this.hud.update(dt); this.hudClock(); if (this.input) this.input.tick(); if (!this.trayShown && this.started && this.time >= this.trayAt) { this.trayShown = true; this.refit(); this.hud.showTray(true); } if (this.hud && this.over && !this.resultsShown && this.time >= this.resultsAt) { this.resultsShown = true; this.showResults(); } if (this.started && this.hud && !this.hudHintDone && this.o.touch) { this.hudHintDone = true; this.hud.showHint(true); } }
    if (this.dbg) this.dbg.update(this.curr, this.time);
    this.camFollow(dt); this.rig.apply(dt);
    if (this.buildings.shadowDirty || this.walls.shadowDirty || this.shadowKick) { this.shadowDue = true; this.buildings.shadowDirty = this.walls.shadowDirty = this.shadowKick = false; }
    if (this.shadowDue && (this.frameNo % 4 === 0 || this.frameNo < 4)) { this.renderer.shadowMap.needsUpdate = true; this.shadowDue = false; }
  }
  damageFx() {
    for (const o of this.buildings.list) { if (!o.alive) continue; const r = o.hpRatio; const pos = new THREE.Vector3(o.cx + (o.sim.w > 3 ? 0.3 : 0), o.y0 + o.height * 0.85, o.cz);
      const tier = r < FEEL.damage.fireBelow ? 2 : r < FEEL.damage.smokeBelow ? 1 : 0; if (tier !== o.tier) { o.tier = tier; this.fx.setDamage(o.id, pos, tier >= 1 ? 7 + (tier === 2 ? 6 : 0) : 0, tier === 2 ? 16 : 0); } else if (tier) this.fx.setDamage(o.id, pos, tier >= 1 ? 7 + (tier === 2 ? 6 : 0) : 0, tier === 2 ? 16 : 0); }
  }
  hudClock() {
    const c = this.curr.clock, H = this.hud; if (this.over) { H.setClock('Raid', '0:00', false); return; }
    if (c.phase === 'scout') H.setClock('Scout', fmt(c.remaining), false); else H.setClock('Raid', fmt(c.remaining), c.remaining < 20);
    H.setArmy(this.curr.army); if (this.curr.pct !== this.hudPct) { this.hudPct = this.curr.pct; H.setPct(this.curr.pct); }
  }
  showResults() { const e = this.endEv || {}; const stars = this.curr.stars; const total = Object.values(RULES.troops).reduce((a, t) => a + t.army, 0);
    this.hud.showResults({ harbour: this.harbourCtx ? `Raided ${this.harbourCtx.name}'s harbour` : '', title: this.replay && this.watching ? 'Raid replayed' : stars.every(Boolean) ? 'Raid complete' : stars.some(Boolean) ? 'Raid over' : 'Raid failed', pct: this.curr.pct, stars, seconds: (e.battleTicks ?? 0) / RULES.hz, spent: total - this.curr.armyLeft }); sound.play('fanfare'); }
  // ---------------------------------------------------------------------------------------------------- the harbour (the build view, a friend's raid, WATCH)
  // a new base for the village: buildings move, the sim is made again from it (unless the build view is only easing a house onto its tile)
  setBase(base, { keepSim = false } = {}) {
    this.base = base; this.buildings.relayout(base, keepSim); this.margin.base = base; this.margin.holding = false; this.rebake();
    if (!keepSim) { this.replay = null; this.watching = false; this.speed = 1; this.o.seed = this.o.seed || 1; this.fullReset(); }
    this.shadowKick = true;
  }
  harbourUi() {
    const $ = (id) => document.getElementById(id), hud = $('hud'), store = this.store; if (!store) return;
    this.ui = { hud, btn: $('harbourBtn'), bar: $('harbourBar'), shown: null }; this.raidsPanel = new RaidsPanel($('raidsPanel'), { onWatch: (row, sp) => this.watchRaid(row, sp) }); this.harboursPanel = new HarboursPanel($('harboursPanel'), { onRaid: (row) => this.raidHarbour(row) });
    for (const b of document.querySelectorAll('#watchBar .spd button')) b.addEventListener('pointerdown', (e) => { e.stopPropagation(); this.speed = +b.dataset.s; this.syncWatchBar(); });
    $('wbClose').addEventListener('pointerdown', (e) => { e.stopPropagation(); this.enterBuild(); });
    const press = (el, fn) => el.addEventListener('pointerdown', (e) => { e.stopPropagation(); e.preventDefault(); fn(); });
    press(this.ui.btn, () => this.enterBuild()); press($('hbBack'), () => this.leaveBuild()); press($('resMine'), () => this.enterBuild()); $('resMine').classList.remove('hidden');   // the way back to the harbour from the results card: on a phone MY HARBOUR is on the opening only, and a raid on your own harbour never passes it again
    press($('hbSave'), async () => { const l = this.harbour.layout; const me = await this.whoToSave(); if (!me.id) return; const r = await store.saveHarbour(l, hashLayout(l), new Date().toISOString()); this.harbour.toast(r.ok ? 'Harbour saved' : 'Could not save: ' + (r.reason || 'refused')); if (r.ok) { this.harbour.dirty = false; this.raidsPanel.render(store.raidsOn(store.me().id)); } this.lastSave = r; });
    press($('hbSend'), async () => { const me = await this.whoToSave(); if (!me.id) return; if (this.harbour.dirty || !store.harbourOf(me.id)) { const l = this.harbour.layout; const r = await store.saveHarbour(l, hashLayout(l), new Date().toISOString()); if (!r.ok) { this.harbour.toast('Save the harbour first'); return; } this.harbour.dirty = false; }
      const url = `${location.origin}${location.pathname}`; this.shareUrl = url; let said = "Link copied. They'll find your harbour under Harbours to raid";   // no share call is documented for a framed game: the page's own address
      try { if (navigator.share) { await navigator.share({ title: 'Raid my harbour', url }); said = "Link sent. They'll find your harbour under Harbours to raid"; } else await navigator.clipboard.writeText(url); } catch (e) { said = "Share this page. They'll find your harbour under Harbours to raid"; } this.harbour.toast(said); });
    press($('hbRaid'), async () => { const me = await store.identify(1500); const row = me.id && store.harbourOf(me.id); if (!row) { this.harbour.toast('Save the harbour first'); return; } this.raidHarbour(row); });
  }
  // who is saving: the id arrives with the host, so wait for it (up to 5 s) and SAY it; never a silent refusal
  async whoToSave() { let me = this.store.me(); if (me.id) { this.harbour.toast(`Saving as ${me.name}`); return me; } this.harbour.toast('Looking for who you are...'); me = await this.store.identify(5000); this.harbour.toast(me.id ? `Saving as ${me.name}` : 'Sign in to save your harbour'); return me; }
  enterBuild() { if (!this.store) return; this.ui.hud.classList.remove('watching'); if (this.mode === 'build') return; this.fullResetKeepBase(); const me0 = this.store.me(), own = me0.id && this.store.harbourOf(me0.id); this.harbourCtx = null; this.setBase(own ? applyLayout(this.baseOrig, own.layout) : this.baseOrig); this.rig.setZoom(1); this.rig.setAspect(this.o.w / this.o.h); this.rig.target.copy(this.rig.center); this.rig.apply(0); this.harbour.setLayout(layoutOf(this.base)); this.harbour.enter(); this.ui.hud.classList.add('build'); this.raidsPanel.show(true); const me = this.store.me(); this.raidsPanel.render(me.id ? this.store.raidsOn(me.id) : []); this.camMode = 'wide'; this.store.refresh().then(() => { const m = this.store.me(); if (this.mode === 'build') this.raidsPanel.render(m.id ? this.store.raidsOn(m.id) : []); }); }
  leaveBuild() { this.harbour.leave(); this.mode = 'raid'; this.ui.hud.classList.remove('build'); this.raidsPanel.show(false); this.fullResetKeepBase(); this.refit(); }
  fullResetKeepBase() { this.replay = null; this.watching = false; this.speed = 1; this.fullReset(); }
  // a live raid on somebody's saved harbour (a friend's, or your own)
  raidHarbour(row) {
    if (this.mode === 'build') { this.harbour.leave(); this.mode = 'raid'; this.ui.hud.classList.remove('build'); this.raidsPanel.show(false); }
    this.harbourCtx = { owner: row.owner, name: row.name, hash: row.hash }; this.setBase(applyLayout(this.baseOrig, row.layout)); this.started = true; this.hud.showStart(false); this.hud.showHint(false); this.hud.setStars([false, false, false]);
  }
  watchRaid(row, speed = 1) {
    if (this.mode === 'build') { this.harbour.leave(); this.mode = 'raid'; this.ui.hud.classList.remove('build'); this.raidsPanel.show(false); }
    this.harbourCtx = { owner: row.owner, name: this.store.harbourOf(row.owner)?.name || row.raider, hash: row.layoutHash };
    this.setBase(applyLayout(this.baseOrig, row.layout)); this.o.seed = row.seed; this.loadReplay({ name: 'watch', seed: row.seed, deploys: row.deploys, retreatAt: row.retreatAt ?? null }); this.watching = true; this.speed = speed; this.camMode = 'wide';
    this.ui.hud.classList.add('watching'); document.getElementById('wbTitle').textContent = `Watching ${this.harbourCtx.name === row.raider ? row.raider : row.raider}'s raid`; this.syncWatchBar();
  }
  syncWatchBar() { for (const b of document.querySelectorAll('#watchBar .spd button')) b.classList.toggle('on', +b.dataset.s === this.speed); }
  // the ground, the pools and the water's distance field are baked from the layout: a drop (or a new harbour) bakes them again
  rebake() {
    const T = buildTerrain(this.base); this.T = T; this.ground.geometry.dispose(); this.ground.geometry = groundGeometry(T); const u = this.water.material.uniforms.uDist; u.value.dispose(); u.value = distanceTexture(T);
    for (const o of [this.buildings, this.walls, this.raiders, this.fx, this.proj]) o.groundH = T.groundH; this.buildings.relayout(this.base, true); this.shadowKick = true;
  }
  recordRaid() {
    if (!this.store || !this.harbourCtx) return; this.store.identify(2000).then((me) => this.writeRaid(me));
  }
  writeRaid(me) {
    const row = makeRaidRow({ rec: this.rec, seed: this.o.seed, layout: { v: 1, buildings: this.harbourLayoutBuildings() }, result: this.result, owner: this.harbourCtx.owner, raider: me.name, at: new Date().toISOString() });
    this.lastRaidRow = row; this.store.addRaid(row).then((r) => { this.lastRaidWrite = r; });
  }
  harbourLayoutBuildings() { return this.base.buildings.map((b) => ({ id: b.id, type: b.model, x: b.x, z: b.z, rot: b.rot ?? 0 })); }
  syncHarbourUi() {
    const u = this.ui; if (!u) return; const me = this.store.me();
    const others = this.store.harbours().filter((r) => r.owner !== me.id); const showMine = this.mode === 'raid' && !this.replay && !this.over && (!this.started || (!this.o.touch && this.spent === 0));
    const friend = showMine && others.length > 0; if (friend) this.harboursPanel.render(others);
    const key = (showMine ? 1 : 0) + ':' + (friend ? 1 : 0) + ':' + this.mode + ':' + this.harboursPanel.key; if (u.shown === key) return; u.shown = key;
    u.btn.classList.toggle('hidden', !showMine); this.harboursPanel.show(friend); u.bar.classList.toggle('hidden', this.mode !== 'build'); u.hud.classList.toggle('opening', showMine);
  }
  camFollow(dt) {
    if (this.camMode === 'wide' || this.camMode === 'user') return;
    const live = this.curr.troops.filter((t) => t.state !== 'dead'); let cx = this.rig.center.x, cz = this.rig.center.z;
    if (live.length) { cx = live.reduce((a, t) => a + t.x, 0) / live.length; cz = live.reduce((a, t) => a + t.z, 0) / live.length; }
    if (this.camMode === 'follow') { const bw = live.find((t) => t.type === 'bulwark') || live[0]; if (bw) { cx = bw.x; cz = bw.z; } }
    const z = this.camMode === 'close' ? 0.52 : 0.4; this.rig.zoom += (z - this.rig.zoom) * Math.min(1, dt * 2); const k = Math.min(1, dt * 2.2); this.rig.target.x += (cx - this.rig.target.x) * k; this.rig.target.z += (cz - this.rig.target.z) * k;
  }
  render() { if (!this.painted) window.__BOOT_AT_FIRST_RENDER = !!(window.__MOSA_BOOT && window.__MOSA_BOOT.ok); this.renderer.render(this.scene, this.rig.cam); this.info = this.renderer.info.render; if (!this.painted) { this.painted = true; if (window.__MOSA_BOOT) window.__MOSA_BOOT.ok = true; window.__PAINTED = true; } }
  resize(w, h) { this.o.w = w; this.o.h = h; this.renderer.setSize(w, h, this.o.fixedSize ?? false); this.rig.setAspect(w / h); this.refit(); }
  // the island sits in the FREE screen: no sand under a painted HUD box (camera.js fitFree); on every resize and turn, in the raid view only
  refit() { if (!this.hud || this.replay || this.mode !== 'raid' || this.o.manual) return; const pts = []; for (let z = 0; z < this.base.size; z++) for (let x = 0; x < this.base.size; x++) if (this.base.terrain[z][x] === '.') pts.push([x + 0.5, z + 0.5]);
    const T = this.rig.cam.position.constructor, f = new T(3.5, 0.1, 19.5).project(this.rig.cam), t = new T(3.5, 0.1 + 1.395, 19.5).project(this.rig.cam), px0 = Math.abs(f.y - t.y) / 2 * this.o.h;   // a raider's height on screen at the plain fit
    this.rig.fitFree(this.hud.paintedBoxes(), this.o.w, this.o.h, pts, 0.05, Math.max(1, px0 / 10)); }   // never farther than a raider of 10 px
  frame(dt) { this.update(dt); this.render(); }
  advance(n, all = false) { for (let i = 0; i < n; i++) { this.update(1 / 60); if (all || i === n - 1) this.render(); } }
  run() { let last = performance.now(); const loop = (t) => { const dt = Math.min(0.1, (t - last) / 1000); last = t; this.frame(dt); this.raf = requestAnimationFrame(loop); }; this.raf = requestAnimationFrame(loop); }
}
