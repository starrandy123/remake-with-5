// DUMMY RUN: feedback (Builder B): dust puffs, a white hit ring, camera trauma shake, ZzFX thuds and the pop pad's whump.
// Order in the frame: rig.update(...) -> fx.update(dt) -> render. fx.update adds the shake ON TOP of the rig's pose each frame (the rig sets its
// pose absolutely, so nothing accumulates). The shake is smooth noise of our own clock, never Math.random, so a held-clock film is repeatable.
// Trauma shake after Squirrel Eiserloh, "Juicing Your Cameras With Maths" (GDC 2016): shake = trauma^2 * noise.
import * as THREE from 'three';
import { ZZFX, zzfx } from 'zzfx';

const SFX = {   // [volume, randomness, frequency, attack, sustain, release, shape, shapeCurve, slide, deltaSlide, pitchJump, pitchJumpTime, repeatTime, noise, modulation, bitCrush, delay, sustainVolume, decay, tremolo, filter]
  thudS: [0.9, 0.05, 110, 0.002, 0.02, 0.09, 4, 1.4, -3, 0, 0, 0, 0, 0.3, 0, 0.1, 0, 0.55, 0.03, 0, 700],
  thudM: [1.1, 0.05, 80, 0.002, 0.03, 0.16, 4, 1.5, -4, 0, 0, 0, 0, 0.5, 0, 0.15, 0, 0.6, 0.05, 0, 520],
  thudL: [1.4, 0.05, 55, 0.003, 0.05, 0.3, 4, 1.7, -5, 0, 0, 0, 0, 0.9, 0, 0.2, 0, 0.65, 0.08, 0, 380],
  whump: [1.5, 0.02, 70, 0.01, 0.12, 0.5, 4, 1.2, 4, 0.1, 0, 0, 0, 0.8, 0, 0, 0.05, 0.7, 0.1, 0, 600],
  boing: [0.8, 0.02, 220, 0.004, 0.1, 0.28, 0, 1.2, 8, 0, 0, 0, 0, 0, 0, 0, 0, 0.6, 0.06],
  click: [0.9, 0.02, 380, 0, 0.01, 0.05, 1, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0.5, 0.01],
};
let audioArmed = false;
export function armAudio() {
  if (audioArmed) return; audioArmed = true; ZZFX.volume = 0.42;
  const go = () => { try { ZZFX.audioContext.resume(); } catch (e) {} };
  addEventListener('pointerdown', go, { once: true }); addEventListener('keydown', go, { once: true });
}
export function play(name, vol = 1) { if (new URLSearchParams(location.search).has('mute')) return; const p = SFX[name]; if (!p) return; try { if (ZZFX.audioContext.state !== 'running') return; const a = p.slice(); a[0] *= vol; zzfx(...a); } catch (e) {} }

function puffTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  const gr = g.createRadialGradient(64, 64, 4, 64, 64, 62); gr.addColorStop(0, 'rgba(255,255,255,0.95)'); gr.addColorStop(0.55, 'rgba(255,255,255,0.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function createFX(scene, camera) {
  armAudio();
  const group = new THREE.Group(); group.name = 'fx'; scene.add(group);
  const puffTex = puffTexture(), puffs = [], rings = [];
  for (let i = 0; i < 56; i++) {
    const m = new THREE.SpriteMaterial({ map: puffTex, color: 0xe6dfd0, transparent: true, depthWrite: false, opacity: 0, fog: true });
    const s = new THREE.Sprite(m); s.visible = false; s.userData = { life: 0, max: 1, v: new THREE.Vector3(), s0: 1, s1: 2, a: 0.7 }; group.add(s); puffs.push(s);
  }
  const ringGeo = new THREE.RingGeometry(0.72, 1, 40);
  for (let i = 0; i < 8; i++) {
    const m = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false, opacity: 0, side: THREE.DoubleSide, toneMapped: false, fog: false });
    const r = new THREE.Mesh(ringGeo, m); r.visible = false; r.userData = { life: 0, max: 0.3, s1: 1.6 }; group.add(r); rings.push(r);
  }
  const take = (pool) => pool.find((p) => !p.visible) || pool[0];
  let t = 0, trauma = 0; const seedA = 1.7, seedB = 9.3, seedC = 4.1;
  const nz = (x) => Math.sin(x * 12.9898 + seedA) * 0.5 + Math.sin(x * 7.233 + seedB) * 0.3 + Math.sin(x * 19.7 + seedC) * 0.2;

  function spawnPuff(pos, spread, size, color, up = 0.6, a = 0.7, life = 0.7) {
    const p = take(puffs), u = p.userData; p.visible = true; p.position.copy(pos);
    p.position.x += (Math.random() - 0.5) * spread * 0.5; p.position.z += (Math.random() - 0.5) * spread * 0.5;
    u.life = u.max = life * (0.75 + Math.random() * 0.5); u.s0 = size * 0.5; u.s1 = size * (1.6 + Math.random()); u.a = a;
    u.v.set((Math.random() - 0.5) * spread, up * (0.5 + Math.random()), (Math.random() - 0.5) * spread);
    p.material.color.setHex(color); p.material.opacity = a; p.scale.setScalar(u.s0);
  }
  function ring(pos, size, color = 0xffffff, max = 0.18) {
    const r = take(rings), u = r.userData; r.visible = true; r.position.copy(pos); u.life = u.max = max; u.s1 = 0.3 + size * 0.55; r.material.color.setHex(color); r.material.opacity = 0.95;
    r.lookAt(camera.position); r.scale.setScalar(0.25);
  }
  // hit(pos, size): size ~ 0.4 (a graze) .. 1+ (a heavy hit)
  function hit(pos, size = 0.6) {
    const n = 3 + Math.round(size * 4); for (let i = 0; i < n; i++) spawnPuff(pos, 0.8 + size, 0.5 + size * 0.45, 0xded7c8);
    ring(pos, size, 0xffffff, 0.16); trauma = Math.min(1, trauma + 0.22 + size * 0.4);
    play(size > 0.85 ? 'thudL' : size > 0.5 ? 'thudM' : 'thudS', 0.6 + size * 0.5);
  }
  function pop(pos) {
    for (let i = 0; i < 14; i++) spawnPuff(pos, 3.2, 1.2, i % 3 ? 0xf6f2e6 : 0xffd9a0, 2.2, 0.8, 0.9);
    ring(pos, 1.8, 0xffffff, 0.4); ring(pos.clone().add(new THREE.Vector3(0, 0.3, 0)), 1.2, 0xfff1b0, 0.55);
    trauma = Math.min(1, trauma + 0.55); play('whump', 1); setTimeout(() => play('boing', 0.9), 60);
  }
  function update(dt) {
    t += dt;
    for (const p of puffs) { if (!p.visible) continue; const u = p.userData; u.life -= dt; if (u.life <= 0) { p.visible = false; continue; } const k = 1 - u.life / u.max;
      p.position.addScaledVector(u.v, dt); u.v.multiplyScalar(1 - 2 * dt); p.scale.setScalar(u.s0 + (u.s1 - u.s0) * Math.sqrt(k)); p.material.opacity = u.a * (1 - k) * (1 - k * 0.3); }
    for (const r of rings) { if (!r.visible) continue; const u = r.userData; u.life -= dt; if (u.life <= 0) { r.visible = false; continue; } const k = 1 - u.life / u.max;
      r.lookAt(camera.position); r.scale.setScalar(0.25 + (u.s1 - 0.25) * (1 - (1 - k) * (1 - k))); r.material.opacity = 0.95 * (1 - k); }
    trauma = Math.max(0, trauma - dt * 1.6);
    if (trauma > 0.001) {                                  // shake = trauma^2 * smooth noise: a little rotation and a little push, from the camera's own axes
      const s = trauma * trauma, f = t * 24;
      camera.rotateZ(nz(f + 1) * 0.02 * s); camera.rotateX(nz(f + 5) * 0.028 * s); camera.rotateY(nz(f + 9) * 0.028 * s);
      camera.position.addScaledVector(new THREE.Vector3(1, 0, 0).applyQuaternion(camera.quaternion), nz(f + 13) * 0.35 * s);
      camera.position.addScaledVector(new THREE.Vector3(0, 1, 0).applyQuaternion(camera.quaternion), nz(f + 17) * 0.35 * s);
    }
  }
  return { hit, pop, update, play, addTrauma: (v) => { trauma = Math.min(1, trauma + v); }, get trauma() { return trauma; } };
}
