-- Sound, on Roblox's Audio API (AudioPlayer -> AudioEmitter, joined by a Wire; the client's AudioListener -> AudioDeviceOutput is in Hud).
-- Five cues, picked with search_asset (free Creator Store audio): ids and creators are in SOURCES.md.
local Debris = game:GetService("Debris")
local Sfx = {}
Sfx.played = {} :: { [string]: number } -- cue -> how many times (a wall reads this)

local CUES = {
	pop = { id = 140323850218372, volume = 1.2, life = 3 }, -- the steal
	alarm = { id = 114715152654808, volume = 0.8, life = 1.6 }, -- RUN: Hootie wakes (cut after 1.5 s)
	bonk = { id = 3765689841, volume = 1.4, life = 3 }, -- the pan / the owl's bonk
	chime = { id = 79679432766240, volume = 1.2, life = 4 }, -- the hatch
	cash = { id = 135483737426662, volume = 0.7, life = 2 }, -- each "+$"
}

function Sfx.play(cue: string, pos: Vector3)
	local c = CUES[cue]
	if not c then
		return
	end
	Sfx.played[cue] = (Sfx.played[cue] or 0) + 1
	local holder = Instance.new("Part")
	holder.Name = "Sfx_" .. cue
	holder.Size = Vector3.new(0.2, 0.2, 0.2)
	holder.Transparency = 1
	holder.Anchored = true
	holder.CanCollide = false
	holder.CanQuery = false
	holder.CanTouch = false
	holder.CFrame = CFrame.new(pos)
	holder:SetAttribute("Deliberate", true)
	local player = Instance.new("AudioPlayer")
	player.Asset = "rbxassetid://" .. c.id
	player.Volume = c.volume
	player.Parent = holder
	local emitter = Instance.new("AudioEmitter")
	emitter.Parent = holder
	local wire = Instance.new("Wire")
	wire.SourceInstance = player
	wire.TargetInstance = emitter
	wire.Parent = holder
	holder.Parent = workspace:FindFirstChild("NestHeist") and workspace.NestHeist:FindFirstChild("Fx") or workspace
	player:Play()
	Debris:AddItem(holder, c.life)
end

return Sfx
