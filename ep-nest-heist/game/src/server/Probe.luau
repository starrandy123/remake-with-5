-- Studio only: a BindableFunction in ServerStorage that answers a test's questions about the live game and accepts a PLANT name.
-- Studio's execute_luau runs in a Luau VM of its own (require() returns fresh module copies there), so a wall cannot require our modules;
-- this BindableFunction crosses between the two (the pattern ThalorRoblox's Probe.server.luau proved, 6 Nov). Every answer is a JSON string.
--   ServerStorage.NestHeistProbe:Invoke("<cmd>", "<arg>")      commands below
-- Nothing here runs outside Studio. Several commands CHANGE the game (steal, tp, drive, plant...): they exist so a wall can drive it.
local RunService = game:GetService("RunService")
local ServerStorage = game:GetService("ServerStorage")
local Players = game:GetService("Players")
local HttpService = game:GetService("HttpService")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Config = require(ReplicatedStorage:WaitForChild("NestHeist"):WaitForChild("Config"))
local Util = require(script.Parent.Util)
local Egg = require(script.Parent.Egg)
local Flop = require(script.Parent.Flop)
local Pan = require(script.Parent.Pan)
local Plants = require(script.Parent.Plants)

local Probe = {}
Probe.hud = {} :: { [number]: any }

local function enc(t: any): string
	return HttpService:JSONEncode(t)
end

local function r2(x: number): number
	return math.floor(x * 100 + 0.5) / 100
end

local function v3(p: Vector3?): any
	return if p then { r2(p.X), r2(p.Y), r2(p.Z) } else nil
end

function Probe.init(sys: any)
	if not RunService:IsStudio() then
		return
	end
	Util.remotes().HudReport.OnServerEvent:Connect(function(player, data)
		data.at = os.clock()
		Probe.hud[player.UserId] = data
	end)
	local function player(): Player?
		return Players:GetPlayers()[1]
	end
	local function eggOf(rarity: string): Model?
		for _, slot in Egg.nests do
			if slot.rarity == rarity then
				return slot.egg
			end
		end
		return nil
	end
	local function tp(p: Player, pos: Vector3, facing: Vector3?)
		local r = Util.root(p.Character)
		if r then
			r.AssemblyLinearVelocity = Vector3.zero
			r.AssemblyAngularVelocity = Vector3.zero
			r.CFrame = if facing then CFrame.lookAt(pos, pos + facing) else CFrame.new(pos)
		end
	end

	local H = {}
	local gapped: { [BasePart]: boolean } = {}
	function H.reset(): any
		-- the planted defect, if any, is left as the runner set it: H.plant("") clears it
		local grey = workspace.NestHeist.World:FindFirstChild("PlantGrey")
		if grey then
			grey:Destroy()
		end
		Egg.resetAll()
		sys.Hootie.reset()
		sys.Scrambles.reset()
		sys.Hatch.reset()
		sys.Treadmill.reset()
		Pan.hits = {}
		local p = player()
		if p then
			p:SetAttribute("Cash", 0)
			p:SetAttribute("Carrying", "")
			p:SetAttribute("Speed", Config.Walk.Base)
			local c = p.Character
			if c then
				c:SetAttribute("FlopUntil", nil)
				local hum = Util.humanoid(c)
				if hum then
					hum.PlatformStand = false
				end
				c:SetAttribute("PanSwungAt", nil)
				c:SetAttribute("SwingDeg", 0)
				local r = Util.root(c)
				if r then
					r.Anchored = false
					pcall(function()
						r:SetNetworkOwner(p) -- a flop or the fence walk may have left the body server-owned
					end)
				end
				if hum then
					hum.WalkSpeed = Config.Walk.Base
				end
				tp(p, Vector3.new(Config.World.Spawn[1], 4, Config.World.Spawn[3]), Vector3.new(0, 0, -1))
			end
			sys.Speed.refresh(p)
		end
		return { ok = true }
	end
	function H.plant(name: string): any
		Plants.set(name or "")
		local world = workspace.NestHeist.World
		local grey = world:FindFirstChild("PlantGrey")
		if grey then
			grey:Destroy()
		end
		-- fence_gap: one panel of the yard's edge (the invisible wall AND the pickets beside it) stops colliding; "" puts them back
		for part, was in gapped do
			if part.Parent then
				part.CanCollide = was
			end
		end
		table.clear(gapped)
		if name == "fence_gap" then
			for _, d in world:GetDescendants() do
				if d:IsA("BasePart") and d.CanCollide then
					local pos = d.Position
					local okName = d.Name == "YardWallE" or string.find(d.Name, "Fence") ~= nil or (d.Parent and string.find(d.Parent.Name, "Fence") ~= nil)
					if okName and pos.X > 25 and math.abs(pos.Z) < 12 then
						gapped[d] = true
						d.CanCollide = false
					end
				end
			end
		end
		if name == "grey_part" then
			local p = Instance.new("Part") -- the planted defect: a default grey Plastic part nobody chose
			p.Name = "PlantGrey"
			p.Anchored = true
			p.Position = Vector3.new(0, 1, -20)
			p.Parent = world
		end
		return { active = Plants.active }
	end
	function H.tp(arg: string): any
		local x, y, z = string.match(arg, "([%-%d%.]+),([%-%d%.]+),([%-%d%.]+)")
		local p = player()
		if p and x then
			tp(p, Vector3.new(tonumber(x), tonumber(y), tonumber(z)), Vector3.new(0, 0, 1))
		end
		return { ok = p ~= nil and x ~= nil }
	end
	function H.setSpeed(arg: string): any
		local p = player()
		if p then
			sys.Speed.setStat(p, tonumber(arg) or Config.Walk.Base)
		end
		return { ok = p ~= nil }
	end
	function H.hatchSeconds(arg: string): any
		sys.Hatch.seconds = tonumber(arg) or Config.Hatch.Seconds
		return { seconds = sys.Hatch.seconds }
	end
	-- Lighting.Technology is not readable from the MCP's execute_luau (RobloxScript capability): the game's own script answers for wall 11
	function H.tech(): any
		local ok, t = pcall(function()
			return game:GetService("Lighting").Technology
		end)
		return { readable = ok, future = ok and t == Enum.Technology.Future, value = if ok then tostring(t) else tostring(t) }
	end
	function H.hush(arg: string): any
		sys.Hootie.hushed = arg == "1"
		return { hushed = sys.Hootie.hushed }
	end
	-- stand next to the nest egg of this rarity and take it through the same function the prompt calls
	function H.hushRival(arg: string): any
		sys.Scrambles.hushed = arg == "1"
		return { rivalHushed = sys.Scrambles.hushed }
	end

	function H.steal(arg: string): any
		local rarity, dest = string.match(arg or "Golden", "^(%a+)|?(.*)$")
		local p, e = player(), eggOf(rarity)
		if not p or not e then
			return { ok = false }
		end
		local pos = (e.PrimaryPart :: BasePart).Position
		tp(p, pos + Vector3.new(0, 3, 5), Vector3.new(0, 0, -1))
		task.wait(0.15)
		local ok = Egg.steal(p, e)
		local x, y, z = string.match(dest or "", "([%-%d%.]+),([%-%d%.]+),([%-%d%.]+)")
		if ok and x then
			tp(p, Vector3.new(tonumber(x), tonumber(y), tonumber(z)), Vector3.new(0, 0, 1))
		end
		return { ok = ok, at = os.clock() }
	end
	function H.drop(): any
		local p = player()
		return { ok = p ~= nil and p.Character ~= nil and Egg.dropFrom(p.Character) ~= nil }
	end
	-- run the carrier down the lane (kinematic, at the humanoid's WalkSpeed) until Hootie bonks, the home line is crossed, or the clock runs out
	function H.drive(arg: string): any
		local p = player()
		local c = p and p.Character
		local r, hum = Util.root(c), Util.humanoid(c)
		if not p or not c or not r or not hum then
			return { ok = false }
		end
		local stat = tonumber(arg) or Config.Walk.Base
		H.reset()
		H.hush("0")
		sys.Scrambles.hushed = true -- wall 4 measures Hootie alone: the rival would flop the carrier in the lane
		sys.Speed.setStat(p, stat)
		local e = eggOf("Golden") :: Model
		tp(
			p,
			(e.PrimaryPart :: BasePart).Position
				+ Vector3.new(Config.World.StumpX, 3 - 1.7, Config.Guard.StartGap - (Config.World.NestZ - Config.World.StumpZ)),
			Vector3.new(0, 0, 1)
		)
		task.wait(0.2)
		Egg.steal(p, e)
		local t0 = os.clock()
		r.Anchored = true
		local outcome, last = "timeout", os.clock()
		while os.clock() - t0 < 14 do
			local dt = RunService.Heartbeat:Wait()
			local now = os.clock()
			dt = now - last
			last = now
			r.CFrame = r.CFrame + Vector3.new(0, 0, hum.WalkSpeed * dt)
			if Flop.isFlopped(c) then
				outcome = "caught"
				break
			end
			if Util.isSafe(r.Position) then
				outcome = "safe"
				break
			end
		end
		r.Anchored = false
		sys.Scrambles.hushed = false
		return {
			ok = true,
			outcome = outcome,
			t = r2(os.clock() - t0),
			walkSpeed = r2(hum.WalkSpeed),
			z = r2(r.Position.Z),
			wake = r2(sys.Hootie.wokeAt - Egg.lastStolenAt),
			bonks = sys.Hootie.bonks,
			carrying = Egg.carriedBy(c) ~= nil,
		}
	end
	-- the same blow the guard and the rival land, tried on the player where they stand
	function H.bonk(kind: string): any
		local p = player()
		local c = p and p.Character
		if not p or not c then
			return { ok = false }
		end
		if kind == "hootie" then
			return { ok = true, landed = sys.Hootie.tryBonk(c), flopped = Flop.isFlopped(c), carrying = Egg.carriedBy(c) ~= nil }
		end
		local s = sys.Scrambles.model :: Model
		local r, sr = Util.root(c) :: BasePart, Util.root(s) :: BasePart
		local pos = r.Position
		sr.CFrame = CFrame.lookAt(pos + Vector3.new(0, 0, -4), pos)
		sr.AssemblyLinearVelocity = Vector3.zero
		local n = #Pan.strike(s, Config.Rival.SwingRange)
		return { ok = true, landed = n > 0, flopped = Flop.isFlopped(c), carrying = Egg.carriedBy(c) ~= nil }
	end
	-- the player swings the pan at Scrambles from 4 studs
	function H.swingAtScrambles(): any
		local p = player()
		local c = p and p.Character
		local s = sys.Scrambles.model :: Model
		if not p or not c then
			return { ok = false }
		end
		local sr = Util.root(s) :: BasePart
		-- the player swings the way a player can: a flopped player cannot (Pan.init refuses it), so wait until they are back on their feet
		local t0 = os.clock()
		while Flop.isFlopped(c) and os.clock() - t0 < 3 do
			task.wait(0.05)
		end
		local waited = os.clock() - t0
		task.wait(0.25) -- the body settles out of PlatformStand (GettingUp)
		tp(p, sr.Position + Vector3.new(0, 0, 4), Vector3.new(0, 0, -1))
		task.wait(0.1)
		local carriedBefore = Egg.carriedBy(s) ~= nil
		c:SetAttribute("PanSwungAt", nil)
		sr.Anchored = true -- hold him still for the blow (he runs at 24 studs/s)
		local atStrike = {}
		task.delay(0.28, function()
			local pr = Util.root(c) :: BasePart
			local d = sr.Position - pr.Position
			atStrike = { playerFlopped = Flop.isFlopped(c), dist = r2(d.Magnitude), lookDot = r2(pr.CFrame.LookVector:Dot(d.Unit)), scramblesFlopped = Flop.isFlopped(s) }
		end)
		Pan.swing(c)
		task.wait(0.4)
		sr.Anchored = false
		local e = Egg.carriedBy(s)
		local last = Pan.hits[#Pan.hits]
		local flopFor = if last then (s:GetAttribute("FlopUntil") or 0) - last.clock else 0
		local eggs = {}
		for _, eg in workspace.NestHeist.Eggs:GetChildren() do
			eggs[eg.Name] = eg:GetAttribute("State")
		end
		return {
			ok = true,
			scramblesCarriedBefore = carriedBefore,
			scramblesFlopped = Flop.isFlopped(s),
			flopFor = r2(flopFor),
			scramblesCarryingAfter = e ~= nil,
			atStrike = atStrike,
			waitedForPlayerUp = r2(waited),
			eggs = eggs,
		}
	end
	-- Scrambles stands 6 studs in front of the player holding a Mint egg (wall 7's target); his own AI stays idle
	function H.scramblesTake(): any
		local p = player()
		local c = p and p.Character
		if not p or not c then
			return { ok = false }
		end
		local s = sys.Scrambles.model :: Model
		local pr = Util.root(c) :: BasePart
		local sr = Util.root(s) :: BasePart
		sr.CFrame = CFrame.new(pr.Position + pr.CFrame.LookVector * 6)
		local e = eggOf("Mint") :: Model
		Egg.carryBy(s, e)
		return { ok = Egg.carriedBy(s) == e, eggState = e:GetAttribute("State") }
	end
	-- the victim lifts the dropped egg the way the prompt's Triggered does (Egg.steal), at the clock the wall chooses
	function H.regrab(): any
		local p = player()
		if not p then
			return { ok = false }
		end
		local who = nil
		for _, e in workspace.NestHeist.Eggs:GetChildren() do
			if e:GetAttribute("State") == "ground" then
				who = e
			end
		end
		if not who then
			return { ok = false, why = "no ground egg" }
		end
		return { ok = Egg.steal(p, who), windowLeft = r2(Egg.windowLeft(who)) }
	end
	-- the window's facts, for the wall: how long the victim-only beat has left, the prompt the victim holds, who carries the egg
	function H.window(): any
		local p = player()
		local sc = sys.Scrambles.model :: Model
		local out = { ground = false }
		for _, e in workspace.NestHeist.Eggs:GetChildren() do
			local st = e:GetAttribute("State")
			if st == "ground" or Egg.carrierOf[e] then
				local pp = (e.PrimaryPart :: BasePart):FindFirstChildOfClass("ProximityPrompt")
				out = {
					ground = st == "ground",
					state = st,
					windowLeft = r2(Egg.windowLeft(e)),
					hold = pp and pp.HoldDuration,
					distance = pp and pp.MaxActivationDistance,
					victimIsPlayer = p ~= nil and e:GetAttribute("VictimId") == p.UserId,
					scramblesCarrying = Egg.carriedBy(sc) == e,
					playerCarrying = p ~= nil and p.Character ~= nil and Egg.carriedBy(p.Character) == e,
				}
			end
		end
		out.scramblesState = sys.Scrambles.state
		return out
	end
	-- the fence wall: stand 5 studs inside the edge, run (WalkSpeed 30, server-owned body so the physics is ours) at a point 25 studs OUTSIDE it
	-- and read where the body is after 1.7 s. One call per direction: arg "x,z" of the target.
	function H.fenceRun(arg: string): any
		local tx, tz = string.match(arg, "([%-%d%.]+),([%-%d%.]+)")
		local p = player()
		local c = p and p.Character
		local r, hum = Util.root(c), Util.humanoid(c)
		if not p or not r or not hum or not tx then
			return { ok = false }
		end
		local target = Vector3.new(tonumber(tx), 3, tonumber(tz))
		local start = Vector3.new(math.clamp(target.X, -25, 25), 3, math.clamp(target.Z, -25, 25))
		pcall(function()
			r:SetNetworkOwner(nil)
		end)
		hum.WalkSpeed = 30
		tp(p, start, (target - start).Unit)
		task.wait(0.2)
		hum:MoveTo(target)
		local worst = 0
		local t0 = os.clock()
		while os.clock() - t0 < 1.7 do
			task.wait(0.05)
			worst = math.max(worst, math.abs(r.Position.X) - 30, math.abs(r.Position.Z) - 30)
		end
		local pos = r.Position
		hum:MoveTo(pos)
		hum.WalkSpeed = Config.Walk.Base
		pcall(function()
			r:SetNetworkOwner(p)
		end)
		return { ok = true, pos = v3(pos), over = r2(worst) }
	end
	function H.place(): any
		local p = player()
		return { ok = p ~= nil and sys.Hatch.placeNow(p) }
	end
	function H.hatchNow(): any
		local p = player()
		for _, pad in sys.Hatch.pads do
			if pad.state == "ready" and p then
				return { ok = sys.Hatch.hatch(pad, p) }
			end
		end
		return { ok = false }
	end
	function H.state(): any
		local p = player()
		local c = p and p.Character
		local r, hum = Util.root(c), Util.humanoid(c)
		local hm = sys.Hootie.model :: Model
		local pads = {}
		for i, pad in sys.Hatch.pads do
			local label = pad.egg and (pad.egg.PrimaryPart :: BasePart):FindFirstChild("Timer")
			table.insert(pads, {
				i = i,
				state = pad.state,
				text = label and (label.Text :: TextLabel).Text or nil,
				prompt = pad.egg ~= nil and (pad.egg.PrimaryPart :: BasePart):FindFirstChildOfClass("ProximityPrompt") ~= nil,
			})
		end
		local pets = {}
		for _, pet in sys.Hatch.pets do
			local pp = pet.model.PrimaryPart :: BasePart
			table.insert(pets, {
				rarity = pet.rarity,
				payout = pet.payout,
				dist = if r then r2((pp.Position - r.Position).Magnitude) else nil,
				card = pp:FindFirstChild("RarityCard") ~= nil,
			})
		end
		local carried = c and Egg.carriedBy(c)
		local eggInfo = nil
		if carried then
			local shell = carried.PrimaryPart :: BasePart
			eggInfo = {
				rarity = carried:GetAttribute("Rarity"),
				weld = shell:FindFirstChild("CarryWeld") ~= nil,
				dist = if r then r2((shell.Position - r.Position).Magnitude) else nil,
				inFront = if r then r.CFrame.LookVector:Dot((shell.Position - r.Position).Unit) > 0.5 else false,
				anchored = shell.Anchored,
			}
		end
		local sc = sys.Scrambles.model :: Model
		local scEgg = Egg.carriedBy(sc)
		local eggs = {}
		for _, e in workspace.NestHeist.Eggs:GetChildren() do
			table.insert(eggs, { rarity = e:GetAttribute("Rarity"), state = e:GetAttribute("State"), at = v3(e:GetPivot().Position), window = r2(Egg.windowLeft(e)) })
		end
		local promptHold = nil
		local ge = eggOf("Golden")
		if ge then
			local pp = (ge.PrimaryPart :: BasePart):FindFirstChildOfClass("ProximityPrompt")
			promptHold = pp and pp.HoldDuration
		end
		local scr = sys.Treadmill and workspace.NestHeist.World:FindFirstChild("TreadmillScreen", true)
		return {
			plant = Plants.active,
			clock = r2(os.clock()),
			player = p and {
				pos = v3(r and r.Position),
				walkSpeed = hum and r2(hum.WalkSpeed),
				stat = p:GetAttribute("Speed"),
				cash = p:GetAttribute("Cash"),
				carrying = p:GetAttribute("Carrying"),
				flopped = c and Flop.isFlopped(c) or false,
				platformStand = hum and hum.PlatformStand,
				tag = c and c:FindFirstChild("Head") and (c.Head:FindFirstChild("CarryTag") ~= nil) or false,
				hasPan = (p.Backpack:FindFirstChild("Pan") ~= nil) or (c ~= nil and c:FindFirstChild("Pan") ~= nil),
				animate = c and c:FindFirstChild("Animate") ~= nil,
				egg = eggInfo,
			},
			hootie = {
				state = sys.Hootie.state,
				pose = hm:GetAttribute("Pose"),
				glow = (hm:FindFirstChild("GlowL") :: BasePart).Transparency < 0.5,
				lidsShut = (hm:FindFirstChild("LidL") :: BasePart).Transparency < 0.5,
				zzz = (hm.Body:FindFirstChild("Zzz") :: BillboardGui).Enabled,
				bang = (hm.Body:FindFirstChild("Bang") :: BillboardGui).Enabled,
				wokeAt = r2(sys.Hootie.wokeAt),
				stolenAt = r2(Egg.lastStolenAt),
				bonks = sys.Hootie.bonks,
				at = v3(hm:GetPivot().Position),
			},
			scrambles = {
				state = sys.Scrambles.state,
				at = v3(Util.root(sc) and (Util.root(sc) :: BasePart).Position),
				carrying = scEgg ~= nil,
				flopped = Flop.isFlopped(sc),
				grabs = sys.Scrambles.grabs,
				hits = sys.Scrambles.hits,
				-- only the looping body tracks (Idle/Run): the pan-swing clip is a one-shot that can still be fading when the wall looks
				tracks = (function()
					local n = 0
					for _, t in ((sc.Humanoid :: Humanoid).Animator :: Animator):GetPlayingAnimationTracks() do
						if t.Looped then
							n += 1
						end
					end
					return n
				end)(),
			},
			eggs = eggs,
			stealPromptHold = promptHold,
			treadmill = {
				pops = sys.Treadmill.pops,
				feedTicks = scr and scr:GetAttribute("FeedTicks") or 0,
				reelY = scr and scr:FindFirstChild("Feed") and (scr.Feed.Frame.Reel :: Frame).Position.Y.Scale,
			},
			pads = pads,
			pets = pets,
			petsPaid = { popsMade = sys.Hatch.popsMade, cashPaid = sys.Hatch.cashPaid, cardsMade = sys.Hatch.cardsMade },
			hud = p and Probe.hud[p.UserId],
			panHits = #Pan.hits,
		}
	end

	local bf = Instance.new("BindableFunction")
	bf.Name = "NestHeistProbe"
	bf.OnInvoke = function(cmd: string, arg: any)
		local h = H[cmd]
		if not h then
			return enc({ error = "unknown command " .. tostring(cmd) })
		end
		local ok, res = pcall(h, arg)
		return enc(if ok then res else { error = tostring(res) })
	end
	bf.Parent = ServerStorage
end

return Probe
