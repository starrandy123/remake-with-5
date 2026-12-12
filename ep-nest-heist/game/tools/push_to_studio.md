# Pushing game/ into the open Studio place (one step)

Studio: the local scratch place `NestHeistProbe.rbxl` (list_roblox_studios first). The files on disk are the source of truth.

1. `cd game && python3 tools/manifest.py && (nohup python3 -m http.server 8765 --bind 127.0.0.1 >/tmp/hs.log 2>&1 &)`
   (or `bash tools/serve_and_manifest.sh`). `manifest.json` maps every `src/**/*.luau` to its service/folder/class (the same map as default.project.json).
2. Play must be STOPPED. In Studio (execute_luau, datamodel_type Edit) run: `return require(game.ServerStorage.PushNestHeist:Clone())()`
   (the `:Clone()` matters: a required ModuleScript is cached). It GETs the manifest and every file over HttpService (allowed in Edit, refused in play), sets each
   Script/LocalScript/ModuleScript Source, and builds `ServerStorage.mod_walls` and `ReplicatedStorage.mod_walls_phone` (their `print` goes to `_G.NH_LINES`).
   If `PushNestHeist` is missing from a fresh place, create a ModuleScript with that name in ServerStorage whose body is `tools/push_to_studio.luau`
   wrapped as `return function() ... end`.
3. start_stop_play true; wait ~5 s.
4. Walls 1-12 (execute_luau, Server): `_G.NH_LINES = {}; pcall(require, game.ServerStorage.mod_walls:Clone())`, then decode `_G.NH_LINES` (one JSON line per run:
   clean, then planted). Wall 13: Server `P("plant",""); P("reset"); P("hush","1"); P("steal","Golden")` through `ServerStorage.NestHeistProbe:Invoke`,
   then Client `require(game.ReplicatedStorage.mod_walls_phone:Clone())`; planted: Server `Invoke("plant","hud_offscreen")` and run it again.
5. Cameras for captures: a client RenderStep bound after Camera priority that sets CameraType Scriptable and CFrame from `_G.NH_CAM` (see PROGRESS r2).
Traps: `loadstring`/HTTP are refused in play; `Lighting.Technology` can be neither read nor set from execute_luau (set Future by hand once);
the game's generated assets live in `ServerStorage.Assets` (Egg, EggMint, EggGolden, Nest, Owl, Fence, Treadmill, Pan, Chick, StrawMatBlock, RigR15).
