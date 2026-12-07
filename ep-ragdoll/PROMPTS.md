# PROMPTS: the originals, then the reusable version

Read this first. Part A is copied by script from the lead's build-session transcript (`tools/extract_prompts.py`, run as written in the README of this folder), in time order. Part B is a short starter for a viewer and is NOT an original: nothing in Part B was ever sent as written.

Source: one session, the Opus lead of episode 3 (DUMMY RUN), transcript `[redacted: id].jsonl` in the Claude Code projects folder. Extraction: the creator's typed messages (`type=user`, no `origin` field, text only), the `prompt` field of every `Agent` tool call and the `message` field of every `SendMessage` call (`type=assistant`, `tool_use`).

## What the record shows about prompt count (read before Part A)
- This extraction found 4 typed messages, 12 Agent prompts and 2 SendMessage messages. 1 harness-written texts that sit among the user entries (a skill load, system reminders, the context-continuation summary) were skipped: they are not his words.
- The first message is a long paste: the handoff the content orchestrator wrote for this session. It is his message to this session, but not words he typed himself. Three typed lines of his own follow it (a yes, an answer about the meter, a request at the end).
- The orchestrating Claude then wrote the briefs and messages: those are what produced the game. The briefs are files; the prompts point to them, so briefs 01 to 12 are included verbatim in A2, and DESIGN.md and CORRECTIONS.md sit beside this file.
- The lead's earlier turns (reading the handoff, claiming budget, reading builders' reports and stills) are not prompts and are not listed. The agents' own tool calls are in their own transcripts, not copied here.
- Not in this transcript: the creator's words in other sessions that led to this episode (picking the game, the reel layout rules). Those arrive here only inside the handoff paste.

# PART A. THE ORIGINALS

## A1. In time order (UTC; EST = UTC minus 5)

### A1.1 The creator's typed message  (2026-12-06T20:47:31.402Z)

`````text
You are the Opus lead for the next Roblox remake in "Can I remake this with just 5% of my Claude usage?": Realistic Ragdoll Traps, our own dummy, traps and name. Read [redacted: path] first; it is the whole handoff and points to everything else. Claim your share as it says, record the usage meter on screen now, run the base's demos once, then write the design (the experience in one sentence, the portion, the first five seconds, the art direction, the bar) and send Sonnet builders. Correct round by round at full size against the reference. Stop at the kill points and film what exists.
`````

### A1.2 Agent brief: Study the original ragdoll game  (2026-12-06T20:50:07.190Z)

`````text
Your brief is the file [redacted: path] Read it first and follow it exactly. It is the whole task. Report back as it says.
`````

### A1.3 Agent brief: Run the Jolt rig base demos  (2026-12-06T20:50:08.296Z)

`````text
Your brief is the file [redacted: path] Read it first and follow it exactly. It is the whole task. Report back as it says.
`````

### A1.4 Agent brief: Builder A: body and machine  (2026-12-06T21:13:04.450Z)

`````text
Your brief is the file [redacted: path] Read it first and follow it exactly; it is the whole task. Report back as it says.
`````

### A1.5 Agent brief: Builder B: look and HUD  (2026-12-06T21:13:05.549Z)

`````text
Your brief is the file [redacted: path] Read it first and follow it exactly; it is the whole task. Report back as it says.
`````

### A1.6 Agent brief: Builder A round 2: correct and wire  (2026-12-06T21:35:41.986Z)

`````text
Your brief is the file [redacted: path] Read it first and follow it exactly; it is the whole task. Report back as it says.
`````

### A1.7 Agent brief: Builder B round 2: frame and films  (2026-12-06T21:35:43.101Z)

`````text
Your brief is the file [redacted: path] Read it first and follow it exactly; it is the whole task. Report back as it says.
`````

### A1.8 The creator's typed message  (2026-12-06T21:38:12.030Z)

`````text
Bro go for recommended steps
`````

### A1.9 Agent brief: Download the credited original clip  (2026-12-06T21:38:49.353Z)

`````text
Your brief is the file [redacted: path] Read it first and follow it exactly; it is the whole task. the creator approved this one download in his own words ("Bro go for recommended steps", where the recommended step was downloading one credited 8-25 s clip of the original from Bonko's YouTube video). Report back as it says.
`````

### A1.10 The creator's typed message  (2026-12-06T21:39:15.521Z)

`````text
Don't have the stuff. They will say it's fake anyway even if I have mine so you already have the starting meter number. As long as we have 5% threshold, we can show the total count of this session
`````

### A1.11 Message to agent [redacted: id]  (2026-12-06T21:46:57.561Z)

`````text
Good work. The lead read orig_sheet.png: at clip 16-17.5 s (video ~3:01-3:03) there is a big blue GIANT STAIRS staircase with a dummy at its foot being grabbed by the beam. That is option (a), the best match for our run. Next, the same way as before: LOOK first (screenshots every ~1 s of t4LFPhESE-0 from 3:00 to 3:45, no download) and find whether the dummy is carried up and dropped or thrown down those stairs and tumbles. If it does, download ONLY that window (start before the drop/throw, end at rest, <= 25 s) as research/clip/orig_stairs_t4LFPhESE-0_<start>_<end>.mp4 — this replaces the launch clip as THE clip for the reel (the creator's yes covered one clip, "its giant stairs or the launch into the sky"; keep the launch file on disk but mark it superseded in CREDIT.txt). Then the same outputs as before for it: orig_stairs_16x9_1900x1068.mp4, orig_stairs_audio.m4a, orig_stairs_sheet.png, and a STAIRS section in BEATS.md (the drop or throw, each step impact you can see, any trap, the landing, the rest, the camera, the dummy's size at three moments); update CREDIT.txt and remake5/CREDITS.md. If there is no stairs tumble in 3:00-3:45, download nothing and say so. Report in under 150 words.
`````

### A1.12 Agent brief: Builder A round 3: traps, rest, facing  (2026-12-06T22:20:50.459Z)

`````text
Your brief is the file [redacted: path] Read it first and follow it exactly; it is the whole task. Report back as it says.
`````

### A1.13 Agent brief: Builder B round 3: look and films  (2026-12-06T22:20:51.565Z)

`````text
Your brief is the file [redacted: path] Read it first and follow it exactly; it is the whole task. Report back as it says.
`````

### A1.14 Agent brief: Builder C round 4: final frame and films  (2026-12-06T23:29:28.848Z)

`````text
Your brief is the file [redacted: path] Read it first and follow it exactly; it is the whole task. Report back as it says.
`````

### A1.15 Agent brief: Sign fix, side by side, ship private  (2026-12-07T00:09:14.062Z)

`````text
Your brief is the file [redacted: path] Read it first and follow it exactly; it is the whole task. Report back as it says.
`````

### A1.16 Agent brief: Draft the episode proof pack  (2026-12-07T00:09:15.166Z)

`````text
Your brief is the file [redacted: path] Read it first and follow it exactly; it is the whole task. Report back as it says.
`````

### A1.17 The creator's typed message  (2026-12-07T00:09:27.616Z)

`````text
Show me the game clips and then give the script to the orchestrator
`````

### A1.18 Message to agent orgo-u-f1  (2026-12-07T00:11:01.507Z)

`````text
The script for the ragdoll remake episode (Dummy Run, Realistic Ragdoll Traps), from remake5-ragdoll, on the creator's word: "Show me the game clips and then give the script to the orchestrator".

It is in [redacted: path] It follows ep 2's snipe5.txt (his last recorded version), and voice_check.py passes it on 6 lines. The only flag is "repos in the", which is in his own ep 2 line. The text:

I remade this Roblox ragdoll game with less than 5% of my usage.
Here are the tools I'll be using. The physics is Jolt, it's the same engine Horizon Forbidden West runs on and it's open source.
The standard Roblox way to ragdoll is to swap every locked joint for a ball socket the moment it gets hit, so I had Claude do the same thing in the browser.
Three.js draws it and Claude Code builds it, with Opus planning and Sonnet agents doing the work. I had Claude study the gameplay so it could make its own dummy and its own traps.
Here's the original on top and ours on the bottom, and the whole thing cost about 2% of my usage.
You can make games with this framework right in your AI chat using the NotesMosaic plugin. I put the setup and the repos in the description.

Each line's clip is in CLIPS.md beside it:
- Films: remake5/ep_ragdoll/out/r4/, as 1900x2136 masters plus F4 at 1900x1068. 950 px previews are in out/preview/.
- out/final/ is being made now. It gets F1, F2 and F5 with the sign whole, plus compare_1900x2136.mp4: the original's credited clip above, ours below, 13.0 s, both playing to the end.

Open:
1. "about 2%" is a placeholder. The final number comes from session_usage.py --session [redacted: id] at the end; it was 1.5% at 20:15, and the claim must not exceed it.
2. The game is on NotesMosaic PRIVATE only. Launching it for the chat-page try line (39a) needs his word.
3. The comment keyword is his to name.
4. The clip of the original is Bonko's YouTube t4LFPhESE-0, 2:45-3:03, the sky launch. That video has no stairs tumble. Credit: "Realistic Ragdoll Traps · Complex Fun Studios · footage: Bonko".
`````

## A2. The builders' briefs, the files the prompts above point to (briefs/01 to 12, verbatim)

### A2: briefs/01_reference_study.md

`````text
# Brief 01 (Sonnet): study the original, Realistic Ragdoll Traps (Roblox). LOOKING ONLY.

You work for the Opus lead of the reel series "Can I remake this with just 5% of my Claude usage?" (the creator's Instagram). This episode
remakes ONE portion of the Roblox game "Realistic Ragdoll Traps" in the browser (three.js + Jolt physics): a dummy tumbling through
traps. The lead needs a precise read of the original before writing the design. Clean room: we take the feel and the mechanic, never
its assets, name or look as our own.

Rules: LOOKING ONLY. No downloads of any video, image or file (screenshots of a page you have open in a browser are fine, as ep 2 did).
Use the playwright MCP tools or a playwright script; WebSearch/WebFetch for pages. Never sign in anywhere. Work folder:
[redacted: path] (write only there). Budget: about 25 minutes of work; be economical,
stills at most ~50.

Find and write to research/REFERENCE_READ.md:
1. The game page: exact title, creator/group, created and updated dates, playing now, visits, favourites, its own description (quote
   under 15 words, paraphrase the rest). Roblox page first (roblox.com/games/... search for it), then RoWatcher
   ([redacted: host]/emerging, listed #7 with ~51K on 6 Dec). Date every number.
2. The best gameplay videos: search YouTube (and TikTok web results if easy) for the game by name. List the top 5 by views: URL, channel,
   date, views, length, and whether it shows the dummy-through-traps moment clearly.
3. From the 2-3 best videos, at 1280 px wide, stills into research/frames/ named <videoid>_<mm>m<ss>s.png, plus one contact sheet
   (research/frames/SHEET.png). Then describe, with the frame that shows it:
   a. THE LOOP: what the player does, step by step (does the player BECOME the ragdoll, launch a dummy, place traps, ride something?
      what earns money/points? what is bought?). Exactly as seen, not guessed.
   b. THE DUMMY/BODY: look, proportions, colours, materials, how many parts, does it break apart or stay whole, any marks of damage.
   c. THE TRAPS: every trap seen, each with its motion (spin, swing, slam, launch, saw, conveyor), speed (seconds per cycle, estimated
      from frames), size against the body, colours/materials, and what it does to the body.
   d. THE CAMERA: height, distance, angle, follow or fixed, any slow motion or zoom at the hit.
   e. THE FEEDBACK: damage numbers, bone-break text, combo counters, money popups, screen shake, sound cues you can name, UI layout
      (where on screen, font weight, colours).
   f. THE WORLD: setting, lighting (Roblox Future lighting? shadows? bloom?), materials, sky, what makes it read "realistic".
   g. THE SEND-IT MOMENT: the single 2-3 s that viewers share (the biggest tumble/launch), with video id and timestamps, and why it hits.
4. The best clip for the reel's side by side (credited on screen): URL + start/end (8-12 s), why it is the one. Do NOT download it.
5. What you could not see or verify, said plainly.

Report back in under 400 words: the loop in 3 lines, the traps list, the send-it moment with its frame paths, the best clip, and the
numbers with dates. The lead will open your frames at full size.
`````

### A2: briefs/02_base_demos.md

`````text
# Brief 02 (Sonnet): run the base's demos once and read how they work. JoltPhysics.js Examples/rig + cannon-es ragdoll.

You work for the Opus lead of "Can I remake this with just 5% of my Claude usage?". This episode remakes a dummy tumbling through traps
(Roblox's Realistic Ragdoll Traps) in the browser. the creator's standing rule: start from the closest open-source base, never from scratch.
The chosen base is JoltPhysics.js Examples/rig (MIT, https://github.com/jrouwe/JoltPhysics.js/tree/main/Examples/rig). the creator cleared
downloading the episode's open-source bases on 6 Dec and the lead asked you to run them once. Nothing is built in this step.

Work folder: [redacted: path] (write only under base/, out/base/, research/).

1. Clone shallow: `git clone --depth 1 https://github.com/jrouwe/JoltPhysics.js base/JoltPhysics.js`. SCAN BEFORE RUNNING ANYTHING:
   LICENSE, package.json (scripts, install hooks: do NOT npm install unless the Examples need it, and then --ignore-scripts), what the
   Examples load the engine from (a local dist file, a CDN URL, an import map). Record the commit hash and licence.
2. Serve statically on [redacted: ip] only (python3 -m http.server --bind [redacted: ip] from the right folder). With playwright (Chromium,
   1280x720, WebGL on; a script under research/tools/ is fine), open each Examples/rig/*.html demo (create_rig, load_rig,
   kinematic_rig, powered_rig, and any other ragdoll/rig demo you find) plus the Examples index. Per demo: an 8 s video
   (out/base/<demo>.webm) and 3 stills at 0 s / 3 s / 7 s (out/base/<demo>_t<sec>.png), fps over 5 s (rAF counter), console errors.
   If a demo loads the engine from a CDN, that is fine for this one run; note it (our game must vendor it).
3. Read each demo's source and write research/BASE_DEMOS.md:
   - per demo: what it shows in one line, the still that shows it best, fps, errors;
   - THE RECIPE in ~15 lines of real code names: how the skeleton/rig is defined (RagdollSettings, mSkeleton, parts, shapes), the
     constraint types (SwingTwistConstraintSettings, HingeConstraintSettings ...), the limit numbers per joint, collision groups so
     limbs do not collide with their parents, how it is added to the PhysicsSystem, the step rate;
   - KINEMATIC vs DYNAMIC: how kinematic_rig drives bodies from an animation, how powered_rig drives motors toward a pose
     (DriveToPoseUsingMotors / motor strength), and how a body is switched from animated to limp: the exact calls. This is the trick we
     teach ("stiff animated parts until the hit, then rigid bodies on limited joints"), so be exact;
   - where load_rig's rig data comes from (file, format, licence of that data).
4. Read (read only, raw.githubusercontent.com) pmndrs/cannon-es examples/ragdoll.html: copy its createRagdoll limit numbers (angle,
   angleShoulders, twistAngle for the loose / limited pi/4 / stiff variants, which joints are cone-twist vs hinge) into a table in
   BASE_DEMOS.md, licence MIT, commit/date.
5. Compare with our own port [redacted: path] (Jolt RagdollSettings on a skeleton;
   read it, do not edit): what it already solves (the shared GetBodyID temporary, limits from the rest pose, shove 55-110 N·s), and
   the jolt-physics npm version the Examples use vs our pinned jolt-physics 1.1.1 (wasm-compat, [redacted: path]).
6. Recommend, in 5 lines: which demo is the closest start for "a dummy walks/stands animated, then goes limp at a trap's hit and
   tumbles", and what is missing from it.

Report back in under 350 words with the paths of the 4 best stills and the recipe. The lead will look at the stills at full size.
`````

### A2: briefs/03_builder_A_body_and_machine.md

`````text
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
`````

### A2: briefs/04_builder_B_look_and_voice.md

`````text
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
   edge wear, hazard stripes, the plate's "STAND HERE" stencil), the ground (grass with a little noise, the grey tile plaza), a few rounded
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
`````

### A2: briefs/05_builder_A_round2.md

`````text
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
`````

### A2: briefs/06_builder_B_round2.md

`````text
# Brief 06 (Sonnet builder B, round 2): DUMMY RUN, the frame, the dressing and the films

You build for the Opus lead of the creator's reel series "Can I remake this with just 5% of my Claude usage?" ("use the best tools to get as
close as possible without producing slop"). Our game DUMMY RUN remakes one portion of Roblox's Realistic Ragdoll Traps in the browser.
You are a FRESH builder taking over Builder B's files after round 1.

Read first: [redacted: path] (the design; build it, never redesign it), CORRECTIONS.md
(round 1: B's section is yours; A's section tells you what A is changing in the stage right now), then the code you own: game/src/{render,
dressing,hud,fx,camera}.js, game/style.css, game/look.html, game/tools/{film,look_shots,_env}.mjs, and out/r1/B_*.png. Read A's files to
know the stage and the hooks; never edit them. Builder A works in the same folder at the same time (friction, a triggered hammer, the
machine's visual meshes with new tags 'stringer', 'column', 'brace', 'drumHead', 'drumBand', 'capWhite', wiring your modules in main.js,
reset, and FILM MODE: `?film=1` with `window.__film = { reset(seed), press(), step(n), state() }`).
The reference register: research/frames/SHEET.png and SHEET2.png, at full size.

Round 2:
1. FRAME 1 (CORRECTIONS B1, B2, B5, B6). In camera.js the home pose for the series canvas 8:9 (1900x2136), and for 16:9 and a phone.
   Priorities in order: (a) the dummy LARGE (head to boots about 28% of the 8:9 frame's height) and seen from 3/4 FRONT or side, not its
   back; (b) the stairs visibly falling away below it, with the sweeper and the hammer on them; (c) the sign whole; (d) the sun's hot disc
   blooming in a top corner if (a)-(c) allow it, otherwise a bright sky edge. The HUD at start reads STABLE all green. Try a few poses,
   render each, pick by looking.
2. DRESS A's new machine (B3, B4): the steel framing navy, the drum head padded yellow with dark bands, the sweeper's red pad with white
   caps, the openwork rails, the tower's braces and ladder. Everything reads as a finished object at phone size; no flat untextured box.
3. HUD at phone size: the chart smaller so it never covers the dummy; the button 88 px; check 390x844 and 844x390.
4. FILMS with tools/film.mjs on A's film mode (wait for `window.__film`; if it is not there yet, finish 1-3 first and poll): Chromium
   headed with the GPU (`--use-angle=metal --enable-gpu`), fixed-step frames to disk, ffmpeg to mp4 30 fps.
   - out/r2/F1_frame1_1900x2136.mp4: 3 s of the idle on the plate with the first bubble (the opening frame).
   - out/r2/F2_run_1900x2136.mp4: one whole run, 10-11 s, a follow camera that keeps the dummy >= 15% of the frame height and the stairs
     readable; seeds: render 3 seeds as a quick 4-still sheet each, pick the run where both traps hit and the pop lands in frame, say which.
   Look at the films (a still every 0.5 s) before reporting; fix what reads wrong.

Rules: no AI images or video; no downloads; never edit A's files or DESIGN.md. Efficient: this whole episode is a few percent of the creator's
weekly usage. Report back in under 300 words: the frame-1 still path and the two film paths, the seed chosen, what still does not match
the reference and why.
`````

### A2: briefs/07_reference_clip.md

`````text
# Brief 07 (Sonnet): the original's clip for the side by side (the creator's yes, 6 Dec: "Bro go for recommended steps")

You work for the Opus lead of the creator's reel "Can I remake this with just 5% of my Claude usage?", ep 3: our browser game DUMMY RUN beside
the Roblox game Realistic Ragdoll Traps. The reel ends on the two one above the other, both playing (PATTERNS 75). The lead recommended,
and the creator said go: download ONE credited clip of the original, 8-25 s, from Bonko's YouTube videos. Nothing else is downloaded.

Read first: [redacted: path] and DESIGN.md sections 3, 4 and 10 (what
our run does: a dummy on a plate, a red button, a kick, a tumble down giant stairs, two trap hits, a pop into the sky, a landing).
Work folder: research/clip/ (write only there).

1. Find the best matching moment by LOOKING first (a headless Chromium on the YouTube page, screenshots; the earlier scout drove its own
   playwright script). Videos: https://www.youtube.com/watch?v=aj790dznM3c (Bonko, 441,808 views, chapters include trap hazards) and
   https://www.youtube.com/watch?v=t4LFPhESE-0 (Bonko, 821,876 views). In order of preference: (a) a dummy tumbling down the GIANT STAIRS
   machine; (b) a dummy placed on a "drop here" plate, the red button pressed, the machine throwing or launching it; (c) the dummy
   launched into the sky (t4LFPhESE-0 about 2:50-3:00). The window must start BEFORE the press or the drop and run until it lands.
2. Download ONLY that window with yt-dlp (`--download-sections "*m:ss-m:ss"`, best <= 1080p mp4, `--force-keyframes-at-cuts`), into
   research/clip/orig_<videoid>_<start>_<end>.mp4. Write research/clip/CREDIT.txt: "Realistic Ragdoll Traps by Complex Fun Studios ·
   footage: Bonko (YouTube <id>, m:ss-m:ss)", the URL, the date read, views. Also add the line to ../../CREDITS.md (create it if absent).
3. Make the comparison half: research/clip/orig_16x9_1900x1068.mp4 (scaled/cropped to 1900x1068, the game's UI may stay; keep its audio
   in a separate orig_audio.m4a) and a still sheet research/clip/orig_sheet.png (a still every 0.5 s, 4 columns, time stamped).
4. Write research/clip/BEATS.md: the clip's beats in clip seconds (the drop/placement, the press, the first throw or hit, each later hit,
   airborne, the landing, the rest), the camera (where it is, does it follow), and how big the dummy is in the frame (head to toe as a %
   of the frame height at three moments). Our film F4 will be timed and framed to these beats.

Report back in under 200 words: the clip's path, its window and why it is the best match, the beats in one line each.
`````

### A2: briefs/08_builder_A_round3.md

`````text
# Brief 08 (Sonnet builder A, round 3): DUMMY RUN, the traps every time, the rest, the dummy facing us

You build for the Opus lead of the creator's reel series "Can I remake this with just 5% of my Claude usage?" ("use the best tools to get as
close as possible without producing slop"). Our game DUMMY RUN remakes one portion of Roblox's Realistic Ragdoll Traps in the browser.
You are a FRESH builder taking over Builder A's files after round 2. A second builder (B) works at the same time on the look and the
films and waits for your marker file before filming.

Read first: [redacted: path] (build it, never redesign it), CORRECTIONS.md (round 2's
section: items 2 (your half), 3, 4 and 7 are yours), then your files: game/src/{layout,physics,ragdoll,dummy,stage,run,main}.js,
game/index.html, game/tests/walls.mjs, out/r2/walls_prove.txt. Never edit B's files (render, dressing, hud, fx, camera, style.css,
look.html, tools/film.mjs, tools/pose_shots.mjs, shots/).

1. THE DUMMY FACES US (item 2): on the plate it stands turned toward the button/camera at about 3/4 (yaw it so its face is to the
   deck's -z, slightly toward the button at +x), its idle glances back over its shoulder at the stairs; at the press it looks at the
   button. The throw is unchanged (down the stairs, +z), so it goes over backwards. W1, W2, W4 must stay green.
2. THE TRAPS HIT (item 3). Target over seeds 1-20, pressAt 1.0: sweeper hits >= 14, hammer >= 12, both >= 9. Change the MACHINE, never
   the dummy's path by force: e.g. the hammer's head a wide padded roller (about 3.6 m along x, the stairs are 6 m) and its release timed
   from the pelvis's measured speed so the swing's low point meets the body; the sweeper double-ended, reaching rail to rail, its speed
   or phase reset at the press so it sweeps as the body arrives. W3 becomes this 20-seed rate (plant `?plant=notraps` stays RED).
   Write the 20-seed table to out/r3/trap_rates.txt.
3. REST (item 4): rest within 3 s of the last landing, 20 of 20 seeds (sleep thresholds, contact damping on the ground, the rest
   detector). Add it to W3's table.
4. No fx.hit while joint view is on (item 7).
5. `node tests/walls.mjs --prove` in Chromium and WebKit: every wall RED planted, GREEN clean; W6 still >= 55 fps.
6. Pick the 3 best FILM SEEDS (both traps hit, the pop launches it high, it lands on the plaza in view) and write them, with each
   trap's hit time and the pop time, to out/r3/film_seeds.json.
7. When 1-6 are done, write the marker file out/r3/A_DONE (one line: the time). B waits for it.

Rules: no AI images or video; no downloads; efficient (this whole episode is a few percent of the creator's weekly usage; no long reruns of
the same thing). Report in under 300 words: the --prove output (plain), the trap rates, the film seeds, layout changes with reasons.
`````

### A2: briefs/09_builder_B_round3.md

`````text
# Brief 09 (Sonnet builder B, round 3): DUMMY RUN, the look's last corrections and the five films

You build for the Opus lead of the creator's reel series "Can I remake this with just 5% of my Claude usage?" ("use the best tools to get as
close as possible without producing slop"). Our game DUMMY RUN remakes one portion of Roblox's Realistic Ragdoll Traps in the browser.
You are a FRESH builder taking over Builder B's files after round 2. Builder A works at the same time on the physics (traps that hit
every run, the rest, the dummy turned to face the camera) and writes out/r3/A_DONE when it is finished.

Read first: [redacted: path] (build it, never redesign it), CORRECTIONS.md (round 2's
section: items 1, 2 (your half), 5 and 6 are yours), research/clip/BEATS.md (the original's clip, the one we stand beside), then your
files: game/src/{render,dressing,hud,fx,camera}.js, game/style.css, game/look.html, game/tools/{film,pose_shots,look_shots,_env}.mjs,
game/shots/, and out/r2/ (F1_still.png, F2_sheet.png). Never edit A's files (layout, physics, ragdoll, dummy, stage, run, main,
index.html, tests/). FILM MODE is A's: use A's `window.__film = { reset(seed), press(), step(n), state() }` and never assign
window.__film yourself (round 2's film.mjs did; remove that).

BEFORE A_DONE (the look):
1. Steel navy #233047 that READS navy in full sun (item 1).
2. Our sun: a hot disc in the sky with bloom (item 6), where the pop's flight shot looks up.
3. Frame-1 camera lower and toward the stairs' lip, bare deck under 15% of the frame, the dummy ~28% (item 2). A is turning the dummy to
   face the camera at 3/4; frame it for that.
4. The follow camera (item 5): chase close down the stairs and through both traps, the dummy >= 18% of the frame height at every 0.5 s
   still; at the pop, tilt up to the sun with the dummy a small figure against it (the original's flight, BEATS.md 7-13 s), then follow
   the fall to the landing on the plaza.

AFTER A_DONE (poll for out/r3/A_DONE every minute; read out/r3/film_seeds.json and pick by looking at a 6-still sheet of each):
5. The films, Chromium headed with the GPU, fixed-step frames, ffmpeg mp4 30 fps, into out/r3/:
   - F1_open_1900x2136.mp4: 4 s, the opening: the dummy faces us, "Is this the fun test?", the button pulses (the reel's first frame).
   - F2_run_1900x2136.mp4: idle 1 s, the press, the whole run to the rest on the plaza.
   - F3_trick_1900x2136.mp4: joint view on (key J / A's hook): 1.5 s idle with LOCKED cubes, the press, then 0.25x slow mo from 0.2 s
     before the kick to 1.5 s after it, the tag turning LOCKED -> LOOSE, the cubes becoming ball sockets with their cones.
   - F4_compare_1900x1068.mp4: 16:9, our run for the side by side, exactly 13.0 s (the original's cut, BEATS.md clip 2-15 s):
     the idle on the plate, the press, the tumble, both traps, the pop, the flight against the sun, the landing.
   - F5_play_1900x2136.mp4: 12 s of PLAY: the HUD's red button pressed by a real click (the button's pressed state visible), the run,
     then RESET pressed and the fresh dummy dropping on the plate, then SLOW MO on a second press.
   And out/r3/F_sheets.png: a 6-still row per film.
6. Look at every film (stills every 0.5 s) before reporting; fix what reads wrong.

Rules: no AI images or video; no downloads; efficient (this whole episode is a few percent of the creator's weekly usage). Report in under 300
words: the five film paths, the seeds, the dummy's smallest size on the stairs in F2, what still does not match and why.
`````

### A2: briefs/10_builder_C_round4.md

`````text
# Brief 10 (Sonnet builder C, round 4, the last building round): DUMMY RUN, the frame that sells it, then the final films

You build for the Opus lead of the creator's reel series "Can I remake this with just 5% of my Claude usage?" ("use the best tools to get as
close as possible without producing slop"). Our game DUMMY RUN remakes one portion of Roblox's Realistic Ragdoll Traps in the browser.
Two builders made it in three rounds; they are finished. You are the ONE builder of round 4 and may edit every file in game/.

Read first: [redacted: path] (build it, never redesign it), CORRECTIONS.md (round 3's
section, items 1-8: all yours), research/clip/BEATS.md, then the code: game/src/*.js, game/index.html, game/style.css,
game/tools/film.mjs, game/shots/film.js, game/tests/walls.mjs, and out/r3/ (F_sheets.png, film_seeds.json, walls_prove.txt).
The physics is DONE and measured (traps 17/15/13 of 20, rest 20/20): change no physics number. Film mode: `?film=1`,
`window.__film = { reset(seed), press(), step(n), state() }`; the film tool: tools/film.mjs.

1. Items 1-8 of round 3's corrections, in that order. Judge each at the REEL'S size: scale your still to 950 px wide and look at it.
   Item 1 is the most important frame of the reel: try a few camera poses, render each at 1900x2136, scale to 950, pick by looking; the
   stairs stepping down behind the talking dummy, the hazard noses reading, the traps on the stairs, the sign, the button.
2. `node tests/walls.mjs --prove` in Chromium and WebKit: every wall RED planted, GREEN clean (it records W7 at its 0.35 bar); W6 >= 55.
3. Re-film all five into out/r4/ with seed 9 unless a look at seeds 9/30/20 shows another is better (say which and why):
   F1_open_1900x2136.mp4 (4 s), F2_run_1900x2136.mp4 (idle 1 s, press, to rest), F3_trick_1900x2136.mp4 (joint view, LOCKED 1.5 s,
   press, 0.25x from 0.2 s before the kick to 1.5 s after, close and side-on), F4_compare_1900x1068.mp4 (16:9, exactly 13.0 s, the
   whole run, for the side by side with the original), F5_play_1900x2136.mp4 (12 s: real clicks, the run, RESET with the fresh dummy
   dropping in view, SLOW MO, a second press). And out/r4/F_sheets.png (a 6-still row per film) and out/r4/frame1_950.png (F1's first
   frame at 950 px wide).
4. Look at every film (stills every 0.5 s at 950 px) and fix what reads wrong before reporting. Measure the dummy's smallest size on
   the stairs in F2 and F4.

Rules: no AI images or video; no downloads; efficient (this whole episode is a few percent of the creator's weekly usage; no long reruns of
the same thing). Report in under 300 words: the film paths, the seed, the --prove output (plain), the smallest dummy sizes, what still
does not match the reference and why.
`````

### A2: briefs/11_ship_and_compare.md

`````text
# Brief 11 (Sonnet): DUMMY RUN, the last touch, the side by side, and the game on NotesMosaic (private)

You work for the Opus lead of the creator's reel series "Can I remake this with just 5% of my Claude usage?". Our browser game DUMMY RUN
(remaking one portion of Roblox's Realistic Ragdoll Traps) is built and filmed. Folder: [redacted: path]
ep_ragdoll/. Read CORRECTIONS.md (round 4's section), PROGRESS.md (the last lines), and game/ (src, tools/film.mjs, shots/film.js).
Physics and look are done: change nothing but what is below.

1. THE SIGN: frame 1 shows "DOWN" cut at the left edge. Move the sign PROP (THE LONG WAY DOWN, on its stilts) so it stands whole in
   frame 1's 8:9 view (1900x2136) without covering the dummy, the button or the stairs; the camera does not move. Check it at 950 px.
   F5's camera at the hammer hit: keep >= 3.5 m from the drum like F2's. Then `node tests/walls.mjs --prove` (Chromium + WebKit) stays
   ALL GREEN, and re-film F1, F2 and F5 into out/final/ (same seed 9, same tool); copy F3 and F4 from out/r4/ to out/final/ unchanged
   (re-film F4 only if the sign shows cut in it).
2. THE SIDE BY SIDE (the reel's ending, PATTERNS 75: two 16:9 halves stacked, both playing to the last frame): out/final/
   compare_1900x2136.mp4 = top: the original, research/clip/orig_16x9_1900x1068.mp4 from clip 2.0 s to 15.0 s; bottom: out/final/
   F4_compare_1900x1068.mp4 (13.0 s). Exactly 13.0 s, 30 fps, no audio. One small credit on the top half, bottom-left, white with a soft
   shadow, about 26 px: "Realistic Ragdoll Traps · Complex Fun Studios · footage: Bonko". No other text, labels or captions (the creator adds
   his own). A still of it at 6.5 s: out/final/compare_6s5.png.
3. THE GAME ON NOTESMOSAIC, PRIVATE: read how ep 2 did it (remake5/ep2_snipe/PROGRESS.md lines 85-95: a bundle, rights.json, playtest).
   With the NotesMosaic connector tools (mcp__claude_ai_NotesMosaic__*; in a terminal get_runtime hands you runtime.mjs): get_rules,
   then upload the built game as a bundle (game/ with its vendor/ and assets, no tests, no tools, no node_modules) with rights.json
   (from game/vendor/rights.json: three.js MIT, JoltPhysics.js MIT, postprocessing Zlib, zzfx MIT, Lilita One OFL; our own code and
   models; nothing from the Roblox game). `window.__MOSA_BOOT.ok = true` on the first painted frame (add it if the page does not set it).
   playtest_game with engines ["chromium","webkit"], read get_playtest until a verdict; fix and repeat until both pass (desktop, phone
   upright, phone turned). Then play_game for the play link. DO NOT launch, publish, list or certify: that waits for the creator's word.
   Write the game id, the play link and the playtest verdicts into PROGRESS.md.

Rules: no AI images or video; no downloads; efficient. Report in under 250 words: the paths, the play link, the playtest verdicts, the
--prove line, anything that failed.
`````

### A2: briefs/12_proof_pack.md

`````text
# Brief 12 (Sonnet): DUMMY RUN's proof pack, drafted (nothing pushed)

You work for the Opus lead of the creator's reel series "Can I remake this with just 5% of my Claude usage?". Episode: DUMMY RUN (a browser
remake of one portion of Roblox's Realistic Ragdoll Traps), folder [redacted: path] Viewers ask
"show us the prompts" and doubt the 5%: the proof pack answers with files. Ep 2's is the model: read remake5/ep2_snipe/proof/ (README,
PROMPTS, TOOLS, RECEIPTS, REPRODUCE, RESPONSE) and copy its shape and honesty (what the record proves AND what it does not).

Write remake5/ep_ragdoll/proof/{README,PROMPTS,TOOLS,RECEIPTS,REPRODUCE}.md:
- PROMPTS.md Part A COPIED BY SCRIPT, byte for byte, in time order, from this episode's build session transcript
  [redacted: path]: the creator's own typed messages (type=user,
  his words only, not tool results or system text), every Agent tool call's `prompt` and every SendMessage `message` (type=assistant,
  tool_use). The builders' briefs are FILES the prompts point to: include proof/briefs/01-12 in order, verbatim, and DESIGN.md and
  CORRECTIONS.md (the lead's design and round-by-round corrections) as files. Write the extraction script to proof/tools/extract_prompts.py
  and say how it was run. Part B: a short reusable starter for a viewer, marked as NOT an original.
- TOOLS.md: every library and tool with its version and licence (game/vendor/rights.json, game/vendor/importmap.json; Jolt via
  [redacted: path]; Playwright; ffmpeg; yt-dlp for the one credited reference clip; Claude Code: Opus 5.5 orchestrating,
  Sonnet agents building).
- RECEIPTS.md: the usage. The start reading (seven_day 34 at 15:47 EST, PROGRESS.md) and the session's total by
  `python3 [redacted: path] --session [redacted: id]` (run it now; the lead re-runs it at the
  end and updates the number): its whole output, the lead and every agent. the creator's word on the meter (PROGRESS.md 17:10) quoted. The
  walls' --prove output (out/r4/walls_prove.txt, or out/final/ if present). The playtest verdicts if PROGRESS.md has them.
- REPRODUCE.md: run the game locally, run the walls (and what each wall plants), film with tools/film.mjs.
- README.md: the claim, what was built (the portion, the trick: the standard Roblox way swaps each Motor6D for a BallSocketConstraint
  at the hit, and ours builds the Jolt ragdoll from the current pose at the kick), the credits (the original game, the footage), what
  the record proves and what it does not.
Then copy the pack into the public repo's working copy as an episode folder remake5/public/remake-with-5/ep-ragdoll/ (proof files +
the game's source without vendor/ and out/; follow ep2-snipe's layout there) and run its tools/scrub_check.py on it until it passes
(no personal paths, emails, account ids, keys). Do NOT commit or push.

Rules: never invent a number; quote files; efficient. Report in under 200 words: the files, the scrub result, open gaps.
`````

## A3. The lead's design and corrections (files, in this folder)

- DESIGN.md: the design written before any builder started.
- CORRECTIONS.md: the lead's round-by-round corrections after reading each build.

# PART B. A STARTER FOR YOU (NOT AN ORIGINAL)

Nothing below was sent in this build. It is a short starting point for a viewer who wants to try the same shape on one portion of a game they like. It has not been tested to reproduce DUMMY RUN; expect to iterate, and to read the pieces in Part A for how the corrections went.

```text
I want to remake ONE portion of <game> as an original browser game (three.js + Jolt Physics), clean room: the feel and the
mechanic, never its assets, name or look. First, look only (download nothing): find the game's page and its best gameplay
videos, take stills with timestamps, and write down the loop beat by beat with the numbers you see. Then write a DESIGN.md:
the experience in one sentence, the journey beat by beat, the art direction, the technical approach with the proven library
for each part, what the first five seconds show, and the checks that will judge it. Then build in rounds. After each round
render the game at the same camera as the reference frame, put both side by side, name the visible differences, and fix only
those. For every rule write a check that goes red when you plant the defect and green on the clean build. Stop at <N>% of my
weekly usage meter and film what exists.
```
