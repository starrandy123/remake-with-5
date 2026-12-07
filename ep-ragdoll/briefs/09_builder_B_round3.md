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
