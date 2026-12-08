# RECEIPTS: the evidence on disk, per step, with its usage

Paths are under the episode folder (EP). All of it is the creator's, local and unpublished. Order of events only: PROGRESS.md notes that the clock times it wrote between 13:35 and 16:25 were written without reading the clock and are wrong, so no time from those entries is quoted here. The prompts' own clock times (PROMPTS_ORIGINAL.md) come from the session transcript and are right.

Usage: **the episode total is 2.9 % (the build 2.61 % (the launch build 1.89 %, then the grab hook), read once at the end with `engine/tools/session_usage.py` over the lead and its seven agents, plus the scout's ~0.3 % before the build)** (README). The meter read 52 % at the start. The only mid-build reading the log kept is 0.04 % at the reading of the brief and the scout; no per-step readings were taken, so the table gives order and work, not a percentage per step. Nothing in the Usage column is estimated.

| Step | Evidence | Usage |
|---|---|---|
| 0. Claim, meter, read the brief | PROGRESS.md (the meter section: claimed 4 of the day's 22, start `seven_day` 52, kill points 2.0 / 3.0 / 3.5 / 4.0) | 0.04 % after reading the brief, the scout and the lessons |
| 1. Footage read (builder R1) | research/REFERENCE_READ.md (three credited videos, the game page, the controls at source, ten numbered measurements, five comparison windows); reel/capture/C5/ (8 contact sheets of stepped frames, timestamps on every cell); research/frames/; CAPTURE.md row C5 | not read per step |
| 2. Base read (builder R2) | research/RESEARCH.md sections 1-4 (GorillaLocomotion at commit bc42e959 with line permalinks, the Jolt calls, Recast, Forma); research/jolt_calls_probe.mjs; base/GorillaLocomotion (a scanned shallow clone, nothing run) | not read per step |
| 3. Design and requirements (the lead) | DESIGN.md (12 sections; section 4 and 7 amended after R1); REQUIREMENTS.md (14 rows at first, 23 at the end) | the lead's own turns are in the total |
| 4. The look (B1) | PROGRESS_B1.md (commands and outputs); vendor_cmd.log (the vendoring run); research/forma_builds.txt (court 27 parts / 1,068 instances 36.87 ms; terrace 21 / 312, 32.46 ms; platform 3 / 240, 48.15 ms; temple 16 / 102, 38.09 ms; jungle 7 / 285, 22.60 ms; idol 17 parts, 28.74 ms); Mo from blender/mo.py (1,618 polys, 21 parts); research/superseded/mo_v1_forma.forma (the rejected can); research/look/ (stills); research/look_walls_log.txt (36 boxes, red at a planted 10 cm, green clean); reel/capture/C2_idol_build, C2b_mo_build, C3_assemble (1080x1920, 30 fps) | not read per step |
| 5. The game (B2) | PROGRESS_B2.md (commands, tuned numbers and why); research/feel/ (the STOP 1 clips); the feel numbers kept: run 4.5 to 5.3 m/s, leap 1.83 m rise in 0.97 s, gravity 2x; 13 walls red planted and green clean in reel/capture/C6/prove_2026-12-07T18-36-23.jsonl; the route record tests/route.json; reel/capture/C4/contacts.mp4 | not read per step |
| 5b. The lead's corrections to B1 and B2 | PROMPTS_ORIGINAL entries 06-13 (Mo to Blender, ruin rounds 1 and 2, the camera, STOP 1, 1b, 1c); PROGRESS.md log (climb approved at 0.8 own points, the 2.0 kill point not needed) | not read per step |
| 6. Round 3 (B3) | PROGRESS_B3.md (the swept speed and wake table, the catch shot, the first-person eye, the climb sweep); reel/capture/C6/prove_2026-12-07T19-26-39.jsonl (20 walls); research/round3/*.mp4 | not read per step |
| 7. Round 3b and the ship (B4) | PROGRESS_B4.md; research/round3b/ (route_nearmiss, caught_third, pit_caught); reel/capture/C6/prove_2026-12-07T20-11-01.jsonl (23 walls; 51 runs: 28 planted all red, 23 clean all green); the private game's two playtest runs (the final one passed in Chromium and WebKit, three passes each, read back by the lead) | not read per step |
| 8. The comparison captures | reel/capture/C1/TOOL_CARDS.md (the lead); reel/capture/C8/PAIRS.md (the lead) and the seven clips p1 to p5 (first and third person); CAPTURE.md rows C2 to C8 with the command and the record for each clip | not read per step |
| 9. This guide (B5) | proof/ (this folder) | in the total |

## The final prove log, wall by wall (measured on this Mac, clean runs)
| Wall | Plant that must read red | Clean reading |
|---|---|---|
| hands_move_it | float | 0 speed gains without a hand; a hand planted on 100 % of 300 frames |
| leap_up | nopush | rise 1.83 m, lands after 0.97 s |
| climb_wall | nowall | tops WALL A 2.28 s after contact, 4 wall plants, a hand at least 0.67 m above its shoulder |
| slip_face | noslip | gain minus 0.01 m on the polished temple face |
| leap_gap | weak | lands at z 6.06, y 4.13 |
| no_clip | ghosthands | no hand deeper than 2 cm in any collider |
| no_tpose | tpose | no drawn arm more than 45 degrees from the forward-down axis in flight |
| still_caught | idolstill | caught at 6.57 s |
| idol_long_way | straightline | reaches Mo by the stairs, never through a collider |
| route_escape | noshrine | ESCAPED at 16.03 s, y 9.45 |
| replay_hash | jitter | two fresh runs, 15 seconds, hashes equal |
| phone_perf | heavy | median frame 16.7 ms at 390x844 and pixel ratio 2; 67.6 MB (37.8 heap plus 29.9 GPU estimate) against a 128 MB ceiling |
| touch_hud | hudstack | no overlap, in the safe area, upright and turned |
| look_fits | offset | 36 boxes, worst 2.5 cm against 3 cm |
| chase_bites | idolslow | 1.5 s late escapes, 3.0 s late is caught at WALL A (7.63 s), the near miss escapes with 1.17 m to spare, the pit run is caught at 16.73 s |
| fp_arms_in_view | fpwide | mittens in the middle 80 % and lower half on 80 % of flat frames; one hand above mid-frame at each wall plant |
| climb_sweep | nowall, stall | 12 starts, each tops WALL A within 3.0 s, none with a half second under 5 cm gain |
| catch_shot | noshot, oldshot, sideshot, facecover | camera 35 degrees off the Idol's front, vertical FOV 95; the rays to Mo's head and both eyes hit them first on 100 % of the hold's ticks |
| approach_cues | nocues | footsteps at the Idol's stride, a growl at 8 m, a 1.5 Hz vignette inside 6 m |
| idol_clear | camInIdol | the camera never within 1.3 m of the Idol |
| near_miss_seen | nonear | the Idol's head in frame on at least 10 frames before Mo tops the wall |
| wake_beat | nowake | dark eyes asleep; awake 2.7 s after the tap; one growl, one thud, dust |
| idol_look | norim, lifted | dark mossy stone, a gold rim compiled into the shader |

## Where the evidence disagrees, and which we used
- Route time: B2's first record escaped at 15.27 s; the climb fixes of round 3 made it about 0.5 s faster and the record was retimed, so the final record escapes at 16.03 s. The final log's number is used.
- Idol speed and wake: the design said 3.0 m/s and a wake at 1.0 s; B3 swept and chose 5.4 m/s with a 0.9 s wake; B4 moved the wake to 2.7 s from the tap after the lead judged that a phone player would be caught in the first five seconds. The final values are used (5.4 m/s, 2.7 s).
- Wall counts: 13 (B2), 14 with B1's look_fits, 20 (round 3), 23 (round 3b).
- The brief's third-person camera numbers (4.0 m behind, 1.6 m up) were replaced by the lead's after a still showed Mo as a blob: 4.6 m back, 3.0 m up, looking 3.0 m ahead, FOV 62.
- The first-person eye: the lead's first correction (0.25 m behind, 0.15 m up, 12 degrees down) put the mittens in the middle 80 % on 0 % of flat frames when measured; B3 swept the eye and chose 0.6 m behind, 0.8 m up, 46 degrees down on the flat, FOV 90.
- Mo's body: the design asked for Forma; Forma's Mo read as a can, so Mo is Blender's. CREDITS.md says which.

## What these receipts do not show
No per-step meter readings and no checkpoint of the creator's. No person has played it on a phone or heard it. The original's own touch controls and its body numbers could not be found or measured. The reel's own films (the editor's job) are not part of this guide; the captures it will use are listed above.
