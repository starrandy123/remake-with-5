-- ONE-STEP PUSH. Paste into Studio via execute_luau (datamodel_type Edit, play stopped).
-- Needs `bash game/tools/serve_and_manifest.sh` running (serves game/ on http://127.0.0.1:8765; HTTP is allowed in Edit, refused in play).
-- Pushes every src file in manifest.json into its service/folder as the right Script/LocalScript/ModuleScript, and stashes the wall
-- sources as ModuleScripts ServerStorage.mod_walls / mod_walls_phone (their print goes to _G.NH_LINES). Idempotent.
-- Lighting.Technology can be neither read nor set from execute_luau: set Future by hand once (Studio > Lighting properties).
local Http = game:GetService("HttpService")
local base = "http://127.0.0.1:8765/"
local manifest = Http:JSONDecode(Http:GetAsync(base .. "manifest.json"))
local function resolve(svc)
	local cur = game
	for part in string.gmatch(svc, "[^/]+") do
		cur = (cur == game and game:GetService(part)) or cur:FindFirstChild(part) or error("no " .. part)
	end
	return cur
end
local n = 0
for _, e in manifest do
	local svc = resolve(e.service)
	local folder = svc:FindFirstChild(e.folder)
	if not folder then folder = Instance.new("Folder"); folder.Name = e.folder; folder.Parent = svc end
	local s = folder:FindFirstChild(e.name)
	if s and s.ClassName ~= e.class then s:Destroy(); s = nil end
	if not s then s = Instance.new(e.class); s.Name = e.name; s.Parent = folder end
	s.Source = Http:GetAsync(base .. e.file)
	n += 1
end
local SS = game:GetService("ServerStorage")
for _, w in { "walls", "walls_phone" } do
	local m = SS:FindFirstChild("mod_" .. w) or Instance.new("ModuleScript")
	m.Name = "mod_" .. w
	m.Source = "local print = function(...) table.insert(_G.NH_LINES, table.concat({...}, ' ')) end\n" .. Http:GetAsync(base .. "tests/" .. w .. ".luau") .. "\nreturn true"
	m.Parent = SS
end
return "pushed " .. n

--[[ RUN THE WALLS (execute_luau, datamodel_type Server, while playing; wait ~4 s after start):
task.wait(4)
_G.NH_LINES = {}
local ok, e = pcall(require, game.ServerStorage.mod_walls)
return tostring(ok) .. " " .. tostring(e) .. "\n" .. table.concat(_G.NH_LINES, "\n")
For a single wall or phone_prep: edit the MODE line in mod_walls' Source first (Edit mode).
]]
