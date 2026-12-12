-- Hootie, the owl guard. Sleeps (closed lids, "z z z", nightcap); wakes within 0.5 s of a theft (amber eyes, "!"); hops after the carrier
-- (squash tween, 0.35 s a hop) at Gate.chaseSpeed; BONK = flop + the egg rolls back to its nest; stops at the HOME LINE and goes back to sleep.
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local RunService = game:GetService("RunService")
local TweenService = game:GetService("TweenService")
local NH = ReplicatedStorage:WaitForChild("NestHeist")
local Config = require(NH:WaitForChild("Config"))
local Gate = require(NH:WaitForChild("Gate"))
local Art = require(script.Parent.Art)
local Util = require(script.Parent.Util)
local Egg = require(script.Parent.Egg)
local Flop = require(script.Parent.Flop)
local Plants = require(script.Parent.Plants)
local Sfx = require(script.Parent.Sfx)

local Hootie = {}
Hootie.state = "asleep" -- asleep | chasing | returning
Hootie.wokeAt = 0
Hootie.bonks = 0
Hootie.model = nil :: Model?
Hootie.hushed = false -- a test's switch: stay asleep

local model: Model
local mesh: SpecialMesh? -- nil when Hootie is the generated MeshPart: then the squash tweens the Body's Size
local bodyPart: BasePart
local baseSize: Vector3
local rest: CFrame
local target: Model? = nil
local targetEgg: Model? = nil
local hop = nil :: { t: number, from: Vector3, to: Vector3 }?
local zzz: BillboardGui
local bang: BillboardGui
local conn: RBXScriptConnection? = nil
local firstBonk = true

local function setPose(p: string)
	model:SetAttribute("Pose", p)
end

local function groundPos(p: Vector3): Vector3
	return Vector3.new(p.X, 0, p.Z)
end

local function squash(kind: string)
	local info = TweenInfo.new(0.12, Enum.EasingStyle.Quad, Enum.EasingDirection.Out)
	local scale = if kind == "squash"
		then Vector3.new(1.12, 0.86, 1.12)
		elseif kind == "stretch" then Vector3.new(0.9, 1.14, 0.9)
		else Vector3.new(1, 1, 1)
	if mesh then
		TweenService:Create(mesh, info, { Scale = scale }):Play()
	else
		TweenService:Create(bodyPart, info, { Size = baseSize * scale }):Play()
	end
end

local function sleep()
	Hootie.state = "asleep"
	hop = nil
	target, targetEgg = nil, nil
	Art.setHootieEyes(model, false)
	bang.Enabled = false
	zzz.Enabled = true
	setPose("perch_asleep")
	model:PivotTo(rest)
	squash("rest")
	if conn then
		conn:Disconnect()
		conn = nil
	end
end

local function startReturn()
	Hootie.state = "returning"
	target, targetEgg = nil, nil
	hop = nil
	bang.Enabled = false
end

-- BONK: the carrier flops, the egg goes home. Returns false inside the safe zone.
function Hootie.tryBonk(char: Model): boolean
	local root = Util.root(char)
	if not root or Util.isSafe(root.Position) then
		return false
	end
	local egg = Egg.carriedBy(char)
	local ok =
		Flop.apply(char, model:GetPivot().Position, { source = "hootie", duration = Config.Guard.FlopTime, keepEgg = true, word = "BONK!" })
	if not ok then
		return false
	end
	Hootie.bonks += 1
	if egg then
		Egg.returnToNest(egg)
	end
	local player = game:GetService("Players"):GetPlayerFromCharacter(char)
	if player then
		Util.toast(player, if firstBonk then "Hootie got you! Train your speed." else "Hootie got you!", Color3.fromRGB(255, 120, 90))
	end
	firstBonk = false
	startReturn()
	return true
end

local function step(dt: number)
	local pos = model:GetPivot().Position
	if Hootie.state == "chasing" then
		local char = target
		local egg = targetEgg
		if not char or not Util.alive(char) or not egg or Egg.carriedBy(char) ~= egg then
			startReturn() -- dropped, taken or dead: nothing left to chase
			return
		end
		local root = Util.root(char) :: BasePart
		if Util.isSafe(root.Position) then
			startReturn() -- HOME LINE
			return
		end
		if (groundPos(root.Position) - groundPos(pos)).Magnitude <= Config.Guard.CatchRadius then
			Hootie.tryBonk(char)
			return
		end
		if not hop then
			local hum = Util.humanoid(char) :: Humanoid
			local speed = Gate.chaseSpeed(Config, hum.WalkSpeed)
			local dir = groundPos(root.Position) - groundPos(pos)
			-- a hop that stops at the carrier's OLD spot leaves him one hop behind a runner forever (measured in Studio 11 Dec: the gap held at 4.7
			-- studs against a 4 stud catch radius): he is allowed to land a little past it, so a runner slower than the gate is always caught
			local len = math.min(speed * Config.Guard.HopTime, dir.Magnitude + Config.Guard.CatchRadius * 0.75)
			hop = { t = 0, from = pos, to = groundPos(pos) + dir.Unit * len }
			squash("stretch")
		end
	elseif Hootie.state == "returning" then
		local home = rest.Position
		if (groundPos(home) - groundPos(pos)).Magnitude < 1.2 then
			sleep()
			return
		end
		if not hop then
			local dir = groundPos(home) - groundPos(pos)
			local len = math.min(Config.Guard.HopSpeed * Config.Guard.HopTime, dir.Magnitude)
			local to = groundPos(pos) + dir.Unit * len
			if len >= dir.Magnitude - 0.01 then
				to = home
			end
			hop = { t = 0, from = pos, to = to }
		end
	end
	if hop then
		hop.t += dt / Config.Guard.HopTime
		local a = math.min(hop.t, 1)
		local p = hop.from:Lerp(hop.to, a) + Vector3.new(0, math.sin(a * math.pi) * Config.Guard.HopArc, 0)
		local face = hop.to - hop.from
		face = Vector3.new(face.X, 0, face.Z)
		local cf = if face.Magnitude > 0.01 then CFrame.lookAt(p, p + face) else CFrame.new(p) * model:GetPivot().Rotation
		model:PivotTo(cf)
		setPose("hop")
		if hop.t >= 1 then
			hop = nil
			squash("squash")
		end
	end
end

function Hootie.wake(player: Player, egg: Model)
	if Plants.is("never_wakes") or Hootie.hushed or Hootie.state ~= "asleep" then
		return
	end
	local char = player.Character
	if not char then
		return
	end
	Hootie.state = "chasing"
	Sfx.play("alarm", model:GetPivot().Position + Vector3.new(0, 4, 0))
	Hootie.wokeAt = os.clock()
	target, targetEgg = char, egg
	Art.setHootieEyes(model, true)
	zzz.Enabled = false
	bang.Enabled = true
	TweenService:Create(bang.Bang, TweenInfo.new(0.25, Enum.EasingStyle.Back), { TextTransparency = 0 }):Play()
	setPose("alert")
	if conn then
		conn:Disconnect()
	end
	conn = RunService.Heartbeat:Connect(step)
end

function Hootie.reset()
	Hootie.state = "asleep"
	Hootie.bonks = 0
	Hootie.wokeAt = 0
	Hootie.hushed = false
	firstBonk = true
	sleep()
end

function Hootie.init(m: Model, stumpTop: Vector3)
	model = m
	Hootie.model = m
	bodyPart = m:FindFirstChild("Body") :: BasePart
	baseSize = bodyPart.Size
	mesh = bodyPart:FindFirstChildOfClass("SpecialMesh")
	rest = CFrame.lookAt(stumpTop, stumpTop + Vector3.new(0, 0, 1))
	local body = m:FindFirstChild("Body") :: BasePart
	zzz = Instance.new("BillboardGui")
	zzz.Name = "Zzz"
	zzz.Size = UDim2.fromOffset(120, 50)
	zzz.StudsOffset = Vector3.new(4, 9, 0)
	zzz.AlwaysOnTop = true
	local zl = Instance.new("TextLabel")
	zl.BackgroundTransparency = 1
	zl.Size = UDim2.fromScale(1, 1)
	zl.Text = "z z z"
	zl.TextScaled = true
	zl.Font = Enum.Font.FredokaOne
	zl.TextColor3 = Color3.fromRGB(235, 240, 255)
	zl.TextStrokeTransparency = 0.3
	zl.Parent = zzz
	zzz.Parent = body
	TweenService
		:Create(
			zzz,
			TweenInfo.new(1.6, Enum.EasingStyle.Sine, Enum.EasingDirection.InOut, -1, true),
			{ StudsOffset = Vector3.new(4, 11, 0) }
		)
		:Play()
	bang = Instance.new("BillboardGui")
	bang.Name = "Bang"
	bang.Size = UDim2.fromOffset(90, 90)
	bang.StudsOffset = Vector3.new(0, 11, 0)
	bang.AlwaysOnTop = true
	local bl = Instance.new("TextLabel")
	bl.Name = "Bang"
	bl.BackgroundTransparency = 1
	bl.Size = UDim2.fromScale(1, 1)
	bl.Text = "!"
	bl.TextScaled = true
	bl.Font = Enum.Font.FredokaOne
	bl.TextColor3 = Color3.fromRGB(255, 70, 50)
	bl.TextStrokeTransparency = 0
	bl.TextTransparency = 1
	bl.Parent = bang
	bang.Parent = body
	Egg.Stolen.Event:Connect(function(player, egg)
		Hootie.wake(player, egg)
	end)
	sleep()
end

return Hootie
