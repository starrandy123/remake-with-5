// The pen in the picture: its seven slots, the pets standing in them (each bobbing with its own move), the sign that reads "Your Pen $X/s", and the pet leaving when a full pen replaces its weakest.
import * as THREE from 'three';
import { fmtRate } from './pen.js';
const SLOTS = [[-0.7, 0.1], [0.7, 0.1], [0, 0.95], [-1.25, 0.95], [1.25, 0.95], [-1.25, -0.7], [1.25, -0.7]];   // pen-local (forma x, y); y negative is the open front
export function makePenView(penGroup, scene) {
  // the sign: a canvas on the board at the pen's back (forma y 1.75, so three z -1.71), text redrawn when the rate changes
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 244; const g = cv.getContext('2d'); const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 0.46), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })); plane.position.set(0, 1.7, -1.705); penGroup.add(plane);
  let signText = '';
  const view = {
    SLOTS, objs: [], get signText() { return signText; },
    setRate(rate) {
      const t = 'Your Pen ' + fmtRate(rate); if (t === signText) return; signText = t;
      g.clearRect(0, 0, 1024, 244); g.fillStyle = '#2f8bff'; g.fillRect(0, 0, 1024, 244); g.fillStyle = '#6fb6ff'; g.fillRect(0, 0, 1024, 40);
      g.font = '700 108px Fredoka, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 22; g.strokeStyle = '#1b1450';
      const a = 'Your Pen ', b = fmtRate(rate), wa = g.measureText(a).width, wb = g.measureText(b).width, x0 = 512 - (wa + wb) / 2;
      g.textAlign = 'left'; g.strokeText(a, x0, 132); g.fillStyle = '#fff'; g.fillText(a, x0, 132); g.strokeText(b, x0 + wa, 132); g.fillStyle = '#6dff7a'; g.fillText(b, x0 + wa, 132); tex.needsUpdate = true;
    },
    slotWorld(i) { penGroup.updateWorldMatrix(true, false); const [x, y] = SLOTS[i]; return penGroup.localToWorld(new THREE.Vector3(x, 0.03, -y)); },
    doorWorld() { penGroup.updateWorldMatrix(true, false); return penGroup.localToWorld(new THREE.Vector3(0, 0.03, 2.1)); },
  };
  view.setRate(0); return view;
}
