-- NEST HEIST server entry: build the world, start every system in order. All tuning is in ReplicatedStorage.NestHeist.Config.
local ServerScriptService = game:GetService("ServerScriptService")
local Root = ServerScriptService:WaitForChild("NestHeist")

local Util = require(Root.Util)
Util.remotes()
local WorldBuilder = require(Root.WorldBuilder)
local refs = WorldBuilder.build()

local Speed = require(Root.Speed)
local Egg = require(Root.Egg)
local Hootie = require(Root.Hootie)
local Pan = require(Root.Pan)
local Treadmill = require(Root.Treadmill)
local Hatch = require(Root.Hatch)
local Scrambles = require(Root.Scrambles)
local Probe = require(Root.Probe)

Speed.init()
Egg.init()
Egg.spawnNests()
Hootie.init(refs.hootie, refs.stumpTop)
Pan.init()
Treadmill.init(refs.belt, refs.screen, refs.stripes)
Hatch.init(refs.pads)
Scrambles.init()
Probe.init({
	Egg = Egg,
	Hootie = Hootie,
	Scrambles = Scrambles,
	Hatch = Hatch,
	Treadmill = Treadmill,
	Pan = Pan,
	Speed = Speed,
	refs = refs,
})
