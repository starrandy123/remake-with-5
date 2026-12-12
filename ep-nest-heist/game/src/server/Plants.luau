-- Planted defects for the walls (REQUIREMENTS.md). Studio only: the probe sets one name; each system asks Plants.is(name) at the one place it
-- would do the right thing. The name is also written to ReplicatedStorage so the client HUD can plant its own (hud_offscreen).
local RunService = game:GetService("RunService")
local ReplicatedStorage = game:GetService("ReplicatedStorage")

local Plants = { active = "" }

function Plants.is(name: string): boolean
	return RunService:IsStudio() and Plants.active == name
end

function Plants.set(name: string)
	Plants.active = name
	ReplicatedStorage:SetAttribute("NestHeistPlant", name)
end

return Plants
