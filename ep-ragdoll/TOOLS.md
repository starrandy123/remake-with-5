# TOOLS

Versions and licences are read from the game's own `vendor/*/STACK.lock.json`, `rights.json` and `importmap.json`, from `research/BASE_DEMOS.md`, and from the tools run on this Mac on 6 Dec 2026. Anything not read there is marked.

| Tool | Version | Link | Licence | What it did in ep 3 | In the game? |
|---|---|---|---|---|---|
| Jolt Physics, via JoltPhysics.js (`jolt-physics`, wasm-compat build, memory set to 32 MB) | 1.1.1 (sha512 in `STACK.lock.json`, working copy only) | https://github.com/jrouwe/JoltPhysics.js | MIT (Jorrit Rouwe) | The rigid bodies and joints of the dummy (the ragdoll made at the kick), the stairs, the traps. | Yes (vendored) |
| three.js | 0.187.0 | https://github.com/mrdoob/three.js | MIT | Renderer, the bone skeleton, the scene. | Yes (vendored) |
| postprocessing (pmndrs) | 6.39.6 | https://github.com/pmndrs/postprocessing | Zlib | Bloom and the finishing passes. | Yes (vendored) |
| ZzFX | 1.4.0 | https://github.com/KilledByAPixel/ZzFX | MIT | The sounds. | Yes (vendored) |
| Lilita One (font; the font file is left out of the public copy) | file as shipped | https://github.com/google/fonts/tree/main/ofl/lilitaone | OFL-1.1 (`assets/fonts/OFL.txt`) | HUD text. | Yes |
| JoltPhysics.js Examples (rig demos) | repo commit `[redacted: id]` (21 Nov 2026); demos use `jolt-physics` 1.1.2 | https://github.com/jrouwe/JoltPhysics.js | MIT | The base the lead studied (kinematic rig, create rig, powered rig). Run once, filmed, read. Their code is a reference; the game's ragdoll is its own file. | No |
| proven-stack (`[redacted: path]`, ours) | commit `701409e` | https://github.com/starthe creator123/proven-stack | MIT | The vendoring, the pinned libraries and their licence files, the static server and film helpers the tools import. | The vendored copies only |
| Playwright (Chromium and WebKit) | 1.64.1 (the copy in proven-stack) | https://playwright.dev | Apache-2.0 (not re-read this pass) | Runs the walls in both browsers, frame-stepped filming, the stills. | No |
| ffmpeg | 9.0.2 | ffmpeg.org (not linked) | LGPL/GPL depending on build (not checked for this build) | Turns captured frames into the mp4 films and the stacked side-by-side. | No |
| yt-dlp | 2026.08.19 | https://github.com/yt-dlp/yt-dlp | Unlicense | Downloaded ONE credited 18-second window of the original's footage (brief 07), on the creator's yes. The clip is in the reel's comparison only; it is not in the game or in this repo. | No |
| Claude Code; the lead on Opus 5.5, the builders on Sonnet 5.5 | model ids read from the transcripts: `claude-opus-5-5` (all 158 assistant turns of the lead), `claude-sonnet-5-5` (all 1,199 assistant turns of the 12 agents) | https://claude.com/claude-code | commercial | The Opus lead wrote DESIGN.md, the briefs and the corrections; Sonnet agents built, filmed and checked. | No |
| `session_usage.py` | ours | local | ours | Turns a session's transcript cost into a percent of the weekly meter (see RECEIPTS.md). | No |
| NotesMosaic connector | n/a | https://notesmosaic.com | service (the creator's own product) | Playtest, certify and hosting, when the game is shipped (brief 11; the verdicts are in RECEIPTS.md only if they were recorded). | Hosts it |

`rights.json` in the game folder lists the four vendored libraries with these licences. The vendored licence texts are in `game/vendor/*/LICENSE.txt` in both copies. The published episode folder leaves the libraries' code out: it keeps `vendor/importmap.json` and the licence texts, and the versions are in the table above. The sha512 sums are in the working copy's `STACK.lock.json` files (they are left out of the public copy because the repo's scrub tool flags long hashes); `npm view <name>@<version> dist.integrity` gives the same sum.

## Credits
- The original game: **Realistic Ragdoll Traps** by Complex Fun Studios on Roblox (created 12 Nov 2026 per its page, read 6 Dec 2026). Nothing of it (assets, code, sounds, text, look) is in our game; we took the idea of the loop and one machine's feel.
- The footage: Bonko, YouTube `t4LFPhESE-0`, 2:45 to 3:03, "I Used BRUTAL MACHINES To TORTURE INNOCENT Ragdolls", 821,876 views when read on 6 Dec 2026. Credited on screen in the reel.
