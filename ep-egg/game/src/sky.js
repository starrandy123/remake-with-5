// the sky: one gradient shader keyed by altitude, plus the lights and the fog that follow it. Tone: bright and hot (research/LOOK_READ.md), no ACES.
import * as THREE from 'three';
import { lerp, smooth } from './util.js';
const C = (h) => new THREE.Color(h);
// alt -> [top, horizon]
const KEYS = [
  [0.0, '#0B70FF', '#BFE6FF'], [0.15, '#0B64F0', '#3AB0F0'], [1.0, '#0746B4', '#1C80D0'], [1.6, '#0746B4', '#1C80D0'], [2.0, '#1D45D6', '#3A78F0'],
  [2.55, '#03041E', '#2A58F0'], [3.0, '#0C0C45', '#1A1A66'], [3.4, '#241038', '#4A2238'], [3.95, '#241038', '#4A2238'],
  [4.2, '#05013C', '#2A0A8E'], [4.9, '#070258', '#3E0AA2'], [5.1, '#02070b', '#06281f'], [5.9, '#02070b', '#06281f'], [6.1, '#02140a', '#04200e'], [7.0, '#02140a', '#04200e'],
];
export function skyAt(alt, plant) {
  if (plant === 'samesky') alt = 0.2;
  let i = 0; while (i < KEYS.length - 2 && alt > KEYS[i + 1][0]) i++;
  const a = KEYS[i], b = KEYS[i + 1], t = Math.min(1, Math.max(0, (alt - a[0]) / (b[0] - a[0])));
  return { top: C(a[1]).lerp(C(b[1]), t), hor: C(a[2]).lerp(C(b[2]), t) };
}
export function makeSky() {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    depthTest: false, depthWrite: false, fog: false,
    uniforms: { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, horizonV: { value: 0.0 }, flash: { value: 0 } },
    vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = vec4(position.xy, 1.0, 1.0); }',
    fragmentShader: 'uniform vec3 top; uniform vec3 hor; uniform float horizonV; varying vec2 vU; void main(){ float t = clamp((vU.y - horizonV) / (1.0 - horizonV), 0., 1.); gl_FragColor = vec4(mix(hor, top, pow(t, 0.8)), 1.); }',
  }));
  m.frustumCulled = false; m.renderOrder = -1000; m.name = 'sky'; return m;
}
export function makeLights(scene) {
  const hemi = new THREE.HemisphereLight(0xcfe6ff, 0x5fd04a, 0.85); scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff0d0, 1.5); sun.position.set(5, 9, 6); sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024); const sc = sun.shadow.camera; sc.left = -5; sc.right = 5; sc.top = 5; sc.bottom = -4; sc.near = 1; sc.far = 30; sun.shadow.bias = -0.0006; sun.shadow.radius = 4;
  sun.target.position.set(0, 0, 0); scene.add(sun, sun.target);
  const moonL = new THREE.DirectionalLight(0xffffff, 0); moonL.position.set(-30, 6, 18); scene.add(moonL);
  return { hemi, sun, moonL };
}
export function applyAlt(sky, lights, fog, alt, plant) {
  const k = skyAt(alt, plant); sky.material.uniforms.top.value.copy(k.top); sky.material.uniforms.hor.value.copy(k.hor);
  const sp = plant === 'samesky' ? 0 : smooth(2.2, 3.0, alt), moonK = plant === 'samesky' ? 0 : smooth(2.9, 3.4, alt) * (1 - smooth(4.0, 4.3, alt));
  lights.hemi.intensity = lerp(0.85, 0.25, sp) + 0.5 * smooth(4.0, 4.4, alt); lights.sun.intensity = lerp(1.8, 0.5, sp); lights.moonL.intensity = 1.7 * moonK;
  lights.hemi.color.set(0xcfe6ff).lerp(new THREE.Color(0xd8b8ff), smooth(4, 4.4, alt)); lights.hemi.groundColor.set(0x5fd04a).lerp(new THREE.Color(0x401878), sp);
  fog.color.copy(k.hor); fog.density = 0.003 * (1 - smooth(1.9, 2.6, alt));
}
