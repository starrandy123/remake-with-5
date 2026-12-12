# NEST HEIST: Steal An Egg's mechanics, built in Roblox Studio by Claude Code

Unofficial, mechanics-only remake of the loop of the Roblox game "Steal An Egg". It is not affiliated with or endorsed by that game's makers or by Roblox, and no assets, names, UI art or sounds of the original are used. Claude Code built it inside Roblox Studio through Studio's own MCP server, in about two percent of one week's Claude usage meter (build session plus research; filming and editing are on top).

The loop: run the treadmill to get fast, sneak down the lane to a nest guarded by a sleeping owl (Hootie), hold E to steal the golden egg, RUN before he wakes, get it home to a pen, hatch it into a pet that pays cash every second. A scripted rival (Scrambles) can bonk you with a pan and take the egg; you have a short window to grab it back.

## Play it (quickest way)

1. Install Roblox Studio and sign in.
2. Open `NestHeist.rbxl` (this folder) in Studio. Do not run it through other converters: it is a byte copy of the saved place and a round trip through lune loses data.
3. The owl, eggs and nests are generated assets that will probably not load from our account: make your own first with the prompt in `PROMPTS.md`.
4. Press Play. Walk with W/A/S/D, hold E on a prompt, press 1 for the pan.
5. Optional: Explorer > Lighting > Properties > Technology > Future (not set in the file, see limits).

## Connect Claude Code to Roblox Studio's MCP

Steps from Roblox's official page, https://create.roblox.com/docs/studio/mcp (read 11 Dec 2026; check the page, it changes):

1. Install the latest Roblox Studio and Claude Code (Claude Code must be installed before Studio is restarted, or it will not be listed).
2. In Studio open **Assistant > ... > Manage MCP Servers** and turn on **Enable Studio as MCP server**. A green indicator with the number of connected clients confirms it.
3. Quick connect: **Assistant Settings > MCP Servers**, expand **Quick connect**, turn on **Claude Code**.
4. Manual config instead (stdio, local). macOS server entry: `{"mcpServers":{"Roblox_Studio":{"command":"/Applications/RobloxStudio.app/Contents/MacOS/StudioMCP"}}}`. Windows: command `cmd.exe`, args `["/c", "%LOCALAPPDATA%\\Roblox\\mcp.bat"]`. The page gives no `claude mcp add` line; adding the same command through Claude Code's own MCP settings is the equivalent.
5. Restart the client, open your place in Studio, and ask Claude to read Workspace to verify.

MCP clients can read and modify any place you can open in Studio: connect only clients you trust. Roblox's page on building with a coding agent: https://create.roblox.com/docs/ai/coding-harness

## What each Studio tool gave (measured, 11 Dec 2026, wall clock +-3 s)

| Tool | Made | Seconds | Used? |
|---|---|---|---|
| generate_mesh | speckled egg | 44 | yes, recoloured per rarity |
| generate_mesh | straw nest | ~60 | yes, with a simple collider |
| generate_mesh | owl (the guard) | 54 | yes, best result |
| generate_mesh | frying pan | 47 | rejected, rebuilt from parts |
| generate_mesh | golden chick | 55 | rejected, rebuilt from parts |
| generate_procedural_model | picket fence | 66 | yes, cloned along the yard |
| generate_procedural_model | treadmill with screen | 142 | yes, belt and screen scripted by us |
| generate_material | straw (4 variants) | 17 | not relied on: showed flat grey in the viewport |
| generate_scene | farm yard | 97 and 78 | failed both tries ("Layout generation failed: Failed to generate scene."), yard built in code |
| generate_animation | pan swing, 2 s | 27 | yes, played at 3x |
| generate_animation | run loop | under 30 | generated, not needed |
| character_navigation | walk 40 studs | 8 | used for tests |

Scripts: all Luau was written by Claude through script and execute_luau tools and tested while Studio plays: 14 server walls plus a phone wall, each passing clean and failing red with a planted defect (`game/tests/`).

## Honest limits

- `generate_scene` failed twice; the yard is code.
- The generated pan and chick were rejected (a tiny two-handled pot; a brown block) and rebuilt from parts.
- One guard and one scripted rival. Real players stealing from each other (multiplayer) is NOT proven.
- Lighting is not set to Future in the file; set it by hand for depth.
- `generate_mesh` and `generate_animation` save their assets to the logged-in Roblox account (the swing clip's id is in `game/src/shared/Config.luau`); the owl, egg, nest and pan-swing assets belong to the original builder's account. Fetched signed out on 11 Dec 2026, Roblox refused them (403), so expect them to be missing in your copy until you make your own (PROMPTS.md has the exact prompts). The yard, fence, treadmill, rival and all the game code are in the file itself.
- Billboards (name tags, "z z z", "+$") did not show in the MCP's own screen_capture or video; they did show in a screen recording of the Studio window.
- Sounds are community audio played by asset id (credited in `game/SOURCES.md`); not heard by ear during the build, and licences not read per asset.
- A real touch hold on the prompt was not injected; the phone layout was checked in Studio's device emulator (portrait and landscape) by a wall.
- The fence has gaps between its sections, closed with invisible walls.

## Files

- `NestHeist.rbxl`: the place (byte copy; 33 scripts, 22 of them our game and tests).
- `game/`: Luau source (`src/`), tests (`tests/`), tools, Rojo `default.project.json`, `SOURCES.md` (every system's documentation source and every audio asset by id).
- `PROMPTS.md`: the generator prompts, word for word, and a distilled build guide.
