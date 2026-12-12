-- The frying pan: a Tool (slot 1) the player swings by click/tap (a RemoteEvent from the client), a 7-stud hit that flops the target and drops its egg.
-- Scrambles swings the same function. The swing is the SwingDeg attribute tweened (ArmPose offsets the shoulder joint) (or a generated animation when Config.Pan.SwingAnimationId is set).
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Players = game:GetService("Players")
local TweenService = game:GetService("TweenService")
local Config = require(ReplicatedStorage:WaitForChild("NestHeist"):WaitForChild("Config"))
local ArmPose = require(ReplicatedStorage:WaitForChild("NestHeist"):WaitForChild("ArmPose"))
local Util = require(script.Parent.Util)
local Flop = require(script.Parent.Flop)
local Egg = require(script.Parent.Egg)

local Pan = {}
Pan.hits = {} :: { { attacker: string, victim: string, clock: number } }

function Pan.makeTool(): Tool
	local tool = Instance.new("Tool")
	tool.Name = "Pan"
	tool.ToolTip = "Click to swing"
	tool.CanBeDropped = false
	tool.RequiresHandle = true
	local tmpl = workspace.NestHeist.Art.Pan
	-- clone the WHOLE template, then move its children: cloning child by child left each WeldConstraint pointing at the template's anchored
	-- parts at y=-100, and equipping the pan dragged the player under the map (found by the player's walk, R3, 11 Dec)
	local whole = tmpl:Clone()
	for _, c in whole:GetChildren() do
		if c:IsA("BasePart") then
			c.Anchored = false
			c.Massless = true
			c.CanCollide = false
		end
		c.Parent = tool
	end
	whole:Destroy()
	tool.GripForward = Vector3.new(0, 0, -1)
	tool.GripUp = Vector3.new(0, 1, 0)
	tool.GripPos = Vector3.new(0, 0, 1.2)
	return tool
end

local function swingMotion(char: Model)
	if not Players:GetPlayerFromCharacter(char) then
		ArmPose.hook(char)
	end
	local nv = Instance.new("NumberValue")
	nv.Changed:Connect(function(v)
		char:SetAttribute("SwingDeg", v)
	end)
	local up = TweenService:Create(nv, TweenInfo.new(0.12, Enum.EasingStyle.Quad), { Value = 170 })
	local down = TweenService:Create(nv, TweenInfo.new(0.1, Enum.EasingStyle.Quad, Enum.EasingDirection.In), { Value = 30 })
	local back = TweenService:Create(nv, TweenInfo.new(0.25, Enum.EasingStyle.Quad), { Value = 0 })
	up:Play()
	up.Completed:Wait()
	down:Play()
	down.Completed:Wait()
	back:Play()
	back.Completed:Wait()
	char:SetAttribute("SwingDeg", 0)
	nv:Destroy()
end

local function playGenerated(char: Model): boolean
	if Config.Pan.SwingAnimationId == "" then
		return false
	end
	local hum = Util.humanoid(char)
	local animator = hum and hum:FindFirstChildOfClass("Animator")
	if not animator then
		return false
	end
	local a = Instance.new("Animation")
	a.AnimationId = Config.Pan.SwingAnimationId
	local track = animator:LoadAnimation(a)
	track.Looped = false -- the generated clip arrives looping (measured: it swung forever until set)
	track.Priority = Enum.AnimationPriority.Action4 -- over the stock walk/idle (filmed 11 Dec on Scrambles: wind-up overhead, down in an arc)
	track:Play(0.05, 1, 3) -- the clip is 1.97 s: at 3x the blow lands about 0.3 s in
	return true
end

-- who is in reach of this attacker (3D distance root to root, a generous front cone)
function Pan.victims(attacker: Model, range: number): { Model }
	local root = Util.root(attacker)
	local out = {}
	if not root then
		return out
	end
	Util.eachCharacter(function(c)
		if c ~= attacker and Util.alive(c) then
			local r = Util.root(c) :: BasePart
			local d = r.Position - root.Position
			if d.Magnitude <= range and (d.Magnitude < 1 or root.CFrame.LookVector:Dot(d.Unit) > -0.3) then
				table.insert(out, c)
			end
		end
	end)
	return out
end

-- the blow lands now; returns who it flopped
function Pan.strike(attacker: Model, range: number?): { Model }
	local root = Util.root(attacker)
	local flopped = {}
	if not root then
		return flopped
	end
	for _, v in Pan.victims(attacker, range or Config.Pan.Range) do
		local vr = Util.root(v) :: BasePart
		if not Util.isSafe(vr.Position) then
			if Flop.apply(v, root.Position, { source = "pan", duration = Config.Pan.FlopTime, fling = Config.Pan.Fling }) then
				table.insert(flopped, v)
				table.insert(Pan.hits, { attacker = attacker.Name, victim = v.Name, clock = os.clock() })
			end
		end
	end
	return flopped
end

-- swing: cooldown, animation, then the blow 0.12 s in (the hand is overhead and coming down)
function Pan.swing(attacker: Model, range: number?, cooldown: number?): boolean
	local last = attacker:GetAttribute("PanSwungAt") or -100
	if os.clock() - last < (cooldown or Config.Pan.Cooldown) then
		return false
	end
	attacker:SetAttribute("PanSwungAt", os.clock())
	attacker:SetAttribute("PanSwings", (attacker:GetAttribute("PanSwings") or 0) + 1)
	task.spawn(function()
		if not playGenerated(attacker) then
			swingMotion(attacker)
		end
	end)
	task.delay(if Config.Pan.SwingAnimationId ~= "" then 0.3 else 0.12, function()
		Pan.strike(attacker, range)
	end)
	return true
end

function Pan.init()
	local function give(player: Player)
		local function onChar()
			local bp = player:WaitForChild("Backpack")
			if not bp:FindFirstChild("Pan") and not (player.Character and player.Character:FindFirstChild("Pan")) then
				Pan.makeTool().Parent = bp
			end
		end
		player.CharacterAdded:Connect(onChar)
		if player.Character then
			task.spawn(onChar)
		end
	end
	for _, p in Players:GetPlayers() do
		give(p)
	end
	Players.PlayerAdded:Connect(give)
	Util.remotes().PanSwing.OnServerEvent:Connect(function(player)
		local char = player.Character
		if char and Util.alive(char) and char:FindFirstChild("Pan") and not Egg.carried[char] and not Flop.isFlopped(char) then
			Pan.swing(char)
		end
	end)
end

return Pan
