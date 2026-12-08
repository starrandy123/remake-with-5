# PROMPTS: cleaned, paste-ready, in the order we used them

How to read this. The orchestrator (an Opus-class Claude) did not write game code. It read, designed, wrote the briefs below, looked at every result at full size, and sent corrections. Sonnet agents researched and built. Run it the same way: one Claude as orchestrator, the Agent tool with a Sonnet model for each builder. The originals, verbatim with their clock times, are in PROMPTS_ORIGINAL.md (each entry says which P-number it maps to).
Replace `<EP>` with your episode folder, `<game>` with your game folder, `<ORIGINAL>` with the game you are remaking and `<heavy>` with whatever lock you use so two heavy jobs never run at once on a small machine. the creator's real typed words were few: the series ask, "the sniping one needs to be the winning format and us breaking down and showing what's up", and the standing rule "find open source games and tools that will get us close ... so we can do it well with no slop". The orchestrator wrote everything else.
Usage for the whole episode is in README.md; no per-step readings were taken.

## P0. Before any code: read, claim, design (the orchestrator's own work)
Paste to your orchestrator, with your own game:
```
Remake <ORIGINAL> with just 5% of my weekly usage: an original game with our own character, art and name. Read the scout brief first; it is the whole brief. Claim the 5% share, write the start meter reading in PROGRESS.md, then write DESIGN.md before any builder starts: the experience in one sentence; the cast and the name (ours); the arena as a data table; the controls; the locomotion and what open code it is ported from; the numbers (say which are measured and which are designed); the art direction with hex values (six hues, flat shaded, no AI images or models); the first five seconds; the HUD; the technical approach with a proven open-source source for every piece; and the bar you will judge against. Set kill points on the episode total (stop features at 3.0, stop building at 3.5, never past 4.0 without my word). Builders build the design and do not choose the concept. Capture the moments the reel will animate as you build (the tools working, the code assembling the game, the physics drawn, the rules going red then green).
```
Success looked like: the start meter written down, DESIGN.md of 12 sections written within minutes of the brief, amended with a note whenever a reader's finding changed it.

## P1. Read the original (research builder R1, in parallel with P2)
```
You are a Sonnet research agent. The orchestrator designs; you READ THE ORIGINAL and hand back measured facts. You do not design or build. First write this brief verbatim to <EP>/proof/briefs/R1_reference_read.md.
Target: <ORIGINAL> (public page, credited footage links). Our remake is an original game; mechanics and feel come from footage and public pages only (clean room: nothing decompiled, ripped or leaked; never sign in; never download video).
Method: watch in Chrome with the browser tools, nothing downloaded. Step frames by seeking the page's video element to exact times and build contact sheets IN THE PAGE (frames drawn onto a canvas grid, a timestamp printed on every cell). Measure, each with the timestamp and an error bar, using the character's body height as the unit: arm reach and hand size, a push's launch speed and airtime (three instances), the climb rate, the run speed and cadence, what the chaser is and how a catch looks, gravity feel, the camera, what the arms do in the air and planted, the juice (sounds, wobble, ragdoll, dust), and the HUD. Then find, with quotes and URLs, how the original is controlled on PC AND on phones. Say "not found" and where you looked; never guess.
Write <EP>/research/REFERENCE_READ.md (game page numbers dated, the controls, each numbered measurement, then five comparison windows with timestamps) and copy the six to ten most telling sheets to <EP>/reel/capture/C5/ with a capture row. Do not write requirements or design. Do not touch other episodes' folders or hidden folders. Never git stash. Final reply: the ten numbers in one table, the controls in four lines, anything that surprised you.
```
Success looked like: every item a number with an error bar or "not found". The surprise that mattered: the original is FIRST PERSON, so the body is never seen and the body numbers cannot be measured.

## P2. Read the open base at source (research builder R2)
```
You are a Sonnet research agent. Read the open base we will port and hand back how it works, at source. First write this brief verbatim to <EP>/proof/briefs/R2_base_read.md.
1. The base (<the base repo, its licence, pinned to a commit>): scan it first (grep for network, process, file system, eval; nothing may run), then write how it works with permalinks to line ranges: every public field and default, the per-frame algorithm step by step, the collision helpers, the surface friction, what is specific to its original platform and what carries over, and the exact licence text for our notice.
2. The physics engine's calls the port needs (write a short probe script that checks each call and its numbers; note what returns NaN or a pointer you must copy out).
3. How the chaser finds its way: the navmesh library as our vendoring tool provides it (bake settings, one crowd, one agent, re-targeting).
4. The mesh-as-code tool we use, as used in an earlier episode.
Write <EP>/research/RESEARCH.md. Do not design or build. Do not touch other episodes' folders or hidden folders. Never git stash. No downloads except the open-licensed repo named here, shallow, into <EP>/base.
```
Success looked like: a port the builder can follow function by function, with line links.

## P3. The look (builder B1), then the orchestrator's corrections
```
You are Sonnet builder B1. Your job is THE LOOK: vendoring, the arena, the hero character and the chaser as meshes written in code, the light, and two film-only capture pages. First write this brief verbatim to <EP>/proof/briefs/B1_look.md, then read DESIGN.md in full (sections 2, 3, 8, 9 and 11 are yours; it binds you; say so if something cannot be done, never quietly change it).
1. Vendor into <game>: `<vendoring tool> add three jolt recast quarks zzfx --to <game> --jolt-mb 32`. Record the exact command and output.
2. Install the mesh-as-code tool at its pinned version with `--ignore-scripts` after reading its scripts.
3. The arena: make the collider table a DATA FILE first (layout.js), exact to the design, because the game builder makes the physics and the navmesh from it. Dress every box: real chamfered blocks, flagstones, moss, a stepped temple with a glyph in relief and a polished wet face that reads differently, a gradient sky.
4. The hero (organic: the tool's known weakness): parts as separate nodes with named joints. The orchestrator judges it at full size early; render front, three-quarter and side, and a frame from the game camera, then STOP and wait.
5. The chaser: squat stone, eyes as their own node so they can glow.
6. look.js (setupLook, loadArt) with the six-hue palette, flat shading, a low warm sun with shadows, a hemisphere light, fog, no bloom; a look page; a wall that every visible walkable face is within 3 cm of its collider (planted red at 10 cm, then green).
7. Capture pages on a frame clock, filmed headless at 1080x1920: the character's source typing in while its parts appear; the arena assembling in the order the code builds it. Save each build's real command and output.
8. CREDITS.md: every library with version and licence; no AI images, models or video.
Token-efficient: tail logs, one screenshot per decision. Don't touch the game builder's files (index.html, src/main.js and the physics, input, AI and test files). Final reply under 300 words.
```
Corrections the orchestrator sent, in short (full text in PROMPTS_ORIGINAL 06, 07, 09):
- The first hero read as a can (flat-topped drum, tube arms, paddle hands): rebuild it in headless Blender (stick skeleton, Skin modifier, Subsurf 1, Decimate, flat shading), a knuckle-walker silhouette with a hump, the head forward and low, Popeye forearms; keep the same node names. The mesh-as-code tool keeps the ruin and the stone chaser.
- Hero v2 approved with three fixes: head up 0.08 m and tipped so the brow clears the hump from the chase camera, ears 1.3x, a round deltoid mass at each shoulder, the chest patch flattened into the torso.
- Arena round 1 (block joints were drawn lines; a flat green decal for moss; a billboard temple; a flat teal sky; even light): real chamfered blocks varying 4 % in lightness, flagstones on earth seams, a stepped temple with the glyph in relief, a gradient sky from a warm horizon to a dusty zenith, a 25 degree sun at a 3:1 key to fill, icosahedron canopies.
- Round 2, the last: flagstone tops on the terrace and platform and a warm horizon band all around so the sky is never one flat colour.

## P4. The game (builder B2), then the orchestrator's corrections
```
You are Sonnet builder B2. Your job is THE GAME: the port of the base locomotion onto the physics engine, the arm gait, input, camera, the chaser on the navmesh, the round loop and HUD, the juice, the requirement walls, and captures C4 and C6. Builder B1 builds the look in parallel and owns vendor/, layout.js, look.js and the art; you share one folder, so keep to your files. First write this brief verbatim to <EP>/proof/briefs/B2_game.md. Read DESIGN.md in full (sections 3 to 7 and 9 to 11 are yours), REQUIREMENTS.md (your done test) and research/RESEARCH.md sections 1 to 3. The design binds you; say so if something cannot be done.
1. physics: the world built from the layout; the surface's slip in each static box; a fixed 60 Hz step; leave the mass properties at their defaults.
2. hands: port the base's Update faithfully, each function's comment citing its permalink line range, starting from the shipped prefab defaults. List every place you differ in the file header.
3. gait: the move input sets a heading; each beat (2.2 pulls a second, sprint 3.2) the next arm reaches by a sphere cast toward the heading and down to the ground about 0.9 m ahead; if a wall is within reach the target goes ON the wall face at the top of the reach; the planted hand sweeps back under its shoulder so the port moves the body. Arms alternate. A leap slams both hands down and back in 0.12 s. Nothing is a canned animation.
4. the hero: a physics sphere body, drawn arms on two-bone IK with the hand following the physics hand on a stiff spring; squash on landing; NO T-POSE IN FLIGHT: every airborne frame each arm within 45 degrees of the forward-down axis.
5. input: one record per step {mx, mz, sprint, leap, yaw, pitch}, quantised, from keyboard, touch (a floating move pad, a LEAP button, a SPRINT button, dragging the open screen to look) or a recorded array; the game only ever reads records, so runs replay.
6. camera: third person default, first person on a key; never inside stone; shake on hard landings.
7. the chaser: a navmesh baked from the layout, one crowd, one agent, target re-asked 4 times a second; a wind-up and a lunge; a catch volume; it grabs, lifts and shakes the hero.
8. round and HUD: TAP TO START, the timer, ESCAPED / SURVIVED / CAUGHT, TAP TO GO AGAIN in under a second; no HUD over HUD upright and turned.
9. dust (three.quarks) and sounds (ZzFX) after the first tap.
10. test API: `?test=1` holds the clock and exposes window.__game; `?plant=<name>` puts each requirement's defect in.
Walls: `node tests/walls.mjs` runs each requirement; `--prove` runs each planted (must read RED) then clean (must read GREEN), one JSON line per run into the capture log. One input record must win the whole route.
Two stops for the orchestrator's eye: STOP 1 (feel: two 6 s clips, third and first person, on the frame clock, with measured run speed, climb time and leap height) and STOP 2 (the whole route and a caught run). Keep building meanwhile. Token-efficient. Don't publish. Final reply under 350 words: the walls table, the tuned numbers, the clip paths, anything for the orchestrator to decide.
```
Corrections the orchestrator sent (full text in PROMPTS_ORIGINAL 08, 10, 11, 12, 13):
- Camera: at 1.6 m up and 4 m behind the wall fills the frame and the hero is a blob: 3.0 m up, 4.6 m back, FOV 62, looking at a point 3 m ahead; ease back and up on a wall.
- STOP 1: the numbers are right, keep them; the motion's look is not. The climb shows both arms spread sideways like a crab. Plant on the wall 0.9 m above the shoulder and at most 0.3 m outboard, sweep down to the chest, then the other hand reaches the next point; add a wall that every wall plant is at least 0.5 m above its shoulder. Hand targets at most 0.35 m outboard on the flat with the elbows bent back. First person: the eye behind and above the head, pitched down on the flat and up on a wall. Find the black stick under the arm (it was a seam in the art). Fix the sky shader (each include on its own line: the sky dome never drew) and keep the lines addons with their licence.
- STOP 1b: the poses are right; the defect is that the hero does not rise on the film. Log his height every 0.5 s on the film's own record, find why the planted high hand does not lift him, make the climb wall read the same code path the film uses. (The cause: the chest ray called "wall" at 1.15 m, beyond the high plant's reach, so no hand ever planted.)
- STOP 1c: climb approved after stepping the film at 4 fps and reading the height log. Go on to the column, the leap, the route record, the chaser and the walls.

## P5. The requirements, the tool cards and the pairs (the orchestrator's own work)
No prompt: the orchestrator wrote REQUIREMENTS.md (each rule in a viewer's plain words with how it is measured and its plant), the tool cards (each tool's repo, licence, version, one line, and the moment it works on screen) and the comparison pairs (the original's credited window beside ours, with one unbroken 4 to 6 s take of ours that proves it really climbs and leaps). A new row is added each time the orchestrator's eye finds a defect the walls passed.

## P6. Round 3: the chase that bites, the catch, the hands (fresh builder B3)
Start a fresh builder rather than resuming a long one (B2's context was already about 435K tokens). The brief file names what to read, what is approved and must not change, and each defect:
```
You are Sonnet builder B3. Your whole brief is <EP>/proof/briefs/B3_round3_and_ship.md. Read it first and follow it exactly: what to read, what you own, what is approved and must not change, round 3 (the chase that bites, the catch shot, the first-person hands, the climb sweep, the overlay, one proof log), STOP 3 (send the orchestrator clips and numbers, then wait), and STOP 4 (the private ship, only after the orchestrator's word: never certify, launch or publish).
```
The substance of the brief, in order: (1) the chase must bite: sweep the chaser's speed and wake time against a route started 0 to 0.3 s late, three times, and pick numbers where a slow player is caught and a good one escapes; the chaser must also be able to reach a player who falls into the pit (check the navmesh covers the pit stairs); add the approach cues (footsteps at its stride, a growl at 8 m, a heartbeat vignette inside 6 m, a camera shake on each footstep inside 4 m); (2) the catch is a shot: lift 0.8 m, three shakes over 0.9 s, slow motion for 0.4 s, the camera at 3.5 m three-quarter, the CAUGHT card above the pair; (3) first person must show your own hands: sweep the eye until the mittens are in the middle 80 % of the width and the lower half on at least 60 % of flat frames; (4) a climb sweep from 12 starting positions, each topping the wall within 3 s with no half second gaining under 5 cm (three stalls were found frame by frame); (5) the navmesh overlay drawn as thin outlines; (6) one prove log holding every row. Never weaken a check to pass it: if one cannot be met, say so.

## P7. Round 3b: margin, near miss, catch, the guardian's look (fresh builder B4), then the corrections
```
You are Sonnet builder B4. Your whole brief is <EP>/proof/briefs/B4_round3b_and_ship.md. Read it first and follow it exactly: what to read, what is approved and must not change, round 3b (the guardian's wake and the margin, the near-miss record, the near miss seen by the wall camera, the catch shot that holds both and never films from inside stone, the dark guardian with a gold rim), one proof log, STOP 3b (send clips and numbers, then go straight on), and STOP 4 (the private ship; never certify, launch or publish).
```
The substance of the brief: (1) tune only the wake so that the route record delayed 1.5 s still escapes and delayed 3.0 s is caught at the wall, and make the wake a beat you hear (eyes light over 0.3 s, a growl, dust off the shoulders, one heavy thud); save a near-miss record where the lunge misses by under 1.5 m; (2) while the hero is on a wall and the guardian is within 8 m, ease the camera back 1.5 m and up 1.0 m and pitch down until the wall's base is in frame, measured by the guardian's head in frame on at least 10 frames; (3) fix the catch shot's measure first (the head and eyes AND the hero's whole box inside the frame with an 8 % margin, the camera outside every collider, a physics ray to the eyes and to the head hitting no stone), plant it with the pit case, then fix the shot: 4.5 m from the pair, 1.8 m high, trying 40, minus 40, 90, minus 90, 140 and minus 140 degrees from the guardian's front and taking the first clear line; (4) the guardian's dark mossy stone back, with a gold fresnel rim (strength 0.5, power 3).
Corrections the orchestrator sent after judging the clips (full text in PROMPTS_ORIGINAL 16, 17, 18):
- Approved: the wake, the margins, the near-miss record, the dark guardian. Defect: the catch shot, which the row still passed: an olive slab (the guardian's side) filled a third of the frame, and in the pit the camera saw the guardian's back with the hero not visible. Fix in this order: choose the direction first (12 rays at 1.8 m, the clearest line of at least 4.5 m, preferring the hero's side); then turn the guardian over about 0.2 s, inside the slow motion, so it presents the hero toward the camera; the camera 25 to 40 degrees off its front, a vertical FOV up to 95; and give the measure occlusion: a three.js ray from the camera to the hero's head must hit the hero first and to the guardian's eyes must hit the eyes first, planted with today's side shot so it reads red on both catches, then green.
- The pit catch approved. The still catch is nearly there but the hero's head covers the guardian's face: the guardian holds him out to its own side, the fist 0.7 m lateral at shoulder height; rays to the head centre AND each eye must hit first on 90 % of the hold's ticks.
- The still catch approved at full size: the guardian's brow and both gold slits glare over the held hero. Round 3b closed. Finish the ship, then film every row of the pairs file on the frame clock at 1080x1920, with one unbroken take from the first wall contact to the landing after the gap leap, and add a capture row for each file.

## P8. The private ship (inside P6 and P7, the last stop of each)
```
Read the platform's remake skill and its publishing rules first. Then: `__MOSA_BOOT.ok = true` on the first painted frame, with TAP TO START drawn; fill rights.json (what you searched, what is yours, the other works with their licences); create the game PRIVATE or upload the build; run playtest_game with Chromium and WebKit, run each `run_it_here` line, then get_playtest until both engines pass; run check_game. NEVER call certify, launch or publish: they wait for the owner's word. If a platform tool is not available, say so at once and stop; never route around it. Report the game's private id, both engines' verdicts and their findings, and the final playtest id.
```
The orchestrator then asked for the final playtest id, read the result itself (both engines passed, three passes each) and ended the builder.

## P9. The proof guide (builder B5)
```
You are Sonnet builder B5. Write the six proof files in <EP>/proof/ (README, PROMPTS_ORIGINAL, PROMPTS, REPRODUCE, RECEIPTS, TOOLS) in the shape of the previous episode's proof folder, from the named sources only (the progress logs, the design, the requirements, the research files, the credits and rights files, the capture notes, the final prove log, the briefs, the start prompt), never inventing a number. PROMPTS_ORIGINAL holds the start prompt, every brief and every correction verbatim, extracted from the orchestrator's transcript with a short script. Nothing private in a public file: no private play link or game id, no email or account, no home-folder path, no session id. Write the literal token {{USAGE}} wherever the episode's total goes; the orchestrator reads the meter once and replaces it. Never edit game code, captures or other episodes' folders. No downloads.
```

## What the creator typed, in order
| When | His words |
|---|---|
| The series ask, 7 Dec | "Now it's time for the next batch to recreate another viral Roblox game ... Bro the sniping one needs to be the winning format and us breaking down and showing what's up ... We can go up to 65% global usage today" |
| Standing, 6 Dec | "find open source games and tools that will get us close ... so we can do it well with no slop" and "make sure they get the correct framework and guide ... mimics the steps we took" |
| Standing, 4 Dec | "The hands needs to stop being T POSE IN FLIGHT!" |
| 7 Dec | "the user must be able to play single player" |
