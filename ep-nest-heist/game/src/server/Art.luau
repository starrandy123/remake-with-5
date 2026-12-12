-- One way to make a part: every part in the world goes through here with a deliberate Material and Color (wall 11 reads the
-- Deliberate attribute), anchored unless said otherwise. Also the templates other systems clone (egg, pan, chick) under Art.
local ServerStorage = game:GetService("ServerStorage")

local Art = {}

-- the generated assets the probe made (ServerStorage.Assets: Egg, Nest, Owl, Fence, Treadmill). The ONE place that chooses a generated
-- asset or the part-built fallback: every function below that has an asset uses it, else builds the same thing from parts.
function Art.asset(name: string): Instance?
	local a = ServerStorage:FindFirstChild("Assets")
	return a and a:FindFirstChild(name)
end

-- anchor a cloned generated model's parts and mark them deliberate (wall 11); a bare grey plastic part gets a real colour
function Art.adopt(root: Instance, tint: Color3?)
	local grey = Color3.fromRGB(163, 162, 165)
	for _, d in root:GetDescendants() do
		if d:IsA("BasePart") then
			d.Anchored = true
			d:SetAttribute("Deliberate", true)
			if tint and d.Material == Enum.Material.Plastic and d.Color == grey then
				d.Color = tint
			end
		end
	end
end

function Art.c3(rgb: { number }): Color3
	return Color3.fromRGB(rgb[1], rgb[2], rgb[3])
end

-- opts: Name, Size, CFrame, Color (Color3), Material, Shape ("Block"|"Ball"|"Cylinder"), Mesh ("Sphere" to get an ellipsoid), Transparency,
-- CanCollide, Anchored, Reflectance
function Art.part(parent: Instance, opts: any): Part
	assert(opts.Color ~= nil and opts.Material ~= nil, "Art.part needs a deliberate Color and Material: " .. tostring(opts.Name))
	local p = Instance.new("Part")
	p.Name = opts.Name or "Part"
	p.Size = opts.Size or Vector3.new(1, 1, 1)
	p.TopSurface = Enum.SurfaceType.Smooth
	p.BottomSurface = Enum.SurfaceType.Smooth
	p.Material = opts.Material
	p.Color = opts.Color
	p.Anchored = if opts.Anchored == nil then true else opts.Anchored
	p.CanCollide = if opts.CanCollide == nil then true else opts.CanCollide
	p.Transparency = opts.Transparency or 0
	p.Reflectance = opts.Reflectance or 0
	p.CastShadow = if opts.CastShadow == nil then true else opts.CastShadow
	if opts.Shape then
		p.Shape = Enum.PartType[opts.Shape]
	end
	if opts.CFrame then
		p.CFrame = opts.CFrame
	end
	if opts.Mesh then
		local m = Instance.new("SpecialMesh")
		m.MeshType = Enum.MeshType[opts.Mesh]
		m.Name = "Mesh"
		m.Parent = p
	end
	p:SetAttribute("Deliberate", true)
	p.Parent = parent
	return p
end

function Art.weld(a: BasePart, b: BasePart)
	local w = Instance.new("WeldConstraint")
	w.Part0 = a
	w.Part1 = b
	w.Parent = a
end

function Art.model(parent: Instance, name: string): Model
	local m = Instance.new("Model")
	m.Name = name
	m.Parent = parent
	return m
end

-- the egg TEMPLATE (Art.EggShell): PrimaryPart "Shell" is what Egg paints; a generated mesh can replace this model if it keeps
-- a PrimaryPart called Shell. Speckles are parts named Speckle*, recoloured per rarity.
function Art.eggShell(parent: Instance): Model
	local gen = Art.asset("Egg")
	local genMesh = gen and gen:FindFirstChildWhichIsA("MeshPart", true)
	if genMesh then
		for _, r in { "Mint", "Golden" } do
			-- the tinted copies (made once in Edit: a SurfaceAppearance on the same map, because a script cannot write ColorMap)
			local variant = Art.asset("Egg" .. r)
			local vMesh = variant and variant:FindFirstChildWhichIsA("MeshPart", true)
			if vMesh then
				local vm = Art.model(parent, "EggShell_" .. r)
				local vs = vMesh:Clone()
				vs.Name = "Shell"
				vs.CanCollide = false
				vs.Anchored = true
				vs.Color = Color3.new(1, 1, 1)
				vs:SetAttribute("Deliberate", true)
				vs.Parent = vm
				vm.PrimaryPart = vs
				vm:PivotTo(CFrame.new(0, -100, 20))
			end
		end
		local m = Art.model(parent, "EggShell")
		local shell = genMesh:Clone()
		shell.Name = "Shell"
		shell.Size = genMesh.Size * 1.3
		shell.CanCollide = false
		shell.Anchored = true
		shell.Color = Color3.new(1, 1, 1) -- a textured mesh keeps its baked colours; Egg tints per rarity
		shell:SetAttribute("Deliberate", true)
		shell.Parent = m
		m.PrimaryPart = shell
		return m
	end
	local m = Art.model(parent, "EggShell")
	local shell = Art.part(m, {
		Name = "Shell",
		Size = Vector3.new(2.7, 3.5, 2.7),
		Color = Color3.fromRGB(233, 214, 170),
		Material = Enum.Material.SmoothPlastic,
		Mesh = "Sphere",
		CanCollide = false,
	})
	m.PrimaryPart = shell
	local dots = {
		{ 0.5, 0.9, -1.2 },
		{ -0.7, 0.2, -1.25 },
		{ 0.8, -0.5, -1.15 },
		{ -0.2, -1.0, -1.1 },
		{ 1.1, 0.3, 0.9 },
		{ -1.0, 0.8, 0.8 },
		{ 0.1, 1.3, 0.2 },
	}
	for i, d in dots do
		local s = Art.part(m, {
			Name = "Speckle" .. i,
			Size = Vector3.new(0.45, 0.35, 0.45),
			CFrame = shell.CFrame * CFrame.new(d[1], d[2], d[3]),
			Color = Color3.fromRGB(120, 84, 50),
			Material = Enum.Material.SmoothPlastic,
			Mesh = "Sphere",
			CanCollide = false,
		})
		Art.weld(shell, s)
	end
	return m
end

-- the frying pan TEMPLATE (Art.Pan): PrimaryPart "Handle". Used by the player's Tool and Scrambles' hand.
function Art.pan(parent: Instance): Model
	local m = Art.model(parent, "Pan")
	local handle = Art.part(m, {
		Name = "Handle",
		Size = Vector3.new(0.4, 0.4, 2.6),
		Color = Color3.fromRGB(70, 48, 32),
		Material = Enum.Material.Wood,
		CanCollide = false,
	})
	m.PrimaryPart = handle
	local disc = Art.part(m, {
		Name = "Disc",
		Size = Vector3.new(0.35, 2.4, 2.4),
		Color = Color3.fromRGB(46, 48, 54),
		Material = Enum.Material.Metal,
		Shape = "Cylinder",
		CanCollide = false,
	})
	disc.CFrame = handle.CFrame * CFrame.new(0, 0, -2.4) * CFrame.Angles(0, 0, math.pi / 2)
	Art.weld(handle, disc)
	local rim = Art.part(m, {
		Name = "Rim",
		Size = Vector3.new(0.2, 2.1, 2.1),
		Color = Color3.fromRGB(150, 152, 160),
		Material = Enum.Material.Metal,
		Shape = "Cylinder",
		CanCollide = false,
	})
	rim.CFrame = disc.CFrame * CFrame.new(0.2, 0, 0)
	Art.weld(handle, rim)
	return m
end

-- the pet TEMPLATE (Art.Goldie): a chunky chick. PrimaryPart "Body". Tinted per rarity by Hatch.
function Art.chick(parent: Instance, name: string): Model
	local m = Art.model(parent, name)
	local body = Art.part(m, {
		Name = "Body",
		Size = Vector3.new(2.6, 2.4, 2.6),
		Color = Color3.fromRGB(255, 214, 70),
		Material = Enum.Material.SmoothPlastic,
		Mesh = "Sphere",
		CanCollide = false,
	})
	m.PrimaryPart = body
	local function add(n, size, off, color, mat, mesh)
		local p = Art.part(m, {
			Name = n,
			Size = size,
			CFrame = body.CFrame * CFrame.new(off),
			Color = color,
			Material = mat,
			Mesh = mesh,
			CanCollide = false,
		})
		Art.weld(body, p)
		return p
	end
	add("Head", Vector3.new(1.9, 1.8, 1.9), Vector3.new(0, 1.6, -0.3), Color3.fromRGB(255, 220, 90), Enum.Material.SmoothPlastic, "Sphere").Name =
		"Head"
	add("Beak", Vector3.new(0.7, 0.45, 0.8), Vector3.new(0, 1.5, -1.3), Color3.fromRGB(255, 140, 30), Enum.Material.SmoothPlastic)
	add(
		"EyeL",
		Vector3.new(0.38, 0.38, 0.2),
		Vector3.new(-0.5, 1.85, -1.15),
		Color3.fromRGB(20, 20, 24),
		Enum.Material.SmoothPlastic,
		"Sphere"
	)
	add(
		"EyeR",
		Vector3.new(0.38, 0.38, 0.2),
		Vector3.new(0.5, 1.85, -1.15),
		Color3.fromRGB(20, 20, 24),
		Enum.Material.SmoothPlastic,
		"Sphere"
	)
	add(
		"WingL",
		Vector3.new(0.4, 1.3, 1.5),
		Vector3.new(-1.4, 0.1, 0.1),
		Color3.fromRGB(255, 196, 50),
		Enum.Material.SmoothPlastic,
		"Sphere"
	)
	add(
		"WingR",
		Vector3.new(0.4, 1.3, 1.5),
		Vector3.new(1.4, 0.1, 0.1),
		Color3.fromRGB(255, 196, 50),
		Enum.Material.SmoothPlastic,
		"Sphere"
	)
	add("FootL", Vector3.new(0.8, 0.3, 1.0), Vector3.new(-0.6, -1.25, -0.2), Color3.fromRGB(255, 140, 30), Enum.Material.SmoothPlastic)
	add("FootR", Vector3.new(0.8, 0.3, 1.0), Vector3.new(0.6, -1.25, -0.2), Color3.fromRGB(255, 140, 30), Enum.Material.SmoothPlastic)
	add(
		"Tuft",
		Vector3.new(0.35, 0.9, 0.35),
		Vector3.new(0, 2.75, -0.2),
		Color3.fromRGB(255, 170, 40),
		Enum.Material.SmoothPlastic,
		"Sphere"
	)
	return m
end

-- the generated owl (MeshPart "Body", faces -Z, scaled up to 8 studs), lids over its amber eyes for the sleeping pose, glow balls for the
-- awake pose, a nightcap. The part-built owl below is the fallback.
local function hootieGenerated(parent: Instance, genMesh: MeshPart): Model
	local m = Art.model(parent, "Hootie")
	local S = 8 / genMesh.Size.Y
	local body = genMesh:Clone()
	body.Name = "Body"
	body.Size = genMesh.Size * S
	body.CFrame = CFrame.new(0, body.Size.Y / 2, 0)
	body.Anchored = true
	body.CanCollide = false
	-- R3 item 1: the mesh's own Color (grey 163,162,165) multiplies its baked texture; round 2 set it to WHITE, which doubles the
	-- brightness (the blown-out blob). Keep the probe's colour so he reads as the snowy owl the probe made.
	body.Color = Color3.fromRGB(163, 162, 165)
	body.Material = Enum.Material.SmoothPlastic -- (wall 11 rejects Plastic + default grey; the baked texture draws the same)
	body:SetAttribute("Deliberate", true)
	body.Parent = m
	m.PrimaryPart = body
	local W, H, D = body.Size.X, body.Size.Y, body.Size.Z
	local function mk(n, size, pos, color, mat, mesh)
		return Art.part(
			m,
			{ Name = n, Size = size, CFrame = CFrame.new(pos), Color = color, Material = mat, Mesh = mesh, CanCollide = false }
		)
	end
	for _, side in { -1, 1 } do
		local tag = if side < 0 then "L" else "R"
		local ex, ey, ez = side * 0.226 * W, H * 0.5 + 0.78 * S, -0.41 * D
		local glow = mk(
			"Glow" .. tag,
			Vector3.new(1.7, 1.7, 0.4),
			Vector3.new(ex, ey, ez - 0.1),
			Color3.fromRGB(255, 176, 30),
			Enum.Material.Neon,
			"Sphere"
		)
		glow.Transparency = 1
		-- the sleeping lid: a snow-grey cap over the TOP of the eye only (half closed), with a dark lash line: the amber below still reads as a face
		mk(
			"Lid" .. tag,
			Vector3.new(1.7, 0.75, 0.7),
			Vector3.new(ex, ey + 0.42, ez - 0.02),
			Color3.fromRGB(196, 196, 204),
			Enum.Material.SmoothPlastic,
			"Sphere"
		)
		mk(
			"Lash" .. tag,
			Vector3.new(1.9, 0.14, 0.5),
			Vector3.new(ex, ey + 0.05, ez - 0.32),
			Color3.fromRGB(46, 42, 50),
			Enum.Material.SmoothPlastic
		)
	end
	-- a SMALL nightcap, tilted, with a white bobble
	local function drum(n, d, h, y, col, tilt)
		local p = mk(n, Vector3.new(h, d, d), Vector3.new(tilt, y, -0.2), col, Enum.Material.SmoothPlastic)
		p.Shape = Enum.PartType.Cylinder
		p.CFrame = CFrame.new(tilt, y, -0.2) * CFrame.Angles(0, 0, math.pi / 2)
		return p
	end
	local cap = Color3.fromRGB(226, 84, 84)
	drum("CapBand", 2.6, 0.5, H - 0.15, Color3.fromRGB(250, 250, 252), 0)
	drum("CapA", 2.2, 0.7, H + 0.4, cap, 0.15)
	drum("CapB", 1.5, 0.6, H + 1.0, cap, 0.4)
	mk(
		"Tassel",
		Vector3.new(0.6, 0.6, 0.6),
		Vector3.new(0.75, H + 1.5, -0.2),
		Color3.fromRGB(250, 250, 250),
		Enum.Material.SmoothPlastic,
		"Sphere"
	)
	m.WorldPivot = CFrame.new(0, 0, 0)
	return m
end

-- Hootie, built facing -Z with his feet at the model's origin (pivot). All anchored; Hootie.luau moves him with PivotTo.
function Art.hootie(parent: Instance): Model
	local gen = Art.asset("Owl")
	local genMesh = gen and gen:FindFirstChildWhichIsA("MeshPart", true)
	if genMesh then
		return hootieGenerated(parent, genMesh)
	end
	local m = Art.model(parent, "Hootie")
	local brown, belly = Color3.fromRGB(139, 94, 60), Color3.fromRGB(226, 196, 150)
	local function mk(n, size, pos, color, mat, mesh)
		return Art.part(m, {
			Name = n,
			Size = size,
			CFrame = CFrame.new(pos),
			Color = color,
			Material = mat,
			Mesh = mesh,
			CanCollide = false,
		})
	end
	local body = mk("Body", Vector3.new(7, 7.6, 6.4), Vector3.new(0, 4.3, 0), brown, Enum.Material.Fabric, "Sphere")
	m.PrimaryPart = body
	mk("Belly", Vector3.new(4.6, 5, 2.6), Vector3.new(0, 3.7, -2.1), belly, Enum.Material.Fabric, "Sphere")
	mk("WingL", Vector3.new(1.2, 4.4, 3.2), Vector3.new(-3.5, 4.2, 0.3), Color3.fromRGB(110, 72, 44), Enum.Material.Fabric, "Sphere")
	mk("WingR", Vector3.new(1.2, 4.4, 3.2), Vector3.new(3.5, 4.2, 0.3), Color3.fromRGB(110, 72, 44), Enum.Material.Fabric, "Sphere")
	mk("FootL", Vector3.new(1.8, 0.5, 2.4), Vector3.new(-1.4, 0.25, -1.4), Color3.fromRGB(240, 140, 40), Enum.Material.SmoothPlastic)
	mk("FootR", Vector3.new(1.8, 0.5, 2.4), Vector3.new(1.4, 0.25, -1.4), Color3.fromRGB(240, 140, 40), Enum.Material.SmoothPlastic)
	mk("Beak", Vector3.new(1.0, 1.0, 1.3), Vector3.new(0, 5.2, -3.4), Color3.fromRGB(245, 160, 40), Enum.Material.SmoothPlastic)
	for _, side in { -1, 1 } do
		local tag = if side < 0 then "L" else "R"
		mk(
			"Eye" .. tag,
			Vector3.new(2.1, 2.1, 0.8),
			Vector3.new(side * 1.5, 6.0, -2.9),
			Color3.fromRGB(250, 250, 244),
			Enum.Material.SmoothPlastic,
			"Sphere"
		)
		mk(
			"Pupil" .. tag,
			Vector3.new(0.9, 0.9, 0.5),
			Vector3.new(side * 1.5, 6.0, -3.25),
			Color3.fromRGB(18, 16, 20),
			Enum.Material.SmoothPlastic,
			"Sphere"
		)
		-- the amber glow: hidden while he sleeps
		local glow = mk(
			"Glow" .. tag,
			Vector3.new(1.5, 1.5, 0.5),
			Vector3.new(side * 1.5, 6.0, -3.3),
			Color3.fromRGB(255, 176, 30),
			Enum.Material.Neon,
			"Sphere"
		)
		glow.Transparency = 1
		-- the closed lid: shown while he sleeps
		mk(
			"Lid" .. tag,
			Vector3.new(2.3, 1.2, 0.9),
			Vector3.new(side * 1.5, 6.2, -3.0),
			Color3.fromRGB(120, 80, 52),
			Enum.Material.Fabric,
			"Sphere"
		)
		local tuft = mk(
			"Tuft" .. tag,
			Vector3.new(1.0, 2.2, 1.0),
			Vector3.new(side * 2.4, 8.6, -0.6),
			Color3.fromRGB(110, 72, 44),
			Enum.Material.Fabric,
			"Sphere"
		)
		tuft.CFrame = tuft.CFrame * CFrame.Angles(0, 0, math.rad(-side * 22))
	end
	-- the nightcap: three stacked drums, a white band and a tassel
	local capCol = Color3.fromRGB(70, 90, 190)
	local function drum(n, d, h, y, col)
		local p = mk(n, Vector3.new(h, d, d), Vector3.new(0, y, -0.4), col, Enum.Material.Fabric)
		p.Shape = Enum.PartType.Cylinder
		p.CFrame = CFrame.new(0, y, -0.4) * CFrame.Angles(0, 0, math.pi / 2)
		return p
	end
	drum("CapBand", 4.6, 0.8, 8.2, Color3.fromRGB(245, 245, 250))
	drum("CapA", 4.0, 1.4, 9.1, capCol)
	drum("CapB", 3.0, 1.3, 10.4, capCol)
	drum("CapC", 1.9, 1.2, 11.5, capCol)
	mk("Tassel", Vector3.new(0.9, 0.9, 0.9), Vector3.new(0, 12.4, -0.4), Color3.fromRGB(250, 250, 250), Enum.Material.Fabric, "Sphere")
	m.WorldPivot = CFrame.new(0, 0, 0)
	return m
end

function Art.setHootieEyes(m: Model, awake: boolean)
	for _, tag in { "L", "R" } do
		local glow = m:FindFirstChild("Glow" .. tag) :: BasePart
		local lid = m:FindFirstChild("Lid" .. tag) :: BasePart
		local lash = m:FindFirstChild("Lash" .. tag) :: BasePart
		if lash then
			lash.Transparency = if awake then 1 else 0
		end
		if glow then
			glow.Transparency = if awake then 0.4 else 1
		end
		if lid then
			lid.Transparency = if awake then 1 else 0
		end
	end
end

return Art
