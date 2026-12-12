-- Eggs: steal (ProximityPrompt hold, after Roblox's ProximityPrompt reference), carry (WeldConstraint in front of the chest, arms raised by
-- ArmPose on the AnimationConstraint shoulders, overhead BillboardGui tag), drop, roll back to the nest, place. Works for any character (a player or Scrambles).
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Players = game:GetService("Players")
local NH = ReplicatedStorage:WaitForChild("NestHeist")
local Config = require(NH:WaitForChild("Config"))
local ArmPose = require(NH:WaitForChild("ArmPose"))
local Art = require(script.Parent.Art)
local Util = require(script.Parent.Util)
local Speed = require(script.Parent.Speed)
local Plants = require(script.Parent.Plants)
local Sfx = require(script.Parent.Sfx)

local Egg = {}
Egg.carried = {} :: { [Model]: Model } -- character -> egg
Egg.carrierOf = {} :: { [Model]: Model } -- egg -> character
Egg.Stolen = Instance.new("BindableEvent") -- (player, egg, clock) when an egg is lifted off its nest
Egg.lastStolenAt = 0
Egg.nests = {} :: { { cf: CFrame, rarity: string, egg: Model? } }

local function folder(): Folder
	local nh = workspace:WaitForChild("NestHeist")
	local f = nh:FindFirstChild("Eggs")
	if not f then
		f = Instance.new("Folder")
		f.Name = "Eggs"
		f.Parent = nh
	end
	return f :: Folder
end

local function prompt(egg: Model): ProximityPrompt
	return (egg.PrimaryPart :: BasePart):FindFirstChildOfClass("ProximityPrompt") :: ProximityPrompt
end

local function setPrompt(egg: Model, enabled: boolean, action: string?, hold: number?)
	local p = prompt(egg)
	p.Enabled = enabled
	p.MaxActivationDistance = Config.Steal.Distance
	if action then
		p.ActionText = action
	end
	if hold then
		p.HoldDuration = hold
	end
end

-- the regrab window: only the victim may lift the dropped egg until OwnerOnlyUntil. Every path that moves an egg on clears it (clearWindow),
-- and the closing timer carries a token, so a timer from an earlier window can never end a later one.
local function clearWindow(egg: Model)
	egg:SetAttribute("OwnerOnlyUntil", nil)
	egg:SetAttribute("VictimId", nil)
	egg:SetAttribute("WindowToken", (egg:GetAttribute("WindowToken") or 0) + 1)
end

local function openWindow(egg: Model, victim: Player)
	clearWindow(egg)
	local token = egg:GetAttribute("WindowToken")
	egg:SetAttribute("OwnerOnlyUntil", os.clock() + Config.Steal.RegrabWindow)
	egg:SetAttribute("VictimId", victim.UserId)
	setPrompt(egg, true, "Grab back!", Config.Steal.RegrabHold)
	prompt(egg).MaxActivationDistance = Config.Steal.RegrabDistance
	task.delay(Config.Steal.RegrabWindow, function()
		if egg.Parent and egg:GetAttribute("WindowToken") == token and egg:GetAttribute("State") == "ground" then
			clearWindow(egg)
			setPrompt(egg, true, "Grab", Config.Steal.GrabHoldDuration)
		end
	end)
end

-- seconds of the victim-only window left on this egg (0 when it is open to everyone)
function Egg.windowLeft(egg: Model): number
	local u = egg:GetAttribute("OwnerOnlyUntil")
	return if u then math.max(0, u - os.clock()) else 0
end

function Egg.create(rarity: string, nestCF: CFrame, nestIndex: number?): Model
	local info = Config.Rarities[rarity]
	local artFolder = workspace.NestHeist.Art
	-- per-rarity egg templates carry a SurfaceAppearance tint (a MeshPart's TextureID ignores Color, and a script cannot write ColorMap)
	local tmpl = artFolder:FindFirstChild("EggShell_" .. rarity) or artFolder:FindFirstChild("EggShell")
	local egg = tmpl:Clone()
	egg.Name = "Egg_" .. rarity
	local shell = egg.PrimaryPart :: BasePart
	shell.Color = Art.c3(info.Color)
	if rarity == "Golden" then
		shell.Material = Enum.Material.Metal
		shell.Reflectance = 0.15
		local sp = Instance.new("ParticleEmitter")
		sp.Texture = "rbxasset://textures/particles/sparkles_main.dds"
		sp.Rate = 8
		sp.Lifetime = NumberRange.new(0.8, 1.4)
		sp.Speed = NumberRange.new(1, 3)
		sp.Size = NumberSequence.new({ NumberSequenceKeypoint.new(0, 0.7), NumberSequenceKeypoint.new(1, 0) })
		sp.LightEmission = 1
		sp.Color = ColorSequence.new(Color3.fromRGB(255, 230, 120))
		sp.Parent = shell
	end
	for _, d in egg:GetChildren() do
		if string.sub(d.Name, 1, 7) == "Speckle" then
			(d :: BasePart).Color = if rarity == "Golden"
				then Color3.fromRGB(255, 240, 150)
				elseif rarity == "Mint" then Color3.fromRGB(60, 140, 100)
				else Color3.fromRGB(120, 84, 50)
		end
	end
	egg:SetAttribute("Rarity", rarity)
	egg:SetAttribute("State", "nest")
	egg:SetAttribute("NestIndex", nestIndex or 0)
	egg:SetAttribute("NestCF", nestCF)
	local pp = Instance.new("ProximityPrompt")
	pp.ActionText = "Steal"
	pp.ObjectText = info.Display
	pp.HoldDuration = Config.Steal.HoldDuration
	pp.MaxActivationDistance = Config.Steal.Distance
	pp.RequiresLineOfSight = false
	pp.Parent = shell
	pp.Triggered:Connect(function(player)
		Egg.steal(player, egg)
	end)
	egg.Parent = folder()
	egg:PivotTo(nestCF)
	Util.setAnchored(egg, true)
	Util.setCollide(egg, false)
	return egg
end

function Egg.spawnNests()
	local W = Config.World
	for i, x in W.NestXs do
		local rarity = Config.NestOrder[i]
		local cf = CFrame.new(x, if Art.asset("Nest") then 4.7 else 2.2, W.NestZ)
		local slot = { cf = cf, rarity = rarity, egg = nil }
		slot.egg = Egg.create(rarity, cf, i)
		Egg.nests[i] = slot
	end
end

-- the carry pose: both arms forward. The pose is an attribute (ArmRaiseDeg) that ArmPose applies on the joints (client for a player, server for an NPC)
function Egg.raiseArms(char: Model, raised: boolean)
	char:SetAttribute("ArmRaiseDeg", if raised then Config.Steal.ArmRaiseDeg else 0)
	if not Players:GetPlayerFromCharacter(char) then
		ArmPose.hook(char)
	end
end

local function tag(char: Model, egg: Model)
	if Plants.is("no_tag") then
		return
	end
	local head = char:FindFirstChild("Head")
	if not head then
		return
	end
	local info = Config.Rarities[egg:GetAttribute("Rarity")]
	local gui = Instance.new("BillboardGui")
	gui.Name = "CarryTag"
	gui.Size = UDim2.fromOffset(220, 44)
	gui.StudsOffset = Vector3.new(0, 3, 0)
	gui.AlwaysOnTop = true
	local l = Instance.new("TextLabel")
	l.BackgroundTransparency = 1
	l.Size = UDim2.fromScale(1, 1)
	l.Text = info.Display
	l.TextColor3 = Art.c3(info.Tag)
	l.TextStrokeTransparency = 0
	l.Font = Enum.Font.FredokaOne
	l.TextScaled = true
	l.Parent = gui
	gui.Parent = head
end

function Egg.carriedBy(char: Model?): Model?
	return char and Egg.carried[char]
end

function Egg.carryBy(char: Model, egg: Model)
	local root = Util.root(char) :: BasePart
	local shell = egg.PrimaryPart :: BasePart
	egg:SetAttribute("State", "carried")
	egg:SetAttribute("Carrier", char.Name)
	clearWindow(egg)
	setPrompt(egg, false)
	Util.setAnchored(egg, false)
	Util.setCollide(egg, false)
	for _, d in egg:GetDescendants() do
		if d:IsA("BasePart") then
			d.Massless = true
		end
	end
	local o = Config.Steal.CarryOffset
	egg:PivotTo(root.CFrame * CFrame.new(o[1], o[2], o[3]))
	if not Plants.is("no_weld") then
		local w = Instance.new("WeldConstraint")
		w.Name = "CarryWeld"
		w.Part0 = root
		w.Part1 = shell
		w.Parent = shell
	else
		Util.setAnchored(egg, true) -- the plant leaves the egg hanging in the air
	end
	Egg.carried[char] = egg
	Egg.carrierOf[egg] = char
	tag(char, egg)
	Egg.raiseArms(char, true)
	local hum = char:FindFirstChildOfClass("Humanoid")
	if hum then
		hum:UnequipTools()
	end
	local player = Players:GetPlayerFromCharacter(char)
	if player then
		player:SetAttribute("Carrying", egg:GetAttribute("Rarity"))
		Speed.refresh(player)
	end
end

-- let go of whatever this character carries (no placement); returns the egg
function Egg.release(char: Model): Model?
	local egg = Egg.carried[char]
	if not egg then
		return nil
	end
	Egg.carried[char] = nil
	Egg.carrierOf[egg] = nil
	local shell = egg.PrimaryPart :: BasePart
	local w = shell:FindFirstChild("CarryWeld")
	if w then
		w:Destroy()
	end
	local head = char:FindFirstChild("Head")
	local t = head and head:FindFirstChild("CarryTag")
	if t then
		t:Destroy()
	end
	egg:SetAttribute("Carrier", nil)
	Egg.raiseArms(char, false)
	local player = Players:GetPlayerFromCharacter(char)
	if player then
		player:SetAttribute("Carrying", "")
		Speed.refresh(player)
	end
	return egg
end

function Egg.steal(player: Player, egg: Model): boolean
	local char = player.Character
	if not Util.alive(char) or Egg.carried[char :: Model] then
		return false
	end
	local state = egg:GetAttribute("State")
	if state ~= "nest" and state ~= "ground" then
		return false
	end
	local left = Egg.windowLeft(egg)
	local victimId = egg:GetAttribute("VictimId")
	local flopped = (char :: Model):GetAttribute("FlopUntil") and (char :: Model):GetAttribute("FlopUntil") > os.clock()
	if left > 0 and victimId ~= player.UserId then
		return false -- the victim's beat: nobody else
	end
	if flopped and not (left > 0 and victimId == player.UserId) then
		return false
	end
	local fromNest = state == "nest"
	Egg.carryBy(char :: Model, egg)
	local info = Config.Rarities[egg:GetAttribute("Rarity")]
	Util.toast(player, "You stole a " .. info.Display .. "!", Art.c3(info.Tag))
	Sfx.play("pop", (Util.root(char) :: BasePart).Position)
	if fromNest then
		Egg.lastStolenAt = os.clock()
		Egg.Stolen:Fire(player, egg, Egg.lastStolenAt)
	end
	return true
end

-- the egg sits down where the carrier stands (ground), anchored, ready to be grabbed again
-- victimWindow: the drop is a blow's (Flop): a player victim gets the regrab window
function Egg.dropFrom(char: Model, victimWindow: boolean?): Model?
	local egg = Egg.release(char)
	if not egg then
		return nil
	end
	local root = Util.root(char) :: BasePart
	local at = root.Position + root.CFrame.LookVector * 3
	local g = Util.groundAt(at, { char, egg })
	Util.setAnchored(egg, true)
	egg:PivotTo(CFrame.new(g + Vector3.new(0, 1.75, 0)))
	egg:SetAttribute("State", "ground")
	setPrompt(egg, true, "Grab", Config.Steal.GrabHoldDuration)
	clearWindow(egg)
	local victim = Players:GetPlayerFromCharacter(char)
	if victimWindow and victim and not Plants.is("no_window") then
		openWindow(egg, victim)
	end
	return egg
end

-- roll back to the nest (Hootie's bonk, Scrambles reaching his yard)
function Egg.returnToNest(egg: Model)
	local carrier = Egg.carrierOf[egg]
	if carrier then
		Egg.release(carrier)
	end
	egg:SetAttribute("State", "returning")
	clearWindow(egg)
	setPrompt(egg, false)
	Util.setAnchored(egg, true)
	local cf = egg:GetAttribute("NestCF")
	task.spawn(function()
		Util.tweenPivot(egg, cf, 0.9, 5)
		egg:SetAttribute("State", "nest")
		setPrompt(egg, true, "Steal", Config.Steal.HoldDuration)
	end)
end

-- set an egg down on a pen pad: it is yours now and counts down (Hatch.luau). The nest gets a fresh egg a few seconds later.
function Egg.placeAt(char: Model, egg: Model, cf: CFrame)
	Egg.release(char)
	Util.setAnchored(egg, true)
	egg:PivotTo(cf)
	egg:SetAttribute("State", "placed")
	clearWindow(egg)
	setPrompt(egg, false)
	local idx = egg:GetAttribute("NestIndex")
	local slot = Egg.nests[idx]
	if slot and slot.egg == egg then
		slot.egg = nil
		task.delay(4, function()
			if not slot.egg then
				slot.egg = Egg.create(slot.rarity, slot.cf, idx)
			end
		end)
	end
end

function Egg.resetAll()
	for ch, egg in Egg.carried do
		Egg.release(ch)
		egg:SetAttribute("State", "nest")
	end
	for _, e in folder():GetChildren() do
		local idx = e:GetAttribute("NestIndex")
		local slot = Egg.nests[idx]
		if slot and slot.egg == e then
			Util.setAnchored(e, true)
			e:PivotTo(slot.cf)
			e:SetAttribute("State", "nest")
			e:SetAttribute("Carrier", nil)
			clearWindow(e)
			setPrompt(e, true, "Steal", Config.Steal.HoldDuration)
		else
			e:Destroy()
		end
	end
	for i, slot in Egg.nests do
		if not slot.egg or not slot.egg.Parent then
			slot.egg = Egg.create(slot.rarity, slot.cf, i)
		end
	end
end

function Egg.init()
	Util.remotes().DropEgg.OnServerEvent:Connect(function(player)
		local char = player.Character
		if char and Egg.carried[char] then
			Egg.dropFrom(char)
		end
	end)
end

return Egg
