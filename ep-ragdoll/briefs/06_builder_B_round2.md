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
