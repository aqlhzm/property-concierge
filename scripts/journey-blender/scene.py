"""Wellington Garden, Eco Grandeur, as an animated-film set (Blender Cycles, pip package `bpy`).

Every building and garden element is modelled from Aqil's own photos and clips of the place: the main gate,
the clipped hedge parterre with its young trees and Norfolk pines, the event lawn with the white house frames,
the clubhouse, the playground, the gooseneck lamps and the semi-D homes. How far apart they sit is our own
staging (there was no site plan to work from), so the site labels the film "Illustration".

Blender is Z up: +Y north, +X east. The gate stands at y=0 and is approached from the south; the home is at
the north end of the garden. A small emerald car (the site's own green), packed for moving day, leads the way.

    python3 scene.py --out DIR [--size 1440] [--samples 8] [--frames 0,40,80 | --frames 0:192:4] [--total 192]
"""
import math, os, random, sys, time
import bpy, bmesh
import numpy as np
from mathutils import Matrix, Vector

A = sys.argv
arg = lambda k, d: A[A.index(k) + 1] if k in A else d
OUT, SIZE, SPP, TOTAL = arg("--out", "frames"), int(arg("--size", "1440")), int(arg("--samples", "8")), int(arg("--total", "192"))
random.seed(11); rng = np.random.default_rng(11)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene

HOME = Vector((2.0, 144.0, 0))            # front of the porch canopy of "your" home
GX, GY0, GY1 = 36.0, 46.0, 128.0           # the garden: x -36..36, y 46..128, with a ring road round it
ROAD = 7.5
PATH_X = 2.0                               # the garden's central walk, on the axis of the home
SUN = Vector((-0.55, 1.0, 0.13)).normalized()

# ------------------------------------------------------------------ materials
def lin(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return tuple(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c) + (1.0,)

HAZE, HAZES = ("#f2b08c", 0.95), []

def finish(m, shader, haze=True):
    """Aerial perspective: distance fades into the warm evening air (camera rays only, so light is unaffected)."""
    n, l = m.node_tree.nodes, m.node_tree.links
    out = next(x for x in n if x.type == "OUTPUT_MATERIAL")
    if not haze:
        l.new(shader, out.inputs[0]); return
    cam, lp = n.new("ShaderNodeCameraData"), n.new("ShaderNodeLightPath")
    mr = n.new("ShaderNodeMapRange"); mr.interpolation_type = "SMOOTHSTEP"
    mr.inputs[1].default_value = 25; mr.inputs[2].default_value = 330; mr.inputs[3].default_value = 0; mr.inputs[4].default_value = 0.8
    l.new(cam.outputs["View Distance"], mr.inputs[0])
    mul = n.new("ShaderNodeMath"); mul.operation = "MULTIPLY"
    l.new(mr.outputs[0], mul.inputs[0]); l.new(lp.outputs["Is Camera Ray"], mul.inputs[1])
    em = n.new("ShaderNodeEmission"); HAZES.append(em); em.inputs[0].default_value = lin(HAZE[0]); em.inputs[1].default_value = HAZE[1]
    mix = n.new("ShaderNodeMixShader")
    l.new(mul.outputs[0], mix.inputs[0]); l.new(shader, mix.inputs[1]); l.new(em.outputs[0], mix.inputs[2]); l.new(mix.outputs[0], out.inputs[0])

def mat(name, color, rough=0.7, metal=0.0, vary=0.0, scale=0.6, bump=0.0, bscale=40.0, emit=None, power=0.0, coat=0.0, color2=None, haze=True):
    m = bpy.data.materials.new(name); m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    b = next(x for x in n if x.type == "BSDF_PRINCIPLED")
    b.inputs["Base Color"].default_value = lin(color); b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal; b.inputs["Coat Weight"].default_value = coat
    geo = n.new("ShaderNodeNewGeometry")
    if vary or color2:
        nz = n.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = scale; nz.inputs["Detail"].default_value = 4
        l.new(geo.outputs["Position"], nz.inputs["Vector"])
        r = n.new("ShaderNodeValToRGB"); r.color_ramp.elements[0].position = 0.35; r.color_ramp.elements[1].position = 0.65
        c = lin(color); d = lin(color2) if color2 else tuple(x * (1 - vary) for x in c[:3]) + (1,)
        r.color_ramp.elements[0].color = d; r.color_ramp.elements[1].color = c
        l.new(nz.outputs[0], r.inputs[0]); l.new(r.outputs[0], b.inputs["Base Color"])
    if bump:
        nz = n.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = bscale; nz.inputs["Detail"].default_value = 3
        l.new(geo.outputs["Position"], nz.inputs["Vector"])
        bp = n.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = bump; bp.inputs["Distance"].default_value = 0.02
        l.new(nz.outputs[0], bp.inputs["Height"]); l.new(bp.outputs[0], b.inputs["Normal"])
    if emit:
        b.inputs["Emission Color"].default_value = lin(emit); b.inputs["Emission Strength"].default_value = power
    finish(m, b.outputs[0], haze)
    return m

def foliage(name, dark, light, glow, trans=0.45):
    """Leaves: colour drifts from plant to plant and leaf to leaf, and the low sun shines through them."""
    m = bpy.data.materials.new(name); m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    b = next(x for x in n if x.type == "BSDF_PRINCIPLED"); b.inputs["Roughness"].default_value = 0.55; b.inputs["Specular IOR Level"].default_value = 0.25
    geo, oi = n.new("ShaderNodeNewGeometry"), n.new("ShaderNodeObjectInfo")
    ad = n.new("ShaderNodeMath"); ad.operation = "ADD"
    m1 = n.new("ShaderNodeMath"); m1.operation = "MULTIPLY"; m1.inputs[1].default_value = 0.6
    m2 = n.new("ShaderNodeMath"); m2.operation = "MULTIPLY"; m2.inputs[1].default_value = 0.4
    l.new(geo.outputs["Random Per Island"], m1.inputs[0]); l.new(oi.outputs["Random"], m2.inputs[0]); l.new(m1.outputs[0], ad.inputs[0]); l.new(m2.outputs[0], ad.inputs[1])
    r = n.new("ShaderNodeValToRGB"); r.color_ramp.elements[0].color = lin(dark); r.color_ramp.elements[1].color = lin(light)
    l.new(ad.outputs[0], r.inputs[0]); l.new(r.outputs[0], b.inputs["Base Color"])
    t = n.new("ShaderNodeBsdfTranslucent"); t.inputs[0].default_value = lin(glow)
    mx = n.new("ShaderNodeMixShader"); mx.inputs[0].default_value = trans
    l.new(b.outputs[0], mx.inputs[1]); l.new(t.outputs[0], mx.inputs[2]); finish(m, mx.outputs[0])
    return m

def roof_mat():
    """Barrel tiles from the roof's own UVs, in metres: u along the eave, v up the slope."""
    m = bpy.data.materials.new("roof"); m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    b = next(x for x in n if x.type == "BSDF_PRINCIPLED"); b.inputs["Base Color"].default_value = lin("#5a5358"); b.inputs["Roughness"].default_value = 0.55
    uv, sp = n.new("ShaderNodeUVMap"), n.new("ShaderNodeSeparateXYZ"); l.new(uv.outputs[0], sp.inputs[0])
    def math_(op, a, v=None):
        x = n.new("ShaderNodeMath"); x.operation = op; l.new(a, x.inputs[0])
        if v is not None:
            if isinstance(v, (int, float)): x.inputs[1].default_value = v
            else: l.new(v, x.inputs[1])
        return x.outputs[0]
    ribs = math_("ABSOLUTE", math_("SINE", math_("MULTIPLY", sp.outputs[0], math.pi / 0.3)))
    rows = math_("SUBTRACT", math_("FRACT", math_("MULTIPLY", sp.outputs[1], 1 / 0.38)), 1.0)
    h = math_("SUBTRACT", ribs, math_("MULTIPLY", rows, 0.7))
    bp = n.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = 1.0; bp.inputs["Distance"].default_value = 0.09
    l.new(h, bp.inputs["Height"]); l.new(bp.outputs[0], b.inputs["Normal"]); finish(m, b.outputs[0])
    return m

def window_mat(name, power):
    """A lit room behind sheer curtains: warm folds, brighter towards the ceiling lamp."""
    m = bpy.data.materials.new(name); m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    b = next(x for x in n if x.type == "BSDF_PRINCIPLED"); b.inputs["Base Color"].default_value = lin("#33261a"); b.inputs["Roughness"].default_value = 0.08
    tc = n.new("ShaderNodeTexCoord"); w = n.new("ShaderNodeTexWave"); w.inputs["Scale"].default_value = 2.6; w.inputs["Distortion"].default_value = 1.2
    l.new(tc.outputs["Object"], w.inputs["Vector"])
    r = n.new("ShaderNodeValToRGB"); r.color_ramp.elements[0].color = lin("#d9731f"); r.color_ramp.elements[1].color = lin("#ffc062")
    l.new(w.outputs[1], r.inputs[0]); l.new(r.outputs[0], b.inputs["Emission Color"]); b.inputs["Emission Strength"].default_value = power
    finish(m, b.outputs[0]); return m

def porch_mat():
    """Porch walls of homes further off: the downlight's pool is painted in, so 40 homes need no extra lamps."""
    m = mat("porchwall", "#f3ebdf", 0.8); n, l = m.node_tree.nodes, m.node_tree.links
    b = next(x for x in n if x.type == "BSDF_PRINCIPLED")
    tc, sp, mr = n.new("ShaderNodeTexCoord"), n.new("ShaderNodeSeparateXYZ"), n.new("ShaderNodeMapRange")
    l.new(tc.outputs["Object"], sp.inputs[0]); l.new(sp.outputs[2], mr.inputs[0])
    mr.inputs[1].default_value = 0; mr.inputs[2].default_value = 3.3; mr.inputs[3].default_value = 0.35; mr.inputs[4].default_value = 1.5
    b.inputs["Emission Color"].default_value = lin("#ffb870"); l.new(mr.outputs[0], b.inputs["Emission Strength"]); return m

M = dict(
    white=mat("white", "#f4efe6", 0.72, vary=0.05, scale=0.4, bump=0.12, bscale=30),
    porch=porch_mat(),
    dark=mat("dark", "#26272c", 0.45), metal=mat("metal", "#1d1e21", 0.38, metal=0.5),
    roof=roof_mat(), door=mat("door", "#8b8c90", 0.45),
    win=window_mat("win", 1.9), winhi=window_mat("winhi", 2.6),
    lamp=mat("lamp", "#fff1d6", 0.3, emit="#ffa544", power=2.0, haze=False), led=mat("led", "#ffffff", 0.3, emit="#ffc676", power=3.0, haze=False),
    asphalt=mat("asphalt", "#55525a", 0.62, vary=0.22, scale=0.25, bump=0.5, bscale=60),
    paint=mat("paint", "#f3eee2", 0.6), curb=mat("curb", "#d8cfc2", 0.8, vary=0.12, scale=1.5),
    concrete=mat("concrete", "#d3c6b4", 0.46, vary=0.14, scale=0.5, bump=0.25, bscale=18), joint=mat("joint", "#8d8375", 0.9),
    band=mat("band", "#5b5a5f", 0.7, vary=0.1), paver=mat("paver", "#b9a48f", 0.75, vary=0.25, scale=3), tile=mat("tile", "#5d5c63", 0.28, vary=0.1, scale=1.2),
    inlay=mat("inlay", "#d9cfbf", 0.4), gravel=mat("gravel", "#cfc4b2", 0.95, vary=0.3, scale=12, bump=0.8, bscale=25),
    lawn=mat("lawn", "#6d9a35", 0.95, color2="#4f7d2b", scale=0.12, bump=0.6, bscale=30), soil=mat("soil", "#6b4a33", 0.95, vary=0.3, scale=3),
    trunk=mat("trunk", "#7a5a42", 0.85, vary=0.3, scale=6), core=mat("core", "#27481d", 0.95),
    gold=mat("gold", "#e8c67a", 0.28, metal=1.0, emit="#e8b45a", power=0.6), plate=mat("plate", "#17181b", 0.35),
    orange=mat("orange", "#f07a24", 0.4, coat=0.4), red=mat("red", "#dc2b2b", 0.3, coat=0.6), beige=mat("beige", "#dcc7a2", 0.4, coat=0.3), soft=mat("soft", "#c98f63", 0.9, vary=0.15, scale=4),
    stone=mat("stone", "#bdb8b2", 0.7, vary=0.15, scale=14),
    car=mat("car", "#0fc598", 0.22, coat=1.0), cream=mat("cream", "#fbeed6", 0.3, coat=0.6), glass=mat("glass", "#20303a", 0.05, coat=1.0), chrome=mat("chrome", "#e9e6e2", 0.15, metal=1.0),
    tyre=mat("tyre", "#1b1b1d", 0.8), tail=mat("tail", "#d81f12", 0.3, emit="#ff2a18", power=1.3), head=mat("head", "#fff4d8", 0.2, emit="#ffe6b0", power=14),
    leather=mat("leather", "#9a5a2e", 0.5), box=mat("box", "#c99a62", 0.8), pot=mat("pot", "#c8623a", 0.7), teal=mat("teal", "#2f9c8c", 0.5),
    leaf=foliage("leaf", "#2f6b22", "#86b53a", "#b9d941"), leafwarm=foliage("leafwarm", "#5a8a26", "#b4c944", "#e2de4e", 0.5),
    pine=foliage("pine", "#1f5a34", "#4f8f47", "#8dbf4c", 0.3), hedge=foliage("hedge", "#2f6e23", "#7db43a", "#a8d23c", 0.35),
    topi=foliage("topi", "#1f5a26", "#4e8f34", "#86b83c", 0.3), blade=foliage("blade", "#5b9330", "#93bd43", "#c3dd4c", 0.45),
    flower=foliage("flower", "#e0301f", "#ff6a3a", "#ff7a4a", 0.35), petal=foliage("petal", "#fff3ea", "#ffd3d0", "#ffd9c4", 0.4),
)

# ------------------------------------------------------------------ mesh helpers
def link(ob, coll=None):
    (coll or sc.collection).objects.link(ob); return ob

def np_mesh(name, V, F, mats, idx=None, normals=None):
    me = bpy.data.meshes.new(name); V = np.asarray(V, float)
    me.from_pydata(V.tolist(), [], [list(map(int, f)) for f in F])
    for m in (mats if isinstance(mats, list) else [mats]): me.materials.append(m)
    if idx is not None: me.polygons.foreach_set("material_index", np.asarray(idx, np.int32))
    if normals is not None:
        me.polygons.foreach_set("use_smooth", np.ones(len(F), bool)); me.normals_split_custom_set_from_vertices(np.asarray(normals).tolist())
    me.update(); return me

def boxes(name, parts, material, coll=None, bevel=0.02):
    """Boxes as (w, d, h, cx, cy, cz). A soft bevel catches the light on every edge."""
    bm = bmesh.new()
    for w, d, h, x, y, z in parts:
        bmesh.ops.create_cube(bm, size=1.0, matrix=Matrix.Translation((x, y, z)) @ Matrix.Diagonal((w, d, h, 1)))
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); me.materials.append(material)
    ob = link(bpy.data.objects.new(name, me), coll)
    if bevel:
        b = ob.modifiers.new("b", "BEVEL"); b.width = bevel; b.segments = 2; b.limit_method = "ANGLE"
    return ob

def polys(name, plist, z, material, coll=None, thick=0.0):
    """Flat polygons; `thick` gives paving its edge, so it stands just proud of the grass."""
    V, F = [], []
    for p in plist:
        F.append(list(range(len(V), len(V) + len(p)))); V += [(x, y, z) for x, y in p]
    ob = link(bpy.data.objects.new(name, np_mesh(name, V, F, material)), coll)
    if thick: so = ob.modifiers.new("s", "SOLIDIFY"); so.thickness = thick; so.offset = -1
    return ob

rect = lambda x0, y0, x1, y1: [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]

def tube(name, pts, r, material, coll=None, cyclic=False, res=6):
    cu = bpy.data.curves.new(name, "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = r; cu.bevel_resolution = 3; cu.use_fill_caps = True; cu.resolution_u = res
    s = cu.splines.new("NURBS" if len(pts) > 3 else "POLY"); s.points.add(len(pts) - 1)
    for p, q in zip(s.points, pts): p.co = (*q, 1)
    s.use_cyclic_u = cyclic
    if len(pts) > 3: s.use_endpoint_u = True; s.order_u = 3
    cu.materials.append(material); return link(bpy.data.objects.new(name, cu), coll)

def cyl(name, r, h, loc, material, coll=None, verts=32, r2=None, rot=None, bevel=0.0):
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=verts, radius1=r, radius2=r if r2 is None else r2, depth=h)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); me.materials.append(material)
    for p in me.polygons: p.use_smooth = len(p.vertices) == 4
    ob = link(bpy.data.objects.new(name, me), coll); ob.location = loc
    if rot: ob.rotation_euler = rot
    if bevel:
        b = ob.modifiers.new("b", "BEVEL"); b.width = bevel; b.segments = 3; b.limit_method = "ANGLE"
    return ob

def sup(name, size, loc, material, coll=None, e=0.5, seg=48):
    """Superellipsoid: a pillow-soft box, the shape language of the car and its luggage."""
    f = lambda w: np.sign(w) * np.abs(w) ** e
    u = np.linspace(-math.pi, math.pi, seg, endpoint=False); v = np.linspace(-math.pi / 2, math.pi / 2, seg // 2 + 1)
    U, W = np.meshgrid(u, v); X = f(np.cos(W)) * f(np.cos(U)); Y = f(np.cos(W)) * f(np.sin(U)); Z = f(np.sin(W))
    V = np.stack([X * size[0] / 2, Y * size[1] / 2, Z * size[2] / 2], -1).reshape(-1, 3); r, c = U.shape
    F = [(i * c + j, i * c + (j + 1) % c, (i + 1) * c + (j + 1) % c, (i + 1) * c + j) for i in range(r - 1) for j in range(c)]
    me = np_mesh(name, V, F, material); me.polygons.foreach_set("use_smooth", np.ones(len(F), bool))
    ob = link(bpy.data.objects.new(name, me), coll); ob.location = loc; return ob

def light(kind, energy, loc, color=(1, 0.72, 0.42), size=0.1, coll=None, rot=None, spot=None):
    L = bpy.data.lights.new("l", kind); L.energy = energy; L.color = color; L.shadow_soft_size = size
    if spot: L.spot_size = spot; L.spot_blend = 0.7
    o = link(bpy.data.objects.new("l", L), coll); o.location = loc
    if rot: o.rotation_euler = rot
    return o

def proto(name): return bpy.data.collections.new(name)

def inst(coll, x, y, rot=0.0, s=1.0, z=0.0):
    e = bpy.data.objects.new("i", None); e.instance_type = "COLLECTION"; e.instance_collection = coll
    e.location = (x, y, z); e.rotation_euler.z = rot; e.scale = s if isinstance(s, tuple) else (s, s, s)
    return link(e)

# ------------------------------------------------------------------ plants
def leaf_quads(P, N, size, spread=0.9, squash=0.55):
    """One diamond leaf per point, facing roughly along N; shading follows the plant's volume, so crowns read soft."""
    k = len(P); D = N + rng.normal(0, spread, (k, 3)); D /= np.linalg.norm(D, axis=1, keepdims=True)
    T = np.cross(D, rng.normal(0, 1, (k, 3))); T /= np.linalg.norm(T, axis=1, keepdims=True); B = np.cross(D, T)
    s = size * rng.uniform(0.7, 1.3, (k, 1))
    V = np.stack([P - T * s, P - B * s * squash + D * s * 0.15, P + T * s, P + B * s * squash + D * s * 0.15], 1).reshape(-1, 3)
    F = np.arange(k * 4).reshape(-1, 4); Nn = 0.75 * N + 0.25 * D; Nn /= np.linalg.norm(Nn, axis=1, keepdims=True)
    return V, F, np.repeat(Nn, 4, 0)

def sphere_pts(k):
    v = rng.normal(0, 1, (k, 3)); return v / np.linalg.norm(v, axis=1, keepdims=True)

def tree(name, h, crown, blobs, leaves, size, material):
    c = proto(name); cw, ch = crown; P, N = [], []
    cyl("t", 0.11, h - ch * 0.4, (0, 0, (h - ch * 0.4) / 2), M["trunk"], c, 10, 0.06)
    for j in range(5):
        a = j * 1.26 + rng.random(); z = h - ch * 0.85
        tube("br", [(0, 0, z - 0.3), (math.cos(a) * cw * 0.25, math.sin(a) * cw * 0.25, z + 0.3), (math.cos(a) * cw * 0.45, math.sin(a) * cw * 0.45, z + ch * 0.4)], 0.03, M["trunk"], c)
    for j in range(blobs):
        t = j / max(1, blobs - 1); z = h - ch * 0.82 + ch * 0.72 * t; ring = cw * 0.30 * math.sin(math.pi * (0.25 + 0.7 * t)); a = j * 2.4
        ce = np.array([math.cos(a) * ring, math.sin(a) * ring, z]); r = cw * (0.36 - 0.12 * t) * rng.uniform(0.9, 1.1)
        d = sphere_pts(leaves // blobs); P.append(ce + d * r * rng.uniform(0.72, 1.06, (len(d), 1)) * [1, 1, 0.85]); N.append(d)
        o = sup("co", (r * 1.35, r * 1.35, r * 1.15), ce, M["core"], c, 1.0, 16)
    V, F, Nn = leaf_quads(np.concatenate(P), np.concatenate(N), size)
    link(bpy.data.objects.new(name, np_mesh(name, V, F, material, normals=Nn)), c); return c

def norfolk(name, h, tiers):
    """Norfolk pine: level whorls of branches, wide at the foot, a spire on top."""
    c = proto(name); cyl("t", 0.10, h, (0, 0, h / 2), M["trunk"], c, 10, 0.02); P, N = [], []
    for t in range(tiers):
        f = t / tiers; z = 0.75 + (h - 0.8) * f ** 0.92; L = (h * 0.30) * (1 - f) + 0.14; nb = 7 if f < 0.6 else 5
        for b in range(nb):
            a = b * math.tau / nb + t * 0.45; k = int(60 + 190 * (1 - f)); s = rng.uniform(0.06, 1, k)
            d = np.array([math.cos(a), math.sin(a), 0]); side = np.array([-math.sin(a), math.cos(a), 0])
            w = L * 0.24 * (1 - s * 0.75) + 0.03; zz = z + 0.16 * L * s ** 2 - 0.05 * L
            P.append(d * (s * L)[:, None] + side * (rng.normal(0, 0.55, k) * w)[:, None] + np.stack([0 * s, 0 * s, zz + rng.normal(0, 0.03, k)], 1))
            N.append(np.tile(d * 0.35 + np.array([0, 0, 1.0]), (k, 1)) / 1.06)
    V, F, Nn = leaf_quads(np.concatenate(P), np.concatenate(N), 0.085, 0.45, 0.32)
    link(bpy.data.objects.new(name, np_mesh(name, V, F, M["pine"], normals=Nn)), c); return c

def egg(name, w, h, leaves=9000):
    """The clipped egg topiaries of the entrance roundabout."""
    c = proto(name); d = sphere_pts(leaves); taper = 1 - 0.22 * d[:, 2:3]
    P = d * [w / 2, w / 2, h / 2] * np.concatenate([taper, taper, np.ones_like(taper)], 1) * rng.uniform(0.97, 1.03, (leaves, 1)) + [0, 0, h / 2]
    V, F, Nn = leaf_quads(P, d, 0.05, 0.5)
    link(bpy.data.objects.new(name, np_mesh(name, V, F, M["topi"], normals=Nn)), c)
    sup("co", (w * 0.9, w * 0.9, h * 0.94), (0, 0, h / 2), M["core"], c, 1.0, 24); return c

def hedge_unit(name, w, h, leaves, size, flowers=0):
    """One metre of clipped hedge along X. Corners are rounded and the leaves are let grow out a little."""
    c = proto(name); per = 2 * h + w; s = rng.uniform(0, per, leaves); x = rng.uniform(-0.55, 0.55, leaves); P, N = np.zeros((leaves, 3)), np.zeros((leaves, 3))
    a, b = s < h, (s >= h) & (s < h + w); q = ~(a | b)
    P[a] = np.stack([x[a], -w / 2 * np.ones(a.sum()), s[a]], 1); N[a] = (0, -1, 0.15)
    P[b] = np.stack([x[b], s[b] - h - w / 2, h * np.ones(b.sum())], 1); N[b] = (0, 0, 1)
    P[q] = np.stack([x[q], w / 2 * np.ones(q.sum()), s[q] - h - w], 1); N[q] = (0, 1, 0.15)
    e = np.clip((np.abs(P[:, 1]) - (w / 2 - 0.14)) / 0.14, 0, 1) * np.clip((P[:, 2] - (h - 0.14)) / 0.14, 0, 1)
    P[:, 2] -= e * 0.05; P[:, 1] -= np.sign(P[:, 1]) * e * 0.05; N[:, 1] += np.sign(P[:, 1]) * e; N[:, 2] += e
    N /= np.linalg.norm(N, axis=1, keepdims=True); P += N * rng.normal(0.0, 0.022, (leaves, 1)) + rng.normal(0, 0.012, P.shape)
    V, F, Nn = leaf_quads(P, N, size, 0.6)
    idx = (rng.random(leaves) < flowers) & (N[:, 2] > 0.5)
    link(bpy.data.objects.new(name, np_mesh(name, V, F, [M["hedge"], M["flower"]], idx.astype(int), Nn)), c)
    boxes("co", [(1.02, w - 0.09, h - 0.05, 0, 0, (h - 0.05) / 2)], M["core"], c, 0); return c

def grass_unit(k=2600, s=2.0):
    c = proto("grass"); x, y = rng.uniform(-s / 2, s / 2, (2, k)); a = rng.uniform(0, math.tau, k); h = rng.uniform(0.035, 0.085, k); w = 0.011
    ln = rng.normal(0, 0.025, (2, k)); V = np.stack([np.stack([x - np.cos(a) * w, y - np.sin(a) * w, 0 * x], 1), np.stack([x + np.cos(a) * w, y + np.sin(a) * w, 0 * x], 1), np.stack([x + ln[0], y + ln[1], h], 1)], 1).reshape(-1, 3)
    link(bpy.data.objects.new("grass", np_mesh("grass", V, np.arange(3 * k).reshape(-1, 3), M["blade"], normals=np.tile([0.0, 0.0, 1.0], (3 * k, 1)))), c); return c

ROUND = [tree(f"round{i}", h, cr, 9, 7600, 0.105, M[m]) for i, (h, cr, m) in enumerate([(5.0, (3.0, 3.5), "leaf"), (5.7, (3.3, 4.0), "leaf"), (4.5, (2.7, 3.0), "leafwarm")])]
BIG = tree("big", 8.6, (6.0, 6.0), 14, 15000, 0.15, M["leaf"])
PINES = [norfolk("pine0", 5.2, 13), norfolk("pine1", 6.6, 16)]
EGGS = [egg("egg0", 1.7, 2.6), egg("egg1", 2.1, 3.2)]
HEDGE = hedge_unit("hedge", 0.95, 0.62, 2100, 0.045); LOW = hedge_unit("low", 0.6, 0.42, 1300, 0.04); TALL = hedge_unit("tall", 1.3, 0.95, 3200, 0.05)
FLOWER = hedge_unit("flowers", 0.9, 0.34, 1700, 0.045, 0.75); GRASS = grass_unit()

def hedge(p, q, kind=HEDGE):
    p, q = Vector(p), Vector(q); d = q - p; n = max(1, round(d.length)); r = math.atan2(d.y, d.x)
    for i in range(n):
        c = p + d * ((i + 0.5) / n); inst(kind, c.x, c.y, r + (math.pi if random.random() < 0.5 else 0), (d.length / n, 1, 1 + random.uniform(-0.03, 0.03)))
def loop(pts, kind=HEDGE):
    for a, b in zip(pts, pts[1:] + pts[:1]): hedge(a, b, kind)
def plant(x, y, kinds=ROUND, s=(0.9, 1.15)): inst(random.choice(kinds), x, y, random.random() * 6.28, random.uniform(*s))
def mow(x0, y0, x1, y1, skip=lambda x, y: False, z=0.1):
    for i in range(int((x1 - x0) / 2)):
        for j in range(int((y1 - y0) / 2)):
            x, y = x0 + 1 + 2 * i, y0 + 1 + 2 * j
            if not skip(x, y): inst(GRASS, x, y, random.randrange(4) * math.pi / 2, z=z)

# ------------------------------------------------------------------ ground, roads
polys("land", [rect(-600, -400, 600, 900)], -0.05, M["lawn"])
Y0, Y1, X1 = GY0 - ROAD, GY1 + ROAD, GX + ROAD
polys("road", [rect(-X1, Y0, X1, GY0), rect(-X1, GY1, X1, Y1), rect(-X1, GY0, -GX, GY1), rect(GX, GY0, X1, GY1), rect(-10.4, 6, 10.4, Y0), rect(-13, -7, 13, 6), rect(-60, -60, 60, -7)], 0.0, M["asphalt"])
polys("garden", [rect(-GX + 0.3, GY0 + 0.3, GX - 0.3, GY1 - 0.3)], 0.10, M["lawn"])
boxes("kerbs", [(2 * GX, 0.3, 0.16, 0, GY0 + 0.15, 0.06), (2 * GX, 0.3, 0.16, 0, GY1 - 0.15, 0.06), (0.3, GY1 - GY0, 0.16, -GX + 0.15, (GY0 + GY1) / 2, 0.06), (0.3, GY1 - GY0, 0.16, GX - 0.15, (GY0 + GY1) / 2, 0.06),
    (2 * X1, 0.3, 0.14, 0, Y1 + 0.15, 0.05), (0.3, Y1 - Y0, 0.14, -X1 - 0.15, (Y0 + Y1) / 2, 0.05), (0.3, Y1 - Y0, 0.14, X1 + 0.15, (Y0 + Y1) / 2, 0.05),
    (X1 - 10.4, 0.3, 0.14, -(X1 + 10.4) / 2, Y0 - 0.15, 0.05), (X1 - 10.4, 0.3, 0.14, (X1 + 10.4) / 2, Y0 - 0.15, 0.05),
    (0.3, Y0 - 6, 0.14, -10.55, (Y0 + 6) / 2, 0.05), (0.3, Y0 - 6, 0.14, 10.55, (Y0 + 6) / 2, 0.05)], M["curb"], bevel=0.04)
dash = [(0.13, 2.4, 0.012, s * (GX + ROAD / 2), y, 0.004) for s in (-1, 1) for y in range(int(GY0), int(GY1), 6)] + [(2.4, 0.13, 0.012, x, y, 0.004) for y in (GY0 - ROAD / 2, GY1 + ROAD / 2) for x in range(-36, 38, 6)]
dash += [(6.6, 0.32, 0.012, -6.4, Y0 - 0.6, 0.004)]
boxes("dashes", dash, M["paint"], bevel=0)
polys("arrow", [[(-6.6, 22), (-6.2, 22), (-6.2, 25), (-5.7, 25), (-6.4, 26.6), (-7.1, 25), (-6.6, 25)]], 0.012, M["paint"])
# paver band across the forecourt, as in front of the real gate
polys("paver", [rect(-60, -24.5, 60, -20.5)], 0.008, M["paver"])
boxes("paverlines", [(120, 0.05, 0.012, 0, y, 0.006) for y in (-24.4, -23.4, -22.5, -21.6, -20.6)] + [(0.04, 0.9, 0.010, x + (0.5 if j % 2 else 0), -23.9 + j * 0.95, 0.006) for j in range(4) for x in range(-24, 25)], M["joint"], bevel=0)

# ------------------------------------------------------------------ the gate
W, P, O, C = 32.0, 5.6, 8.0, 4.8           # overall width, end piers, openings, centre tower
px, ox = O + C / 2 + P / 2, C / 2 + O / 2    # pier centre, opening centre
gate = [(1.9, 4.2, 9.4, s * (px + P / 2 - 0.95), 0, 4.7) for s in (-1, 1)] + [(1.0, 4.2, 9.4, s * (px - P / 2 + 0.5), 0, 4.7) for s in (-1, 1)] + [(P, 1.0, 9.4, s * px, 1.4, 4.7) for s in (-1, 1)]
gate += [(W + 0.04, 4.26, 1.9, 0, 0, 8.55), (W + 0.5, 4.7, 0.32, 0, 0, 9.65), (C, 4.7, 10.6, 0, 0, 5.3), (C + 0.5, 5.2, 0.34, 0, 0, 10.75), (C + 0.2, 4.9, 0.22, 0, 0, 5.95)]
boxes("gate", gate, M["white"], bevel=0.035)
trim = [(W - 0.05, 0.1, 0.34, 0, -2.15, 8.95), (W - 0.05, 0.08, 0.12, 0, -2.15, 8.35)]
for s in (-1, 1):
    trim += [(0.26, 0.14, 8.1, s * (px + d), -2.12, 4.05) for d in (P / 2 - 0.4, P / 2 - 1.0, P / 2 - 1.62, -P / 2 + 0.72)]
    trim += [(0.06, 2.3, 5.2, s * (px - P / 2 - 0.02), -0.1, 5.0)] + [(0.1, 0.07, 5.0, s * (px - P / 2 - 0.05), -1.1 + 0.25 * i, 5.0) for i in range(9)]
    trim += [(0.26, 0.14, 10.3, s * (C / 2 - 0.35), -2.38, 5.2)]
boxes("trim", trim, M["dark"], bevel=0.01)
def screen(cx, cz, w, h, y, nx, material=M["metal"], coll=None):
    """Bronze lattice: slim uprights with short offset cross bars."""
    b = [(w, 0.05, 0.08, cx, y, cz + s * h / 2) for s in (-1, 1)] + [(0.05, 0.07, h, cx - w / 2 + w * i / nx, y, cz) for i in range(nx + 1)]
    b += [(w / nx, 0.05, 0.045, cx - w / 2 + w * (i + 0.5) / nx, y, cz - h / 2 + h * ((k + (0.5 if i % 2 else 0.15)) / 7)) for i in range(nx) for k in range(7)]
    return boxes("screen", b, material, coll, 0)
backs = []
for s in (-1, 1): screen(s * (px - 0.45), 5.0, 2.55, 5.4, -1.95, 9); backs.append((2.6, 0.05, 5.5, s * (px - 0.45), -1.5, 5.0))
screen(0, 8.3, 2.9, 3.3, -2.45, 11); screen(0, 2.5, 2.9, 3.4, -2.45, 11); backs += [(3.0, 0.05, 3.4, 0, -2.37, 8.3), (3.0, 0.05, 3.5, 0, -2.37, 2.5)]
boxes("backs", backs, M["dark"], bevel=0); boxes("nameplate", [(3.5, 0.16, 1.5, 0, -2.46, 5.15)], M["plate"], bevel=0.03)
for txt, size, z in (("WELLINGTON", 0.46, 5.2), ("GARDEN", 0.29, 4.72)):
    cu = bpy.data.curves.new(txt, "FONT"); cu.body = txt; cu.size = size; cu.align_x = "CENTER"; cu.extrude = 0.02; cu.space_character = 1.12; cu.materials.append(M["gold"])
    if os.path.exists(arg("--font", "")): cu.font = bpy.data.fonts.load(arg("--font", ""))
    o = link(bpy.data.objects.new(txt, cu)); o.location = (0, -2.56, z); o.rotation_euler.x = math.pi / 2
leds = []
for s in (-1, 1):
    for d in (-2.6, 0, 2.6): leds.append((0.3, 0.3, 0.05, s * ox + d, 0, 7.58)); light("SPOT", 520, (s * ox + d, 0, 7.5), size=0.15, spot=2.3)
    for x in (s * (C / 2 + 0.14), s * (px - P / 2 - 0.14)):
        boxes("sconce", [(0.2, 0.26, 0.55, x, -1.5, 3.6)], M["dark"]); leds.append((0.14, 0.2, 0.05, x, -1.5, 3.9))
        light("POINT", 70, (x + (0.25 if x * s < s * ox * s else -0.25) * s, -1.6, 4.15), size=0.06); light("POINT", 55, (x + (0.25 if x * s < s * ox * s else -0.25) * s, -1.6, 3.05), size=0.06)
boxes("leds", leds, M["led"], bevel=0)
# sliding light over the forecourt face, like the wash in the evening photos
for x in (-px, 0, px): light("SPOT", 900, (x, -7.5, 0.4), size=0.4, spot=1.5, rot=(math.radians(125), 0, 0))
# gate leaves: hinged at the piers, swing inwards as the car comes up
LEAVES = []
for s in (-1, 1):
    for hinge in (-1, 1):
        w = O / 2 - 0.15; b = [(w, 0.08, 0.1, w / 2, 0, z) for z in (0.2, 1.5, 3.0)] + [(0.09, 0.1, 3.1, x, 0, 1.6) for x in (0.05, w)] + [(0.045, 0.045, 2.9, w * i / 13, 0, 1.6) for i in range(1, 13)]
        o = boxes("leaf", b, M["metal"], bevel=0); hx = s * ox + hinge * (O / 2 - 0.1); o.location = (hx, 1.2, 0); LEAVES.append((o, 0 if hinge < 0 else math.pi, 1 if hinge < 0 else -1, s))
# oval island at the foot of the tower
def oval(cx, cy, rx, ry, k=44): return [(cx + rx * math.cos(a * math.tau / k), cy + ry * math.sin(a * math.tau / k)) for a in range(k)]
def slab(name, pts, h, material, z=0.0, bevel=0.05):
    o = polys(name, [pts], z + h, material); so = o.modifiers.new("s", "SOLIDIFY"); so.thickness = h; so.offset = -1
    b = o.modifiers.new("b", "BEVEL"); b.width = bevel; b.segments = 3; b.limit_method = "ANGLE"; return o
slab("isl", oval(0, -3.8, 4.4, 2.6), 0.2, M["curb"]); slab("isl2", oval(0, -3.8, 4.05, 2.25), 0.26, M["soil"])
for r in (0.45, 0.8):
    pts = oval(0, -3.8, 3.6 * r + 0.3, 1.8 * r + 0.2, 14); loop(pts, HEDGE)
# hedges and flowers either side; perimeter wall with piers and railings
for s in (-1, 1):
    hedge((s * 13.6, -3.4), (s * 34, -3.4), TALL); hedge((s * 13.6, -4.7), (s * 34, -4.7), FLOWER)
    wl = [(40, 0.35, 1.5, s * (W / 2 + 20), 0.6, 0.75)] + [(0.9, 0.7, 3.4, s * (W / 2 + 4 + 5 * i), 0.6, 1.7) for i in range(8)] + [(1.1, 0.9, 0.16, s * (W / 2 + 4 + 5 * i), 0.6, 3.45) for i in range(8)]
    boxes("wall", wl, M["white"], bevel=0.03)
    boxes("rails", [(0.04, 0.04, 1.6, s * (W / 2 + 0.3 * i), 0.6, 2.3) for i in range(1, 130)] + [(40, 0.05, 0.06, s * (W / 2 + 20), 0.6, z) for z in (1.7, 2.9)], M["metal"], bevel=0)
    for i in range(6): plant(s * (18 + i * 6.2), -8.6 - random.random(), ROUND + PINES[:1])
    slab("verge", rect(*(sorted((s * 13.4, s * 60))[0], -7.2), *(sorted((s * 13.4, s * 60))[1], 0.4)), 0.13, M["lawn"])
    mow(*( (-40, -7, -13.6, 0) if s < 0 else (13.6, -7, 40, 0)))
# the entrance topiary bed, right foreground
bed = oval(17, -31, 11.5, 4.6); slab("bed", bed, 0.2, M["curb"]); slab("bed2", oval(17, -31, 11.1, 4.2), 0.26, M["lawn"]); loop(oval(17, -31, 9.6, 3.2, 26), FLOWER)
bed = oval(-19, -31, 11.0, 4.6); slab("bed", bed, 0.2, M["curb"]); slab("bed2", oval(-19, -31, 10.6, 4.2), 0.26, M["lawn"]); loop(oval(-19, -31, 9.2, 3.2, 26), HEDGE)
for x, y, k in ((9.6, -30.8, 0), (12.6, -31.6, 1), (16, -30.4, 1), (19.5, -31.4, 0), (23, -30.6, 1), (-12.2, -31, 0), (-15.4, -30.4, 1), (-19, -31.6, 1), (-23, -30.8, 0)): inst(EGGS[k], x, y, random.random() * 6, random.uniform(0.9, 1.05), 0.25)

# ------------------------------------------------------------------ entry road
for s in (-1, 1):
    polys("walk", [rect(*sorted((s * 10.7, s * 13.2))[:1], 6, sorted((s * 10.7, s * 13.2))[1], Y0 - 0.3)], 0.12, M["concrete"])
    hedge((s * 13.9, 6), (s * 13.9, Y0 - 9), LOW)
    mow(*(min(s * 13.2, s * 15.2), 6, max(s * 13.2, s * 15.2), 30), z=-0.05)
    for y in (8, 16, 24): plant(s * 14.6, y, ROUND, (0.95, 1.15))
slab("med", oval(0, 21, 2.3, 13.5), 0.18, M["curb"]); slab("med2", oval(0, 21, 2.0, 13.1), 0.22, M["lawn"]); loop([(-1.0, 11), (1.0, 11), (1.0, 31), (-1.0, 31)], LOW); hedge((0, 12), (0, 30), FLOWER); mow(-1, 9, 1, 33, z=0.22)
for y, k in ((11.5, 1), (15.5, 0), (26.5, 0), (30.5, 1)): inst(PINES[k], 0, y, random.random() * 6, 0.9, 0.2)
inst(EGGS[1], 0, 21, 0, 1, 0.2); inst(EGGS[0], 0, 18.6, 0, 1, 0.2); inst(EGGS[0], 0, 23.4, 0, 1, 0.2)

# ------------------------------------------------------------------ the garden
walk = [rect(PATH_X - 1.7, GY0 + 0.3, PATH_X + 1.7, GY1 - 0.3), rect(-GX + 0.3, 78.4, GX - 0.3, 81.0), rect(-GX + 0.3, 63.1, GX - 0.3, 64.9), rect(-GX + 0.3, 101.2, GX - 0.3, 103.2)]
walk += [rect(x - 0.9, GY0 + 0.3, x + 0.9, 80) for x in (-17, 19.5)] + [[(-14, 103), (-11, 103), (0.4, 84), (0.4, 81), (-1.4, 81)], [(3.6, 88), (3.6, 91), (12, 103), (15, 103)]]
for i, p in enumerate(walk): polys("walk", [p], 0.190 + i * 0.0012, M["concrete"], thick=0.1)
boxes("walkjoints", [(3.4, 0.035, 0.01, PATH_X, y, 0.205) for y in np.arange(GY0 + 2, GY1, 2.0)] + [(0.035, 2.6, 0.01, x, 79.7, 0.205) for x in np.arange(-34, 36, 2.0) if abs(x - PATH_X) > 1.8], M["joint"], bevel=0)
boxes("walkbands", [(0.28, GY1 - GY0 - 0.6, 0.012, PATH_X + s * 1.52, (GY0 + GY1) / 2, 0.207) for s in (-1, 1)], M["band"], bevel=0)
# hedge parterre: rectangles crossed by diagonals, each triangle holding a smaller one
for x0, x1 in ((-35, -18.4), (-15.6, -0.2), (4.2, 18.1), (20.9, 35)):
    for y0, y1 in ((47.2, 62.6), (65.4, 77.9)):
        polys("gravel", [rect(x0, y0, x1, y1)], 0.186, M["gravel"], thick=0.1); q = [(x0 + 0.6, y0 + 0.6), (x1 - 0.6, y0 + 0.6), (x1 - 0.6, y1 - 0.6), (x0 + 0.6, y1 - 0.6)]; c = Vector(((x0 + x1) / 2, (y0 + y1) / 2)); loop(q)
        for a, b in zip(q, q[1:] + q[:1]):
            a, b = Vector(a), Vector(b); g = (a + b + c) / 3; t = [p.lerp(g, 0.42) for p in (a, b, c)]; loop(t, HEDGE); hedge(a.lerp(c, 0.16), a.lerp(c, 0.78))
        inst(random.choice(EGGS), c.x, c.y, 0, 0.95, 0.1)
for x in (-35.2, -26, -17.0, -8, 11, 19.5, 28, 35.2):
    for y in (46.9, 64, 79.0): inst(random.choice(PINES if (int(x) + int(y)) % 3 == 0 else ROUND), x + (0.0 if y != 64 else 1.6), y + (0 if y == 46.9 else 0.4), random.random() * 6, random.uniform(0.8, 1.0), 0.1)
for y in range(84, 128, 7):
    for s in (-1, 1): plant(s * 34.2, y + random.random(), ROUND + PINES, (0.9, 1.15))
for s, a, b in ((-1, 82, 127), (1, 82, 127)): hedge((s * 35.2, a), (s * 35.2, b), HEDGE)
mow(-GX, GY0, GX, 48)
mow(-GX, 78, GX, GY1, lambda x, y: -32 < x < -8 and 110 < y < 120)
for a, b in (((-0.4, 105), (-0.4, 126.5)), ((4.4, 105), (4.4, 126.5))): hedge(a, b, LOW)

# bollards with a slatted lantern, gooseneck lamps, stone benches
boll = proto("boll"); boxes("b", [(0.2, 0.2, 0.42, 0, 0, 0.21), (0.24, 0.24, 0.06, 0, 0, 0.8)] + [(0.035, 0.035, 0.4, a, b, 0.6) for a in (-0.09, 0.09) for b in (-0.09, 0.09)], M["metal"], boll, 0.01); cyl("g", 0.045, 0.34, (0, 0, 0.6), M["lamp"], boll, 12)
light("POINT", 9, (0, 0, 0.62), size=0.12, coll=boll)
lamp = proto("lampgoose"); cyl("p", 0.09, 0.9, (0, 0, 0.45), M["metal"], lamp, 16, 0.07); tube("n", [(0, 0, 0.8), (0, 0, 2.6), (0, 0, 4.2), (0.08, 0, 4.85), (0.5, 0, 5.15), (0.92, 0, 4.85), (0.95, 0, 4.5)], 0.045, M["metal"], lamp, res=8)
cyl("s", 0.36, 0.2, (0.95, 0, 4.42), M["metal"], lamp, 28, 0.09); sup("b", (0.26, 0.26, 0.32), (0.95, 0, 4.24), M["lamp"], lamp, 1.0, 20); light("POINT", 130, (0.95, 0, 4.05), size=0.16, coll=lamp)
bench = proto("bench"); boxes("b", [(2.0, 0.55, 0.12, 0, 0, 0.44), (0.12, 0.55, 0.4, -0.94, 0, 0.2), (0.12, 0.55, 0.4, 0.94, 0, 0.2)], M["stone"], bench, 0.025)
for y in (50, 58, 70, 84, 92, 99, 107, 114, 121): inst(boll, PATH_X - 2.0, y, z=0.12); inst(boll, PATH_X + 2.0, y + 2.6, z=0.12)
for x in (-28, -20, -10, 12, 22): inst(boll, x, 81.3, z=0.12)
for x, y, r in ((-2.4, 86, 0), (6.6, 97, math.pi), (-2.2, 110, 0), (-2.2, 123, 0), (-2.6, 66, 0), (6.6, 52, math.pi)): inst(lamp, x, y, r, z=0.1)
for x, y, r in ((-1.0, 90, math.pi / 2), (5.0, 94, math.pi / 2), (-1.2, 115, math.pi / 2)): inst(bench, x - 0.4 if x < 0 else x + 0.4, y, r, z=0.1)

# the white house frames on the event lawn
fr = []; fx0, fx1, ridge, eave = -27.0, -17.0, 6.4, 3.3; half = (fx1 - fx0) / 2; ang = math.atan2(ridge - eave, half)
for i in range(7):
    y = 84.5 + i * 2.3
    for x in (fx0, fx0 + half * 0.66, fx1 - half * 0.66, fx1): fr.append(((x, y, 0.1), (x, y, eave + (ridge - eave) * (1 - abs(x - fx0 - half) / half))))
    fr += [((fx0, y, eave), (fx0 + half, y, ridge)), ((fx1, y, eave), (fx0 + half, y, ridge))]
for x, z in ((fx0, eave), (fx1, eave), (fx0 + half, ridge), (fx0 + half * 0.5, (eave + ridge) / 2), (fx1 - half * 0.5, (eave + ridge) / 2)): fr.append(((x, 84.5, z), (x, 98.3, z)))
bm = bmesh.new()
for a, b in fr:
    a, b = Vector(a), Vector(b); d = b - a; bmesh.ops.create_cube(bm, size=1, matrix=Matrix.Translation((a + b) / 2) @ d.to_track_quat("Z", "Y").to_matrix().to_4x4() @ Matrix.Diagonal((0.15, 0.15, d.length + 0.12, 1)))
me = bpy.data.meshes.new("frames"); bm.to_mesh(me); bm.free(); me.materials.append(M["white"]); link(bpy.data.objects.new("frames", me))
polys("framefloor", [rect(fx0 - 0.4, 84, fx1 + 0.4, 98.8)], 0.2, M["concrete"], thick=0.1)
for y in (87, 91.5, 96): light("POINT", 90, (fx0 + half, y, 5.6), size=0.3); sup("lantern", (0.42, 0.42, 0.5), (fx0 + half, y, 5.4), M["lamp"], None, 1.0, 20)

# the clubhouse: low white pavilion, dark clerestory band, lit glass doors behind a colonnade
cx, cy = -20.0, 113.0
boxes("club", [(24, 11, 4.0, cx, cy + 1.5, 2.1), (25, 14, 0.5, cx, cy + 0.3, 4.3), (25.4, 14.4, 0.16, cx, cy + 0.3, 4.62), (7, 6, 1.7, cx + 4, cy + 3, 5.4), (7.4, 6.4, 0.16, cx + 4, cy + 3, 6.3)] + [(0.42, 0.42, 4.0, cx - 11.6 + i * 3.31, cy - 6.2, 2.1) for i in range(8)], M["white"], bevel=0.03)
boxes("clubband", [(23, 0.1, 0.62, cx, cy - 4.05, 3.5), (0.1, 9, 0.62, cx + 12.04, cy + 1.5, 3.5), (2.2, 0.08, 0.7, cx + 4, cy - 0.04, 5.5)], M["dark"], bevel=0)
boxes("clubglass", [(2.3, 0.06, 2.5, cx - 9.9 + i * 3.31, cy - 4.04, 1.4) for i in range(7)] + [(0.06, 2.2, 2.5, cx + 12.03, cy - 1 + 3.6 * i, 1.4) for i in range(2)], M["win"], bevel=0)
boxes("clubmull", [(0.07, 0.1, 2.5, cx - 9.9 + i * 3.31 + d, cy - 4.08, 1.4) for i in range(7) for d in (-1.15, -0.38, 0.38, 1.15)] + [(2.4, 0.1, 0.07, cx - 9.9 + i * 3.31, cy - 4.08, z) for i in range(7) for z in (0.2, 2.1, 2.65)], M["metal"], bevel=0)
polys("clubfloor", [rect(cx - 12.6, cy - 7.4, cx + 12.6, cy - 3.9)], 0.2, M["tile"], thick=0.1)
for i in range(4): light("POINT", 75, (cx - 9.9 + i * 6.6, cy - 5.4, 3.7), size=0.25)
hedge((cx - 12.6, cy - 8.2), (cx - 1.6, cy - 8.2), LOW); hedge((cx + 1.6, cy - 8.2), (cx + 12.6, cy - 8.2), LOW)

# the playground: orange boxes with round windows, a tube slide and two red slides
qx, qy = 17.5, 111.0; polys("softfall", [oval(qx, qy, 8.6, 6.6)], 0.2, M["soft"], thick=0.1)
for x, y in ((qx - 3.4, qy + 1), (qx + 3.0, qy + 1.4)):
    boxes("post", [(0.14, 0.14, 4.7, x + a, y + b, 2.4) for a in (-1.15, 1.15) for b in (-1.15, 1.15)] + [(2.5, 2.5, 0.12, x, y, 2.2), (2.6, 2.6, 0.14, x, y, 4.75)], M["dark"], bevel=0.02)
    boxes("panel", [(2.1, 0.12, 2.0, x, y - 1.18, 3.5), (2.1, 0.12, 2.0, x, y + 1.18, 3.5), (0.12, 2.1, 2.0, x - 1.18 if x < qx else x + 1.18, y, 3.5)], M["orange"], bevel=0.05)
    cyl("hole", 0.55, 0.16, (x, y - 1.2, 3.55), M["cream"], None, 32, rot=(math.pi / 2, 0, 0), bevel=0.03); cyl("hole2", 0.4, 0.2, (x, y - 1.2, 3.55), M["win"], None, 32, rot=(math.pi / 2, 0, 0))
tube("bridge", [(qx - 2.2, qy + 1.1, 2.9), (qx, qy + 1.1, 2.7), (qx + 0.6, qy + 1.2, 2.7), (qx + 1.8, qy + 1.4, 2.9)], 0.62, M["orange"])
tube("tubeslide", [(qx - 3.4, qy - 0.4, 3.0), (qx - 3.4, qy - 2.2, 2.9), (qx - 1.6, qy - 3.2, 2.3), (qx - 0.6, qy - 1.8, 1.7), (qx - 2.2, qy - 1.4, 1.2), (qx - 2.6, qy - 3.2, 0.75), (qx - 1.8, qy - 4.2, 0.62)], 0.5, M["beige"], res=12)
for x in (qx + 2.5, qx + 3.5):
    pts = [(x, qy + 0.2, 2.25), (x, qy - 0.5, 2.2), (x, qy - 2.4, 0.9), (x, qy - 3.2, 0.42), (x, qy - 4.0, 0.36)]
    for d in (-0.36, -0.18, 0, 0.18, 0.36): tube("sl", [(a + d, b, c + (0.12 if abs(d) > 0.3 else 0)) for a, b, c in pts], 0.11, M["red"], res=10)
light("POINT", 120, (qx, qy - 2, 4.6), size=0.4)
pts = oval(qx, qy, 9.6, 7.6, 26); [hedge(a, b, LOW) for i, (a, b) in enumerate(zip(pts, pts[1:] + pts[:1])) if i not in (17, 18, 19)]
for x, y in ((27.6, 105.5), (28, 118), (-5.6, 124.5), (-3.8, 104.8), (11, 125), (20, 125)): plant(x, y, ROUND, (1.0, 1.25))
inst(BIG, 13.5, 98.5, 0.6, 0.8, 0.1); inst(BIG, -31, 104.4, 2.0, 0.8, 0.1)

# ------------------------------------------------------------------ the semi-D (canopy front on y=0, faces -Y)
def semi(name, hero):
    c = proto(name); w = 13.4; bw = w - 0.9
    boxes("walls", [(bw, 6.6, 3.7, 0, 7.9, 1.85), (w - 0.5, 9.0, 3.0, 0, 6.4, 5.6)] + [(0.62, 0.62, 3.2, s * (w / 2 - 0.35), 0.55, 1.6) for s in (-1, 1)] + [(0.28, 0.9, 3.2, 0, 4.15, 1.6), (w + 0.2, 5.4, 0.84, 0, 2.6, 3.62)] + [(0.3, 0.25, 3.0, s * (w / 2 - 0.35), 1.82, 5.6) for s in (-1, 1)], M["white"], c, 0.025)
    if not hero: boxes("porchwall", [(bw - 0.1, 0.05, 3.15, 0, 4.57, 1.6)], M["porch"], c, 0)
    boxes("ceil", [(w - 0.4, 4.4, 0.04, 0, 2.5, 3.19)], M["white"], c, 0)
    t = [(w + 0.45, 5.7, 0.13, 0, 2.6, 4.1)]
    for s in (-1, 1):
        t += [(0.72, 0.14, 2.75, s * (w / 2 - 1.05), 1.87, 5.55), (2.0, 0.06, 0.1, s * 4.05, 1.88, 5.75), (0.1, 6.0, 0.1, s * (w / 2 - 0.24), 6.2, 5.75)]
        t += [(1.72, 0.12, 0.09, s * 1.95, 1.86, z) for z in (4.62, 5.5, 6.08, 6.72)] + [(0.09, 0.12, 2.15, s * 1.95 + d, 1.86, 5.67) for d in (-0.82, -0.28, 0.28, 0.82)]
        t += [(0.64, 0.12, 0.08, s * 2.25, 4.5, z) for z in (0.42, 2.66)] + [(0.08, 0.12, 2.3, s * 2.25 + d, 4.5, 1.54) for d in (-0.29, 0.29)]
        t += [(0.12, 1.5, 0.1, s * (w / 2 - 0.44), 7.2, z) for z in (0.6, 2.6)]
    boxes("trim", t, M["dark"], c, 0.012)
    boxes("top", [(1.7, 0.06, 0.1, 0, 1.88, 5.75)], M["dark"], c, 0)
    boxes("win", [(1.62, 0.05, 2.1, s * 1.95, 1.9, 5.67) for s in (-1, 1)] + [(0.56, 0.05, 2.2, s * 2.25, 4.53, 1.54) for s in (-1, 1)], M["winhi"], c, 0)
    boxes("door", [(0.98, 0.08, 2.35, s * 0.95, 4.54, 1.22) for s in (-1, 1)], M["door"], c, 0.015); boxes("knob", [(0.04, 0.08, 0.3, s * 0.6, 4.46, 1.15) for s in (-1, 1)], M["chrome"], c, 0.01)
    boxes("lamps", [(0.34, 0.34, 0.05, s * 3.4, 2.4, 3.165) for s in (-1, 1)] + [(0.1, 0.16, 0.05, s * (w / 2 - 0.52), 1.72, 5.95) for s in (-1, 1)] + [(0.34, 0.34, 0.36, w / 2 + 1.3 + d, -2.2, 2.0) for d in (-0.3, 0.45)], M["lamp"], c, 0)
    # tiled hip roof with a shared party wall upstand
    ov, z0, rh = 0.75, 7.15, 1.95; X, Ya, Yb = w / 2 - 0.25 + ov, 1.9 - ov, 10.9 + ov; run = (Yb - Ya) / 2; rx = X - run * 0.92; ym = (Ya + Yb) / 2
    V = [(-X, Ya, z0), (X, Ya, z0), (X, Yb, z0), (-X, Yb, z0), (-rx, ym, z0 + rh), (rx, ym, z0 + rh)]; F = [(0, 1, 5, 4), (2, 3, 4, 5), (1, 2, 5), (3, 0, 4)]; me = np_mesh("roof", V, F, M["roof"]); uv = me.uv_layers.new(name="UVMap")
    for p in me.polygons:
        a, b = Vector(V[p.vertices[0]]), Vector(V[p.vertices[1]]); u = (b - a).normalized(); v = p.normal.cross(u)
        for li in p.loop_indices: q = Vector(V[me.loops[li].vertex_index]) - a; uv.data[li].uv = (q.dot(u), q.dot(v))
    link(bpy.data.objects.new("roof", me), c)
    boxes("gutter", [(2 * X, 0.16, 0.2, 0, Ya, z0 - 0.06), (2 * X, 0.16, 0.2, 0, Yb, z0 - 0.06), (0.16, Yb - Ya, 0.2, -X, ym, z0 - 0.06), (0.16, Yb - Ya, 0.2, X, ym, z0 - 0.06)], M["dark"], c, 0.03); boxes("soffit", [(2 * X - 0.1, Yb - Ya - 0.1, 0.05, 0, ym, z0 - 0.1)], M["white"], c, 0)
    for a, b in ((0, 4), (1, 5), (3, 4), (2, 5), (4, 5)): tube("cap", [V[a], V[b]], 0.1, M["dark"], c)
    # driveway: dark tiles with a pale frame under the porch, brushed concrete out to the road
    boxes("slab", [(w, 5.2, 0.1, 0, 2.0, 0.05)], M["tile"], c, 0.01); boxes("apron", [(w + 0.4, 7.7, 0.08, 0, -4.4, 0.03)], M["concrete"], c, 0.01)
    boxes("inlay", [(5.2, 0.34, 0.012, s * 3.35, y, 0.102) for s in (-1, 1) for y in (-0.2, 3.5)] + [(0.34, 4.0, 0.012, s * 3.35 + d, 1.65, 0.102) for s in (-1, 1) for d in (-2.43, 2.43)], M["inlay"], c, 0)
    boxes("joints", [(w + 0.4, 0.04, 0.01, 0, y, 0.068) for y in (-2.4, -5.0)] + [(0.04, 7.6, 0.01, x, -4.4, 0.068) for x in (-3.4, 0, 3.4)] + [(w - 0.2, 0.015, 0.01, 0, y, 0.098) for y in np.arange(-0.4, 4.4, 0.6)] + [(0.015, 5.0, 0.01, x, 2.0, 0.098) for x in np.arange(-6.3, 6.4, 0.6)], M["joint"], c, 0)
    # utility pillar with two lanterns, between the drives
    boxes("pillar", [(1.5, 2.6, 1.7, w / 2 + 1.4, -1.6, 0.85), (1.66, 2.76, 0.12, w / 2 + 1.4, -1.6, 1.76)], M["white"], c, 0.03)
    boxes("louvre", [(0.5, 0.06, 1.0, w / 2 + 1.4 + d, -2.91, 0.75) for d in (-0.36, 0.3)] + [(0.06, 0.6, 1.0, w / 2 + 0.64, -1.6 + d, 0.75) for d in (-0.6, 0.3)], M["dark"], c, 0.01)
    if hero:
        for s in (-1, 1): light("AREA", 460, (s * 3.4, 2.4, 3.1), (1, 0.5, 0.19), 0.5, c); light("POINT", 26, (s * (w / 2 - 0.55), 1.5, 6.2), size=0.05, coll=c); light("POINT", 20, (s * (w / 2 - 0.55), 1.5, 5.5), size=0.05, coll=c)
        light("POINT", 40, (w / 2 + 1.5, -2.5, 2.4), size=0.2, coll=c)
        boxes("seat", [(2.0, 0.42, 0.06, 4.1, 4.0, 0.5)] + [(0.06, 0.36, 0.45, 4.1 + d, 4.0, 0.25) for d in (-0.92, 0.92)], M["leather"], c)
        for x in (3.05, -3.05): cyl("pot", 0.17, 0.42, (x * 1.0, 4.2, 0.31), M["pot"], c, 24, 0.23, bevel=0.02); d = sphere_pts(420); V_, F_, N_ = leaf_quads(d * [0.3, 0.3, 0.42] + [x, 4.2, 0.9], d, 0.07); link(bpy.data.objects.new("pl", np_mesh("pl", V_, F_, M["leaf"], normals=N_)), c)
    return c
SEMI, HERO = semi("semi", False), semi("hero", True)
inst(HERO, HOME.x, HOME.y)
S = 17.2
for i in range(-4, 5):
    x = HOME.x + i * S
    if i: inst(SEMI if abs(i) > 1 else HERO, x, HOME.y)
    inst(SEMI, x + 6, HOME.y + 36, math.pi if i % 2 else 0)
for i in range(5):
    y = 56 + i * S
    for s in (-1, 1): inst(SEMI, s * (X1 + 8.2), y, -s * -math.pi / 2 if s < 0 else -math.pi / 2); inst(SEMI, s * (X1 + 46), y + 5, math.pi / 2 if s < 0 else -math.pi / 2)
for x in (22.5, 22.5 + S, 22.5 + 2 * S):
    for s in (-1, 1): inst(SEMI, s * x, Y0 - 8.2, math.pi)
for i in range(-4, 4):
    x = HOME.x + (i + 0.5) * S + 0.4; hedge((x - 0.9, Y1 + 1.2), (x + 0.6, Y1 + 1.2), LOW); mow(x - 1, Y1 + 0.4, x + 1, HOME.y + 8, z=-0.05)
    if i not in (-1, 0): plant(x - 0.4, Y1 + 2.6, ROUND, (0.85, 1.0))
for i in range(6):
    for s in (-1, 1): plant(s * (X1 + 2.4), 47.6 + i * S, ROUND, (0.9, 1.1)); hedge((s * (X1 + 1.2), 46.6 + i * S), (s * (X1 + 1.2), 48.6 + i * S), LOW)
# tall street lights and a soft tree line beyond the roofs
street = proto("street"); cyl("p", 0.09, 8.4, (0, 0, 4.2), M["metal"], street, 12, 0.06); tube("a", [(0, 0, 8.3), (0.5, 0, 8.6), (1.7, 0, 8.7)], 0.04, M["metal"], street); boxes("h", [(0.7, 0.22, 0.08, 1.9, 0, 8.68)], M["dark"], street); boxes("e", [(0.5, 0.16, 0.03, 1.9, 0, 8.63)], M["led"], street, 0)
for y in (52, 78, 104): inst(street, -X1 - 0.8, y + 7); inst(street, X1 + 0.8, y, math.pi)
for x in (-32, 22): inst(street, x, Y1 + 0.8, -math.pi / 2)
inst(street, -14.6, -12, 0); inst(street, 14.6, 12, math.pi)
for i in range(120):
    a = i / 120 * math.pi * 1.2 - 0.1 * math.pi; r = random.uniform(150, 210); inst(BIG, r * math.cos(a), 70 + r * math.sin(a), random.random() * 6, random.uniform(1.3, 2.1))

# ------------------------------------------------------------------ the little car, packed for moving day (faces +Y)
car = proto("car"); L_, W_ = 3.5, 1.72
body = sup("body", (W_, L_, 0.86), (0, 0, 0.66), M["car"], car, 0.48, 72); sup("belt", (W_ + 0.02, L_ + 0.02, 0.2), (0, 0, 0.42), M["cream"], car, 0.42, 64)
sup("cabin", (W_ - 0.24, 2.15, 1.0), (0, -0.28, 1.14), M["glass"], car, 0.55, 64); sup("roof", (W_ - 0.2, 1.84, 0.34), (0, -0.3, 1.56), M["car"], car, 0.55, 56)
for x in (-1, 1):
    boxes("pil", [(0.06, 0.09, 0.5, x * 0.69, y, 1.2) for y in (-0.92, -0.3, 0.32)], M["car"], car, 0.03)
    for y in (-1.06, 1.08):
        w_ = proto("w"); tr = cyl("tyre", 0.35, 0.24, (0, 0, 0), M["tyre"], None, 40, rot=(0, math.pi / 2, 0), bevel=0.06); sc.collection.objects.unlink(tr); car.objects.link(tr); tr.location = (x * 0.78, y, 0.35)
        cyl("hub", 0.2, 0.26, (x * 0.785, y, 0.35), M["cream"], car, 32, rot=(0, math.pi / 2, 0), bevel=0.03); cyl("cap", 0.08, 0.29, (x * 0.785, y, 0.35), M["chrome"], car, 24, rot=(0, math.pi / 2, 0), bevel=0.02)
        sup("arch", (0.2, 0.98, 0.72), (x * 0.76, y, 0.55), M["car"], car, 0.8, 40)
    sup("tail", (0.3, 0.1, 0.22), (x * 0.6, -L_ / 2 + 0.03, 0.74), M["tail"], car, 0.7, 24); cyl("hl", 0.17, 0.12, (x * 0.56, L_ / 2 - 0.03, 0.72), M["head"], car, 28, rot=(math.pi / 2, 0, 0), bevel=0.03); sup("mir", (0.2, 0.12, 0.15), (x * 0.92, 0.55, 1.05), M["car"], car, 0.8, 20)
boxes("bump", [(1.5, 0.12, 0.12, 0, y, 0.36) for y in (-L_ / 2 - 0.02, L_ / 2 + 0.02)] + [(0.06, 1.7, 0.05, x, -0.3, 1.8) for x in (-0.55, 0.55)] + [(1.2, 0.05, 0.05, 0, y, 1.8) for y in (-0.95, -0.3, 0.35)], M["chrome"], car, 0.03)
boxes("plate", [(0.62, 0.03, 0.17, 0, -L_ / 2 - 0.09, 0.56)], M["plate"], car, 0.01)
cu = bpy.data.curves.new("pl", "FONT"); cu.body = "GOT KEYS"; cu.size = 0.125; cu.align_x = "CENTER"; cu.align_y = "CENTER"; cu.extrude = 0.004; cu.materials.append(M["paint"]); o = link(bpy.data.objects.new("pl", cu), car); o.location = (0, -L_ / 2 - 0.112, 0.56); o.rotation_euler.x = math.pi / 2
sup("case", (0.72, 0.95, 0.34), (-0.26, -0.62, 1.99), M["leather"], car, 0.35, 40); boxes("strap", [(0.74, 0.07, 0.36, -0.26, y, 1.99) for y in (-0.85, -0.4)], M["cream"], car, 0.02); boxes("cart", [(0.62, 0.62, 0.46, -0.22, 0.22, 2.05)], M["box"], car, 0.03); boxes("tape", [(0.1, 0.63, 0.47, -0.22, 0.22, 2.052)], M["cream"], car, 0)
sup("roll", (0.26, 1.5, 0.26), (0.2, -0.2, 1.95), M["teal"], car, 0.9, 32); cyl("pot", 0.13, 0.26, (0.46, -0.55, 1.95), M["pot"], car, 24, 0.17, bevel=0.02); d = sphere_pts(700); V_, F_, N_ = leaf_quads(d * [0.27, 0.27, 0.32] + [0.46, -0.55, 2.35], d, 0.06); link(bpy.data.objects.new("pl", np_mesh("pl", V_, F_, M["leafwarm"], normals=N_)), car)
for x in (-0.5, 0.5): light("SPOT", 260, (x, L_ / 2 + 0.1, 0.72), (1, 0.86, 0.62), 0.05, car, (math.radians(82), 0, 0), 1.0)
CAR = inst(car, 0, 0)

# ------------------------------------------------------------------ light and sky
def sun(direction, energy, color, angle):
    L = bpy.data.lights.new("sun", "SUN"); L.energy = energy; L.color = color; L.angle = math.radians(angle); o = link(bpy.data.objects.new("sun", L)); o.rotation_euler = direction.to_track_quat("Z", "Y").to_euler(); return L
KEY = sun(Vector((-0.85, 0.75, 0.30)), 8.5, (1.0, 0.62, 0.32), 1.6)      # the low sun, raking over the garden from the north west
FILL = sun(Vector((0.55, -1.0, 0.75)), 1.7, (1.0, 0.84, 0.76), 40)        # broad soft fill from the viewer's side, so faces of buildings stay readable

w = bpy.data.worlds.new("sky"); sc.world = w; w.use_nodes = True; n, l = w.node_tree.nodes, w.node_tree.links; bg = next(x for x in n if x.type == "BACKGROUND")
def N(t, **k):
    x = n.new(t)
    for a, b in k.items(): setattr(x, a, b)
    return x
tc = N("ShaderNodeTexCoord"); sp = N("ShaderNodeSeparateXYZ"); l.new(tc.outputs["Generated"], sp.inputs[0])
ramp = N("ShaderNodeValToRGB"); cr = ramp.color_ramp; stops = [(0.0, "#ffc27a"), (0.06, "#ffb27c"), (0.16, "#f79a8c"), (0.30, "#c58bb0"), (0.48, "#8583c0"), (0.8, "#5568ac")]
cr.elements[0].position, cr.elements[0].color = stops[0][0], lin(stops[0][1]); cr.elements[1].position, cr.elements[1].color = stops[-1][0], lin(stops[-1][1])
for p, c in stops[1:-1]: cr.elements.new(p).color = lin(c)
l.new(sp.outputs[2], ramp.inputs[0])
dot = N("ShaderNodeVectorMath", operation="DOT_PRODUCT"); dot.inputs[1].default_value = SUN; l.new(tc.outputs["Generated"], dot.inputs[0])
def mrange(src, a, b, c, d):
    x = N("ShaderNodeMapRange", interpolation_type="SMOOTHSTEP"); l.new(src, x.inputs[0])
    for i, v in enumerate((a, b, c, d)): x.inputs[i + 1].default_value = v
    return x.outputs[0]
def blend(fac, a, b, mode="MIX"):
    x = N("ShaderNodeMix", data_type="RGBA", blend_type=mode); l.new(fac, x.inputs[0]); l.new(a, x.inputs[6])
    if isinstance(b, tuple): x.inputs[7].default_value = b
    else: l.new(b, x.inputs[7])
    return x.outputs[2]
def falloff(k, gain):
    """Glow round the sun: a power curve, so it melts into the sky with no visible edge."""
    a, b, c = N("ShaderNodeMath", operation="MAXIMUM"), N("ShaderNodeMath", operation="POWER"), N("ShaderNodeMath", operation="MULTIPLY")
    l.new(dot.outputs["Value"], a.inputs[0]); a.inputs[1].default_value = 0; l.new(a.outputs[0], b.inputs[0]); b.inputs[1].default_value = k; l.new(b.outputs[0], c.inputs[0]); c.inputs[1].default_value = gain; return c.outputs[0]
col = blend(falloff(5, 0.7), ramp.outputs[0], lin("#ffbe68"))
# painted clouds: soft streaks, lit coral on the sun's side and lilac away from it
mp = N("ShaderNodeMapping"); mp.inputs["Scale"].default_value = (1.5, 1.5, 5.2); mp.inputs["Rotation"].default_value = (0.12, 0.1, 0.4); l.new(tc.outputs["Generated"], mp.inputs[0])
nz = N("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = 1.7; nz.inputs["Detail"].default_value = 7; nz.inputs["Roughness"].default_value = 0.56; nz.inputs["Distortion"].default_value = 0.35; l.new(mp.outputs[0], nz.inputs["Vector"])
shade = blend(mrange(dot.outputs["Value"], -0.1, 0.95, 0, 1), N("ShaderNodeRGB").outputs[0], lin("#ffb98a")); n[-1].inputs[6].default_value = lin("#d9a6c4")
for lk in list(l):
    if lk.from_node.type == "RGB": l.remove(lk)
col = blend(mrange(nz.outputs[0], 0.47, 0.70, 0, 0.85), col, shade)
core = mrange(dot.outputs["Value"], 0.9984, 0.9994, 0, 1); col = blend(falloff(70, 0.85), col, (1.5, 0.98, 0.45, 1)); col = blend(core, col, (6.0, 4.6, 2.6, 1))
DUSK = N("ShaderNodeVectorMath", operation="MULTIPLY"); l.new(col, DUSK.inputs[0]); DUSK.inputs[1].default_value = (1, 1, 1); l.new(DUSK.outputs[0], bg.inputs[0])
lp = N("ShaderNodeLightPath"); st = N("ShaderNodeMix"); l.new(lp.outputs["Is Camera Ray"], st.inputs[0]); st.inputs[2].default_value = 0.85; st.inputs[3].default_value = 1.0; l.new(st.outputs[0], bg.inputs[1])

# ------------------------------------------------------------------ the shot
def spline(keys, u):
    """Monotone-in-time Hermite spline through (time, vector) keys, with no stops along the way."""
    ts = [k[0] for k in keys]; vs = [np.array(k[1], float) for k in keys]; i = max(0, min(len(ts) - 2, int(np.searchsorted(ts, u, "right")) - 1))
    def tan(j):
        if j == 0: return (vs[1] - vs[0]) / (ts[1] - ts[0])
        if j == len(ts) - 1: return np.zeros_like(vs[0])
        return (vs[j + 1] - vs[j - 1]) / (ts[j + 1] - ts[j - 1])
    h = ts[i + 1] - ts[i]; t = min(1, max(0, (u - ts[i]) / h)); a, b = 2 * t**3 - 3 * t**2 + 1, t**3 - 2 * t**2 + t
    return a * vs[i] + b * h * tan(i) + (1 - a) * vs[i + 1] + (t**3 - t**2) * h * tan(i + 1)

HX, HY = HOME.x, HOME.y
CAMERA = [  # time, position, look-at
    (0.00, (0.9, -35.5, 1.9), (-0.2, 0, 5.4)), (0.09, (-1.6, -26.0, 2.0), (-1.6, 0, 5.0)), (0.18, (-5.6, -11.5, 2.4), (-6.0, 20, 3.4)), (0.26, (-6.2, 4.0, 2.8), (-5.4, 40, 3.0)),
    (0.34, (-6.4, 20.0, 6.2), (-4.0, 62, 1.6)), (0.44, (-4.6, 38.0, 14.0), (-3.4, 88, 0.4)), (0.54, (0.0, 57.0, 15.2), (-5.0, 106, 1.4)), (0.64, (4.6, 76.0, 9.4), (-3.4, 118, 2.4)),
    (0.73, (4.4, 91.0, 4.0), (3.4, 128, 3.2)), (0.82, (2.6, 107.0, 2.4), (2.4, 142, 3.6)), (0.91, (6.4, 121.0, 1.9), (2.4, 145, 3.8)), (1.00, (HX + 8.8, HY - 13.46, 1.46), (HX + 1.82, HY - 0.2, 4.03))]  # the last pose is solved to match the photo it dissolves into
CARPATH = [(0.0, (-6.3, -22, 0)), (0.10, (-6.3, -15, 0)), (0.18, (-6.3, 1, 0)), (0.26, (-6.3, 17, 0)), (0.33, (-6.4, 30, 0)), (0.375, (-7.6, 38.6, 0)), (0.41, (-14, 42.6, 0)), (0.47, (-31, 43.0, 0)), (0.505, (-39.0, 46.5, 0)), (0.53, (-41.2, 54, 0)), (0.76, (-41.2, 119, 0)), (0.785, (-39.6, 130.6, 0)), (0.805, (-33, 133.7, 0)), (0.845, (-13, 133.8, 0)), (0.88, (2, 133.8, 0)), (0.915, (16, 133.8, 0)), (0.95, (25, 133.8, 0)), (1.0, (27, 133.8, 0))]  # home: it crosses in front of us and pulls up just out of shot
cd = bpy.data.cameras.new("cam"); cd.lens = 24; cd.sensor_width = 36; cd.clip_end = 3000; cam = link(bpy.data.objects.new("cam", cd)); sc.camera = cam
smooth = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(min(1, max(0, (x - a) / (b - a))))

def pose(u):
    p = Vector(spline([(t, a) for t, a, _ in CAMERA], u)); q = Vector(spline([(t, b) for t, _, b in CAMERA], u)); cam.location = p
    cam.rotation_euler = (q - p).to_track_quat("-Z", "Y").to_euler(); k = smooth(0.80, 1, u); cd.shift_y = 0.017 * k; cd.lens = 24 + 10.07 * k
    a, b = Vector(spline(CARPATH, u)), Vector(spline(CARPATH, min(1, u + 0.004))); d = (b - a) if (b - a).length > 1e-3 else a - Vector(spline(CARPATH, u - 0.01))
    CAR.location = a; CAR.location.z = 0.012 * math.sin(u * 420); CAR.rotation_euler.z = math.atan2(d.y, d.x) - math.pi / 2
    # the evening passes: gold at the gate, dusk at the front door, when the home's own lamps take over
    d = smooth(0.45, 0.97, u); KEY.energy = 8.5 - 7.0 * d; FILL.energy = 1.7 - 1.28 * d; KEY.color = (1.0, 0.62 - 0.12 * d, 0.32 + 0.02 * d)
    DUSK.inputs[1].default_value = (1 - 0.45 * d, 1 - 0.47 * d, 1 - 0.22 * d)
    for e in HAZES: e.inputs[1].default_value = HAZE[1] * (1 - 0.5 * d)
    for o, base, sgn, side in LEAVES: o.rotation_euler.z = base + sgn * math.radians(84) * smooth(-0.02, 0.13, u) * (1 if side < 0 else 0.92)

r = sc.render; r.engine = "CYCLES"; cy_ = sc.cycles; cy_.device = "CPU"; cy_.samples = SPP; cy_.use_adaptive_sampling = True; cy_.adaptive_threshold = 0.08; cy_.use_denoising = True; cy_.denoiser = "OPENIMAGEDENOISE"
cy_.max_bounces = 4; cy_.diffuse_bounces = 2; cy_.glossy_bounces = 2; cy_.transmission_bounces = 2; cy_.use_light_tree = True; cy_.sample_clamp_indirect = 3; cy_.sample_clamp_direct = 12; cy_.caustics_reflective = cy_.caustics_refractive = False; cy_.seed = 3
r.resolution_x = r.resolution_y = SIZE; r.use_persistent_data = True; sc.view_settings.view_transform = "Khronos PBR Neutral"; sc.view_settings.exposure = float(arg("--exposure", "0.1"))
r.image_settings.file_format = "JPEG"; r.image_settings.quality = 95

if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True); f = arg("--frames", f"0:{TOTAL}:1"); frames = list(range(*map(int, f.split(":")))) if ":" in f else [int(x) for x in f.split(",")]
    print("objects", len(bpy.data.objects), flush=True)
    order = [k for step in (16, 8, 4, 2, 1) for k in frames[::step]]      # coarse pass first, so the whole shot can be reviewed early
    for k in dict.fromkeys(order):
        path = os.path.abspath(f"{OUT}/f{k:03d}.jpg")
        if os.path.exists(path): continue
        t = time.time(); pose(k / (TOTAL - 1)); r.filepath = path; bpy.ops.render.render(write_still=True); print("FRAME", k, round(time.time() - t, 1), flush=True)
