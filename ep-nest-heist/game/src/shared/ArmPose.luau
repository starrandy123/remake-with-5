-- Arm poses on the R15 avatar's AnimationConstraint joints (the Avatar Joint Upgrade: Motor6D C0 writes error on these rigs; Roblox's
-- guidance is a PreSimulation handler that offsets joint.Transform, since the Animator rewrites Transform every frame).
-- The SERVER decides the pose and says it with two attributes on the character: ArmRaiseDeg (both arms, the carry pose) and SwingDeg
-- (right arm, the frying-pan swing). Whoever OWNS the animator applies it: the client for its own player's character (Hud.client),
-- the server for an NPC (Scrambles). Legacy Motor6D rigs (R6, saved rigs) keep the old C0 offset.
local RunService = game:GetService("RunService")

local ArmPose = {}

local function joints(char: Model, name: string): { Instance }
	local out = {}
	for _, d in char:GetDescendants() do
		if d.Name == name and (d:IsA("AnimationConstraint") or d:IsA("Motor6D")) then
			table.insert(out, d)
		end
	end
	return out
end

local function offset(j: Instance, deg: number)
	if j:IsA("AnimationConstraint") then
		j.Transform = CFrame.Angles(math.rad(deg), 0, 0) * j.Transform
	else
		local m = j :: Motor6D
		local orig = m:GetAttribute("OrigC0")
		if not orig then
			m:SetAttribute("OrigC0", m.C0)
			orig = m.C0
		end
		m.C0 = orig * CFrame.Angles(math.rad(deg), 0, 0)
	end
end

-- one frame of the pose for this character
function ArmPose.apply(char: Model)
	local raise = (char:GetAttribute("ArmRaiseDeg") or 0) :: number
	local swing = (char:GetAttribute("SwingDeg") or 0) :: number
	if raise ~= 0 then
		for _, side in { "RightShoulder", "LeftShoulder" } do
			for _, j in joints(char, side) do
				offset(j, raise)
			end
		end
	end
	if swing ~= 0 then
		for _, j in joints(char, "RightShoulder") do
			offset(j, swing)
		end
	end
end

-- start applying every PreSimulation until the character leaves the world (once per character)
function ArmPose.hook(char: Model)
	if char:GetAttribute("ArmPoseHooked") then
		return
	end
	char:SetAttribute("ArmPoseHooked", true)
	local conn
	conn = RunService.PreSimulation:Connect(function()
		if not char:IsDescendantOf(workspace) then
			conn:Disconnect()
			return
		end
		ArmPose.apply(char)
	end)
end

return ArmPose
