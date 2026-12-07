# Brief 03 (Sonnet builder A, round 1): the body and the machine of DUMMY RUN

You build for the Opus lead of the creator's reel series "Can I remake this with just 5% of my Claude usage?". the creator's words for this series:
"use the best tools to get as close as possible without producing slop" and (6 Dec) "We need to find open source games and tools that
will get us close ... so we can do it well with no slop". This episode remakes ONE portion of the Roblox game Realistic Ragdoll Traps
in the browser, as our own game DUMMY RUN.

READ FIRST, ALL OF IT: [redacted: path] It is the design; you build it, you do not
redesign it. Your files are Builder A's in DESIGN section 6 ("Module ownership"); never edit Builder B's files (B works in the same
folder at the same time on the look, the HUD, the camera and the films).

Also read: research/BASE_DEMOS.md (the Jolt rig demos and the switch calls), base/JoltPhysics.js/Examples/rig/*.html (the recipe), and
[redacted: path] + physics.js (OUR proven port: copy and adapt, never rewrite).

Game folder: [redacted: path]

Round 1, in this order:
1. Write `game/src/layout.js` FIRST, from DESIGN section 6 "Layout", exactly (B reads it). Export plain numbers/objects.
2. Vendor: `node [redacted: path] add three jolt postprocessing zzfx --to game --jolt-mb 32 --addons
   geometries/RoundedBoxGeometry.js,objects/Sky.js,environments/RoomEnvironment.js` (read `node [redacted: path]
   list` / its usage first; adjust only the syntax). It checks sha512s and writes vendor/importmap.json and rights.json. Then grep the
   vendored jolt 1.1.1 file for the calls you need (RagdollSettings, CreateRagdoll, SetMotionType, MoveKinematic, EMotionQuality_LinearCast,
   SwingTwistConstraintSettings); report what you found. Do not bump versions silently.
3. `physics.js` (from painted-ronin's: layers static / moving / ragdoll, fixed 60 Hz accumulator, slow-mo time scale),
   `ragdoll.js` (painted-ronin's, header crediting JoltPhysics.js Examples/rig + proven-stack; built FROM THE CURRENT POSE at the kick;
   initial velocities from the animation's last frame; LinearCast), `dummy.js` (the crash-test dummy of DESIGN section 5: a THREE.Bone
   skeleton built in code with painted-ronin's bone names, rigid rounded part meshes as children of bones, its materials and canvas
   decals: cream body, graphite joint discs, yellow/black quadrant targets, DR-01, two eyes; and its procedural idle + flinch animation),
   `stage.js` (static colliders + KINEMATIC traps moved by MoveKinematic each step: plate kick hinged at its front edge, sweeper, hammer,
   pop pad; every mesh named and tagged `userData.mat` with DESIGN's material names; plain MeshStandardMaterial colours from DESIGN so it
   looks right before B dresses it), `run.js` (idle -> press -> 0.35 s flinch -> SWITCH -> kick -> tumble -> rest; traps on a clock from
   the press; the damage model and events of DESIGN section 6; the speech table with our own lines), `main.js` (loop; uses B's
   render/hud/camera/fx modules if their files exist, else a plain fallback so you can see and test; `window.__DR` hooks for the walls;
   `__MOSA_BOOT.ok` on the first painted frame), `index.html` (minimal), JOINT VIEW (DESIGN section 7).
4. `tests/walls.mjs`: W1-W4 of DESIGN section 8 with their plants, `--prove` mode (each plant RED, then clean GREEN). Playwright
   (find an existing install: [redacted: path] has one; do not download browsers if one is present). Serve on [redacted: ip] only.
5. Look at your own result before reporting: render with Chromium (GPU: `--use-angle=metal --enable-gpu`) into `out/r1/`:
   `A_frame1_1900x2136.png` (the dummy on the plate, DESIGN section 3's composition, any camera), `A_run_sheet.png` (one run, a still every
   0.5 s for 10 s, 4 columns), `A_joints.png` (JOINT VIEW at the switch), and `A_run.mp4` (10 s, 1280x720, a plain follow camera).
   Open each image yourself. If the dummy reads as capsules, as a blob, or jitters at rest, fix it before reporting.

Rules: no AI images or video. No downloads except what stack.mjs fetches (the pinned libraries; cleared). Never edit B's files. Never
change DESIGN.md (a layout number you must move goes in layout.js with a one-line reason, and in your report). Keep it efficient: this
episode's whole build is a few percent of the creator's weekly usage; no long reruns of the same thing.

Report back in under 350 words: what works, the walls' --prove output (plain), the paths of your 4 renders, layout changes, the jolt
1.1.1 check, and anything you could not do.
