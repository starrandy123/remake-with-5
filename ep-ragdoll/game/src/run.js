// One run of THE LONG WAY DOWN: idle -> press -> 0.35 s flinch -> THE SWITCH (kick: the dummy becomes a Jolt ragdoll built from the
// current pose) -> tumble -> rest. Traps run on the WORLD clock (they move from the first frame); the press just starts the show.
// The damage model, the events and the speech table (our own lines) live here. DESIGN sections 4 and 6.
import * as THREE from 'three';
import { Ragdoll, limbFrames, velocitiesBetween, LIMBS } from './ragdoll.js';
import { stepOnce } from './physics.js';
import { TIMING, GROUND, POP, DUMMY_START } from './layout.js';

export const ZONES = ['head', 'torso', 'armL', 'armR', 'legL', 'legR'];
const _q = (k, d) => { const m = new RegExp('[?&]' + k + '=([-0-9.]+)').exec(typeof location !== 'undefined' ? location.search : ''); return m ? +m[1] : d; };
export const REST = { settleV: _q('rsv', 2.0), kv: _q('rkv', 0.9), kw: _q('rkw', 0.8), v: _q('rv', 0.35), w: _q('rw', 1.2), hold: _q('rh', 0.6), wedgeV: _q('rwv', 0.5) };   // rest: the whole body below v m/s and w rad/s for hold s; contact damping on the plaza below settleV
export const DAMAGE = { free: 2.5, hit: 4, k: _q('dk', 1.3), zoneK: { head: 2.2, torso: 1.3, armL: 1.5, armR: 1.5, legL: 1.2, legR: 1.2 }, hurt: 60, broken: 20 };
// our own lines, one beat each
// THE KICK (the machine's job, as on the Roblox plates: a velocity handed over at the switch; the kinematic plate alone gave ~2 m/s):
// up and forward with a gradient, feet faster than the head, so the body pitches into a forward tumble. Per-seed variation.
export const LAUNCH = { up: _q('lu', 5.5), upJit: 1.0, fwd: _q('lf', 4), fwdJit: 1.2, side: 0.35, feetGain: 0.45, spin: _q('ls', 0.8) };
export const LINES = {
  idle: ['Is this the fun test?', 'Is it supposed to hum like that?', 'I was promised a soft landing.', 'Nobody said anything about stairs.'],
  press: 'Wait, what does that button d-',
  kick: 'NOT THE STAIRS!',
  step: ['Ow.', 'Ow. Ow. Ow.', 'That one counted.'],
  sweeper: ['WHO PUT A BAR THERE?!', 'The bar! THE BAR!'],
  hammer: ['That is a very big hammer.', 'Is that a hammer?! IS THAT--'],
  pop: 'WHEEEE... oh no.',
  rest: ['...can we do that again?', 'Ten out of ten. Would not recommend.', 'I felt that in my screws.'],
};
function mulberry32(a) { return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

export class Run {
  constructor({ P, stage, person, rest, makeRagdoll }) {
    this.P = P; this.stage = stage; this.person = person; this.rest = rest; this.makeRagdoll = makeRagdoll || ((vel, group) => new Ragdoll(P, person, rest, { velocities: vel, group }));
    this.listeners = []; this.group = 0; this.reset(1);
  }
  on(fn) { this.listeners.push(fn); }
  emit(e) { e.t = this.tw; for (const fn of this.listeners) fn(e); this.log.push(e); }

  // reset(seed, { drop: true }) is the reverse swap as the player sees it: the Jolt ragdoll is destroyed and a fresh, animated, stiff dummy drops onto the plate from 1 m
  reset(seed = 1, { drop = false } = {}) {
    if (this.ragdoll) { this.ragdoll.remove(); this.ragdoll = null; }
    this.seed = seed; this.rng = mulberry32(seed);
    this.tw = 0; this.pressT = null; this.kickT = null; this.popT = null; this.restT = 0; this.state = drop ? 'drop' : 'idle'; this.dropT = drop ? 0 : null;
    this.zones = Object.fromEntries(ZONES.map((z) => [z, 100])); this.status = 'STABLE';
    this.touches = {}; this.trapHits = { sweeper: 0, hammer: 0, pad: 0, plate: 0 }; this.stepHits = 0; this.log = []; this.firstHit = {};
    this.footT = 0; this.bubbleUntil = -1; this.bubblePri = 0; this.idleSaid = 0; this.cooldown = 0; this.zMax = -99; this.hitEvents = 0;
    this.pending = null; this.prevFrames = null; this.lastFrames = null; this.phase = { sweeper: 0, hammer: 0 };
    if (this.stage.reset) this.stage.reset();
    this.person.resetPose(); this.person.animate(0, 'idle', 0);
    this.person.root.position.set(0, drop ? 12.02 + 1 : 12.02, -1.6);   // DUMMY_START (layout.js)
    this.person.root.rotation.set(0, DUMMY_START.yaw, 0);
    this.person.root.updateMatrixWorld(true);
    this.person.jointView.loosen(false);
    this.lastFrames = limbFrames(this.person, this.rest); this.prevFrames = this.lastFrames;
    this.emit({ type: 'reset', seed, drop });
  }
  say(text, pri = 1, dur = 1.6) {
    if (this.tw < this.bubbleUntil && pri <= this.bubblePri) return false;
    this.bubbleUntil = this.tw + dur; this.bubblePri = pri; this.emit({ type: 'say', text, dur }); return true;
  }
  press() {
    if (this.state !== 'idle') return false;
    this.state = 'flinch'; this.pressT = 0;
    this.emit({ type: 'press' }); this.say(LINES.press, 3, 1.4); return true;
  }
  get pelvis() { return this.ragdoll ? this.ragdoll.pelvis() : null; }

  // THE SWITCH: stiff animated bones -> Jolt bodies, in this one step
  kick() {
    const dt = this.P.h * this.P.timeScale || 1 / 60;
    const vel = velocitiesBetween(this.prevFrames, this.lastFrames, dt);
    const r = this.rng, L = LAUNCH;
    const up = L.up + (r() - 0.5) * 2 * L.upJit, fwd = L.fwd + (r() - 0.5) * 2 * L.fwdJit, side = (r() - 0.5) * 2 * L.side;
    const base = this.person.root.position.y;
    vel.forEach((v, i) => {
      const h = Math.min(1, Math.max(0, (this.lastFrames[i].mid.y - base) / 1.6));   // 0 at the feet, 1 at the head
      const g = 1 + L.feetGain * (1 - h) - 0.25 * h;
      v.lin.x += side; v.lin.y += up * g; v.lin.z += fwd * g;
      v.ang.x += L.spin * (r() + 0.3); v.ang.z += (r() - 0.5) * L.spin;
    });
    this.ragdoll = this.makeRagdoll(vel, ++this.group);
    this.person.jointView.loosen(true);
    this.state = 'tumble'; this.kickT = 0; this.restT = 0;
    this.emit({ type: 'kick', counts: this.ragdoll.counts() }); this.say(LINES.kick, 4, 1.2);
  }

  // before the physics step (dt = the simulated step)
  pre(dt) {
    this.tw += dt;
    if (this.pressT != null) this.pressT += dt;
    if (this.kickT != null) this.kickT += dt;
    if (this.popT != null) this.popT += dt;
    if (this.state === 'flinch' && this.pressT >= TIMING.flinch) this.kick();
    if (this.state === 'drop') {
      this.dropT += dt; const y = 12.02 + 1 - 4.905 * this.dropT * this.dropT;
      if (y <= 12.02) { this.person.root.position.y = 12.02; this.state = 'idle'; this.dropT = null; this.emit({ type: 'landed' }); } else this.person.root.position.y = y;
    }
    if (this.state === 'idle' || this.state === 'flinch' || this.state === 'drop') {
      this.person.animate(this.tw, this.state === 'flinch' ? 'flinch' : 'idle', this.state === 'flinch' ? this.pressT / TIMING.flinch : 0);
      this.prevFrames = this.lastFrames; this.lastFrames = limbFrames(this.person, this.rest);
      if (this.state === 'idle' && this.tw > 0.25 + this.idleSaid * 3.4) { this.say(LINES.idle[this.idleSaid % LINES.idle.length], 1, 2.4); this.idleSaid++; }
    }
    let pel = null; if (this.ragdoll) { const p = this.ragdoll.pelvis(), v = this.ragdoll.vel(0); pel = { z: p.z, vz: v.z }; }
    this.stage.update({ tw: this.tw, dt, kickT: this.kickT, popT: this.popT, pressed: this.pressT != null, pressT: this.pressT, phase: this.phase, pel });
  }

  // after the physics step: bones follow bodies, damage, contacts, events, speech
  post(dt) {
    const P = this.P, rag = this.ragdoll;
    const contacts = P.contactIds; P.contactIds = [];
    if (!rag) return;
    rag.apply(); rag.age += dt; this.cooldown -= dt;
    const soft = this.popT != null && this.popT < 0.45 ? 0.12 : 1;   // the pop pad is a launcher, not a hammer: its own shove costs little (the landing counts in full)
    // which trap touched which part this step
    const idx = new Map(rag.ids.map((id, i) => [id.GetIndexAndSequenceNumber(), i]));
    for (let k = 0; k < contacts.length; k += 2) {
      const a = contacts[k], b = contacts[k + 1];
      const pa = idx.get(a), pb = idx.get(b), ta = this.stage.ids[a], tb = this.stage.ids[b];
      if (pa != null && tb) { this.pending = { trap: tb, part: pa, until: rag.age + 0.06 }; this.touches[tb] = (this.touches[tb] || 0) + 1; }
      else if (pb != null && ta) { this.pending = { trap: ta, part: pb, until: rag.age + 0.06 }; this.touches[ta] = (this.touches[ta] || 0) + 1; }
    }
    // damage: each part's change of velocity beyond gravity
    let big = null;
    const g = new THREE.Vector3(0, -9.81 * dt, 0);
    rag.parts.forEach((p, i) => {
      const v = rag.vel(i), dv = v.clone().sub(rag.prevV[i]).sub(g).length(); rag.prevV[i].copy(v);
      if (rag.age < 0.04) return;
      if (dv > DAMAGE.free) {
        const z = p.L.zone; this.zones[z] = Math.max(0, this.zones[z] - (dv - DAMAGE.free) * DAMAGE.k * DAMAGE.zoneK[z] * soft);
        if (dv > DAMAGE.hit && (!big || dv > big.dv)) big = { dv, part: p.L.name, zone: z, i };
      }
    });
    if (big && this.cooldown <= 0) {
      this.cooldown = 0.12; this.hitEvents++;
      let by = 'step';
      if (this.pending && this.pending.until >= rag.age && this.pending.part === big.i) by = this.pending.trap;
      else if (this.pending && this.pending.until >= rag.age) by = this.pending.trap;
      if (by !== 'step') { this.trapHits[by]++; if (!this.firstHit[by]) { this.firstHit[by] = rag.age; const L = LINES[by === 'pad' ? 'pop' : by]; if (L && by !== 'plate' && by !== 'pad') this.say(L[(this.seed + this.hitEvents) % L.length], 3, 1.2); } }
      else { this.stepHits++; if (this.stepHits === 1 || this.stepHits % 6 === 0) this.say(LINES.step[this.stepHits % LINES.step.length], 1, 0.9); }
      const pos = rag.bodyState(big.i).pos;
      this.emit({ type: 'hit', part: big.part, zone: big.zone, dv: big.dv, size: Math.min(1, (big.dv - DAMAGE.hit) / 12 + 0.15), pos, by });
    }
    // status
    let status = 'STABLE';
    for (const z of ZONES) { if (this.zones[z] < DAMAGE.hurt && status === 'STABLE') status = 'HURT'; if (this.zones[z] < DAMAGE.broken) status = 'CRITICAL'; }
    if (status !== this.status) { this.status = status; this.emit({ type: 'status', status }); }
    // the pop pad
    const pel = rag.pelvis(); this.zMax = Math.max(this.zMax, pel.z);
    if (this.popT == null && Math.abs(pel.x - POP.cx) < POP.size / 2 && Math.abs(pel.z - POP.cz) < POP.size / 2 && pel.y < 1.6) {
      this.popT = 0; this.emit({ type: 'pop', pos: pel.clone() }); this.say(LINES.pop, 4, 1.2);
    }
    if (!this.footT && pel.z > GROUND.plazaZ0 - 0.5 && pel.y < 1.2) { this.footT = this.tw; this.emit({ type: 'foot' }); }   // the body has come down to the plaza floor
    // rest: the contact damping settles a body that is slow on the ground (it stops shivering), then the WHOLE body must be still for REST.hold s
    const m = rag.motion();
    if (pel.z > GROUND.plazaZ0 - 0.5 && pel.y < 1.2 && m.v < REST.settleV) rag.settle(REST.kv, REST.kw, REST.settleV);   // on the plaza: below settleV
    else if (m.v < REST.wedgeV) rag.settle(REST.kv, REST.kw, REST.wedgeV);   // anywhere else a body nearly still (a limb wedged against a rail) stops shivering
    this.restT = m.v < REST.v && m.w < REST.w ? this.restT + dt : 0;
    if (this.state === 'tumble' && ((this.restT > REST.hold && this.kickT > 2) || this.kickT > 20)) {
      this.state = 'rest'; this.emit({ type: 'rest', at: this.kickT });
      this.say(LINES.rest[this.seed % LINES.rest.length], 5, 3);
    }
  }
  tick() { return stepOnce(this.P, (dt) => this.pre(dt), (dt) => this.post(dt)); }
  summary() {
    return { touches: { ...this.touches }, state: this.state, zones: { ...this.zones }, status: this.status, trapHits: { ...this.trapHits }, stepHits: this.stepHits, zMax: this.zMax,
      broken: ZONES.filter((z) => this.zones[z] < DAMAGE.broken).length, kickT: this.kickT, tw: this.tw, firstHit: { ...this.firstHit }, popped: this.popT != null };
  }
}
