# How I really made Snipe: the full breakdown of ep 2 ("Can I remake this with 5%?")

Source of truth: the build session's transcript, the orchestrator's design and progress log, the prompt record (PROMPTS.md) and the usage receipts (RECEIPTS.md), all in this folder or beside it. Times are EST (UTC minus 5), 5 Dec 2026. The full chat is in TRANSCRIPT.md. "PROMPTS.md A1.6" means the section of PROMPTS.md with that anchor, which holds the whole original.

## The summary in 10 lines
1. Who typed what: the creator typed about six short lines into the build session ("You are to handle the roblox clone with 5% usage with instructions from the other claude", "Yes", "We need to replicate the actual blast frames too", "Yes", "Go", "Perfect!"), plus a handful in the research session that picked the game.
2. One Opus orchestrator (Claude Opus 5.5) planned, designed, read every result at full size and sent every correction. It built nothing itself.
3. Six Sonnet agents did the work: a reference study, a Forma proof, and four builders (A: the 3D assets, B: the canyon scene, C: the shot, reveal, pen and live play, D: the checks and the comparison).
4. Twenty-one follow-up messages (corrections) went to those agents after their first reports. Those corrections, not one big prompt, are what made the game.
5. Every mesh is Forma output: 22 `.forma` source files (in `forma/assets/`), the game itself is three.js.
6. The design (DESIGN.md) was written by the orchestrator before any builder started: the experience in one sentence, the journey, the art direction, the asset contract, the checks.
7. The checks (called W1 to W4) were each proven red with a planted defect and then green. One bar (W2) was recalibrated mid-build, with a receipt; see the honesty list.
8. Usage: the game build was **1.72%** of the weekly meter (band 1.69 to 1.75). The whole of ep 2 including the reel, chat and animations measured **3.03%**, with an honest upper bound of about **4.0%**.
9. The game is live on NotesMosaic, passes the platform's playtest and certification on two engines, and plays inside a claude.ai chat.
10. The claim is "less than 5%". It is not "5% from one pasted prompt". Read the honesty list below before quoting any number.

## Who is who
| Role | What it is | Cost (RECEIPTS.md) |
|---|---|---|
| The creator | Picked the game, said yes at budget checks, asked for the blast frames | not measured on this Mac |
| Orchestrator | One Opus session: design, briefs, corrections, no building | own $13.70 in the build session (147 messages) |
| Reference study agent | Sonnet, looks and measures the original game | $1.54 |
| Forma proof agent | Sonnet, proves the modeller works here | $0.90 |
| Builder A | Sonnet, the Forma asset pack | $1.76 |
| Builder B | Sonnet, canyon scene, game, checks | $9.13 |
| Builder C | Sonnet, shot, reveal, pen, live play, blast frames | $9.78 |
| Builder D | Sonnet, calibrates the W2 check, comparison, tools beat | $1.80 |
Build session total: own $13.70 plus agents $24.91 = $38.61, which is 1.72% of the weekly meter at 0.0445 percent per API dollar (the factor is the meter's rise over a window divided by the dollars spent in it). Costs are per agent for its whole life, so a correction's own cost is inside its agent's number.

# The steps, in order

## Step 0. Pick the target (research session, 15:52 to 17:27 UTC, 10:52 to 12:27 EST)
The creator: "no no, we want ot use forma to recreate something. Lets recreate a viral roblox game with 5% usage and continue that trend and use forma." A Sonnet research agent ("Find viral Roblox game to remake", $0.46) returned a list. His pick: "Let's do number 2 for the remake one." That was Snipe For Animals. He then opened a new terminal for the build and told it: "You are to handle the roblox clone with 5% usage with instructions from the other claude." The hand-off between the two sessions was a written brief; only the research session's words that drove the build are in PROMPTS.md A0.

## Step 1. Study the reference (Reference study agent, PROMPTS.md A1.1, $1.54)

**A1.1** (12:28 EST, to Reference study agent) Looking and measuring only: no downloads, nothing posted.
- Prompt (PROMPTS.md A1.1, excerpt): "You are a Sonnet research agent. The orchestrator (Opus) needs a reference study of a Roblox game before writing the design. Your job is looking and measuring only. WHO AND WHY: The creator makes Instagram reels. The series is "Can I remake this with 5% of my Claude usage?" Episode 2 remakes one portion of a viral Roblox game as an original browser game (three.js). The meshes are made by Forma, an open-source modeller for AI agents. His words: "Lets recreate a viral roblox game with 5% usage and continue that trend [...]"
- What the orchestrator saw and did next: "Both Sonnet agents are running now, and nothing has been built yet.

**Where it stands (12:40)**
- **The pick:** Snipe For Animals, the Roblox game at about 200K players this week, which you chose with the research session. We remake its sniping loop as our own browser game: scope in, hit an animal far away, it lands in your pen and pays out. Every mesh is made by Forma.
- **The meter:** 28% of the week at the start. My 5 points are claimed in today's budget; the research session gave back its unused claim so this one fit. This session has spent about 0.05% so far.
- **Your yes, recorded:** Forma 0.4.5, one OFL font and one clip of the original. It's written in [...]"

What came back: a reference read and 49 frames. The orchestrator corrected its own assumption from them: the hit animal returns as a studded capsule (an egg of voxel bricks) that rolls its odds ("[1 in 3]"), then a pet in a pen that pays money, and there is no floating money per shot.

## Step 2. Prove the modeller (Forma proof agent, PROMPTS.md A1.2, $0.90)

**A1.2** (12:30 EST, to Forma proof agent) Install the Forma modeller from the package registry, make a rifle and a deer probe, render them.
- Prompt (PROMPTS.md A1.2, excerpt): "You are a Sonnet builder. The orchestrator (Opus) designs; you build and report with evidence. WHO AND WHY: The creator's reel series "Can I remake this with 5% of my Claude usage?" Episode 2 remakes the sniping loop of the viral Roblox game Snipe For Animals as an ORIGINAL browser game in three.js. EVERY MESH IS MADE BY FORMA. His words: "Lets recreate a viral roblox game with 5% usage and continue that trend and use forma. This will show users how to do it and we'll have the framework in the description." Forma ( [...]"
- What the orchestrator saw and did next: "Both Sonnet agents are running now, and nothing has been built yet.

**Where it stands (12:40)**
- **The pick:** Snipe For Animals, the Roblox game at about 200K players this week, which you chose with the research session. We remake its sniping loop as our own browser game: scope in, hit an animal far away, it lands in your pen and pays out. Every mesh is made by Forma.
- **The meter:** 28% of the week at the start. My 5 points are claimed in today's budget; the research session gave back its unused claim so this one fit. This session has spent about 0.05% so far.
- **Your yes, recorded:** Forma 0.4.5, one OFL font and one clip of the original. It's written in [...]"

What came back: Forma 0.4.5 works on this Mac; a 25-part rifle of about 2K triangles, all watertight, in about 50 ms. The orchestrator looked at both renders at full size, judged the rifle right for the style, and noted the deer's nose was placed wrong.

## Step 3. Design before building (the orchestrator, DESIGN.md, 13:05 EST, no prompt)
DESIGN.md is a file, not a prompt: the experience in one sentence, what the original really does in its 6-second portion, our game "Long Shot Ranch" (our title, words and meshes, a clean-room remake of the mechanic, not the art), the art direction judged against the frames, the technical approach with its proven sources, the Forma asset contract (names, sizes, origins, 1 unit is 1 m), the bar for "done", the four walls, the clean-room rules and the budget marks. At that moment the session had spent 0.25% of the weekly meter. Builders build this; they do not choose the concept.

## Step 4. Builder A makes the Forma asset pack (PROMPTS.md A1.3, one correction A1.5, $1.76)

**A1.3** (12:40 EST, to Builder A) Make every mesh in Forma to the contract.
- Prompt (PROMPTS.md A1.3, excerpt): "You are Sonnet builder A. The orchestrator (Opus) wrote the design; you build exactly what it says and report with evidence. THE ASK, in the creator's words: "Lets recreate a viral roblox game with 5% usage and continue that trend and use forma. This will show users how to do it and we'll have the framework in the description and all." We remake the 6-second sniping beat of the Roblox game Snipe For Animals as our own browser game, "Long Shot Ranch". EVERY MESH IS WRITTEN AS TEXT BY FORMA, and that is the point of  [...]"
- What the orchestrator saw and did next: "Both builders are running. When they report, I'll look at the frame-1 side by side against the original at full size and send corrections. This session has used about 0.3% of its 5 so far.

What changed after watching the original:
- **The payoff isn't money flying into a pen.** A hit animal comes back as a big studded capsule in its own colours, with a burst of light rays behind it and its odds rolling up to "[1 in 3]". Then it hatches into a pet in your pen that earns money every second. That six-second beat is the portion we're remaking.
- **The whole world is studded toy blocks:** checker floors, terraced brick walls, block trees and blocky animals. That's Forma's strength, so the [...]"

**A1.5** (12:48 EST, to Builder A) Correction: the capsules were smooth rings (a beehive); the original is a voxel egg. The horse read as a llama.
- Prompt (PROMPTS.md A1.5, excerpt): "Orchestrator's corrections, round 2 for builder A. I judged LINEUP_close.png at full size against the frames. The tiles, trees, cow, pig, fence and arch are accepted. Fix two pieces, and keep the same rules (Forma only, --strict, facts.json, write only in EP/forma and EP/tools and EP/viewer; EP/game belongs to builder B). 1. THE CAPSULE, rebuilt as real voxels. The reference capsule (Read research/frames/yt3_1m34s_egg_1in3.png and yt1_3m32s.png again) is a voxel sphere-egg: every surface cell is a small cube with o [...]"
- What the orchestrator saw and did next: "Builder A is redoing the capsule as studded voxels and rebuilding the horse. Builder B is still building the canyon scene. I'll judge both when they report. This session has spent about 0.35% of its 5."

Outcome: round 1 gave 17 watertight assets (tiles, trees, cow, pig, fence, arch). The orchestrator accepted most, rejected the horse and the capsules, and sent one correction. Round 2 gave a 78-triangle voxel brick plus a 329-cell chick capsule and a 413-cell fox capsule; the orchestrator read the lineup sheet and accepted it ("better than the rings by a mile"). The horse stayed stiff, so the film keeps it far away.

## Step 5. Builder B builds the canyon (PROMPTS.md A1.4 and seven corrections, $9.13)
Builder B matched the game's first frame to the original's frame 1 (the same camera, the same valley).

**A1.4** (12:41 EST, to Builder B) Build the canyon at the original frame-1 camera, a film mode, and the walls.
- Prompt (PROMPTS.md A1.4, excerpt): "You are Sonnet builder B. The orchestrator (Opus) wrote the design; you build exactly what it says and report with evidence. THE ASK, in the creator's words: "Lets recreate a viral roblox game with 5% usage and continue that trend and use forma. This will show users how to do it and we'll have the framework in the description and all." We remake the 6-second sniping beat of the Roblox game Snipe For Animals as our own browser game, "Long Shot Ranch", in three.js. Every mesh comes from Forma; another builder (A) is  [...]"
- What the orchestrator saw and did next: "Both builders are running. When they report, I'll look at the frame-1 side by side against the original at full size and send corrections. This session has used about 0.3% of its 5 so far.

What changed after watching the original:
- **The payoff isn't money flying into a pen.** A hit animal comes back as a big studded capsule in its own colours, with a burst of light rays behind it and its odds rolling up to "[1 in 3]". Then it hatches into a pet in your pen that earns money every second. That six-second beat is the portion we're remaking.
- **The whole world is studded toy blocks:** checker floors, terraced brick walls, block trees and blocky animals. That's Forma's strength, so the [...]"

**A1.6** (13:07 EST, to Builder B) Correction after round 1: it read as a corridor where the reference is a valley, blocks about 3x too big, no arches, trees or fence.
- Prompt (PROMPTS.md A1.6, excerpt): "Orchestrator's corrections, round 1b for builder B. I judged out/frame1_side_by_side.png (13:02) at full size. Your solved camera and your metre scale are accepted (keep floor hw 6, the zones you measured). The heavy lock is held by another session's SHORT film (46 frames). the GPU-lock wrapper's run waits by itself, so let it wait; do not give up on the lock and do not kill anything. Fix these, in this order, then run the done test from your first brief (walls proven red with their plants and then green, frame1 si [...]"
- What the orchestrator saw and did next: "Builder B's first look at the canyon is wrong in its layout, so it's rebuilding. Beside the original it reads as a narrow corridor. The original is an open valley: terraced walls stepping back, a wide band of sky, cave arches and trees close by, and no animals near the camera.

I've sent B six specific corrections, from the terraced walls through the range marker to the purple gate at the far end. The camera angle and the scale it measured from the original are fine and stay.

B had also stopped because another session's oil-rig film holds the shared GPU lock. That film is only 46 frames long, so B now waits for the lock to come free.

This session has spent about 0.4% of its 5 so far. I [...]"

**A1.7** (13:20 EST, to Builder B) Round 1b: the cliffs were horizontal green stripes, which was the orchestrator's own brief error ("terraces").
- Prompt (PROMPTS.md A1.7, excerpt): "Orchestrator, round 1c for builder B. I judged the new side by side at full size. The composition is right now: the camera, the chick with COMMON, the range marker position, the zones, two triangles. The walls plant-proof and the honest RED report are good; keep the 0.55 bar. MY CORRECTION 1b WAS WRONG ABOUT THE WALLS. "Terraces" made horizontal green stripes, and the reference has none. Look at the reference's right wall again: a TALL, NEAR-VERTICAL BRICK CLIFF FACE (brown near, salmon-pink in zone 2) rising from  [...]"
- What the orchestrator saw and did next: "Both builders are running, and this session has spent about 0.6% of its 5.

- **Builder B** is redoing the canyon walls as brick cliffs topped with jagged grass. The horizontal stripes came from my own wrong correction, and it's fixed in the new brief. It also has five smaller framing fixes. The framing check still fails, 0.499 against a required 0.55, and I'm keeping that bar where it is. The other three checks pass, and each was first shown to fail on a planted fault.
- **Builder C** is building the payoff on its own test page: the white slash and streak, the animal bursting into bricks, the capsule reveal and the pen. The reveal has light rays, the odds rolling to "[1 in 3]" and "BIG", [...]"

**A1.9** (13:29 EST, to Builder B) Waiting for the shared GPU lock.
- Prompt (PROMPTS.md A1.9, excerpt): "Orchestrator: good, honest report. Finish round 1c. Let the GPU-lock wrapper's run wait for the lock (another session's reel build holds it), then: 1. frame1 at 1080p. If sky is < 0.55, make ONE content pass toward the reference, not a blind hill-climb: - Put the near-right arch where the reference's is: its rim hugging the right edge, its top at about y 50%, the black opening running into the bottom-right corner. - Make the left wall's grass cap step down toward the vanishing point as the reference's does. The ref [...]"
- What the orchestrator saw and did next: "Builder B is waiting for the shared GPU lock, which the oil-rig reel build is still using. Once the lock frees, B checks the framing at full size. If the score is still under 0.55, B makes one targeted pass, moving the near-right cave arch and the left grass cap to where they sit in the original. Then it reruns all four checks and films the canyon. I'm not lowering the 0.55 bar.

Builder C is still building the payoff: the shot, the reveal and the pen.

The day's budget across all sessions is at 12 of 14, mostly other sessions' spend. This session has used 0.6 of its 5 points, and the other sessions' claims leave those 5 free for this build."

**A1.10** (13:33 EST, to Builder B) Round 1c result; stopped by the day's usage guard.
- Prompt (PROMPTS.md A1.10, excerpt): "Orchestrator, round 1d for builder B, the last one on frame 1. I read the 1080p side by side and the masks. It reads as the same game now; well done. The sky gap has ONE cause that the masks show plainly: the reference's TOP-RIGHT CORNER (x 70-100%, y 0-30%) is a big green grass mass, the near cliff's cap rising up and over toward the camera. In ours that corner is SKY, with only a thin green band at y≈5%. Fix, in this order: 1. The right cliff's grass cap near the camera (z from the camera to about 15 m out) rises [...]"
- What the orchestrator saw and did next: "I've stopped. The day's shared budget hit 14 of 14 and the budget guard blocked my tools, so I need your word before going on.

**Readings**
- **Weekly meter:** 28% at 12:28. The guard blocked even the command that reads the meter, so I don't have a current reading.
- **Today:** 14 of 14, counted across every Claude session. That jump came mostly from other sessions, including the oil-rig reel.
- **This build:** about 0.8 of its claimed 5 points spent.

**Done**
- **The original, studied:** Sunny and Melon's video (190K views), 1:28–1:34. A hit animal turns into a studded capsule that rolls its odds ("[1 in 3]") and hatches into a pet earning money per second. The world is studded toy [...]"

**A1.11** (15:53 EST, to Builder B) Resumed after the creator's "Yes" to go past the day budget.
- Prompt (PROMPTS.md A1.11, excerpt): "Orchestrator: [redacted: internal usage-guard note] Your round-1d report never reached me. Do one of these, whichever fits: (a) If 1d finished, send the report: W2 sky/floor at 1080p, the `--prove` line for each of W1-W4, and the paths of the side by side, the masks and the 6 s film. (b) If the guard stopped you partway, finish only the 1d steps you had left (the top-right grass mass, the smaller near-left arch, studded faces in the first 30 m), measure once, and report. Same rule as before: if sky is still < 0.55, [...]"
- What the orchestrator saw and did next: "Thanks. I'm going past today's 14 by up to 3 points to finish ep 2.

Both builders are running again. Builder B (the canyon) and builder C (the payoff) each lost their report when the budget guard stopped them. I've asked each to finish whatever round the guard cut short, then report. I'll check their work against the original's frames when the reports come in.

**Readings:** the weekly meter is at 29% (28 at 12:28). This build has spent 0.82 points so far. I logged your go-ahead and these numbers in `remake5/ep2_snipe/PROGRESS.md`."

**A1.14** (15:55 EST, to Builder B) Sky bar still red after five rounds: a framing fix.
- Prompt (PROMPTS.md A1.14, excerpt): "Orchestrator, round 1e for builder B, measured and bounded. I read both masks at full size. The top-right green mass is right now, so keep it. The sky loss is on the LEFT. The ref's left cliff top edge runs from (x 0, y≈15%) to the vanishing point at (x 45%, y 28%), and the sky spans x 12-62% at the top of the frame. Ours: the 6.0 m left cliff fills the top-left corner with brown up to y 0, and the right cap's lean pushes green left to x≈55%, so our sky is a narrow V at x 33-60%. 1. Copy world.js to world.1d.js fir [...]"
- What the orchestrator saw and did next: "Two fixes are now running: one on the canyon and one on the payoff scenes.

- **Builder B (the canyon):** its last fix made the framing check worse. The sky match fell from 0.533 to 0.479, against a bar of 0.55. The top-right grass now matches the original. The left cliff came out too tall, though, so it covers the sky at the top left. B is testing three heights for that cliff against two angles for the right cliff's lean, six fixed tries in all. If none reaches 0.55, it reports the six numbers and stops.
- **Builder C (the payoff):** the beats are right: the slash with LUCK ×1, the [1 in 3] / BIG reveal, and the pen. They were playing in a bare placeholder canyon, though. C is moving them [...]"

**A1.15** (15:55 EST, to Builder B) A second fix sent the same minute.
- Prompt (PROMPTS.md A1.15, excerpt): "Orchestrator: I have your 1d report (it came twice). Round 1e is the work now, as sent: save world.1d.js; make the near-left height and the right lean live through ?cfg=; run the 6-cell grid (left {3.5, 4.25, 5.0} × lean {0.5, 1.0}) at 1080p; keep the best cell with floor ≥ 0.60. If sky ≥ 0.55, write it into config.js and run --prove, the side by side, the masks and the film; if not, report the six numbers and stop. ≤ 10 lines."
- What the orchestrator saw and did next: "Two fixes are now running: one on the canyon and one on the payoff scenes.

- **Builder B (the canyon):** its last fix made the framing check worse. The sky match fell from 0.533 to 0.479, against a bar of 0.55. The top-right grass now matches the original. The left cliff came out too tall, though, so it covers the sky at the top left. B is testing three heights for that cliff against two angles for the right cliff's lean, six fixed tries in all. If none reaches 0.55, it reports the six numbers and stops.
- **Builder C (the payoff):** the beats are right: the slash with LUCK ×1, the [1 in 3] / BIG reveal, and the pen. They were playing in a bare placeholder canyon, though. C is moving them [...]"

Outcome: the canyon composition matched; the W2 (frame match) check stayed red on content, which led to Step 7.

## Step 6. Builder C builds the shot, the reveal, the pen and live play (PROMPTS.md A1.8 and nine follow-ups, $9.78)

**A1.8** (13:20 EST, to Builder C) The payoff scenes: shot, catch, capsule reveal, pen, as new modules.
- Prompt (PROMPTS.md A1.8, excerpt): "You are Sonnet builder C. The orchestrator (Opus) wrote the design; you build exactly what it says and report with evidence. THE ASK, in the creator's words: "Lets recreate a viral roblox game with 5% usage and continue that trend and use forma. This will show users how to do it and we'll have the framework in the description and all." We remake the 6-second sniping beat of the Roblox game Snipe For Animals as our own browser game, "Long Shot Ranch", in three.js r187. Every mesh comes from Forma (already made). Bui [...]"
- What the orchestrator saw and did next: "Both builders are running, and this session has spent about 0.6% of its 5.

- **Builder B** is redoing the canyon walls as brick cliffs topped with jagged grass. The horizontal stripes came from my own wrong correction, and it's fixed in the new brief. It also has five smaller framing fixes. The framing check still fails, 0.499 against a required 0.55, and I'm keeping that bar where it is. The other three checks pass, and each was first shown to fail on a planted fault.
- **Builder C** is building the payoff on its own test page: the white slash and streak, the animal bursting into bricks, the capsule reveal and the pen. The reveal has light rays, the odds rolling to "[1 in 3]" and "BIG", [...]"

**A1.12** (15:53 EST, to Builder C) Resumed after the budget stop.
- Prompt (PROMPTS.md A1.12, excerpt): "Orchestrator: [redacted: internal usage-guard note] Your report never reached me. If the payoff is done (shot.js, banner.js, catch.js, reveal.js, pen.js, game/stage.html, out/r2_reveal_stage.mp4, r2_shot_sbs.png, r2_reveal_sbs.png, r2_pen_sbs.png), report it now. If the guard stopped you partway, finish only what is left of that list and then report. Report: each file's path, what each side by side shows against its reference frame (yt3_1m31s, yt3_1m34s, yt3_1m46s), and anything you could not do. Don't touch B's ca [...]"
- What the orchestrator saw and did next: "Thanks. I'm going past today's 14 by up to 3 points to finish ep 2.

Both builders are running again. Builder B (the canyon) and builder C (the payoff) each lost their report when the budget guard stopped them. I've asked each to finish whatever round the guard cut short, then report. I'll check their work against the original's frames when the reports come in.

**Readings:** the weekly meter is at 29% (28 at 12:28). This build has spent 0.82 points so far. I logged your go-ahead and these numbers in `remake5/ep2_snipe/PROGRESS.md`."

**A1.13** (15:55 EST, to Builder C) Round 2 result: the beats were right but the world was a stand-in canyon, the rays hard planks, the shot streak invisible.
- Prompt (PROMPTS.md A1.13, excerpt): "Orchestrator, round 2b for builder C. I read all three side by sides at full size. The beats are right: the crescent slash and LUCK ×1 read like the reference, and the [1 in 3] / BIG reveal is the right moment. The biggest gap is the WORLD. stage.js builds its own stand-in canyon (flat two-tone walls, bare floor, sky down to the horizon), so none of the three reads as the same game the way frame 1 now does. Fix, in this order: 1. Stage plays in B's canyon. In stage.js, drop buildStage's walls, floor and trees, and  [...]"
- What the orchestrator saw and did next: "I'm checking builder B's latest canyon frame against the original before I decide its next fix."

**A1.18** (16:03 EST, to Builder C) Round 2b to 2c: the pen moved behind the spawn, first two seconds exactly frame 1.
- Prompt (PROMPTS.md A1.18, excerpt): "Orchestrator, round 2c for builder C, the last one on the journey. I watched r2_reveal_stage.mp4 as a sheet every 0.5 s, plus the three side by sides at full size. The journey works now: the canyon, the zoom, LUCK ×1 / Meadow, the odds rolling [1 in 2] → [1 in 3] → [1 in 5] → [1 in 3], BIG, the brick burst, the pen. Fix exactly these: 1. The pen's white fence is in the opening frame, the shot frame and every reveal frame (bottom right). Move the pen BEHIND the spawn: on the canyon floor 8-12 m behind the frame-1 ca [...]"
- What the orchestrator saw and did next: "The payoff now plays start to finish in the real canyon. I watched the whole 9 seconds:
- the canyon and the zoom;
- LUCK ×1 with Meadow;
- the odds rolling [1 in 2] → [1 in 3] → [1 in 5] → [1 in 3], then BIG;
- the capsule bursting into bricks;
- the pen with three earning pets.

I sent builder C one last round of fixes:
- **The pen moves behind the start.** Its white fence currently sits in the opening, the shot and the reveal.
- **The first 2 seconds become exactly our canyon frame,** with the "TAKE THE SHOT!" banner.
- **The shot's beam gets thicker and cyan.**
- **The pen view shows the whole sign** and keeps the pets' labels apart.

The third builder is still on the framing check [...]"

**A1.21** (16:10 EST, to Builder C) Round 3: make it playable: aim, zoom, shoot, range toast, pen, money HUD, phone buttons, boot signal.
- Prompt (PROMPTS.md A1.21, excerpt): "Orchestrator: round 2c accepted. I watched the comparison draft built on your final film. It opens on frame 1, the pen stays out of view until the cut, and the pen view is clean. The thin beam and the wobble can stay. ROUND 3, MAKE IT PLAYABLE. The reel shows this game being PLAYED. Build it on EP/game/index.html (main.js), reusing your modules. Don't fork them. - The loop: the frame-1 view with "TAKE THE SHOT!". - Drag (mouse or touch) to aim, with a small crosshair in the centre."
- What the orchestrator saw and did next: "I've drafted the description and the DM in your format. They're in `remake5/ep2_snipe/reel/`. The DM's setup lines were read from notesmosaic.com just now.

Three things are left open, listed in `reel/OPEN.md`:
- **The comment keyword:** yours to name.
- **The usage number:** taken from the final meter reading, research plus build.
- **The plugin-panel shot:** needs the game live on NotesMosaic, which needs your word.

Builder C (the playable game) and the third builder (comparison re-time plus opener) are still running. I'll check their work when they report."

**A1.23** (16:17 EST, to Builder C) Round 3b: no letterbox bars on an upright phone, HUD above the bars, crosshair hidden during the shot.
- Prompt (PROMPTS.md A1.23, excerpt): "Orchestrator: round 3 accepted. I watched play_live.mp4 at 1 fps and the phone still at full size. Aim, shoot, the odds roll, HUGE, the burst, the pen picture-in-picture and the money ticking all read. Last small round, then you're done: 1. On a phone held upright, the letterbox bars during the shot and reveal cut the ZOOM/SHOOT buttons in half (play_proof_phone.png). When the aspect is < 1, draw no bars, or bars at most 4% high with the buttons always above them. 2. Hide the crosshair from the fire until the view  [...]"
- What the orchestrator saw and did next: "The game is playable in a browser on desktop and phone:
- **Play:** drag to aim, zoom and shoot. A hit plays the full reveal: the odds roll ([1 in 12], [1 in 20]…), a size word like HUGE, and the burst into bricks.
- **The pen:** the new pet lands in the pen, shown in a small corner view, and the money ticks up. Up to 6 pets.
- **Range:** a shot past 30 m shows a "RANGE LIMIT" message instead of firing.
- **Proof:** a script drives real mouse and touch in Chrome and Safari's engine, and all 53 checks pass. When builder C broke the pen on purpose, the checks caught it.

Builder C is on a last small round:
- On an upright phone, the black bars during the reveal cut the ZOOM and SHOOT buttons [...]"

Outcome: the journey plays start to finish (odds roll, "BIG", brick burst, pen); the game is playable on desktop and phone.

## Step 7. Builder D recalibrates the W2 check (PROMPTS.md A1.16 and four follow-ups, $1.80)
The canyon check had a bar of 0.55 that the orchestrator picked by hand. Builder D measured it on the ORIGINAL clip against itself and found the original's own frame, 0.75 s before the shot, failed 0.55 (sky 0.454). The orchestrator decided: W2 version 2 compares against the shot's frames, with bars equal to the shot's lowest self-scores (sky at least 0.45, floor at least 0.70). The floor bar got STRICTER (0.60 to 0.70), the sky bar was loosened. The receipt is `w2_calibration` output and DESIGN.md section 8. Builder D then also made the tools beat (4 Forma assets, source beside the turning mesh) and the vertical up-and-down comparison with the original.

**A1.16** (15:56 EST, to Builder D) Download the approved clip (credited) and measure W2 on the original against itself.
- Prompt (PROMPTS.md A1.16, excerpt): "You are builder D on the creator's reel "Can I remake this with 5%?", episode 2. It remakes the viral Roblox game Snipe For Animals (Marde Studios) as our own three.js game, "Long Shot Ranch". EP = <project>/. You do two jobs: download the original's clip that the creator approved, then calibrate the framing check W2 on it. The orchestrator makes the decisions; you measure and report. WHY: W2 (EP/tools/check_ep2.mjs, function w2) renders our frame 1 and compares it with the reference frame EP/research/frames/yt3_1m [...]"
- What the orchestrator saw and did next: "The canyon's framing check is still red after five rounds, so I've stopped tuning it until the check itself is calibrated.

- **Builder B's six tries:** the best reached a sky match of 0.511 (bar 0.55) and a floor match of 0.671 (bar 0.60, passes). B kept that best setting. The left cliff's height barely moved the number, so my guess that it was the cause was wrong.
- **Why calibrate:** I picked the 0.55 bar by hand and never tested it. A third builder is now downloading the original's clip you approved: Sunny and Melon's 1:20–1:45, with credit. We need it for the final side by side anyway. It will score the original against its own frames a moment before and after 1:28, at the same view, [...]"

**A1.17** (15:59 EST, to Builder D) The decision: W2 v2, bars from the shot, plus the tools beat.
- Prompt (PROMPTS.md A1.17, excerpt): "Orchestrator: good work. I checked your sheet at full size and your reading holds. The 0.55 bar fails the original against its own clean frame 0.75 s earlier (f_14: sky 0.454). My decision: W2 is recalibrated on the original's own data, never on our score. Two jobs, in order. JOB 1, W2 v2 (edit only w2() in tools/check_ep2.mjs, and keep classify() as it is): - The reference is the SHOT: yt3_1m28s plus the clean same-view frames f_14, f_15, f_16. - The bars are the lowest scores the original gets against yt3_1m28s a [...]"
- What the orchestrator saw and did next: "The canyon's framing check had a miscalibrated bar, and the measurement on the original shows it.

**What the calibration showed**
- The third builder downloaded the original's clip you approved: Sunny and Melon's 1:20–1:45, credited in `research/clip/CREDIT.txt` and `CREDITS.md`.
- It then scored the original against its own reference frame. The original's frame from three-quarters of a second earlier, at the same view, scores only 0.454 on sky. So the 0.55 bar I set fails the original game itself.
- Against the original's frames in that moment, our frame scores sky 0.51 and floor 0.72 at best.

**My decision:** the check now compares against the whole moment, the 1:28 frame plus the three [...]"

**A1.19** (16:06 EST, to Builder D) Check results: all four walls green, each proven red when its fault is planted.
- Prompt (PROMPTS.md A1.19, excerpt): "Orchestrator: both jobs accepted. W2 v2 is green on f_15/f_16 with the plant red on all four frames, and the tools beat reads well. I viewed one frame per asset. Leave the caption. JOB 3, THE COMPARISON. This is the reel's ending and the creator's standing rule: "the comparison BIG, up and down, both clips playing to the last frame". - Output: EP/out/compare_vertical.mp4, 1080x1920, 30 fps, silent. Also write EP/out/compare_vertical_with_orig_audio.mp4, the same video with the original's audio from its segment. - T [...]"
- What the orchestrator saw and did next: "All four checks are now green, each shown to fail when its planted fault goes in.

- **Canyon framing:** passes the recalibrated check. Our frame matches the original's frames from 1:27.5 and 1:27.75 inside the bars, and the camera-tilt fault fails against all four frames of the moment.
- **Tools beat:** filmed and accepted, 8 seconds in `out/tools_beat.mp4`. It shows four Forma models: the chick, the brick with the capsule built from 329 of them, the cave arch and the tree. Each has its source text, Forma's build time (101–189 ms) and the model turning.
- **Comparison:** the third builder is making the ending now as a vertical draft: the original's 1:28–1:37 on top, credited, and our run [...]"

**A1.20** (16:10 EST, to Builder D) The vertical comparison, aligned so both shots land together.
- Prompt (PROMPTS.md A1.20, excerpt): "Orchestrator: the comparison draft is good. I viewed it at 1 fps, and ours is already C's final film. One fix, then one small new piece. 1. Start the original on its CANYON, the way ours starts. Your window starts at the swoosh, so the top is 2 s ahead of the bottom. In the clip, the face-cam and the "Too Far!" text end with a black cut at about 6.75-6.9 s. The clean canyon (SHOOT AN ANIMAL!, COMMON) runs from just after that cut to the swoosh at ~8.0. Find the cut's exact frame and set orig_start to the first clea [...]"
- What the orchestrator saw and did next: "I've drafted the description and the DM in your format. They're in `remake5/ep2_snipe/reel/`. The DM's setup lines were read from notesmosaic.com just now.

Three things are left open, listed in `reel/OPEN.md`:
- **The comment keyword:** yours to name.
- **The usage number:** taken from the final meter reading, research plus build.
- **The plugin-panel shot:** needs the game live on NotesMosaic, which needs your word.

Builder C (the playable game) and the third builder (comparison re-time plus opener) are still running. I'll check their work when they report."

**A1.22** (16:12 EST, to Builder D) The comparison opens with both games on the canyon.
- Prompt (PROMPTS.md A1.22, excerpt): "Orchestrator: good, both accepted. One last alignment so the two shots fire together, with no retime. The original fires at about 0.8 s into its window and ours at 2.2 s. Add an `ours_start` argument to compose_compare.sh and set its default so that ours' fire lands at the original's swoosh: ours_start = 2.2 − (the original's swoosh time − 7.2167). Measure the swoosh's first frame the way you found the cut. Ours then runs from ours_start to its last frame (10.0 s), and the original is cut to the same length. Both s [...]"
- What the orchestrator saw and did next: "The comparison now opens with both games on the canyon. The original fires about 1.4 seconds earlier than ours, so the third builder is trimming the start of our clip to make the two shots land together. Both clips still play to their own last frames, with no speed change. The 25-second opener of the original (credited, with its own audio) is done, in `out/opener_original_vertical.mp4`.

Builder C is still making the game playable."

## Step 8. Budget stops, and the creator's yes
The day's shared usage budget stopped the tools three times (at the day's 14, 17 and 18 points of the weekly meter). Each time the orchestrator stopped, said what was done, and waited. The creator typed "Yes", "Yes", "Go". A message from another session or an agent is never his word, so those stops were real waits. Two builders lost their reports to the guard and were asked to resend.

## Step 9. The blast frames round (the creator: "We need to replicate the actual blast frames too")
The orchestrator studied the original's 2 seconds at the shot at 10 frames per second (20 frames) and wrote what happens: a hard cut to a low side camera and a starburst, a whip pan, a spinning vortex with "Luck x1", a white die tumbling and landing. Builder C rebuilt it in four rounds.

**A1.24** (16:53 EST, to Builder C) Round 4: the blast sequence, a rancher and a die in Forma.
- Prompt (PROMPTS.md A1.24, excerpt): "Orchestrator, round 4 for builder C. The creator's own words: "We need to replicate the actual blast frames too". Change ONLY the shot moment, from the fire to the capsule. Everything before and after stays as it is, just shifted later. THE REFERENCE. I studied it at 10 fps: research/blast/s_01..s_20.png, 384 px, clip 7.95-9.95 s. The original fires at clip 8.10 s. Extract it again yourself at full 1920 from research/clip/v3_1m20_1m45.mp4 (8.10-9.95 s at 30 fps) into research/blast/full/ and work from that. The bea [...]"
- What the orchestrator saw and did next: "I've gone through the original's shot frame by frame and sent builder C the blast rebuild. Counting from the moment it fires:
- **0 to 0.3 s:** a hard cut to a low side camera. The shooter fires, and a huge spiky white starburst with dark-navy speed wedges covers half the frame and shivers.
- **0.3 to 0.45 s:** the camera whips left, following the bullet's streak.
- **0.45 to 0.75 s:** a spinning crescent vortex appears, and "LUCK ×1" pops big, then shrinks to the top.
- **0.85 to 1.8 s:** a white die tumbles in the vortex and lands on "×1".

The shooter and the die are two new Forma models. The shooter is our own block rancher, with a hat, bandana and overalls, holding our rifle, not the [...]"

**A1.25** (17:20 EST, to Builder C) Resumed after the "Go".
- Prompt (PROMPTS.md A1.25, excerpt): "Orchestrator: [redacted: internal usage-guard note] Your round 4 (the blast frames) was cut off and no report reached me. Pick up where you stopped. Don't redo finished steps; check what is on disk first. Finish the list as sent: - rancher.forma and die.forma, built and with their facts; - the blast, whip, vortex and die sequence in stage.js and play.js; - out/blast_sbs.png, viewed and fixed once;"
- What the orchestrator saw and did next: "Builder C is back on the blast frames. It picks up from what's already on disk and finishes the rest. When it reports, I'll check the 20-tile sheet of the original against ours myself before anything else."

**A1.26** (17:33 EST, to Builder C) Round 4b: the timing matched beat for beat, the looks did not (shooter tiny, vortex a clean ring, WebKit lost the blur).
- Prompt (PROMPTS.md A1.26, excerpt): "Orchestrator, round 4b for builder C. I read blast_sbs.png at full size. The timing is right: burst, whip, vortex, LUCK ×1 big then small, die, ×1, all on the original's beats. Three looks are wrong. Fix exactly these: 1. THE SHOOTER IS TOO SMALL. In the original (+0.0 to +0.3) the shooter fills the RIGHT HALF, from about x 45% to 85% and y 25% to the bottom edge, close to the camera, with the gun at the top centre pointing left and the burst at its muzzle. Ours is a thin figure far right, behind the star. Move the [...]"
- What the orchestrator saw and did next: "The blast is in, and its timing matches the original beat for beat: burst, whip pan, vortex with "LUCK ×1" big then small, the die, then "×1". I checked the 20-tile sheet myself, original above ours, and three looks still read wrong, so I've sent builder C one correction round:

- **The shooter is too small.** In the original the shooter fills the right half of the frame, close up, gun pointing left. Ours is a thin figure off to the side, so the blast camera moves in close behind his shoulder.
- **The burst looks like clip-art.** Ours is a clean, even 16-point star. The original's is an overexposed soft white glow with ragged, uneven spikes and only a few dark slashes into the sky.
- **The [...]"

**A1.27** (17:38 EST, to Builder C) Round 4c: a smeared claw vortex, a blur baked in JS so WebKit matches, a denser burst core.
- Prompt (PROMPTS.md A1.27, excerpt): "Orchestrator, round 4c for builder C, the vortex only, and the last blast round. I read the new blast_sbs at full size. The shooter close up and the soft burst now read like the original, and the die size is right. The VORTEX is the one gap left. Ours is a clean white "C" ring; the original's (+0.5 to +1.9) is a SMEARED CLAW crescent: - dense streaks in mixed tones: white at the leading edge, then light grey and mid grey, with some dark-navy streaks woven in; - thick at the crescent's back (the left), breaking into [...]"
- What the orchestrator saw and did next: "I've looked at round 4b's 20-tile sheet against the original. Three of the four fixes now read right:
- **The shooter** fills the right half, close to the camera, gun pointing left, as in the original.
- **The burst** is a soft, overexposed white glow with ragged spikes and a few dark slashes into the sky.
- **The die** is down to the original's size.

**The vortex is still wrong.** Ours is a clean white "C" ring; the original's is a smeared crescent of claw streaks in white, grey and navy. It also lost its blur in WebKit, which is what iPhones use. Builder C is now on round 4c:
- It rebuilds the vortex in those tones, with a blur that works the same on every browser.
- It makes the burst's [...]"

Outcome: read at full size, the 20-tile sheet matches the original. The creator: "Perfect!"

## Step 10. The checks (floor, never the verdict)
Four walls, each shown red with a planted defect and green clean: W1 Forma provenance (every mesh the game loads has a .forma source and is watertight), W2 canyon framing against the original's shot frames, W3 clean room (no original names or text in the game), W4 film determinism and motion (two film runs hash the same). A play proof drove real mouse and touch input in Chromium and WebKit: 65 checks passed on the last build, with a planted defect proven red. The orchestrator's own reading of the moving result at full size came before any "the checks pass".

## Step 11. NotesMosaic upload and playtest
The game was bundled (376 KB, with a rights file and licences: three.js MIT, the display font OFL, Forma output; the Forma tool is GPL so its output is used and its code is not shipped), uploaded, launched, published, with a playtest frame as thumbnail. The platform's playtest and certification passed in Chromium and WebKit (desktop, phone upright, phone turned; 60 to 71 fps, 46 to 51 MB on a phone). Play: https://notesmosaic.com/sim/E5m_TDmc9oGvvPnW

## Step 12. The game in a claude.ai chat
The creator: "You need to actually show the game in the chat for me to do it and give to you". A Sonnet agent ("Put Long Shot Ranch in a Claude chat", $0.94) opened it through the connector in a chat panel, and another filmed it ($0.90). The game fetches its own .glb files inside the panel.

## Step 13. The reel
Sonnet agents wrote the scripts ($0.52), cut the creator's recorded takes ($21.47, the largest single line), and animated the Forma and requirements beats after he asked for "actual animations" ($2.98 and $1.52). The hook he chose: "I remade this Roblox sniping game with less than 5% of my usage." These are in RECEIPTS.md's 1.31% line, outside the build session.

# What the record proves, and what it does not
Proves, with files: the meshes are Forma output (22 `.forma` sources, hashes in RECEIPTS.md); the build agents, briefs and corrections exist in order (PROMPTS.md Part A, copied by script from the transcripts); the game passes its own checks and the platform's playtest on two engines; the usage is under 5% by a tool that reads the transcripts.

The honesty list:
1. The caption's pasted prompt is a user-facing starter, not what built the game. The game came from an orchestrator plus agents over about 20 correction rounds. The starter has not been tested to reproduce it; someone pasting only it gets a different, probably lesser, game.
2. There is no recording of the usage meter at the start and end of ep 2. The meter readings in the record are integers (28, 29, 30); the percentages come from a tool that prices the transcripts.
3. The early 2.1% figure in the progress log predates the reel work and is out of date; the measured whole is 3.0 to 4.0%.
4. Not counted: the creator's own filming, phone recording and claude.ai use (not on the transcripts).
5. The posted reel's exact file hash is not recorded.
6. The model name in the caption ("Opus 5.5 xhigh") was not verified against the transcripts' model field in the measuring pass.
7. A mid-build check was loosened by a documented recalibration (W2, Step 7): the sky bar went down from 0.55 to 0.45, because the original game's own frame failed 0.55. The floor bar went up. The receipt is public; a viewer could still read it as moving the goalposts, so it is said plainly.
8. Single run. Nobody else has followed REPRODUCE.md yet.

Usage ranges, stated as measured: game build 1.72% (1.69 to 1.75); rest of ep 2 (pick, scripts, reel cut, chat, animations) 1.31%; sum 3.03%; the orchestrator's own ep 2 turns inside the research session are not separable, so the upper bound is 3.03 plus 0.98, about 4.0%. The percent is of the weekly meter of one plan.

# The file structure that makes it repeatable
- **CLAUDE.md / AGENTS.md**: the rules every session reads first (what binds, what never to do, the clean-room line, the usage budget). The orchestrator's rules lived there; the builders were handed the ones that bind them in each brief.
- **skills/<name>/SKILL.md**: a method written once so any session can run it (a skill is a folder with a SKILL.md: when to use it, the steps, the checks).
- **DESIGN.md**: the plan before code. The orchestrator writes the concept, the journey, the art direction, the asset contract and the walls; builders do not choose the concept. A builder left to choose builds the safest thing.
- **PROGRESS.md**: every step with its time, what came back, the correction sent and the cost so far. A fresh session continues from it.
- **proof/**: PROMPTS.md (originals verbatim, then a cleaned reusable version), RECEIPTS.md (usage per agent, hashes), README.md (the honesty list), REPRODUCE.md (the steps).
- The method is now served as the NotesMosaic skill `notesmosaic-remake-a-portion`: an agent connected to NotesMosaic reads it with the skill tools and follows the same steps.
