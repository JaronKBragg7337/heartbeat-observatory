# Ashgrove roofs: the two roof pictures, made here (nothing downloaded).
#
#   roof_shingle.jpg  1024 x 512, covers 4 m x 2 m of roof: ten courses of laminated asphalt shingles.
#                     Real little slabs with thickness are laid out in Blender and photographed straight
#                     down by Cycles (GPU) under a soft sky with a low sun from up the slope, so the
#                     butt-edge shadows and the tab relief are real light, baked into the picture.
#                     The layout repeats exactly at 4 m along the eave and 2 m up the slope, so the picture tiles.
#   roof_metal.jpg    256 x 256, painted standing-seam pan: faint streaks down the slope. Made with
#                     numbers only (the seams themselves are real geometry in the .glb).
#
# Both are near-white on purpose: the roof colour comes from the vertex colours in the .glb.
import bpy, os, math, random
import numpy as np

def _gpu(scene):
    scene.render.engine = "CYCLES"
    try:
        prefs = bpy.context.preferences.addons["cycles"].preferences
        for kind in ("OPTIX", "CUDA"):
            try:
                prefs.compute_device_type = kind
                prefs.get_devices()
                on = 0
                for d in prefs.devices:
                    d.use = d.type == kind
                    on += d.use
                if on:
                    scene.cycles.device = "GPU"
                    print("cycles on GPU:", kind)
                    return
            except Exception:
                pass
    except Exception as e:
        print("cycles GPU not set:", e)
    print("cycles on CPU")

def shingle(path, work, tile=2.0, size=512, courses=10, seed=11, tile_u=None):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    _gpu(scene)
    rnd = random.Random(seed)
    e = tile / courses
    tu = tile_u or tile                                   # width of the picture in metres (the height is `tile`)
    size_u = int(round(size * tu / tile))
    verts, polys, cols = [], [], []

    def slab(x0, x1, y0, y1, zb0, zb1, zt0, zt1, c, xin=0.0):
        """A wedge: thick at the butt (y0, down-slope), thin at the top. xin narrows the butt a little."""
        b = len(verts)
        verts.extend([(x0 + xin, y0, zb0), (x1 - xin, y0, zb0), (x1, y1, zb1), (x0, y1, zb1),
                      (x0 + xin, y0, zt0), (x1 - xin, y0, zt0), (x1, y1, zt1), (x0, y1, zt1)])
        for q in ((4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (3, 0, 4, 7), (2, 3, 7, 6)):
            polys.append(tuple(b + i for i in q))
            cols.extend([c] * 4)

    def tone():
        v = rnd.choice([0.94, 0.96, 0.975, 0.99, 1.0]) + rnd.uniform(-0.012, 0.012)   # close tones: the relief does the work, not a checkerboard
        w = rnd.uniform(-0.015, 0.015)                    # a little warm / cool, like blended granules
        return (v * (1 + w), v, v * (1 - w), 1.0)

    # one period of courses, then the same again above, below and to both sides
    rows = []
    for k in range(courses):
        tabs = []; x = rnd.uniform(0, 0.2)
        while x < tu - 0.04:
            wd = rnd.uniform(0.16, 0.38)
            gap = rnd.uniform(0.07, 0.22)
            if x + wd > tu - 0.02: break
            tabs.append((x, x + wd, rnd.uniform(-0.007, 0.007), tone()))
            x += wd + gap
        rows.append((tone(), tabs))
    for k in range(-2, courses + 3):
        base_c, tabs = rows[k % courses]
        y0 = k * e
        bc = tuple(c * 0.95 for c in base_c[:3]) + (1.0,)          # the under-layer shows darker between the tabs
        slab(-tu, 2 * tu, y0, y0 + e * 1.35, 0.0, 0.0, 0.011, 0.001, bc)
        for (xa, xb, dy, c) in tabs:
            for ox in (-tu, 0, tu):
                slab(xa + ox, xb + ox, y0 + dy, y0 + e * 1.02, 0.0, 0.0, 0.026, 0.010, c, xin=0.006)
    # each course sits on the one below: lift course k by a hair so the lap is real
    me = bpy.data.meshes.new("shingles"); me.from_pydata(verts, [], polys); me.update()
    ca = me.color_attributes.new("Col", "FLOAT_COLOR", "CORNER")
    for i, c in enumerate(cols): ca.data[i].color = c
    ob = bpy.data.objects.new("shingles", me); scene.collection.objects.link(ob)

    mat = bpy.data.materials.new("granules"); mat.use_nodes = True
    nt = mat.node_tree; nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial"); bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    att = nt.nodes.new("ShaderNodeAttribute"); att.attribute_name = "Col"
    n1 = nt.nodes.new("ShaderNodeTexNoise"); n1.inputs["Scale"].default_value = 95.0; n1.inputs["Detail"].default_value = 2.0
    n2 = nt.nodes.new("ShaderNodeTexNoise"); n2.inputs["Scale"].default_value = 260.0
    geo = nt.nodes.new("ShaderNodeNewGeometry")
    for n in (n1, n2): nt.links.new(geo.outputs["Position"], n.inputs["Vector"])
    ramp = nt.nodes.new("ShaderNodeMapRange")
    ramp.inputs["From Min"].default_value = 0.30; ramp.inputs["From Max"].default_value = 0.70
    ramp.inputs["To Min"].default_value = 0.66; ramp.inputs["To Max"].default_value = 1.12
    nt.links.new(n1.outputs["Fac"], ramp.inputs["Value"])
    ramp2 = nt.nodes.new("ShaderNodeMapRange")
    ramp2.inputs["From Min"].default_value = 0.25; ramp2.inputs["From Max"].default_value = 0.75
    ramp2.inputs["To Min"].default_value = 0.80; ramp2.inputs["To Max"].default_value = 1.12
    nt.links.new(n2.outputs["Fac"], ramp2.inputs["Value"])
    m1 = nt.nodes.new("ShaderNodeMath"); m1.operation = "MULTIPLY"
    nt.links.new(ramp.outputs["Result"], m1.inputs[0]); nt.links.new(ramp2.outputs["Result"], m1.inputs[1])
    mixc = nt.nodes.new("ShaderNodeVectorMath"); mixc.operation = "SCALE"
    nt.links.new(att.outputs["Color"], mixc.inputs[0]); nt.links.new(m1.outputs["Value"], mixc.inputs["Scale"])
    nt.links.new(mixc.outputs["Vector"], bsdf.inputs["Base Color"])
    bsdf.inputs["Roughness"].default_value = 0.95
    bump = nt.nodes.new("ShaderNodeBump"); bump.inputs["Strength"].default_value = 0.35; bump.inputs["Distance"].default_value = 0.002
    nt.links.new(n1.outputs["Fac"], bump.inputs["Height"]); nt.links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    me.materials.append(mat)

    world = bpy.data.worlds.new("sky"); scene.world = world; world.use_nodes = True
    bg = world.node_tree.nodes["Background"]; bg.inputs["Color"].default_value = (1, 1, 1, 1); bg.inputs["Strength"].default_value = 0.30
    sun = bpy.data.lights.new("sun", "SUN"); sun.energy = 1.0; sun.angle = math.radians(10)
    so = bpy.data.objects.new("sun", sun); scene.collection.objects.link(so)
    # light travels down the slope (toward -y) and a little sideways, 38 degrees above the roof plane
    d = (0.20, -0.84, -0.50)
    from mathutils import Vector
    so.rotation_euler = Vector(d).to_track_quat("-Z", "Y").to_euler()
    cam = bpy.data.cameras.new("cam"); cam.type = "ORTHO"; cam.ortho_scale = max(tu, tile)
    co = bpy.data.objects.new("cam", cam); co.location = (tu / 2, tile / 2, 3.0); scene.collection.objects.link(co)
    scene.camera = co
    scene.render.resolution_x = size_u; scene.render.resolution_y = size
    scene.render.resolution_percentage = 100
    scene.cycles.samples = 160
    scene.cycles.use_denoising = True
    scene.render.film_transparent = False
    scene.view_settings.view_transform = "Standard"
    try: scene.view_settings.look = "None"
    except Exception: pass
    scene.render.image_settings.file_format = "PNG"
    raw = os.path.join(work, "roof_shingle_raw.png")
    scene.render.filepath = raw
    bpy.ops.render.render(write_still=True)

    img = bpy.data.images.load(raw)
    px = np.array(img.pixels[:], dtype=np.float32).reshape(size, size_u, 4)
    rgb = px[:, :, :3]
    mean = float(rgb.mean())
    target = 0.74
    rgb = np.clip(rgb * (target / mean), 0, 1)
    # keep the contrast of the relief but stop the darkest slots going to black
    rgb = np.clip(0.06 + rgb * 0.94, 0, 1)
    px[:, :, :3] = rgb; px[:, :, 3] = 1
    out_img = bpy.data.images.new("roof_shingle", size_u, size, alpha=False)
    out_img.pixels = px.reshape(-1).tolist()
    out_img.filepath_raw = path; out_img.file_format = "JPEG"
    try:
        out_img.save(quality=85)
    except TypeError:
        scene.render.image_settings.file_format = "JPEG"; scene.render.image_settings.quality = 85
        out_img.save_render(path, scene=scene)
    print("wrote %s  (render mean %.3f -> %.2f)  %.0f KB" % (path, mean, target, os.path.getsize(path) / 1024))

def metal(path, size=256, seed=5):
    rs = np.random.RandomState(seed)
    def periodic(n, octaves):
        x = np.arange(n) / n * math.tau
        out = np.zeros(n, dtype=np.float32)
        for k in octaves:
            out += rs.uniform(-1, 1) * np.sin(k * x + rs.uniform(0, math.tau)) / math.sqrt(k)
        return out
    streak = periodic(size, [3, 5, 8, 13, 21, 34, 55])          # across the slope: runs of rain and chalking
    along = periodic(size, [1, 2, 3])                           # up the slope: a slow fade
    img = np.zeros((size, size, 3), dtype=np.float32)
    v = 0.80 + 0.030 * streak[None, :] + 0.022 * along[:, None]
    v = v + rs.normal(0, 0.010, (size, size))
    img[:, :, 0] = v * 0.995; img[:, :, 1] = v; img[:, :, 2] = v * 1.01
    px = np.ones((size, size, 4), dtype=np.float32); px[:, :, :3] = np.clip(img, 0, 1)
    out_img = bpy.data.images.new("roof_metal", size, size, alpha=False)
    out_img.pixels = px.reshape(-1).tolist()
    out_img.filepath_raw = path; out_img.file_format = "JPEG"
    try:
        out_img.save(quality=90)
    except TypeError:
        out_img.save()
    print("wrote %s  %.0f KB" % (path, os.path.getsize(path) / 1024))

def metal_seam(path, w=512, h=256, seed=5, pans=4):
    """roof_metal_seam.jpg, 512 x 256, covers 2 m x 2 m of roof: the same painted pan as roof_metal.jpg with the
    standing seams drawn in, one every 0.5 m (a lit rib, its shadow beside it, a faint dip each side). Part 2
    (the town): real ribs are long strips a few centimetres wide, and with anti-aliasing on every pixel such a
    strip touches is shaded twice; near a farmhouse they cost about half a millisecond a frame. Drawn in the
    picture they cost nothing. (Part 1's Studio keeps roof_metal.jpg and its real ribs.)"""
    rs = np.random.RandomState(seed)
    def periodic(n, octaves):
        x = np.arange(n) / n * math.tau
        out = np.zeros(n, dtype=np.float32)
        for k in octaves:
            out += rs.uniform(-1, 1) * np.sin(k * x + rs.uniform(0, math.tau)) / math.sqrt(k)
        return out
    streak = periodic(w, [3, 5, 8, 13, 21, 34, 55])
    along = periodic(h, [1, 2, 3])
    v = 0.80 + 0.030 * streak[None, :] + 0.022 * along[:, None]
    v = v + rs.normal(0, 0.010, (h, w))
    step = w // pans
    for k in range(pans):
        c = step // 2 + k * step                               # seams sit mid-way between the picture's quarter lines
        for dx, m in ((-6, 0.96), (-5, 0.93), (-4, 1.12), (-3, 1.20), (-2, 1.20), (-1, 1.15), (0, 0.52), (1, 0.46), (2, 0.50), (3, 0.60), (4, 0.72), (5, 0.84), (6, 0.92), (7, 0.97)):
            v[:, (c + dx) % w] *= m
    img = np.zeros((h, w, 3), dtype=np.float32)
    img[:, :, 0] = v * 0.995; img[:, :, 1] = v; img[:, :, 2] = v * 1.01
    px = np.ones((h, w, 4), dtype=np.float32); px[:, :, :3] = np.clip(img, 0, 1)
    out_img = bpy.data.images.new("roof_metal_seam", w, h, alpha=False)
    out_img.pixels = px.reshape(-1).tolist()
    out_img.filepath_raw = path; out_img.file_format = "JPEG"
    try:
        out_img.save(quality=90)
    except TypeError:
        out_img.save()
    print("wrote %s  %.0f KB" % (path, os.path.getsize(path) / 1024))

def membrane(path, size=256, seed=9):
    """roof_membrane.jpg, 256 x 256, covers 2 m x 2 m of flat roof: a granule-surfaced cap sheet laid in
    1 m rolls, with the lap lines, a little mottling and scuffing. Made with numbers only. Near-white on
    purpose, like the other two: the colour comes from the vertex colours in the .glb. Part 2 (the town)."""
    rs = np.random.RandomState(seed)
    yy, xx = np.mgrid[0:size, 0:size].astype(np.float32) / size * math.tau
    v = np.full((size, size), 0.80, dtype=np.float32)
    for kx, ky, a in ((1, 1, 0.022), (2, 1, 0.016), (1, 3, 0.014), (3, 2, 0.012), (5, 4, 0.008)):      # slow mottling, periodic
        v += a * np.sin(kx * xx + rs.uniform(0, math.tau)) * np.sin(ky * yy + rs.uniform(0, math.tau))
    v += rs.normal(0, 0.030, (size, size)).astype(np.float32)                                          # granules
    lap = size // 2                                                                                    # a lap every metre
    for r0 in (0, lap):
        j = int(rs.randint(-2, 3))
        v[(r0 + j) % size, :] *= 0.80; v[(r0 + j + 1) % size, :] *= 0.88                               # the shadow under the lap
        v[(r0 + j - 1) % size, :] *= 1.05                                                              # the lifted edge
        v[(r0 + j + 2) % size, :] *= 0.95
    end = int(size * 0.37)                                                                             # one end lap in each roll, staggered
    v[2:lap - 2, end] *= 0.84; v[2:lap - 2, end + 1] *= 1.04
    end2 = int(size * 0.81)
    v[lap + 2:size - 2, end2] *= 0.84; v[lap + 2:size - 2, end2 + 1] *= 1.04
    img = np.zeros((size, size, 3), dtype=np.float32)
    img[:, :, 0] = v * 1.005; img[:, :, 1] = v; img[:, :, 2] = v * 0.99
    px = np.ones((size, size, 4), dtype=np.float32); px[:, :, :3] = np.clip(img, 0, 1)
    out_img = bpy.data.images.new("roof_membrane", size, size, alpha=False)
    out_img.pixels = px.reshape(-1).tolist()
    out_img.filepath_raw = path; out_img.file_format = "JPEG"
    try:
        out_img.save(quality=88)
    except TypeError:
        out_img.save()
    print("wrote %s  %.0f KB" % (path, os.path.getsize(path) / 1024))

def make_all(root, work, tile, tile_u=None):
    shingle(os.path.join(root, "roof_shingle.jpg"), work, tile, tile_u=tile_u)
    metal(os.path.join(root, "roof_metal.jpg"))
