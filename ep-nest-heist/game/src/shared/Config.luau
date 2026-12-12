-- NEST HEIST: every tuning number lives here (DESIGN.md section 4). Pure data, no Roblox globals, so lune can read it.
-- Colours are {r, g, b} 0-255 and turned into Color3 by Art.
local Config = {}

Config.Walk = {
	Base = 16, -- studs/s at the start
	CarryMult = 0.85, -- no source gives the real number: chosen, said in the reel
	Max = 30,
}

Config.Steal = {
	HoldDuration = 1.2,
	GrabHoldDuration = 0.4, -- picking a dropped egg up
	-- R4: a bonked carrier drops the egg and ONLY the victim may take it back for RegrabWindow seconds (the reference game gives the victim a beat);
	-- the prompt is short (RegrabHold) and reaches RegrabDistance, because the blow flings the victim up to 30 studs from the egg. After the window
	-- anyone, Scrambles first, may take it.
	RegrabWindow = 2.0,
	RegrabHold = 0.3,
	RegrabDistance = 40,
	Distance = 8,
	CarryOffset = { 0, 0.3, -2.0 }, -- from HumanoidRootPart, studs; must stay within 3 of it
	ArmRaiseDeg = 80,
}

Config.World = {
	YardSize = 60,
	HomeLineZ = -30, -- z greater than this is the yard: safe
	LaneLength = 140,
	LaneWidth = 24,
	LaneEndZ = -170,
	WallHeight = 14,
	NestZ = -185,
	NestXs = { -14, 0, 14 },
	StumpZ = -203,
	StumpX = -8, -- Hootie perches between the left and the golden nest, so no egg hides him from the lane (R3)
	BushZs = { -80, -112 },
	RivalDoorZ = -125, -- the gap in the east wall
	RivalHome = { 26, 1, -125 },
	RivalHide = { 8, 3, -107 },
	Treadmill = { -20, 10 }, -- x, z of the belt centre; belt is 7 x 16
	PenPads = { { 13, 8 }, { 18, 8 }, { 23, 8 } },
	Spawn = { 0, 1, 18 },
}

Config.Guard = {
	HopSpeed = 19, -- studs/s
	GateSpeed = 22, -- a carrier slower than this is always caught
	CatchBoost = 9, -- how much faster than a slow carrier Hootie hops (a rubber band), so a carrier under the gate is always caught
	HopTime = 0.35,
	HopArc = 3,
	CatchRadius = 4,
	WakeWithin = 0.5,
	FlopTime = 1.5,
	StartGap = 23, -- carrier's lead over Hootie when the egg lifts: he sleeps 18 studs behind the nest, the thief stands 5 in front of it
}

Config.Treadmill = {
	Interval = 0.5,
	Gain = 1,
	FeedInterval = 1.2,
}

Config.Pan = {
	Range = 7,
	FlopTime = 1.5,
	Fling = 30,
	Cooldown = 0.6,
	SwingAnimationId = "rbxassetid://133739722673174", -- the probe's generate_animation clip (11 Dec): reads as an overhead swing; "" falls back to the scripted arm tween
}

Config.Rival = {
	TriggerThirdFrom = 1 / 3, -- the lane's middle third, as fractions of its length from the home line
	TriggerThirdTo = 2 / 3,
	ChaseSpeed = 26,
	FleeSpeed = 24,
	SwingRange = 6,
	PathEvery = 0.3,
	Cooldown = 6,
	FlopTime = 1.5,
	-- Roblox's own default R15 animation ids (the ones its stock Animate script plays). Verify in Studio.
	Anim = { Idle = 507766666, Walk = 507777826, Run = 507767714 },
}

Config.Hatch = {
	Seconds = 15,
	WobbleCount = 3,
	CashEvery = 1,
	PetFollowDistance = 6,
}

-- payout is cash per second; order is the rarity ladder
Config.Rarities = {
	Speckled = { Display = "SPECKLED EGG", Tier = "COMMON", Pet = "Chick", Payout = 3, Color = { 233, 214, 170 }, Tag = { 255, 236, 190 } },
	Mint = { Display = "MINT EGG", Tier = "RARE", Pet = "Minty", Payout = 9, Color = { 140, 226, 178 }, Tag = { 120, 240, 170 } },
	Golden = { Display = "GOLDEN EGG", Tier = "LEGENDARY", Pet = "Goldie", Payout = 25, Color = { 255, 200, 40 }, Tag = { 255, 214, 64 } },
}
Config.NestOrder = { "Speckled", "Golden", "Mint" } -- matches World.NestXs (the golden egg sits in the middle)

return Config
