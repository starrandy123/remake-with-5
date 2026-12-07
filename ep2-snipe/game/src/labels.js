import * as THREE from 'three';

// text and shapes drawn on a canvas, shown as screen-constant sprites (Lilita One must be loaded before the first call)
function canvasTex(w, h, draw) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const g = cv.getContext('2d'); draw(g, w, h);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}
function spriteOf(tex, aspect, anchorY, anchorX = 0.5) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false, sizeAttenuation: false, toneMapped: false, fog: false }));
  s.center.set(anchorX, anchorY); s.userData.aspect = aspect; s.renderOrder = 50;
  return s;
}
export function textSprite(text, { fill = '#fff', stroke = '#10131a', px = 96, anchorY = 0, anchorX = 0.5 } = {}) {
  const w = 640, h = 160;
  const tex = canvasTex(w, h, (g) => {
    g.font = `${px}px "Lilita One"`; g.textAlign = anchorX === 0 ? 'left' : 'center'; g.textBaseline = 'middle';
    const tx = anchorX === 0 ? 10 : w / 2;
    g.lineJoin = 'round'; g.lineWidth = px * 0.2; g.strokeStyle = stroke; g.strokeText(text, tx, h / 2 + 4);
    g.fillStyle = fill; g.fillText(text, tx, h / 2 + 4);
  });
  return spriteOf(tex, w / h, anchorY, anchorX);
}
export function triangleSprite(fill = '#ffd21f', stroke = '#3a2a00') {
  const tex = canvasTex(128, 128, (g) => {
    g.lineJoin = 'round'; g.lineWidth = 14; g.strokeStyle = stroke; g.fillStyle = fill;
    g.beginPath(); g.moveTo(14, 22); g.lineTo(114, 22); g.lineTo(64, 112); g.closePath(); g.stroke(); g.fill();
  });
  return spriteOf(tex, 1, 0);
}
// height as a fraction of the frame height, independent of distance and of the zoom
export function sizeSprite(s, frac, camera) {
  const h = 2 * frac * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  s.scale.set(h * s.userData.aspect, h, 1);
}
