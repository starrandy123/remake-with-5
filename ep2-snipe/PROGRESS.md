# Can I remake this with 5%? Ep 2: SNIPE FOR ANIMALS (Roblox, Marde Studios), every mesh by Forma

His words, 5 Dec: "Lets recreate a viral roblox game with 5% usage and continue that trend and use forma. This will show users how to do it
and we'll have the framework in the description and all." · his pick: "Let's do number 2 for the remake one." (Snipe For Animals) ·
to this session: "You are to handle the roblox clone with 5% usage with instructions from the other claude".
Research (session orgo-u-f1, its own share): scout/2026-12-05_remake5_ep2/ROBLOX_TARGETS.md row 1, TOOL.md (Forma).

## The meter
- 12:28 EST: seven_day 28 (usage_state.json written 12:27). This session (build-session) claimed 5 of the day's 14 (others then held 8.07).
  Session spend by `engine/tools/session_usage.py --session build-session`: 0.05% at 12:28. The on-screen 5% is this session's own spend.

## His yes on downloads (12:35, this session) - exactly these, nothing else
1. npm forma-3d@0.4.5 (WASM, --ignore-scripts, into ep2_snipe/forma/ only; GPL-3.0: its output used, its code never shipped)
2. One OFL display font from google/fonts (Lilita One or Fredoka) for our HUD
3. One gameplay clip of the original (most-viewed found, credited on screen) for the reel's open and the side by side

## Log
- 12:30 reference study agent (Sonnet) started: research/REFERENCE_READ.md + research/frames/ (looking only, no downloads).
- 12:47 Forma proof DONE (Sonnet): forma-3d 0.4.5 installed (no install hooks, no deps), FORMA_NOTES.md, viewer/ + tools/shot.mjs.
  rifle.glb 25 parts ~2K tris all watertight ~50 ms; deer probe 22 parts 760 tris ~46 ms. Orchestrator's read at full size: the rifle
  reads as a chunky stylised game rifle (right register for a Roblox remake); the deer reads as a deer at a glance; the nose ball sits
  under the snout, wrong. `--scene` gives named nodes per part, vertices in world space (legs need a hip Group in three.js).
- 12:40 Reference study DONE: REFERENCE_READ.md + 49 frames. CORRECTION: the hit animal returns as a studded CAPSULE reveal
  ([1 in N] odds rolling, size word, rays), then a pet in the pen paying $/s; there's no floating money per shot. The world is
  studded toy blocks (a good fit for Forma). Best clip V3 iNsXKXD6fW4 1:28-1:34 (Sunny and Melon, 190K); biggest clips 2.2M
  (chDU-ftO6as, Deepx, vertical) and 1M (rCXwcQDtZM4, Foltyn).
- 12:45 DESIGN.md written (orchestrator): "Long Shot Ranch", the 9 s journey, art direction, the Forma asset contract, walls W1-W4,
  marks. Session spend 0.25%.
- 12:47 Builder A (Forma asset pack) and builder B (canyon at the frame-1 camera, film mode, walls) started in parallel.
- 12:55 Builder A DONE round 1: 17 assets, all watertight (LINEUP.png, LINEUP_close.png). Orchestrator's read: tiles/trees/cow/pig/
  fence/arch accepted; the horse reads as a llama (neck vertical, head down); the capsules are smooth rings = a beehive, while the
  reference is a voxel egg. Correction sent: one Forma voxel_brick + a voxel shell map per capsule (instanced; it bursts into its
  bricks at the pop) + the horse rebuilt from yt1_3m20s. DESIGN.md §6 updated.
- 13:00 Builder A round 2 DONE: voxel_brick.glb (78 tris, watertight) + capsule_chick.vox.json (329 cells) / capsule_fox (413).
  Orchestrator's read of LINEUP_capsules.png: ACCEPTED, the capsules read as studded voxel eggs, chick and fox legible (better than
  the rings by a mile). Horse profile: it reads as a horse now, still stiff (the neck box is detached from the head, the mane floats);
  accepted as a background animal: keep the horse farther than 40 m in the film. Builder A closed.
- (times above corrected 13:08 to the clock; earlier marks were estimated wrong)
- 13:08 Builder B round 1 stopped short (it gave up on the heavy lock after 3 min; the lock is held by another session's short ep 1
  film). Its frame-1 side by side (13:02), read by the orchestrator: a CORRIDOR, where the reference is a VALLEY. The walls are vertical
  and close, the blocks are ~3x too big, there are no near arches, trees, rocks or fence, animals crowd the near field (a horse at
  10 m), there are triangles over every animal, the range marker is tiny and far, and there's no far gate. Round 1b corrections sent.
  Camera and metre scale accepted. Session spend 0.4%.
- 13:18 Builder B round 1b: composition now reads as the reference (camera re-solved, arches, trees, fence, two triangles, range
  marker, far gate). W1, W3 and W4 are proven red with plants and then green. W2 is RED on content (sky 0.499 < 0.55, floor 0.614),
  and the bar is held. Orchestrator's read: the walls are horizontal green stripes, which was MY 1b brief's error ("terraces"). The
  reference is a tall brick cliff with a jagged sloping grass cap. Round 1c sent (cliffs, a smaller near tree, a thin-rim big arch, a
  small fence, small rocks, a far gate at 5% width, a bigger COMMON tag).
- 13:19 Builder C (shot, catch, capsule reveal, pen, as new modules + stage.html) started in parallel. Session spend 0.6%.

## 15:53 · his word to go past the day's 14
- The budget guard stopped every tool at the day's 14 (most of it spent by other sessions). Asked: "May this build go past today's 14, up to 3 more points, to finish ep 2?" His answer: "Yes".
- Meter `seven_day` 29 (12:28: 28). This session spent 0.82 of its claimed 5.
- Both builders' reports were lost to the guard. Each was asked to report, or to finish its round first if it was cut short.
- 16:0x · C round 2 in: every payoff file exists (shot/banner/catch/reveal/pen/debris/stage.js, stage.html, r2_reveal_stage.mp4 9 s, 3 side by sides), W3 green. Judged at full size: the beats are right (slash + LUCK ×1, [1 in 3]/BIG), but the WORLD is a stand-in canyon; the rays are hard planks; the capsule is low; the shot streak is invisible; the pen is plain. Sent round 2b: stage imports B's buildWorld (read-only); soft additive rays + glow; capsule raised; cyan beam; pen framed on the cliff with 3 pets and one sign in our own words.
- B round 1d: the near-right cap mass overshot; sky fell to 0.479. Round 1e: a 6-cell grid (left cliff {3.5, 4.25, 5.0} × right lean {0.5, 1.0}); best sky 0.511 / floor 0.671 at left 5.0, lean 0.5, now in config.js; world.1d.js saved. The left height barely moves sky (spread 0.035), so my left-cliff diagnosis was wrong.
- The 0.55 sky bar was picked by hand and never calibrated. Builder D (fresh Sonnet) downloads the approved clip (V3 1:20-1:45, credited) and measures W2 on the original against ITSELF (same-view frames around 1:28), plus ours against the best-matching original frame. The bar holds until that measurement says otherwise; any change goes to the creator with its numbers.
- D: clip downloaded (research/clip/v3_1m20_1m45.mp4, 25 s 1080p, credited in CREDIT.txt + CREDITS.md). W2 calibrated on the original against itself (out/w2_calibration.json/.png, viewed): clean same-view frames f_14/f_15/f_16 (1:27.25-1:27.75) score sky 0.454/0.651/0.883, floor 0.703/0.819/0.911 against yt3_1m28s. The 0.55 bar fails the original's own frame 0.75 s earlier. Ours against them: 0.434/0.729, 0.498/0.728, 0.509/0.719.
- DECISION (orchestrator): W2 v2 compares against the SHOT (1m28s + f_14..16). Bars = the shot's lowest self-scores: sky ≥ 0.45, floor ≥ 0.70. Pass = one frame with both. Floor gets STRICTER (0.60 → 0.70), and the plant must fail on every frame. Sent to D, then the tools beat (tools_beat.mp4, 4 Forma assets: source beside the turning mesh, with eval ms).
- C round 2b in: the payoff now plays in B's canyon (buildWorld imported read-only); soft additive rays; capsule whole; beam visible; pen has 3 pets, single posts and our sign. Watched as a 0.5 s sheet: the journey reads end to end (odds roll 2→3→5→3, BIG, brick burst, pen). Round 2c sent: pen moved behind the spawn (its fence is in every frame from 0 to 7.2 s); 0-2 s = exactly frame 1 with the banner; beam 14 px cyan; pen camera shows the whole sign; labels apart.
- D: W2 v2 in check_ep2 (the shot as reference, bars 0.45/0.70, receipt in the code and in DESIGN §8). --prove: W1-W4 all RED planted / GREEN clean; the W2 plant fails on all 4 frames (sky 0.30-0.37). Clean: f_15 0.498/0.728 and f_16 0.509/0.719 PASS; yt3 0.511/0.671 and f_14 0.434/0.729 fail. ALL FOUR WALLS GREEN.
- D: tools beat filmed (out/tools_beat.mp4, 8 s, 4 assets: source + eval ms + turning mesh). Viewed one frame per asset: accepted.
- D job 3: the vertical up-and-down comparison (compose_compare.sh, original 1:28-1:37 on top, ours below, both to the last frame, labels, the bottom 320 px left for his cut-out). Drafted on the current film; re-run after C's 2c.
- C round 2c accepted (journey opens on frame 1, the pen behind the spawn, a hard cut at 7.2 s). Round 3 sent: live play on index.html (aim, ZOOM, SHOOT, range toast, pen of up to 6, the money HUD; phone buttons; __MOSA_BOOT; Chromium + WebKit; vite build to out/game_dist; play_proof.mjs driving real mouse and touch).
- D: the comparison is aligned (orig_start 7.2167 after the black cut; ours_start 1.2667 so both shots land at 0.88 s); 262 frames, both to their own last frames; viewed: canyon/canyon → shot/shot → dice and LUCK → [1 in 3]/[1 in 3] → egg/pen. Opener: out/opener_original_vertical.mp4 (25 s, own audio, credited). Accepted.
- reel/DESCRIPTION.txt, reel/DM.txt (his format; setup lines read live from notesmosaic.com/developers/mcp), reel/OPEN.md (his keyword, the final usage number, the panel needs his word).
- C round 3 in: playable on index.html (play.js + yard.js): drag aim, ZOOM, SHOOT, LUCK + zone pill, catch, capsule odds roll, size word, brick burst, pen PiP, money; RANGE LIMIT toast past 30 m; pen full at 6; __MOSA_BOOT on the first paint; vite build to out/game_dist (1.1 MB, relative paths). play_proof.mjs: 53 checks pass, Chromium + WebKit, mouse and touch, a planted defect red. Watched play_live.mp4 at 1 fps and the phone still: accepted. Round 3b: no letterbox over the phone buttons upright, crosshair hidden during the reveal, the full --prove re-run.
- C round 3b: no bars on an upright phone (4% turned, 8% desktop), the HUD above the bars, the crosshair hidden from fire to return. check_ep2 --prove: W1-W4 each RED planted / GREEN clean, plain run green; play_proof 65 PASS in Chromium + WebKit on a fresh build. Phone still viewed upright: accepted.
## 16:18 · everything that needs no word from the creator is done
- Meter seven_day 30 (12:28: 28). This build session (with its agents): 1.3 points. The ep 2 research was session research-session (0.82 points in all, GTA research included), so ep 2 ≤ 2.1% of the weekly meter.
- For him: out/opener_original_vertical.mp4 (25 s, credited), out/tools_beat.mp4 (8 s), out/r2_reveal_stage.mp4 (10 s journey), out/play_live.mp4 (12 s real play), out/compare_vertical(.._with_orig_audio).mp4 (8.7 s, aligned), out/game_dist/ (the playable build), reel/DESCRIPTION.txt, reel/DM.txt.
- Owed his word: the comment keyword; publishing the game on NotesMosaic (for the 39a panel shot); the usage line (≈2.1%) going into the comparison label.

## 16:3x · his word: "We need to replicate the actual blast frames too"
- The budget guard stopped tools at the day's 17 (the 3 he cleared). Asked: "May I go past 17 today, up to 1 more point, to replicate the blast frames?" His answer: "Yes".
- Studied clip 7.95-9.95 s at 10 fps (research/blast/s_01..20, 384 px). Fire at clip 8.10. The blast frames:
  - +0.00-0.30: a HARD CUT to a low side camera. The player's avatar fires at the right; a huge irregular white starburst (spikes, white core) covers ~50% of the frame at the left of centre, with dark-navy speed wedges radiating behind it and white streaks flying left. Letterbox bars.
  - +0.30-0.45: a whip pan left following the shot; the burst falls back to the top right; a white-blue bullet streak at the left.
  - +0.45-0.75: a big spinning VORTEX crescent at the left of centre (navy rim, white streaky claws inside, ~45% of the frame's height), with "Luck ×1" big in the centre, shrinking to the top centre by +0.75.
  - +0.85-1.80: a white DIE tumbles in the vortex's centre and lands, with "×1" popping above it.
- 2nd stop at the day's 18; his word "Go" (up to 1 more point). C round 4 in: rancher.forma + die.forma (W1 now 17 glbs), the blast/whip/vortex/die sequence in stage + play, blast_sbs.png, the re-films, the comparison (ours_start 1.3167), --prove and play_proof (65) green. Read blast_sbs at full size: the TIMING matches the original beat for beat. The LOOKS don't: the shooter is tiny (the original's fills the right half), the burst is a clean geometric star (the original's is an overexposed soft bloom with ragged spikes and a few navy slashes), the vortex is a crisp pinwheel (the original's is a smeared spin-blur crescent), and the die is too big. Round 4b sent.
- C round 4b in: shooter close (fills the right half), soft bloom burst with ragged spikes and navy slashes, die at 4%: these read like the original. The vortex is still a clean white C ring (and WebKit lost the blur). Round 4c: a smeared claw vortex in mixed tones with a baked JS blur (the same in WebKit), plus a denser burst core.
- C round 4c in: the vortex is a smeared claw crescent in white/grey/navy, blurred in JS at init (the same in WebKit); the burst core is denser. Read at full size: it reads like the original. Walls --prove and play_proof (65) green; the films and the comparison are remade (ours_start 1.3167). The blast job is DONE.

## 5 Dec ~20:30 · REEL BUILT (the cutter): out/2026-12-05/snipe5/SNIPE5.mp4 (29.5 s), phone copy out/2026-12-05/snipe5/phone/SNIPE5.mp4 (15.7 MB)
- Take map cut of IMG_1175 (hook = the run at 244.87-247.83 s, first). Cut points by hand, said: T03 in 47.600 (map's 47.488 keeps the tail of "source,"), T07 out 195.205 (breath band); reasons in takes/picks.json mark_reason.
- Every original clip is cropped 1920x900 at y 90 (the source's letterbox strip); the hook before 8.1 s is uncropped (its banner).
- reel_checks pre 0 red; post: every check exit 0 on the last build (the "RED: n" line in checks.status is a cumulative counter). smooth_check runs on canyon and forma_code (ours); the originals', the comparison's and his phone recording's hitches are the sources' own cuts and effects.
- Owed: his word on T09's "plugin" (heard alone as "Click it"; lost_word_resolved.json), the comment keyword, the game's publication; the chat panel shown is ep 1's Rig at Night (his recording).

## 5 Dec · game live on the account: "Long Shot Ranch: remade with 5%"
- Game <id> (commit the published commit), share https://notesmosaic.com/sim/E5m_TDmc9oGvvPnW, launched + published + listed (join_mode copy), thumbnail = a playtest frame. Bundle 376 KB (out/lsr_bundle, out/lsr.zip), rights.json + licences (three.js MIT, Lilita One OFL, Forma output, GPL tool).
- playtest + certify: chromium PASS, webkit PASS (desktop/phone portrait/phone landscape, 60-71 fps, 46-51 MB phone). Plays in the claude.ai panel with fetch() of its .glb files (no inlining needed).
- Chat: a private chat link (tab left open). Proof: out/lsr_chat_panel_proof.jpg.
