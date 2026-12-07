# DUMMY RUN: the design (orchestrator, 6 Dec 2026, 16:20)

Ep 3 of "Can I remake this with just 5% of my Claude usage?". The original: **Realistic Ragdoll Traps** (Roblox, Complex Fun Studios,
created 12 Nov 2026; 50,101 playing, 17,075,519 visits, 44,809 favourites, #7 on RoWatcher's emerging list, all read 6 Dec). Its own
loop, as seen in Bonko's videos (research/REFERENCE_READ.md, frames in research/frames/): grab a pale soft dummy with a white beam, drop it
on a hazard-bandd "drop here" plate under a named machine, slam a big red button, and the machine does it harm while the dummy begs in
speech bubbles and a body chart in the HUD goes from STABLE to CRITICAL. The machines are signed contraptions (a stretcher, a giant
washing machine, a freezer, GIANT STAIRS, a sky launch). It reads "realistic" from the physics and the reactions, not the art: a bright,
clean Roblox daylight world.

## 1. The experience in one sentence

You slam a big red button and a crash-test dummy that was standing there fidgeting goes limp the instant the plate under it flings it,
and it tumbles down a giant staircase of traps, taking real hits, while its body chart turns red and it complains all the way down.

## 2. The portion (one machine, never the whole sandbox)

ONE machine, ours: **THE LONG WAY DOWN**, a giant staircase with a launch plate at the top and three traps on the way down.
- The dummy stands on the plate at the top, ANIMATED and STIFF (it breathes, looks around, fidgets, says a line).
- The player presses THE RED BUTTON (big, bottom centre of the screen; also a real button on a post on the deck, which sinks).
- 0.35 s flinch (arms up, knees bend), then the plate's back edge kicks up: **at that instant the dummy becomes a ragdoll** (the trick)
  and is thrown up and forward onto the stairs.
- It tumbles down 11 giant steps; a **sweeper** (a bar spinning on a post) and a **hammer** (a pendulum swinging across the stairs)
  hit it on the way; at the bottom a **pop pad** fires it into the sky, and it lands on the grass beyond.
- The body chart counts every hit by zone; the dummy says a line at each beat. RESET stands a fresh dummy on the plate.
- Round 2 toys (after the core is accepted): the GRAB BEAM (drag the dummy anywhere, it dangles limp; drop it on the plate), SLOW MO,
  and the stand-up (the reverse swap).
What the player does: one press for the show; then reset, slow-mo, grab and throw. Single player. No shop, no weapons, no money.

## 3. The first five seconds (the game opens on this, and so does our side of the reel)

- 0.0 s: the frame is already composed: the dummy on the plate, upper left third, standing and fidgeting; its speech bubble "Is this the
  fun test?"; the staircase falling away diagonally to the bottom right with the sweeper and the hammer visible on it, moving; the sun
  blown out top right; the body chart top right reading STABLE in green; THE RED BUTTON pulsing at the bottom centre.
- 1.0 s (film; any time in play): the button is pressed (the post button sinks, the HUD button flashes). Bubble: "Wait, what does that
  button d-".
- 1.35 s: the kick. The dummy goes from stiff to limp in one frame and flies. Bubble: "NOT THE STAIRS!"
- 2.0-5.0 s: first step impacts, the sweeper catches it and flips it; the chart's first zones go yellow; dust puffs at the hits.
Nothing else on screen: no title card, no menu, no tutorial text. One hint "PRESS IT" appears only after 4 s with no input.

## 4. One run, beat by beat (film timing; the game is the same)

| t (s) | Beat |
|---|---|
| 0-1.0 | idle on the plate, bubble 1 |
| 1.0 | press |
| 1.35 | kick: ragdoll on, launched (about 7-9 m/s up and forward) |
| 2-3.5 | lands on steps 1-3, the sweeper (step 3) catches and flips it |
| 3.5-6 | tumbles steps 4-7, the hammer (step 7) smacks it sideways into the rail and on |
| 6-8 | down the last steps, onto the pop pad, POP: into the sky (the sky-launch beat) |
| 8-10 | lands on the grass, rolls, stops face down; chart CRITICAL; bubble "...can we do that again?" |

Every run differs (that is the fun); the film picks the best of seeded runs. Traps run on a clock from the press, so a seed is repeatable.

## 5. Art direction (no AI images or video, ever: real geometry in code, real light)

**The register:** bright, clean, toy-like daylight, the original's register, in our own things. Readable at phone size in one look.
- **The dummy (ours: a crash-test dummy, not their pale blob):** 1.75 m, eleven rigid parts on a bone skeleton (Roblox's own body is
  rigid parts too, which is why this works): rounded shapes from three.js geometry (RoundedBoxGeometry, CapsuleGeometry, LatheGeometry).
  Body **cream-white #EFE8D8**, satin (roughness 0.45, clearcoat 0.3). Joints **graphite #2B2F36** discs at neck, shoulders, elbows,
  wrists, hips, knees, ankles (the "joints" read as joints). **Black-and-yellow quadrant targets** (#F2C230 / #111) on both sides of the
  head and on both hips, drawn on canvas textures. Chest stencil **DR-01** in black. Two small painted black oval eyes (it talks; it
  needs a face). Mitten hands, rounded boots. No skin, no clothes, no blood.
- **The machine:** a concrete deck and stairs (light warm grey #C9C6BF, a canvas texture with subtle grout lines and edge wear; each
  step's nose a **hazard band** band yellow #F2C230 / black). Steel frames **navy #233047**, the plate rimmed in hazard bands with
  "STAND HERE" stencilled. The sign over the top: **THE LONG WAY DOWN**, black on safety yellow, a heavy rounded display font (OFL; reuse
  ep 2's font in remake5/ep2_snipe/assets/fonts if its licence file is there). The red button: a fat red mushroom cap on a yellow/black
  post. Sweeper: a yellow post, a padded red bar. Hammer: a navy gantry over step 7, a steel arm, a big padded yellow head. Pop pad: a
  red disc with a white ring. Low side rails (0.5 m) with hazard tops keep the dummy on the stairs.
- **The world:** green grass (#5DBB4C range, a little noise), grey tile plaza at the bottom, a few rounded low-poly trees and a fence far
  back for depth, nothing busy near the stairs. Sky: three.js Sky (Preetham) tuned to a saturated blue with the sun high top right,
  blown out by bloom like the original's sun.
- **Light:** one sun (DirectionalLight, PCFSoft shadows, 2048 map fitted to the stairs), hemisphere fill, PMREM RoomEnvironment for the
  satin; ACES filmic; pmndrs postprocessing: bloom (threshold high: the sun, the red button and highlights only), SMAA. No vignette mud.
- **Feedback:** a dust puff (a few soft sprites) and a short squash of a white ring at each hit over the threshold; a small camera
  trauma shake on big hits; ZzFX thuds scaled by hit size; the pop pad whump.
- **HUD (ours, compact):** top right, the BODY CHART: a dark translucent card, a little dummy silhouette with six zones (head, torso,
  arms, legs) coloured green -> yellow -> red, six bars, and a status word STABLE / HURT / CRITICAL. Bottom centre: THE RED BUTTON (88 px
  on a phone), then RESET and SLOW MO small beside it. Speech bubbles: white rounded, black text, tail to the head, following the head's
  screen position, our lines only.
- **Not allowed:** magenta debug capsules, the checker floor, their machines (stretcher, washer, freezer), their dummy, their name, their
  sign style copied letter for letter, any purple goo.

## 6. Technical approach (proven tools, pinned; the base first)

- **Base:** JoltPhysics.js Examples/rig (MIT, commit [redacted: id], base/JoltPhysics.js): create_rig's recipe (Skeleton, RagdollSettings,
  SwingTwist, Stabilize, DisableParentChildCollisions, CreateRagdoll, AddToPhysicsSystem) and powered_rig's motors. **Our own port of it,
  already proven:** `[redacted: path]` (MIT, ours): LIMBS (11 parts, masses, limits counted
  from the REST pose, one-way knees and elbows), the shared GetBodyID temporary fix, bone-follow `apply()`. COPY it into the game with its
  header crediting both, and adapt: never write a ragdoll from scratch.
- **Libraries (vendored by `[redacted: path] add ... --to game`, sha512-checked, rights.json written):**
  three 0.187.0 (+ addons RoundedBoxGeometry, Sky, RoomEnvironment), jolt-physics 1.1.1 wasm-compat (`--jolt-mb 32`; if a call the switch
  needs is missing in 1.1.1, report it with the grep, do not silently bump), postprocessing 6.39.6, zzfx. No CDN, relative paths.
- **THE TRICK, implemented the Roblox way:** before the hit the dummy is a THREE.Bone skeleton animated in code (the Motor6Ds: stiff
  parts, posed by the animation, no physics bodies). At the kick, `new Ragdoll(...)` is built FROM THE CURRENT POSE (the Motor6D's C0/C1
  become the joints' frames), each body gets its velocity from the animation's last frame, and from then on the bones follow the bodies
  (`apply()`). That is exactly "swap each Motor6D for a BallSocketConstraint at the moment of the hit". Reset reverses it (round 2: blend
  the bones back to the stand pose, destroy the ragdoll).
- **The dummy's skeleton:** built in code in its bind pose (pelvis, spine_02, neck_01/Head, upper/lower arms, hands, thighs, calves,
  feet), named so painted-ronin's LIMBS table maps onto it; part meshes are children of bones (rigid, no skinning).
- **The stage:** static boxes for the deck, steps, rails and ground; KINEMATIC bodies moved with `MoveKinematic` every fixed step for the
  plate kick (hinged at its front edge, back edge up 50 deg in 0.15 s), the sweeper (240 deg/s about Y), the hammer (pendulum, 70 deg
  amplitude, 2.6 s period, across the stairs), the pop pad (up 0.6 m in 0.1 s when the pelvis is over it). Dummy parts use
  `EMotionQuality_LinearCast` (no tunnelling through bars). Fixed 60 Hz step with an accumulator; slow-mo scales the simulated time.
- **Damage:** per part each step, delta-v beyond gravity; above 2.5 m/s it costs (dv - 2.5) x k to the part's zone; above 4 m/s it is a
  HIT event (puff, thud, shake). Zones: head, torso (+pelvis), armL, armR, legL, legR; 100 each; HURT under 60, BROKEN under 20 (the zone's
  word), status CRITICAL when any zone is BROKEN. Tuned so a good run ends CRITICAL with 2-3 zones broken, not all six.
- **Speech:** a table of our lines per beat (idle x3, press, kick, sweeper, hammer, pop, rest x3), one bubble at a time, 1.6 s each.
- **Camera:** game: a third-person orbit (drag to orbit, wheel/pinch to zoom) whose focus eases to the dummy's pelvis during a run and
  back to the plate on reset. Film: the same rig on a scripted path; frame 1 as section 3.
- **Layout (one file, `src/layout.js`, both builders read it):** Y up, metres, the stairs descend along +Z.
  - deck: top y=12, x -3..3, z -5..0. Plate 1.6 x 1.6 centred (0, 12, -1.6). Button post at (2.3, 12, -0.6).
  - steps i = 0..10: z 1.8i..1.8(i+1), top y = 11 - i, width x -3..3. Ground y=0 from z 19.8 on; the plaza z 19.8..30, grass beyond.
  - rails: x = +-3.2, 0.5 m above each step.
  - sweeper: post on step 3 at (0, 8, 6.3), arm 5.6 m long at y 8.7.
  - hammer: pivot (0, 9.5, 13.5), arm 4.5 m, head a cylinder 1.0 m dia x 1.4 m, swinging in the X-Y plane.
  - pop pad: 3 x 3 m centred (0, 0, 23).
  A builder may move a number to make the run work; the change goes into layout.js with a one-line reason, and is reported.
- **Module ownership (two builders in one folder, `game/`; never edit the other's files):**
  - Builder A (the body and the machine): `src/layout.js`, `src/physics.js`, `src/ragdoll.js`, `src/dummy.js`, `src/stage.js`,
    `src/run.js` (press, flinch, switch, kick, traps' clock, damage, events), `src/main.js` (loop, state, `window.__DR` test hooks,
    `__MOSA_BOOT.ok` on the first painted frame), `index.html` (minimal until B's look lands), `tests/walls.mjs`, the vendoring.
  - Builder B (the look and the voice): `src/render.js` (renderer, sky, sun, shadows, environment, post), `src/dressing.js` (world
    materials by `userData.mat` on A's stage meshes: 'concrete', 'stepNose', 'steel', 'hazard', 'padRed', 'padYellow', 'button',
    'rail', 'plate'; ground, grass, trees, fence, the sign), `src/hud.js` (body chart, bubbles, the red button, reset, slow-mo, hint),
    `src/fx.js` (puffs, rings, shake, ZzFX), `src/camera.js`, `style.css`, `tools/film.mjs`, and `look.html` (its own bench page).
  - Contract: `createRenderer(canvas) -> {renderer, scene, camera, render(dt), resize()}` · `dress(scene, stageRoot)` ·
    `createHUD(rootEl) -> {setZones({head,torso,armL,armR,legL,legR} 0..100), setStatus(word), say(text), placeBubble(x,y), onPress(fn),
    onReset(fn), onSlow(fn), hint(bool)}` · `createFX(scene, camera) -> {hit(pos, size), pop(pos), update(dt)}` ·
    `createCameraRig(camera, dom) -> {update(dt, focusVec3, running), filmPath(t)}`. A wires them in main.js when they exist.

## 7. The trick shot (the tools beat of the reel)

JOINT VIEW (key J, and `?joints=1`): the dummy's parts go 40% transparent; before the kick each joint is a small white LOCKED cube (a
Motor6D); at the kick each turns into a yellow ball with its swing cone and twist fan drawn at the true limits (a BallSocket). Shot in
slow-mo (0.2x) from the side, it is the one picture that teaches the trick: "stiff parts until the hit, then loose joints". Builder A
draws it (it is the physics' own data).

## 8. The walls (tests/walls.mjs, Chromium + WebKit; each proven RED by its plant, then GREEN)

- **W1 THE SWITCH** - before the press there are 0 dummy bodies and the bones move (a joint turns > 3 deg in 1 s: animated, stiff);
  within one step of the kick there are 11 dynamic bodies and 10 constraints; in the 0.5 s after it the elbow and knee angles change
  > 15 deg (limp). Plant `?plant=stiff` (bodies created kinematic, motors locked to the pose) -> RED.
- **W2 THE LIMITS HOLD** - over a full seeded run, no joint passes its limit by > 8 deg and no child anchor drifts > 3 cm from its
  parent's. Plant `?plant=nolimits` -> RED.
- **W3 THE GAUNTLET** - 3 seeded runs (press at three trap phases): each passes z > 19.8 and comes to rest (pelvis < 0.3 m/s for 1 s)
  within 14 s; >= 2 of 3 are hit by the sweeper or the hammer; every run ends with >= 1 zone BROKEN and none ends all six BROKEN.
  Plant `?plant=notraps` -> RED.
- **W4 NO TUNNELLING** - no part's centre is ever inside a step, rail or trap box by > 5 cm. Plant `?plant=thin` (step colliders 2 cm
  thick, discrete motion) -> RED.
- **W5 BOOT AND HANDS** - `__MOSA_BOOT.ok` on the first painted frame; a TAP on the HUD red button (touch, WebKit) starts a run; the page
  requests nothing outside its own folder. Plant: the button's handler unbound -> RED.
- **W6 FRAME** - median fps >= 55 over a run at 1280x720 in Chromium with the GPU on this Mac; the phone's weight under 128 MB. Report the
  number; red under 50.
`node tests/walls.mjs --prove` runs each plant (must be RED) and then clean (must be GREEN). A wall that cannot fail is not a wall.

## 9. The bar (judged by the orchestrator at full size, beside the original's frames; green walls are only the floor)

A viewer who sees the original's dummy-in-a-machine clip above and ours below should say "that's close" or "how":
1. The dummy reads at once as a heavy body: it falls at gravity, its limbs flop within human limits, it never stretches apart, never
   jitters at rest, never sinks into a step.
2. The switch is visible: fidgeting, then limp in one frame at the kick.
3. The tumble is long and varied: the stairs, two trap hits, the pop into the sky, a landing in frame.
4. The world is bright clean daylight like the original's (blue sky, blown sun, soft shadows, hazard yellow, green, grey), and every
   object in it is ours and finished: no grey boxes, no debug colours, no placeholder.
5. The HUD tells the story at a glance: the chart goes STABLE -> CRITICAL, the bubbles say our lines, the button is the hero of the UI.
6. At phone size (the 950 px reel column) the dummy is large enough to read its pose in every frame of the film.

## 10. The send-it beat, and the original's clip for the side by side

Ours: the kick (stiff -> limp -> flying) and the pop into the sky. The original's matching moments in Bonko's videos: the GIANT STAIRS
machine and the sky launch (t4LFPhESE-0 about 2:50-3:00), and the plate + red button press (several). The clip itself (8-12 s, credited
"Bonko / YouTube" on screen) needs the creator's own recording or his yes to download it; until then our film is timed from the frames.

## 11. The films (round 3, B's film tool; every film at the series canvas)

F1 frame 1 (the opening 3 s, 1900x2136) · F2 a whole run, follow cam (10 s, 1900x2136) · F3 the trick shot in JOINT VIEW, slow-mo
(4 s, 1900x2136) · F4 the run at 1900x1068 (16:9) for the comparison, timed to the original's clip · F5 live play by mouse and by touch.

## 12. Budget, rounds, kill points

Session share 3.5 (claimed 15:47). Round 1: builders A and B in parallel. Round 2: integrate, the toys, the phone, the walls proven,
the playable build. Round 3: the films. **At 2.5 on the session's meter the building stops and what exists is filmed by 3.5.** The meter
is read before each round and written in PROGRESS.md.

## 13. Clean room and licences

Ours: the name DUMMY RUN, the dummy DR-01, THE LONG WAY DOWN and its traps, every line the dummy says, every mesh and texture (made in
code). Theirs, never used: Realistic Ragdoll Traps' name, dummy, machines, signs, UI art, sounds. Credits (CREDITS.md + rights.json):
JoltPhysics.js (MIT, Jorrit Rouwe), three.js (MIT), postprocessing (Zlib), ZzFX (MIT), our proven-stack (MIT), the font (OFL), cannon-es
(MIT, read for limits only), the original credited on screen as the source of the remake.
