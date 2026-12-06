# TOOLS

Licences were read from the repos or from the build's own `out/lsr_bundle/licenses/` and `rights.json`. Anything not read there is marked.

| Tool | Link | Licence | What it did in ep 2 | Shipped in the game? |
|---|---|---|---|---|
| Forma (npm `forma-3d` 0.4.5, WASM, pinned, installed with `--ignore-scripts`) | https://github.com/wrong-nebula/forma | GPL-3.0-or-later | Wrote every mesh as text (22 `.forma` files in `forma/assets/`, 17-18 `.glb` shipped). Run only as a tool. | Its output meshes only. None of its code. |
| three.js 0.187.0 | https://github.com/mrdoob/three.js | MIT | The renderer and GLTFLoader. | Yes (bundled) |
| vite 6.4.6 | https://vite.dev | MIT (not re-read here: from the project's package record, not verified this session) | Dev server and production build. | Build tool only |
| Lilita One (font) | https://github.com/google/fonts/tree/main/ofl/lilitaone | OFL-1.1 | The HUD font. | Yes |
| Playwright (Chromium and WebKit) | https://playwright.dev | Apache-2.0 (not re-verified this session) | Frame-stepped film capture, side-by-sides, `play_proof.mjs` (real mouse and touch). | No |
| Claude Code, Sonnet agents, an Opus-class orchestrator | https://claude.com/claude-code | commercial | The orchestrator wrote DESIGN.md, the briefs and the corrections; Sonnet agents built. The caption says "Opus 5.5 xhigh leading sonnet agents"; the transcripts' model field was not checked in this pass. | No |
| NotesMosaic MCP connector | https://notesmosaic.com/mcp | service (the owner's product) | Bundle upload, playtest on Chromium and WebKit, certify, publish, play inside claude.ai. | Hosts it |
| `session_usage.py` | `<workspace>/engine/tools/session_usage.py` (local, ours) | ours | Turns a session's transcript cost into a percent of the weekly meter. | No |
| ccusage (optional, for users) | https://github.com/ryoppippi/ccusage | MIT | Reads local usage data of coding-agent CLIs; daily/session reports. Not used in ep 2. | No |

Clip credit: the footage of the original is "Sunny and Melon" (youtube.com/watch?v=iNsXKXD6fW4), credited on screen; the original game is Snipe For Animals by Marde Studios. Nothing of the original (assets, code, sounds, text) is in the game (`rights.json` in the bundle).

Forma and the GPL: we ran Forma and shipped the meshes it produced. We did not copy, link or ship its code. Whether GPL covers a tool's output is a legal question this pack does not settle; the claim here is only the factual one above.
