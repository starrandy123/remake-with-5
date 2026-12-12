-- Small shared helpers for the server: remotes, pops (BillboardGui + TweenService, after Roblox's creator-docs samples), the safe-zone test,
-- a pivot tween for anchored models, and character lookups.
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local TweenService = game:GetService("TweenService")
local RunService = game:GetService("RunService")
local Debris = game:GetService("Debris")
local Players = game:GetService("Players")

local Config = require(ReplicatedStorage:WaitForChild("NestHeist"):WaitForChild("Config"))
local Plants = require(script.Parent.Plants)
local Sfx = require(script.Parent.Sfx)

local Util = {}

local remotes: Folder? = nil
function Util.remotes(): Folder
	if remotes then
		return remotes
	end
	local f = Instance.new("Folder")
	f.Name = "NestHeistRemotes"
	for _, n in { "Toast", "DropEgg", "PanSwing", "HudReport" } do
		local e = Instance.new("RemoteEvent")
		e.Name = n
		e.Parent = f
	end
	f.Parent = ReplicatedStorage
	remotes = f
	return f
end

function Util.root(char: Model?): BasePart?
	return char and char:FindFirstChild("HumanoidRootPart") :: BasePart?
end

function Util.humanoid(char: Model?): Humanoid?
	return char and char:FindFirstChildOfClass("Humanoid")
end

function Util.alive(char: Model?): boolean
	local h = Util.humanoid(char)
	return h ~= nil and h.Health > 0 and Util.root(char) ~= nil
end

-- the yard is safe: past the HOME LINE nothing can bonk you. The line_does_nothing plant makes it a line that does nothing.
function Util.isSafe(pos: Vector3): boolean
	if Plants.is("line_does_nothing") then
		return false
	end
	return pos.Z > Config.World.HomeLineZ
end

function Util.fx(): Folder
	local nh = workspace:WaitForChild("NestHeist")
	local f = nh:FindFirstChild("Fx")
	if not f then
		f = Instance.new("Folder")
		f.Name = "Fx"
		f.Parent = nh
	end
	return f :: Folder
end

-- a rising, fading word at a world position: "+$25", "CLANG!", "+1 SPD"
function Util.pop(pos: Vector3, text: string, color: Color3, size: number?, life: number?)
	if text == "CLANG!" or text == "BONK!" then
		Sfx.play("bonk", pos)
	elseif string.sub(text, 1, 2) == "+$" then
		Sfx.play("cash", pos)
	end
	local anchor = Instance.new("Part")
	anchor.Name = "Pop"
	anchor.Size = Vector3.new(0.2, 0.2, 0.2)
	anchor.Transparency = 1
	anchor.Anchored = true
	anchor.CanCollide = false
	anchor.CanQuery = false
	anchor.CanTouch = false
	anchor.CFrame = CFrame.new(pos)
	anchor:SetAttribute("Deliberate", true)
	local gui = Instance.new("BillboardGui")
	gui.Size = UDim2.fromOffset(240, 60)
	gui.AlwaysOnTop = true
	gui.StudsOffsetWorldSpace = Vector3.new(0, 0, 0)
	gui.Parent = anchor
	local label = Instance.new("TextLabel")
	label.BackgroundTransparency = 1
	label.Size = UDim2.fromScale(1, 1)
	label.Text = text
	label.TextColor3 = color
	label.TextStrokeTransparency = 0
	label.TextStrokeColor3 = Color3.fromRGB(20, 20, 30)
	label.Font = Enum.Font.FredokaOne
	label.TextScaled = true
	label.TextSize = size or 36
	label.Parent = gui
	anchor.Parent = Util.fx()
	local t = life or 1
	TweenService
		:Create(gui, TweenInfo.new(t, Enum.EasingStyle.Quad, Enum.EasingDirection.Out), { StudsOffsetWorldSpace = Vector3.new(0, 5, 0) })
		:Play()
	TweenService
		:Create(
			label,
			TweenInfo.new(t, Enum.EasingStyle.Quad, Enum.EasingDirection.In),
			{ TextTransparency = 1, TextStrokeTransparency = 1 }
		)
		:Play()
	Debris:AddItem(anchor, t + 0.1)
end

function Util.toast(player: Player, text: string, color: Color3?)
	Util.remotes().Toast:FireClient(player, text, color or Color3.fromRGB(255, 255, 255))
end

-- move an anchored Model to a CFrame over `time` seconds, with an optional arc height (studs); yields
function Util.tweenPivot(model: Model, target: CFrame, time: number, arc: number?)
	local start = model:GetPivot()
	local t = 0
	while t < time do
		t += RunService.Heartbeat:Wait()
		local a = math.min(t / time, 1)
		local e = a * a * (3 - 2 * a)
		local pos = start.Position:Lerp(target.Position, e) + Vector3.new(0, math.sin(a * math.pi) * (arc or 0), 0)
		local rot = start:Lerp(target, e).Rotation
		model:PivotTo(CFrame.new(pos) * rot)
	end
	model:PivotTo(target)
end

function Util.setAnchored(model: Instance, anchored: boolean)
	for _, d in model:GetDescendants() do
		if d:IsA("BasePart") then
			d.Anchored = anchored
		end
	end
end

function Util.setCollide(model: Instance, collide: boolean)
	for _, d in model:GetDescendants() do
		if d:IsA("BasePart") then
			d.CanCollide = collide
		end
	end
end

function Util.eachCharacter(fn: (Model) -> ())
	for _, p in Players:GetPlayers() do
		if p.Character then
			fn(p.Character)
		end
	end
	local nh = workspace:FindFirstChild("NestHeist")
	local s = nh and nh:FindFirstChild("Scrambles")
	if s then
		fn(s :: Model)
	end
end

function Util.groundAt(pos: Vector3, ignore: { Instance }): Vector3
	local params = RaycastParams.new()
	params.FilterType = Enum.RaycastFilterType.Exclude
	params.FilterDescendantsInstances = ignore
	local hit = workspace:Raycast(pos + Vector3.new(0, 4, 0), Vector3.new(0, -30, 0), params)
	return if hit then hit.Position else Vector3.new(pos.X, 0, pos.Z)
end

return Util
