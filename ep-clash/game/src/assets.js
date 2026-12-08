// Loads the Forma GLBs (vertices baked in world space, Y-up; Forma (x,y,z) -> glTF (x,z,-y); models face +x) and turns every model into
// parts (name, geometry with vertex colour / emissive / cloth-wave attributes) so we can merge them into one geometry, keep the part list
// for the crumble, and re-pivot turrets at load.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import PIV from '../../forma/out/pivots.json';

const urls = import.meta.glob('../../forma/out/*.glb', { query: '?url', import: 'default', eager: true });
const urlOf = (n) => urls[`../../forma/out/${n}.glb`];
export const p3 = (p) => new THREE.Vector3(p[0], p[2], -p[1]);   // Forma -> three
export const MODEL_DEFS = PIV.models;

const loader = new GLTFLoader();
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

function aoFactor(y) { return 0.68 + 0.32 * smooth(0.0, 1.15, y); }   // baked height ambient occlusion: stilts and bases read dark

function buildPart(mesh, name, def, opts) {
  const g = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry.clone();
  g.deleteAttribute('uv'); g.deleteAttribute('uv1');
  const n = g.attributes.position.count;
  const col = new Float32Array(n * 3), em = new Float32Array(n * 3), wv = new Float32Array(n * 3);
  const c = mesh.material.color, e = mesh.material.emissive, ei = mesh.material.emissiveIntensity ?? 1;
  const pos = g.attributes.position;
  const hasEm = e.r + e.g + e.b > 0.001;
  const bb = new THREE.Box3().setFromBufferAttribute(pos);
  const clothAmp = /^pennant$/.test(name) ? 0.55 : /line_cloth/.test(name) ? 0.3 : /^nets$/.test(name) ? 0.07 : 0;
  let axis = 0, root = 0, len = 1;
  if (clothAmp) {
    const sz = bb.getSize(new THREE.Vector3());
    axis = sz.x >= sz.z ? 0 : 2; len = Math.max(0.001, axis === 0 ? sz.x : sz.z);
    const mount = def.pivots && def.pivots.pennant_mount ? p3(def.pivots.pennant_mount) : null;
    const lo = axis === 0 ? bb.min.x : bb.min.z, hi = axis === 0 ? bb.max.x : bb.max.z;
    root = lo;
    if (mount) { const m = axis === 0 ? mount.x : mount.z; root = Math.abs(m - lo) <= Math.abs(m - hi) ? lo : hi; }
    if (/^nets$/.test(name)) root = bb.max.y;
  }
  for (let i = 0; i < n; i++) {
    const y = pos.getY(i);
    const f = opts.ao ? aoFactor(y) : 1;
    col[i * 3] = c.r * f; col[i * 3 + 1] = c.g * f; col[i * 3 + 2] = c.b * f;
    if (hasEm) { em[i * 3] = e.r * ei; em[i * 3 + 1] = e.g * ei; em[i * 3 + 2] = e.b * ei; }
    if (clothAmp) {
      let w;
      if (/^nets$/.test(name)) w = Math.min(1, (root - y) / Math.max(0.2, bb.max.y - bb.min.y));
      else { const v = axis === 0 ? pos.getX(i) : pos.getZ(i); w = Math.min(1, Math.abs(v - root) / len); }
      // displacement perpendicular to the cloth's long horizontal axis (nets sway along x)
      if (/^nets$/.test(name)) wv[i * 3] = clothAmp * w; else if (axis === 0) wv[i * 3 + 2] = clothAmp * w; else wv[i * 3] = clothAmp * w;
    }
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.setAttribute('emis', new THREE.BufferAttribute(em, 3));
  g.setAttribute('wave', new THREE.BufferAttribute(wv, 3));
  g.computeBoundingBox();
  return { name, geom: g, matName: mesh.material.name, bbox: g.boundingBox.clone(), center: g.boundingBox.getCenter(new THREE.Vector3()) };
}

export const models = {};

export async function loadModels(names) {
  const list = names || Object.keys(PIV.models);
  await Promise.all(list.map(async (name) => {
    const def = PIV.models[name];
    const gltf = await loader.loadAsync(urlOf(name));
    const byName = {};
    gltf.scene.traverse((o) => { if (o.isMesh) byName[o.name] = o; });
    const kind = def.kind || 'building';
    const opts = { ao: kind !== 'projectile' && kind !== 'raider' };
    const parts = def.order.filter((p) => byName[p]).map((p) => buildPart(byName[p], p, def, opts));
    models[name] = { name, def, kind, parts, byName: Object.fromEntries(parts.map((p) => [p.name, p])) };
  }));
  return models;
}

export function mergeParts(parts, move) {
  if (!parts.length) return null;
  const gs = parts.map((p) => { const g = p.geom.clone(); if (move) g.translate(move.x, move.y, move.z); return g; });
  const m = mergeGeometries(gs, false);
  m.computeBoundingBox(); m.computeBoundingSphere();
  return m;
}

// Hull copy for the inverted-hull outline: same attributes (non-indexed), normals averaged over every vertex at the same position.
export function hullOf(geom) {
  const g = geom.clone();
  const pos = g.attributes.position, nor = g.attributes.normal;
  const map = new Map();
  const key = (i) => `${Math.round(pos.getX(i) * 400)},${Math.round(pos.getY(i) * 400)},${Math.round(pos.getZ(i) * 400)}`;
  for (let i = 0; i < pos.count; i++) {
    const k = key(i); let a = map.get(k); if (!a) { a = [0, 0, 0]; map.set(k, a); }
    a[0] += nor.getX(i); a[1] += nor.getY(i); a[2] += nor.getZ(i);
  }
  const out = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) {
    const a = map.get(key(i)); const l = Math.hypot(a[0], a[1], a[2]) || 1;
    out[i * 3] = a[0] / l; out[i * 3 + 1] = a[1] / l; out[i * 3 + 2] = a[2] / l;
  }
  g.setAttribute('normal', new THREE.BufferAttribute(out, 3));
  g.deleteAttribute('color'); g.deleteAttribute('emis'); g.deleteAttribute('wave');
  return g;
}
