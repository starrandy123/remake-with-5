# Proof pack: Knockoff Isle ("Can I remake this with just 5% of my Claude usage?" ep 3)

Written 6 Dec 2026 at the end of the build session, for the creator's word. Nothing here is posted, pushed or committed. No re-run of the build was made to write it: every number comes from the session's transcript, the episode's PROGRESS.md and the game's own notes.

## What this is
1. The steps we really took to build an original platform fighter with the feel of Brawlhalla, in our order, with the prompts, what success looked like, and the measured usage per step.
2. Built by one Claude orchestrator (Opus) that designed and judged, and Sonnet builder agents that built. The orchestrator never built.
3. It exists because viewers of ep 2 did not believe the usage claim and asked for the prompts. The guide is the proof, and a framework a viewer can follow.

## The result
Knockoff Isle, a browser game (TypeScript, a fork of the open-source Ultimate Crashout, MIT):
- Two fighters of our own: Wren (fast, light) and Hob (slow, heavy), made from code in headless Blender.
- Three weapon states each: unarmed, Cleaver (sword-like), Mallet (hammer-like). Six art packs.
- 11 moves per state (light and heavy, neutral, side and down, on the ground and in the air, plus the recovery and the ground pound).
- 18 signature moves: 4 named heavy side moves (Gale Cut, Sunburst, Rust Cleave, Groundbreaker) plus 14 more (DESIGN section 13: Wren Updraft, Whirl, Pinwheel, Tumble Smash, backflip kick, hook kick, breakdance sweep; Hob Overhead Chop, Rift, Skybreaker, Quake Spin, uppercut, shoulder charge, stomp).
- The moving island stage: a sky archipelago in 35 layers (lighthouse with a beam, windmill, waterfalls, sky-boat, gulls, lanterns, banner, petals, a cloud sea), all running off the match clock.
- Weapon pickups, charged throw, disarm, 3 jumps, dodges, knockback with a red step, a damage number on the HUD, 3 stocks, a CPU opponent, drop-in, 3-2-1, results and rematch.
- Sound: ZzFX synthesised, 18 signature sounds plus the rest.
- 46 rule walls are green at the build's end (42 after round 5, 46 after round 6) (the "walls" are tests, each planted red then shown green; the orchestrator's own whole run, 19:47 EST, exit 0).

## The honest boundaries
NOT built: wall jump (the island has no walls), backdash, music, online play (dropped: rollback was size L on this base), a speaker check of the signature sounds by a person (the wall reads their synthesised samples).
Used only to measure: Brawlhalla footage was watched and frame-stepped for timing and proportions (jump height, fall speed, hit-pause, spin rate) and the public wiki pages were read for numbers and the function of each move. Nothing of Brawlhalla ships: no art, names, sounds, UI or files. Wall C1 fails the build if a Brawlhalla proper name is in the bundle. Where the footage showed nothing clearly (for example hit-pause), the game's number is marked "ours".
Single run: nobody else has followed this guide yet.
Measured limits: a few feel numbers are our guess, marked "ours, provisional" in feel.json.

## The usage, by step
Factor 0.0453 % of the weekly limit per API-equivalent dollar (the meter's 40 % over $883.51 of transcript cost, 2 to 7 Dec). Tool: `engine/tools/session_usage.py`. The meter read 34 % at the start (15:48 EST) and 37 % at the checkpoint (16:58 EST).

| Step | What | $ | % of weekly |
|---|---|---|---|
| A | Scout and feasibility study (before this session) | n/a | 0.80 |
| B | Fork audit of the open-source base | 1.72 | 0.078 |
| C | Feel measured from footage (reference study $1.36, clips $1.10) | 2.46 | 0.112 |
| D | Art look, fighters, weapons, animation library, first stage (art rounds 0 to 2) | 5.37 | 0.243 |
| E | Core rounds 1 to 3: rules, weapons, art wired in, HUD | 21.75 | 0.985 |
| F | Stage v2: the moving scene | 2.02 | 0.092 |
| G | Combat choreography: research, lights, signatures, moves and rules (4A) | 10.15 | 0.460 |
| H | The look: signature VFX, sound, stage v2 in the game (4B) | 10.50 | 0.476 |
| I | Round 5: damage measured, touch, sea, bolder VFX, ship files, upright camera | 3.43 | 0.157 |
| J | This proof guide | 0.94 | 0.043 |
| L | His "a fight with the dodges and powers": a 60 s CPU fight picked from 40 seeds | 0.69 | 0.031 |
| M | Round 6 art: denser movement clips (run 12, apex, fall 8, land, flip, tumble) | 1.47 | 0.066 |
| N | Round 6 core: smooth motion, phase clips, hit shake, blast frames (+ one correction) | 4.26 | 0.192 |
| K | The orchestrator's own turns (design, briefs, reading and correcting) | 20.85 | 0.938 |
| | **Session total at the 20:58 EST reading (after round 6)** | 85.59 | **3.85** (band 3.80 to 3.90) |
| | **Episode total** (A + session) | | **about 4.65** |

Rows B to J sum to the session's subagent dollars ($54.45, 15 agents). Rows B to H use the 19:17 factor (0.0453 % per $); rows I and J use the 19:47 reading (factor 0.0457); rows K to N and the totals use the 20:58 reading (factor 0.0450, the meter at 41 %). Earlier PROGRESS entries used running estimates (for example "episode about 3.95" at 19:16); the table above is the tool's number and wins where they differ.
Caveat: use on claude.ai or the phone also fills the meter and the factor charges it to these sessions, so the percentages lean high, not low. the creator's own filming and his claude.ai use are not counted.

## Files
README.md (this) · PROMPTS.md (cleaned, paste-ready, in order) · PROMPTS_ORIGINAL.md (verbatim) · REPRODUCE.md (the steps and the walls) · RECEIPTS.md (evidence per step) · TOOLS.md (tools and licences). `checkpoints/` and `meter/` hold the meter readings at the start and at his push.
