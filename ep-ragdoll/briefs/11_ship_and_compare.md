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
