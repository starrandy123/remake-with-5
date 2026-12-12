-- Wall 13: the phone. Run on the CLIENT (execute_luau datamodel_type Client) with Studio's device emulator set to a phone (e.g. iPhone 15 Pro
-- portrait), while the player CARRIES the golden egg: first run walls.luau with MODE = "phone_prep" (and PHONE_PLANT = "hud_offscreen" for the
-- planted run) on the Server, then this, then MODE = "phone_clear". Prints ONE JSON line {"wall":"phone","ok":...,"measured":{...}}.
local Players = game:GetService("Players")
local HttpService = game:GetService("HttpService")
local player = Players.LocalPlayer
local gui = player.PlayerGui:WaitForChild("NestHeistHud")
local view = workspace.CurrentCamera.ViewportSize
local W, H = gui.AbsoluteSize.X, gui.AbsoluteSize.Y

-- a child is measured against the ScreenGui's OWN rectangle: with a top-bar inset the gui's AbsolutePosition is not (0, 0) in Studio
-- (measured 11 Dec: AbsolutePosition y = declared y - 58 while the picture shows the banner fully on screen)
local GX, GY = gui.AbsolutePosition.X, gui.AbsolutePosition.Y
local function inside(o: GuiObject): boolean
	return o.AbsolutePosition.X >= GX - 0.5
		and o.AbsolutePosition.Y >= GY - 0.5
		and o.AbsolutePosition.X + o.AbsoluteSize.X <= GX + W + 0.5
		and o.AbsolutePosition.Y + o.AbsoluteSize.Y <= GY + H + 0.5
end

local report, ok = {}, true
for _, n in { "Cash", "Speed", "RunBanner", "Toast", "DropButton" } do
	local o = gui:FindFirstChild(n) :: GuiObject
	local fits = o ~= nil and inside(o)
	report[n] = {
		fits = fits,
		x = o and o.AbsolutePosition.X,
		y = o and o.AbsolutePosition.Y,
		w = o and o.AbsoluteSize.X,
		h = o and o.AbsoluteSize.Y,
	}
	ok = ok and fits
end
local drop = gui.DropButton
local tappable = drop.Visible and drop.AbsoluteSize.X >= 44 and drop.AbsoluteSize.Y >= 44
local pan = player.Backpack:FindFirstChild("Pan") or (player.Character and player.Character:FindFirstChild("Pan"))
local prompts = true
local eggs = workspace.NestHeist.Eggs:GetChildren()
for _, e in eggs do
	local pp = e.PrimaryPart and e.PrimaryPart:FindFirstChildOfClass("ProximityPrompt")
	if pp and (not pp.ClickablePrompt or pp.MaxActivationDistance < 6) then
		prompts = false
	end
end
local phoneSized = view.X <= 900
ok = ok and tappable and pan ~= nil and prompts and phoneSized and gui.ScreenInsets == Enum.ScreenInsets.DeviceSafeInsets
print(HttpService:JSONEncode({
	wall = "phone",
	ok = ok,
	measured = {
		viewport = { view.X, view.Y },
		phoneSized = phoneSized,
		gui = { W, H, GX, GY },
		rects = report,
		dropTappable = tappable,
		panTool = pan ~= nil,
		promptsClickable = prompts,
		safeInsets = gui.ScreenInsets == Enum.ScreenInsets.DeviceSafeInsets,
	},
}))
