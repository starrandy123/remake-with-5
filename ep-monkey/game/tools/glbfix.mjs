// Re-pivots a Forma .glb (which bakes every part in world space) so a node's origin is its joint, and adds named empty nodes.
// Forma already exports Y-up (verified: Forma (x,y,z) -> glb (x, z, -y)), so there is no axis conversion here.
// usage: node tools/glbfix.mjs in.glb out.glb [config.json]
//   config: { pivots:{part:"markerPart"}, empties:{name:"markerPart"}, parent:{child:"parentPart"}, drop:"^pv_" }
import fs from 'node:fs';
const [, , inP, outP, cfgP] = process.argv;
const cfg = cfgP && cfgP.endsWith('.json') ? JSON.parse(fs.readFileSync(cfgP, 'utf8')) : {};
const srcP = process.argv[5] || (cfgP && cfgP.endsWith('.forma') ? cfgP : null);  // a .forma source gives the build order (Forma's glb lists parts alphabetically)
if (srcP) cfg.order = [...fs.readFileSync(srcP, 'utf8').matchAll(/^([A-Za-z]\w*) = /gm)].map((m) => m[1]);
const d = fs.readFileSync(inP); const jl = d.readUInt32LE(12); const J = JSON.parse(d.slice(20, 20 + jl).toString());
const binOff = 20 + jl + 8; const BIN = d.slice(binOff);
const acc = (i) => { const a = J.accessors[i], bv = J.bufferViews[a.bufferView]; const n = a.count, comp = { VEC3: 3, SCALAR: 1 }[a.type]; const off = (bv.byteOffset || 0) + (a.byteOffset || 0);
  const T = { 5126: Float32Array, 5123: Uint16Array, 5125: Uint32Array, 5121: Uint8Array }[a.componentType]; const out = new T(n * comp); const dv = new DataView(BIN.buffer, BIN.byteOffset + off, n * comp * T.BYTES_PER_ELEMENT);
  for (let k = 0; k < n * comp; k++) out[k] = a.componentType === 5126 ? dv.getFloat32(k * 4, true) : a.componentType === 5121 ? dv.getUint8(k) : a.componentType === 5123 ? dv.getUint16(k * 2, true) : dv.getUint32(k * 4, true); return out; };
function quat(q, v) { const [x, y, z, w] = q; const [px, py, pz] = v; const tx = 2 * (y * pz - z * py), ty = 2 * (z * px - x * pz), tz = 2 * (x * py - y * px); return [px + w * tx + (y * tz - z * ty), py + w * ty + (z * tx - x * tz), pz + w * tz + (x * ty - y * tx)]; }
const xf = (n, v) => { let p = v.slice(); if (n.scale) p = p.map((c, i) => c * n.scale[i]); if (n.rotation) p = quat(n.rotation, p); if (n.translation) p = p.map((c, i) => c + n.translation[i]); return p; };
const rx = (n, v) => { let p = v.slice(); if (n.scale) p = p.map((c, i) => c / n.scale[i]); if (n.rotation) p = quat(n.rotation, p); return p; };
const parts = {};
for (const ni of J.scenes[0].nodes) { const n = J.nodes[ni]; if (n.mesh === undefined) continue; const pr = J.meshes[n.mesh].primitives[0]; if (!n.name) continue; const P = acc(pr.attributes.POSITION), N = acc(pr.attributes.NORMAL), I = acc(pr.indices);
  const pos = [], nor = []; for (let k = 0; k < P.length; k += 3) { pos.push(...xf(n, [P[k], P[k + 1], P[k + 2]])); nor.push(...rx(n, [N[k], N[k + 1], N[k + 2]])); }
  parts[n.name] = { pos, nor, idx: Array.from(I), mat: pr.material }; }
// merge the instances of one statement (leaf_0, leaf_1 ... -> leaf): one mesh, one draw call
if (cfg.order) { const groups = {}; for (const nm of Object.keys(parts)) { const base = nm.replace(/_\d+$/, ''); if (base !== nm && cfg.order.includes(base)) (groups[base] ||= []).push(nm); }
  for (const [base, list] of Object.entries(groups)) { const M = { pos: [], nor: [], idx: [], mat: parts[list[0]].mat }; for (const nm of list) { const p = parts[nm], o = M.pos.length / 3; for (const v of p.pos) M.pos.push(v); for (const v of p.nor) M.nor.push(v); for (const i of p.idx) M.idx.push(i + o); delete parts[nm]; } parts[base] = M; } }
const centre = (nm) => { const p = parts[nm].pos; const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let k = 0; k < p.length; k += 3) for (let a = 0; a < 3; a++) { lo[a] = Math.min(lo[a], p[k + a]); hi[a] = Math.max(hi[a], p[k + a]); } return lo.map((v, a) => +((v + hi[a]) / 2).toFixed(4)); };
const dropRe = new RegExp(cfg.drop || '^pv_'); const piv = {}; for (const [k, m] of Object.entries(cfg.pivots || {})) piv[k] = centre(m);
const emp = {}; for (const [k, m] of Object.entries(cfg.empties || {})) emp[k] = centre(m);
// build output
const bins = []; let off = 0; const bvs = [], accs = [], meshes = [], nodes = [], mats = J.materials || []; const idxOf = {};
const push = (arr, T, comp, target, minmax) => { const buf = Buffer.from(new T(arr).buffer); const pad = (4 - (buf.length % 4)) % 4; bvs.push({ buffer: 0, byteOffset: off, byteLength: buf.length, target }); bins.push(buf, Buffer.alloc(pad)); off += buf.length + pad;
  const a = { bufferView: bvs.length - 1, componentType: T === Float32Array ? 5126 : 5125, count: arr.length / comp, type: comp === 3 ? 'VEC3' : 'SCALAR' }; if (minmax) { a.min = [1e9, 1e9, 1e9]; a.max = [-1e9, -1e9, -1e9]; for (let k = 0; k < arr.length; k += 3) for (let c = 0; c < 3; c++) { a.min[c] = Math.min(a.min[c], arr[k + c]); a.max[c] = Math.max(a.max[c], arr[k + c]); } } accs.push(a); return accs.length - 1; };
const order = Object.keys(parts).filter((k) => !dropRe.test(k)).sort((a, b) => { const base = (x) => (cfg.order || []).includes(x) ? x : x.replace(/_\d+$/, ''); const ia = (cfg.order || []).indexOf(base(a)), ib = (cfg.order || []).indexOf(base(b)); return (ia < 0 ? 1e6 : ia) - (ib < 0 ? 1e6 : ib); });
for (const nm of order) { const p = parts[nm]; const pv = piv[nm] || [0, 0, 0]; const pos = p.pos.map((v, k) => v - pv[k % 3]);
  const a = push(pos, Float32Array, 3, 34962, true), b = push(p.nor, Float32Array, 3, 34962, false), c = push(p.idx, Uint32Array, 1, 34963, false);
  meshes.push({ name: nm, primitives: [{ attributes: { POSITION: a, NORMAL: b }, indices: c, material: p.mat, mode: 4 }] }); nodes.push({ name: nm, mesh: meshes.length - 1, ...(piv[nm] ? { translation: pv } : {}) }); idxOf[nm] = nodes.length - 1; }
const top = [];
for (const nm of order) { const par = (cfg.parent || {})[nm]; if (par) { (nodes[idxOf[par]].children ||= []).push(idxOf[nm]); if (piv[nm]) { /* child shares the parent's pivot: local origin equal */ const pp = piv[par] || [0, 0, 0]; nodes[idxOf[nm]].translation = piv[nm].map((v, k) => v - pp[k]); if (nodes[idxOf[nm]].translation.every((v) => v === 0)) delete nodes[idxOf[nm]].translation; } } else top.push(idxOf[nm]); }
const pivots = {}; for (const [k, v] of Object.entries(emp)) { nodes.push({ name: k, translation: v }); top.push(nodes.length - 1); pivots[k] = v; } for (const [k, v] of Object.entries(piv)) pivots[k] = v;
const out = { asset: { version: '2.0', generator: 'forma-3d 0.4.5 + tools/glbfix.mjs' }, scene: 0, scenes: [{ nodes: top, extras: { pivots } }], nodes, meshes, materials: mats, accessors: accs, bufferViews: bvs, buffers: [{ byteLength: off }] };
let js = Buffer.from(JSON.stringify(out)); js = Buffer.concat([js, Buffer.alloc((4 - (js.length % 4)) % 4, 0x20)]); const bin = Buffer.concat(bins);
const hdr = Buffer.alloc(12); hdr.write('glTF', 0); hdr.writeUInt32LE(2, 4); hdr.writeUInt32LE(12 + 8 + js.length + 8 + bin.length, 8);
const ch = (len, type) => { const b = Buffer.alloc(8); b.writeUInt32LE(len, 0); b.write(type, 4, 'latin1'); return b; };
fs.writeFileSync(outP, Buffer.concat([hdr, ch(js.length, 'JSON'), js, ch(bin.length, 'BIN\0'), bin]));
console.log(`glbfix: ${outP} nodes=${nodes.length} (${order.length} meshes, ${Object.keys(emp).length} empties) pivots=${Object.keys(piv).length}`);
