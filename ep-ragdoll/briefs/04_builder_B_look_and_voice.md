# Brief 04 (Sonnet builder B, round 1): the look, the HUD, the camera and the film tool of DUMMY RUN

You build for the Opus lead of the creator's reel series "Can I remake this with just 5% of my Claude usage?". the creator's words for this series:
"use the best tools to get as close as possible without producing slop". This episode remakes ONE portion of the Roblox game Realistic
Ragdoll Traps in the browser, as our own game DUMMY RUN (clean room: our dummy, our machine, our name, our lines).

READ FIRST, ALL OF IT: [redacted: path] It is the design; you build it, you do not
redesign it. Your files are Builder B's in DESIGN section 6 ("Module ownership") with the contract written there; never edit Builder
A's files (A works in the same folder at the same time on the physics, the dummy, the stage and the run).

The reference register: research/frames/SHEET.png, SHEET2.png and the frames named in research/REFERENCE_READ.md (open the stills at full
size: aj790dznM3c_03m45s.png, aj790dznM3c_04m40s.png, t4LFPhESE-0_02m10s.png, t4LFPhESE-0_02m55s.png). Match their LIGHT and REGISTER
(bright saturated sky, a blown-out sun, soft shadows, clean hazard yellow, green grass, grey concrete, a dark compact HUD card) with our own
objects. Never copy their machines, dummy, signs or UI art.

Game folder: [redacted: path] . A writes `src/layout.js` and vendors the libraries
(game/vendor/, importmap) in its first minutes: while you wait, read the design, the frames and three.js's Sky / RoomEnvironment /
postprocessing docs in the vendored files. Do not vendor anything yourself.

Round 1:
1. `src/render.js` (WebGLRenderer, ACES, sRGB, PCFSoft shadows with the sun's frustum fitted to the stairs from layout.js, Sky tuned per
   DESIGN, hemisphere fill, PMREM RoomEnvironment, postprocessing bloom (high threshold: the sun, the red button, highlights) + SMAA;
   a quality switch for phones: no SMAA, half bloom, 1024 shadows).
2. `src/dressing.js`: materials by `userData.mat` (DESIGN section 6's names) with canvas textures made in code (concrete with grout and
   edge wear, hazard bands, the plate's "STAND HERE" stencil), the ground (grass with a little noise, the grey tile plaza), a few rounded
   low-poly trees and a fence far back, and the sign THE LONG WAY DOWN over the deck in Lilita One (OFL; copy
   [redacted: path] and OFL.txt into game/assets/fonts/).
3. `src/hud.js` + `style.css`: the BODY CHART card (a small dummy silhouette of six zones coloured by health, six bars, STABLE / HURT /
   CRITICAL), THE RED BUTTON (bottom centre, 88 px on a phone, a press animation), RESET and SLOW MO small beside it, the PRESS IT hint,
   speech bubbles that follow a screen point. Works by mouse and by touch; fine at 390x844 and turned at 844x390.
4. `src/fx.js` (dust puffs, a white hit ring, trauma shake, ZzFX thuds and a pop whump) and `src/camera.js` (orbit by drag, zoom by
   wheel/pinch, focus easing to the pelvis while running and back to the plate on reset; `filmPath(t)` for the scripted film camera).
5. `look.html`: your bench page. It imports A's `src/stage.js` and `src/dummy.js` read-only once they exist (until then a grey stand-in
   built from layout.js numbers, deleted when A's land), dresses them, shows the HUD with sample values and a bubble.
6. `tools/film.mjs` (skeleton for round 3): Chromium headed with the GPU (`--use-angle=metal --enable-gpu`), a page flag that steps the
   game by fixed frames for a smooth capture, frames written to disk, ffmpeg to mp4 at 1900x2136 or 1900x1068, 30 fps.
7. Look at your own result before reporting, at full size, beside the reference frames: `out/r1/B_frame1_1900x2136.png` (DESIGN
   section 3's frame-1 composition with the HUD, on look.html), `B_hud_phone_390x844.png`, `B_hud_phone_844x390.png`, and
   `B_compare.png` (ours beside aj790dznM3c_03m45s.png, same height). Fix what does not read before reporting.

Rules: no AI images or video. No downloads. Never edit A's files or DESIGN.md. Efficient: the whole build is a few percent of the creator's
weekly usage.

Report back in under 300 words: what is done, the four image paths, what still does not match the reference and why.
