# PROMPTS_ORIGINAL: the prompts as they were sent, verbatim
Source: the lead's session transcript (an Opus-class Claude, the orchestrator), extracted by script: every `prompt` of an Agent call and every `message` of a SendMessage call to a builder, in order, plus the start prompt and the three builder briefs that the short Agent prompts point to. Clock times are EST (the transcript stamps are UTC minus 5 hours). Messages to other sessions are left out on purpose. Builder hand-backs (their reports) are not prompts and are left out too.
Cleaned only for privacy: home-folder paths are written `<home>/...`, session and agent ids and the private game id are removed, one private transcript path and the grep line that checks for private text are described in words, and the other session's name is written "the series session". Nothing else is edited, including the long briefs.
Not in this file: the scout and the series plan that came before (the start prompt points to them). The usage meter's own readings are in README.md and RECEIPTS.md.

---

## 01. 12:49 EST · START PROMPT (the kickoff the lead was launched with) ·
Maps to: P0

````
You are the Opus lead for the next viral Roblox remake in "Can I remake this with just 5% of my Claude usage?": Untitled Monkey Game, as our own original legless-ape arm-locomotion game. Read <private workspace>/scout/2026-12-07_remake5_monkey/HANDOFF_BRIEF.md first: it is the whole brief, the creator's words included. Claim your 4 points, write the start meter, then design (DESIGN.md) and send Sonnet builders. If the lessons file or the series plan's §9 is not there yet, carry on and read it when the series session tells you it has landed. Capture the SNIPE-format moments as you build, and stop at the brief's kill points.
````

---

## 02. 12:53:00 EST · ORCHESTRATOR to a NEW agent · R1 footage and controls read
Maps to: P1

````
You are a Sonnet research agent for the remake episode "Can I remake this with just 5% of my Claude usage?" — THE MONKEY. The lead (Opus) designs; you READ THE ORIGINAL and hand back measured facts. You do not design or build.

FIRST: write this brief, verbatim, to <EP>/proof/briefs/R1_reference_read.md.

## His words (the creator, 7 Dec 2026)
"Now it's time for the next batch to recreate another viral Roblox game" · "the sniping one needs to be the winning format and us breaking down and showing what's up" · standing (6 Dec): "find open source games and tools that will get us close ... so we can do it well with no slop".

## The target
Untitled Monkey Game (The Real Verity, Roblox; universe/place page via https://rowatcher.com/games/10777305926/untitled-monkey-game). Our remake is an ORIGINAL game: a legless ape that moves only with its two long arms (plant a hand on floor or wall, pull, the body slingshots), climbing a jungle ruin while a chaser closes in. Mechanics and feel come from footage and public pages only (clean room: nothing decompiled, ripped or leaked; never sign in; never download video).

Credited footage: Swonkyneb, "YOU Became GILLA In Roblox Untitled Monkey Game..", https://www.youtube.com/watch?v=6i-Tj4v0C1g . Second: https://www.youtube.com/watch?v=m5yHlfuILnE . You may search YouTube for one more clip that shows PHONE (touch) play of the game, and one that shows the PC controls if neither does.

## Method (the one the fighter episode used; read its line 3 first: <private workspace>/ep3_fighter/research/REFERENCE_READ.md)
Watch in Chrome with the claude-in-chrome tools (load them in ONE ToolSearch call; call tabs_context_mcp first; open your own new tab). Nothing downloaded. Step frames by seeking the page's <video> element to exact times (javascript_tool: video.currentTime = t; wait for 'seeked') and build contact sheets IN THE PAGE (draw frames onto a canvas grid, then save the canvas PNG via a data URL you read back, or screenshot the tab). Save every frame/sheet you use to <EP>/research/frames/ named `yt<N>_<mm>m<ss.ss>s_<what>.png`. Do not trigger alerts/dialogs. If the browser tools fail 2-3 times, stop and report what failed.

## What to measure (numbers, each with the timestamp and frame it came from, and its error bar)
Use B = the ape's body height (top of head to bottom of torso, it has no legs) as the unit.
1. Arm reach: full arm length vs B; hand size vs B; shoulder width vs B.
2. A push off the ground: launch speed in B/s (track the body across frames), peak height in B, airtime in s. At least 3 instances.
3. Climbing a wall: how the hands go (alternate? both?), the climb rate in B/s, the time to climb a wall of known height (estimate the wall in B).
4. Running on flat by arm pulls: top speed in B/s, cadence (pulls per second).
5. The chaser: what it is in the original (the "GILLA"? a player? an NPC?), its size vs the ape, its speed vs the ape's run speed, how a catch looks and what happens after.
6. Gravity feel: from a free arc, estimate g in B/s^2 (fit the parabola over >=6 frames). Does it read heavy or floaty?
7. Camera: third or first person; distance behind (in B); height; how it turns; FOV feel.
8. What the arms do in the air and when planted (do hands stick where placed? do arms stretch? do they visibly bend?).
9. Funny/juice: sounds, wobble, ragdoll on hits, dust, screen shake, anything that sells weight.
10. HUD: what is on screen on phone and PC.

## The controls: how the original is played on PC AND on phones (at source)
Find, with quotes and URLs: the Roblox game page's own description, any guide or wiki (fandom, Pro Game Guides, Beebom, TryHard Guides, etc.), and frames of footage that SHOW the input (on-screen touch buttons or pads on mobile, a keys hint or mouse behaviour on PC). Say exactly: what moves each arm, how a hand grips/plants, how a push/jump happens, how turning/camera works, on PC and on touch. If a fact cannot be found, say "not found" and where you looked; never guess.

## Write
- <EP>/research/REFERENCE_READ.md: the game page numbers (dated), the controls section, then each numbered measurement with frames, timestamps and error bars; then "5 comparison windows": timestamps in the credited video where the ape climbs, leaps a gap, runs, and the chaser closes (for a later side-by-side; do not download).
- <EP>/reel/capture/C5/: copy (cp) the 6-10 most telling frames/sheets there, and start <EP>/reel/capture/CAPTURE.md with a C5 row (what, the files, the method/command, the time).
- Do NOT write requirements or design; the lead does that from your numbers.

## Don't touch
Other episodes' folders (read ep3_fighter's REFERENCE_READ.md only), other sessions' worktrees, a hidden folder or any hidden folder. Never git stash. No downloads.

## Done
REFERENCE_READ.md with every numbered item answered (a number with an error bar, or "not found" with where you looked), the controls on PC and phone at source, frames saved, C5 captured. Your final reply: the 10 numbers in one compact table (item, value, error bar, source timestamp), the controls in 4 lines (PC, phone), and anything that surprised you. Keep it under 400 words.
````

---

## 03. 12:53:22 EST · ORCHESTRATOR to a NEW agent · R2 GorillaLocomotion and stack read
Maps to: P2

````
You are a Sonnet research agent for the remake episode "Can I remake this with just 5% of my Claude usage?" — THE MONKEY. The lead (Opus) designs; you read the open bases AT SOURCE and hand back exact facts with line links. You do not design or build the game.

FIRST: write this brief, verbatim, to <EP>/proof/briefs/R2_base_read.md.

## His words (the creator)
6 Dec: "find open source games and tools that will get us close ... so we can do it well with no slop" · 2 Nov: "Never just make shit up from scratch ... DONT REINVENT THE WHEEL!".

## The game we are making (context only)
An original browser game (three.js): a legless ape that moves only with two long arms. A hand plants on floor or wall, the player pulls, the body moves; on release it slingshots. A chaser follows on a navmesh. We PORT THE IDEA of GorillaLocomotion (MIT) onto JoltPhysics.js.

## 1. GorillaLocomotion at source (the heart of this job)
Repo: https://github.com/Another-Axiom/GorillaLocomotion (MIT). Shallow-clone it to <EP>/base/GorillaLocomotion (clearing: it is named open-licensed source; it is C#, nothing in it runs; still list its files and grep for anything executable/unexpected and say so). Record the commit sha. Read EVERY script (Player.cs and any Surface/hand follower scripts). Write <EP>/research/RESEARCH.md §1 "How GorillaLocomotion works", each claim with a permalink https://github.com/Another-Axiom/GorillaLocomotion/blob/<sha>/<path>#L<a>-L<b>:
- every public field and its default value (maxArmLength, unStickDistance, velocityLimit, maxJumpSpeed, jumpMultiplier, minimumRaycastDistance, defaultSlideFactor, defaultPrecision, velocityHistorySize, layers, etc.);
- the per-frame algorithm IN ORDER, as numbered pseudocode faithful to the C# (hand position from the tracked controller + offset, the arm-length clamp, the sphere cast from last hand position to this one, the iterative collision, what happens to the body (position delta, velocity zeroed or not, gravity), the slide on a slippery surface, the unstick rule, the velocity history and how push-off velocity is computed and applied on release, the clamps);
- the surface slip: which component, its field, how it changes the slide;
- what is VR-specific (head tracking, controller offsets) and what carries to a non-VR game;
- the MIT licence text and copyright line, exactly, for our notice.

## 2. JoltPhysics.js: the calls the port needs
Repo https://github.com/jrouwe/JoltPhysics.js (MIT). Our pinned build is in the proven-stack: read <proven-stack> (README, tools/stack.mjs `list`, examples/painted-ronin/ — find its physics module and its STACK.lock). Run `node tools/stack.mjs list` there (read-only; it lists pinned versions). Report: the pinned versions of three, jolt, recast, three.quarks, zzfx. Then find, in JoltPhysics.js's IDL (JoltJS.idl) and examples, the EXACT JS calls for: (a) a sphere shape cast from A to B against static geometry returning the first hit point + normal + the hit body's id (NarrowPhaseQuery CastShape with RShapeCast / CastShapeClosestHitCollisionCollector or equivalent), (b) a CollideShape / overlap test of a sphere at a point, (c) a ray cast, (d) setting a dynamic body's linear velocity and position, locking its rotation (a capsule body that stays upright: MotionType, AllowedDOFs or inverse inertia), (e) reading/writing a body's user data or a per-body "friction"/material tag we can use as the surface's slip. Give each as a 3-10 line JS snippet with the IDL line reference. Note any JoltJS memory gotcha (Jolt.destroy, shared temporaries like the Ragdoll.GetBodyID one).

## 3. Recast/Detour (recast-navigation-js, MIT) as the proven-stack vendors it
In <proven-stack>, find how painted-ronin bakes a navmesh from level meshes and runs a Detour crowd (file paths and the functions: init, generateSoloNavMesh/TiledNavMesh config values, Crowd addAgent params, requestMoveTarget, update step). Report the minimal recipe for: a 40 m arena of boxes + stairs, one agent of radius 0.9 m height 2.6 m, step height 0.4, max slope 40°, that cannot climb walls; and how to draw the navmesh and the agent's corridor path for a debug view (NavMeshHelper / CrowdHelper or equivalent).

## 4. Forma (the mesh-as-code tool)
Read <private workspace>/ep2_snipe/forma/FORMA_NOTES.md (read only; don't write in ep2_snipe). Report in RESEARCH.md §4 the exact install line used there (forma-3d@0.4.5, --ignore-scripts) and the commands, so our builder installs its own copy under ep_monkey/forma.

## Don't touch
Other episodes' folders (read only), other sessions' worktrees, a hidden folder or any hidden folder, <proven-stack> (read only; run only `stack.mjs list`). Never git stash. No downloads beyond the GorillaLocomotion shallow clone.

## Done
RESEARCH.md §1-§4 written with permalinks. Your final reply (under 450 words): GorillaLocomotion's per-frame algorithm as 8-12 numbered lines with the defaults inline, the 5 Jolt calls by name, the pinned versions, the recast recipe's 5 key calls, and anything surprising.
````

---

## 04. 12:56:24 EST · ORCHESTRATOR to a NEW agent · B1 Forma ruin, ape, Idol, look
Maps to: P3

````
You are Sonnet builder B1 for the remake episode "Can I remake this with just 5% of my Claude usage?", THE MONKEY. Our original game is HAND OVER FIST. The lead (Opus) designed it and will correct you. Your job is THE LOOK: vendoring, the ruin, the ape "Mo" and the guardian "the Idol" as meshes written in code, the light, and two film-only capture pages.

FIRST: write this brief verbatim to <EP>/proof/briefs/B1_look.md. Then read <EP>/DESIGN.md in full. §2, §3, §8, §9 and §11 are yours. The design binds you; if something in it cannot be done, say so and why, never quietly change it.

## His words (the creator, 7 Dec 2026, and standing)
"Bro the sniping one needs to be the winning format and us breaking down and showing what's up" · "find open source games and tools that will get us close ... so we can do it well with no slop" · a commenter on the winning reel: "forma is only good if your game is very blocky it sucks at making rounded objects".

## Work, in order (EP = <EP>)
1. **Vendor** into EP/game: `cd <proven-stack> && node tools/stack.mjs add three jolt recast quarks zzfx --to <EP>/game --jolt-mb 32` (read `node tools/stack.mjs` usage first. It sha-checks npm tarballs, which is cleared. If it wants `npm i` in proven-stack first, check whether node_modules exists. Run nothing else in there, and never write inside proven-stack). Keep vendor/importmap.json and the rights.json it writes. Record the exact command and output in EP/PROGRESS_B1.md.
2. **Forma** (pinned forma-3d@0.4.5): install your own copy in EP/forma exactly as <private workspace>/ep2_snipe/forma/FORMA_NOTES.md describes (`npm i forma-3d@0.4.5 --ignore-scripts`, after `npm view forma-3d@0.4.5 scripts` shows no install hooks). Write EP/forma/forma.sh as the wrapper. Read FORMA_NOTES.md (the syntax gotchas) and `./forma.sh spec` before writing any .forma. Never write inside ep2_snipe.
3. **The ruin** (EP/forma/assets/ruin_*.forma -> EP/game/assets/*.glb). Dress EVERY collider box of DESIGN §3, and make the box table a data file first: `EP/game/src/layout.js`, exporting `LAYOUT = { boxes: [{id, min:[x,y,z], max:[x,y,z], surface:'grip'|'slip'|'mud', slip:0..1}], column:{centre:[x,y,z], r, h}, stairs:{...steps as boxes}, spawns:{mo:[...], idol:[...]}, shrine:{min,max} }`. B2 builds Jolt colliders and the navmesh from it, so it must be exact to §3's numbers. Dressing: sandstone blocks with chamfered joints; the fluted broken column; the 9 steps; the bridge; the temple front (its z=13 face a smooth polished slab, visibly different: darker, wet-looking); a carved glyph of our own over it; the gold win shrine; moss patches on tops; vines as tubes hanging off the terrace and temple; leaf-fan clumps and fallen column drums along the rim; jungle trees beyond the rim (trunks plus faceted canopies) fading into fog. RULE: every visible walkable or grabbable face is within 3 cm of its collider face. Write `EP/game/tests/look_walls.mjs` that measures that per box from the glb bounds and prints one JSON line per box, and prove it: plant a 10 cm offset, see it red, remove it, see it green, both logged.
4. **Mo, the ape** (EP/forma/assets/mo.forma -> EP/game/assets/mo.glb). DESIGN §2 and §8. ORGANIC: revolve/loft/sphere at 10-14 segments, faceted. NO box() in Mo's body, arms, hands or head. Parts as separate nodes: torso (barrel chest, very wide shoulders, rounded rump, no legs), head (pale face mask, heavy brow, round eyes, small ears), upperArmL/R, foreArmL/R, handL/R (big mittens with a thumb). Body height B = 1.1 m. Arm segment origin at its proximal joint, extending along local +Y. Upper arm 0.62 m and forearm 0.58 m long. The hand's origin is at the wrist, fingers along +Y, palm normal local -Z, hand length 0.28 m. Export the shoulder and neck joint positions as named empty nodes (shoulderL, shoulderR, neck). Check Forma's axis convention (Z-up) and convert so the glb is Y-up as three.js expects; say how.
   **THE LEAD JUDGES MO EARLY.** As soon as mo.glb exists, render it with three.js headless (Playwright Chromium; ep_ragdoll's game/tools/stills.mjs is a model to read, not to edit) at 1080x1080: front, three-quarter and side, in the game's light, plus one 1080x1920 frame from the game camera (4 m behind, 1.6 m up) with Mo on the court in front of WALL A. Put them in EP/research/look/mo_*.png, then SendMessage the lead ("main") the paths and STOP work on Mo until the lead answers. Carry on with the ruin and the Idol meanwhile. If the lead says Mo reads as boxes, the fallback is Blender headless (skin modifier + subsurf 1 + decimate); the lead will say.
5. **The Idol** (EP/forma/assets/idol.forma -> idol.glb): squat stone golem 2.6 m tall, square head (blocky is right here), slit eyes as their own node `eyes` (so their material can glow gold), boulder fists `fistL`/`fistR`, arms `armL`/`armR` (origin at the shoulder, along -Y), moss on the shoulders, and `body`, `head`.
6. **The look module** `EP/game/src/look.js` exports `setupLook(THREE, renderer, scene, {phone})`: the six-hue palette (DESIGN §8) as named materials, flat shading, the low warm WSW sun with shadows (2048 desktop / 1024 phone), hemisphere light, exp fog into deep teal, ACES tone map, no bloom. It also exports `async loadArt(THREE, scene)`, which returns `{ mo:{root, parts:{...}, joints:{shoulderL, shoulderR, neck}}, idol:{root, parts:{...}}, ruin: Group, shrine: Object3D, materials }` via GLTFLoader (vendored addon; re-run stack add with `--addons loaders/GLTFLoader.js` if missing). Materials are applied from node names, not baked colours, so the palette has one source.
7. **A look page** `EP/game/look.html`: the arena and Mo and the Idol posed, orbitable, with no game logic. Film-friendly stills from it go to EP/research/look/ (wide from the start, from the gap, from the column top looking at the ledge).
8. **Capture C2 and C3** (the reel has nothing to animate without them; read <private workspace>/plans/2026-12-07_NEXT_SET_REMAKE5.md §3). Film-only pages live in EP/game/film/, and the game's files stay as they are. Each runs on a frame clock `window.__step(n)` and NEVER on wall time, filmed by a headless Chromium script you write in EP/game/tools/film.mjs (PNG frames at 1080x1920, then ffmpeg to mp4 if ffmpeg exists).
   - C2 `ape_build.html`: left half, mo.forma's real text typing in line by line; right half, Mo's parts appear in node order on a slow turntable as their lines complete.
   - C3 `assemble.html?assemble=1`: the ruin's parts appearing in the order the .forma files build them (each settles into place over 8 frames), the camera on a slow orbit.
   Also save each Forma build's REAL command line and output (`OK [ms] parts=N` ...). Add C2/C3 rows to EP/reel/capture/CAPTURE.md (another agent may have written C5 rows: append, never overwrite).
9. **CREDITS.md** (EP/CREDITS.md): every vendored library with version and licence, Forma 0.4.5 (tool, our .forma files are ours, the glbs are our output), and "no AI-generated images, models or video". Append-only if it exists.

## Budget and pace
This is a 5% episode: be token-efficient. No reruns of things that passed, no long logs pasted into your context (tail them), and one screenshot look per decision.

## Don't touch
Other episodes' folders (read only), <proven-stack> (run only stack.mjs; never write there), other sessions' worktrees, hidden folders (a hidden folder, a hidden folder). Never git stash. Never use AI image/model generators. Do not write EP/game/index.html, EP/game/src/main.js or anything about physics, input, the Idol's AI or tests other than look_walls.mjs: builder B2 owns those.

## Done
vendor + importmap; forma installed; layout.js exact to §3; ruin/mo/idol glbs; look.js with loadArt; look.html; look_walls.mjs red then green (logged); C2 and C3 filmed plus CAPTURE.md rows; CREDITS.md; EP/PROGRESS_B1.md with commands, timings and file list. Final reply under 300 words: what exists, paths to the stills, the Forma command outputs (ms, parts), anything the lead must decide.
````

---

## 05. 13:01:04 EST · ORCHESTRATOR to a NEW agent · B2 arms, Idol, loop, walls
Maps to: P4

````
You are Sonnet builder B2 for the remake episode "Can I remake this with just 5% of my Claude usage?", THE MONKEY. Our original game is HAND OVER FIST. The lead (Opus) designed it and corrects you. Your job is THE GAME: the GorillaLocomotion port on Jolt, the arm gait, input, camera, the Idol on Recast, the round loop and HUD, the juice, the requirement walls, and captures C4 and C6. Builder B1 is building the look in parallel (vendor, layout.js, Forma glbs, look.js); you share one folder, so keep to your files.

FIRST: write this brief verbatim to <EP>/proof/briefs/B2_game.md. Then read, in EP = <EP>:
- DESIGN.md in full (yours: §3-§7, §9-§11);
- REQUIREMENTS.md, which is your done test;
- research/RESEARCH.md §1-§3 (GorillaLocomotion with permalinks, the Jolt calls, the Recast recipe) and research/jolt_calls_probe.mjs (working Jolt snippets on our pinned build);
- research/REFERENCE_READ.md (the controls section and the footage notes).

The design binds you. If something cannot be done, say so and why; never quietly change it.

## His words (the creator, 7 Dec 2026, and standing)
"Bro the sniping one needs to be the winning format and us breaking down and showing what's up" · "find open source games and tools that will get us close ... so we can do it well with no slop" · "The hands needs to stop being T POSE IN FLIGHT!" (4 Dec) · "the user must be able to play single player" (7 Dec).

## What you build (files you OWN in EP/game)
index.html, src/main.js, src/physics.js, src/hands.js, src/gait.js, src/mo.js, src/input.js, src/camera.js, src/idol.js, src/round.js, src/hud.js, src/fx.js, src/sfx.js, tests/walls.mjs, film/contacts.html, tools/film_c4.mjs (if B1's tools/film.mjs fits, reuse it by import instead of copying).

B1 OWNS (read and import, never edit): vendor/ (vendored with importmap.json; if missing when you start, wait briefly and check again, or ask the lead), src/layout.js (the collider boxes, exact to DESIGN §3), src/look.js (`setupLook`, `loadArt`), assets/*.glb, look.html, film/ape_build.html, film/assemble.html, tests/look_walls.mjs. Until loadArt exists, draw placeholder primitives with the SAME part names (torso, head, upperArmL/R, foreArmL/R, handL/R, joints shoulderL/R, neck; the Idol's body, head, eyes, armL/R, fistL/R) so the swap is one line.

## The technical approach (do it this way)
1. **physics.js:** a Jolt world (vendored jolt-physics, single-threaded) built from LAYOUT. Static boxes carry their surface's slip in mUserData as an index into a slip table. The column is a cylinder. The stairs are steps. Fixed 60 Hz step with an accumulator. Leave mOverrideMassProperties at its default: R2 found that CalculateInertia with locked rotation gives a NaN position. Read every JoltJS struct's numbers out at once (shared temporaries).
2. **hands.js = the GorillaLocomotion port.** Port Player.cs `Update` (L107-256) FAITHFULLY, step by step, from RESEARCH.md §1, with each function's comment citing its permalink line range. Start from the prefab defaults (velocityHistorySize 8, velocityLimit 0.4, maxJumpSpeed 6.5, jumpMultiplier 1.1, unStickDistance 1, defaultSlideFactor 0.03, precision 0.995, the 2*g*dt^2 down term). The push-off happens on EVERY contact frame, as the C# does; there is no release event. Ours differs from the C# in ways you must SAY in a comment and in PROGRESS_B2.md:
   - the "head" is the body plus a neck offset;
   - the hand target comes from gait.js instead of a VR controller;
   - the hand cast sphere is r 0.12 (Mo's mitten);
   - the rig move is applied to the Jolt body (sweep the body sphere first, as the C# validity sweep does, then SetPosition; velocity writes via SetLinearVelocity);
   - gravity is 2.0x real.
   Header: the MIT licence text and "Copyright (c) 2021 Another-Axiom", exactly as RESEARCH.md §1.6 quotes them, plus "ported to JavaScript/Jolt for HAND OVER FIST".
3. **gait.js (ours, DESIGN §4):** the move input sets a heading in the camera's yaw. Each beat (2.2 pulls/s; sprint 3.2) the next arm reaches: cast from the shoulder along the heading, angled to the ground about 0.9 m ahead. If the forward cast meets a wall within reach, the target is ON the wall face at the top of reach. The planted hand then sweeps back and down to under its shoulder, and the port does the rest. Arms alternate.
   - Leap: both hands slam down and back in 0.12 s, so the port's push-off throws Mo. A hand in the air that reaches a ledge's top face plants there (a ledge catch).
   - No input: hands rest forward-down in front of the chest, palms down.
   - Sprint drains stamina (4 s full, refills in 3 s).
4. **mo.js:** the body (a Jolt sphere r 0.45, translation-only DOFs, head sphere), the drawn arms (2-bone IK from the shoulder joint to the DRAWN hand, elbows out and back; the drawn hand follows the physics hand on a stiff spring with about 6% overshoot), and squash 8% on landing / stretch 6% on launch. The head lags on a spring.
   - NO T-POSE IN FLIGHT: every airborne frame, each arm stays within 45 degrees of the body's forward-down axis.
   - Mo goes limp (arms flop on their springs) when grabbed.
5. **input.js:** one per-step record `{mx, mz, sprint, leap, yaw, pitch}` quantised to 1/256, from keyboard (wasd, shift, space, mouse look with pointer lock, c camera), touch (a floating move pad on the left; LEAP big bottom-right with SPRINT above; dragging the open screen turns the view), or a recorded array. The game ONLY reads records, so runs replay.
6. **camera.js:** third person by default (4.0 m behind, 1.6 m up, soft follow, a sphere cast so it never clips into stone). [c] or an eye button toggles first person (eye in Mo's head, FOV 95, only the arms and mittens in view, Mo's head/torso hidden from that camera). Trauma-squared shake on hard landings and on the Idol's pounding.
7. **idol.js:** recast-navigation-js per RESEARCH.md §3 (threeToSoloNavMesh from the collider boxes; voxel units: radius 0.9 m, height 2.6, climb 0.4, slope 40), one Crowd and one agent. The target is Mo's nearest navmesh point, re-asked 4 times a second.
   - Speed 3.0 m/s. LUNGE inside 5 m: a 0.4 s wind-up the player can read, then 7 m/s for 0.35 s.
   - The catch: Mo within 1.6 m horizontally and under 3.0 m above its feet. The Idol grabs, lifts and shakes Mo (0.5 s slow-mo), growls, then CAUGHT.
   - When Mo is out of reach (the column, the ledge): it stands under him, looks up and pounds.
   - It wakes 1.0 s after start: eyes ignite gold, a grind and a growl.
8. **round.js + hud.js** (DESIGN §9-§10):
   - TAP TO START (also click/any key) over the composed first frame, then "GET TO THE TOP" for 1 s, then the timer from 1:00;
   - ESCAPED (Mo stands in the shrine box for 0.5 s) / SURVIVED (60 s) / CAUGHT, then TAP TO GO AGAIN, which restarts in under 1 s without a reload;
   - a gold arrow + distance to the shrine under the timer; the stamina bar; the pads; the PULL hint after 3 s of no input;
   - no HUD over HUD, upright and turned, inside safe areas;
   - `if (window.__MOSA_BOOT) window.__MOSA_BOOT.ok = true;` on the FIRST painted frame;
   - it plays alone (single player, no network).
9. **fx.js / sfx.js:** three.quarks dust puffs at each hand plant and landing (vendored); ZzFX thuds pitched by impact speed, a "hoo!" on big leaps, the Idol's grind/growl/pound. All sound starts after the first tap.
10. **The test API:** `?test=1` disables the rAF loop and exposes `window.__game = { reset(seed), load(record), step(n), state() }` (state = Mo's body pos/vel, each hand's pos/planted, the Idol's pos, the round result, the drawn arm angles), so headless walls step deterministically. `?plant=<name>` switches each REQUIREMENTS.md plant on.

## The walls (REQUIREMENTS.md is your done test)
`node tests/walls.mjs` runs all 13 of yours (#14 is B1's) in Playwright Chromium against a local static server you start in the script. `--prove` runs each one planted (it must be RED) and then clean (it must be GREEN), one JSON line per run, appended to EP/reel/capture/C6/prove_<time>.jsonl.
- #10 `route_escape` needs ONE input record that wins the route. Author it as a small list of timed segments (yaw, W, sprint, leap at t) and tune its timings with a script against the deterministic sim. Save it as EP/game/tests/route.json; it is also the film's run.
- If a wall cannot be met with the design's numbers, tune the numbers (gravity, gait timings, the port's defaults) and log each change with why. Never weaken a check to pass it; tell the lead.

## The lead's eye: two stops
- **STOP 1 (feel), as soon as Mo knuckle-runs on the flat and climbs WALL A:** film two 6 s clips at 1080x1920 (third person, and first person), each a scripted run then a climb of WALL A, from the game page on the frame clock. Put them in EP/research/feel/ and SendMessage the lead ("main") the paths with the measured numbers (run m/s, climb time, leap peak). Keep building the Idol and HUD while the lead looks, and apply the lead's corrections when they arrive.
- **STOP 2 (round):** when all 13 walls are green, film the route record's whole run (third person) and a CAUGHT run, send the paths, and wait.

## Capture C4 and C6 (the reel animates these)
- **C4:** `film/contacts.html` is the game on the route record with debug on:
  - each planted hand lit as a glowing ring at its Jolt contact point;
  - the push-off velocity drawn as an arrow on the body each contact frame;
  - the navmesh (NavMeshHelper, translucent) and the Idol's corridor line (agent.corners());
  - on a frame clock `window.__step(n)`, filmed headless at 1080x1920, 8-12 s.
- **C6:** the --prove log plus a filmed or screenshotted terminal run of it.
- Add C4/C6 rows to EP/reel/capture/CAPTURE.md (append; others write there too).

## Budget, pace, rules
This is a 5% episode: be token-efficient. Tail logs, never paste them whole. Rerun only what changed. Use one screenshot per decision. Clean room: mechanics from footage and public pages only. No AI-generated images, models or sound. Don't touch other episodes' folders, <proven-stack> (read only), other worktrees, or hidden folders (a hidden folder, a hidden folder). Never git stash. Do not publish anything to NotesMosaic: the lead does that.

## Done
All 13 walls green after each was shown red (the --prove log); the route record wins; STOP 1 and STOP 2 clips sent; C4 filmed; CAPTURE.md rows; EP/PROGRESS_B2.md (commands, every tuned number with why, files). Final reply under 350 words: the walls table (check, measured, pass), the tuned numbers, the clip paths, anything the lead must decide.
````

---

## 06. 13:03:44 EST · ORCHESTRATOR to a running builder (SendMessage) · B1
Maps to: P3

````
Lead's verdict on Mo v1: rebuild Mo in Blender headless. v1 does not read as boxes; it reads as a CAN. The torso is a flat-topped drum with stacked loft rings, the arms are tubes, the hands are paddles, and a tiny head sits on the lid. At phone size it is not an ape. Forma stays for the ruin and the Idol, which it does well.

HOW: Blender 5.2.2 (/Applications/Blender.app/Contents/MacOS/Blender -b --python EP/blender/mo.py), the game-framework skill's way (a seeded Python generator to .glb). Build a stick skeleton of vertices and edges with per-vertex skin radii (Skin modifier), then Subsurf level 1, then Decimate (collapse, about 0.5) for chunky facets, flat-shaded, about 1.5-3k tris for all of Mo. Export separate nodes with the SAME names, joints (shoulderL/R, neck) and conventions as v1 (each arm segment's origin at its proximal joint, along +Y; hand palm normal -Z; B 1.1 m; upper arm 0.62, forearm 0.58, hand 0.28), Y-up glb, so B2's IK does not change.

THE SHAPE (a knuckle-walker, not a man in a barrel):
- Torso pitched forward about 25 degrees. The HUMP of the upper back and shoulders is Mo's highest, roundest mass. Shoulders are round deltoid balls wider than the chest. The torso tapers hard to a small rounded rump: a pear from the side, big top and small bottom.
- Head 1.5x v1, set FORWARD and LOW on the front of the hump (top of the head about level with the hump), never perched on top. It has a protruding muzzle, and the pale face mask is a heart shape over the muzzle and around the eyes. A heavy brow bar sits over the eyes, which are dark glossy beads, each with a tiny white catchlight bead. Small round ears.
- Arms: the upper arm is thick at the shoulder and tapers to the elbow. FOREARMS are fatter than the upper arms (Popeye-ape: funny, readable). Hands are big rounded knuckle-fists with a thumb, and the palm is the skin tone.
- Colour: v1's fur goes near-black in shade. Use the umber's light step (#8A5232 lit, #6B3E26 base) and add a pale chest patch in the skin tone so Mo reads front-on. In look.js, add a weak fill light from the camera side so Mo is never a black silhouette.

CAPTURE: C2 becomes THE IDOL: idol.forma typing in while the Idol assembles part by part (Forma's card shows it on what it does well). Add C2b: mo.py typing in, then three stills (the skeleton with radii, the skin, the final faceted Mo) or a short film. Add both CAPTURE.md rows. CREDITS: Mo was built in Blender 5.2.2 headless from our own script (the tool is GPL; the output is ours), because Forma is weak on organic shapes, and the ruin and the Idol are Forma.

Then send the same three stills plus mo_cam in the court (1080x1920 from the game camera, on the ground in front of WALL A, in the game's light) and stop on Mo again. Carry on with the ruin and the Idol meanwhile.
````

---

## 07. 13:08:07 EST · ORCHESTRATOR to a running builder (SendMessage) · B1
Maps to: P3

````
Lead's verdict. MO v2 IS APPROVED: he reads as an ape now (chunky, funny face, good facets). Make three small fixes, then stop work on Mo:
(a) From the chase cam he is a brown blob. Raise the head about 0.08 m and tip it up a little so the brow, the eyes' tops and the ears clear the hump from behind. Make the ears 1.3x.
(b) Add a round deltoid mass on the torso at each shoulder joint so the arms never show a gap at the shoulder in any pose.
(c) The chest patch reads as a separate ball. Flatten it into the torso surface.
Re-render mo_cam only.

THE RUIN NEEDS ROUND 1 (mo_cam shows it). It reads flat and plain:
1. **Stone:** block joints are DRAWN LINES. Make them real blocks: each course as block meshes with a 3-5 cm chamfer, faces nudged in or out up to 2 cm (inside the 3 cm rule), and per-block lightness varying about 4% through vertex colours. A few top-course blocks chipped or missing ONLY at the rim ends and the temple's corners. Colliders don't change.
2. **The ground:** the foreground moss is one giant flat dark-green polygon, like a decal. Remove it. Make the court floor irregular flagstone slabs with earth seams. Moss goes in as low lumpy faceted clumps along the top edges of walls and in the seams, in the moss hue (lit step, not near-black).
3. **The temple:** it reads as a flat beige billboard. Make a stepped silhouette (2-3 tiers and a crown), a dark doorway on the top tier behind the shrine, and the glyph in RELIEF (extruded). The z=13 front face is the polished slip face, so it must READ different: darker teal-tinted stone, roughness about 0.25, with a soft highlight.
4. **The sky:** the flat teal is the fog colour. Add a gradient sky dome from a warm cream horizon (#F3D9A4) to a dusty teal-blue zenith (#5E8FA0), with a soft sun glow in the WSW. Keep the fog teal for depth, but blend it toward the horizon colour in the sun's direction.
5. **The light:** it is evenly lit, and the late-afternoon sun does not read. Sun elevation about 25 degrees from the WSW, stronger. Cut the hemisphere so key to fill is about 3:1, and shadows must read clearly on the wall faces and the floor.
6. **Trees:** the lat-long canopies read as beach balls. Use clusters of 2-3 icosahedron (detail 1) blobs per canopy in two greens, darker trunks with buttress roots, and a few hanging vines. Vary heights.
Then re-shoot wide, start (the game camera: Mo in the court, WALL A, the column and the temple top with the gold shrine above it) and columntop. Send the paths and stop on the ruin. This is round 1 of 2 at most, so get it right.
````

---

## 08. 13:08:10 EST · ORCHESTRATOR to a running builder (SendMessage) · B2
Maps to: P4

````
Lead's correction to camera.js, from B1's game-camera still. At 1.6 m up and 4 m behind, WALL A fills the frame and Mo is a blob. Set the third-person camera to:
- height 2.6 m above Mo's body, 4.2 m behind;
- look-at point 1.2 m ahead of Mo at 1.0 m height (about 10 degrees down);
- FOV 62.
The composed first frame then shows Mo in the lower third, WALL A, and above it the column and the temple top with the gold shrine. On a climb, let the camera rise with Mo on a soft spring, never below the body. First person stays FOV 95. Also: B1's look.js now exports `followCamera(cam)`, a camera-side fill light that must be called each frame.
````

---

## 09. 13:13:59 EST · ORCHESTRATOR to a running builder (SendMessage) · B1
Maps to: P3

````
Lead's verdict on ruin round 1: APPROVED. It now reads as a sunlit jungle ruin with raking light and real blocks. The temple tiers need no colliders. ROUND 2 (the last) is two fixes, done alongside your captures:
(1) The terrace top and the platform top are bare flat brown slabs. Give them the same flagstones on earth seams as the court, with moss clumps along their edges.
(2) The sky still reads as one flat teal everywhere except due west. Put a warm horizon band (cream to sage) ALL around, low, under the teal-blue zenith. Make the fog colour a sage-teal that matches the band's base, so the distance stays soft but the sky is never one flat colour.
Re-shoot wide.png only, and send the path in your final report. No stop needed: carry on with C2 (the Idol), C2b, C3, CREDITS and PROGRESS_B1.
````

---

## 10. 13:19:44 EST · ORCHESTRATOR to a running builder (SendMessage) · B2
Maps to: P4

````
Lead: B1 has landed. The art is final, so swap your placeholders now:
- `loadArt` returns {mo, idol, ruin, ruinFiles, shrine, materials};
- call `rig.followCamera(camera)` each frame (the camera-side fill);
- B1's `poseApe` is a placeholder two-bone pose: your IK replaces it.
Layout notes from B1:
- the floor is split at the pit (floor z -20..0, floorN z 3..20);
- `column.centre` is the cylinder's middle, and y0/y1 give 3.6..9.6.
One fix is yours: B1's fallen column drums sit at the rim base with no colliders, so Mo's hands would pass through them. Read the drum nodes from the jungle/court glb at load and add a Jolt cylinder collider for each, or hide any drum inside the playable area. Your `no_clip` wall must cover them. The other dressing (crown tiers, trees, vines, leaves) needs no colliders.
````

---

## 11. 13:23:40 EST · ORCHESTRATOR to a running builder (SendMessage) · B2
Maps to: P4

````
Lead's verdict on STOP 1. The NUMBERS are right, so keep them: run 4.5-5.3 m/s, WALL A in about 2.5 s, leap 1.8 m / 0.85 s, g 2x. The LOOK of the motion is not right yet. I stepped both clips at 8 fps.

1. **The climb does not read as a climb.** From 3.5-5.0 s Mo hangs on the wall with BOTH arms spread sideways at shoulder height, forearms horizontal and the hands hidden. It reads as a crab or a T-pose, never hand over hand. Fix it at the gait's wall target, not in the drawing:
   - the wall plant point is ABOVE the shoulder: shoulder + about 0.9 m up, on the wall face, at most 0.3 m outboard of the shoulder;
   - the planted hand sweeps from there down to chest height, which raises the body; the other hand then reaches the next high point;
   - from behind, one arm is extended up over the head while the other is bent low and pulling, alternating.
   - Add a wall to `climb_wall`: at each wall plant, the planted hand is >= 0.5 m above its shoulder.
2. **The arms are wings on the flat too.** Hand targets must be at most 0.35 m outboard of the shoulder, with elbows out at most 30 degrees and bent back. Ape arms swing under and in front of the shoulders.
3. **Third-person camera, second pass:** 3.0 m up, 4.6 m back, looking at a point 3.0 m ahead of Mo at 1.6 m height. Mo then sits in the lower third with the column, the temple and the gold shrine above. While Mo is on a wall, ease the camera back 1 m and up 1 m so the lip he is climbing to is in frame.
4. **First person:** the arms sit at the screen edges and the climb is a screen of brown wall. Put the eye 0.25 m behind and 0.15 m above the head point. Pitch 12 degrees down on the flat so the plants are seen. While a hand is on a wall, ease the pitch 25 degrees up so the lip and the hands reaching up fill the view, like the original's alternating arms (yt1 1:06-1:07.65). With fix 2 the mittens come into the lower frame.
5. A thin black stick sits under Mo's right arm in the climb frames. Find out what it is: a vine, a debug line or an arm part.
6. **Ownership moves to you now (B1 is finished):**
   - fix look.js's sky shader by putting each `#include` on its own line, and confirm in the console that the sky dome DRAWS (the "flat teal sky" in every still was this bug);
   - move the lines shim into vendor/three/addons/lines with three's LICENSE and add it to CREDITS.md and rights.json.
Re-film the same two clips after 1-5 and send them (STOP 1b). Keep building the Idol, the HUD and the walls meanwhile.
````

---

## 12. 13:29:50 EST · ORCHESTRATOR to a running builder (SendMessage) · B2
Maps to: P4

````
Lead's verdict on STOP 1b. The opening frame, the run and the arm POSES are now right: the temple and column above, arms under the shoulders, one arm up and one low on the wall. Approved.

One defect left, and it is the one that matters: in the third-person clip Mo does NOT rise. From 0:57 to 0:55 (the last 3 s), the wall's top line sits at the same screen height, Mo sits at the same screen height, and the floor seam is still under him. He flails hand over hand at the base of WALL A and never climbs. First person shows the same: the block rows never move down. Your measured 2.5-3 s climb must be true of THIS record, so:
(a) log Mo's body y every 0.5 s while playing the film's own record, and send me those numbers;
(b) if he is not rising, find out why the planted high hand's sweep does not move the body up in the film's run: the heading not square to the wall, a hand re-pinning, the mantle, or a second hand fighting;
(c) make `climb_wall` read the SAME code path and inputs the film uses (W held toward WALL A from the run, not a special start).
Re-film only feel_third.mp4 once he tops the wall on film, and send it with the y log.

Also:
- The black stick under Mo is B1's court slab seam at x=0, exactly under his spawn, and it reads as a pole. B1 is finished, so move Mo's spawn in layout.js to x=0.6.
- The lines shim stays in game/src/lines_shim. Put three's LICENSE file beside it and add a CREDITS row. Do not move it into vendor/.
````

---

## 13. 13:31:17 EST · ORCHESTRATOR to a running builder (SendMessage) · B2
Maps to: P4

````
Lead: the climb is APPROVED. Stepped at 4 fps, Mo goes hand over hand up WALL A, over the lip and onto the terrace in about 2 s, and the y log agrees. That is the feel we want. Carry on to STOP 2: the column, the gap leap, the route record, the Idol and the 13 walls, each proven red then green. Keep the film record and the walls on one code path, as you did here.
````

---

## 14. 13:41:21 EST · ORCHESTRATOR to a NEW agent · B3 chase, catch, ship
Maps to: P6

````
You are Sonnet builder B3 on THE MONKEY (the original browser game HAND OVER FIST: a legless ape climbs a jungle ruin with its arms while a stone Idol chases it). Your whole brief is the file <EP>/proof/briefs/B3_round3_and_ship.md. Read it first and follow it exactly: it names what to read, what you own, what is approved and must not change, round 3 (the chase that bites, the catch shot, the first-person hands, the climb sweep, the C4 overlay, one C6 prove log), STOP 3 (send the lead clips and numbers, then wait), and STOP 4 (the private NotesMosaic ship, only after the lead's word: never certify, launch or publish). The lead is the session that sent you; reach it with SendMessage to "main" at each STOP and wait for its verdict before going past the stop.
````

### The brief file this prompt points to (B3_round3_and_ship.md, verbatim)

````
# B3 brief: round 3 (the chase that bites, the catch, the first-person hands), then the private ship

(Lead, 7 Dec 2026 13:45. Sonnet builder B3, THE MONKEY, the original game HAND OVER FIST.)

EP = <EP>. The game is built and its locomotion is approved. B2 finished it: 13 walls,
each red when planted and green when clean, and a route record that escapes in 15.27 s. Your job is round 3 below, then the private
ship. Send the lead ("main") a message at each STOP and wait for its verdict.

## Read first (only these)
DESIGN.md §2, §4, §6, §7, §10. REQUIREMENTS.md, all 17 rows: rows 15-17 are new and are your done test. PROGRESS_B2.md (what B2 built,
its commands, its tuned numbers). game/src/idol.js, round.js, camera.js, hud.js, sfx.js and fx.js. game/tests/walls.mjs and
tests/route.json. The header of game/src/hands.js only. Open research/ only when a step below names it.

## His words (the creator, 7 Dec 2026 and standing)
"Bro the sniping one needs to be the winning format and us breaking down and showing what's up". "find open source games and tools
that will get us close ... so we can do it well with no slop". "The hands needs to stop being T POSE IN FLIGHT!" (4 Dec).

## Approved: do not change
- Mo's locomotion and its numbers: run, climb, leap, the wall plant.
- The art: B1's glbs, and look.js apart from the Idol's material.
- The arena (src/layout.js).
- The route record, unless the Idol change forces a re-record. If it does, say so.

## Files you own
game/src/{idol,round,camera,hud,sfx,fx,main,mo}.js (mo.js for first-person hiding only), game/tests/walls.mjs, game/film/*,
game/tools/*, the Idol's material in src/look.js, reel/capture/C4 and C6, the C4 and C6 rows of CAPTURE.md, PROGRESS_B3.md.

## Round 3
1. **The chase bites (row 15).** Today a moving Mo never meets the Idol: it reaches the column at about 20 s, after the route has
   already won. Tune ONLY the Idol's speed and wake time until (a), (b) and (c) of row 15 hold. Recommended:
   - speed 4.2 m/s. Mo runs 4.5-5.3 and sprints about 6.5, so a running ape gains slowly and a hesitating one is caught;
   - keep the 0.4 s wind-up and the 7 m/s, 0.35 s lunge inside 5 m;
   - keep the wake at 1.0 s.

   The near miss is the lunge at WALL A's base as Mo tops the lip. Mo's wall camera, eased back and up, shows the Idol below him at that
   moment. Approach cues:
   - a ZzFX footstep thud at the Idol's step rate, volume falling with distance, silent past 15 m;
   - one growl when it first comes within 8 m;
   - a gold-red screen-edge vignette pulsing at 1.5 Hz within 6 m;
   - the existing trauma shake, small, on each footstep within 4 m.

   For (c): confirm that the navmesh takes the Idol over the bridge to the pit stairs, so an ape that falls in the pit is met there. Never
   give the Idol an off-mesh shortcut through stone.
2. **The catch is a shot.** Today the catch reads as nothing: a dark green box fills the near foreground, with no grab and no face. On a
   catch:
   - time runs at 0.3x for 0.4 s;
   - the camera cuts to a fixed three-quarter side view 3.5 m from the pair at 1.4 m height, both whole in frame;
   - the Idol grabs Mo by one arm, lifts him 0.8 m and shakes him three times over 0.9 s;
   - Mo swings like a pendulum, arms hanging, never more than 45 degrees out from straight down (the no-T-pose law);
   - a growl and a heavy thud play;
   - then the CAUGHT card appears ABOVE the pair, never over them.

   The Idol must read:
   - its stone albedo lifted toward the sandstone hue (#C9A57A x 0.7), its moss kept;
   - its gold eyes emissive and readable through the fog;
   - a catch key light from the camera side, for the shot only.

   The six hues stay six. In third person the camera never sits inside the Idol's body: keep it out of the Idol's capsule.
3. **First-person hands (row 16).** This is the C8 parity shot beside the original's first-person arms. Judge your frames against
   reel/capture/C5/ (yt1 1:06-1:07.65). Recommended:
   - the eye 0.5 m behind and 0.25 m above the head point;
   - pitch 15 degrees down on the flat, easing 25 degrees up on a wall;
   - a portrait vertical FOV capped at 90;
   - Mo's own head and ears hidden in first person.

   Tune the eye and the pitch to meet the measure, never the hand physics.
4. **The climb sweep (row 17).** From the spawn, WALL A sometimes stalls. Find the cause first: log a stalled start frame by frame
   (hands, contacts, mode). Fix it in the gait, and name the cause in PROGRESS_B3.md.
5. **The C4 overlay.**
   - The navmesh as thin gold polygon outlines with a 0.12 fill. Today a yellow tint paints every floor; the floors keep their colour.
   - The Idol's corridor line drawn bright.
   - The rings and the push arrow as now.
   - Re-film C4 (10 s).
6. **One C6 log.** Put B1's look_fits (tests/look_walls.mjs, plant offset) into the prove run, so one log holds every row 1-17, each
   red planted then green clean. Never weaken a check to pass it. If a check cannot be met, tell the lead.

**STOP 3.** Film on the frame clock at 1080x1920 into EP/research/round3/:
- route_third.mp4, with the near miss visible;
- caught_third.mp4, with the catch shot;
- pit_caught.mp4;
- feel_first.mp4 (first person, the flat then WALL A).

Re-film C4, and run the prove log. SendMessage the lead ("main") the paths and the measured numbers (the Idol's speed, the closest
approach on the route, the catch times), then wait for its verdict.

## STOP 4: the private ship through NotesMosaic (only after the lead's word on STOP 3)
- First, read_skill "notesmosaic-remake-a-portion" and get_rules "PUBLISHING.md", and follow them.
- `if (window.__MOSA_BOOT) window.__MOSA_BOOT.ok = true;` on the first PAINTED frame, with TAP TO START drawn (not after the tap).
- rights.json, original and clean room:
  - Mo, the Idol and the ruin made here (Blender script, Forma);
  - every vendored library with its licence;
  - the GorillaLocomotion port with its MIT notice.

  Credit the original only as the inspiration of the mechanic.
- Create the game PRIVATE, or upload the build (begin_bundle_upload).
- Run playtest_game with engines ["chromium","webkit"]: run each `run_it_here` line, then read get_playtest. Fix and repeat until both
  engines pass. Then run check_game.
- NEVER call certify_game, launch_game or publish_game. They wait for the creator's word.
- Report: the game id, its private play link, and each engine's verdict with its findings.

## Rules that bind
- Every rule is a measured wall, planted red then green. A screenshot judged by eye is not a test.
- Never `git stash`.
- Do not touch other episodes' folders, other sessions' worktrees, or his hidden folders (a hidden folder, a hidden folder, other dot-folders).
- No AI-generated images, models, video or sound.
- No usage numbers in any file.
- No downloads: if you need one, ask the lead.
- If an action is refused by a permission check, stop and tell the lead. Never route around a refusal.

## Done
- All 17 rows red planted then green clean in one prove log.
- The STOP 3 clips approved.
- STOP 4 passes on both engines, and nothing public.
- EP/PROGRESS_B3.md written: commands, each tuned number with why, the stall's cause, files.
- The CAPTURE.md rows.

Final reply under 300 words: the walls table, tuned numbers, clip paths, the game id and the verdicts, anything the lead must decide.
````

---

## 15. 14:30:12 EST · ORCHESTRATOR to a NEW agent · B4 near miss, catch, ship
Maps to: P7

````
You are Sonnet builder B4 on THE MONKEY (the original browser game HAND OVER FIST: a legless ape climbs a jungle ruin with its arms while a stone Idol chases it). Your whole brief is the file <EP>/proof/briefs/B4_round3b_and_ship.md. Read it first and follow it exactly. It names what to read, what is approved and must not change, round 3b (the Idol's wake and the margin, the near-miss record, the near miss seen by the wall camera, the catch shot that holds both and never films from inside stone, the dark Idol with a gold rim), one prove log, STOP 3b (send the lead clips and numbers, then go straight on), and STOP 4 (the private NotesMosaic ship; never certify, launch or publish). The lead is the session that sent you; reach it with SendMessage to "main".
````

### The brief file this prompt points to (B4_round3b_and_ship.md, verbatim)

````
# B4 brief: round 3b (the near miss seen, the catch shot that holds both, the Idol's wake), then the private ship

(Lead, 7 Dec 2026. Sonnet builder B4, THE MONKEY, the original game HAND OVER FIST.)

EP = <EP>. B3 built round 3: 20 walls, each red planted and green clean. The lead
has judged its clips. The first-person hands and the climb sweep are APPROVED. The three defects below are yours, then the ship.

## Read first (only these)
- PROGRESS_B3.md: its commands, tuned numbers and files. Read this first.
- REQUIREMENTS.md: rows 1-20.
- DESIGN.md §6 (the Idol).
- game/src/camera.js, idol.js and round.js.
- game/tests/walls.mjs: the parts for rows 15, 18 and 20.
- tests/route.json.
- B3's brief: proof/briefs/B3_round3_and_ship.md. Its rules and its STOP 4 are yours too.

## His words (the creator, 7 Dec 2026 and standing)
"Bro the sniping one needs to be the winning format and us breaking down and showing what's up". "find open source games and tools
that will get us close ... so we can do it well with no slop". "The hands needs to stop being T POSE IN FLIGHT!" (4 Dec).

## Approved: do not change
- Mo's locomotion and every number of it.
- The first-person eye (0.6 behind, 0.8 above, 46 / 26 degrees down, FOV 90).
- The climb fixes.
- The arena.
- The art, apart from the Idol's material below.
- The Idol's speed 5.4 m/s and its lunge.

## Round 3b
1. **The margin, and the Idol's wake.** Today the route escapes only up to 0.2 s late; at 0.3 s late the Idol catches Mo at WALL A.
   A person on a phone plays 1-2 s behind a perfect record, so every new player would be caught in the first five seconds. Tune ONLY
   the wake time (around 2.5-2.8 s is the lead's guess) so that:
   - the route record delayed 1.5 s still ESCAPES;
   - delayed 3.0 s, it is CAUGHT at WALL A.

   Make the wake a beat the player hears behind them:
   - the gold eyes light from dark over 0.3 s;
   - a growl plays;
   - dust falls off its shoulders (quarks);
   - one heavy thud.

   Save a NEAR-MISS record, tests/route_nearmiss.json: the route delayed until the Idol's lunge misses Mo at WALL A's lip by under
   1.5 m, and still ESCAPES. It is the reel's take of the chase.

   Rewrite row 15 (a) and (b) in REQUIREMENTS.md to these three measures (delayed 1.5 s escapes, delayed 3.0 s is caught, the
   near-miss record escapes within 1.5 m). Keep (c), the pit. The plant stays `idolslow`.
2. **The near miss is seen.** In route_third.mp4 the Idol shows only as a sliver at the bottom-left. While Mo is on a wall and the Idol
   is within 8 m:
   - the wall camera eases a further 1.5 m back and 1.0 m up;
   - it pitches down until the wall's base is in frame.

   New measure in row 20, or a new row 21: on the near-miss record, the Idol's head projects inside the frame on >= 10 frames before
   Mo tops WALL A.
3. **The catch shot holds BOTH, and never from inside stone.**
   - In caught_third.mp4 only the Idol's fist shows at the top-left: its head and gold eyes are out of frame.
   - In pit_caught.mp4 the camera sits INSIDE the pit's stone: a brown pyramid fills the frame.
   - Row 18 passed both, so it measures the wrong thing. Fix the measure first: in the catch shot, the Idol's head and eyes AND Mo's
     whole box project inside the frame with an 8% margin; the camera point is outside every collider; and Jolt CastRay from the
     camera to the Idol's eyes and to Mo's head hits no stone.
   - Plant it with the pit case, the catch made against stone (B3's pit record). It must read red on today's shot.
   - Then the shot: 4.5 m from the pair, the vertical FOV that fits both with that margin (at most 85), the camera at 1.8 m, looking
     at the midpoint of the Idol's head and Mo. Try the candidate angles in order: 40, -40, 90, -90, 140 and -140 degrees from the
     Idol's front. Take the first that passes the clear-line test.
4. **The Idol's look.** Go back to B1's dark mossy stone: in the pit clip the dark Idol with gold eyes reads at once, and the lifted
   sandstone vanished against the terrace. Keep the gold eyes emissive. Add a gold (#F2A33A) fresnel rim (onBeforeCompile on its
   material, strength about 0.5, power 3), so it separates from shadowed stone. The six hues stay six.

All 20 rows (21 if you add one) must read red planted, then green clean, in ONE new prove log. Never weaken a check to pass it. If a
check cannot be met, tell the lead.

**STOP 3b.** Re-film on the frame clock at 1080x1920 into EP/research/round3b/:
- route_nearmiss.mp4, the near-miss record in third person;
- caught_third.mp4;
- pit_caught.mp4.

SendMessage the lead ("main") the paths and the numbers: the wake time, the margins, the near-miss distance, the angle each catch
took. Then go straight on to STOP 4, without waiting. If the lead sends corrections, apply them and re-upload.

## STOP 4: the private ship through NotesMosaic
B3's brief, STOP 4, word for word:
- read_skill "notesmosaic-remake-a-portion" and get_rules "PUBLISHING.md";
- `__MOSA_BOOT.ok` on the first painted frame, with TAP TO START drawn;
- rights.json;
- create the game PRIVATE, or upload the build;
- playtest_game with engines ["chromium","webkit"], running each `run_it_here` line, then get_playtest, until both engines pass;
- check_game.

NEVER call certify_game, launch_game or publish_game: they wait for the creator's word. If a NotesMosaic tool is not available to you, say
so at once and stop; never route around it.

## Done
- One prove log with every row red planted and green clean.
- The STOP 3b clips.
- STOP 4: the game id, its private play link, and both engines' verdicts with their findings.
- EP/PROGRESS_B4.md: commands, each tuned number with why, files.
- The CAPTURE.md C6 row pointed at the new log.

Final reply under 300 words.
````

---

## 16. 14:49:55 EST · ORCHESTRATOR to a running builder (SendMessage) · B4
Maps to: P7

````
Lead's verdict on STOP 3b.

APPROVED:
- the wake at 2.7 s, with its beat;
- the margins (1.5 s late escapes, 3.0 s late is caught);
- the near-miss record: the Idol's green-gold fist swings up just under Mo at the lip, and it reads;
- the dark Idol with its gold rim.

One defect remains, the catch shot, and your row 18 still passes it:
- **Still catch:** an olive slab, the Idol's side close up, fills the right third. Mo's face shows; the Idol's eyes and face do not.
- **Pit catch:** the camera sees the Idol's back and Mo is not visible at all. Your rays test the stone, not the Idol's own body.

The fix, in this order:
1. **Choose the shot's direction first.** At 1.8 m height, cast 12 rays around the pair and pick the clearest line of at least 4.5 m,
   preferring Mo's side.
2. **Then turn the Idol to face it** over 0.2 s, inside the slow motion, so it PRESENTS Mo toward the camera. Mo hangs in front of its
   chest, below its head.
3. **Place the camera on that line, 25-40 degrees off the Idol's front.** Allow a vertical FOV up to 95: on a 390x844 portrait screen
   that is only about 52 degrees across.
4. **Row 18's measure gains occlusion.** A three.js Raycaster from the camera to Mo's head must hit Mo first, and to the Idol's eyes
   must hit the eyes first, with the Idol's own meshes and all stone counted. Plant it with today's side shot. It must read red on
   both of today's catches, then green.

Re-film caught_third.mp4 and pit_caught.mp4 into research/round3b/, and send me the angle, the FOV and what the rays hit. Carry on
with STOP 4 meanwhile, and re-upload after the fix.
````

---

## 17. 14:58:19 EST · ORCHESTRATOR to a running builder (SendMessage) · B4
Maps to: P7

````
Lead: the pit catch is APPROVED. It is a long view down the slot, and both read.

The still catch is nearly there: Mo's face is front and centre and funny. But his head covers the Idol's face, and only a sliver of gold eye shows. The fix:
- **The Idol holds Mo out to its own side:** its holding fist 0.7 m lateral, at shoulder height, Mo's head level with its chin. The whole face of the Idol, head centre and both eyes, is then clear beside him.
- **Row 18's measure:** Raycaster rays to the Idol's head centre AND to each eye must hit those parts first on 90% of the hold's ticks. Today's frame then reads red, a sliver is never enough, and the fix reads green.

Re-film caught_third.mp4. After that, STOP 4.
````

---

## 18. 15:07:57 EST · ORCHESTRATOR to a running builder (SendMessage) · B4
Maps to: P7

````
Lead: the still catch is APPROVED. At full size the Idol's brow and both gold slits glare over the held Mo. Round 3b is closed.

Finish STOP 4. Then STOP 5 is yours, the reel's comparison captures:
- Film every row of reel/capture/C8/PAIRS.md from the final build, on the frame clock at 1080x1920, into reel/capture/C8/: p1, p2 (two files), p3, p4, and p5 in both cameras.
- P5 must be ONE unbroken take, from first contact with WALL A to the landing after the gap leap.
- Add a C8 row to CAPTURE.md for each file: the record, the command and the time.
- Then send your final report, the private play link included.
````

---

## 19. 15:22:02 EST · ORCHESTRATOR to a running builder (SendMessage) · B4
Maps to: P7

````
Lead: send me the playtest_id of your final chromium and webkit playtest_game run, so I can read get_playtest myself. Also add the id to PROGRESS_B4.md. Nothing else.
````

---

## 20. 15:22:32 EST · ORCHESTRATOR to a NEW agent · B5 proof guide
Maps to: P9

````
You are Sonnet builder B5 on THE MONKEY (the original browser game HAND OVER FIST, episode of "Can I remake this with just 5% of my Claude usage?"). Your whole brief is the file <EP>/proof/briefs/B5_proof_guide.md. Read it first and follow it exactly: write the six proof files in the shape of ep3_fighter/proof, from the named sources only, with the {{USAGE}} token where the total goes, and nothing private in any public file.
````

### The brief file this prompt points to (B5_proof_guide.md, verbatim)

````
# B5 brief: the proof guide for THE MONKEY (HAND OVER FIST)

(Lead, 7 Dec 2026. Sonnet builder B5.)

EP = <EP>. The game is built, walled (23 rows, each red planted and green clean, in
one log) and shipped PRIVATE on NotesMosaic. Your job is the proof guide in EP/proof/. Viewers use it to check the claim and to
reproduce the build, in the steps we took (his words, 6 Dec: "make sure they get the correct framework and guide ... mimics the steps
we took").

## The shape
Copy the shape, headings and tone of `remake5/ep3_fighter/proof/`. Read all six of its files first: README.md, PROMPTS_ORIGINAL.md,
PROMPTS.md, REPRODUCE.md, RECEIPTS.md and TOOLS.md. Write the same six for this episode. Never edit ep3's files.

## Sources (read, never invent)
- EP/PROGRESS.md: the lead's log and the meter readings. Its clock note says the entry times from 13:35 to 16:25 are wrong: never
  quote those times. Give the order of events only.
- EP/PROGRESS_B1.md through PROGRESS_B4.md.
- EP/DESIGN.md and EP/REQUIREMENTS.md.
- EP/research/REFERENCE_READ.md and RESEARCH.md.
- EP/CREDITS.md and game/rights.json.
- EP/reel/capture/CAPTURE.md, C1/TOOL_CARDS.md and C8/PAIRS.md.
- The final prove log: EP/reel/capture/C6/prove_2026-12-07T20-11-01.jsonl.
- EP/proof/briefs/ (R1, R2, B1-B5).
- The start prompt: <private workspace>/scout/2026-12-07_remake5_monkey/START_PROMPT.txt (and HANDOFF_BRIEF.md).

## PROMPTS_ORIGINAL.md (verbatim, in order)
- The start prompt.
- Every brief in proof/briefs/.
- Every correction the lead sent a builder, word for word. Extract these from the lead's transcript with a short python script (run
  with `python3 -I`):
  - the file is the lead's own session transcript (a private path, left out here);
  - take each assistant `tool_use` named `SendMessage` (its `input.message` and `input.to`) and each named `Agent` (its
    `input.prompt`);
  - skip any SendMessage whose `to` is a uds: address (a peer session, not a builder).

  Copy only those inputs. Nothing else from that file goes into any proof file.

PROMPTS.md is the cleaned version: the same steps as prompts a viewer can paste, with no private paths and no session ids.

## What a public file never holds
- The private play link or the game id: the game is private, and a link is added only when he publishes.
- His email, his account, or a path under the home folder.
- Any session id.

## The usage number
PATTERNS 87: one usage number in every public file, read once at the end. Write the literal token `{{USAGE}}` wherever the episode's
total goes. The lead reads the meter once after you finish and replaces it everywhere. The per-step readings in PROGRESS.md may stand
in RECEIPTS.md's step table, in ep3's way, each with its reading.

## Rules
- Never edit game code, the captures, or other episodes' folders.
- No downloads.
- Never `git stash`.
- Do not touch his hidden folders (dot-folders), except reading that one transcript file as above.

## Done
- The six files in EP/proof/.
- `grep -rn "<home-folder paths | the game id | the play-link host>" EP/proof/*.md` returns nothing, outside PROMPTS_ORIGINAL's quoted start prompt if
  it names a path. In that case, replace the path with `<home>/...`.
- `{{USAGE}}` appears in README.md and RECEIPTS.md.

Final reply under 200 words: the files, and any fact you could not source.
````

---

## 21. 15:22:41 EST · ORCHESTRATOR to a running builder (SendMessage) · B4
Maps to: P7

````
Lead: playtest [playtest id] read and confirmed: both engines passed, three passes each. Stop any background process you started (servers, film runs), then end. No reply needed.
````

---
