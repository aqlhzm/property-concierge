"""Wellington Garden drive in, photoreal (Cycles). Builds scene.blend with the camera animated on the route.
Blender is Z up: +Y north, +X east. Gate at y=0, roundabout centre (0, 46), right turn = east exit."""
import bpy, bmesh, math, random, sys
from mathutils import Vector, Matrix, Euler

N_FRAMES = int(sys.argv[sys.argv.index("--frames") + 1]) if "--frames" in sys.argv else 160
random.seed(7)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene

RB = Vector((0, 46, 0)); RB_R = 11.6; LANE_Y = 48.6
HOME_X, HOME_Y = 72.0, 61.0

# ---------- materials ----------
def mat(name, color, rough=0.8, metal=0.0, bump=0.0, bump_scale=40.0, noise_var=0.0, emit=None, emit_strength=0.0, coat=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; n = nt.nodes; l = nt.links
    b = n["Principled BSDF"]
    c = tuple(int(color[i:i+2], 16) / 255 for i in (1, 3, 5))
    c = tuple(x ** 2.2 for x in c) + (1,)
    b.inputs["Base Color"].default_value = c
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    if coat: b.inputs["Coat Weight"].default_value = coat
    if noise_var:
        tc = n.new("ShaderNodeTexCoord"); nz = n.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = 0.6; nz.inputs["Detail"].default_value = 6
        l.new(tc.outputs["Object"], nz.inputs["Vector"])
        mix = n.new("ShaderNodeMix"); mix.data_type = "RGBA"; mix.blend_type = "MULTIPLY"
        mix.inputs["Factor"].default_value = noise_var
        l.new(nz.outputs["Fac"], mix.inputs[7]); mix.inputs[6].default_value = c
        # remap noise to 0.6..1.3 brightness
        mr = n.new("ShaderNodeMapRange"); mr.inputs[3].default_value = 0.55; mr.inputs[4].default_value = 1.35
        l.new(nz.outputs["Fac"], mr.inputs[0])
        cr = n.new("ShaderNodeCombineColor")
        for k in range(3): l.new(mr.outputs[0], cr.inputs[k])
        l.new(cr.outputs[0], mix.inputs[7])
        l.new(mix.outputs[2], b.inputs["Base Color"])
    if bump:
        tc = n.new("ShaderNodeTexCoord"); nz = n.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = bump_scale; nz.inputs["Detail"].default_value = 8
        l.new(tc.outputs["Object"], nz.inputs["Vector"])
        bp = n.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = bump
        l.new(nz.outputs["Fac"], bp.inputs["Height"]); l.new(bp.outputs["Normal"], b.inputs["Normal"])
    if emit:
        e = tuple(int(emit[i:i+2], 16) / 255 for i in (1, 3, 5))
        b.inputs["Emission Color"].default_value = tuple(x ** 2.2 for x in e) + (1,)
        b.inputs["Emission Strength"].default_value = emit_strength
    return m

M = dict(
    plaster=mat("plaster", "#ece8df", 0.75, bump=0.08, bump_scale=60, noise_var=0.25),
    trim=mat("trim", "#1b1e1d", 0.45),
    roof=mat("roof", "#3d3833", 0.7, bump=0.25, bump_scale=25, noise_var=0.4),
    door=mat("door", "#8c9193", 0.4),
    glass=mat("glass", "#1a1410", 0.06, emit="#ffbf72", emit_strength=5.0),
    lampglow=mat("lampglow", "#fff2dc", 0.3, emit="#ffd49a", emit_strength=40.0),
    led=mat("led", "#ffffff", 0.3, emit="#ffe2b8", emit_strength=60.0),
    asphalt=mat("asphalt", "#36373b", 0.82, bump=0.35, bump_scale=90, noise_var=0.5),
    paint=mat("paint", "#e8e5dc", 0.55, bump=0.1, bump_scale=60),
    curb=mat("curb", "#bdb8ae", 0.85, bump=0.2, bump_scale=30, noise_var=0.3),
    paving=mat("paving", "#8f8981", 0.85, bump=0.25, bump_scale=20, noise_var=0.45),
    grass=mat("grass", "#3f5d2b", 0.95, bump=0.5, bump_scale=120, noise_var=0.7),
    hedge=mat("hedge", "#2d4a22", 0.9, bump=0.9, bump_scale=18, noise_var=0.6),
    leaf=mat("leaf", "#34512a", 0.85, bump=0.8, bump_scale=10, noise_var=0.7),
    trunk=mat("trunk", "#4a3b2d", 0.9, bump=0.6, bump_scale=30),
    pole=mat("pole", "#2b2d2d", 0.4, metal=0.6),
    gold=mat("gold", "#d9b870", 0.3, metal=1.0),
    black=mat("black", "#111211", 0.5),
    lattice=mat("lattice", "#262725", 0.5, metal=0.3),
    gatemetal=mat("gatemetal", "#1d1e1d", 0.4, metal=0.5),
)
# Leaves: a little translucency so the sunset glows through crowns
lb = M["leaf"].node_tree.nodes["Principled BSDF"]; lb.inputs["Subsurface Weight"].default_value = 0.15

# ---------- geometry helpers ----------
def mesh_obj(name, bm, material, coll=None, bevel=0.0):
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    if isinstance(material, list):
        for m_ in material: me.materials.append(m_)
    else:
        me.materials.append(material)
    ob = bpy.data.objects.new(name, me)
    (coll or sc.collection).objects.link(ob)
    if bevel:
        md = ob.modifiers.new("bevel", "BEVEL"); md.width = bevel; md.segments = 2; md.limit_method = "ANGLE"
    for p in me.polygons: p.use_smooth = False
    return ob

def add_box(bm, w, d, h, x, y, z, mi=0):
    """Box by size (x w, y d, z h) at centre (x, y, z)."""
    r = bmesh.ops.create_cube(bm, size=1.0)
    for v in r["verts"]:
        v.co.x = v.co.x * w + x; v.co.y = v.co.y * d + y; v.co.z = v.co.z * h + z
    faces = {f for v in r["verts"] for f in v.link_faces}
    for f in faces: f.material_index = mi

def box_obj(name, parts, material, coll=None, bevel=0.0):
    bm = bmesh.new()
    for p in parts: add_box(bm, *p)
    return mesh_obj(name, bm, material, coll, bevel)

def new_coll(name, hide=True):
    c = bpy.data.collections.new(name)
    sc.collection.children.link(c) if not hide else None
    return c

def instance(coll, x, y, rot=0.0, s=1.0, name="inst"):
    e = bpy.data.objects.new(name, None)
    e.instance_type = "COLLECTION"; e.instance_collection = coll
    e.location = (x, y, 0); e.rotation_euler = (0, 0, rot); e.scale = (s, s, s)
    sc.collection.objects.link(e)
    return e

# ---------- ground & roads ----------
def plane(bm, w, d, x, y, z=0.0, mi=0):
    r = bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=0.5)
    for v in r["verts"]:
        v.co.x = v.co.x * w + x; v.co.y = v.co.y * d + y; v.co.z = z
    for f in {f for v in r["verts"] for f in v.link_faces}: f.material_index = mi

bm = bmesh.new(); plane(bm, 1600, 1600, 0, 0, -0.03); mesh_obj("grass", bm, M["grass"])

bm = bmesh.new()
for w, d, x, y in [(36, 36, 0, -25), (30, 9, 0, -2.5), (24, 31, 0, 17.5), (12, 190, 0, 152), (180, 12, 106, 46), (180, 12, -106, 46)]:
    plane(bm, w, d, x, y, 0.0)
disc = bmesh.ops.create_circle(bm, cap_ends=True, segments=128, radius=17)["verts"]
for v in disc: v.co += Vector((RB.x, RB.y, -0.006))
road = mesh_obj("asphalt", bm, M["asphalt"])
road.location.z = 0.0

# Curbs & pavements (raised 12 cm)
curbs = []
for x0, x1, y in [(17, 196, 52.2), (17, 196, 39.8), (-196, -17, 52.2), (-196, -17, 39.8)]:
    curbs.append(((x1 - x0), 0.25, 0.14, (x0 + x1) / 2, y, 0.07))
for y0, y1, x in [(6, 29, -12.2), (6, 29, 12.2), (6, 28, -3.1), (6, 28, 3.1)]:
    curbs.append((0.25, y1 - y0, 0.14, x, (y0 + y1) / 2, 0.07))
for y0, y1, x in [(63, 247, -6.2), (63, 247, 6.2)]:
    curbs.append((0.25, y1 - y0, 0.14, x, (y0 + y1) / 2, 0.07))
box_obj("curbs", curbs, M["curb"], bevel=0.03)
pav = [(180, 2.6, 0.12, 106, 53.6, 0.06), (180, 2.6, 0.12, 106, 38.4, 0.06), (180, 2.6, 0.12, -106, 53.6, 0.06), (180, 2.6, 0.12, -106, 38.4, 0.06),
       (2.6, 23, 0.12, -13.6, 17.5, 0.06), (2.6, 23, 0.12, 13.6, 17.5, 0.06), (6.0, 22, 0.14, 0, 17, 0.07)]
box_obj("pavements", pav, M["paving"])

# Island: raised grass, curb ring, hedge ring, feature tree
bpy.ops.mesh.primitive_cylinder_add(vertices=96, radius=7.2, depth=0.3, location=(RB.x, RB.y, 0.15))
isl = bpy.context.object; isl.data.materials.append(M["grass"])
bpy.ops.mesh.primitive_torus_add(major_radius=7.2, minor_radius=0.16, major_segments=96, minor_segments=8, location=(RB.x, RB.y, 0.16))
bpy.context.object.data.materials.append(M["curb"])
bpy.ops.mesh.primitive_torus_add(major_radius=6.2, minor_radius=0.6, major_segments=96, minor_segments=10, location=(RB.x, RB.y, 0.55))
h = bpy.context.object; h.scale.z = 1.1; h.data.materials.append(M["hedge"])
d = h.modifiers.new("disp", "DISPLACE"); tx = bpy.data.textures.new("hedgeN", "CLOUDS"); tx.noise_scale = 0.35; d.texture = tx; d.strength = 0.18
h.modifiers.new("sub", "SUBSURF").levels = 1
d.show_viewport = True
h.modifiers.move(1, 0) if False else None

# Median planting on the entry road
bpy.ops.mesh.primitive_cube_add(location=(0, 17, 0.55)); mh = bpy.context.object; mh.scale = (2.4, 10.4, 0.45)
mh.data.materials.append(M["hedge"]); mh.modifiers.new("sub", "SUBSURF").levels = 2
md_ = mh.modifiers.new("disp", "DISPLACE"); md_.texture = tx; md_.strength = 0.2
# Lane markings (dashed)
dash = []
for x in range(20, 190, 6): dash.append((2.6, 0.14, 0.01, x, 46, 0.005)); dash.append((2.6, 0.14, 0.01, -x, 46, 0.005))
for y in range(64, 240, 6): dash.append((0.14, 2.6, 0.01, 0, y, 0.005))
pass
# Give-way lines at roundabout entries
dash += [(8.6, 0.3, 0.01, -7.6, 29.4, 0.005), (0.3, 5.6, 0.01, 17.6, 43, 0.005)]
box_obj("markings", dash, M["paint"])

# ---------- gate ----------
g_white = [(4.2, 4.2, 8.6, -14.5, 0, 4.3), (4.2, 4.2, 8.6, 14.5, 0, 4.3), (5.4, 4.6, 10.4, 0, 0, 5.2),
           (29, 4.2, 1.5, 0, 0, 8.2), (29.6, 4.6, 0.3, 0, 0, 9.05), (6, 5, 0.4, 0, 0, 10.5),
           (40, 0.5, 1.6, -36.5, 0, 0.8), (40, 0.5, 1.6, 36.5, 0, 0.8)]
box_obj("gate_white", g_white, M["plaster"], bevel=0.02)
g_dark = [(29.2, 4.3, 0.16, 0, 0, 7.5)]
for x in (-14.5, 14.5): g_dark += [(0.22, 4.25, 8.6, x - 1.6, 0, 4.3), (0.22, 4.25, 8.6, x + 1.6, 0, 4.3)]
g_dark += [(0.22, 4.65, 10.4, -2.0, 0, 5.2), (0.22, 4.65, 10.4, 2.0, 0, 5.2)]
box_obj("gate_dark", g_dark, M["trim"])
# Lattice: real bars on the pillar faces (both sides)
bars = []
def lattice(cx, cz, w, h, y):
    n = 5
    for i in range(n + 1): bars.append((0.05, 0.06, h, cx - w / 2 + w * i / n, y, cz))
    m = int(h / (w / n))
    for j in range(m + 1): bars.append((w, 0.06, 0.05, cx, y, cz - h / 2 + h * j / m))
    bars.append((w + 0.2, 0.04, h + 0.2, cx, y + (0.06 if y > 0 else -0.06), cz))
for y in (-2.14, 2.14):
    for x in (-14.5, 14.5): lattice(x, 4.6, 2.4, 5.6, y)
    lattice(0, 8.0, 2.6, 3.0, y * 1.1); lattice(0, 2.0, 2.6, 3.0, y * 1.1)
lat = box_obj("lattice", bars[:], M["lattice"])
# Name plate + text (south face, -Y)
box_obj("plate", [(3.3, 0.08, 1.7, 0, -2.36, 4.6)], M["black"], bevel=0.01)
for txt, size, z in (("WELLINGTON", 0.42, 4.72), ("GARDEN", 0.26, 4.22)):
    bpy.ops.object.text_add(location=(0, -2.41, z), rotation=(math.pi / 2, 0, 0))
    t = bpy.context.object; t.data.body = txt; t.data.size = size; t.data.align_x = "CENTER"; t.data.extrude = 0.01
    t.data.materials.append(M["gold"])
# Gate leaves swung open against the arches (inside, +Y)
for x, a in ((-12.2, 1.2), (12.2, -1.2)):
    leaf_bars = []
    for i in range(14): leaf_bars.append((0.04, 0.04, 2.2, -2 + i * 0.3, 0, 1.2))
    leaf_bars += [(4.1, 0.06, 0.08, 0, 0, 0.15), (4.1, 0.06, 0.08, 0, 0, 2.3), (4.1, 0.06, 0.08, 0, 0, 1.2)]
    o = box_obj("gateleaf", leaf_bars, M["gatemetal"]); o.location = (x, 2.6, 0); o.rotation_euler.z = a
# Downlights + wall washers (emissive + real lights)
leds = []
for x in (-10.5, -7, -3.8, 3.8, 7, 10.5):
    leds.append((0.3, 0.3, 0.04, x, 0, 7.42))
    L = bpy.data.lights.new("dl", "SPOT"); L.energy = 250; L.color = (1, 0.8, 0.58); L.spot_size = 1.6; L.spot_blend = 0.8; L.shadow_soft_size = 0.1
    o = bpy.data.objects.new("dl", L); o.location = (x, 0, 7.35); sc.collection.objects.link(o)
for x in (-16.7, -12.3, -2.8, 2.8, 12.3, 16.7):
    leds.append((0.18, 0.12, 0.25, x, -2.2, 3.2))
    L = bpy.data.lights.new("ww", "POINT"); L.energy = 60; L.color = (1, 0.78, 0.55); L.shadow_soft_size = 0.05
    o = bpy.data.objects.new("ww", L); o.location = (x, -2.35, 3.0); sc.collection.objects.link(o)
box_obj("gate_leds", leds, M["led"])
# Planter in front of the centre pillar
bpy.ops.mesh.primitive_cube_add(location=(0, -4.2, 0.55)); p = bpy.context.object; p.scale = (2.6, 0.9, 0.55)
p.data.materials.append(M["hedge"]); p.modifiers.new("sub", "SUBSURF").levels = 2
dd = p.modifiers.new("disp", "DISPLACE"); dd.texture = tx; dd.strength = 0.15

# ---------- semi-D (front faces -Y) ----------
house = bpy.data.collections.new("semiD")
W = 13.0
box_obj("walls", [(W, 9, 3.3, 0, 5.6, 1.65), (W + 0.2, 9.6, 3.1, 0, 4.8, 5.05),
                  (0.5, 0.5, 3.3, -6.3, 0.6, 1.65), (0.5, 0.5, 3.3, 6.3, 0.6, 1.65), (0.6, 0.6, 3.3, 0, 1.2, 1.65),
                  ],
        M["plaster"], house, bevel=0.015)
trim = [(W + 0.4, 9.8, 0.3, 0, 4.8, 3.45), (W + 0.4, 9.8, 0.18, 0, 4.8, 6.65)]
for x in (-5.3, 5.3): trim.append((0.75, 0.12, 3.0, x, -0.02, 5.05))
for s in (-1, 1):
    trim += [(2.3, 0.1, 0.1, s * 3.2, -0.04, 5.95), (2.3, 0.1, 0.1, s * 3.2, -0.04, 4.05), (0.1, 0.1, 2.0, s * 3.2 - 1.1, -0.04, 5.0), (0.1, 0.1, 2.0, s * 3.2 + 1.1, -0.04, 5.0), (0.06, 0.08, 1.9, s * 3.2, -0.04, 5.0)]
    trim += [(0.9, 0.1, 0.08, s * 3.6, 1.04, 2.5), (0.08, 0.1, 2.1, s * 3.6 - 0.4, 1.04, 1.45), (0.08, 0.1, 2.1, s * 3.6 + 0.4, 1.04, 1.45)]
box_obj("trim", trim, M["trim"], house)
glass = []
for s in (-1, 1):
    glass += [(2.1, 0.05, 1.8, s * 3.2, 0.0, 5.0), (0.7, 0.05, 2.0, s * 3.6, 1.07, 1.45)]
box_obj("glass", glass, M["glass"], house)
box_obj("doors", [(1.1, 0.06, 2.3, s * 1.4, 1.07, 1.15) for s in (-1, 1)], M["door"], house)
box_obj("walllamps", [(0.2, 0.15, 0.3, s * 6.0, -0.1, 5.4) for s in (-1, 1)] + [(0.25, 0.25, 0.05, s * 3.0, 0.4, 3.27) for s in (-1, 1)], M["lampglow"], house)
# porch downlights (real light, warm)
for s in (-1, 1):
    L = bpy.data.lights.new("porch", "POINT"); L.energy = 35; L.color = (1, 0.75, 0.5); L.shadow_soft_size = 0.1
    o = bpy.data.objects.new("porch", L); o.location = (s * 3.0, 0.4, 3.1); house.objects.link(o)
# hip roof
bm = bmesh.new()
r = bmesh.ops.create_cone(bm, cap_ends=True, segments=4, radius1=1, radius2=0, depth=1)
bmesh.ops.rotate(bm, verts=r["verts"], cent=(0, 0, 0), matrix=Matrix.Rotation(math.pi / 4, 3, "Z"))
for v in r["verts"]:
    v.co.x *= (W + 1.4) / math.sqrt(2); v.co.y *= 10.8 / math.sqrt(2); v.co.z = v.co.z * 2.4 + 6.74 + 1.2; v.co.y += 4.8
ro = mesh_obj("roof", bm, M["roof"], house)
ro.modifiers.new("sol", "SOLIDIFY").thickness = 0.12
# driveway
bm = bmesh.new(); plane(bm, 14.6, 6.4, 0, -3.1, 0.04); mesh_obj("drive", bm, M["paving"], house)
# front garden strip + small shrubs
bm = bmesh.new(); plane(bm, 14.6, 0.6, 0, 0.6, 0.06); mesh_obj("bed", bm, M["hedge"], house)

# ---------- trees: young street trees like Wellington Garden's (slim trunk, narrow upright crown of fine leaves) ----------
leafm = bpy.data.meshes.new("leaf")
bm = bmesh.new()
for k in range(5):  # a small spray of leaflets on one stalk
    r = bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=0.5)
    for v in r["verts"]:
        v.co.x *= 0.05; v.co.y *= 0.13; v.co.y += 0.09
    a_ = (k - 2) * 0.45
    bmesh.ops.rotate(bm, verts=r["verts"], cent=(0, 0, 0), matrix=Matrix.Rotation(a_, 3, "Z") @ Matrix.Rotation(0.35, 3, "X"))
    bmesh.ops.translate(bm, verts=r["verts"], vec=(0, k * 0.05, 0))
bm.to_mesh(leafm); bm.free(); leafm.materials.append(M["leaf"])
leafo = bpy.data.objects.new("leafspray", leafm)
proto = bpy.data.collections.new("protos"); proto.objects.link(leafo)

trees = []
for k in range(3):
    c = bpy.data.collections.new(f"tree{k}")
    h = 4.6 + k * 0.5
    bpy.ops.mesh.primitive_cone_add(vertices=10, radius1=0.12, radius2=0.05, depth=h * 0.75, location=(0, 0, h * 0.375))
    t = bpy.context.object; t.data.materials.append(M["trunk"]); t.rotation_euler.x = random.uniform(-0.04, 0.04)
    sc.collection.objects.unlink(t); c.objects.link(t)
    # a few branches into the crown
    for j in range(4):
        a_ = j * 1.57 + random.random()
        bpy.ops.mesh.primitive_cone_add(vertices=6, radius1=0.04, radius2=0.015, depth=1.3, location=(math.cos(a_) * 0.3, math.sin(a_) * 0.3, h * 0.62))
        br = bpy.context.object; br.rotation_euler = (math.cos(a_) * -0.6, math.sin(a_) * 0.6, 0); br.rotation_euler = (-math.sin(a_) * 0.55, math.cos(a_) * 0.55, 0)
        br.data.materials.append(M["trunk"]); sc.collection.objects.unlink(br); c.objects.link(br)
    # crown volume: narrow upright oval, leaves scattered through it
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3, radius=1.0, location=(0, 0, h * 0.72))
    cr = bpy.context.object; cr.scale = (0.95 + k * 0.1, 0.95 + k * 0.1, 1.45 + k * 0.1)
    bpy.ops.object.transform_apply(scale=True)
    dm = cr.modifiers.new("d", "DISPLACE"); tt = bpy.data.textures.new(f"crownN{k}", "CLOUDS"); tt.noise_scale = 0.5; dm.texture = tt; dm.strength = 0.45
    bpy.ops.object.modifier_apply(modifier="d")
    ps = cr.modifiers.new("leaves", "PARTICLE_SYSTEM").particle_system.settings
    ps.type = "HAIR"; ps.use_advanced_hair = True; ps.count = 2600; ps.hair_length = 1
    ps.emit_from = "VOLUME"; ps.distribution = "RAND"; ps.use_rotations = True; ps.rotation_mode = "NOR"; ps.rotation_factor_random = 1.0
    ps.phase_factor_random = 2.0; ps.render_type = "OBJECT"; ps.instance_object = leafo
    ps.particle_size = 1.0; ps.size_random = 0.5; ps.use_rotation_instance = True
    cr.show_instancer_for_render = False; cr.show_instancer_for_viewport = False
    # a dim inner core so the crown is not see-through
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=0.7, location=(0, 0, h * 0.72))
    core = bpy.context.object; core.scale = (0.85 + k * 0.1, 0.85 + k * 0.1, 1.2); core.data.materials.append(M["hedge"])
    for o in (cr, core): sc.collection.objects.unlink(o); c.objects.link(o)
    trees.append(c)

def tree(x, y):
    instance(random.choice(trees), x + random.uniform(-0.6, 0.6), y + random.uniform(-0.6, 0.6), random.random() * 6.28, random.uniform(0.85, 1.25), "tree")

# ---------- street lamp ----------
lampc = bpy.data.collections.new("lamp")
box_obj("pole", [(0.14, 0.14, 6.5, 0, 0, 3.25), (1.4, 0.1, 0.1, 0.6, 0, 6.45)], M["pole"], lampc, bevel=0.02)
box_obj("head", [(0.55, 0.25, 0.08, 1.2, 0, 6.38)], M["lampglow"], lampc)
L = bpy.data.lights.new("street", "SPOT"); L.energy = 900; L.color = (1, 0.78, 0.52); L.spot_size = 2.2; L.spot_blend = 0.6; L.shadow_soft_size = 0.2
o = bpy.data.objects.new("street", L); o.location = (1.2, 0, 6.3); lampc.objects.link(o)

# ---------- layout ----------
for x in range(24, 196, 16):
    instance(house, x, HOME_Y, 0, name="house")
    instance(house, x + 8, 31, math.pi, name="house")
    instance(house, -x, HOME_Y, 0, name="house"); instance(house, -x - 8, 31, math.pi, name="house")
for y in range(70, 250, 16):
    instance(house, -14.8, y, math.pi / 2, name="house"); instance(house, 14.8, y + 8, -math.pi / 2, name="house")
for y in (6, 22):
    instance(house, -21.5, y, math.pi / 2, name="house"); instance(house, 21.5, y, -math.pi / 2, name="house")
for x in range(20, 196, 10):
    if abs(x - HOME_X) > 6: tree(x, 54.6)
    tree(x + 5, 37.4); tree(-x, 54.6); tree(-x - 5, 37.4)
for y in range(66, 250, 10): tree(-7.4, y); tree(7.4, y + 5)
for y in (9, 17, 25): tree(0, y)
for y in (2, 10, 18, 26): tree(-14.6, y); tree(14.6, y)
for x in range(-70, 71, 7):
    if abs(x) > 22: tree(x, -9 - random.random() * 4)
for a in range(0, 360, 60): tree(RB.x + 3.6 * math.cos(math.radians(a)), RB.y + 3.6 * math.sin(math.radians(a)))
# Clipped box hedges along the verges (as at the Wellington Garden entrance), with gaps for driveways
hedge_parts = []
for y0, y1 in ((4, 28),):
    hedge_parts.append((0.8, y1 - y0, 0.8, -15.4, (y0 + y1) / 2, 0.4)); hedge_parts.append((0.8, y1 - y0, 0.8, 15.4, (y0 + y1) / 2, 0.4))
hb = box_obj("verge_hedges", hedge_parts, M["hedge"], bevel=0.18)
hd = hb.modifiers.new("disp", "DISPLACE"); hd.texture = tx; hd.strength = 0.06
lamps = []
for x in range(22, 196, 24):
    if abs(x - HOME_X) > 9: lamps.append((x, 53.0, math.pi))
    lamps.append((x + 12, 39.0, 0)); lamps.append((-x, 53.0, math.pi)); lamps.append((-x - 12, 39.0, 0))
for y in range(66, 250, 24): lamps.append((-7.2, y, -math.pi / 2 + math.pi)); lamps.append((7.2, y + 12, math.pi / 2 + math.pi))
lamps += [(-13.2, 14, 0), (13.2, 24, math.pi), (-13, -22, 0), (13, -22, math.pi)]
for x, y, r in lamps:
    # arm points towards the road: local +X
    instance(lampc, x, y, r + (math.pi / 2 if False else 0), name="lamp")
# hedges in front of the gate
box_obj("hedges", [(16, 2.2, 1.1, -24, -14, 0.55), (16, 2.2, 1.1, 24, -14, 0.55)], M["hedge"])

# ---------- world: physical sky at sunset ----------
w = bpy.data.worlds.new("sky"); sc.world = w; w.use_nodes = True
nt = w.node_tree; sky = nt.nodes.new("ShaderNodeTexSky")
sky.sky_type = "NISHITA" if "NISHITA" in [i.identifier for i in sky.bl_rna.properties["sky_type"].enum_items] else sky.sky_type
sky.sun_elevation = math.radians(float(__import__('os').environ.get('SUN_EL', '1.4'))); sky.sun_rotation = math.radians(float(__import__('os').environ.get('SUN_ROT', '15')))
try:
    sky.air_density = 1.2; sky.aerosol_density = 4.5; sky.ozone_density = 1.5
except Exception: pass
sky.sun_size = math.radians(1.2); sky.sun_intensity = 0.5
bg = nt.nodes["Background"]; bg.inputs["Strength"].default_value = 0.35
nt.links.new(sky.outputs[0], bg.inputs[0])

# ---------- camera route ----------
def route():
    y0 = 1.55
    pts = [(-8.2, -34), (-8.3, -18), (-8.3, -4), (-7.9, 10), (-7.2, 24)]
    for deg in (118, 150, 185, 220, 255, 290, 322, 345):
        a = math.radians(deg)
        pts.append((RB.x + RB_R * math.cos(a), RB.y - RB_R * math.sin(a)))
    pts += [(20, LANE_Y), (40, LANE_Y), (60, LANE_Y), (HOME_X - 1, LANE_Y - 0.2)]
    return [Vector((x, y, y0)) for x, y in pts]

def catmull(P, n=4000):
    """Centripetal Catmull-Rom through P, resampled by arc length."""
    P = [P[0] + (P[0] - P[1])] + P + [P[-1] + (P[-1] - P[-2])]
    out = []
    for i in range(1, len(P) - 2):
        p0, p1, p2, p3 = P[i - 1], P[i], P[i + 1], P[i + 2]
        t0 = 0; t1 = t0 + (p1 - p0).length ** 0.5; t2 = t1 + (p2 - p1).length ** 0.5; t3 = t2 + (p3 - p2).length ** 0.5
        for s in range(60):
            t = t1 + (t2 - t1) * s / 60
            a1 = p0 * ((t1 - t) / (t1 - t0)) + p1 * ((t - t0) / (t1 - t0))
            a2 = p1 * ((t2 - t) / (t2 - t1)) + p2 * ((t - t1) / (t2 - t1))
            a3 = p2 * ((t3 - t) / (t3 - t2)) + p3 * ((t - t2) / (t3 - t2))
            b1 = a1 * ((t2 - t) / (t2 - t0)) + a2 * ((t - t0) / (t2 - t0))
            b2 = a2 * ((t3 - t) / (t3 - t1)) + a3 * ((t - t1) / (t3 - t1))
            out.append(b1 * ((t2 - t) / (t2 - t1)) + b2 * ((t - t1) / (t2 - t1)))
    out.append(P[-2])
    L = [0.0]
    for i in range(1, len(out)): L.append(L[-1] + (out[i] - out[i - 1]).length)
    def at(u):
        d = u * L[-1]
        j = max(1, min(len(L) - 1, next((k for k in range(1, len(L)) if L[k] >= d), len(L) - 1)))
        f = (d - L[j - 1]) / max(1e-6, L[j] - L[j - 1])
        return out[j - 1].lerp(out[j], f)
    return at

at = catmull(route())
cam_data = bpy.data.cameras.new("cam"); cam_data.lens = 24; cam_data.sensor_width = 36; cam_data.clip_end = 2000
cam = bpy.data.objects.new("cam", cam_data); sc.collection.objects.link(cam); sc.camera = cam
home = Vector((HOME_X, HOME_Y, 3.4))
smooth = lambda t: t * t * (3 - 2 * t)
sc.frame_start = 0; sc.frame_end = N_FRAMES - 1
for k in range(N_FRAMES):
    u = k / (N_FRAMES - 1)
    pos = at(u); ahead = at(min(1.0, u + 0.035))
    if u > 0.985: ahead = Vector((HOME_X + 6, LANE_Y, 1.6))
    turn = smooth(min(1, max(0, (u - 0.8) / 0.2)))
    look = ahead.lerp(home, turn); look.z = (ahead.z + 0.05) * (1 - turn) + (home.z - 0.6) * turn
    cam.location = pos
    cam.rotation_euler = (look - pos).to_track_quat("-Z", "Y").to_euler()
    cam.keyframe_insert("location", frame=k); cam.keyframe_insert("rotation_euler", frame=k)
for fc in (cam.animation_data.action.fcurves if hasattr(cam.animation_data.action, "fcurves") else []):
    for kp in fc.keyframe_points: kp.interpolation = "LINEAR"

# ---------- render settings ----------
r = sc.render; r.engine = "CYCLES"
sc.cycles.device = "CPU"; sc.cycles.samples = 48; sc.cycles.use_denoising = True
sc.cycles.max_bounces = 4; sc.cycles.diffuse_bounces = 2; sc.cycles.glossy_bounces = 2; sc.cycles.transmission_bounces = 2
sc.cycles.use_light_tree = True
r.resolution_x = 1080; r.resolution_y = 1080; r.resolution_percentage = 100
sc.view_settings.view_transform = "AgX"
try: sc.view_settings.look = "AgX - Medium High Contrast"
except Exception: pass
sc.view_settings.exposure = 0.6
r.image_settings.file_format = "JPEG"; r.image_settings.quality = 90
bpy.ops.wm.save_as_mainfile(filepath="/home/user/blender/scene.blend")
print("SAVED", len(bpy.data.objects))
