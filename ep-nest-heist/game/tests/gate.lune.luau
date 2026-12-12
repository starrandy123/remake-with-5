-- lune test: the gate rule (Hootie catches a speed-16 carrier, misses a speed-30 one) and the treadmill, on the real Config + Gate.
-- Run: lune run tests/gate.lune.luau   (from game/). Exit 1 on any failure; --plant makes a wrong Config and must exit 1.
local process = require("@lune/process")
local Config = require("../src/shared/Config")
local Gate = require("../src/shared/Gate")

local plant = false
for _, a in process.args do
	if a == "--plant" then
		plant = true
	end
end
if plant then
	Config.Guard.GateSpeed = 0 -- the planted defect: Hootie too slow, no gate
	Config.Guard.HopSpeed = 5 -- Hootie too slow to catch anyone
	Config.Guard.CatchBoost = 0
end

local failures = {}
local function check(name: string, cond: boolean, measured: any)
	print(`{if cond then "ok  " else "FAIL"} {name} {measured}`)
	if not cond then
		table.insert(failures, name)
	end
end

local s16 = Gate.simulate(Config, 16)
local s30 = Gate.simulate(Config, 30)
check("hootie_catches_16", s16.caught == true, `caught={s16.caught} t={string.format("%.2f", s16.t)}`)
check("hootie_misses_30", s30.caught == false, `caught={s30.caught}`)
check("effective_speed_16", math.abs(Gate.effectiveSpeed(Config, 16, true) - 13.6) < 1e-9, Gate.effectiveSpeed(Config, 16, true))
check("effective_speed_30", math.abs(Gate.effectiveSpeed(Config, 30, true) - 25.5) < 1e-9, Gate.effectiveSpeed(Config, 30, true))
check("chase_speed_slow_is_faster_than_carrier", Gate.chaseSpeed(Config, 20) > 20, Gate.chaseSpeed(Config, 20))
check("chase_speed_above_gate_is_hop_speed", Gate.chaseSpeed(Config, 25) == Config.Guard.HopSpeed, Gate.chaseSpeed(Config, 25))
-- the cut-off stat: the lowest stat Hootie misses must make carrierSpeed >= GateSpeed
local lowestMiss = nil
for stat = Config.Walk.Base, Config.Walk.Max do
	if not Gate.catches(Config, stat) then
		lowestMiss = stat
		break
	end
end
check("a_trainable_stat_escapes", lowestMiss ~= nil and lowestMiss <= Config.Walk.Max, `lowestMiss={lowestMiss}`)
check("gate_is_monotonic", (lowestMiss == nil) or not Gate.catches(Config, lowestMiss + 1), "")
local t8 = Gate.trained(Config, 16, 8)
check("treadmill_8s_gains_10", t8 - 16 >= 10, `after={t8}`)
check("treadmill_caps_at_max", Gate.trained(Config, 16, 100) == Config.Walk.Max, Gate.trained(Config, 16, 100))
-- config sanity the design pins
check("hold_duration_at_least_1", Config.Steal.HoldDuration >= 1, Config.Steal.HoldDuration)
local o = Config.Steal.CarryOffset
check("carry_offset_within_3", math.sqrt(o[1] ^ 2 + o[2] ^ 2 + o[3] ^ 2) <= 3, "")
check("nest_order_matches_nests", #Config.NestOrder == #Config.World.NestXs, "")

if #failures > 0 then
	print(`RED: {#failures} failed: {table.concat(failures, ", ")}`)
	process.exit(1)
end
print("GREEN")
