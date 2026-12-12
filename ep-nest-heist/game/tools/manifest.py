#!/usr/bin/env python3
# Writes game/manifest.json: every src .luau mapped to a Studio path + class per default.project.json (src/shared -> ReplicatedStorage.NestHeist, src/server -> ServerScriptService.NestHeist, src/client -> StarterPlayer.StarterPlayerScripts.NestHeist).
import json, os
root = os.path.join(os.path.dirname(__file__), "..")
maps = {"shared": "ReplicatedStorage", "server": "ServerScriptService", "client": "StarterPlayer/StarterPlayerScripts"}
out = []
for d, svc in maps.items():
    for f in sorted(os.listdir(os.path.join(root, "src", d))):
        if not f.endswith(".luau"): continue
        n = f[:-5]
        cls, name = "ModuleScript", n
        if n.endswith(".server"): cls, name = "Script", n[:-7]
        elif n.endswith(".client"): cls, name = "LocalScript", n[:-7]
        out.append({"file": f"src/{d}/{f}", "service": svc, "folder": "NestHeist", "name": name, "class": cls})
json.dump(out, open(os.path.join(root, "manifest.json"), "w"), indent=1)
print(len(out))
