# PROMPTS: cleaned, paste-ready, in the order we used them

How to read this. The orchestrator (an Opus-class Claude) did not write code. It designed, wrote the briefs below, looked at every result at full size, and sent corrections. Sonnet agents built. Run it the same way: one Claude as orchestrator, the Agent tool with a Sonnet model for each builder. The originals, verbatim and with timestamps, are in PROMPTS_ORIGINAL.md (each says which step it maps to).
Replace `<EP>` with your episode folder, `<game>` with your game folder, `<heavy>` with whatever lock you use so two heavy jobs never run at once on a small machine. the creator's real typed prompts were few: the kickoff, one "yes on all", and four short steers (they are in the table at the end). The orchestrator wrote everything else.
Usage is the measured share of the weekly limit for that step (see README for the method). The orchestrator's own turns (the design, these briefs, the reading) are not split by step: 0.723 % so far over the whole build.

## P0. Before any code: scout, then design (the orchestrator's own work)
the creator's kickoff (original 01) said, in short: "Remake <game> as a <genre> with our own characters and art. Read the scout brief and the feasibility study first, they are the whole brief. Claim the 5 % share, record the usage meter on screen now, then design and send Sonnet builders. Stop at the brief's kill points and film what exists."
Paste to your orchestrator, with your own game and numbers:
```
Remake <the feel of GAME> with just 5% of my weekly usage: an original <genre> with our own characters, art and names. Read <scout brief> and <feasibility study> first. Record the meter now. Then write DESIGN.md before any builder starts: the experience in one sentence; the journey beat by beat for one match; the first five seconds; the art direction (palette hex values, outline, shading, proportions for a phone screen); the technical approach with a proven open-source source for every piece; the bar you will judge against; and the walls (each rule a test, planted red then green). Builders build the design and do not choose the concept. Set kill points on the episode total (drop optional features, stop building, never pass the cap).
```
Success looked like: a DESIGN.md of 13 sections (v1 at 16:00 EST, revised five times as his steers came in), a meter reading written down (34 % at 15:48), kill points on the episode total (online dropped if the core was not green at 3.0, stop at 4.0, never past 5.0 without his word).
Usage: scout and feasibility 0.80 % (before the session). The design itself is the orchestrator's own turns.

## P1. Audit the open-source base (Sonnet) and plant the first wall
```
You are a Sonnet builder. This job is STEP 0: audit an open-source base. Do not change its code.
The ask: a <GAME>-feel <genre> with our own characters, art and names. Clean room: nothing from <GAME>'s art, names, sounds or files. No AI-generated art ships.
1. Clone <base repo URL> into <game> (own folder, keep history and an upstream remote, record the commit). It is untrusted until scanned.
2. SCAN BEFORE RUNNING: package scripts (pre/post install), every dependency with licence, binaries, network calls, eval, git hooks. Then install with scripts off.
3. RUN IT headless (Playwright Chromium): start a match against the CPU, press keys, open the hitbox overlay, save screenshots. Look at them and describe them.
4. READ THE CODE, file:line for each: main loop and timestep; floats / random / clock / trig inside the sim (this decides rollback); jumps; gravity; knockback and hitstun formulas (paste them); hitbox pipeline; shield, grab and throw (every place, they will be removed); dodges; items; the CPU; input map; camera; stage format; the pack format and validators; whether attacks are data or code.
5. PROVENANCE CENSUS: every shipped asset with source, licence, AI-generated yes/no/unknown, evidence. Red line: no AI art, no asset without a licence.
6. Check the base's 3D path works (new fighter, check) and what it needs.
7. A WALL: tools/rules/check_assets.mjs fails loudly (exit 1, names the file) when a shipped asset has no CREDITS row, no licence, or is AI-generated or unknown. Run it on the base as is (expected red), show a planted defect red, a clean copy green. Seed CREDITS.md.
8. Write CLEANROOM.md: what may go in (public wiki facts, footage watched for timing, the base under its licence), what never does (the original's art, names, sounds, anything decompiled or leaked).
Deliverable: AUDIT.md with a GREEN/RED verdict and evidence per section, plus the feel gap (each row of the feasibility table: what the base has, what must change, size S/M/L) and a recommendation: fork it or build from scratch. Report in 250 words. Read with grep and ranges, not whole files.
```
Success: AUDIT.md says FORK IT (MIT/CC0, runs headless, 0 errors); wall A0 red on exactly 23 AI-made or unattributed files, red on a plant, green on a clean copy; the sim is fixed 60 Hz with a seeded RNG but uses floats and trig and has no save/load (so rollback online is size L: the reason online was dropped).
Usage: $1.72 = 0.078 %.

## P2. Measure the feel from public footage (Sonnet, look only)
```
You are a Sonnet research agent. Looking and measuring only: download nothing. Watch public 1v1 footage in the browser at 60 fps and step frames with the "." and "," keys; read the exact time from the video element so every number has a timestamp. Express sizes in H = the fighter's standing height. Measure, each with URL + timestamp (frame counts at 60 fps): 1 framing (fighter height as a fraction of the screen, platform widths in H, camera zoom and follow); 2 blast zones; 3 jump apex and frames, each air jump, fall, fast fall; 4 run speed; 5 dodges (distance, frames, visual); 6 hits (hit-pause frames light vs heavy, shake, spark, victim read); 7 knockback at low vs red damage; 8 EXACTLY how damage is shown on the HUD; 9 weapon pickups (when the first appears, how, the flash before vanishing) and the throw; 10 the KO and respawn; 11 the look in words only. Also read the public wiki pages for Movement, Attacks, Weapons, Dodge and copy numbers with URLs. Then give the best 2 clips for each of five film moments (pickup, double jump then aerial, charged throw, low vs red hit, KO) with URL, times, views and why. Write REFERENCE_READ.md (every number sourced, or "not measurable" with why) and SPECS.md (spec, value in our unit, source, how measured), at most 30 kept frames. Report in 250 words with the 8 numbers that matter most.
```
Success: partial at 720p (fighter about 0.1 of screen height; ground apex about 3 H; air jump about +1.1 H over about 20 frames; a launch at 162 % leaves the screen in about 40 frames; the HUD shows a NUMBER beside the portrait). Not measurable: run, fall, fast fall, hit-pause, throw, respawn (fighters were tiny).
Usage: $1.36 = 0.062 %.

## P3. Measure what the first pass could not (Sonnet, after his yes to downloading clips)
the creator's word: "Yes on all." Brief, condensed:
```
You are a Sonnet research agent. the creator cleared downloading short 1v1 clips (720p60, credited, at most ~12 segments). Pass 1: keep the best clip per film moment in research/clip/. Pass 2, measured BY SCRIPT: training-room footage with big fighters on plain ground; write tools/clip_track.py (pure Python, frame-difference blob tracking) for run speed, ground and air jump, fall, fast fall, launch; motion energy for hit-pause counted on 3+ light and 3+ heavy hits. At most 6 more segments. Put every number in SPECS.md with its clip and time, and say what is still unmeasured.
```
Success: H 92 px; air jump +1.0 H over 13 frames then a flat apex of about 5 frames; fall speed 0.04 to 0.13 H/f over 8 frames; fast fall about 0.17 H/f; lob throw about 2.5 rev/s. Hit-pause: inconclusive, so the game's 3 and 6 frames are marked ours.
Usage: $1.10 = 0.050 %.

## P4. Art: the look, the fighters, the animation library, the stage (Sonnet, three rounds)
Round 0, condensed (the full text is original 04):
```
You are a Sonnet art builder. I designed this and will judge your renders at full size and send corrections; you build exactly the design. No AI-generated images: every asset is made by code you write.
Read <EP>/DESIGN.md (whole; section 3 is your spec: palette hex values, outline, shading, the two fighters, two weapons, proportions, the stage).
Round 0, the look only. 1 rig.py: ONE armature from code, shared bone names for both fighters (spine, head, arms, legs, a weapon socket on the right hand, two 2-bone scarf chains, scale bones for squash and stretch). 2 fighters.py: two low-poly fighters as rigid parts on bones; head about 1/4 of the height, big hands and feet, each must read by silhouette alone. 3 weapons.py: both weapons with a grip point. 4 The look: two flat tones per material with a hard terminator (EEVEE: Diffuse > Shader to RGB > Color Ramp constant), palette only from the design, no image textures, an inverted-hull outline about 2.5 % of the fighter's height, orthographic side camera, transparent background. 5 Renders under the lock: a lineup, 4 key poses each at 192 and 768 px, and a phone-size silhouette test (a fighter about 40 px tall in a 360 px frame). 6 ART_NOTES.md and CREDITS rows (made by code, licence, AI-generated: no).
No animation library, atlases, stage or HUD yet. Look at every PNG yourself and fix what is broken. Report in 150 words.
```
Orchestrator's corrections that mattered (originals 06, 09, 12), each a specific fix, never "make it better": a three-quarter turn (pure profile buried the torso); the scarf a collar plus two long tails on a bone chain (not two wings); bib and ponytail; outer outline baked by alpha dilation; recoveries must travel and ease (no 7 identical frames); heavies get a lunge or a squash; idle breathes; run needs a flight phase and `stride_H` so the game plays the loop at speed over stride (no sliding feet). Then the stage: rafts read as benches, so plank rafts with lashings; strata read as a flag, so waving strata and rocks; a flat underside, so faceted rock; background rocks competing with the rafts, so smaller and paler.
Success: fighters accepted after round 2 (712 frames in six packs, 105 MB decoded); the stage read at 390 px; palette-only art; a phone silhouette test passed. The art builder then stayed closed for the look.
Usage: $5.37 = 0.243 % (one builder over rounds 0 to 2).

## P5. Core round 1: make the base play like the reference (Sonnet)
Condensed from original 05, which is long; keep its structure:
```
You are a Sonnet builder (core gameplay). I designed this and will read your report against the design.
Fork: <game> (branch `knockoff-isle`; commit at each milestone; never push). The engine file is 5.6k lines: grep and line ranges only.
A CLEANUP: remove every AI-made or unattributed shipped file the audit names; disable random item spawns; roster = two fighters (fast/light, slow/heavy), one stage; grey-box art borrowed until ours lands. Stage: main platform 16 H wide, two soft platforms 5 H wide at 3.2 H above, no ledges, blast zones +-21 H sideways, 16 H up, 9 H down. H = a fighter's standing height in engine units.
B MOVEMENT: ground jump + 2 air jumps, 2-frame startup, 4-frame landing; provisional arcs (apex 3 H, air jump +1.1 H, fast fall about 0.42 H/f); a DODGE button replaces the shield (ground spot 16 f invulnerable, ground directional 12 f about 3 H, air spot 20 f, air directional 12 f about 3.5 H; cooldowns 60 / 163 f; landing after an air dodge sets 75 f); gravity cancel (an attack within 18 f of an air spot dodge, or 3 f after an air directional dodge, performs the ground version in the air); shield, grab, throw, parry and ledge-hang UNREACHABLE; the CPU uses the dodge.
C COMBAT, moves are data: the attack set per state is light/heavy x neutral/side/down, ground and air (JSON rows: startup, active, recovery, hitbox circles, damage, angle, base knockback, scaling, FIXED hitstun, hit-pause). Knockback is OURS: speed = base + scale x damage/100 with a red step from 150. Targets that are walls: a heavy at 0 % never KOs from centre; at 150 % and above it does; a launch at about 160 % crosses 18 to 20 H in about 40 frames. Hit-pause on every hit, longer on heavies. Damage colour ramp white to near-black. 3 stocks, 480 s, 2 s invulnerable respawn. All global numbers in ONE file (feel.json), each with a `source` string.
D WALLS in tools/rules/ with one runner (exit 1 naming any red; --prove plants each defect and shows it red): A0 assets; C1 no original's proper names in the built bundle; R2 determinism (a 1,800-frame replay twice, one state hash); F1 frame counts; F2 knockback; F3 hit-pause; NS no shield/grab/parry/ledge in a 60 s CPU replay.
Report in 250 words: changes, each wall red/green, the numbers chosen, what you could not do.
```
Success: 8 of 8 walls green on the orchestrator's own run, each red on its plant; wall C1 caught a real leak (wiki URLs in the bundle); H = 88 units; run 9 and 7 H/s; apex 2.86 H; a 160 % launch crosses 18 H in 38 to 39 frames.
Usage: $5.15 = 0.233 %.

## P6. Core round 2: weapons and the camera (Sonnet)
```
You are a Sonnet builder (core gameplay, round 2). Round 1 made the base feel right; you add WEAPONS and fix the CAMERA. Read KNOCKOFF.md, the design's journey and weapon sections, the feasibility rows for pickups, throw, disarm. Every number in feel.json with a source; every new rule joins the wall runner, planted red then green.
A PICKUPS: first spawn at about 2.0 s at centre, then alternating Cleaver / Mallet at seeded 8 to 14 s intervals; falls with a streak and a ring on landing; lives 30 s, blinks the last 2.5 s. A button picks up; held, it THROWS (hold to charge, a flat line with a short arc and a spin, stronger when charged); a thrown weapon cannot be caught in flight, stops damaging after landing, the thrower may re-pick for 11 frames. DISARM when X*Y >= 1 (X = damage taken while holding / 70, Y = the knockback force / 65).
B WEAPON MOVE TABLES per fighter per weapon, overlaid on the unarmed table: the Cleaver fast with medium reach, the Mallet slow, strong, longest reach. C The pack swap (one place) so holding a weapon swaps the fighter's art pack. D The camera frames the whole island with both fighters; a hit tint drawn by the renderer.
Report in 200 words.
```
Success (41317ef): 14 of 14 walls green on the orchestrator's own run; the whole island framed; open: both fighters in frame only 91.9 % of frames, and a press during pickup lost (both fixed in round 3).
Usage: $4.37 = 0.198 %.

## P7. Core round 3: our art goes in (Sonnet)
```
You are a Sonnet builder (core round 3: the art goes in). Rounds 1 and 2 made the rules; your round makes it LOOK like the design. Nothing grey-box may remain on screen: everything here is filmed.
A import the six art packs through the base's own pack path; play the run loop at ground speed / stride_H so feet never slide; draw the weapon's swoosh arc from the hand sockets on active frames; a contact shadow. B the stage layers placed on the platform rects with parallax (sky fixed, rocks slow, clouds slower than platforms). C weapon pickups and a spinning throw strip at about 2.5 rev/s, glowing when charged. D the HUD replaces the base's bar: a plaque per fighter with the head, the damage as a BIG integer on the colour ramp, stocks as pips, the timer. E VFX: hit sparks, launch trail, KO burst, pickup ring, air-jump ring, spot-dodge ring then ghost, after-images; an off-screen bubble when a fighter leaves the view. F match flow: drop-in, 3-2-1, respawn, victory, results card, REMATCH. G feel from the measurements (air jump +1.0 H over 13 f with a short apex hang, fast fall 0.17 H/f, hit-pause 3 and 6 f marked ours). H buffer a pickup press. I load only the packs in play and weigh decoded texture bytes under 128 MB. J walls ART RUN HUD OFF MEM, planted red then green.
```
Mid-round addition the orchestrator sent after the creator's steer (original 17): load the stage through a layer-driven loader with animation specs on the match clock; make VFX a data module; trim the atlases' empty space, never downscale.
Success (f5c6375, 27a9faa): all 23 walls green on the orchestrator's own run; textures 56.8 MB trimmed. What the orchestrator's read caught: the stage still v1, the 250+ damage number unreadable (dark red on navy), the KO burst drawn over the HUD, the launch trail dotted, the swoosh a flat pill, the phone view tiny under an empty sky. All went to round 4 and 5 as specific items.
Usage: $12.23 = 0.554 %. This was the largest single agent.

## P8. The stage as a real place, with motion (Sonnet art), after his steer
His words: "This needs to be better with actual stage background, moving objects, signature moves vfx. All fitting in budget" and "We need to have the full quality".
```
You are a Sonnet art builder (art round 4). the creator's bar is FULL QUALITY. Study the reference frames for how a stage is LAYERED and what MOVES; never copy a shape.
Read DESIGN.md section 12 (the scene: seven layers, what moves, the rules) and the art code. Render every layer of the section in our look, from code, at full resolution for a 1280x720 view (state the px per H). Separate pieces for everything that moves: windmill blades apart from the windmill; the lighthouse without its beam (the game draws the beam, give the lamp position); the waterfall as an 8-frame seamless loop; the sky-boat; a gull as a 4-frame flap strip; the banner as a 6-frame wave strip; the lantern and its post apart with the pivot; the cloud sea and banks as seamless loop strips; the hanging roots. Far layers hazier, lower contrast and with no outline; playfield props get the outline. Write stage_layout_v2.json: every layer back to front with file, size, frames, fps, parallax factor, anchor, position and its animation spec (rotate, bob, path, sway, flipbook, drift, pulse, beam, particles). Write only new files; do not touch the game or the existing art.
```
Orchestrator's correction (original 21): the cloud sea behind the fighters a warm mid tone, mid islands hazed about 50 %, the centre rock out of the fighters' band, sun rays -35 %, roots thicker and fewer, the boat above the rafts, a contrast check by script.
Success: 35 layers, 15.66 MB decoded at full resolution; a 6 s pan shows parallax and motion; contrast by script (cream parts 0.239 against 0.064 before; the failing old version is the planted red).
Usage: $2.02 = 0.092 %.

## P9. Combat choreography research, then the design, then two art builders in parallel
His question: "What about combat choreography? Did we get the right moves and tools and jumping and spinning and all?" The orchestrator answered from its own notes (the rules grid was complete; only 4 or 5 rows per state had their own clip; the rest borrowed frames) and sent research:
```
You are a Sonnet research agent. I will design our own combat choreography from your facts. Clean room: gather PUBLIC FACTS about what each move DOES (direction, reach, how the body moves, how many hits, startup), never names, art or animation copies. Read at source (the public wiki pages for Sword, Hammer, Unarmed, Movement). For each of the 8 grid moves per weapon: direction, whether it moves the fighter, single or multi-hit, startup, role. Movement facts: recovery height and once per air time, ground pound, wall cling, dash and chase dodge, jump count and what restores it, fast fall. Which moves visibly SPIN or flip. Compare with our KNOCKOFF.md "Moves are data" and list the gaps. Write research/CHOREOGRAPHY_SOURCES.md, at most ~120 lines, every fact with its URL.
```
The orchestrator then wrote DESIGN section 13 itself (the full grid per weapon, 14 new signatures by name and motion, the spin rule, their VFX, the combat rules, walls CH1 to CH3 and AIR) and sent two art builders in parallel with split file ownership, LIGHTS (8 rows x 3 states on both fighters, `anim_lights.py`, `check_clips.py`) and SIGS (14 signatures, `anim_sigs.py`, `check_sigs.py`). Brief for either, shared core:
```
You are a Sonnet art builder: the LIGHTS (or SIGS) builder of the choreography round. A second builder works in parallel: stay inside your own files, never edit anim.py, rig.py, look.py, render_strips.py or frames.json; write your own definitions and a thin wrapper. Read DESIGN section 13 (the grid, the spins rule, the walls) and the choreography sources. Author the rows for the three states (unarmed, cleaver, mallet) on both fighters from the same motion, render into the pack format with per-frame sockets (hip, hands, tip), and write a check script that is RED on a planted defect and green on the clean clips. Body travel is the engine's: the clip's own in-cell travel stays under 0.3 H. Look at the review sheets yourself before reporting.
```
Success: LIGHTS 48 clips (672 frames); SIGS 14 clips (198 frames); check_clips.py red on a planted off-centre frame; check_sigs.py red on six planted defects. The orchestrator's corrections (originals 28, 29, 32) were specific: unarmed read as idle (no extension), so a new silhouette test (strike frame against idle, IoU under 0.75, air knees at least 45 degrees), which was red on 13 old rows and green on 48 new ones; Overhead Chop must end up-forward and Rift must kneel and plant the blade; the six unarmed signatures needed striking-limb sockets, patched without a re-render.
Usage: research $0.31 = 0.014 %; LIGHTS $1.83 = 0.083 %; SIGS $2.32 = 0.105 %.

## P10. Core round 4A: the moves and the combat rules (Sonnet, parallel with 4B)
```
You are CORE BUILDER 4A (MOVES). A second builder, 4B (LOOK), works in parallel in the same repo on stage, VFX, HUD and sound. Stay inside your files; commit your own paths only (never git add -A, never stash, never push).
1 RE-IMPORT all six packs merging the three frame files (the fragments win for their slots), trimmed, nothing resampled; verify EVERY file by source hash (0 unverified); decoded texture bytes of a match under 128 MB (say what you trimmed; never shrink the fighters).
2 THE MOVES: map every grid row and signature to its slot for all three weapon states of both fighters; move tables take frame counts, active windows, hit lists and loops from the art's markers; hitboxes follow the striking socket per frame; body travel is the ENGINE's.
3 THE RULES: recovery once per air time then half lift; 3 air-action cap; a hit grants an air jump; CHASE DODGE (within 12 f of landing a hit: no cooldown, about 9 f invulnerable, attack cancel within 20 f); DASH JUMP (within 9 f keeps speed); multi-hit strings (later hits only if the earlier landed); the ground pound plunges until landing or a hit.
4 THE CPU uses them: it recovers, chases, strings, pounds and uses each signature; every slot of the packs in play fires at least once in a 120 s CPU replay with weapons.
5 THE EVENT CONTRACT 4B builds on (emit exactly these): attack gains pack/fighter/weapon; new events attack-active, pound-land, recovery, chase-dodge, air-jump-granted, dash-jump, with their fields. Write it into KNOCKOFF.md.
6 WALLS, each planted red: CH1 every row of every state has its own clip (allowed borrows only); CH2 the strike socket is inside or within 0.15 H of an active hitbox on every active frame; CH3 travel; AIR rules; CPU coverage. Keep every earlier wall green.
```
Mid-round the orchestrator stopped and restarted it once with these orders (original 33): tune F2 never loosen it; "faster Wren" met by timing, not by the rule; "mallet long" for the forward rows only; use the strike sockets and assert it; coverage per PACK; the build gate: move tables move out of the entry chunk, the size budget is never raised.
Success (4373b69): CH1 CH2 CH3 AIR CPU F2 WM PS MEM ART all green on the orchestrator's own run; 174 files hash-verified; MEM 101.6 MB; entry chunk 131,320 bytes against a 327,680 budget; every slot fires in the 120 s replay.
Usage: $5.69 = 0.258 %.

## P11. Core round 4B: the look in the game (Sonnet, parallel with 4A)
```
You are CORE BUILDER 4B (LOOK). the creator: "This needs to be better with actual stage background, moving objects, signature moves vfx. All fitting in budget" · "We need to have the full quality". 4A works in parallel on moves; stay inside your files.
Read DESIGN sections 3, 12 and 13 and the stage layout v2 file. Do: load the 35-layer stage from the layout (every motion runs off the match clock, the lighthouse beam drawn by code); a VFX timeline per signature and per recovery/ground pound, data in vfx.json, drawn by code in our look (shake only on two named moves, with an off setting); the red-damage impact frame; the four round-3 fixes (damage number readable at 250+, KO burst under the HUD, the launch trail as a ribbon, the swoosh as a crescent); sound: vendor ZzFX v2.29 unmodified with its licence, our parameter rows for hits, whooshes, pickup, throw, KO, countdown, all 18 signatures, recovery and pound; delete the base's borrowed audio; walls V2 VXT HUDC TRAIL SWOOSH SND CONTRAST. Code against synthetic copies of 4A's events until 4A lands; never edit the engine.
```
Success (0412502): stage v2 live (35 layers), every signature VFX, ZzFX vendored with its MIT licence, all walls red on plants then green. CONTRAST was restated by the builder and accepted with the reason in the record: no ring colour can be 0.20 away from both navy and skin, so light parts, dark parts and colour parts are gated separately. Orchestrator's read of 20 s of frame-stepped play: the scene reads, the four named signatures read, damage numbers readable at 120 to 380. Wrong, sent to round 5: damage climbed 0 to 160 inside one second of CPU play and once fell; a flat mauve band under the island; thin signature rings; a thin KO burst.
Usage: $10.50 = 0.476 %.

## P12. Core round 5: the fixes, touch and ship (Sonnet)
```
You are CORE BUILDER 5. This is the LAST build round and the usage budget is nearly spent: be lean, read only what you need, run your walls with --only and the whole run once at the end.
1 DAMAGE RATE (measure before you fix): in a 20 s CPU clip one fighter's damage goes 0 to 160 in a second and once FALLS with no KO. Suspect a hit landing on several active frames of one hit index. Log every hit of the 120 s CPU replay and read it. Rule: each hit index lands at most once per target per move; damage never decreases except at a respawn. Fix at the root; wall DMG (both rules + no fighter gains more than 60 in any 60 frames); plant: let a hit index land twice.
2 TOUCH CONTROLS, phone upright AND turned, painted on the canvas, thumb-sized (at least 44 CSS px), multi-touch, shown only on touch devices, each driving the same input frames as the keys; the camera frames the main platform across at least 90 % of the width; wall TOUCH.
3 THE FLAT BAND: extend the cloud sea so no 64-px band of the background is one flat colour; wall SEA.
4 BOLDER SIGNATURE VFX: double the thickness (at least 6 px at 720p), an ink edge, a bold KO burst; extend the wall so thin is red.
5 SHIP READINESS: window.__MOSA_BOOT ok on the first painted frame, never on a timer; rights.json (our art and sound, the base, ZzFX); old v1 stage files no longer ship; weigh the phone memory upright, turned and upright again (under 128 MB target, 192 fails, the number must not grow per turn); wall P1. Do not publish anything.
6 EVIDENCE in research/core_r5/: damage log before and after, shots, the weigh table, a 20 s frame-stepped CPU capture at 60 fps.
Report in 150 words.
```
Success (1cfd00f, d793b7f): the damage MEASUREMENT refuted the orchestrator's guess: the engine was right (at most 26-40 gained in any 60 frames, no drops); round 4's film script had set the damage by hand, so the script was fixed, not the engine, and wall DMG holds it. Touch controls upright and turned, the cloud sea, bolder VFX and KO burst, rights.json, the boot signal, the phone weighed 60.5 / 63.2 / 63.2 MB (upright / turned / back, not growing). One correction: upright, the 90 %-width rule made the fighters 24 px tall (the orchestrator's rule was wrong); a fighting-game camera upright now holds them at a median 48 px (wall CAMU), and the GRAB button is labelled THROW. 42 walls green on the orchestrator's own whole run.
Usage: 0.157 % (the round and its correction).

## P13. This guide (Sonnet)
The brief that wrote these files is original 36. It asked for the steps really taken, cleaned prompts, originals verbatim, usage per step, and no re-run.
Usage: 0.043 %.

## the creator's own words, in order (all he typed in the build session)
| EST | His words | What it did |
|---|---|---|
| 15:47 | "Remake ep 3 ... a Brawlhalla-feel platform fighter, our own characters and art. Read the brief ... Claim the 5% share, record the usage meter on screen now, then design and send Sonnet builders. ... Stop at the brief's kill points and film what exists." | The whole build |
| 16:34 | "Yes on all. You have autonomous permissions to run tools and all with best judgment" | Cleared ZzFX and downloading short clips for measuring |
| 16:54 | "What's the usage?" | A reading, written into the checkpoint |
| 16:55 | "This needs to be better with actual stage background, moving objects, signature moves vfx. All fitting in budget" | P8, P11 and the VFX timelines (design section 12) |
| about 16:55 | "We need to have the full quality" (recorded in PROGRESS.md; not a separate transcript message) | No art downscaled; memory by trimming |
| 16:57 | "You need to use the usage for building fully. The other Claude can handle filming because that's different" | This session stopped filming; the cap moved to about 4.8 for building |
| 16:57 | "Let's still show this checkpoint with the usage and my push" | proof/checkpoints/2026-12-06_1658_his_push/ |
| 17:24 | "What about combat choreography? Did we get the right moves and tools and jumping and spinning and all? What's the usage budget at?" | P9, design section 13 |

## P14. A fight that shows the powers (Sonnet)
His words: "I need to see a fight with the dogs and powers." (dodges)
Ask: run the game's own CPU vs CPU fight headless over 30-60 seeds, count the distinct signature moves, dodges, chase dodges and KOs per seed, pick the best, then film that seed frame by frame at 60 fps with nothing staged and no damage set by hand, and list every power with its time.
Success: 40 seeds swept; the pick shows 13 of 18 signatures, 10 dodges, 2 chase dodges, 2 KOs in 60 s; the browser film matched the headless counts.
Usage: 0.031 %. Full prompt: PROMPTS_ORIGINAL #39.

## P15. Round 6 art: smoother movement (Sonnet, Blender headless)
His words: "I need the falling animation and character movement smoother so we can have the quality. The hits need some more smoothness and blast frames too but we're close."
Ask: the movement clips were sparse (fall 4 frames, no landing clip); render denser ones for every pack in the existing pipeline: run 12, jump squat 3, rise 6, an apex float 4, a fall loop 8 with the scarf streaming up, fast fall 4, a landing squash 5, a double-jump flip 8 with a smear frame, hurt 6, a knockback tumble 10. A check fails on the old 4-frame fall and passes on the new clips.
Success: 66 frames a pack, 396 in all, 60/60 clips green, the old fall planted red.
Usage: 0.066 %. Full prompt: PROMPTS_ORIGINAL #41.

## P16. Round 6 core: smooth motion, hit feel, blast frames (Sonnet)
Ask: without touching the simulation (so the same fight replays exactly): draw between simulation steps (render interpolation, Glenn Fiedler's "Fix Your Timestep!"); pick the animation by what the body is doing (rising, apex, falling, landing, launched); shake the victim during the hit-pause and hold the attacker's strike frame (Sakurai's hitstop); on signature and heavy hits at 100+ add two blast frames (a navy drop, speed wedges, a ragged white starburst, then streaks and a small camera punch). Each a test planted red.
Success: walls SMOOTH (screen-step variation 0.016-0.018, 0.31 with the plant), ANIM, HITLAG, BLAST; 46 walls green; memory 111.9 MB; the same fight re-filmed. One correction: the starburst first covered both fighters; the fighters are now drawn on top with rims.
Usage: 0.192 % (both passes). Full prompts: PROMPTS_ORIGINAL #42 and #44.

