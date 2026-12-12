-- Scrambles, the scripted rival (the MCP cannot drive a second client, so a script plays the other player; the reel says so). A standard R15
-- rig in an apron and chef hat with a frying pan. Idle behind the second bush; when a carrier crosses the lane's middle third he paths to
-- them (PathfindingService:ComputeAsync re-run every 0.3 s as the target moves, after Roblox's pathfinding page), swings, grabs the dropped
-- egg and runs for his yard. A pan hit on him drops it again: that is the steal-back.
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local RunService = game:GetService("RunService")
local Players = game:GetService("Players")
local PathfindingService = game:GetService("PathfindingService")
local NH = ReplicatedStorage:WaitForChild("NestHeist")
local Config = require(NH:WaitForChild("Config"))
local Art = require(script.Parent.Art)
local Util = require(script.Parent.Util)
local Egg = require(script.Parent.Egg)
local Flop = require(script.Parent.Flop)
local Pan = require(script.Parent.Pan)
local Plants = require(script.Parent.Plants)

local Scrambles = {}
Scrambles.state = "idle"
Scrambles.model = nil :: Model?
Scrambles.grabs = 0
Scrambles.hushed = false -- a test's switch: the rival does not start a chase
Scrambles.hits = 0
Scrambles.stateAt = 0

local model: Model
local hum: Humanoid
local root: BasePart
local tracks: { [string]: AnimationTrack } = {}
local playing = ""
local target: Model? = nil
local stolenEgg: Model? = nil
local victim: Player? = nil
local cooldownUntil = 0
local pathAcc = 0
local pathing = false
local generation = 0 -- bumped by reset: a path computed before it must not steer him after it
local waypointGoal: Vector3? = nil
local home: Vector3
local hide: Vector3

local function setState(s: string)
	Scrambles.state = s
	Scrambles.stateAt = os.clock()
	model:SetAttribute("State", s)
end

local function anim(name: string)
	if playing == name then
		return
	end
	if tracks[playing] then
		tracks[playing]:Stop(0.15)
	end
	playing = name
	if tracks[name] then
		tracks[name]:Play(0.15)
	end
end

local function walkTo(goal: Vector3, speed: number)
	hum.WalkSpeed = speed
	-- the path is recomputed on a timer in Heartbeat (below); this sets the goal it follows
	waypointGoal = goal
end

local function recompute()
	if pathing or not waypointGoal then
		return
	end
	pathing = true
	local goal = waypointGoal
	local gen = generation
	task.spawn(function()
		local path = PathfindingService:CreatePath({ AgentRadius = 2, AgentHeight = 5, AgentCanJump = false })
		local ok = pcall(function()
			path:ComputeAsync(root.Position, goal)
		end)
		if gen ~= generation then
			pathing = false
			return
		end
		if ok and path.Status == Enum.PathStatus.Success then
			local wps = path:GetWaypoints()
			local wp = wps[math.min(3, #wps)]
			hum:MoveTo(wp.Position)
		else
			hum:MoveTo(goal)
		end
		pathing = false
	end)
end

local function flat(a: Vector3, b: Vector3): number
	return (Vector3.new(a.X, 0, a.Z) - Vector3.new(b.X, 0, b.Z)).Magnitude
end

local function stopWalking()
	waypointGoal = nil
	hum:MoveTo(root.Position)
end

local function inMiddleThird(z: number): boolean
	local W = Config.World
	local zNear = W.HomeLineZ - W.LaneLength * Config.Rival.TriggerThirdFrom
	local zFar = W.HomeLineZ - W.LaneLength * Config.Rival.TriggerThirdTo
	return z <= zNear and z >= zFar
end

local function findTrigger(): Player?
	if Scrambles.hushed then
		return nil
	end
	for _, p in Players:GetPlayers() do
		local c = p.Character
		local r = Util.root(c)
		if c and r and Util.alive(c) and Egg.carriedBy(c) and not Util.isSafe(r.Position) and inMiddleThird(r.Position.Z) then
			return p
		end
	end
	return nil
end

local function giveUp()
	target, stolenEgg, victim = nil, nil, nil
	setState("return")
	walkTo(hide, 16)
end

local function step(dt: number)
	if not hum.Parent then
		return
	end
	if Plants.is("no_animate") then -- the planted T-pose: his animations stop
		for _, t in tracks do
			t:Stop(0)
		end
		playing = ""
		return
	end
	local moving = root.AssemblyLinearVelocity.Magnitude > 2
	if Flop.isFlopped(model) then
		if Scrambles.state ~= "flopped" then
			Scrambles.hits += 1
			stolenEgg = nil
			stopWalking()
			setState("flopped")
		end
		anim("Idle")
		return
	elseif Scrambles.state == "flopped" then
		giveUp()
	end
	anim(if moving then "Run" else "Idle")
	pathAcc += dt
	if pathAcc >= Config.Rival.PathEvery then
		pathAcc = 0
		recompute()
	end
	local s = Scrambles.state
	if s == "idle" then
		if Plants.is("rival_idle") or os.clock() < cooldownUntil then
			return
		end
		local p = findTrigger()
		if p then
			victim, target = p, p.Character
			stolenEgg = Egg.carriedBy(p.Character)
			setState("chase")
		end
	elseif s == "chase" then
		local c = target
		if not c or not Util.alive(c) then
			return giveUp()
		end
		local r = Util.root(c) :: BasePart
		if Util.isSafe(r.Position) then
			return giveUp()
		end
		walkTo(r.Position, Config.Rival.ChaseSpeed)
		if Egg.carriedBy(c) ~= stolenEgg then
			-- the egg is out of the carrier's hands (our swing, Hootie's bonk, or a drop): go for it if it lies on the ground
			if stolenEgg and stolenEgg:GetAttribute("State") == "ground" then
				setState("grab")
			elseif Flop.isFlopped(c) then
				return
			else
				giveUp()
			end
			return
		end
		if flat(r.Position, root.Position) <= Config.Rival.SwingRange then
			Pan.swing(model, Config.Rival.SwingRange, 0.7)
		end
	elseif s == "grab" then
		local e = stolenEgg
		if not e or e:GetAttribute("State") ~= "ground" or os.clock() - Scrambles.stateAt > 5 then
			return giveUp()
		end
		local ep = (e.PrimaryPart :: BasePart).Position
		walkTo(ep, Config.Rival.ChaseSpeed)
		if Egg.windowLeft(e) > 0 then
			-- the victim's beat (Config.Steal.RegrabWindow): he stands over the egg and may not lift it yet
			if flat(ep, root.Position) <= 4 then
				stopWalking()
			end
			Scrambles.stateAt = os.clock() -- the 5 s patience below counts from the window's end
			return
		end
		if flat(ep, root.Position) <= 4 then
			Egg.carryBy(model, e)
			Scrambles.grabs += 1
			if victim then
				Util.toast(victim, "Scrambles grabbed it! Get the pan out!", Color3.fromRGB(255, 160, 90))
			end
			setState("flee")
		end
	elseif s == "flee" then
		walkTo(home, Config.Rival.FleeSpeed)
		if flat(root.Position, home) <= 4 then
			local e = Egg.carriedBy(model)
			if e then
				Egg.returnToNest(e) -- he got away: the egg is lost to his yard and the nest gets it back
			end
			if victim then
				Util.toast(victim, "Scrambles got away with it!", Color3.fromRGB(255, 120, 90))
			end
			giveUp()
		end
	elseif s == "return" then
		walkTo(hide, 16)
		if flat(root.Position, hide) <= 3 then
			stopWalking()
			cooldownUntil = os.clock() + Config.Rival.Cooldown
			setState("idle")
		end
	end
end

local function dress()
	local skin = Color3.fromRGB(234, 184, 146)
	for _, d in model:GetChildren() do
		if d:IsA("BasePart") and d.Name ~= "HumanoidRootPart" then
			local n = d.Name
			if n:find("Head") or n:find("Hand") then
				d.Color = skin
			elseif n:find("Leg") or n:find("Foot") then
				d.Color = Color3.fromRGB(112, 78, 52) -- brown trousers
			else
				d.Color = Color3.fromRGB(250, 238, 208) -- a cream shirt
			end
			d.Material = Enum.Material.SmoothPlastic -- flat cartoon colours: Fabric drew a knit/cobble texture on him (R3 item 4)
			for _, k in d:GetChildren() do
				if k:IsA("SurfaceAppearance") or k:IsA("Texture") then
					k:Destroy()
				end
			end
		end
	end
	local head = model.Head
	local torso = model.UpperTorso
	local apron = Art.part(model, {
		Name = "Apron",
		Size = Vector3.new(2.1, 2.4, 0.15),
		CFrame = torso.CFrame * CFrame.new(0, -0.5, -0.62),
		Color = Color3.fromRGB(222, 70, 60),
		Material = Enum.Material.SmoothPlastic,
		Anchored = false,
		CanCollide = false,
	})
	Art.weld(torso, apron)
	local function hatPart(n, size, off, mesh)
		local p = Art.part(model, {
			Name = n,
			Size = size,
			CFrame = head.CFrame * CFrame.new(off),
			Color = Color3.fromRGB(252, 252, 252),
			Material = Enum.Material.SmoothPlastic,
			Mesh = mesh,
			Anchored = false,
			CanCollide = false,
		})
		Art.weld(head, p)
		return p
	end
	hatPart("HatBand", Vector3.new(1.7, 0.5, 1.7), Vector3.new(0, 0.75, 0))
	hatPart("HatPuff", Vector3.new(2.3, 1.6, 2.3), Vector3.new(0, 1.55, 0), "Sphere")
	-- the pan: Art.Pan's pieces welded to the right hand
	local hand = model:FindFirstChild("RightHand") :: BasePart
	local tmpl = workspace.NestHeist.Art.Pan
	-- clone the whole template: its WeldConstraints must point at the CLONED parts (cloning children one by one left them welded to the
	-- template's anchored parts and pinned Scrambles in the air)
	local panModel = tmpl:Clone()
	panModel.Name = "HeldPan"
	for _, n in panModel:GetDescendants() do
		if n:IsA("BasePart") then
			n.Anchored = false
			n.Massless = true
		end
	end
	panModel.PrimaryPart = panModel.Handle
	panModel.Parent = model
	panModel:PivotTo(hand.CFrame * CFrame.new(0, -0.4, -0.6) * CFrame.Angles(math.rad(-80), 0, 0))
	Art.weld(hand, panModel.Handle)
end

function Scrambles.reset()
	if not model then
		return
	end
	local e = Egg.carriedBy(model)
	if e then
		Egg.returnToNest(e)
	end
	Egg.release(model)
	-- a reset restores EVERY piece of his state, as a fresh server would have it (R4: the flake in wall 8 came from a reset that only teleported)
	generation += 1
	pathing = false
	pathAcc = 0
	model:SetAttribute("FlopUntil", nil)
	model:SetAttribute("PanSwungAt", nil)
	model:SetAttribute("SwingDeg", 0)
	hum.PlatformStand = false
	hum.WalkSpeed = 16
	root.Anchored = false
	root.CFrame = CFrame.new(hide + Vector3.new(0, 3, 0))
	root.AssemblyLinearVelocity = Vector3.zero
	root.AssemblyAngularVelocity = Vector3.zero
	target, stolenEgg, victim = nil, nil, nil
	cooldownUntil = 0
	Scrambles.grabs, Scrambles.hits = 0, 0
	local animator = hum:FindFirstChildOfClass("Animator")
	for _, t in (if animator then animator:GetPlayingAnimationTracks() else {}) do -- a swing clip still playing would be read by the next wall as a playing track
		t:Stop(0)
	end
	playing = ""
	stopWalking()
	setState("idle")
	anim("Idle")
end

function Scrambles.init()
	local W = Config.World
	home = Vector3.new(W.RivalHome[1], W.RivalHome[2], W.RivalHome[3])
	hide = Vector3.new(W.RivalHide[1], W.RivalHide[2], W.RivalHide[3])
	local desc = Instance.new("HumanoidDescription")
	model = Players:CreateHumanoidModelFromDescription(desc, Enum.HumanoidRigType.R15)
	model.Name = "Scrambles"
	hum = model:FindFirstChildOfClass("Humanoid") :: Humanoid
	hum.DisplayName = "Scrambles"
	hum.BreakJointsOnDeath = false
	hum.WalkSpeed = 16
	root = model.HumanoidRootPart
	root.Color = Color3.fromRGB(52, 56, 70) -- invisible, but a deliberate colour (wall 11 rejects default grey)
	root.Material = Enum.Material.SmoothPlastic
	Scrambles.model = model
	model.Parent = workspace.NestHeist
	model:PivotTo(CFrame.new(hide + Vector3.new(0, 3, 0)))
	dress()
	for _, d in model:GetDescendants() do
		if d:IsA("BasePart") then
			d:SetAttribute("Deliberate", true)
		end
	end
	local animator = hum:FindFirstChildOfClass("Animator")
	if not animator then
		animator = Instance.new("Animator")
		animator.Parent = hum
	end
	for name, id in Config.Rival.Anim do
		local a = Instance.new("Animation")
		a.AnimationId = "rbxassetid://" .. id
		local t = animator:LoadAnimation(a)
		t.Looped = true
		tracks[name] = t
	end
	setState("idle")
	anim("Idle")
	RunService.Heartbeat:Connect(step)
end

return Scrambles
