-- The speed gate and the treadmill, as pure rules (no Roblox globals): the same numbers the server uses and lune tests.
-- Every function takes the Config table first so a test can plant a different one.
local Gate = {}

-- WalkSpeed of a player with this speed stat
function Gate.effectiveSpeed(cfg, stat: number, carrying: boolean): number
	return stat * (if carrying then cfg.Walk.CarryMult else 1)
end

-- how fast Hootie hops after a carrier moving at carrierSpeed: a carrier under the gate is always out-hopped
function Gate.chaseSpeed(cfg, carrierSpeed: number): number
	if carrierSpeed >= cfg.Guard.GateSpeed then
		return cfg.Guard.HopSpeed
	end
	return math.max(cfg.Guard.HopSpeed, carrierSpeed + cfg.Guard.CatchBoost)
end

-- a straight run from the nest to the home line. Returns whether Hootie reaches the carrier first, and when.
function Gate.simulate(cfg, stat: number)
	local carrierSpeed = Gate.effectiveSpeed(cfg, stat, true)
	local dist = cfg.World.NestZ - cfg.World.HomeLineZ -- negative: the home line is toward +z
	dist = math.abs(dist)
	local carrierAt = cfg.Guard.StartGap + carrierSpeed * cfg.Guard.WakeWithin -- the carrier runs while Hootie wakes
	local hootieAt = 0
	local t = cfg.Guard.WakeWithin
	local dt = 1 / 60
	while carrierAt < dist and t < 60 do
		local gs = Gate.chaseSpeed(cfg, carrierSpeed)
		carrierAt += carrierSpeed * dt
		hootieAt += gs * dt
		t += dt
		if carrierAt - hootieAt <= cfg.Guard.CatchRadius then
			return { caught = true, t = t, at = carrierAt }
		end
	end
	return { caught = false, t = t, at = carrierAt }
end

function Gate.catches(cfg, stat: number): boolean
	return Gate.simulate(cfg, stat).caught
end

-- the treadmill: stat after seconds on the belt
function Gate.trained(cfg, stat: number, seconds: number): number
	local ticks = math.floor(seconds / cfg.Treadmill.Interval)
	return math.min(cfg.Walk.Max, stat + ticks * cfg.Treadmill.Gain)
end

return Gate
