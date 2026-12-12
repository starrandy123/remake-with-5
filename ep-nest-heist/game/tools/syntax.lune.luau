-- Compiles every .luau under src/ and tests/ with lune's Luau compiler: a syntax check for modules lune cannot run (they need Roblox services).
local fs = require("@lune/fs")
local luau = require("@lune/luau")
local process = require("@lune/process")
local bad = 0
local n = 0
local function walk(dir: string)
	for _, name in fs.readDir(dir) do
		local path = dir .. "/" .. name
		if fs.isDir(path) then
			walk(path)
		elseif name:match("%.luau$") then
			n += 1
			local ok, err = pcall(luau.compile, fs.readFile(path))
			if not ok then
				bad += 1
				print("SYNTAX ERROR " .. path .. ": " .. tostring(err))
			end
		end
	end
end
walk("src")
walk("tests")
print(`compiled {n} files, {bad} with errors`)
if bad > 0 then
	process.exit(1)
end
