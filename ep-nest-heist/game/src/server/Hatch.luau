-- Place and hatch: step on a pen pad carrying an egg and it sets down; a BillboardGui counts 15 s, reads READY!, a Hatch prompt opens it:
-- wobble, crack, pop, the pet scales up with a rarity card and follows its owner (AlignPosition + AlignOrientation) paying cash every second.
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local RunService = game:GetService("RunService")
local Players = game:GetService("Players")
local TweenService = game:GetService("TweenService")
local NH = ReplicatedStorage:WaitForChild("NestHeist")
local Config = require(NH:WaitForChild("Config"))
local Art = require(script.Parent.Art)
local Util = require(script.Parent.Util)
local Egg = require(script.Parent.Egg)
local Plants = require(script.Parent.Plants)
local Sfx = require(script.Parent.Sfx)

local Hatch = {}
Hatch.pads = {} :: { { part: Part, egg: Model?, readyAt: number, state: string } }
Hatch.pets = {} :: { { model: Model, owner: Player, payout: number, rarity: string } }
Hatch.seconds = Config.Hatch.Seconds
Hatch.popsMade = 0
Hatch.cardsMade = 0
Hatch.cashPaid = 0

local function board(egg: Model, text: string, color: Color3)
	local shell = egg.PrimaryPart :: BasePart
	local gui = shell:FindFirstChild("Timer") :: BillboardGui?
	if not gui then
		gui = Instance.new("BillboardGui")
		gui.Name = "Timer"
		gui.Size = UDim2.fromOffset(180, 50)
		gui.StudsOffset = Vector3.new(0, 3.4, 0)
		gui.AlwaysOnTop = true
		local l = Instance.new("TextLabel")
		l.Name = "Text"
		l.BackgroundTransparency = 1
		l.Size = UDim2.fromScale(1, 1)
		l.TextScaled = true
		l.Font = Enum.Font.FredokaOne
		l.TextStrokeTransparency = 0
		l.Parent = gui
		gui.Parent = shell
	end
	local l = gui.Text :: TextLabel
	l.Text = text
	l.TextColor3 = color
end

local function card(model: Model, rarity: string)
	if Plants.is("no_card") then
		return
	end
	local info = Config.Rarities[rarity]
	local root = model.PrimaryPart :: BasePart
	local gui = Instance.new("BillboardGui")
	gui.Name = "RarityCard"
	gui.Size = UDim2.fromOffset(300, 70)
	gui.StudsOffset = Vector3.new(0, 4, 0)
	gui.AlwaysOnTop = true
	local l = Instance.new("TextLabel")
	l.BackgroundColor3 = Color3.fromRGB(24, 26, 40)
	l.BackgroundTransparency = 0.2
	l.Size = UDim2.fromScale(1, 1)
	l.Text = string.format("%s  |  %s  |  $%d/s", info.Tier, info.Pet, info.Payout)
	l.TextColor3 = Art.c3(info.Tag)
	l.TextScaled = true
	l.Font = Enum.Font.FredokaOne
	l.Parent = gui
	local corner = Instance.new("UICorner")
	corner.CornerRadius = UDim.new(0, 12)
	corner.Parent = l
	gui.Parent = root
	Hatch.cardsMade += 1
	Sfx.play("chime", root.Position)
	TweenService:Create(gui, TweenInfo.new(2.5, Enum.EasingStyle.Quad), { StudsOffset = Vector3.new(0, 7, 0) }):Play()
	task.delay(3.2, function()
		TweenService:Create(l, TweenInfo.new(0.5), { TextTransparency = 1, BackgroundTransparency = 1 }):Play()
		task.delay(0.6, function()
			gui:Destroy()
		end)
	end)
end

local function tintChick(model: Model, rarity: string)
	local info = Config.Rarities[rarity]
	local body = Art.c3(info.Color)
	if rarity == "Speckled" then
		body = Color3.fromRGB(255, 232, 130)
	end
	for _, n in { "Body", "Head" } do
		(model:FindFirstChild(n) :: BasePart).Color = body
	end
	for _, n in { "WingL", "WingR" } do
		(model:FindFirstChild(n) :: BasePart).Color = body:Lerp(Color3.new(0, 0, 0), 0.12)
	end
	if rarity == "Golden" then
		for _, d in model:GetChildren() do
			if d:IsA("BasePart") and (d.Name == "Body" or d.Name == "Head" or d.Name:sub(1, 4) == "Wing") then
				d.Material = Enum.Material.Metal
				d.Reflectance = 0.1
			end
		end
		local sp = Instance.new("ParticleEmitter")
		sp.Texture = "rbxasset://textures/particles/sparkles_main.dds"
		sp.Rate = 10
		sp.Lifetime = NumberRange.new(0.8, 1.2)
		sp.Speed = NumberRange.new(1, 2)
		sp.LightEmission = 1
		sp.Size = NumberSequence.new({ NumberSequenceKeypoint.new(0, 0.6), NumberSequenceKeypoint.new(1, 0) })
		sp.Parent = model.PrimaryPart
	end
end

local function follow(model: Model, owner: Player)
	local root = model.PrimaryPart :: BasePart
	local ownerRoot = Util.root(owner.Character)
	if not ownerRoot then
		return
	end
	local a0 = Instance.new("Attachment")
	a0.Name = "PetAttach"
	a0.Parent = root
	local a1 = Instance.new("Attachment")
	a1.Name = "PetFollow_" .. model.Name
	a1.Position = Vector3.new(3, -1, 3)
	a1.Parent = ownerRoot
	local ap = Instance.new("AlignPosition")
	ap.Attachment0 = a0
	ap.Attachment1 = a1
	ap.MaxForce = 1e6
	ap.MaxVelocity = 60
	ap.Responsiveness = 25
	ap.RigidityEnabled = false
	ap.Parent = root
	local ao = Instance.new("AlignOrientation")
	ao.Attachment0 = a0
	ao.Attachment1 = a1
	ao.MaxTorque = 1e6
	ao.Responsiveness = 25
	ao.Parent = root
	root:SetNetworkOwner(nil)
	RunService.Heartbeat:Connect(function()
		if a1.Parent then
			a1.Position = Vector3.new(3, -1 + math.sin(os.clock() * 5) * 0.35, 3)
		end
	end)
end

local function spawnPet(owner: Player, rarity: string, at: CFrame)
	local info = Config.Rarities[rarity]
	local tmpl = workspace.NestHeist.Art:FindFirstChild(if rarity == "Golden" then "Goldie" else "Chick")
	local model = tmpl:Clone()
	model.Name = info.Pet .. "_" .. owner.Name
	tintChick(model, rarity)
	model.Parent = workspace.NestHeist:FindFirstChild("Pets")
	model:PivotTo(at + Vector3.new(0, 1.6, 0))
	for _, d in model:GetDescendants() do
		if d:IsA("BasePart") then
			d.Anchored = false
			d.CanCollide = false
		end
	end
	-- scale up from nothing
	model:ScaleTo(0.05)
	local nv = Instance.new("NumberValue")
	nv.Value = 0.05
	nv.Changed:Connect(function(v)
		model:ScaleTo(math.max(v, 0.05))
	end)
	local tw = TweenService:Create(nv, TweenInfo.new(0.6, Enum.EasingStyle.Back), { Value = 1 })
	tw:Play()
	tw.Completed:Connect(function()
		nv:Destroy()
	end)
	follow(model, owner)
	card(model, rarity)
	table.insert(Hatch.pets, { model = model, owner = owner, payout = info.Payout, rarity = rarity })
	model:SetAttribute("Rarity", rarity)
	model:SetAttribute("Payout", info.Payout)
	model:SetAttribute("Owner", owner.UserId)
end

local function wobbleAndPop(egg: Model, owner: Player, rarity: string)
	local cf = egg:GetPivot()
	for i = 1, Config.Hatch.WobbleCount do
		local dir = if i % 2 == 0 then -1 else 1
		Util.tweenPivot(egg, cf * CFrame.Angles(0, 0, math.rad(14 * dir)), 0.12)
		Util.tweenPivot(egg, cf, 0.1)
	end
	-- crack: dark seams appear on the shell
	local shell = egg.PrimaryPart :: BasePart
	for i = 1, 3 do
		local seam = Art.part(egg, {
			Name = "Crack" .. i,
			Size = Vector3.new(0.12, 1.4, 0.12),
			CFrame = shell.CFrame * CFrame.new((i - 2) * 0.55, 0.3 * i - 0.5, -1.33) * CFrame.Angles(0, 0, math.rad(20 * (i - 2))),
			Color = Color3.fromRGB(60, 40, 30),
			Material = Enum.Material.SmoothPlastic,
			CanCollide = false,
		})
		Art.weld(shell, seam)
	end
	task.wait(0.3)
	-- pop in white
	local flash = Art.part(workspace.NestHeist.Fx, {
		Name = "PopFlash",
		Size = Vector3.new(2, 2, 2),
		CFrame = cf,
		Color = Color3.fromRGB(255, 255, 255),
		Material = Enum.Material.Neon,
		Shape = "Ball",
		CanCollide = false,
		CastShadow = false,
	})
	TweenService:Create(flash, TweenInfo.new(0.35), { Size = Vector3.new(8, 8, 8), Transparency = 1 }):Play()
	game:GetService("Debris"):AddItem(flash, 0.5)
	egg:Destroy()
	spawnPet(owner, rarity, cf)
end

local function tryPlace(char: Model, owner: Player)
	local egg = Egg.carriedBy(char)
	local root = Util.root(char)
	if not egg or not root or not Util.isSafe(root.Position) then
		return
	end
	for _, pad in Hatch.pads do
		if pad.state == "empty" then
			local d = (Vector3.new(pad.part.Position.X, 0, pad.part.Position.Z) - Vector3.new(root.Position.X, 0, root.Position.Z)).Magnitude
			if d < 3.8 then
				pad.state = "counting"
				pad.egg = egg
				pad.readyAt = os.clock() + Hatch.seconds
				Egg.placeAt(char, egg, CFrame.new(pad.part.Position + Vector3.new(0, 2.2, 0)))
				egg:SetAttribute("Owner", owner.UserId)
				egg:SetAttribute("PadState", "counting")
				return
			end
		end
	end
end

function Hatch.placeNow(player: Player): boolean -- the probe's door: the same placement a step onto a pad makes
	local char = player.Character
	local root = Util.root(char)
	if not char or not root then
		return false
	end
	for _, pad in Hatch.pads do
		if pad.state == "empty" then
			root.CFrame = CFrame.new(pad.part.Position + Vector3.new(0, 3, 0))
			tryPlace(char, player)
			return pad.state == "counting"
		end
	end
	return false
end

-- the Hatch prompt's action (and the probe's door): wobble, crack, pop, pet
function Hatch.hatch(pad, player: Player): boolean
	local egg = pad.egg
	if not egg or pad.state ~= "ready" or player.UserId ~= egg:GetAttribute("Owner") then
		return false
	end
	pad.state = "hatching"
	local pp = (egg.PrimaryPart :: BasePart):FindFirstChildOfClass("ProximityPrompt")
	if pp then
		pp:Destroy()
	end
	task.spawn(function()
		wobbleAndPop(egg, player, egg:GetAttribute("Rarity"))
		pad.state = "empty"
		pad.egg = nil
	end)
	return true
end

function Hatch.init(padParts: { Part })
	for _, p in padParts do
		table.insert(Hatch.pads, { part = p, egg = nil, readyAt = 0, state = "empty" })
	end
	local acc = 0
	local cashAcc = 0
	RunService.Heartbeat:Connect(function(dt)
		for _, pl in Players:GetPlayers() do
			if pl.Character and Egg.carried[pl.Character] then
				tryPlace(pl.Character, pl)
			end
		end
		acc += dt
		if acc >= 0.2 then
			acc = 0
			for _, pad in Hatch.pads do
				local egg = pad.egg
				if egg and egg.Parent and pad.state == "counting" then
					local left = pad.readyAt - os.clock()
					if left > 0 then
						board(egg, string.format("Egg %ds", math.ceil(left)), Color3.fromRGB(255, 255, 255))
					else
						pad.state = "ready"
						egg:SetAttribute("PadState", "ready")
						board(egg, "READY!", Color3.fromRGB(120, 255, 140))
						local pp = Instance.new("ProximityPrompt")
						pp.ActionText = "Hatch"
						pp.ObjectText = Config.Rarities[egg:GetAttribute("Rarity")].Display
						pp.HoldDuration = 0.3
						pp.MaxActivationDistance = 9
						pp.RequiresLineOfSight = false
						pp.Parent = egg.PrimaryPart
						pp.Triggered:Connect(function(player)
							Hatch.hatch(pad, player)
						end)
					end
				elseif pad.state ~= "empty" and (not egg or not egg.Parent) and pad.state ~= "hatching" then
					pad.state = "empty"
					pad.egg = nil
				end
			end
		end
		cashAcc += dt
		if cashAcc >= Config.Hatch.CashEvery then
			cashAcc -= Config.Hatch.CashEvery
			for i = #Hatch.pets, 1, -1 do
				local pet = Hatch.pets[i]
				if not pet.model.Parent or not pet.owner.Parent then
					table.remove(Hatch.pets, i)
				else
					Util.pop(
						(pet.model.PrimaryPart :: BasePart).Position + Vector3.new(0, 3, 0),
						"+$" .. pet.payout,
						Color3.fromRGB(90, 240, 120),
						30,
						1
					)
					Hatch.popsMade += 1
					if not Plants.is("pop_without_cash") then
						pet.owner:SetAttribute("Cash", (pet.owner:GetAttribute("Cash") or 0) + pet.payout)
						Hatch.cashPaid += pet.payout
					end
				end
			end
		end
	end)
end

function Hatch.reset()
	for _, pet in Hatch.pets do
		pet.model:Destroy()
	end
	table.clear(Hatch.pets)
	for _, pad in Hatch.pads do
		if pad.egg then
			pad.egg:Destroy()
		end
		pad.egg = nil
		pad.state = "empty"
	end
	Hatch.seconds = Config.Hatch.Seconds
	Hatch.popsMade, Hatch.cardsMade, Hatch.cashPaid = 0, 0, 0
end

return Hatch
