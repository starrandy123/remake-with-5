-- NEST HEIST walls 1-12 (wall 13, the phone, is walls_phone.luau on the CLIENT). Paste into Studio's execute_luau (datamodel_type Server)
-- WHILE THE GAME IS PLAYING (Studio MCP start_stop_play first; the place needs one Player). Each run prints ONE JSON line
-- {"wall":..., "ok":..., "measured":{...}} (clean), and a second line with "plant" for the same wall run with its planted defect, which
-- must come back ok=false. A final line {"summary":...} says how many walls were green clean and red planted.
-- Set MODE: "all" | "<wall name>" | "phone_prep" (reset, plant PHONE_PLANT, take the golden egg: then run walls_phone.luau on the client) | "phone_clear".
local MODE = "all"
local PHONE_PLANT = ""

local ServerStorage = game:GetService("ServerStorage")
local HttpService = game:GetService("HttpService")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Config = require(ReplicatedStorage:WaitForChild("NestHeist"):WaitForChild("Config"))
local probe = ServerStorage:WaitForChild("NestHeistProbe", 5)
assert(probe, "no NestHeistProbe: the game is not playing (start_stop_play first)")

local function P(cmd: string, arg: any?): any
	return HttpService:JSONDecode(probe:Invoke(cmd, arg))
end
local function show(name: string, ok: boolean, measured: any, plant: string?)
	print(HttpService:JSONEncode({ wall = name, ok = ok, plant = plant, measured = measured }))
end
local function near(a: number?, b: number, tol: number): boolean
	return a ~= nil and math.abs(a - b) <= tol
end
local function makePet(rarity: string)
	P("hush", "1")
	P("hatchSeconds", "1")
	P("steal", rarity)
	P("place")
	task.wait(1.6)
	P("hatchNow")
	task.wait(1.4)
end

local walls: { { name: string, plant: string, run: () -> (boolean, any) } } = {}
local function wall(name: string, plant: string, run: () -> (boolean, any))
	table.insert(walls, { name = name, plant = plant, run = run })
end

wall("steal_hold", "no_weld", function()
	P("hush", "1")
	local s0 = P("state")
	local r = P("steal", "Golden")
	task.wait(0.4)
	local s = P("state")
	local e = s.player.egg
	local ok = s0.stealPromptHold ~= nil
		and s0.stealPromptHold >= 1
		and r.ok == true
		and e ~= nil
		and e.weld == true
		and e.dist <= 3
		and e.inFront == true
	return ok, { holdDuration = s0.stealPromptHold, stolen = r.ok, egg = e }
end)

wall("carry_slow", "no_penalty", function()
	P("hush", "1")
	P("setSpeed", "16")
	task.wait(0.2)
	local before = P("state").player.walkSpeed
	P("steal", "Golden")
	task.wait(0.3)
	local after = P("state").player.walkSpeed
	return near(after, before * Config.Walk.CarryMult, 0.05), { before = before, after = after, expected = before * Config.Walk.CarryMult }
end)

wall("carry_hud", "no_tag", function()
	P("hush", "1")
	P("steal", "Golden")
	task.wait(0.8)
	local on = P("state")
	P("drop")
	task.wait(0.8)
	local off = P("state")
	local h = on.hud or {}
	local h2 = off.hud or {}
	local ok = on.player.tag == true
		and h.banner == true
		and h.vignette == true
		and h.drop == true
		and off.player.tag == false
		and h2.banner == false
		and h2.vignette == false
		and h2.drop == false
	return ok,
		{
			tag = on.player.tag,
			hud = { banner = h.banner, vignette = h.vignette, drop = h.drop },
			afterDrop = { tag = off.player.tag, banner = h2.banner, vignette = h2.vignette, drop = h2.drop },
		}
end)

wall("guard_wakes_and_gates", "never_wakes", function()
	P("reset") -- the plant stays; drive resets again and keeps it
	local before = P("state").hootie
	local slow = P("drive", "16")
	local fast = P("drive", "30")
	local ok = before.state == "asleep"
		and before.zzz == true
		and before.lidsShut == true
		and before.glow == false
		and slow.outcome == "caught"
		and slow.wake >= 0
		and slow.wake <= Config.Guard.WakeWithin
		and fast.outcome == "safe"
		and fast.bonks == 0
	return ok, { asleepBefore = { zzz = before.zzz, lidsShut = before.lidsShut, glow = before.glow }, speed16 = slow, speed30 = fast }
end)

wall("home_line_safe", "line_does_nothing", function()
	P("hush", "1")
	P("steal", "Golden|0,4,-20")
	task.wait(0.3)
	local h = P("bonk", "hootie")
	local r = P("bonk", "scrambles")
	task.wait(0.2)
	local s = P("state")
	local ok = h.landed == false
		and r.landed == false
		and s.player.flopped == false
		and s.player.carrying == "Golden"
		and s.player.egg ~= nil
	return ok, { hootieLanded = h.landed, panLanded = r.landed, flopped = s.player.flopped, carrying = s.player.carrying }
end)

wall("treadmill_trains", "frozen_feed", function()
	P("hush", "1")
	local s0 = P("state")
	P("tp", "-20,3,10")
	task.wait(8.3)
	local s1 = P("state")
	local gain = s1.player.stat - s0.player.stat
	local ticks = s1.treadmill.feedTicks - s0.treadmill.feedTicks
	local ok = gain >= 10 and s1.treadmill.pops >= 10 and ticks >= 5
	return ok,
		{ statBefore = s0.player.stat, statAfter = s1.player.stat, pops = s1.treadmill.pops, feedTicks = ticks, reelY = s1.treadmill.reelY }
end)

wall("pan_bonk", "pan_no_drop", function()
	P("hush", "1")
	P("tp", "0,3,-80") -- Scrambles is put 6 studs from the player: they must be in the lane, not the safe yard
	local t = P("scramblesTake")
	local r = P("swingAtScrambles")
	local ok = t.ok == true
		and r.scramblesCarriedBefore == true
		and r.scramblesFlopped == true
		and r.flopFor >= 1
		and r.scramblesCarryingAfter == false
		and r.eggs.Egg_Mint == "ground"
	return ok,
		{
			took = t.ok,
			flopped = r.scramblesFlopped,
			flopFor = r.flopFor,
			droppedEgg = r.scramblesCarryingAfter == false,
			mintEgg = r.eggs.Egg_Mint,
		}
end)

wall("rival_steals_back", "rival_idle", function()
	-- R3: start from a known place (a leftover Scrambles flung over the lane wall by an earlier wall or a walk made this wall unreachable)
	P("reset")
	task.wait(1.6) -- the previous wall's last swing and flop settle (a wall that starts at once reads their leftovers)
	P("hush", "1")
	P("steal", "Golden|0,3,-100")
	local t0 = os.clock()
	local s
	repeat
		task.wait(0.25)
		s = P("state")
	until s.scrambles.carrying or os.clock() - t0 > 9
	local took = s.scrambles.carrying
	local tookAt = os.clock() - t0
	local playerHit = s.panHits >= 1 or s.player.flopped
	local back = { scramblesFlopped = false, scramblesCarryingAfter = true }
	if took then
		back = P("swingAtScrambles")
	end
	local ok = took == true and tookAt <= 9 and playerHit and back.scramblesFlopped == true and back.scramblesCarryingAfter == false
	return ok,
		{
			scramblesCarried = took,
			secondsToSteal = tookAt,
			playerBonked = playerHit,
			panHitReturnedEgg = back.scramblesCarryingAfter == false,
			diag = { scr = s.scrambles, back = back, panHits = s.panHits, plant = s.plant },
		}
end)

-- R4: the victim's beat. A bonked carrier drops the egg; for Config.Steal.RegrabWindow only the victim may lift it. Scenario A: the victim regrabs
-- at 1.5 s and keeps it. Scenario B: nobody does, and Scrambles holds it by 2.5 s (and not before the window ends). Plant no_window: the egg is
-- free to him at once, so the victim's regrab at 1.5 s finds it gone.
local function bonkedEgg(): number?
	P("reset")
	task.wait(1.0)
	P("hush", "1")
	P("steal", "Golden|0,3,-100")
	local t0 = os.clock()
	repeat
		task.wait(0.05)
	until P("window").ground or os.clock() - t0 > 9
	if not P("window").ground then
		return nil
	end
	return os.clock()
end
local function at(t0: number, secs: number)
	local d = t0 + secs - os.clock()
	if d > 0 then
		task.wait(d)
	end
end
wall("regrab_window", "no_window", function()
	local a0 = bonkedEgg()
	if not a0 then
		return false, { bonk = "never landed" }
	end
	at(a0, 0.5)
	local early = P("window")
	at(a0, 1.5)
	local rg = P("regrab")
	at(a0, 2.7)
	local keptA = P("window")
	local sA = P("state")
	local b0 = bonkedEgg()
	if not b0 then
		return false, { bonk = "B never landed" }
	end
	at(b0, 1.0)
	local inside = P("window")
	at(b0, 2.6)
	local after = P("window")
	local ok = early.ground == true
		and early.windowLeft > 0.5
		and near(early.hold, Config.Steal.RegrabHold, 0.001)
		and early.distance == Config.Steal.RegrabDistance
		and early.victimIsPlayer == true
		and early.scramblesCarrying == false
		and rg.ok == true
		and keptA.playerCarrying == true
		and keptA.scramblesCarrying == false
		and sA.player.carrying == "Golden"
		and inside.ground == true
		and inside.scramblesCarrying == false
		and after.scramblesCarrying == true
	return ok, {
		window = Config.Steal.RegrabWindow,
		hold = early.hold,
		distance = early.distance,
		leftAt0_5 = early.windowLeft,
		victimRegrabAt1_5 = rg.ok,
		victimKeptAt2_7 = keptA.playerCarrying,
		scramblesHadItInsideWindow = inside.scramblesCarrying,
		scramblesHasItAt2_6 = after.scramblesCarrying,
	}
end)

-- R4: the yard's edge holds. A character at WalkSpeed 30 runs at 8 points outside the fence (four sides, the two front runs beside the gate, two
-- corners) and must stay inside. Plant fence_gap: one panel of the east edge stops colliding and the run through it leaves.
wall("fence_holds", "fence_gap", function()
	local targets = { "0,55", "55,0", "-55,0", "-21,-55", "21,-55", "55,55", "-55,55", "55,-25" }
	local worst, firstOut, results = -99, nil, {}
	for _, t in targets do
		local r = P("fenceRun", t)
		table.insert(results, t .. "=" .. tostring(r.over))
		if r.over and r.over > worst then
			worst = r.over
		end
		if (r.over == nil or r.over > 1.2) and not firstOut then
			firstOut = t
		end
	end
	P("reset")
	return firstOut == nil, { worstOverEdge = worst, firstEscape = firstOut, runs = results }
end)

wall("hatch_flow", "no_card", function()
	P("hush", "1")
	P("hatchSeconds", "2")
	P("steal", "Golden")
	local placed = P("place")
	task.wait(0.4)
	local counting = P("state").pads[1]
	task.wait(2.2)
	local ready = P("state").pads[1]
	local h = P("hatchNow")
	task.wait(1.4)
	local s1 = P("state")
	task.wait(3)
	local s2 = P("state")
	local pet = s1.pets[1]
	local pet2 = s2.pets[1]
	local ok = Config.Hatch.Seconds == 15
		and placed.ok == true
		and counting.state == "counting"
		and string.find(counting.text or "", "Egg") ~= nil
		and ready.state == "ready"
		and ready.text == "READY!"
		and ready.prompt == true
		and h.ok == true
		and pet ~= nil
		and pet.rarity == "Golden"
		and pet.card == true
		and pet2 ~= nil
		and pet2.dist <= Config.Hatch.PetFollowDistance
	return ok,
		{
			defaultSeconds = Config.Hatch.Seconds,
			counting = counting.text,
			ready = ready.text,
			pet = pet,
			followDistance = pet2 and pet2.dist,
		}
end)

wall("cash_pops", "pop_without_cash", function()
	makePet("Golden")
	local a = P("state")
	task.wait(3.3)
	local b = P("state")
	local pops = b.petsPaid.popsMade - a.petsPaid.popsMade
	local cash = b.player.cash - a.player.cash
	local hudCash = b.hud and b.hud.cash
	local pay = Config.Rarities.Golden.Payout
	-- the client's report may trail the server by one tick: the HUD reads this cash or the cash one payout before
	local hudOk = hudCash == "$" .. tostring(b.player.cash) or hudCash == "$" .. tostring(b.player.cash - pay)
	local ok = pops >= 3 and cash == pops * pay and hudOk
	return ok, { pops = pops, cashGained = cash, expected = pops * Config.Rarities.Golden.Payout, hudCash = hudCash, cash = b.player.cash }
end)

wall("look_floor", "grey_part", function()
	local bad, meshBad, total = {}, {}, 0
	local grey = Color3.fromRGB(163, 162, 165)
	for _, d in workspace.NestHeist:GetDescendants() do
		if d:IsA("BasePart") and not (d:FindFirstAncestor("Fx") and d:FindFirstAncestor("Fx").Parent == workspace.NestHeist) then
			total += 1
			if d:GetAttribute("Deliberate") ~= true or (d.Material == Enum.Material.Plastic and d.Color == grey) then
				table.insert(bad, d:GetFullName())
			end
			if
				d:IsA("MeshPart")
				and d.TextureID == ""
				and not (d:FindFirstAncestorOfClass("Model") and d:FindFirstAncestorOfClass("Model"):FindFirstChildOfClass("Humanoid"))
			then
				table.insert(meshBad, d:GetFullName())
			end
		end
	end
	local techInfo = P("tech")
	-- Technology cannot be read from the MCP or set by script here: when the game cannot read it either, say so (techRead) and do not fail on it
	local tech = techInfo.future == true or techInfo.readable == false
	local ok = #bad == 0 and #meshBad == 0 and tech
	return ok,
		{
			parts = total,
			ungreyOrUndeliberate = { count = #bad, first = bad[1] },
			bareMeshes = #meshBad,
			future = tech,
			techRead = techInfo,
		}
end)

wall("no_tpose", "no_animate", function()
	task.wait(1.4) -- long enough for the previous wall's last pan swing (a 0.65 s track) to end: it would count as a playing track
	local s = P("state")
	local ok = s.scrambles.tracks >= 1 and s.player.animate == true and s.hootie.pose ~= nil and s.hootie.pose ~= ""
	return ok, { scramblesTracks = s.scrambles.tracks, playerAnimate = s.player.animate, hootiePose = s.hootie.pose }
end)

-- ---------------------------------------------------------------------------------------------------------------------------------
if MODE == "phone_prep" then
	P("plant", "")
	P("reset")
	if PHONE_PLANT ~= "" then
		P("plant", PHONE_PLANT)
	end
	P("hush", "1")
	P("steal", "Golden")
	print(HttpService:JSONEncode({ phone = "prepared", plant = PHONE_PLANT }))
	return
elseif MODE == "phone_clear" then
	P("plant", "")
	P("reset")
	print(HttpService:JSONEncode({ phone = "cleared" }))
	return
end

-- an explicit order (a list of wall names in _G.NH_ORDER) proves the walls do not lean on each other's leftovers
local ORDER = (_G :: any).NH_ORDER
if ORDER then
	local byName = {}
	for _, w in walls do
		byName[w.name] = w
	end
	local ordered = {}
	for _, n in ORDER do
		assert(byName[n], "NH_ORDER names an unknown wall: " .. tostring(n))
		table.insert(ordered, byName[n])
	end
	assert(#ordered == #walls, "NH_ORDER must name every wall once")
	walls = ordered
end
local greenClean, redPlanted, count = 0, 0, 0
for _, w in walls do
	if MODE == "all" or MODE == w.name then
		count += 1
		P("plant", "")
		P("reset")
		local ok, measured = w.run()
		show(w.name, ok, measured)
		if ok then
			greenClean += 1
		end
		P("plant", "")
		P("reset")
		P("plant", w.plant)
		local pok, pm = w.run()
		show(w.name, pok, pm, w.plant)
		if not pok then
			redPlanted += 1
		end
		P("plant", "")
		P("reset")
	end
end
print(HttpService:JSONEncode({
	summary = { walls = count, greenClean = greenClean, redPlanted = redPlanted, ok = greenClean == count and redPlanted == count },
}))
