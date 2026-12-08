// Lit materials: three's MeshLambertMaterial (the sun + hemisphere), flat shaded, with vertex colours, a per-vertex emissive, a cloth-wave
// attribute and a hit-flash uniform patched in. Hulls: our own inverted-hull outline (dark tar), thin.
import * as THREE from 'three';
export const U = { time: { value: 0 }, outW: { value: 0.02 }, glow: { value: 1 } };
export const OUTLINE = new THREE.Color(0x241913);

export function litMaterial(opts = {}) {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
  const uFlash = { value: 0 };
  m.userData.uFlash = uFlash;
  m.onBeforeCompile = (s) => {
    s.uniforms.uFlash = uFlash; s.uniforms.uTime = U.time; s.uniforms.uGlow = U.glow;
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec3 emis; attribute vec3 wave; varying vec3 vEmis; uniform float uTime;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vEmis = emis;
        float wv = length(wave);
        if (wv > 0.0) { float ph = uTime * 4.2 + position.x * 2.1 + position.z * 1.7; transformed += wave * (0.55 * sin(ph) + 0.25 * sin(ph * 2.3 + 1.0)); transformed.y += wv * 0.12 * cos(ph * 1.3); }`);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vEmis; uniform float uFlash; uniform float uGlow; uniform float uTime;')
      .replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb = diffuseColor.rgb;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += vEmis * uGlow + diffuseColor.rgb * uFlash;');
  };
  m.customProgramCacheKey = () => 'lit-v1';
  return m;
}

export function hullMaterial() {
  const m = new THREE.MeshBasicMaterial({ color: OUTLINE, side: THREE.BackSide });
  m.onBeforeCompile = (s) => {
    s.uniforms.uOutW = U.outW;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uOutW;')
      .replace('#include <begin_vertex>', 'vec3 transformed = position + normalize(normal) * uOutW;');
  };
  m.customProgramCacheKey = () => 'hull-v1';
  return m;
}
