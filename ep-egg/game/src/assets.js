import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
const loader = new GLTFLoader();
export const A = {};
const NAMES = ['pet_pip', 'pet_ribbit', 'pet_dash', 'pet_wad', 'pet_lune', 'pet_orbit', 'pet_comet', 'pet_fizzle', 'bo', 'egg', 'pad', 'train_pad', 'pen', 'tower', 'satellite', 'balloon', 'blimp', 'moon', 'astro', 'dumbbell'];
// forma's scene glb: one flat root list, a node per part, vertices baked in world coordinates (node origin 0). part(name) -> {mesh}
export async function loadAll(base = './assets/') {
  await Promise.all(NAMES.map((n) => new Promise((ok, bad) => loader.load(base + n + '.glb', (g) => {
    const parts = {}; g.scene.traverse((o) => { if (o.isMesh) { parts[o.name] = o; o.castShadow = true; o.receiveShadow = true; } });
    A[n] = parts; ok();
  }, undefined, bad))));
  return A;
}
// a part cloned so many users share geometry; re-pivoted: returns a Group at `pivot` holding the mesh offset by -pivot
export function piv(mesh, pivot = [0, 0, 0], mat) {
  const g = new THREE.Group(); const m = mesh.clone(); if (mat) m.material = mat; m.position.set(-pivot[0], -pivot[1], -pivot[2]); g.add(m); g.position.set(...pivot); return g;
}
export function tintAll(root, f) { root.traverse((o) => { if (o.isMesh) { o.material = o.material.clone(); f(o.material, o); } }); }
// every named part of an asset into one Group, unmoved
export function whole(name, only) { const g = new THREE.Group(); for (const [k, m] of Object.entries(A[name])) if (!only || only.includes(k)) g.add(m.clone()); return g; }
