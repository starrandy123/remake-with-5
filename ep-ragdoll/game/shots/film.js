// DUMMY RUN film shots (round 3). One file, the mode comes from the page's query (?mode=open|run|trick|compare|play&seed=N&press=T).
// It drives A's window.__film (reset/press/step/state) and never assigns it. Every frame it writes the dummy's size into window.__filmLog.
(() => {
  const qs = new URLSearchParams(location.search), mode = qs.get('mode') || 'run', seed = +(qs.get('seed') || 1), D = window.__DR, V = D.rr.camera.position.constructor, cam = D.rr.camera;
  const pressAt = +(qs.get('press') || (mode === 'trick' ? 1.5 : 1.0));
  window.__film.reset(seed); window.__filmLog = []; window.__sizes = [];
  let pressed = false;
  if (mode === 'trick') D.joints(true);
  const P = new V();
  // the dummy's height in the frame (0..1): the 11 parts' centres, padded 0.15 m each way, projected; a standing dummy reads about 0.3 on frame 1
  function dummyFrac() {
    const rag = D.run.ragdoll; const pts = [];
    if (rag) for (let i = 0; i < rag.parts.length; i++) pts.push(rag.bodyState(i).pos.clone());
    else { const r = D.person.root.position; pts.push(new V(r.x, r.y + 0.1, r.z), new V(r.x, r.y + 1.65, r.z)); }
    let y0 = 9, y1 = -9, x0 = 9, x1 = -9; const asp = cam.aspect;
    for (const p of pts) for (const d of [-0.15, 0.15]) { P.copy(p); P.y += d; P.project(cam); y0 = Math.min(y0, P.y); y1 = Math.max(y1, P.y); x0 = Math.min(x0, P.x); x1 = Math.max(x1, P.x); }
    return Math.max(0, Math.max((y1 - y0) / 2, (x1 - x0) / 2 * asp));   // the longest side of the dummy's box: a lying dummy is as long as a standing one
  }
  import('three').then((T) => { window.__T = T; });
  let minDrum = 1e9, minDrumAt = 0;
  window.__shot = (t) => {
    if (window.__T) { const dr = D.rr.scene.getObjectByName('hammerHead'); if (dr) { const bb = (window.__bb = window.__bb || new window.__T.Box3()); bb.setFromObject(dr); const d = bb.distanceToPoint(cam.position); if (d < minDrum) { minDrum = d; minDrumAt = t; } } }
    if (mode !== 'open' && !pressed && t >= pressAt) { pressed = true; if (mode !== 'play') D.press(); window.__filmLog.push('press at ' + t.toFixed(2)); }
    if (mode === 'trick') {                 // round 4: the trick shot's own camera: close and side-on (from the button side), the dummy >= 40% of the frame at the kick; the chase takes over after the slow window
      const kt = D.run.kickT, rg = D.rig;
      if (kt == null || kt < 1.5) {
        rg.setFilm(true); const pel = D.run.pelvis, tx = 0, ty = pel ? pel.y : 12.85, tz = pel ? pel.z : -1.5;
        if (!window.__tcam) window.__tcam = { look: new V(0, 12.85, -1.5), z: -1.5 };
        const c = window.__tcam; c.look.lerp(new V(tx, ty * 0.85 + 12.85 * 0.15, tz), 0.18); c.z += (tz - c.z) * 0.12;
        cam.position.set(4.7, 14.1 + (c.look.y - 12.85) * 0.5, c.z - 0.3); cam.fov = 38; cam.updateProjectionMatrix(); cam.lookAt(c.look);
      } else if (D.rig) D.rig.setFilm(false);
    }
    if (mode === 'trick') {                 // slow motion 0.25x from 0.2 s before the kick to 1.5 s after it (the game's own timeScale: the film still steps 2 ticks a frame)
      const r = D.run, pt = r.pressT, kt = r.kickT;
      const slow = (pt != null && kt == null && pt >= 0.15) || (kt != null && kt < 1.5);
      D.P.timeScale = slow ? 0.25 : 1;
    }
    if (D.run.pelvis || mode === 'open') { const f = dummyFrac(); window.__sizes.push([+t.toFixed(2), +f.toFixed(3), D.run.pelvis ? +D.run.pelvis.z.toFixed(1) : null, D.run.popT != null]); }
  };
  window.__filmReport = () => { window.__filmLog.push('min camera-to-drum distance ' + minDrum.toFixed(2) + ' m at t=' + minDrumAt.toFixed(2)); const st = window.__sizes.filter((s) => s[2] != null && !s[3]); const on = st.filter((s) => s[2] >= 0); return { min: Math.min(...st.map((s) => s[1])), at: st.reduce((a, s) => (s[1] < a[1] ? s : a), [0, 9]), n: st.length, onStairsMin: on.length ? Math.min(...on.map((s) => s[1])) : null, onStairsAt: on.length ? on.reduce((a, s) => (s[1] < a[1] ? s : a), [0, 9]) : null }; };
})();
