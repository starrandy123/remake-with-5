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
