-- Builds the whole world by code: yard, fence, pen, treadmill and its screen, the HOME LINE, the lane, bushes, the nest field, Hootie's stump,
-- the rival's den, lighting. Every part goes through Art.part (deliberate Material + Color). Templates live under workspace.NestHeist.Art with
-- stable names (EggShell, Pan, Goldie, Chick, Hootie) so a generated mesh can replace one without code changes.
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Lighting = game:GetService("Lighting")
local Config = require(ReplicatedStorage:WaitForChild("NestHeist"):WaitForChild("Config"))
local Art = require(script.Parent.Art)

local WorldBuilder = {}

local function rgb(r, g, b)
	return Color3.fromRGB(r, g, b)
end

local function lighting()
	Lighting.ClockTime = 16.4
	Lighting.GeographicLatitude = 28
	Lighting.Brightness = 2
	Lighting.ExposureCompensation = -0.3
	Lighting.Ambient = rgb(96, 88, 110)
	Lighting.OutdoorAmbient = rgb(150, 138, 150)
	Lighting.ColorShift_Top = rgb(255, 214, 160)
	Lighting.EnvironmentDiffuseScale = 1
	Lighting.EnvironmentSpecularScale = 1
	Lighting.ShadowSoftness = 0.25
	for _, c in Lighting:GetChildren() do
		if c:IsA("Atmosphere") or c:IsA("BloomEffect") or c:IsA("ColorCorrectionEffect") then
			c:Destroy()
		end
	end
	local a = Instance.new("Atmosphere")
	a.Density = 0.25
	a.Offset = 0.2
	a.Color = rgb(236, 206, 176)
	a.Decay = rgb(255, 176, 112)
	a.Glare = 0.2
	a.Haze = 1.0
	a.Parent = Lighting
	local b = Instance.new("BloomEffect")
	b.Intensity = 0.25
	b.Size = 24
	b.Threshold = 1.8
	b.Parent = Lighting
	local cc = Instance.new("ColorCorrectionEffect")
	cc.Saturation = -0.05
	cc.Contrast = 0.05
	cc.Brightness = 0
	cc.TintColor = rgb(255, 248, 240)
	cc.Parent = Lighting
end

-- R3 item 2: no default studs anywhere (they read as a default baseplate). Art.part already sets Smooth surfaces; this stays as the one
-- place that would ever turn them on, and does not.
local function studs(p: Part)
	p.TopSurface = Enum.SurfaceType.Smooth
end

local function sign(parent: Instance, name: string, size: Vector3, cf: CFrame, face: Enum.NormalId, text: string, bg: Color3, fg: Color3)
	local p = Art.part(parent, { Name = name, Size = size, CFrame = cf, Color = bg, Material = Enum.Material.SmoothPlastic })
	local g = Instance.new("SurfaceGui")
	g.Face = face
	g.SizingMode = Enum.SurfaceGuiSizingMode.PixelsPerStud
	g.PixelsPerStud = 40
	g.Parent = p
	local l = Instance.new("TextLabel")
	l.Size = UDim2.fromScale(1, 1)
	l.BackgroundTransparency = 1
	l.Text = text
	l.TextColor3 = fg
	l.Font = Enum.Font.FredokaOne
	l.TextScaled = true
	l.Parent = g
	return p
end

function WorldBuilder.build()
	local W = Config.World
	local old = workspace:FindFirstChild("NestHeist")
	if old then
		old:Destroy()
	end
	local root = Instance.new("Folder")
	root.Name = "NestHeist"
	root.Parent = workspace
	local world = Instance.new("Folder")
	world.Name = "World"
	world.Parent = root
	for _, n in { "Eggs", "Pets", "Fx" } do
		local f = Instance.new("Folder")
		f.Name = n
		f.Parent = root
	end
	lighting()
	-- R3 item 2: the template's default studded SpawnLocation / Baseplate are the default-baseplate tell: ours replaces them
	for _, c in workspace:GetChildren() do
		if (c:IsA("SpawnLocation") and c.Name ~= "NestSpawn") or c.Name == "Baseplate" then
			c:Destroy()
		end
	end

	-- the art slots (named so generated meshes can replace them)
	local art = Instance.new("Folder")
	art.Name = "Art"
	art.Parent = root
	local egg = Art.eggShell(art)
	egg:PivotTo(CFrame.new(0, -100, 0))
	local pan = Art.pan(art)
	pan:PivotTo(CFrame.new(10, -100, 0))
	local goldie = Art.chick(art, "Goldie")
	goldie:PivotTo(CFrame.new(20, -100, 0))
	local chick = Art.chick(art, "Chick")
	chick:PivotTo(CFrame.new(30, -100, 0))

	-- far ground so there is no void
	Art.part(world, {
		Name = "FarGround",
		Size = Vector3.new(900, 1, 900),
		CFrame = CFrame.new(0, -3, -100),
		Color = rgb(104, 170, 78),
		Material = Enum.Material.Grass,
	})

	-- the yard: studded checker floor, fence, spawn, arrows
	for ix = 0, 5 do
		for iz = 0, 5 do
			local t = Art.part(world, {
				Name = "YardTile",
				Size = Vector3.new(10, 1, 10),
				CFrame = CFrame.new(-25 + ix * 10, -0.5, -25 + iz * 10),
				Color = if (ix + iz) % 2 == 0 then rgb(132, 196, 92) else rgb(122, 186, 84),
				Material = Enum.Material.Grass,
			})
			studs(t)
		end
	end
	local fenceWhite = rgb(246, 244, 236)
	local genFence = Art.asset("Fence")
	local fenceSrc = genFence and (genFence:FindFirstChild("Fence", true) or genFence)
	if fenceSrc then
		-- the generated picket-fence section (10.4 x 5), cloned along the yard's edge: a run from (x1,z1) to (x2,z2)
		local function run(x1, z1, x2, z2)
			local len = math.sqrt((x2 - x1) ^ 2 + (z2 - z1) ^ 2)
			local n = math.max(1, math.floor(len / 10 + 0.5))
			local step = len / n
			local dir = Vector3.new(x2 - x1, 0, z2 - z1).Unit
			for k = 0, n - 1 do
				local c = fenceSrc:Clone()
				c.Name = "FenceSection"
				c.Parent = world
				if c:IsA("Model") then
					c:ScaleTo(step / 10.4)
				end
				local mid = Vector3.new(x1, 0, z1) + dir * (step * (k + 0.5))
				c:PivotTo(CFrame.lookAt(mid, mid + dir:Cross(Vector3.yAxis)) * CFrame.new(0, 0, 0))
				local bc, bs = c:GetBoundingBox()
				c:PivotTo(c:GetPivot() + Vector3.new(0, -(bc.Y - bs.Y / 2), 0))
				Art.adopt(c, fenceWhite)
			end
		end
		run(-30, 30, 30, 30)
		run(-30, -30, -30, 30)
		run(30, -30, 30, 30)
		run(-30, -30, -12, -30)
		run(12, -30, 30, -30)
	else
		local function post(x, z)
			Art.part(world, {
				Name = "FencePost",
				Size = Vector3.new(1, 4.4, 1),
				CFrame = CFrame.new(x, 2.2, z),
				Color = fenceWhite,
				Material = Enum.Material.Wood,
			})
		end
		local function rail(x, z, lenX, lenZ)
			for _, y in { 1.6, 3.2 } do
				Art.part(world, {
					Name = "FenceRail",
					Size = Vector3.new(lenX, 0.5, lenZ),
					CFrame = CFrame.new(x, y, z),
					Color = fenceWhite,
					Material = Enum.Material.Wood,
				})
			end
		end
		for s = -30, 30, 6 do
			post(s, 30)
			post(-30, s)
			post(30, s)
			if math.abs(s) >= 12 then
				post(s, -30)
			end
		end
		rail(0, 30, 60, 0.4)
		rail(-30, 0, 0.4, 60)
		rail(30, 0, 0.4, 60)
		rail(-21, -30, 18, 0.4)
		rail(21, -30, 18, 0.4)
	end
	-- R4: the fence is a look; the yard's edge is held by invisible collision walls (a running player left through the picket gaps at speed 30).
	-- Continuous around the yard, 40 studs tall, with the gate's 24-stud opening toward the lane the only way out.
	local function yardWall(name, cx, cz, sx, sz)
		local w = Art.part(world, {
			Name = name,
			Size = Vector3.new(sx, 40, sz),
			CFrame = CFrame.new(cx, 20, cz),
			Color = rgb(246, 244, 236),
			Material = Enum.Material.SmoothPlastic,
			Transparency = 1,
			CastShadow = false,
		})
		w.CanQuery = false
		w.CanTouch = false
	end
	yardWall("YardWallN", 0, 31, 64, 2)
	yardWall("YardWallE", 31, 0, 2, 64)
	yardWall("YardWallW", -31, 0, 2, 64)
	yardWall("YardWallSL", -21.5, -31, 19, 2)
	yardWall("YardWallSR", 21.5, -31, 19, 2)
	for _, cx in { -30, 30 } do
		for _, cz in { -30, 30 } do
			Art.part(world, {
				Name = "FenceCornerPost",
				Size = Vector3.new(1.2, 5.6, 1.2),
				CFrame = CFrame.new(cx, 2.8, cz),
				Color = fenceWhite,
				Material = Enum.Material.Wood,
			})
		end
	end
	-- the gate arch with the game's name
	Art.part(world, {
		Name = "GatePostL",
		Size = Vector3.new(1.6, 11, 1.6),
		CFrame = CFrame.new(-13, 5.5, -30),
		Color = rgb(150, 92, 52),
		Material = Enum.Material.Wood,
	})
	Art.part(world, {
		Name = "GatePostR",
		Size = Vector3.new(1.6, 11, 1.6),
		CFrame = CFrame.new(13, 5.5, -30),
		Color = rgb(150, 92, 52),
		Material = Enum.Material.Wood,
	})
	sign(
		world,
		"NameSign",
		Vector3.new(26, 4, 1),
		CFrame.new(0, 11, -30),
		Enum.NormalId.Back,
		"NEST HEIST",
		rgb(150, 92, 52),
		rgb(255, 224, 120)
	)
	-- the HOME LINE and its shield
	local line = Art.part(world, {
		Name = "HomeLine",
		Size = Vector3.new(24, 0.2, 1.6),
		CFrame = CFrame.new(0, 0.1, W.HomeLineZ),
		Color = rgb(90, 220, 255),
		Material = Enum.Material.Neon,
		CanCollide = false,
	})
	line.Reflectance = 0
	local sg = sign(
		world,
		"SafeBoard",
		Vector3.new(4.4, 2.6, 0.4),
		CFrame.new(-13, 6.5, -29.4),
		Enum.NormalId.Back,
		"SAFE",
		rgb(50, 110, 240),
		rgb(255, 255, 255)
	)
	local tip = Art.part(world, {
		Name = "SafeShieldTip",
		Size = Vector3.new(3.1, 3.1, 0.4),
		CFrame = CFrame.new(-13, 4.9, -29.4) * CFrame.Angles(0, 0, math.rad(45)),
		Color = rgb(50, 110, 240),
		Material = Enum.Material.SmoothPlastic,
		CanCollide = false,
	})
	Art.weld(sg, tip)
	-- floor arrows pointing down the lane
	for i, z in { -8, -16, -24 } do
		local red = rgb(232, 62, 52)
		Art.part(world, {
			Name = "ArrowShaft" .. i,
			Size = Vector3.new(1.6, 0.14, 4.4),
			CFrame = CFrame.new(0, 0.07, z + 1.4),
			Color = red,
			Material = Enum.Material.SmoothPlastic,
			CanCollide = false,
		})
		Art.part(world, {
			Name = "ArrowHead" .. i,
			Size = Vector3.new(3.6, 0.14, 3.6),
			CFrame = CFrame.new(0, 0.07, z - 1.6) * CFrame.Angles(0, math.rad(45), 0),
			Color = red,
			Material = Enum.Material.SmoothPlastic,
			CanCollide = false,
		})
	end
	local spawn = Instance.new("SpawnLocation")
	spawn.Name = "NestSpawn"
	spawn.Size = Vector3.new(8, 0.4, 8)
	spawn.CFrame = CFrame.new(W.Spawn[1], 0.2, W.Spawn[3])
	spawn.Anchored = true
	spawn.Neutral = true
	spawn.Material = Enum.Material.SmoothPlastic
	spawn.Color = rgb(255, 214, 96)
	spawn.TopSurface = Enum.SurfaceType.Smooth
	spawn:SetAttribute("Deliberate", true)
	local d = spawn:FindFirstChildOfClass("Decal")
	if d then
		d:Destroy()
	end
	spawn.Parent = world

	-- the pen: straw floor and three pads
	Art.part(world, {
		Name = "PenFloor",
		Size = Vector3.new(20, 0.4, 14),
		CFrame = CFrame.new(18, 0.2, 8),
		Color = rgb(246, 214, 120),
		Material = Enum.Material.SmoothPlastic,
	})
	local pads = {}
	for i, p in W.PenPads do
		local pad = Art.part(world, {
			Name = "PenPad" .. i,
			Size = Vector3.new(0.4, 4.6, 4.6),
			CFrame = CFrame.new(p[1], 0.6, p[2]) * CFrame.Angles(0, 0, math.pi / 2),
			Color = rgb(222, 178, 120),
			Material = Enum.Material.Wood,
			Shape = "Cylinder",
		})
		table.insert(pads, pad)
	end
	sign(
		world,
		"PenSign",
		Vector3.new(7, 2, 0.4),
		CFrame.new(18, 3, 0.6),
		Enum.NormalId.Back,
		"YOUR PEN",
		rgb(150, 92, 52),
		rgb(255, 240, 200)
	)

	-- the treadmill and its screen
	local tx, tz = W.Treadmill[1], W.Treadmill[2]
	local belt: Part
	local screen: Part
	local stripes = {}
	local genTread = Art.asset("Treadmill")
	local treadSrc = genTread and genTread:FindFirstChild("Treadmill", true)
	if treadSrc then
		-- the generated treadmill (24 parts) at 2.4x, belt centred at the treadmill's spot, deck on the floor; our script moves the stripes
		local t = treadSrc:Clone()
		t.Name = "Treadmill"
		t.Parent = world
		t:ScaleTo(1.3) -- R3 item 7: about 7 studs (round 2's 2.4x was 13 studs and looked cheap)
		Art.adopt(t, rgb(40, 42, 52))
		belt = t:FindFirstChild("Belt", true) :: Part
		local bc, bs = t:GetBoundingBox()
		t:PivotTo(t:GetPivot() + Vector3.new(tx - belt.Position.X, -(bc.Y - bs.Y / 2), tz - belt.Position.Z))
		belt.Color = rgb(40, 42, 52)
		belt.Material = Enum.Material.SmoothPlastic
		-- R3 item 7: the speed feed lives ON the treadmill's own console, facing the runner's back (+Z), readable from behind him. The generated
		-- Screen part faces the sky, so it is hidden and a framed screen takes its place on the same mount.
		local gScreen = t:FindFirstChild("Screen", true) :: Part
		local gBack = t:FindFirstChild("BackingPlate", true) :: Part
		local at = gScreen.Position
		gScreen.Transparency = 1
		gBack.Transparency = 1
		Art.part(t, {
			Name = "ScreenFrame",
			Size = Vector3.new(5.4, 4.0, 0.4),
			CFrame = CFrame.new(at.X, at.Y + 1.7, at.Z + 0.1),
			Color = rgb(230, 70, 60),
			Material = Enum.Material.SmoothPlastic,
			CanCollide = false,
		})
		screen = Art.part(world, {
			Name = "TreadmillScreen",
			Size = Vector3.new(4.9, 3.5, 0.2),
			CFrame = CFrame.new(at.X, at.Y + 1.7, at.Z + 0.35),
			Color = rgb(14, 14, 22),
			Material = Enum.Material.SmoothPlastic,
			CanCollide = false,
		})
		screen:SetAttribute("FeedFace", "Back")
		for i = 1, 6 do
			table.insert(
				stripes,
				Art.part(world, {
					Name = "BeltStripe" .. i,
					Size = Vector3.new(belt.Size.X * 0.8, 0.1, 0.7),
					CFrame = belt.CFrame,
					Color = rgb(255, 214, 70),
					Material = Enum.Material.SmoothPlastic,
					CanCollide = false,
				})
			)
		end
	else
		belt = Art.part(world, {
			Name = "TreadmillBelt",
			Size = Vector3.new(7, 1, 16),
			CFrame = CFrame.new(tx, 0.5, tz),
			Color = rgb(40, 42, 52),
			Material = Enum.Material.Metal,
		})
		for _, s in { -1, 1 } do
			Art.part(world, {
				Name = "TreadmillRail",
				Size = Vector3.new(0.6, 1.8, 16),
				CFrame = CFrame.new(tx + s * 3.8, 0.9, tz),
				Color = rgb(230, 70, 60),
				Material = Enum.Material.SmoothPlastic,
			})
		end
		for i = 1, 6 do
			table.insert(
				stripes,
				Art.part(world, {
					Name = "BeltStripe" .. i,
					Size = Vector3.new(6.2, 0.1, 0.7),
					CFrame = CFrame.new(tx, 1.05, tz),
					Color = rgb(255, 214, 70),
					Material = Enum.Material.SmoothPlastic,
					CanCollide = false,
				})
			)
		end
		screen = Art.part(world, {
			Name = "TreadmillScreen",
			Size = Vector3.new(9, 10, 0.6),
			CFrame = CFrame.new(tx, 7, tz - 9.2) * CFrame.Angles(0, math.pi, 0),
			Color = rgb(14, 14, 22),
			Material = Enum.Material.SmoothPlastic,
		})
		for _, s in { -1, 1 } do
			Art.part(world, {
				Name = "ScreenPost",
				Size = Vector3.new(0.8, 12, 0.8),
				CFrame = CFrame.new(tx + s * 4.9, 6, tz - 9.2),
				Color = rgb(230, 70, 60),
				Material = Enum.Material.SmoothPlastic,
			})
		end
	end

	-- the lane: 14 floor tiles green -> autumn, brick walls with the rival's door
	local segs = W.LaneLength / 10
	local from, to = rgb(176, 138, 92), rgb(196, 140, 84)
	for i = 0, segs - 1 do
		local z = W.HomeLineZ - 5 - 10 * i
		local t = Art.part(world, {
			Name = "LaneTile",
			Size = Vector3.new(W.LaneWidth, 1, 10),
			CFrame = CFrame.new(0, -0.5, z),
			Color = from:Lerp(to, i / (segs - 1)),
			Material = Enum.Material.Ground,
		})
		studs(t)
		local brick = if i % 2 == 0 then rgb(156, 86, 66) else rgb(140, 76, 58)
		for _, s in { -1, 1 } do
			local isDoor = s == 1 and math.abs(z - W.RivalDoorZ) < 0.1
			if not isDoor then
				Art.part(world, {
					Name = "LaneWall",
					Size = Vector3.new(2.4, W.WallHeight, 10),
					CFrame = CFrame.new(s * (W.LaneWidth / 2 + 1.2), W.WallHeight / 2, z),
					Color = brick,
					Material = Enum.Material.Brick,
				})
			end
		end
	end
	-- bushes
	local bushX = { -6, 6 }
	for i, z in W.BushZs do
		for k, o in { { 0, 0 }, { 2, 0.6 }, { -2, 0.4 } } do
			Art.part(world, {
				Name = "Bush" .. i,
				Size = Vector3.new(4.6 - k * 0.4, 4 - k * 0.3, 4.6 - k * 0.4),
				CFrame = CFrame.new(bushX[i] + o[1], 1.8 + o[2] * 0.2, z),
				Color = rgb(52 + k * 6, 120 + k * 8, 50),
				Material = Enum.Material.Grass,
				Shape = "Ball",
			})
		end
	end
	-- the rival's yard behind the east door
	Art.part(world, {
		Name = "DenFloor",
		Size = Vector3.new(22, 1, 16),
		CFrame = CFrame.new(26, -0.5, W.RivalDoorZ),
		Color = rgb(196, 150, 84),
		Material = Enum.Material.Sand,
	})
	sign(
		world,
		"DenSign",
		Vector3.new(9, 2.4, 0.4),
		CFrame.new(26, 6, W.RivalDoorZ - 7.6),
		Enum.NormalId.Front,
		"SCRAMBLES' YARD",
		rgb(222, 70, 60),
		rgb(255, 250, 240)
	)

	-- the nest field
	Art.part(world, {
		Name = "FieldFloor",
		Size = Vector3.new(62, 1, 48),
		CFrame = CFrame.new(0, -0.5, W.LaneEndZ - 24),
		Color = rgb(132, 196, 92),
		Material = Enum.Material.Grass,
	})
	Art.part(world, {
		Name = "FieldBackWall",
		Size = Vector3.new(64, W.WallHeight, 2),
		CFrame = CFrame.new(0, W.WallHeight / 2, W.LaneEndZ - 49),
		Color = rgb(150, 82, 62),
		Material = Enum.Material.Brick,
	})
	for _, s in { -1, 1 } do
		Art.part(world, {
			Name = "FieldSideWall",
			Size = Vector3.new(2, W.WallHeight, 48),
			CFrame = CFrame.new(s * 31, W.WallHeight / 2, W.LaneEndZ - 24),
			Color = rgb(140, 76, 58),
			Material = Enum.Material.Brick,
		})
		Art.part(world, {
			Name = "LaneEndWall",
			Size = Vector3.new(17, W.WallHeight, 2),
			CFrame = CFrame.new(s * 22.5, W.WallHeight / 2, W.LaneEndZ),
			Color = rgb(146, 80, 60),
			Material = Enum.Material.Brick,
		})
	end
	for i, x in W.NestXs do
		Art.part(world, {
			Name = "NestMound" .. i,
			Size = Vector3.new(0.8, 9, 9),
			CFrame = CFrame.new(x, 0.4, W.NestZ) * CFrame.Angles(0, 0, math.pi / 2),
			Color = rgb(88, 130, 60),
			Material = Enum.Material.Grass,
			Shape = "Cylinder",
		})
		local genNest = Art.asset("Nest")
		local nestMesh = genNest and genNest:FindFirstChildWhichIsA("MeshPart", true)
		if nestMesh then
			-- the generated woven nest at 1.5x on its mound, with a cylinder collider (the mesh itself does not collide)
			local n = nestMesh:Clone()
			n.Name = "Nest" .. i
			n.Size = nestMesh.Size * 1.5
			n.CFrame = CFrame.new(x, 0.8 + n.Size.Y / 2, W.NestZ)
			n.Anchored = true
			n.CanCollide = false
			n.Color = rgb(255, 255, 255)
			n:SetAttribute("Deliberate", true)
			n.Parent = world
			Art.part(world, {
				Name = "NestCollider" .. i,
				Size = Vector3.new(1.2, n.Size.X * 0.8, n.Size.X * 0.8),
				CFrame = CFrame.new(x, 1.0, W.NestZ) * CFrame.Angles(0, 0, math.pi / 2),
				Color = rgb(224, 182, 92),
				Material = Enum.Material.Fabric,
				Shape = "Cylinder",
				Transparency = 1,
			})
		else
			Art.part(world, {
				Name = "NestStraw" .. i,
				Size = Vector3.new(0.7, 7, 7),
				CFrame = CFrame.new(x, 1.15, W.NestZ) * CFrame.Angles(0, 0, math.pi / 2),
				Color = rgb(224, 182, 92),
				Material = Enum.Material.Fabric,
				Shape = "Cylinder",
			})
			for k = 0, 9 do
				local a = k / 10 * math.pi * 2
				Art.part(world, {
					Name = "NestRim" .. i,
					Size = Vector3.new(2.2, 1.4, 0.8),
					CFrame = CFrame.new(x + math.cos(a) * 3.6, 1.6, W.NestZ + math.sin(a) * 3.6) * CFrame.Angles(0, -a + math.pi / 2, 0),
					Color = rgb(206, 160, 76),
					Material = Enum.Material.Fabric,
					CanCollide = false,
				})
			end
		end
	end
	local goldX = W.NestXs[table.find(Config.NestOrder, "Golden")]
	local pillar = Art.part(world, {
		Name = "GoldenPillar",
		Size = Vector3.new(44, 3.4, 3.4),
		CFrame = CFrame.new(goldX, 22, W.NestZ) * CFrame.Angles(0, 0, math.pi / 2),
		Color = rgb(255, 222, 90),
		Material = Enum.Material.Neon,
		Shape = "Cylinder",
		Transparency = 0.72,
		CanCollide = false,
		CastShadow = false,
	})
	local pl = Instance.new("PointLight")
	pl.Color = rgb(255, 214, 90)
	pl.Brightness = 3
	pl.Range = 26
	pl.Parent = pillar
	-- Hootie's stump and Hootie
	local stumpTop = Vector3.new(W.StumpX, 3, W.StumpZ)
	Art.part(world, {
		Name = "Stump",
		Size = Vector3.new(3, 2.2, 2.2),
		CFrame = CFrame.new(W.StumpX, 1.5, W.StumpZ) * CFrame.Angles(0, 0, math.pi / 2),
		Color = rgb(150, 104, 66),
		Material = Enum.Material.Wood,
		Shape = "Cylinder",
	})
	local hootie = Art.hootie(art)
	hootie:PivotTo(CFrame.lookAt(stumpTop, stumpTop + Vector3.new(0, 0, 1)))

	return { belt = belt, screen = screen, stripes = stripes, pads = pads, hootie = hootie, stumpTop = stumpTop }
end

return WorldBuilder
