// HAND OVER FIST: THE LOOK. One palette (six hues), one light, the glbs dressed from node names. No textures, no bloom, flat shading.
// B1 owns this file. Game logic (physics, input, AI) lives elsewhere and only calls setupLook / loadArt / poseApe.
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

export const PALETTE = {            // DESIGN section 8: six hues, a light/dark step allowed
  fur: 0x6B3E26, furLit: 0x8A5232, furDark: 0x4A2918, skin: 0xE8B58A,
  sand: 0xC9A57A, sandDark: 0xB08D63, sandLight: 0xD9BB91,
  moss: 0x4F7A3A, mossDark: 0x3C6030, teal: 0x2F5A5E, gold: 0xF2A33A,
};
const SUN_DIR = [-0.90, 0.42, -0.26];  // from the west-south-west, low and warm (x east, z north)

export function setupLook(THREE, renderer, scene, { phone = false } = {}) {
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const FOG = 0x5B8279; scene.fog = new THREE.FogExp2(FOG, 0.02);
  // gradient sky dome: warm cream horizon (toward the sun) to a dusty teal-blue zenith, a soft sun glow in the WSW; away from the sun the horizon matches the fog
  const sd = new THREE.Vector3(...SUN_DIR).normalize();
  const dome = new THREE.Mesh(new THREE.SphereGeometry(400, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { sun: { value: sd }, hor: { value: new THREE.Color(0xF3D9A4) }, zen: { value: new THREE.Color(0x5E8FA0) }, fog: { value: new THREE.Color(FOG) } },
    vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: 'uniform vec3 sun,hor,zen,fog; varying vec3 vD; void main(){ vec3 d=normalize(vD); float h=clamp(d.y,0.0,1.0); vec2 a=normalize(d.xz+1e-5), s=normalize(sun.xz); float toward=smoothstep(-0.2,1.0,dot(a,s)); vec3 horiz=mix(fog,hor,0.32+0.68*toward); vec3 band=mix(horiz,mix(fog,hor,0.18),smoothstep(0.0,0.35,h)); vec3 c=mix(band,zen,pow(h,0.5)); float g=max(dot(d,sun),0.0); c+=vec3(1.0,0.82,0.55)*(pow(g,6.0)*0.35+pow(g,60.0)*0.8); c=mix(fog,c,smoothstep(-0.25,0.02,d.y)); gl_FragColor=vec4(c,1.0);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n }' }));
  dome.renderOrder = -1; dome.frustumCulled = false; scene.add(dome); scene.background = new THREE.Color(FOG);
  const sun = new THREE.DirectionalLight(0xFFD2A0, 4.6);
  const d = new THREE.Vector3(...SUN_DIR).normalize().multiplyScalar(70); sun.position.copy(d);
  sun.target.position.set(0, 3, 4); scene.add(sun.target);
  sun.castShadow = true; const S = phone ? 1024 : 2048; sun.shadow.mapSize.set(S, S);
  const c = sun.shadow.camera; c.left = -34; c.right = 34; c.top = 30; c.bottom = -30; c.near = 10; c.far = 150;
  sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.04; scene.add(sun);
  const hemi = new THREE.HemisphereLight(0xFFEBC8, PALETTE.moss, 0.55); scene.add(hemi);
  // a weak fill from the camera's side so the ape is never a black silhouette (call followCamera(camera) each frame)
  const fill = new THREE.DirectionalLight(0xFFE2C0, 0.45); fill.castShadow = false; scene.add(fill, fill.target);
  const _d = new THREE.Vector3(); const followCamera = (cam) => { cam.getWorldDirection(_d); fill.position.copy(cam.position).addScaledVector(_d, -2).add(new THREE.Vector3(0.6, 1.2, 0)); fill.target.position.copy(cam.position).addScaledVector(_d, 8); };
  return { sun, hemi, fill, followCamera };
}

const mk = (THREE, color, o = {}) => new THREE.MeshStandardMaterial({ color, flatShading: true, roughness: 0.9, metalness: 0, ...o });
// the Idol's gold rim: a fresnel term added in the fragment shader (strength 0.5, power 3, #F2A33A = the palette's gold)
export const RIM = { color: 0xF2A33A, strength: 0.5, power: 3 };
function rim(THREE, m) {
  const c = new THREE.Color(RIM.color); m.userData.rim = { ...RIM };
  m.onBeforeCompile = (sh) => {
    sh.uniforms.rimColor = { value: c };
    sh.fragmentShader = sh.fragmentShader.replace('void main() {', 'uniform vec3 rimColor;\nvoid main() {').replace('#include <opaque_fragment>', `float rimF = pow(1.0 - clamp(dot(normalize(normal), normalize(vViewPosition)), 0.0, 1.0), ${RIM.power.toFixed(1)});\n outgoingLight += rimColor * rimF * ${RIM.strength.toFixed(2)};\n#include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'idolrim'; return m;
}
export function makeMaterials(THREE) {
  const P = PALETTE; const M = {
    fur: mk(THREE, P.furLit), furBase: mk(THREE, P.fur), furDark: mk(THREE, 0x3E2415), glint: mk(THREE, 0xFFFFFF, { emissive: 0xFFFFFF, emissiveIntensity: 0.6, roughness: 0.2 }), skin: mk(THREE, P.skin), ink: mk(THREE, 0x1B120C, { roughness: 0.35 }),
    earth: mk(THREE, 0x54442F), mud: mk(THREE, 0x574734), flaglo: mk(THREE, 0xB89D77), flagmid: mk(THREE, 0xC2A67F), flaghi: mk(THREE, 0xCCAE86),
    sandlo: mk(THREE, 0xC2A072), sandmid: mk(THREE, 0xCAA77C), sandhi: mk(THREE, 0xD2AE82),
    sand: mk(THREE, P.sand), sandDark: mk(THREE, P.sandDark), sandLight: mk(THREE, P.sandLight),
    stoneWet: mk(THREE, 0x3E5A58, { roughness: 0.25, metalness: 0.05 }),                      // the temple's polished, wet front: darker, shiny
    glyph: mk(THREE, 0x7F6240),
    moss: mk(THREE, 0x62924A), mossDark: mk(THREE, P.mossDark),
    idol: rim(THREE, mk(THREE, 0x5F6E3F)), idolDark: rim(THREE, mk(THREE, 0x424C2C)),   // round 3b: back to B1's dark mossy stone (mossDark 0.7 + sandDark 0.3; arms and fists x 0.7), with a gold fresnel rim so it separates from shadowed stone
    gold: mk(THREE, P.gold, { emissive: P.gold, emissiveIntensity: 0.3, roughness: 0.5 }),
    eyesGold: mk(THREE, P.gold, { emissive: P.gold, emissiveIntensity: 1.1, roughness: 0.4, fog: false }),   // fog: false so the eyes read through the fog
    teal: mk(THREE, P.teal),
  };
  M.shade = M.ink; return M;
}
// Node name -> material. ONE table; the glbs' own colours are only a preview.
export function materialFor(name, M, family, gname = '') {
  if (family === 'mo') return /palm|^ear|faceMask|chestPatch/.test(name) ? M.skin : /^glint/.test(name) ? M.glint : /^eye/.test(name) ? M.ink : /^brow/.test(name) ? M.furDark : M.fur;
  if (family === 'idol') return /^eyes/.test(name) ? M.eyesGold : /moss/.test(name) ? M.moss : /^(fist|arm)/.test(name) ? M.idolDark : M.idol;
  if (M[gname] && family === 'ruin') return gname === 'trunk' ? M.furDark : gname === 'vine' ? M.mossDark : gname === 'shade' ? M.ink : M[gname];
  if (/shade/.test(name)) return M.ink;
  if (/^shrine|gold/.test(name)) return M.gold;
  if (/front_wet|wet/.test(name)) return M.stoneWet;
  if (/glyph/.test(name)) return M.glyph;
  if (/canopy|leaf/.test(name)) return /dark/.test(name) ? M.mossDark : M.moss;
  if (/moss/.test(name)) return M.moss;
  if (/vine/.test(name)) return M.mossDark;
  if (/trunk/.test(name)) return M.furDark;
  if (/dark/.test(name)) return M.sandDark;
  if (/light/.test(name)) return M.sandLight;
  return M.sand;
}
function dress(root, M, family) { root.traverse((o) => { if (o.isMesh) { o.material = materialFor(o.name, M, family, o.material && o.material.name); o.castShadow = !/^(moss|glyph|decal)/.test(o.name); o.receiveShadow = true; } }); }

const RUIN_FILES = ['ruin_court', 'ruin_terrace', 'ruin_platform', 'ruin_temple', 'ruin_jungle'];
export const RUIN_ORDER = RUIN_FILES;
const load = (loader, url) => new Promise((res) => loader.load(url, (g) => res(g.scene), undefined, () => res(null)));
export async function loadArt(THREE, scene, base = 'assets/') {
  const loader = new GLTFLoader(); const M = makeMaterials(THREE); const out = { materials: M };
  const parts = (root) => { const p = {}; root.traverse((o) => { if (o.name && o !== root) p[o.name] = o; }); return p; };
  const mo = await load(loader, base + 'mo.glb');
  if (mo) { dress(mo, M, 'mo'); const p = parts(mo); out.mo = { root: mo, parts: p, joints: { shoulderL: p.shoulderL, shoulderR: p.shoulderR, neck: p.neck }, reach: { upper: 0.62, fore: 0.58, hand: 0.28 } }; scene.add(mo); }
  const idol = await load(loader, base + 'idol.glb');
  if (idol) { dress(idol, M, 'idol'); out.idol = { root: idol, parts: parts(idol) }; scene.add(idol); }
  const ruin = new THREE.Group(); ruin.name = 'ruin'; out.ruinFiles = {};
  for (const f of RUIN_FILES) { const g = await load(loader, base + f + '.glb'); if (g) { g.name = f; dress(g, M, 'ruin'); out.ruinFiles[f] = g; ruin.add(g); } }
  out.ruin = ruin; scene.add(ruin); out.shrine = ruin.getObjectByName('shrine') || null;
  return out;
}

// A two-bone pose for the drawn ape (stills, film pages and the game's own IK may replace it). All in Mo's root space (y up, faces +z).
// hand = target position of the wrist's far end; the arm's elbow bends out and back (ape-style). Palm turns down.
export function poseApe(THREE, mo, { L, R }) {
  const { upper, fore } = mo.reach; const V = (a) => new THREE.Vector3(...a);
  for (const [side, tgt, s] of [['L', L, 1], ['R', R, -1]]) {
    const S = mo.joints['shoulder' + side].position.clone(), T = V(tgt); const dir = T.clone().sub(S); let d = Math.min(dir.length(), upper + fore - 0.002); dir.normalize();
    const a = (upper * upper - fore * fore + d * d) / (2 * d), h = Math.sqrt(Math.max(upper * upper - a * a, 0));
    const hint = new THREE.Vector3(s * 1, 0.2, -0.7); hint.addScaledVector(dir, -hint.dot(dir)).normalize();
    const E = S.clone().addScaledVector(dir, a).addScaledVector(hint, h), W = S.clone().addScaledVector(dir, d);
    const place = (node, pos, from, to) => { node.position.copy(pos); node.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), to.clone().sub(from).normalize()); };
    place(mo.parts['upperArm' + side], S, S, E); place(mo.parts['foreArm' + side], E, E, W);
    const f = W.clone().sub(E).add(new THREE.Vector3(0, -0.2, 0.9)).normalize(); const nrm = new THREE.Vector3(0, -1, 0); nrm.addScaledVector(f, -nrm.dot(f)).normalize();
    const Z = nrm.clone().negate(), X = new THREE.Vector3().crossVectors(f, Z).normalize(); const hand = mo.parts['hand' + side];
    hand.position.copy(W); hand.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, f, Z));
  }
}
