# REPRODUCE: run it, check it, film it

Everything here was run on one Mac (Apple GPU), 6 Dec 2026. Nobody else has followed this yet.

## What you need
- Node 18+, and a folder with Playwright (Chromium and WebKit installed). Ours is `proven-stack` (https://github.com/starthe creator123/proven-stack), which also holds `tools/serve.mjs`. Set `PROVEN_STACK=<path to that folder>`: the film tools and `tests/walls.mjs` both read Playwright from `<PROVEN_STACK>/node_modules`.
- The game's libraries. Run `sh game/fetch_vendor.sh` once (needs npm, curl, shasum): it downloads three 0.187.0, jolt-physics 1.1.1, postprocessing 6.39.6, zzfx 1.4.0 and the Lilita One font (OFL-1.1), each checked against a recorded SHA-256. The folder keeps only their licences. The stock Jolt build has 128 MB of WebAssembly memory; the original ran a copy fixed at 32 MB for phones, which is not in this repo.
- ffmpeg for the films.

## 1. Run the game
After `sh game/fetch_vendor.sh`, serve the `game/` folder on localhost: `cd game && python3 -m http.server 8080`, then open port 8080 of this machine in a browser and open `index.html`. Press the big red button. Query switches: `?seed=N` (a seeded run), `?plain=1&manual=1` (the walls' mode), `?film=1` (the film tool's mode: no real-time loop, the tool steps exact 1/60 frames).

## 2. Run the walls
```
cd game
node tests/walls.mjs                    # clean: every wall must be GREEN
node tests/walls.mjs --prove            # each plant must turn its wall RED, then clean must be GREEN
node tests/walls.mjs --browsers webkit  # one browser
```
What each wall checks, and the plant that must turn it red (from `DESIGN.md` section 8 and the output in RECEIPTS.md):
| Wall | Checks | Plant (query) |
|---|---|---|
| W1 the switch | no dummy bodies before the press and the bones move; 11 dynamic bodies and 10 constraints right after the kick; elbow and knee change by more than 15 deg in 0.5 s (limp) | `?plant=stiff` |
| W2 the limits hold | no joint over its limit by more than 8 deg, no anchor drifts more than 3 cm | `?plant=nolimits` |
| W3 the gauntlet | over seeded runs: traps hit the dummy often enough, it comes to rest, it gets off the stairs | `?plant=notraps` |
| W4 no tunnelling | no part centre inside a step, rail or trap by more than 5 cm | `?plant=thin` |
| W5 boot and hands | `__MOSA_BOOT.ok`, a touch tap on the red button starts a run, no requests outside the page's folder | `?plant=unbound` |
| W6 frame | median fps over a run (bar 50 red; 59.9 measured) | none: a measurement |
| W7 stairs, not ice | share of stair time the pelvis is faster than 6 m/s stays under 0.35 | `?plant=skate` |

## 3. Film it
```
cd game
node tools/film.mjs --seconds 10 --fps 30 --w 1900 --h 2136 --query "seed=9" --out out/film.mp4
```
The tool opens headed Chromium on the Mac's GPU, holds the page's clock, steps two game steps per film frame, saves PNG frames and has ffmpeg make the mp4 (options at the top of `tools/film.mjs`: `--shot`, `--events`, `--frames-only`). Solo beats were shot at 1900x2136, the comparison half at 1900x1068, to match the reel's layout.

## 4. The order we worked in (and what each step cost, RECEIPTS.md)
1. Look at the original, download nothing (brief 01) and run the base's demos once (brief 02).
2. Design before any builder (DESIGN.md): the experience in a sentence, the journey, the art, the sources, the walls and the bar.
3. Two builders in parallel (briefs 03 and 04): body, ragdoll and walls; look, sound, HUD, camera and the film tool.
4. Read the result at full size beside the original's frames, write the corrections (CORRECTIONS.md), send them as the next round's briefs (05, 06, 08, 09, 10). Fresh builders per round were cheaper than resuming long contexts.
5. One credited clip of the original, on the owner's yes (brief 07). Ship and compare (brief 11).

## Known limits
Single run, single machine; the starter in PROMPTS.md Part B is untested; the playtest verdicts are not yet in RECEIPTS.md; the published copy omits the vendored library code, the font and the films.
