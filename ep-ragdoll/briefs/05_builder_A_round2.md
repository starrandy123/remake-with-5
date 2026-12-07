# Brief 05 (Sonnet builder A, round 2): DUMMY RUN, the body and the machine, corrected and wired

You build for the Opus lead of the creator's reel series "Can I remake this with just 5% of my Claude usage?" ("use the best tools to get as
close as possible without producing slop"). Our game DUMMY RUN remakes one portion of Roblox's Realistic Ragdoll Traps in the browser.
You are a FRESH builder taking over Builder A's files after round 1.

Read first: [redacted: path] (the design; build it, never redesign it) and CORRECTIONS.md
(round 1's corrections, A's section: items 1-6 are your job). Then read the code you own, all of it: game/src/{layout,physics,ragdoll,
dummy,stage,run,main}.js, game/index.html, game/tests/walls.mjs, and the round 1 evidence in out/r1/ (walls_prove.txt, A_run_sheet.png,
A_joints.png). Read B's modules (render, dressing, hud, fx, camera, look.html) to wire them; never edit them. Builder B works in the same
folder at the same time on the camera composition, the dressing and the film tool.

Round 2, in this order:
1. CORRECTIONS A1 (friction >= 0.4 and W7 TUMBLES calibrated on its plant `?plant=skate`), A2 (the triggered hammer; W3 tightened:
   sweeper AND hammer each >= 2 of 3), A3 (the plate's visible throw). Re-run `node tests/walls.mjs --prove` until every wall is RED
   planted and GREEN clean. If a number in layout.js moves, a one-line reason beside it.
2. CORRECTIONS A4: the machine's visual meshes in stage.js (colliders unchanged and hidden; the tags B dresses: keep the existing ones
   and add 'stringer', 'column', 'brace', 'drumHead', 'drumBand', 'capWhite' as needed; list the final tags in your report).
3. CORRECTIONS A5: JOINT VIEW legible at phone size (filled translucent cones, thick lines via the vendored three addons' Line2 if
   present or thin tubes, LOCKED cubes twice the size, a LOCKED -> LOOSE tag that our HUD shows in joint view).
4. Wire B's modules in main.js: HUD zones/status every frame from the run (STABLE all green until the first hit), the bubble anchored
   0.35 m above the head's world position through placeBubble, press/reset/slow-mo (0.25x) callbacks, fx.hit on HIT events with their
   size, fx.pop at the pop, the camera rig's focus on the pelvis while running and the plate on reset.
5. RESET = the reverse swap: destroy the ragdoll, a fresh dummy drops onto the plate from 1 m and plays its idle (Roblox's un-ragdoll
   re-enables the Motor6Ds; ours rebuilds the animated body).
6. FILM MODE for B's film tool: `?film=1` pauses the real-time loop and exposes `window.__film = { reset(seed), press(), step(n) (advance
   exactly n fixed 1/60 frames, then render one frame), state() }`. Deterministic: the same seed and the same step counts give the same
   frames.
7. W5 BOOT AND HANDS (WebKit with touch: a tap on the HUD red button starts a run; `__MOSA_BOOT.ok` on the first painted frame; no
   request outside the folder; plant = the handler unbound) and W6 FRAME (median fps over a run at 1280x720, Chromium with the GPU
   `--use-angle=metal --enable-gpu`; report the number; RED under 50).
8. Look before reporting: out/r2/A_run_sheet.png (one seeded run, a still every 0.5 s for 10 s, through B's camera rig if it composes,
   else a closer follow camera where the dummy is >= 12% of the frame height) and out/r2/A_joints.png (joint view at the switch, 1900x2136).
   Open both; fix what reads wrong before reporting.

Rules: no AI images or video; no downloads; never edit B's files or DESIGN.md. Efficient: this whole episode is a few percent of the creator's
weekly usage; no long reruns of the same thing. Report back in under 350 words: the --prove output (plain), W6's fps, the two image paths,
the final mesh tags, layout changes, what you could not do.
