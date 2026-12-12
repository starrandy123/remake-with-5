-- The flop: PlatformStand for FlopTime plus a fling (Humanoid.PlatformStand + AssemblyLinearVelocity, as DESIGN section 7), "CLANG!" pop,
-- and the carried egg drops (unless the caller returns it itself).
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Players = game:GetService("Players")
local Config = require(ReplicatedStorage:WaitForChild("NestHeist"):WaitForChild("Config"))
local Util = require(script.Parent.Util)
local Egg = require(script.Parent.Egg)
local Plants = require(script.Parent.Plants)

local Flop = {}

function Flop.isFlopped(char: Model): boolean
	return (char:GetAttribute("FlopUntil") or 0) > os.clock()
end

-- opts: duration, fling (studs), keepEgg (do not drop: the caller sends it home), word (pop text), source ("pan"|"hootie"|"rival")
function Flop.apply(char: Model, fromPos: Vector3, opts: any): boolean
	local hum, root = Util.humanoid(char), Util.root(char)
	if not hum or not root or hum.Health <= 0 or Flop.isFlopped(char) then
		return false
	end
	local dur = opts.duration or Config.Pan.FlopTime
	char:SetAttribute("FlopUntil", os.clock() + dur)
	local skipDrop = opts.keepEgg or (opts.source == "pan" and Plants.is("pan_no_drop"))
	if not skipDrop then
		Egg.dropFrom(char, true)
	end
	local player = Players:GetPlayerFromCharacter(char)
	if player then
		pcall(function()
			root:SetNetworkOwner(nil) -- the server throws the body; the owner is handed back after
		end)
	end
	hum.PlatformStand = true
	local away = (root.Position - fromPos) * Vector3.new(1, 0, 1)
	away = if away.Magnitude > 0.01 then away.Unit else root.CFrame.LookVector * -1
	local vy = 45
	local air = 2 * vy / workspace.Gravity
	root.AssemblyLinearVelocity = away * ((opts.fling or Config.Pan.Fling) / air) + Vector3.new(0, vy, 0)
	root.AssemblyAngularVelocity = Vector3.new(math.random(-6, 6), 0, math.random(-6, 6))
	Util.pop(root.Position + Vector3.new(0, 3, 0), opts.word or "CLANG!", Color3.fromRGB(255, 220, 60), 40, 0.9)
	task.delay(dur, function()
		if hum.Parent then
			hum.PlatformStand = false
			hum:ChangeState(Enum.HumanoidStateType.GettingUp)
		end
		if player and root.Parent then
			pcall(function()
				root:SetNetworkOwner(player)
			end)
		end
	end)
	return true
end

return Flop
