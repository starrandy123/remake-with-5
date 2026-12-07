import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

const loader = new GLTFLoader();
export const missing = [];

// fetch + parse; a glb that is not there (the dev server answers index.html for a missing path) is logged and returns null: nothing is drawn in its place
export async function loadGlb(name) {
  try {
    const r = await fetch(new URL(`${name}.glb`, document.baseURI));
    const buf = await r.arrayBuffer();
    if (!r.ok || buf.byteLength < 12 || new Uint32Array(buf, 0, 1)[0] !== 0x46546c67) throw new Error('not a glb');
    const gltf = await loader.parseAsync(buf, '');
    return bake(gltf);
  } catch (e) {
    console.log(`[ASSET MISSING] ${name}`);
    missing.push(name);
    return null;
  }
}

// Forma's --scene export bakes every part in world space: bake the node matrices into cloned geometry, then
// centre the whole asset on x/z and put its lowest point at y=0 (one shift for all parts, so they stay assembled).
function bake(gltf) {
  gltf.scene.updateMatrixWorld(true);
  const parts = [];
  gltf.scene.traverse((o) => {
    if (!o.isMesh) return;
    const g = o.geometry.clone();
    g.applyMatrix4(o.matrixWorld);
    let name = o.name;
    if (o.parent && o.parent !== gltf.scene && o.parent.name) name = o.parent.name;
    parts.push({ name, geometry: g, material: o.material });
  });
  const box = new THREE.Box3();
  for (const p of parts) { p.geometry.computeBoundingBox(); box.union(p.geometry.boundingBox); }
  const c = box.getCenter(new THREE.Vector3());
  for (const p of parts) { p.geometry.translate(-c.x, -box.min.y, -c.z); p.geometry.computeBoundingBox(); }
  return { parts, size: box.getSize(new THREE.Vector3()) };
}

export function plastic(color, extra = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.55, metalness: 0, ...extra });
}
export function part(asset, re) { return asset.parts.filter((p) => re.test(p.name)); }
