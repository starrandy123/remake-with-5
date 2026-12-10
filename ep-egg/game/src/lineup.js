// FILM ONLY: stage.html?lineup=1. All eight pets side by side on the grass, front three-quarter, lit like the game. (capture look/15_pets_lineup.png)
import * as THREE from 'three';
import { loadAll } from './assets.js';
import { makeYard } from './yard.js';
import { makeSky, makeLights, applyAlt } from './sky.js';
import { initPets, makePet } from './pets.js';
import { makeZones, FOV } from './zones.js';
await loadAll(); await (document.fonts ? document.fonts.ready : 0);
const Q = new URLSearchParams(location.search), W = +(Q.get('w') || 1170), H = +(Q.get('h') || 2532), GOLDN = Q.get('gold');
const D = await (await fetch('./data/pets.json')).json();
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); renderer.setPixelRatio(1); renderer.setSize(W, H, false); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; document.getElementById('stage').appendChild(renderer.domElement);
initPets(renderer);
const scene = new THREE.Scene(); const fog = new THREE.FogExp2(0x3fa6ff, 0.003); scene.fog = fog; const camera = new THREE.PerspectiveCamera(45, W / H, 0.1, 400);
const sky = makeSky(); scene.add(sky); const lights = makeLights(scene); applyAlt(sky, lights, fog, 0);
const yard = makeYard(); scene.add(yard.group); yard.group.children.forEach((c) => { if (!['ground', 'kiosk'].includes(c.name) && c.type !== 'Mesh' && c.name !== 'pad') c.visible = c.name === '' ; if (c.name === 'pen' || c.name === 'train_pad' || c.name === 'pad') c.visible = false; });
const ZJ = await (await fetch('./data/zones.json')).json(); const zones = makeZones(ZJ.zoneHeightU, ''); scene.add(zones.root); zones.setAspect(W / H);
// two rows of four, every pet FACING the camera, side by side, none hiding another; the camera at about pet-eye height with a slight downward angle (the horizon at the top third: sky above, grass below); each name under its pet in Fredoka, in its rarity colour
const pets = []; const portrait = W <= H, COLS = 4, GAP = portrait ? 0.52 : 1.25;
const style = document.createElement('style'); style.textContent = "@font-face{font-family:'Fredoka';src:url('./assets/fonts/Fredoka.ttf') format('truetype');font-weight:300 700}.nm{position:fixed;transform:translate(-50%,0);font:700 " + (portrait ? 46 : 42) + "px 'Fredoka',sans-serif;color:#fff;-webkit-text-stroke:" + (portrait ? 10 : 9) + "px #1b1450;paint-order:stroke fill;white-space:nowrap;line-height:1}"; document.head.appendChild(style); await document.fonts.load("700 40px Fredoka");
const labels = [];
D.pets.forEach((d, i) => { const pet = makePet(d.id, GOLDN === 'all' || GOLDN === d.id, d.size); const r = Math.floor(i / COLS), c = i % COLS;
  const sc = (d.size > 1 ? 0.42 : 0.82) * (r ? 1.08 : 1);   // the back row is a little bigger so both rows read the same size; Comet stays the biggest
  pet.root.scale.setScalar(d.size * sc); pet.root.position.set((c - (COLS - 1) / 2) * GAP + (r ? GAP / 2 : 0) - GAP / 4, 0, r ? -3.0 : 0); pet.root.rotation.y = 0; scene.add(pet.root); pets.push(pet); pet.root.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  const el = document.createElement('div'); el.className = 'nm'; const col = D.rarities[d.rarity].color; if (col === 'rainbow') el.innerHTML = [...d.name].map((ch, k) => `<span style="color:hsl(${k * 55 + 10},100%,62%)">${ch}</span>`).join(''); else { el.textContent = d.name; el.style.color = col; } document.body.appendChild(el); labels.push(el); });
if (W > H) { camera.position.set(0, 1.5, 8.2); camera.lookAt(0, 0.45, 0); } else { camera.position.set(0.05, 2.9, 6.0); camera.lookAt(0.05, 0.55, -1.0); }
camera.updateMatrixWorld(true); zones.update({ alt: 0, camY: 0.5, t: 0, dt: 1 / 60, rand: Math.random, speedU: 0 });
pets.forEach((p, i) => { const q = p.root.position.clone().project(camera); labels[i].style.left = (q.x * 0.5 + 0.5) * W + 'px'; labels[i].style.top = ((-q.y * 0.5 + 0.5) * H + (portrait ? 16 : 10)) + 'px'; });
window.__stage = { frame(n) { const t = n / 30; pets.forEach((p) => p.update(t, 1)); renderer.render(scene, camera); return n; } };
window.__stage.frame(40); window.__ready = true;
