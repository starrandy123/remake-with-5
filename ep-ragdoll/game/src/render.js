// DUMMY RUN: the renderer, the sky, the sun, the light and the post (Builder B).
// Proven pieces: three.js Sky (Preetham, as in examples/webgl_shaders_sky), RoomEnvironment through PMREMGenerator (the satin's reflections),
// pmndrs postprocessing (Zlib): selective-by-threshold bloom + ACES filmic tone mapping + SMAA, in the order its manual gives
// (the lighting effects first, SMAA last on the toned picture).
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer, RenderPass, EffectPass, BloomEffect, SMAAEffect, ToneMappingEffect, ToneMappingMode, KernelSize } from 'postprocessing';

// the sun's direction (towards the sun): high, off to the viewer's right, a little from behind the stairs so risers catch light
export const SUN_DIR = new THREE.Vector3(-0.6, 0.52, 0.55).normalize();

export function createRenderer(canvas, opts = {}) {
  const phone = opts.quality ? opts.quality === 'phone' : (/Mobi|Android|iPhone|iPad/i.test(navigator.userAgent) || new URLSearchParams(location.search).has('phone'));
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!opts.preserve });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;          // the post's ToneMappingEffect owns the tone curve (a composer ignores the renderer's)
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;      // three r18x folded PCFSoft into PCF: soft-edged by default, tuned by shadow.radius
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.5, 400);
  camera.position.set(-15, 15, -9);

  // the sky: Preetham, tuned to a saturated clean blue with a hot disc; fog ends in the horizon colour so the far trees sit in the air
  // our own sky dome: a zenith-to-horizon blue and a hot sun disc (linear HDR, so the post's bloom picks the disc up). three's Preetham Sky was tried first
  // and went grey under ACES at this sun height (no tuning of turbidity/rayleigh/gain gave a saturated blue), so the dome is the plain gradient the
  // original's look needs. SUN_DIR is the one sun for sky and light.
  const skyMat = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { sunDir: { value: SUN_DIR.clone() }, zenith: { value: new THREE.Color(0x1f6fe0).convertSRGBToLinear() }, horizon: { value: new THREE.Color(0x9fd0ff).convertSRGBToLinear() } },
    vertexShader: 'varying vec3 vP; void main(){ vec4 w = modelMatrix * vec4(position,1.0); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: 'uniform vec3 sunDir, zenith, horizon; varying vec3 vP; void main(){ vec3 d = normalize(vP - cameraPosition); float t = pow(clamp(d.y,0.0,1.0), 0.5); vec3 c = mix(horizon, zenith, t); float s = max(dot(d, normalize(sunDir)), 0.0); c += vec3(1.0,0.94,0.78) * (smoothstep(0.99935,0.99975,s)*90.0 + pow(s,400.0)*1.2 + pow(s,60.0)*0.6 + pow(s,6.0)*0.1); gl_FragColor = vec4(c,1.0); }' });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16), skyMat); sky.scale.setScalar(350); sky.renderOrder = -1; sky.frustumCulled = false; scene.add(sky);
  scene.fog = new THREE.Fog(0x9fd0ff, 170, 520);

  // light: one sun with a fitted shadow frustum, a hemisphere fill, and the PMREM room for the satin
  const sun = new THREE.DirectionalLight(0xfff1d6, 2.8);
  sun.castShadow = true;
  sun.target.position.set(0, 5, 11);
  scene.add(sun, sun.target);
  const hemi = new THREE.HemisphereLight(0xbfdcff, 0x8fae70, 0.85); scene.add(hemi);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.4;

  // fit the sun's frustum to the stairs: the bounding sphere of deck + stairs + plaza, from layout.js when it can say it
  function fitSun(L) {
    // the sphere round deck + stairs + plaza (layout.js: DECK, GROUND), the sign's height included
    let z0 = -5, z1 = 30, top = 16, half = 14;
    if (L && L.DECK && L.GROUND) { z0 = L.DECK.z0; z1 = L.GROUND.plazaZ1; top = L.DECK.top + 4; half = Math.max(L.DECK.x1, 3) + 11; }
    const cx = 0, cy = top / 2, cz = (z0 + z1) / 2, r = Math.hypot((z1 - z0) / 2, top / 2, half * 0.6) + 1;
    sun.target.position.set(cx, cy, cz);
    sun.position.copy(sun.target.position).addScaledVector(SUN_DIR, 70);
    const c = sun.shadow.camera; c.left = -r; c.right = r; c.top = r; c.bottom = -r; c.near = 10; c.far = 150; c.updateProjectionMatrix();
    sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.04; sun.shadow.radius = 2.5;
  }
  fitSun(opts.layout);

  // post
  const composer = new EffectComposer(renderer, { frameBufferType: THREE.HalfFloatType, multisampling: 0 });
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new BloomEffect({ intensity: 1.15, luminanceThreshold: 0.92, luminanceSmoothing: 0.12, mipmapBlur: true, radius: 0.85 });
  const tone = new ToneMappingEffect({ mode: ToneMappingMode.ACES_FILMIC });
  const lightPass = new EffectPass(camera, bloom, tone);
  const smaa = new SMAAEffect();
  const smaaPass = new EffectPass(camera, smaa);
  composer.addPass(lightPass); composer.addPass(smaaPass);

  let q = phone ? 'phone' : 'desktop';
  function setQuality(mode) {
    q = mode;
    const ph = mode === 'phone';
    // a disabled last pass leaves nothing drawn to the screen: add/remove it so the composer re-flags the final pass
    if (ph && composer.passes.includes(smaaPass)) composer.removePass(smaaPass); else if (!ph && !composer.passes.includes(smaaPass)) composer.addPass(smaaPass);
    bloom.resolution.scale = ph ? 0.5 : 1;                // half bloom on a phone
    sun.shadow.mapSize.set(ph ? 1024 : 2048, ph ? 1024 : 2048);
    if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; }
    renderer.setPixelRatio(ph ? Math.min(devicePixelRatio || 1, 2) : Math.min(devicePixelRatio || 1, 2));
    resize();
  }
  function resize(w, h) {
    const el = renderer.domElement;
    w = w || el.clientWidth || innerWidth; h = h || el.clientHeight || innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // a tall (phone, reel) frame needs a wider vertical field to keep the stairs in; a wide one keeps 42
    camera.fov = camera.aspect < 1 ? 42 + (1 - camera.aspect) * 22 : 42;
    camera.updateProjectionMatrix();
    composer.setSize(w, h, false);
  }
  function render(dt) { composer.render(dt); }
  setQuality(q);
  return { renderer, scene, camera, sun, sky, render, resize, setQuality, fitSun, get quality() { return q; }, composer, bloom };
}
