-- The HUD, all drawn by code: cash and speed bottom-left, RUN! banner, pulsing red vignette and the Drop button while carrying, a toast line,
-- and the pan's click/tap -> RemoteEvent. Roblox's own touch controls and prompts do the rest. Inside the safe area (ScreenInsets).
local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local RunService = game:GetService("RunService")
local TweenService = game:GetService("TweenService")

local player = Players.LocalPlayer
local Remotes = ReplicatedStorage:WaitForChild("NestHeistRemotes")
local Config = require(ReplicatedStorage:WaitForChild("NestHeist"):WaitForChild("Config"))
local ArmPose = require(ReplicatedStorage:WaitForChild("NestHeist"):WaitForChild("ArmPose"))

-- the carry pose and the pan swing on this player's own character (the client owns its animator; see ArmPose)
if player.Character then
	ArmPose.hook(player.Character)
end
player.CharacterAdded:Connect(ArmPose.hook)

local gui = Instance.new("ScreenGui")
gui.Name = "NestHeistHud"
gui.ResetOnSpawn = false
gui.IgnoreGuiInset = false
gui.ScreenInsets = Enum.ScreenInsets.DeviceSafeInsets
gui.Parent = player:WaitForChild("PlayerGui")

local function label(name: string, text: string, size: UDim2, pos: UDim2, color: Color3): TextLabel
	local l = Instance.new("TextLabel")
	l.Name = name
	l.Size = size
	l.Position = pos
	l.BackgroundTransparency = 1
	l.Text = text
	l.TextColor3 = color
	l.TextScaled = true
	l.Font = Enum.Font.FredokaOne
	l.TextStrokeTransparency = 0
	l.TextXAlignment = Enum.TextXAlignment.Left
	l.Parent = gui
	return l
end

local cash = label("Cash", "$0", UDim2.fromOffset(190, 44), UDim2.new(0, 12, 1, -56), Color3.fromRGB(90, 240, 120))
local speed = label("Speed", "SPEED 16", UDim2.fromOffset(190, 34), UDim2.new(0, 12, 1, -96), Color3.fromRGB(110, 190, 255))

local banner = label("RunBanner", "RUN!", UDim2.fromOffset(220, 64), UDim2.new(0.5, -110, 0, 10), Color3.fromRGB(255, 60, 60))
banner.TextXAlignment = Enum.TextXAlignment.Center
banner.Visible = false

-- R3 item 11: the toast is as wide as the screen allows (a fixed 420 overflowed an iPhone in portrait, 401 wide), and on a phone the cash and
-- speed read sit at the top left, clear of the thumbstick and the jump button at the bottom
local toast = label("Toast", "", UDim2.new(1, -24, 0, 36), UDim2.fromOffset(12, 82), Color3.new(1, 1, 1))
toast.TextXAlignment = Enum.TextXAlignment.Center
toast.TextTransparency = 1
toast.TextStrokeTransparency = 1

-- the vignette: four edge frames with a red gradient that fades inward, pulsing at 2 Hz
local vignette = Instance.new("Folder")
vignette.Name = "Vignette"
vignette.Parent = gui
local edges = {}
for _, e in
	{
		{ UDim2.fromScale(1, 0.18), UDim2.fromScale(0, 0), 90 },
		{ UDim2.fromScale(1, 0.18), UDim2.fromScale(0, 0.82), -90 },
		{ UDim2.fromScale(0.12, 1), UDim2.fromScale(0, 0), 0 },
		{ UDim2.fromScale(0.12, 1), UDim2.fromScale(0.88, 0), 180 },
	}
do
	local f = Instance.new("Frame")
	f.Size = e[1]
	f.Position = e[2]
	f.BackgroundColor3 = Color3.fromRGB(255, 30, 40)
	f.BorderSizePixel = 0
	f.Active = false
	f.Visible = false
	local g = Instance.new("UIGradient")
	g.Rotation = e[3]
	g.Transparency = NumberSequence.new({ NumberSequenceKeypoint.new(0, 0.1), NumberSequenceKeypoint.new(1, 1) })
	g.Parent = f
	f.Parent = vignette
	table.insert(edges, f)
end

local drop = Instance.new("TextButton")
drop.Name = "DropButton"
drop.Size = UDim2.fromOffset(140, 52)
drop.Position = UDim2.new(0.5, -70, 1, -70)
drop.BackgroundColor3 = Color3.fromRGB(220, 50, 50)
drop.Text = "Drop"
drop.TextColor3 = Color3.new(1, 1, 1)
drop.TextScaled = true
drop.Font = Enum.Font.FredokaOne
drop.Visible = false
drop.Parent = gui
local corner = Instance.new("UICorner")
corner.CornerRadius = UDim.new(0, 12)
corner.Parent = drop
drop.Activated:Connect(function()
	Remotes.DropEgg:FireServer()
end)

local function carrying(): boolean
	return (player:GetAttribute("Carrying") or "") ~= ""
end

-- the planted defect hud_offscreen pushes the Drop button off the screen (wall 13)
local function applyPlant()
	if ReplicatedStorage:GetAttribute("NestHeistPlant") == "hud_offscreen" then
		drop.Position = UDim2.new(1.2, 0, 1, -70)
	else
		drop.Position = UDim2.new(0.5, -70, 1, -70)
	end
end
ReplicatedStorage:GetAttributeChangedSignal("NestHeistPlant"):Connect(applyPlant)
applyPlant()

local function report()
	if not RunService:IsStudio() then
		return
	end
	local rects = {}
	for _, n in { "Cash", "Speed", "RunBanner", "Toast", "DropButton" } do
		local o = gui:FindFirstChild(n) :: GuiObject
		rects[n] = { x = o.AbsolutePosition.X, y = o.AbsolutePosition.Y, w = o.AbsoluteSize.X, h = o.AbsoluteSize.Y, visible = o.Visible }
	end
	Remotes.HudReport:FireServer({
		banner = banner.Visible,
		vignette = edges[1].Visible,
		drop = drop.Visible,
		cash = cash.Text,
		speed = speed.Text,
		toast = toast.Text,
		rects = rects,
		gui = { x = gui.AbsoluteSize.X, y = gui.AbsoluteSize.Y },
	})
end

local function refresh()
	local c = carrying()
	banner.Visible = c
	drop.Visible = c
	for _, f in edges do
		f.Visible = c
	end
	cash.Text = "$" .. tostring(player:GetAttribute("Cash") or 0)
	speed.Text = "SPEED " .. tostring(player:GetAttribute("Speed") or Config.Walk.Base)
	report()
end
for _, a in { "Carrying", "Cash", "Speed" } do
	player:GetAttributeChangedSignal(a):Connect(refresh)
end
local lastCash = 0
player:GetAttributeChangedSignal("Cash"):Connect(function()
	local v = player:GetAttribute("Cash") or 0
	if v > lastCash then
		cash.TextSize = 50
		TweenService:Create(cash, TweenInfo.new(0.2, Enum.EasingStyle.Back), { Rotation = 0 }):Play()
	end
	lastCash = v
end)
refresh()

RunService.RenderStepped:Connect(function()
	if banner.Visible then
		local pulse = (math.sin(os.clock() * math.pi * 4) + 1) / 2 -- 2 Hz
		for _, f in edges do
			f.BackgroundTransparency = 0.25 + 0.45 * (1 - pulse)
		end
		banner.TextTransparency = 0.1 * (1 - pulse)
	end
end)

Remotes.Toast.OnClientEvent:Connect(function(text: string, color: Color3)
	toast.Text = text
	toast.TextColor3 = color
	toast.TextTransparency = 0
	toast.TextStrokeTransparency = 0
	TweenService
		:Create(
			toast,
			TweenInfo.new(1.2, Enum.EasingStyle.Quad, Enum.EasingDirection.In),
			{ TextTransparency = 1, TextStrokeTransparency = 1 }
		)
		:Play()
	report()
end)

-- the pan: a click/tap on the Tool tells the server to swing
local function hookTool(tool: Instance)
	if tool:IsA("Tool") and tool.Name == "Pan" then
		tool.Activated:Connect(function()
			Remotes.PanSwing:FireServer()
		end)
	end
end
local function hookCharacter(char: Model)
	char.ChildAdded:Connect(hookTool)
	for _, c in char:GetChildren() do
		hookTool(c)
	end
end
player.CharacterAdded:Connect(hookCharacter)
if player.Character then
	hookCharacter(player.Character)
end

-- R3 item 10: the Audio API's listener. Server-made AudioEmitters (Sfx.luau) are heard through this one, which rides the camera.
do
	local cam = workspace.CurrentCamera
	local listener = Instance.new("AudioListener")
	listener.Name = "NestHeistListener"
	listener.Parent = cam
	local out = Instance.new("AudioDeviceOutput")
	out.Name = "NestHeistOut"
	out.Parent = cam
	local wire = Instance.new("Wire")
	wire.SourceInstance = listener
	wire.TargetInstance = out
	wire.Parent = out
end

local function layout()
	-- Touch is read from UserInputService.PreferredInput (the Roblox practice that replaces TouchEnabled checks); a narrow window counts too
	local touch = game:GetService("UserInputService").PreferredInput == Enum.PreferredInput.Touch
	local small = touch or workspace.CurrentCamera.ViewportSize.X < 700
	cash.Position = if small then UDim2.fromOffset(12, 172) else UDim2.new(0, 12, 1, -56)
	speed.Position = if small then UDim2.fromOffset(12, 134) else UDim2.new(0, 12, 1, -96)
end
layout()
workspace.CurrentCamera:GetPropertyChangedSignal("ViewportSize"):Connect(layout)
game:GetService("UserInputService"):GetPropertyChangedSignal("PreferredInput"):Connect(layout)
