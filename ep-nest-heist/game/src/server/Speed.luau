-- Walk speed: the player's speed STAT (trained on the treadmill) times the carry penalty. One writer of Humanoid.WalkSpeed.
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Players = game:GetService("Players")
local NH = ReplicatedStorage:WaitForChild("NestHeist")
local Config = require(NH:WaitForChild("Config"))
local Gate = require(NH:WaitForChild("Gate"))
local Plants = require(script.Parent.Plants)

local Speed = {}

function Speed.stat(player: Player): number
	return player:GetAttribute("Speed") or Config.Walk.Base
end

function Speed.setStat(player: Player, v: number)
	player:SetAttribute("Speed", math.clamp(v, Config.Walk.Base, Config.Walk.Max))
	Speed.refresh(player)
end

-- the planted defect no_penalty makes carrying free
function Speed.carryMult(): number
	if Plants.is("no_penalty") then
		return 1
	end
	return Config.Walk.CarryMult
end

function Speed.refresh(player: Player)
	local char = player.Character
	local hum = char and char:FindFirstChildOfClass("Humanoid")
	if not hum then
		return
	end
	local carrying = (player:GetAttribute("Carrying") or "") ~= ""
	local cfg = if carrying then { Walk = { CarryMult = Speed.carryMult() } } else Config
	hum.WalkSpeed = Gate.effectiveSpeed(cfg, Speed.stat(player), carrying)
end

function Speed.init()
	local function hook(player: Player)
		player:SetAttribute("Speed", Config.Walk.Base)
		player:SetAttribute("Cash", 0)
		player:SetAttribute("Carrying", "")
		player.CharacterAdded:Connect(function()
			task.wait()
			Speed.refresh(player)
		end)
	end
	for _, p in Players:GetPlayers() do
		hook(p)
	end
	Players.PlayerAdded:Connect(hook)
end

return Speed
