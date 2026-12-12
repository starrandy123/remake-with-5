-- The treadmill: stand on the belt and the speed stat climbs +1 every 0.5 s to the cap, each tick pops "+1 SPD". Its SCREEN is a SurfaceGui
-- with a vertical feed of our own cards that scrolls up every 1.2 s with a pulsing heart (SurfaceGui + TweenService, creator-docs).
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local RunService = game:GetService("RunService")
local Players = game:GetService("Players")
local TweenService = game:GetService("TweenService")
local NH = ReplicatedStorage:WaitForChild("NestHeist")
local Config = require(NH:WaitForChild("Config"))
local Gate = require(NH:WaitForChild("Gate"))
local Util = require(script.Parent.Util)
local Speed = require(script.Parent.Speed)
local Plants = require(script.Parent.Plants)

local Treadmill = {}
Treadmill.pops = 0
Treadmill.ticks = 0

local belt: Part
local screen: Part
local feedIndex = 0
local CARD_COUNT = 6
local acc: { [Player]: number } = {}
local occupied = false
local reel: Frame

local function onBelt(pos: Vector3): boolean
	local d = belt.CFrame:PointToObjectSpace(pos)
	return math.abs(d.X) <= belt.Size.X / 2 and math.abs(d.Z) <= belt.Size.Z / 2 and d.Y > 0 and d.Y < 8
end

function Treadmill.stand(player: Player): boolean
	local root = Util.root(player.Character)
	return root ~= nil and onBelt(root.Position)
end

local CARDS = {
	{ "GOLDEN EGG", "LEGENDARY  $25/s", Color3.fromRGB(255, 200, 40) },
	{ "MINT EGG", "RARE  $9/s", Color3.fromRGB(120, 240, 170) },
	{ "SPECKLED EGG", "COMMON  $3/s", Color3.fromRGB(255, 236, 190) },
	{ "GOLDIE", "chick of the day", Color3.fromRGB(255, 214, 64) },
	{ "HOOTIE", "sleeps. mostly.", Color3.fromRGB(240, 180, 120) },
	{ "TRAIN YOUR SPEED", "outrun the owl", Color3.fromRGB(150, 220, 255) },
}

local function buildFeed()
	local gui = Instance.new("SurfaceGui")
	gui.Name = "Feed"
	-- a flat screen part (the generated console's) is thinnest along Y: its face is Top; the part-built one is thin along Z
	gui.Face = if screen:GetAttribute("FeedFace") == "Back"
		then Enum.NormalId.Back
		elseif screen.Size.Y < screen.Size.Z then Enum.NormalId.Top
		else Enum.NormalId.Front
	gui.SizingMode = Enum.SurfaceGuiSizingMode.PixelsPerStud
	gui.PixelsPerStud = 70
	gui.Parent = screen
	local bg = Instance.new("Frame")
	bg.Size = UDim2.fromScale(1, 1)
	bg.BackgroundColor3 = Color3.fromRGB(14, 14, 22)
	bg.BorderSizePixel = 0
	bg.ClipsDescendants = true
	bg.Parent = gui
	reel = Instance.new("Frame")
	reel.Name = "Reel"
	reel.BackgroundTransparency = 1
	reel.Size = UDim2.fromScale(1, CARD_COUNT + 1)
	reel.Parent = bg
	for i = 0, CARD_COUNT do
		local c = CARDS[(i % CARD_COUNT) + 1]
		local card = Instance.new("Frame")
		card.Size = UDim2.fromScale(1, 1 / (CARD_COUNT + 1))
		card.Position = UDim2.fromScale(0, i / (CARD_COUNT + 1))
		card.BackgroundColor3 = Color3.fromRGB(28, 30, 48)
		card.BorderSizePixel = 0
		card.Parent = reel
		local inset = Instance.new("UIPadding")
		inset.PaddingLeft = UDim.new(0.06, 0)
		inset.Parent = card
		local t = Instance.new("TextLabel")
		t.BackgroundTransparency = 1
		t.Size = UDim2.fromScale(0.72, 0.5)
		t.Position = UDim2.fromScale(0, 0.1)
		t.Text = c[1]
		t.TextColor3 = c[3]
		t.Font = Enum.Font.FredokaOne
		t.TextScaled = true
		t.TextXAlignment = Enum.TextXAlignment.Left
		t.Parent = card
		local s = Instance.new("TextLabel")
		s.BackgroundTransparency = 1
		s.Size = UDim2.fromScale(0.7, 0.25)
		s.Position = UDim2.fromScale(0, 0.65)
		s.Text = c[2]
		s.TextColor3 = Color3.fromRGB(220, 220, 235)
		s.Font = Enum.Font.GothamMedium
		s.TextScaled = true
		s.TextXAlignment = Enum.TextXAlignment.Left
		s.Parent = card
		-- the icon column: heart, comment, share (our own glyphs, no platform branding)
		local icons = Instance.new("TextLabel")
		icons.Name = "Heart"
		icons.BackgroundTransparency = 1
		icons.Size = UDim2.fromScale(0.2, 0.5)
		icons.Position = UDim2.fromScale(0.78, 0.25)
		icons.Text = "<3"
		icons.TextColor3 = Color3.fromRGB(255, 80, 110)
		icons.Font = Enum.Font.FredokaOne
		icons.TextScaled = true
		icons.Parent = card
	end
end

local function advanceFeed()
	if Plants.is("frozen_feed") then
		return
	end
	feedIndex += 1
	Treadmill.ticks += 1
	screen:SetAttribute("FeedTicks", Treadmill.ticks)
	local step = 1 / (CARD_COUNT + 1)
	local tw = TweenService:Create(
		reel,
		TweenInfo.new(0.35, Enum.EasingStyle.Quad),
		{ Position = UDim2.fromScale(0, -(feedIndex % CARD_COUNT) * step) }
	)
	if feedIndex % CARD_COUNT == 0 then
		reel.Position = UDim2.fromScale(0, -CARD_COUNT * step) -- the duplicate first card is on screen: snap to the real first
		tw = TweenService:Create(reel, TweenInfo.new(0.01), { Position = UDim2.fromScale(0, 0) })
	end
	tw:Play()
	local heart = reel:GetChildren()[(feedIndex % CARD_COUNT) + 1]
	local h = heart and heart:FindFirstChild("Heart") :: TextLabel?
	if h then
		h.TextSize = 40
		TweenService:Create(h, TweenInfo.new(0.3, Enum.EasingStyle.Back), { Rotation = 8 }):Play()
		task.delay(0.3, function()
			TweenService:Create(h, TweenInfo.new(0.3), { Rotation = 0 }):Play()
		end)
	end
end

-- a test's reset: the counters AND the attribute the screen publishes (the attribute kept its old count until the next tick, so a wall that
-- read it right after a reset subtracted a stale number: R4, the second order-dependent flake)
function Treadmill.reset()
	Treadmill.pops, Treadmill.ticks = 0, 0
	acc = {}
	if screen then
		screen:SetAttribute("FeedTicks", 0)
	end
end

function Treadmill.init(beltPart: Part, screenPart: Part, stripes: { Part })
	belt, screen = beltPart, screenPart
	buildFeed()
	local last = 0
	RunService.Heartbeat:Connect(function(dt)
		occupied = false
		for _, p in Players:GetPlayers() do
			if Treadmill.stand(p) then
				occupied = true
				acc[p] = (acc[p] or 0) + dt
				while acc[p] >= Config.Treadmill.Interval do
					acc[p] -= Config.Treadmill.Interval
					local before = Speed.stat(p)
					local after = Gate.trained(Config, before, Config.Treadmill.Interval)
					if after > before then
						Speed.setStat(p, after)
						Treadmill.pops += 1
						local root = Util.root(p.Character) :: BasePart
						Util.pop(root.Position + Vector3.new(0, 4, 0), "+1 SPD", Color3.fromRGB(110, 190, 255), 30, 0.8)
					end
				end
			else
				acc[p] = 0
			end
		end
		if occupied then
			for i, s in stripes do
				local z = ((os.clock() * 6 + i * 2.2) % (belt.Size.Z - 1)) - (belt.Size.Z - 1) / 2
				s.CFrame = belt.CFrame * CFrame.new(0, belt.Size.Y / 2 + 0.05, z)
			end
		end
		last += dt
		if last >= Config.Treadmill.FeedInterval then
			last = 0
			advanceFeed()
		end
	end)
end

return Treadmill
