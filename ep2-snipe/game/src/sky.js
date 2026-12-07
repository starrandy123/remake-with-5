import * as THREE from 'three';
import P from '../palette.json';

// a big sphere with a vertical gradient: haze at and below the horizon, the sky's horizon blue just above it, the zenith blue on top
export function makeSky() {
  const c = (k) => new THREE.Color(P.colors[k]);
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: c('sky_top') }, horizon: { value: c('sky_horizon') }, haze: { value: c('haze') } },
    vertexShader: `varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: `uniform vec3 top; uniform vec3 horizon; uniform vec3 haze; varying vec3 vDir;
      void main(){ float h = vDir.y;
        vec3 col = mix(horizon, top, smoothstep(0.02, 0.5, h));
        col = mix(haze, col, smoothstep(-0.02, 0.06, h));
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const m = new THREE.Mesh(new THREE.SphereGeometry(800, 32, 16), mat);
  m.renderOrder = -10; m.frustumCulled = false;
  return m;
}
