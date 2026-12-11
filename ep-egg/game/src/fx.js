import * as THREE from 'three';
import { clamp, lerp, easeOutBack, mulberry32 } from './util.js';
import { Debris, shardOf } from './debris.js';

import { BatchedRenderer, ParticleSystem, RenderMode, ConstantValue, IntervalValue, ConstantColor, ColorRange, Vector4, Vector3 as QV3, ConeEmitter, SphereEmitter, ColorOverLife, SizeOverLife, ApplyForce, PiecewiseBezier, Bezier, Gradient } from 'three.quarks';

// ---- THE TRAIL (10 Dec 09:55): LIGHT, not candy. Five thin additive ribbons (magenta, pink, cyan, violet, light cyan) and a white core ribbon, loosely weaving (about one slow wave down their length, never a tight corkscrew),
// long, fading in width and alpha along their length. One node of its own (the egg spins, a child of it would turn edge-on). The ribbons are OURS, not three.quarks' Trail mode: quarks trails record the emitter's world-space history,
// and here the camera rides the egg, so a quarks trail's on-screen length would follow the climb's speed (nothing at a stand-still, off-screen at the peak); a screen-fixed length needs the shape to hang off the egg. The shed sparkles ARE quarks (makeShed).
const STRANDS = [   // colour, amplitude, waves, phase, width, speed
  [[1.0, 0.16, 0.78], 0.62, 1.00, 0.0, 1.0, 5.5], [[1.0, 0.45, 0.88], 0.55, 1.25, 2.1, 0.9, 6.5], [[0.10, 0.92, 1.0], 0.66, 0.85, 4.2, 1.0, 5.0],
  [[0.60, 0.32, 1.0], 0.58, 1.15, 1.0, 0.95, 6.0], [[0.55, 1.0, 0.98], 0.42, 1.4, 3.2, 0.75, 7.0], [[1.0, 1.0, 1.0], 0.12, 1.0, 0.5, 0.38, 5.0]];   // the last is the white core
// ---- THE TRAIL, third build (10 Dec, the whole-frame round): theirs is a STRAIGHT, LONG column hanging under the egg to the bottom edge of the frame, made of flickering BLOCKY segments (cyan, magenta, blue, an odd white), about the egg's width,
// with a glowing ring at the egg. Ours is ONE quad with a procedural shader (no swing, no streamers): the column is cut into rows about 0.26 u high and four cells across; each cell is on or off and picks a colour from a hash that re-rolls 14 times a second
// (the flicker), a thin dark margin between cells keeps them square blocks, and a soft additive glow quad sits behind. Hash: Dave Hoskins' "hash without sine" (MIT, shadertoy 4djSRW), written out below.
// The uniforms keep their old names (t, len, amp, w, gain): main.js and the walls drive them. `len` is the LOCAL length: scale (1.25) x 5.2 = 6.5 u, which leaves the bottom of the frame (5.4 u below the egg) with margin; plant `shorttrail` keeps the old 3.2.
export const TRAIL_LEN = 3.2;
const HASH = 'float h13(vec3 p3){ p3 = fract(p3 * 0.1031); p3 += dot(p3, p3.zyx + 31.32); return fract((p3.x + p3.y) * p3.z); }\n';
export function makeTileTrail() {   // plant `tiletrail` only: the 15:00 build, a wide column of separate square tiles with gaps (round 2: judged a pixel tower, replaced by makeTrail below)
  const geo = new THREE.PlaneGeometry(1, 1, 1, 1); geo.translate(0, -0.5, 0);
  const vs = 'varying vec2 vQ; uniform float len; uniform float w; uniform float widen; uniform float shortT; uniform float curl;\n' +
    'void main(){ float v = -position.y; float L = len * shortT; float hw = 0.45 * w * (1.0 - 0.12 * v) * widen; vQ = vec2(position.x * 2.0, v * L); vec3 p = vec3(position.x * 2.0 * hw + curl * 2.2 * v * sin(v * 5.0 + 0.6), -v * L, 0.0); gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }';
  const uniforms = { t: { value: 0 }, len: { value: 5.2 }, amp: { value: 1 }, w: { value: 1.2 }, gain: { value: 1 }, shortT: { value: 1 }, curl: { value: 0 } };
  const core = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, blending: THREE.NormalBlending, side: THREE.DoubleSide, toneMapped: false, fog: false, uniforms: { ...uniforms, widen: { value: 1 } }, vertexShader: vs,
    fragmentShader: HASH + 'varying vec2 vQ; uniform float t; uniform float len; uniform float shortT;\n' +
      'void main(){ float ROWH = 0.26; float row = floor(vQ.y / ROWH); float ft = floor(t * 14.0); float x = vQ.x * 0.5 + 0.5; float v = vQ.y / (len * shortT);\n' +
      '  float cx = x * 10.0 + (h13(vec3(row, 7.0, ft)) - 0.5) * 1.6; float cell = floor(cx); if (cell < 0.0 || cell > 9.0) discard;\n' +
      '  // ten cells across: the three whose hash is lowest in this row are the HOT cells (magenta, cyan, violet), always lit; the rest flicker blue, white or dark\n' +
      '  float hm = h13(vec3(row, cell, ft)); float rank = 0.0; for (int k = 0; k < 10; k++) { float hk = h13(vec3(row, float(k), ft)); if (hk < hm) rank += 1.0; }\n' +
      '  float hot = step(rank, 2.5); float hc = h13(vec3(row * 1.7, cell + 3.0, ft + 11.0)); float on = hot + (1.0 - hot) * step(h13(vec3(row, cell + 9.0, ft)), 0.55 - 0.2 * v);\n' +
      '  vec2 f = vec2(fract(cx), fract(vQ.y / ROWH)); float blk = step(0.08, f.x) * step(f.x, 0.92) * step(0.12, f.y) * step(f.y, 0.88);\n' +
      '  vec3 c = hot > 0.5 ? (hc < 0.38 ? vec3(1.0, 0.0, 0.70) : hc < 0.76 ? vec3(0.0, 0.85, 1.0) : vec3(0.42, 0.0, 1.0)) : (hc < 0.88 ? vec3(0.12, 0.30, 1.0) : vec3(0.9, 0.95, 1.0));\n' +
      '  float a = on * blk * (1.0 - smoothstep(0.92, 1.0, v)); if (a < 0.5) discard; gl_FragColor = vec4(c * 0.8, 1.0); }' });
  const glow = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false, fog: false, uniforms: { ...uniforms, widen: { value: 1.8 } }, vertexShader: vs,
    fragmentShader: 'varying vec2 vQ; uniform float len; uniform float shortT; void main(){ float v = vQ.y / (len * shortT); float a = pow(max(0.0, 1.0 - abs(vQ.x)), 2.2) * (0.22 - 0.12 * v); gl_FragColor = vec4(vec3(0.35, 0.6, 1.0) * a, a); }' });
  const m = new THREE.Mesh(geo, core); m.frustumCulled = false; m.renderOrder = 5; m.name = 'trail'; m.position.set(0, -0.1, -0.05);
  const g2 = new THREE.Mesh(geo, glow); g2.frustumCulled = false; g2.renderOrder = 4; g2.name = 'trail_glow'; m.add(g2); m.userData.glow = g2;
  for (const k of ['t', 'len', 'amp', 'w', 'gain', 'shortT', 'curl']) g2.material.uniforms[k] = core.uniforms[k];   // one set of uniforms: main.js writes trail.material.uniforms.*
  // the glowing RING at the egg: an additive elliptical ring that breathes, white-cyan with a pink fringe
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.46, 0.7, 48), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false, fog: false, uniforms: core.uniforms,
    vertexShader: 'varying vec2 vU; void main(){ vU = position.xy; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'varying vec2 vU; uniform float t; void main(){ float d = length(vU); float k = smoothstep(0.46, 0.58, d) * (1.0 - smoothstep(0.58, 0.70, d)); vec3 c = mix(vec3(1.0, 0.35, 0.9), vec3(0.6, 1.0, 1.0), smoothstep(0.5, 0.64, d)); float fl = 0.85 + 0.15 * sin(t * 30.0); gl_FragColor = vec4(c * k * 1.6 * fl, k); }' }));
  ring.scale.set(1.0, 0.36, 1); ring.position.set(0, 0.02, -0.1); ring.renderOrder = 6; ring.name = 'halo'; m.add(ring);
  return m;
}

// ---- THE TRAIL, round 2 (10 Dec, the orchestrator: "theirs is a continuous, glowing exhaust ... 3-5 bright flowing strands ... NO background showing through inside the column; the blockiness is only a slight pixel jitter at the edges"):
// ONE quad about the egg's own width (<= 1.1x), tapering slightly. Inside it a SOLID base (a magenta-violet fill, normal blended, so the sky never shows through) and four flowing strands on top (cyan, hot pink, blue, a thin white-hot core), each a bright band whose centre ripples with a scrolled sine and whose
// brightness flows downward with the game clock; the edge is quantised to 1/7-width steps with a per-row jitter (the pixel look), never a gap. A soft additive glow quad sits behind. Same uniforms as before (t, len, amp, w, gain, shortT, curl).
export function makeMatteTrail() {   // plant `mattetrail`: the round-2 fill (solid, right width, but a flat matte magenta-violet sausage, no core, no bloom)
  const geo = new THREE.PlaneGeometry(1, 1, 1, 1); geo.translate(0, -0.5, 0);
  const vs = 'varying vec2 vQ; uniform float len; uniform float w; uniform float widen; uniform float shortT; uniform float curl;\n' +
    'void main(){ float v = -position.y; float L = len * shortT; float hw = 0.29 * w * (1.0 - 0.18 * v) * widen; vQ = vec2(position.x * 2.0, v * L); vec3 p = vec3(position.x * 2.0 * hw + curl * 2.2 * v * sin(v * 5.0 + 0.6), -v * L, 0.0); gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }';
  const uniforms = { t: { value: 0 }, len: { value: 5.2 }, amp: { value: 1 }, w: { value: 1.2 }, gain: { value: 1 }, shortT: { value: 1 }, curl: { value: 0 } };
  const core = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, blending: THREE.NormalBlending, side: THREE.DoubleSide, toneMapped: false, fog: false, uniforms: { ...uniforms, widen: { value: 1 } }, vertexShader: vs,
    fragmentShader: HASH + 'varying vec2 vQ; uniform float t; uniform float len; uniform float shortT;\n' +
      'float band(float x, float c, float wd){ float d = (x - c) / wd; return exp(-d * d); }\n' +
      'void main(){ float v = vQ.y / (len * shortT); float y = vQ.y; float row = floor(y / 0.12);\n' +
      '  float jit = (h13(vec3(row, 3.0, floor(t * 12.0))) - 0.5) * 0.16; float xq = floor(vQ.x * 3.5 + 0.5) / 3.5; float x = mix(vQ.x, xq, 0.65) + jit;       // quantised, jittered edge\n' +
      '  if (abs(x) > 1.0) discard;\n' +
      '  float fl = t * 9.0; vec3 base = mix(vec3(1.0, 0.0, 0.70), vec3(0.36, 0.0, 1.0), 0.65 + 0.35 * sin(y * 1.6 - fl * 0.8));                              // solid magenta-violet fill\n' +
      '  float s1 = band(x, 0.5 * sin(y * 2.3 - fl * 1.1), 0.5), s2 = band(x, 0.5 * sin(y * 1.9 - fl * 1.5 + 2.1), 0.36), s3 = band(x, 0.5 * sin(y * 2.7 - fl * 1.3 + 4.0), 0.4), s4 = band(x, 0.16 * sin(y * 3.1 - fl * 1.9 + 1.0), 0.16);\n' +
      '  float pulse = 0.75 + 0.25 * sin(y * 5.0 - fl * 2.4); s1 = smoothstep(0.42, 0.52, s1); s2 = smoothstep(0.42, 0.52, s2); s3 = smoothstep(0.42, 0.52, s3);\n' +
      '  vec3 c = base; c = mix(c, vec3(0.0, 0.88, 1.0), clamp(s1 * pulse * 1.3, 0.0, 1.0)); c = mix(c, vec3(1.0, 0.1, 0.78), clamp(s2 * pulse, 0.0, 1.0) * 0.9); c = mix(c, vec3(0.32, 0.18, 1.0), clamp(s3 * pulse, 0.0, 1.0) * 0.8); c += vec3(0.25, 0.2, 0.25) * s4 * s4 * (1.0 - v);\n' +
      '  float a = 1.0 - smoothstep(0.9, 1.0, v); gl_FragColor = vec4(min(c, vec3(1.0)) * 0.84, a); }' });
  const glow = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false, fog: false, uniforms: { ...uniforms, widen: { value: 1.7 } }, vertexShader: vs,
    fragmentShader: 'varying vec2 vQ; uniform float len; uniform float shortT; void main(){ float v = vQ.y / (len * shortT); float a = pow(max(0.0, 1.0 - abs(vQ.x)), 2.0) * (0.28 - 0.16 * v); gl_FragColor = vec4(vec3(0.9, 0.3, 1.0) * a, a); }' });
  const m = new THREE.Mesh(geo, core); m.frustumCulled = false; m.renderOrder = 5; m.name = 'trail'; m.position.set(0, -0.1, -0.05);
  const g2 = new THREE.Mesh(geo, glow); g2.frustumCulled = false; g2.renderOrder = 4; g2.name = 'trail_glow'; m.add(g2); m.userData.glow = g2;
  for (const k of ['t', 'len', 'amp', 'w', 'gain', 'shortT', 'curl']) g2.material.uniforms[k] = core.uniforms[k];
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.46, 0.7, 48), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false, fog: false, uniforms: core.uniforms,
    vertexShader: 'varying vec2 vU; void main(){ vU = position.xy; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'varying vec2 vU; uniform float t; void main(){ float d = length(vU); float k = smoothstep(0.46, 0.58, d) * (1.0 - smoothstep(0.58, 0.70, d)); vec3 c = mix(vec3(1.0, 0.35, 0.9), vec3(0.6, 1.0, 1.0), smoothstep(0.5, 0.64, d)); float fl = 0.85 + 0.15 * sin(t * 30.0); gl_FragColor = vec4(c * k * 1.2 * fl, k); }' }));
  ring.scale.set(0.8, 0.3, 1); ring.position.set(0, 0.02, -0.1); ring.renderOrder = 6; ring.name = 'halo'; m.add(ring);
  return m;
}

// ---- THE TRAIL, round 3 (10 Dec, the orchestrator: "theirs is LIGHT: a white-hot core running its length, cyan and pink strands brighter than anything else in the frame that bloom past the column's edge, crisp ribbon edges that ripple, the colour shifting along its length, fading and flickering toward the bottom").
// Two meshes sharing one quad shape (about the egg's width, tapering slightly, solid): the BASE (normal blended, never darker than the sky: a pink-to-cyan fill at value ~0.95 whose hue drifts down the column, a white-cyan CORE of 22% of the width, a rippling crisp edge, flicker and a fade at the very bottom)
// and the LIGHT (additive, 1.9x wider: inside the column bright pink and cyan strands plus extra core white, so the values cross the bloom threshold; outside it a soft cyan-pink glow that blooms past the edge). The ring at the egg is a bright cyan-white additive ellipse.
export function makeTrail() {
  const geo = new THREE.PlaneGeometry(1, 1, 1, 1); geo.translate(0, -0.5, 0);
  const vs = 'varying vec2 vQ; uniform float len; uniform float w; uniform float widen; uniform float shortT; uniform float curl;\n' +
    'void main(){ float v = -position.y; float L = len * shortT; float hw = 0.29 * w * (1.0 - 0.4 * v) * widen; vQ = vec2(position.x * 2.0, v * L); vec3 p = vec3(position.x * 2.0 * hw + curl * 2.2 * v * sin(v * 5.0 + 0.6), -v * L, 0.0); gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }';
  const uniforms = { t: { value: 0 }, len: { value: 5.2 }, amp: { value: 1 }, w: { value: 1.2 }, gain: { value: 1 }, shortT: { value: 1 }, curl: { value: 0 } };
  const core = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, blending: THREE.NormalBlending, side: THREE.DoubleSide, toneMapped: false, fog: false, uniforms: { ...uniforms, widen: { value: 1 } }, vertexShader: vs,
    fragmentShader: HASH + 'varying vec2 vQ; uniform float t; uniform float len; uniform float shortT;\n' +
      'void main(){ float v = vQ.y / (len * shortT); float y = vQ.y; float fl = t * 9.0; float row = floor(y / 0.12); float ft = floor(t * 14.0);\n' +
      '  float x = vQ.x; float xq = floor(x * 7.0 + 0.5) / 7.0; x = mix(x, xq, 0.35) + (h13(vec3(row, 3.0, ft)) - 0.5) * 0.05;\n' +
      '  float edge = 1.0 + 0.06 * sin(y * 7.0 - fl * 1.7) + 0.03 * sin(y * 17.0 - fl * 2.6); if (abs(x) > edge) discard;                                            // crisp rippling edge\n' +
      '  float hue = 0.5 + 0.5 * sin(y * 1.9 - fl * 0.9); vec3 fill = hue < 0.5 ? mix(vec3(1.0, 0.2, 0.9), vec3(0.45, 0.1, 1.0), hue * 2.0) : mix(vec3(0.45, 0.1, 1.0), vec3(0.0, 0.85, 1.0), hue * 2.0 - 1.0);   // pink -> violet -> cyan (never through grey) fill = mix(fill, vec3(0.55, 0.3, 1.0), 0.22 * (0.5 + 0.5 * sin(x * 4.0 + y * 2.0 - fl)));   // colour shifts along the length\n' +
      '  { float rs = floor((y - fl * 0.55) / 0.42); float hr = h13(vec3(rs, 21.0, floor(t * 5.0))); if (hr < 0.14) fill = vec3(0.15, 1.0, 0.45); else if (hr < 0.22) fill = vec3(0.75, 1.0, 1.0); }   \n' +
      '  float cx = 0.07 * sin(y * 2.6 - fl * 1.3); float k = smoothstep(0.25, 0.10, abs(x - cx)); vec3 c = mix(fill, vec3(0.7, 1.0, 1.0), k);              // the white-cyan core, ~22% of the width\n' +
      '  float fk = 0.93 + 0.07 * h13(vec3(row, 5.0, ft)); c *= fk; c *= 1.0 - 0.28 * v * step(0.65, h13(vec3(row, 9.0, ft)));\n' +
      '  float a = 1.0 - smoothstep(0.8, 1.0, v); gl_FragColor = vec4(min(c, vec3(1.0)), a); }' });
  const glow = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false, fog: false, uniforms: { ...uniforms, widen: { value: 1.9 } }, vertexShader: vs,
    fragmentShader: HASH + 'varying vec2 vQ; uniform float t; uniform float len; uniform float shortT;\n' +
      'float band(float x, float c, float wd){ float d = (x - c) / wd; return exp(-d * d); }\n' +
      'void main(){ float v = vQ.y / (len * shortT); float y = vQ.y; float fl = t * 9.0; float xc = vQ.x * 1.9; float ax = abs(xc); float fade = 1.0 - smoothstep(0.7, 1.0, v); float fk = 0.85 + 0.15 * h13(vec3(floor(y / 0.12), 11.0, floor(t * 14.0)));\n' +
      '  vec3 add = vec3(0.0);\n' +
      '  if (ax < 1.0) { float p1 = band(xc, 0.5 * sin(y * 2.3 - fl * 1.2), 0.16), p2 = band(xc, 0.5 * sin(y * 1.9 - fl * 1.6 + 2.1), 0.14), c1 = band(xc, 0.5 * sin(y * 2.7 - fl * 1.4 + 4.0), 0.15), w0 = band(xc, 0.07 * sin(y * 2.6 - fl * 1.3), 0.13);\n' +
      '    add = vec3(1.0, 0.1, 0.8) * p1 * 0.5 + vec3(0.0, 0.8, 1.0) * c1 * 0.5 + vec3(0.9, 0.2, 1.0) * p2 * 0.35 + vec3(0.6, 1.0, 1.0) * w0 * 0.55; }\n' +
      '  else { float g = exp(-(ax - 1.0) * 4.5); add = mix(vec3(1.0, 0.2, 0.9), vec3(0.1, 0.9, 1.0), 0.5 + 0.5 * sin(y * 0.8 - fl * 0.9)) * g * 0.16; }\n' +
      '  add *= fade * fk; gl_FragColor = vec4(add, 1.0); }' });
  const m = new THREE.Mesh(geo, core); m.frustumCulled = false; m.renderOrder = 5; m.name = 'trail'; m.position.set(0, -0.1, -0.05);
  const g2 = new THREE.Mesh(geo, glow); g2.frustumCulled = false; g2.renderOrder = 6; g2.name = 'trail_glow'; m.add(g2); m.userData.glow = g2;
  for (const k of ['t', 'len', 'amp', 'w', 'gain', 'shortT', 'curl']) g2.material.uniforms[k] = core.uniforms[k];
  // the glowing RING at the egg: cyan-white, bright, additive, breathing
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.44, 0.74, 48), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false, fog: false, uniforms: core.uniforms,
    vertexShader: 'varying vec2 vU; void main(){ vU = position.xy; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'varying vec2 vU; uniform float t; void main(){ float d = length(vU); float k = smoothstep(0.44, 0.57, d) * (1.0 - smoothstep(0.57, 0.74, d)); vec3 c = mix(vec3(0.3, 1.0, 1.0), vec3(1.0), smoothstep(0.5, 0.58, d) * (1.0 - smoothstep(0.58, 0.66, d))); float fl = 0.88 + 0.12 * sin(t * 30.0); gl_FragColor = vec4(c * k * 2.0 * fl, k); }' }));
  ring.scale.set(0.95, 0.34, 1); ring.position.set(0, 0.02, -0.1); ring.renderOrder = 7; ring.name = 'halo'; m.add(ring);
  return m;
}

// ---- THE TRAIL IS THE EGG'S PATH (round 3, the owner: "the effects have a straight line on the egg. Not good"): a ribbon built each frame from the egg's RECORDED positions. Going up it streams below the egg; after the peak the egg turns and falls and within 0.3 s the ribbon swings to lie ABOVE the egg
// (the direction angle phi runs 0 -> pi), for the whole descent. The egg's sideways sway is recorded every frame; the ribbon at distance f along its length shows where the egg WAS f*1.8 s ago, so it lags and bends in soft S-curves. Same materials as makeTrail (core, white-hot core, light, glow); only the geometry is rebuilt each frame.
export const PATH_N = 48, PATH_LAG = 108;   // vertices, and frames of history the ribbon spans (1.8 s at 60 fps)
// the ribbon's centre at fraction f of its length, in the trail's LOCAL units (world / the trail's scale): shared by the mesh and by the wall's mirror (window.__egg.trailPts)
// the ribbon's ROOT (round 5): on the way down it starts at the egg's CENTRE (0.45 above the trail node, which sits 0.25 under the egg: the egg draws over it, so the trail comes out of the egg's top edge, touching it); plant gaptrail: 0.95, the old offset that left a gap above the egg
let ROOT_Y = 0.45; export const setRibbonRoot = (v) => { ROOT_Y = v; };
export function ribbonPoint(f, hist, phi, t, len) {
  const lag = Math.round(f * PATH_LAG), xNow = hist.length ? hist[hist.length - 1] : 0, xPast = hist.length > lag ? hist[hist.length - 1 - lag] : xNow;
  const xrel = (xPast - xNow) / 1.25 + 0.06 * f * Math.sin(f * 14 - t * 5), s = f * len, y0 = ROOT_Y * (1 - Math.cos(phi)) / 2;
  return [xrel + Math.sin(phi) * s, y0 - Math.cos(phi) * s];
}
export function makePathTrail() {
  const m = makeTrail(), g2 = m.userData.glow, N = PATH_N; const geo = new THREE.BufferGeometry();
  const pos = new Float32Array((N + 1) * 2 * 3), off = new Float32Array((N + 1) * 2 * 2), av = new Float32Array((N + 1) * 2), side = new Float32Array((N + 1) * 2), idx = [];
  for (let i = 0; i <= N; i++) { for (let k = 0; k < 2; k++) { av[i * 2 + k] = i / N; side[i * 2 + k] = k ? 1 : -1; } if (i < N) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); } }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('aOff', new THREE.BufferAttribute(off, 2)); geo.setAttribute('aV', new THREE.BufferAttribute(av, 1)); geo.setAttribute('aSide', new THREE.BufferAttribute(side, 1)); geo.setIndex(idx);
  const vs = 'attribute vec2 aOff; attribute float aV; attribute float aSide; varying vec2 vQ; uniform float len; uniform float widen; uniform float shortT;\n' +
    'void main(){ vQ = vec2(aSide, aV * len * shortT); vec3 p = position + vec3(aOff * widen, 0.0); gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }';
  for (const mesh of [m, g2]) { mesh.geometry = geo; mesh.material.vertexShader = vs; mesh.material.needsUpdate = true; }
  m.userData.update = ({ hist, phi, t }) => {
    const u = m.material.uniforms, len = u.len.value * u.shortT.value, w = u.w.value; const P = []; for (let i = 0; i <= N; i++) P.push(ribbonPoint(i / N, hist, phi, t, len));
    for (let i = 0; i <= N; i++) { const a = P[Math.max(0, i - 1)], b = P[Math.min(N, i + 1)]; let tx = b[0] - a[0], ty = b[1] - a[1]; const L = Math.hypot(tx, ty) || 1; tx /= L; ty /= L; const hw = 0.29 * w * (1 - 0.4 * i / N);
      for (let k = 0; k < 2; k++) { const j = i * 2 + k; pos[j * 3] = P[i][0]; pos[j * 3 + 1] = P[i][1]; pos[j * 3 + 2] = 0; off[j * 2] = -ty * hw * (k ? 1 : -1); off[j * 2 + 1] = tx * hw * (k ? 1 : -1); } }
    geo.attributes.position.needsUpdate = true; geo.attributes.aOff.needsUpdate = true; geo.computeBoundingSphere();
  };
  return m;
}

export function makeGhostTrail() {   // plant `ghosttrail` only: the faint additive fan the 11:00 review rejected
  const N = 40, pos = [], aP = [], aC = [], aL = [], idx = [], LANES = [-0.72, 0.5, -0.22, 0.78, 0.18, 0.0];   // each strand keeps its own lane, so the trail always has width; the weave rides on top
  STRANDS.forEach(([col, amp, waves, ph, wd, sp], k) => {
    const base = pos.length / 3;
    for (let i = 0; i <= N; i++) { const v = i / N; for (const side of [-0.5, 0.5]) { pos.push(side, -v, 0); aP.push(amp, waves, ph, wd); aC.push(col[0], col[1], col[2], sp); aL.push(LANES[k]); } }
    for (let i = 0; i < N; i++) { const a = base + i * 2; idx.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); }
  });
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('aP', new THREE.Float32BufferAttribute(aP, 4)); geo.setAttribute('aC', new THREE.Float32BufferAttribute(aC, 4)); geo.setAttribute('aL', new THREE.Float32BufferAttribute(aL, 1)); geo.setIndex(idx);
  const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false, fog: false,
    uniforms: { t: { value: 0 }, len: { value: TRAIL_LEN }, amp: { value: 1 }, w: { value: 1.2 }, gain: { value: 1 } },
    vertexShader: 'attribute vec4 aP; attribute vec4 aC; attribute float aL; varying vec4 vC; varying float vV; varying float vS; uniform float t; uniform float len; uniform float amp; uniform float w;\n' +
      'void main(){ float v = -position.y; vV = v; vS = position.x * 2.0; vC = aC; float swing = 0.55 * aP.x * (0.3 + 0.7 * v) * sin(v * aP.y * 6.2832 - t * aC.w + aP.z);\n' +
      '  float width = 0.22 * aP.w * (1.0 - 0.8 * v) * w; float root = aL * 0.65 * smoothstep(0.0, 0.1, v); float cx = (swing + root) * w * 0.75 * amp; vec3 p = vec3(cx + position.x * width, -v * len, 0.0); gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }',
    fragmentShader: 'varying vec4 vC; varying float vV; varying float vS; uniform float t; uniform float gain;\n' +
      'void main(){ float fall = pow(max(1.0 - vV, 0.0), 0.85); float across = 1.0 - pow(min(abs(vS), 1.0), 2.2); float core = pow(max(1.0 - abs(vS), 0.0), 4.0);\n' +
      '  float flick = 0.88 + 0.12 * sin(t * 24.0 + vV * 30.0 + vC.x * 9.0); float a = fall * across * flick * smoothstep(0.0, 0.12, vV);\n' +
      '  vec3 c = vC.rgb * (0.95 + 0.35 * core); gl_FragColor = vec4(c * min(a * 2.3, 1.0) * gain, min(a * 1.0, 1.0) * gain); }' });
  const m = new THREE.Mesh(geo, mat); m.frustumCulled = false; m.renderOrder = 5; m.name = 'trail'; m.position.set(0, -0.1, -0.05);
  // the egg's glow: a soft additive halo round it
  const halo = new THREE.Mesh(new THREE.CircleGeometry(0.8, 32), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false,
    vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 vU; void main(){ float d = length(vU-0.5)*2.; float a = pow(max(0.,1.-d),2.4); gl_FragColor = vec4(vec3(1.0,0.62,0.95)*a*0.16, a*0.16); }' }));
  halo.position.set(0, 0.55, -0.1); halo.renderOrder = 4; halo.name = 'halo'; m.add(halo); return m;
}

// ---- the OLD trail (plant `candytrail` only: the opaque candy twist the 10 Dec 09:55 amendment replaced): a FAT BRAIDED RAINBOW RIBBON (10 Dec, the lift-off read: pink, cyan and purple strands twisting round each other, sparkles), wider than the egg, additive-looking, wobbling, fading. Bloom does the glow.

export function makeCandyTrail() {
  const geo = new THREE.PlaneGeometry(1, 1, 1, 60); geo.translate(0, -0.5, 0);
  const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.NormalBlending, side: THREE.DoubleSide, toneMapped: false, fog: false,
    uniforms: { t: { value: 0 }, len: { value: TRAIL_LEN }, amp: { value: 1 }, w: { value: 1.2 } },
    vertexShader: 'varying vec2 vU; uniform float t; uniform float len; uniform float amp; uniform float w; void main(){ vU = uv; float v = 1.0 - uv.y; vec3 p = position; p.x *= mix(w, w*0.42, pow(v, 0.8)); p.x += sin(v*9.0 - t*8.0) * 0.06 * v * amp; p.y *= len; gl_Position = projectionMatrix*modelViewMatrix*vec4(p,1.); }',
    fragmentShader: 'varying vec2 vU; uniform float t;\n' +
      'float h21(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }\n' +
      'void main(){ float v = 1.0 - vU.y; float x = (vU.x - 0.5) * 2.0;\n' +
      '  vec3 cols[3]; cols[0] = vec3(1.0, 0.28, 0.72); cols[1] = vec3(0.16, 0.95, 1.0); cols[2] = vec3(0.62, 0.34, 1.0);\n' +
      '  vec3 acc = vec3(0.0); float wsum = 0.0, cover = 0.0;\n' +
      '  for (int i = 0; i < 3; i++) { float ph = v * 10.0 - t * 7.0 + float(i) * 2.0944; float xc = sin(ph) * 0.52; float depth = cos(ph); float d = abs(x - xc); float m = smoothstep(0.46, 0.30, d); float rim = smoothstep(0.30, 0.18, d); vec3 c = cols[i] * (0.62 + 0.5 * rim) * (0.78 + 0.22 * depth); float wt = m * exp(2.6 * depth); acc += c * wt; wsum += wt; cover = max(cover, m); }\n' +
      '  vec3 c = acc / max(wsum, 1e-4);\n' +
      '  vec2 cell = vec2(floor(x * 5.0), floor(v * 46.0 - t * 4.0)); float hh = h21(cell); float tw = step(0.9, hh) * (0.55 + 0.45 * sin(t * 22.0 + hh * 40.0)); c += vec3(1.0) * tw * 0.9;\n' +
      '  float edge = 1.0 - pow(abs(x), 6.0); float a = pow(1.0 - v, 0.5) * edge * max(cover, tw) ; gl_FragColor = vec4(c, clamp(a * 1.5, 0., 1.)); }' });
  const m = new THREE.Mesh(geo, mat); m.frustumCulled = false; m.renderOrder = 5; m.name = 'trail'; m.position.set(0, -0.1, -0.05);
  // a soft halo round the egg
  const halo = new THREE.Mesh(new THREE.CircleGeometry(0.95, 32), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false,
    vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 vU; void main(){ float d = length(vU-0.5)*2.; float a = pow(max(0.,1.-d),2.2); gl_FragColor = vec4(vec3(1.0,0.45,0.9)*a*1.1, a*0.8); }' }));
  halo.position.set(0, 0.45, -0.1); halo.renderOrder = 4; m.add(halo); return m;
}

// ---- gift boxes: "x2 LUCK", floating into the egg's path and popping when collected
function labelTex() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d'); g.font = '700 74px Fredoka, sans-serif'; g.textAlign = 'center'; g.lineJoin = 'round';
  g.lineWidth = 16; g.strokeStyle = '#1b1450'; g.strokeText('x2', 128, 76); g.fillStyle = '#fff'; g.fillText('x2', 128, 76); g.font = '700 38px Fredoka, sans-serif'; g.lineWidth = 10; g.strokeText('LUCK', 128, 118); g.fillStyle = '#7dff6a'; g.fillText('LUCK', 128, 118);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
export function makePickup(yb, side) {
  const g = new THREE.Group(); g.userData = { yb, side, collected: false, pop: -1 };
  const em = (c, e) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: e, roughness: 0.4 });
  const box = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.9, 1.0), em(0xff3dcb, 0.35));
  const rib1 = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.94, 0.18), em(0xffe14a, 0.4)); const rib2 = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.94, 1.04), rib1.material);
  const lid = new THREE.Mesh(new THREE.BoxGeometry(1.14, 0.22, 1.14), em(0xff7ee0, 0.35)); lid.position.y = 0.55;
  // the green clover on the front
  const clover = new THREE.Group(); const gm = em(0x3fdc4a, 0.6);
  for (const [x, y] of [[-0.13, 0.13], [0.13, 0.13], [-0.13, -0.13], [0.13, -0.13]]) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 8), gm); l.scale.z = 0.35; l.position.set(x, y, 0); clover.add(l); }
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.3, 6), gm); stem.position.set(0.04, -0.3, 0); stem.rotation.z = 0.35; clover.add(stem); clover.position.set(0, 0.08, 0.53); clover.scale.setScalar(1.1);
  const lab = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.4), new THREE.MeshBasicMaterial({ map: labelTex(), transparent: true, toneMapped: false })); lab.position.set(0, -0.3, 0.52);
  // glowing rays behind it
  const rays = new THREE.Mesh(new THREE.CircleGeometry(2.0, 48), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, uniforms: { t: { value: 0 } },
    vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'varying vec2 vU; uniform float t; void main(){ vec2 p = vU-0.5; float d = length(p)*2.; float a = atan(p.y,p.x); float r = 0.5+0.5*sin(a*10.0+t*1.5); float fall = pow(max(0.,1.-d),1.5); gl_FragColor = vec4(vec3(1.0,0.75,0.95)*(0.35+0.9*r)*fall, fall*(0.3+0.7*r)); }' })); rays.position.z = -0.5;
  g.add(rays, box, rib1, rib2, lid, clover, lab); g.userData.parts = { box, lab, glow: rays, rays }; return g;
}

// ---- bursts: white puffs when the egg punches a cloud layer, gold stars for PERFECT, shell on the crack
export class Puffs {
  constructor(scene) { this.scene = scene; this.list = []; this.geo = new THREE.SphereGeometry(0.5, 12, 9); this.mat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xaad0ff, emissiveIntensity: 0.6, roughness: 1, transparent: true }); this.count = 0; }
  burst(pos, n = 18, spread = 6) {
    this.count++;
    for (let i = 0; i < n; i++) { const m = new THREE.Mesh(this.geo, this.mat.clone()); const a = (i / n) * 6.283 + Math.random() * 0.3; const s = 0.4 + Math.random() * 0.8;
      m.position.copy(pos); m.scale.setScalar(s); m.userData = { v: new THREE.Vector3(Math.cos(a) * spread * (0.5 + Math.random()), Math.sin(a) * spread * (0.5 + Math.random()) * 0.8, 0.5 + Math.random() * 2), life: 0, s }; this.scene.add(m); this.list.push(m); }
  }
  update(dt) { this.list = this.list.filter((m) => { const u = m.userData; u.life += dt; m.position.addScaledVector(u.v, dt); u.v.multiplyScalar(1 - 2.2 * dt); const k = u.life / 0.9; m.scale.setScalar(u.s * (1 + k * 1.6)); m.material.opacity = clamp(1 - k); if (k >= 1) { this.scene.remove(m); m.material.dispose(); return false; } return true; }); }
}
export function shellBurst(scene, pos, rand) {
  const items = [];
  // the shards go UP and SIDEWAYS, never toward the camera (phase 1 nit: they covered Bo's face): x carries the spread, z is a small push AWAY from the camera
  for (let i = 0; i < 12; i++) { const a = rand() * 6.283, sp = 1.4 + rand() * 1.8; items.push({ p: pos.clone().add(new THREE.Vector3(Math.cos(a) * 0.25, 0.15, -Math.abs(Math.sin(a)) * 0.2)), v: new THREE.Vector3(Math.cos(a) * sp * 1.7, 5.4 + rand() * 2.6, -Math.abs(Math.sin(a)) * sp * 0.5), w: new THREE.Vector3(rand() * 12 - 6, rand() * 12 - 6, rand() * 12 - 6), s: 0.16 + rand() * 0.18, c: 0xffffff, fadeAt: 1.8, life: 2.4 }); }
  return new Debris(scene, shardOf(), items, { gravity: 14, bounce: 0.3, floorY: 0.1 });
}

// ---- SPEED STREAKS on a 2D canvas over the picture (10 Dec, the whole-frame round): theirs are 4-6 LONG white streaks, nearly vertical, that slide down the frame at different speeds (parallax), far fewer and longer than the old radial warp lines.
// Five streaks: a lane each (x as a fraction of the width), a depth d (0.6-1.6: nearer = faster, longer, thicker), a lean of a few degrees. `strength` (0..1) is the climb's speed; below 0.02 nothing is drawn.
export function makeSpeedLines(canvas) {
  const g = canvas.getContext('2d'); let W = 0, H = 0, dpr = 1;
  const S = [[0.09, 1.5, -0.05, 0.1], [0.27, 0.8, 0.04, 0.55], [0.71, 1.2, -0.03, 0.3], [0.88, 1.7, 0.06, 0.8], [0.96, 0.65, -0.04, 0.45]];   // x, depth, lean (rad), phase
  return {
    resize(w, h, d) { dpr = d; W = canvas.width = Math.round(w * d); H = canvas.height = Math.round(h * d); },
    count() { return S.length; },
    draw(on, strength, t) {
      g.clearRect(0, 0, W, H); if (!on || strength <= 0.02) return; g.lineCap = 'round';
      for (const [x, d, lean, ph] of S) { const L = H * (0.34 + 0.3 * strength) * d, span = H + 2 * L, y = ((t * (0.35 + 0.9 * strength) * d + ph) % 1) * span - L;   // top of the streak, sliding down
        const x0 = x * W + lean * y, x1 = x0 + lean * L; g.strokeStyle = `rgba(255,255,255,${Math.min(0.8, 0.45 + 0.3 * strength) * Math.min(1, 0.55 + 0.25 * d)})`; g.lineWidth = (2.4 + 2.6 * d) * dpr;
        g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y + L); g.stroke(); }
    },
  };
}

// ---- THE BURST and the shed sparkles: three.quarks 0.17.1 (MIT, vendored from the proven-stack copy). One BatchedRenderer; every system is paused until a throw fires it.
function dotTex(kind) {
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  if (kind === 'ring') { const gr = g.createRadialGradient(32, 32, 22, 32, 32, 31); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.55, 'rgba(255,255,255,1)'); gr.addColorStop(0.8, 'rgba(255,255,255,0.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); }
  else { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 31); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(kind === 'streak' ? 0.35 : 0.2, 'rgba(255,255,255,0.85)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const grad = (cols, alphas) => new Gradient(cols.map(([r, g, b, p]) => [new QV3(r, g, b), p]), alphas);
// ---- THE DOME OF LIGHT ARCS (whole-frame round): cyan-white ribbons arching up and over him from the ground, the way their release frame shows. Ours are strip geometry in one draw call: each ribbon is a parabola (a fountain jet) from near the axis out to
// its own radius, widened in the vertex shader perpendicular to the view (so it stays a bright thin line from any side), grown from the ground up over about 0.06 s and faded by 0.4 s. Additive, depth-tested, so the towers behind and Bo stay readable through them.
export function makeArcs(scene, { n = 9, segs = 30 } = {}) {
  const pos = [], tan = [], side = [], aU = [], aS = [], idx = [];
  const geo = new THREE.BufferGeometry(); const uni = { age: { value: 99 }, width: { value: 0.1 } };
  const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: true, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false, fog: false, uniforms: uni,
    vertexShader: 'attribute vec3 aT; attribute float aSide; attribute float aU; attribute float aSeed; varying float vU; varying float vSide; varying float vSeed; uniform float width;\n' +
      'void main(){ vU = aU; vSide = aSide; vSeed = aSeed; vec4 mv = modelViewMatrix * vec4(position, 1.0); vec3 t = normalize(mat3(modelViewMatrix) * aT); vec3 vd = normalize(-mv.xyz); vec3 o = normalize(cross(t, vd)); float wd = width * (0.6 + 0.9 * aSeed) * (aSeed > 0.7 ? 1.6 : 1.0) * (1.0 - 0.4 * aU) * (-mv.z / 4.0); mv.xyz += o * aSide * wd; gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'varying float vU; varying float vSide; varying float vSeed; uniform float age;\n' +
      'void main(){ float head = clamp(age / (0.05 + 0.05 * vSeed), 0.0, 1.0); if (vU > head) discard; float tail = clamp((age - 0.10) / 0.28, 0.0, 1.0); float edge = 1.0 - pow(abs(vSide), 2.0); float hot = smoothstep(0.22, 0.0, abs(vSide));\n' +
      '  float near = smoothstep(head - 0.5, head, vU); float a = edge * (1.0 - tail) * (0.55 + 0.45 * near); vec3 c = mix(vec3(0.1, 0.8, 1.0), vec3(1.0), hot); gl_FragColor = vec4(c * a * 1.1, a * 0.9); }' });
  const mesh = new THREE.Mesh(geo, mat); mesh.frustumCulled = false; mesh.renderOrder = 7; mesh.name = 'arcs'; mesh.visible = false; scene.add(mesh);
  let seedN = 0, age = 99;
  function build(feet, rand) {
    pos.length = tan.length = side.length = aU.length = aS.length = idx.length = 0;
    for (let i = 0; i < n; i++) {
      const lr = i % 2 ? 1 : -1, wide = rand() < 0.8, phi = wide ? (lr > 0 ? 0 : Math.PI) + (rand() - 0.5) * 0.7 : rand() * 6.283, r1 = 1.1 + 2.4 * Math.pow(rand(), 0.9), r0 = 0.25 + rand() * 0.7, H = 0.7 + r1 * (0.45 + rand() * 0.5), seed = rand(), cp = Math.cos(phi), sp = Math.sin(phi) * 0.55;
      const at = (s) => [feet.x + cp * (r0 + (r1 - r0) * s), feet.y + 0.05 + 4 * H * s * (1 - s), feet.z + sp * (r0 + (r1 - r0) * s)];
      const base = pos.length / 3;
      for (let k = 0; k <= segs; k++) { const s = k / segs, p = at(s), q = at(Math.min(1, s + 0.01)), q0 = at(Math.max(0, s - 0.01)); const tg = [q[0] - q0[0], q[1] - q0[1], q[2] - q0[2]];
        for (const sd of [-1, 1]) { pos.push(p[0], p[1], p[2]); tan.push(tg[0], tg[1], tg[2]); side.push(sd); aU.push(s); aS.push(seed); } }
      for (let k = 0; k < segs; k++) { const a = base + k * 2; idx.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); }
    }
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('aT', new THREE.Float32BufferAttribute(tan, 3)); geo.setAttribute('aSide', new THREE.Float32BufferAttribute(side, 1)); geo.setAttribute('aU', new THREE.Float32BufferAttribute(aU, 1)); geo.setAttribute('aSeed', new THREE.Float32BufferAttribute(aS, 1)); geo.setIndex(idx);
  }
  return { mesh, count: () => (mesh.visible ? n : 0), fire(feet, rand) { build(feet, rand || mulberry32(900 + (seedN++))); age = 0; uni.age.value = 0; mesh.visible = true; }, update(dt) { if (!mesh.visible) return; age += dt; uni.age.value = age; if (age > 0.5) mesh.visible = false; } };
}
export function makeBurst(scene, { phone = false } = {}) {
  const batch = new BatchedRenderer(); batch.name = 'quarks'; scene.add(batch);
  const tex = { dot: dotTex('dot'), streak: dotTex('streak'), ring: dotTex('ring') };
  const additive = (map) => new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false, side: THREE.DoubleSide });
  const systems = []; const make = (cfg, behaviors = [], rot = true) => { const ps = new ParticleSystem(cfg); behaviors.forEach((b) => ps.addBehavior(b)); if (rot) ps.emitter.rotation.x = -Math.PI / 2; scene.add(ps.emitter); batch.addSystem(ps); ps.pause(); systems.push(ps); return ps; };
  const W = new Vector4(1, 1, 1, 1), shrink = (a, b, c, d) => new SizeOverLife(new PiecewiseBezier([[new Bezier(a, b, c, d), 0]]));
  const fade = [[0, 0.95], [1, 0.9], [0.35, 0.55]];
  const whiteToCyan = new ColorOverLife(grad([[1, 1, 1, 0], [0.62, 0.97, 1.0, 0.3], [0.18, 0.72, 1.0, 1]], [[0.95, 0], [0.8, 0.3], [0, 1]]));
  // 1. the light streaks: a dome of stretched additive billboards fountaining up and out, white -> cyan -> nothing over about 0.25 s (ballistic, so they arc)
  const mkStreaks = (count, speed, size, lenF, life, name, angle = 1.25) => make({ duration: 0.2, looping: false, autoDestroy: false, worldSpace: true, maxParticle: count * 2,
    startLife: new IntervalValue(life[0], life[1]), startSpeed: new IntervalValue(speed[0], speed[1]), startSize: new IntervalValue(size[0], size[1]), startColor: new ConstantColor(W), emissionOverTime: new ConstantValue(0),
    emissionBursts: [{ time: 0, count: new ConstantValue(count), cycle: 1, interval: 0.01, probability: 1 }], shape: new ConeEmitter({ radius: 1.5, angle, thickness: 1 }),
    material: additive(tex.streak), renderMode: RenderMode.StretchedBillBoard, speedFactor: lenF, rendererEmitterSettings: { speedFactor: lenF, lengthFactor: 0 }, startRotation: new ConstantValue(0) },
    [new ApplyForce(new QV3(0, -1, 0), new ConstantValue(9)), whiteToCyan, shrink(1, 0.9, 0.6, 0.2)]);
  const streaksA = mkStreaks(phone ? 30 : 50, [16, 34], [0.05, 0.1], 2.3, [0.18, 0.3], 'thin');
  const streaksB = mkStreaks(phone ? 8 : 12, [11, 24], [0.12, 0.2], 1.3, [0.16, 0.26], 'fat', 1.0);
  // 2. the core glow at the egg (one soft billboard, hot white), and a second broad pale bloom behind it
  const core = make({ duration: 0.2, looping: false, autoDestroy: false, worldSpace: true, maxParticle: 4, startLife: new ConstantValue(0.2), startSpeed: new ConstantValue(0), startSize: new ConstantValue(2.2), startColor: new ConstantColor(W), emissionOverTime: new ConstantValue(0),
    emissionBursts: [{ time: 0, count: new ConstantValue(1), cycle: 1, interval: 0.01, probability: 1 }], shape: new SphereEmitter({ radius: 0.01 }), material: additive(tex.dot), renderMode: RenderMode.BillBoard },
    [new ColorOverLife(grad([[1, 1, 1, 0], [0.7, 1, 1, 0.5], [0.3, 0.8, 1, 1]], [[0.5, 0], [0.3, 0.6], [0, 1]])), shrink(0.6, 1.0, 1.15, 1.2)], false);
  // 3. the ground shock ring, flat on the turf, growing fast
  const ring = make({ duration: 0.2, looping: false, autoDestroy: false, worldSpace: true, maxParticle: 4, startLife: new ConstantValue(0.3), startSpeed: new ConstantValue(0), startSize: new ConstantValue(11), startColor: new ConstantColor(W), emissionOverTime: new ConstantValue(0),
    emissionBursts: [{ time: 0, count: new ConstantValue(1), cycle: 1, interval: 0.01, probability: 1 }], shape: new SphereEmitter({ radius: 0.01 }), material: additive(tex.ring), renderMode: RenderMode.HorizontalBillBoard },
    [new ColorOverLife(grad([[1, 1, 1, 0], [0.45, 0.95, 1, 0.4], [0.2, 0.7, 1, 1]], [[0.55, 0], [0.4, 0.4], [0, 1]])), shrink(0.08, 0.55, 0.9, 1.0)], false);
  // 4. the sparkle specks
  const specks = make({ duration: 0.2, looping: false, autoDestroy: false, worldSpace: true, maxParticle: 90, startLife: new IntervalValue(0.35, 0.75), startSpeed: new IntervalValue(3, 10), startSize: new IntervalValue(0.07, 0.16), startColor: new ConstantColor(W), emissionOverTime: new ConstantValue(0),
    emissionBursts: [{ time: 0, count: new ConstantValue(phone ? 30 : 48), cycle: 1, interval: 0.01, probability: 1 }], shape: new ConeEmitter({ radius: 0.9, angle: 1.4, thickness: 1 }), material: additive(tex.dot), renderMode: RenderMode.BillBoard },
    [new ApplyForce(new QV3(0, -1, 0), new ConstantValue(6)), new ColorOverLife(grad([[1, 1, 1, 0], [0.75, 1, 1, 0.5], [0.8, 0.6, 1, 1]], [[1, 0], [0.9, 0.5], [0, 1]])), shrink(1, 1, 0.6, 0)]);
  // the sparkles the trail sheds: they stay where the egg passed, so the camera riding the egg sees them slide away
  const shed = make({ duration: 1, looping: true, worldSpace: true, maxParticle: phone ? 60 : 110, startLife: new IntervalValue(0.35, 0.75), startSpeed: new IntervalValue(0.2, 1.0), startSize: new IntervalValue(0.05, 0.13), startColor: new ColorRange(new Vector4(1, 1, 1, 1), new Vector4(0.7, 0.95, 1, 1)),
    emissionOverTime: new ConstantValue(phone ? 28 : 45), shape: new SphereEmitter({ radius: 0.45, thickness: 1 }), material: additive(tex.dot), renderMode: RenderMode.BillBoard },
    [new ColorOverLife(grad([[1, 0.8, 1, 0], [0.7, 1, 1, 0.5], [1, 1, 1, 1]], [[1, 0], [0.9, 0.5], [0, 1]])), shrink(1, 1, 0.7, 0.1)], false);
  // the turf cubes and dirt chunks (debris.js: lit instanced cubes with their own gravity and tumble)
  const brick = { geo: new THREE.BoxGeometry(1, 1, 1), mat: new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.85, emissive: 0x335522, emissiveIntensity: 1.1 }), unit: 1 };
  // a white PUFF at his feet: four big soft billboards that swell and thin out (their frame: a white cloud at the thrower's boots)
  const puff = make({ duration: 0.2, looping: false, autoDestroy: false, worldSpace: true, maxParticle: 10, startLife: new IntervalValue(0.35, 0.55), startSpeed: new IntervalValue(0.6, 2.2), startSize: new IntervalValue(1.5, 2.3), startColor: new ConstantColor(W), emissionOverTime: new ConstantValue(0),
    emissionBursts: [{ time: 0, count: new ConstantValue(6), cycle: 1, interval: 0.01, probability: 1 }], shape: new SphereEmitter({ radius: 0.35, thickness: 1 }), material: additive(tex.dot), renderMode: RenderMode.BillBoard },
    [new ColorOverLife(grad([[1, 1, 1, 0], [0.95, 1, 1, 0.5], [0.8, 0.95, 1, 1]], [[0.55, 0], [0.4, 0.4], [0, 1]])), shrink(0.5, 1.0, 1.3, 1.5)], false);
  // the SPARKLE FOUNTAIN to his right (their frame: a column of blue-white sparkles climbing and falling beside the thrower), looping while the yard is on screen
  const fount = make({ duration: 1, looping: true, worldSpace: true, maxParticle: 90, startLife: new IntervalValue(0.9, 1.5), startSpeed: new IntervalValue(1.8, 3.4), startSize: new IntervalValue(0.04, 0.1), startColor: new ColorRange(new Vector4(1, 1, 1, 1), new Vector4(0.55, 0.85, 1, 1)),
    emissionOverTime: new ConstantValue(phone ? 42 : 60), shape: new ConeEmitter({ radius: 0.1, angle: 0.3, thickness: 1 }), material: additive(tex.dot), renderMode: RenderMode.BillBoard },
    [new ApplyForce(new QV3(0, -1, 0), new ConstantValue(2.6)), new ColorOverLife(grad([[1, 1, 1, 0], [0.7, 0.95, 1, 0.5], [0.4, 0.7, 1, 1]], [[1, 0], [0.9, 0.5], [0, 1]])), shrink(1, 1, 0.7, 0.2)]);
  fount.pause(); let fountOn = false;
  // the BLOCKY FRAGMENTS shed around the egg in flight: small rectangles in magenta, cyan, green and white that drift off and fade (their frames: ring pieces round the egg)
  const rect = (() => { const c = document.createElement('canvas'); c.width = c.height = 16; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 16, 16); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const frags = make({ duration: 1, looping: true, worldSpace: true, maxParticle: phone ? 60 : 100, startLife: new IntervalValue(0.5, 1.1), startSpeed: new IntervalValue(0.6, 2.4), startSize: new IntervalValue(0.07, 0.24), startRotation: new IntervalValue(0, 3.14),
    startColor: new ColorRange(new Vector4(1, 0.1, 0.8, 1), new Vector4(0.1, 1, 0.9, 1)), emissionOverTime: new ConstantValue(phone ? 26 : 40), shape: new SphereEmitter({ radius: 0.7, thickness: 1 }), material: additive(rect), renderMode: RenderMode.BillBoard },
    [new ColorOverLife(grad([[1, 0.2, 0.9, 0], [0.2, 1, 0.5, 0.4], [1, 1, 1, 1]], [[1, 0], [0.9, 0.6], [0, 1]])), shrink(1, 1, 0.8, 0.4)], false);
  frags.pause(); let fragsOn = false;
  const arcs = makeArcs(scene);
  let debris = null; const shedOn = { v: false };
  return {
    batch, systems, arcs, update(dt) { batch.update(dt); arcs.update(dt); if (debris) { debris.update(dt); if (debris.done) debris = null; } },
    fire(feet, eggPos, rand) {
      const QP = new URLSearchParams(location.search), OFF = (QP.get('burstoff') || '').split(',').concat(QP.get('plant') === 'noarcs' ? ['arcs'] : []); // dev only: ?burstoff=arcs,core,ring,puff,streaks,specks,debris mutes pieces so each can be looked at alone
      if (!OFF.includes('arcs')) arcs.fire(feet.clone().add(new THREE.Vector3(0, 0, 0)), mulberry32(Math.floor(rand() * 1e9))); puff.emitter.position.copy(feet).add(new THREE.Vector3(0, 0.25, 0.2)); puff.emitter.updateMatrixWorld(true); if (!OFF.includes('puff')) puff.restart();
      for (const ps of [...(OFF.includes('streaks') ? [] : [streaksA, streaksB]), ...(OFF.includes('specks') ? [] : [specks])]) { ps.emitter.position.copy(feet).add(new THREE.Vector3(0, 0.15, 0.1)); ps.emitter.updateMatrixWorld(true); ps.restart(); }
      core.emitter.position.copy(eggPos); core.emitter.updateMatrixWorld(true); if (!OFF.includes('core')) core.restart(); ring.emitter.position.copy(feet).add(new THREE.Vector3(0, 0.12, 0)); ring.emitter.updateMatrixWorld(true); if (!OFF.includes('ring')) ring.restart();
      const items = []; for (let k = 0; k < 44; k++) { const a = rand() * 6.283, out = 2.4 + rand() * 4.6, dirt = k % 3 === 2; items.push({ p: feet.clone().add(new THREE.Vector3(Math.cos(a) * 0.55, 0.2, Math.sin(a) * 0.3 - 0.1)), v: new THREE.Vector3(Math.cos(a) * out, 2.6 + rand() * 4.4, Math.sin(a) * out * 0.55 - 0.2), w: new THREE.Vector3(rand() * 14 - 7, rand() * 14 - 7, rand() * 14 - 7), s: dirt ? 0.05 + rand() * 0.07 : 0.07 + rand() * 0.1, c: dirt ? [0x7b4a28, 0x5f3a1e, 0x8a5a33][k % 3] : [0x4fe040, 0x2fbf3a, 0x6bf04a][k % 3], fadeAt: 0.9, life: 1.4 }); }
      if (debris) { scene.remove(debris.mesh); } if (!OFF.includes('debris')) debris = new Debris(scene, brick, items, { gravity: 16, bounce: 0.3, floorY: 0.1 });
    },
    shed(on, at) { if (on && !shedOn.v) shed.restart(); if (!on && shedOn.v) shed.stop(); shedOn.v = on; if (on) { shed.emitter.position.copy(at); shed.emitter.updateMatrixWorld(true); } },
    fragments(on, at) { if (on && !fragsOn) frags.restart(); if (!on && fragsOn) frags.stop(); fragsOn = on; if (on) { frags.emitter.position.copy(at); frags.emitter.updateMatrixWorld(true); } },
    debrisMesh() { return debris && !debris.done ? debris.mesh : null; }, debrisPoints() { return debris && !debris.done ? debris.items.map((it) => it.p) : []; },
    impact(feet, rand) { // the landing: turf cubes and dirt thrown up, a ground ring and a puff (the white-cyan flash itself is the page's, main.js)
      ring.emitter.position.copy(feet).add(new THREE.Vector3(0, 0.12, 0)); ring.emitter.updateMatrixWorld(true); ring.restart(); puff.emitter.position.copy(feet).add(new THREE.Vector3(0, 0.3, 0.2)); puff.emitter.updateMatrixWorld(true); puff.restart();
      const items = []; for (let k = 0; k < 40; k++) { const a = rand() * 6.283, out = 1.5 + rand() * 4, dirt = k % 3 === 2; items.push({ p: feet.clone().add(new THREE.Vector3(Math.cos(a) * 0.3, 0.2, Math.sin(a) * 0.3)), v: new THREE.Vector3(Math.cos(a) * out, 4 + rand() * 6, Math.sin(a) * out * 0.6), w: new THREE.Vector3(rand() * 14 - 7, rand() * 14 - 7, rand() * 14 - 7), s: dirt ? 0.07 + rand() * 0.1 : 0.1 + rand() * 0.16, c: dirt ? [0x7b4a28, 0x5f3a1e][k % 2] : [0x4fe040, 0x2fbf3a, 0x6bf04a][k % 3], fadeAt: 1.0, life: 1.5 }); }
      if (debris) scene.remove(debris.mesh); debris = new Debris(scene, brick, items, { gravity: 16, bounce: 0.3, floorY: 0.1 }); },
    fountain(on, at) { if (on && !fountOn) fount.restart(); if (!on && fountOn) fount.stop(); fountOn = on; if (on) { fount.emitter.position.copy(at); fount.emitter.updateMatrixWorld(true); } }, count() { return systems.reduce((n, p) => n + (p.particleNum || 0), 0); }, arcCount() { return arcs.count(); },
  };
}
