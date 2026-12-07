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
