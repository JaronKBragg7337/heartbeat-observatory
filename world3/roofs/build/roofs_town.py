# Ashgrove roofs, part 2: the 49 town buildings (world3/town). Built in Blender (no window), one small .glb.
#
#   blender -b --factory-startup --python world3/roofs/build/roofs_town.py -- <work dir> [tex]
#
#   <work dir>  scratch folder (not in git): gets roofs_town.blend to look at
#   tex         also re-make the flat-roof membrane picture (numbers only, a second)
#
# Reads  world3/roofs/town.params.json        (made by town_params.mjs from the town generator itself)
#        world3/roofs/town.growth.json        (made by growth_params.mjs: the houses the town grows later)
# Writes world3/roofs/ashgrove_town_roofs.glb (+ roof_membrane.jpg, roof_metal_seam.jpg with `tex`)
#
# This file is the town half of roofs.py (part 1, the east-side row) and uses it as its toolbox: the same
# face soup, the same per-vertex sky-light gather, the same .glb writer, the same two roof pictures.
# What is new here is the town's roof kinds: gable, hip, shed, flat with a parapet, the barn's gambrel,
# and the small roofs that hang off a building (porch, door hood, portico, spire, the A-frame's skirts).
#
# Every roof keeps the exact top planes the town's coded roof had (same eave lines, same ridge), so the
# town's own gable walls, chimneys and steeples still meet it and the building inspector's roof numbers
# cannot move. Around those planes it gets what a real roof has: an edge you can see the thickness of,
# fascia and barge boards, boxed soffits, ridge and hip caps, gutters and downspouts, vents, flashing.
#
# Phone budget: about 150 to 450 triangles a roof (part 1 spent 4,500), no normals and short uv in the file.
# What costs on the phone is EDGES on screen, not triangles (4x anti-aliasing; see CELL below and the README's Cost section).
# Authoring is in each building's own frame (x along the front, z back from the front wall, y up);
# roofs.XF moves every face to its place in the town.
import bpy, sys, os, json, math, random, time
from mathutils import Vector, noise

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import roofs as R

face, prism, mul, mix = R.face, R.prism, R.mul, R.mix
V = Vector
ROOT, WORK = R.ROOT, R.WORK
PARAMS = json.load(open(os.path.join(ROOT, "town.params.json"), encoding="utf8"))
_g = os.path.join(ROOT, "town.growth.json")                 # the houses the town grows later (growth_params.mjs), roofed ahead of time
GROWTH = json.load(open(_g, encoding="utf8"))["buildings"] if os.path.exists(_g) else []
TILE, TILE_U = R.TILE, R.TILE_U
DORMER_TONE = 0.90   # a dormer's little roof against the big slope it stands on: a touch quieter, so from high up it reads as part of the roof
OUT = os.path.join(ROOT, "ashgrove_town_roofs.glb")

LIP = 0.03      # the roofing runs this far past the fascia / barge board
EDGE = 0.035    # thickness of the roofing you see at its edge
FD = 0.215      # fascia and barge boards hang this far below the roof top
BT = 0.025      # board thickness
SOFD = 0.19     # the boxed soffit sits this far under the wall top
FILM = 0.03     # the wall shade floats this far off the wall
CELL = 9.0      # metres between the roofing grid's corners (weathering and light live on the corners). Part 1 used 0.45.
                # Why so coarse: the page draws with 4x anti-aliasing, and every pixel a triangle EDGE crosses is shaded
                # once for each triangle that touches it. A 2.6 m grid cost 0.7 ms a frame from high over the town
                # (burst.mjs; with anti-aliasing off it cost nothing). So: few, big triangles; a slope is 2 or 3 cells
                # wide with one extra row at the eave for the damp band. The shingle picture carries the fine detail.
# Standing seams: the town's metal roofs carry them in their picture (roof_metal_seam.jpg, one every 0.5 m), not as
# real ribs: 60 ribs in view cost about half a millisecond a frame (edges again). roof_plane can still make real ones (seams=).
FLAT_CELL = 4.0 # flat roofs keep a finer grid: the dirt along the parapet and the ponding at the scuppers live on it
SUN = V((0.42, 0.72, 0.55)).normalized()            # the town's daytime sun (town/render/main.js)
SUN_AWAY = V((-0.42, 0.0, -0.55)).normalized()      # the side of a roof it never reaches

def lerp(a, b, t): return a + (b - a) * t
def to(where, small=False):
    """Which town mesh the next faces go into. small: a thing standing on a roof; it does not smear shade over the coarse roofing grid."""
    R.TO[0] = where; R.DETAIL[0] = where == "dt" or small

def town_roof_colour(t, kind):
    """The town's roof tints were tuned for its old near-black shingle picture. Keep the hue, set a
    real roof value, the same range the east row uses, so the town reads as one place.
    (Shingle: the east row's roofs sit at 0.41 to 0.43 and are nearly grey. The town's darkest tint, the
    blue slate on the Tudors and Colonials, was 0.376 and read navy next to them; now 0.42 to 0.48, hue halved.)"""
    m = max(t); hue = [c / m for c in t]; lum = sum(t) / 3
    if kind == "membrane": v, k = 0.47 + 0.22 * (lum - 0.52), 0.30
    elif kind == "metal":  v, k = 0.45 + 0.45 * (lum - 0.52), 0.85
    else:                  v, k = 0.445 + 0.30 * (lum - 0.52), 0.50
    return [(1 + (h - 1) * k) * v for h in hue]

# ----------------------------------------------------------------------------------------------
# pieces
# ----------------------------------------------------------------------------------------------
def obox(o, ax, ay, i0, i1, j0, j1, k0, k1, mat, col, skip="", wfn=None, uvfn=None):
    """A box on a level frame: o + ax*i + ay*j, k = height. skip: -i +i -j +j -k +k."""
    o = V(o); ax = V(ax); ay = V(ay)
    c = [[[o + ax * i + ay * j + V((0, k, 0)) for k in (k0, k1)] for j in (j0, j1)] for i in (i0, i1)]
    prism(c, mat, col, skip, wfn, uvfn)

def pipe(cx, cz, y0, y1, r0, r1, seg, mat, col, cap=True):
    """Upright round thing with flat sides (no normals go into the town file)."""
    for i in range(seg):
        a0, a1 = i / seg * math.tau, (i + 1) / seg * math.tau
        q = [(cx + math.cos(a0) * r0, y0, cz + math.sin(a0) * r0), (cx + math.cos(a0) * r1, y1, cz + math.sin(a0) * r1),
             (cx + math.cos(a1) * r1, y1, cz + math.sin(a1) * r1), (cx + math.cos(a1) * r0, y0, cz + math.sin(a1) * r0)]
        face(q, mat, col, hint=(math.cos((a0 + a1) / 2), 0.0, math.sin((a0 + a1) / 2)))
        if cap: face([(cx, y1, cz), q[1], q[2]], mat, col, hint=(0, 1, 0))

class Ctx:
    """What every piece of one building needs to know."""
    def __init__(self, B):
        self.B = B
        self.rnd = random.Random("town" + B["id"])
        self.seed = self.rnd.random() * 40
        self.u_off = self.rnd.random()
        self.kind = B["kind"]; self.metal = self.kind == "metal"
        self.RM = {"shingle": "roofShingle", "metal": "roofMetalSeam", "membrane": "roofMembrane"}[self.kind]
        self.TU = TILE_U if self.kind == "shingle" else TILE
        self.rc = town_roof_colour(B["roofTint"], self.kind)
        self.trim = B["trim"]
        light = sum(self.trim) / 3 > 0.55
        self.soffit = mul(mix(self.trim, [0.9, 0.9, 0.87], 0.35), 0.96) if light else [0.82, 0.82, 0.78]
        self.gutter = mul(self.trim, 0.97) if light else mul(self.trim, 1.12)
        self.edge = mul(self.rc, 0.78)
        c, s = B["c"], B["s"]
        self.away = lambda n: max(0.0, V((c * n.x + s * n.z, 0.0, -s * n.x + c * n.z)).dot(SUN_AWAY))
        # The town's shader has a strong sun and a thin sky: a steep slope turned from the sun (the chapel,
        # the A-frames) went near black. Under a real sky it is plainly a roof, so those planes are lifted.
        self.fill = lambda n: 1 + 0.70 * max(0.0, min(1.0, (0.25 - V((c * n.x + s * n.z, n.y, -s * n.x + c * n.z)).dot(SUN)) / 0.35))

    def weather(self, n):
        """Colour multiplier for a point on the roofing: u along the eave, t = 0 at the top, 1 at the eave."""
        seed, metal = self.seed, self.metal
        green = 0.0 if metal else 0.07 * self.away(n)
        def f(P, u, t):
            big = noise.noise(V((P.x * 0.35 + seed, P.y * 0.45, P.z * 0.35)))
            mid = noise.noise(V((P.x * 1.1 + seed, P.y * 1.3 + 5.0, P.z * 1.1)))
            streak = max(0.0, noise.noise(V((u * 0.8 + seed, 0.5, n.x * 3.0 + n.z * 7.0)))) * t
            m = 1.0 + 0.04 * big + 0.02 * mid - 0.11 * streak
            m *= 1.05 - 0.05 * t
            m *= 1 - 0.13 * max(0.0, (t - 0.86) / 0.14)
            g = green * max(0.0, mid * 0.5 + 0.5) * (0.35 + 0.65 * t)
            if metal: m = 1 + (m - 1) * 0.6
            return (m * (1 - g * 0.8), m * (1 + g * 0.5), m * (1 - g * 1.2))
        return f

def roof_plane(C, e0, e1, r0, r1, cell=CELL, tone=1.0, seams=None, band=False, wfn=None, small=False):
    """One plane of roofing: eave e0 -> e1, top r0 -> r1 (r0 == r1 for a triangle). A welded grid, so the
    weathering and the light are smooth across it. Returns the plane's own frame for things that sit on it.
    small: a little roof standing on a bigger one (dormer, ventilator, spire): it throws no shade smear on the big grid."""
    to("rf", small)
    e0, e1, r0, r1 = V(e0), V(e1), V(r0), V(r1)
    udir = (e1 - e0).normalized()
    dv = r0 - e0
    sdir = (dv - udir * dv.dot(udir)).normalized()
    n = udir.cross(sdir)
    if n.y < 0: n = -n
    L = dv.dot(sdir); W = (e1 - e0).length
    tri = (r1 - r0).length < 1e-6
    cols = max(1, round(W / cell))
    if band and L > 1.2:                                     # one extra row near the eave for the damp dark band (off by default: see CELL)
        nr = max(1, round(L * 0.88 / cell))
        ts = [0.0, 0.12] + [0.12 + 0.88 * (k_ + 1) / nr for k_ in range(nr)]
    else:
        nr = max(1, round(L / cell))
        ts = [k_ / nr for k_ in range(nr + 1)]
    wf = wfn or C.weather(n)
    tone *= C.fill(n)
    def vert(i, j):
        t = ts[j]
        P = lerp(lerp(e0, r0, t), lerp(e1, r1, t), i / cols)
        rel = P - e0
        u = rel.dot(udir); s = rel.dot(sdir)
        col = tuple(c * m * tone for c, m in zip(C.rc, wf(P, u, 1 - s / L)))
        return P, (u / C.TU + C.u_off, s / TILE), col
    for j in range(len(ts) - 1):
        for i in range(cols):
            a, b, c_, d_ = vert(i, j), vert(i + 1, j), vert(i + 1, j + 1), vert(i, j + 1)
            if tri and j == len(ts) - 2:
                face([a[0], b[0], c_[0]], C.RM, [a[2], b[2], c_[2]], uv=[a[1], b[1], c_[1]], hint=n, weld=True)
            else:
                face([a[0], b[0], c_[0], d_[0]], C.RM, [a[2], b[2], c_[2], d_[2]], uv=[a[1], b[1], c_[1], d_[1]], hint=n, weld=True)
            R.FACES[-1]["soft"] = True
    pl = dict(e0=e0, e1=e1, r0=r0, r1=r1, udir=udir, sdir=sdir, n=n, L=L, W=W, mid=(e0 + e1 + r0 + r1) / 4)
    pl["at"] = lambda u, s, h=0.0: e0 + udir * u + sdir * s + n * h
    if seams:                                               # standing seams: a real rib every `seams` metres
        k = int((W - 0.2) // seams); start = (W - k * seams) / 2
        rib = mul(C.rc, 1.05 * C.fill(n))
        to("dt")                                            # ribs are slivers: near buildings only (and they must not black out the grid corner under them)
        for i in range(k + 1):
            f_ = (start + i * seams) / W
            a = lerp(e0, e1, f_) + sdir * 0.01; b = lerp(r0, r1, f_) - sdir * 0.02
            for sg in (-1, 1):
                face([a + udir * sg * 0.014, b + udir * sg * 0.014, b + n * 0.042, a + n * 0.042], C.RM, rib,
                     uv=[(0.5, 0.1), (0.5, 0.3), (0.52, 0.3), (0.52, 0.1)], hint=n * 0.3 + udir * sg)
    return pl

def edge_face(C, a, b, drop, hint, tone=1.0):
    """The thickness of the roofing at an eave or a rake: a strip `drop` tall under the line a -> b.
    Long and a few centimetres tall: a sliver. Slivers cost a phone more than their triangle count says
    (every pixel they graze is shaded again), and past 70 m they are thinner than a pixel, so all of the
    town roofs' slivers go into the chunk's detail mesh, which is drawn near buildings only."""
    to("dt")
    a, b = V(a), V(b)
    dn = V((0, -drop, 0))
    face([a, b, b + dn, a + dn], C.RM, mul(C.edge, tone), uv=[(0.1, 0.02), (0.3, 0.02), (0.3, 0.03), (0.1, 0.03)], hint=hint)

def cap_line(C, A, B, pl1, pl2, width=0.15, rise=0.028, tone=0.93):
    """A ridge or hip cap along A -> B where two planes meet: raised in the middle, lying down onto both
    planes. With the shingle picture turned a quarter, its courses become the lapped cap pieces."""
    to("dt")                                                # a cap is a long strip 15 cm wide: near buildings only, like every other strip
    A, B = V(A), V(B)
    axis = (B - A).normalized(); Ln = (B - A).length
    up = (pl1["n"] + pl2["n"]).normalized()
    for pl in (pl1, pl2):
        col = mul(C.rc, tone * C.fill(pl["n"]))
        wdir = axis.cross(pl["n"]).normalized()
        if wdir.dot(pl["mid"] - (A + B) / 2) < 0: wdir = -wdir
        q = [A + up * rise, B + up * rise, B + wdir * width + pl["n"] * 0.008, A + wdir * width + pl["n"] * 0.008]
        if C.metal: uv = [(0.5, 0.0), (0.5, Ln * 0.2), (0.53, Ln * 0.2), (0.53, 0.0)]
        else:       uv = [(0.31, 0.0), (0.31, Ln / TILE), (0.34, Ln / TILE), (0.34, 0.0)]
        wf = C.weather(pl["n"])
        cs = [tuple(c * m for c, m in zip(col, wf(p, 0.0, 0.0))) for p in q]
        face(q, C.RM, cs, uv=uv, hint=pl["n"])

def eave_run(C, a0, a1, out, w0, w1, gutter=True, down=None, back=None, ext=BT, soffit=True):
    """Everything under one straight eave. a0 -> a1 is the roof's edge line at wall-top height, `out` points
    away from the building, w0 / w1 are the wall corners the soffit runs back to (x, z)."""
    a0, a1, out = V(a0), V(a1), V(out)
    along = (a1 - a0).normalized(); H = a0.y
    f0, f1 = a0 - along * ext, a1 + along * ext
    Y = lambda p, y: V((p.x, y, p.z))
    trim = C.trim
    to("b")
    gr = R.grime(H - FD, H - 0.04, 0.14, C.seed)
    face([Y(f0, H - 0.04), Y(f1, H - 0.04), Y(f1, H - FD), Y(f0, H - FD)], "paint", trim, hint=out, wfn=gr)             # fascia
    if soffit:                                              # (no faces for the board's 2.5 cm underside: thinner than a pixel, and edges cost)
        to("b")
        face([Y(a0 - out * BT, H - SOFD), Y(a1 - out * BT, H - SOFD), V((w1[0], H - SOFD, w1[1])), V((w0[0], H - SOFD, w0[1]))],
             "paint", C.soffit, hint=(0, -1, 0))
    if not gutter: return
    to("dt")
    g = C.gutter; yt, yb = H - 0.055, H - 0.165
    gw = R.grime(yb, yt, 0.10, C.seed + 3)
    face([Y(f0 + out * 0.085, yb), Y(f1 + out * 0.085, yb), Y(f1 + out * 0.118, yt), Y(f0 + out * 0.118, yt)], "paint", g, hint=out, wfn=gw)
    face([Y(f0, yb), Y(f1, yb), Y(f1 + out * 0.085, yb), Y(f0 + out * 0.085, yb)], "paint", mul(g, 0.85), hint=(0, -1, 0))
    face([Y(f0 + out * 0.008, yt - 0.03), Y(f1 + out * 0.008, yt - 0.03), Y(f1 + out * 0.112, yt - 0.03), Y(f0 + out * 0.112, yt - 0.03)],
         "paint", mul(g, 0.5), hint=(0, 1, 0))                                                                               # inside the trough
    for p, dr in ((f0, -1), (f1, 1)):
        face([Y(p, yb), Y(p + out * 0.085, yb), Y(p + out * 0.118, yt), Y(p, yt)], "paint", g, hint=along * dr)
    if down is not None:
        downspout(C, a0 + along * down, along, out, back, yb)

def downspout(C, q, along, out, back, yb, ybot=0.36):
    """From the gutter (or a conductor head) at q on the eave line: an outlet, the offset back to the wall
    `back` metres behind, the long drop, a kick-out at the ground, two straps."""
    to("dt")
    dc = mul(C.gutter, 0.97)
    o = V((q.x, 0, q.z)) - out * back                         # the wall face under q, at the ground
    J0, J1 = 0.055, 0.110                                     # clear of the foundation, which stands 5 cm proud
    dw = R.speckle(0.05, 1.5, C.seed)
    ye = yb - 0.52                                            # where the offset reaches the wall
    P = lambda i, j, k: o + along * i + out * j + V((0, k, 0))
    obox(o, along, out, 0.0, 0.07, back + 0.03, back + 0.085, yb - 0.10, yb, "paint", dc, skip="+k", wfn=dw)          # outlet
    c = [[[P(i, J0, ye), P(i, J1, ye + 0.055)], [P(i, back + 0.03, yb - 0.13), P(i, back + 0.085, yb - 0.075)]] for i in (0.0, 0.07)]
    prism(c, "paint", dc, skip="-j+j", wfn=dw)                                                                         # the offset
    obox(o, along, out, 0.0, 0.07, J0, J1, ybot, ye + 0.03, "paint", dc, skip="+k-k-j", wfn=R.grime(0.2, 1.6, 0.14, C.seed))   # the drop
    c = [[[P(i, J0, ybot), P(i, J1, ybot)], [P(i, 0.27, 0.10), P(i, 0.295, 0.155)]] for i in (0.0, 0.07)]
    prism(c, "paint", mul(dc, 0.9), skip="-j", wfn=dw)                                                                 # the kick-out
    for ys in ([1.25, 3.0] if ye > 3.6 else [1.25]):
        obox(o, along, out, -0.012, 0.082, 0.0, J1 + 0.008, ys, ys + 0.035, "metal", [0.72, 0.72, 0.72], skip="-j")

def film(C, p0, p1, outn, yt0, yt1, ybot):
    """The soft shade the roof throws on one wall: a film just off the wall, darkest under the eave.
    p0 -> p1 along the wall (x, z), yt0 / yt1 the height it starts from at each end."""
    to("b")
    p0, p1, outn = V((p0[0], 0, p0[1])), V((p1[0], 0, p1[1])), V(outn)
    Ln = (p1 - p0).length
    n = max(1, round(Ln / 6.0))                             # few, big triangles (see CELL): the shade is a smooth ramp anyway
    rows = (0.0, 0.60)
    def pt(i, r):
        f_ = i / n
        base = lerp(p0, p1, f_) + outn * FILM
        return V((base.x, max(ybot, lerp(yt0, yt1, f_) - rows[r]), base.z))
    for i in range(n):
        for r in range(len(rows) - 1):
            a, b, c_, d_ = pt(i, r + 1), pt(i + 1, r + 1), pt(i + 1, r), pt(i, r)
            if (d_.y - a.y) < 0.02 and (c_.y - b.y) < 0.02: continue
            for tri_ in ((a, b, c_), (a, c_, d_)):
                face(list(tri_), "wallShade", [1, 1, 1], hint=outn, weld=True)

def occl_box(x0, x1, y0, y1, z0, z1, a):
    """Something that only blocks and bounces light (the walls)."""
    xf = R.XF[0]
    c = [xf(V(p)) for p in ((x0, y0, z0), (x1, y0, z0), (x1, y0, z1), (x0, y0, z1), (x0, y1, z0), (x1, y1, z0), (x1, y1, z1), (x0, y1, z1))]
    for q_ in ((4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)):
        R.OCCL.append(([c[i] for i in q_], a, False))
def occl_poly(pts, a):
    xf = R.XF[0]
    R.OCCL.append(([xf(V(p)) for p in pts], a, False))

def pipe_vent(C, pl, u, s):
    """A plumbing vent through the roofing: a boot and a short white pipe."""
    to("dt")
    P = pl["at"](u, s)
    boot = [0.40, 0.41, 0.43]
    pipe(P.x, P.z, P.y - 0.10, P.y + 0.14, 0.13, 0.055, 6, "metal", boot, cap=False)
    pipe(P.x, P.z, P.y + 0.05, P.y + 0.42, 0.045, 0.045, 5, "paint", [0.86, 0.86, 0.84], cap=True)

def box_vent(C, pl, u, s):
    """A slant-back box vent: low up-slope, tall down-slope, a dark mouth on the down-slope face."""
    to("dt")
    at = pl["at"]; galv = [0.60, 0.61, 0.62]
    c = [[[at(u + i, s, -0.01), at(u + i, s, 0.15)], [at(u + i, s + 0.38, -0.01), at(u + i, s + 0.38, 0.035)]] for i in (0.0, 0.38)]
    prism(c, "metal", galv, skip="-k")
    face([at(u + 0.03, s - 0.003, 0.02), at(u + 0.35, s - 0.003, 0.02), at(u + 0.35, s - 0.003, 0.12), at(u + 0.03, s - 0.003, 0.12)],
         "paint", [0.07, 0.07, 0.08], hint=-pl["sdir"])

def chimney_flashing(C, top, cz, x_in=0.13, x_out=None):
    """Lead where the town's brick stack (at the end wall, x -0.72..0.13, 0.7 m wide about cz) comes through the roof."""
    to("b")
    lead = [0.33, 0.34, 0.36]
    xo = x_out if x_out is not None else -C.B["over"] - LIP
    for zs, dz in ((cz - 0.35, -1), (cz + 0.35, 1)):
        zz = zs + dz * 0.012
        face([(xo, top(zs) - 0.01, zz), (x_in, top(zs) - 0.01, zz), (x_in, top(zs) + 0.14, zz), (xo, top(zs) + 0.14, zz)], "metal", lead, hint=(0, 0, dz))
    xi = x_in + 0.012
    for za, zb in ((cz - 0.362, cz), (cz, cz + 0.362)):
        face([(xi, top(za) - 0.01, za), (xi, top(zb) - 0.01, zb), (xi, top(zb) + 0.14, zb), (xi, top(za) + 0.14, za)], "metal", lead, hint=(1, 0, 0))

def gable_vent(C, x, dx, zc, yc):
    """A louvred attic vent on a gable-end wall at x (facing dx): frame, the dark behind, four slats."""
    to("dt")
    trim = C.trim; hw_, hh = 0.27, 0.36; xo = x + dx * 0.045
    c = [[[(x, yc - hh - 0.06, zc + j * (hw_ + 0.06)) if k == 0 else (x, yc + hh + 0.06, zc + j * (hw_ + 0.06)) for k in (0, 1)] for j in (-1, 1)] for _i in (0, 1)]
    for j in (0, 1):
        for k in (0, 1): c[1][j][k] = (xo, c[0][j][k][1], c[0][j][k][2])
    prism(c, "paint", trim, skip="-i" if dx > 0 else "+i")
    xf_ = xo + dx * 0.003
    face([(xf_, yc - hh, zc - hw_), (xf_, yc - hh, zc + hw_), (xf_, yc + hh, zc + hw_), (xf_, yc + hh, zc - hw_)], "paint", [0.09, 0.09, 0.10], hint=(dx, 0, 0))
    for i in range(4):
        y0 = yc - hh + 0.04 + i * 0.17
        face([(xo + dx * 0.045, y0, zc - hw_), (xo + dx * 0.045, y0, zc + hw_), (xo + dx * 0.006, y0 + 0.10, zc + hw_), (xo + dx * 0.006, y0 + 0.10, zc - hw_)],
             "paint", mul(trim, 0.93), hint=(dx, 0.8, 0))

def dormer(C, xc, mainf):
    """A real dormer on the front slope (the Cape Cods' data says three; the coded ones sit hidden under the
    roof plane): front wall with a window, two cheeks, its own little gable roof running back into the main roof."""
    B = C.B
    hw_, ovd, pd = 0.75, 0.16, 0.80
    zf = 0.62; yb = mainf(zf); ye = yb + 1.22                         # front wall: from the roofing up to its eave
    zinv = lambda y: (y - mainf(0.0)) / B["pitch"]                    # where the main roof reaches height y
    wall = B["wall"]; trim = C.trim
    to("b", small=True)
    for sg in (-1, 1):                                               # cheeks
        x = xc + sg * hw_
        face([(x, yb - 0.02, zf), (x, ye, zf), (x, ye, zinv(ye))], "siding", wall, hint=(sg, 0, 0))
    yr_w = ye + hw_ * pd                                              # the wall's own peak
    face([(xc - hw_, yb - 0.02, zf), (xc + hw_, yb - 0.02, zf), (xc + hw_, ye, zf), (xc - hw_, ye, zf)], "siding", wall, hint=(0, 0, -1))
    face([(xc - hw_, ye, zf), (xc + hw_, ye, zf), (xc, yr_w, zf)], "siding", wall, hint=(0, 0, -1))
    zg = zf - 0.022                                                   # the window: glass and a casing
    wy0, wy1, ww = yb + 0.24, ye - 0.06, 0.46
    face([(xc - ww, wy0, zg), (xc + ww, wy0, zg), (xc + ww, wy1, zg), (xc - ww, wy1, zg)], "glass", [0.85, 0.90, 0.95], hint=(0, 0, -1))
    zt = zf - 0.04
    for (x0_, x1_, y0_, y1_) in ((xc - ww - 0.07, xc + ww + 0.07, wy1, wy1 + 0.07), (xc - ww - 0.07, xc + ww + 0.07, wy0 - 0.07, wy0),
                                 (xc - ww - 0.07, xc - ww, wy0, wy1), (xc + ww, xc + ww + 0.07, wy0, wy1), (xc - 0.02, xc + 0.02, wy0, wy1),
                                 (xc - ww, xc + ww, (wy0 + wy1) / 2 - 0.02, (wy0 + wy1) / 2 + 0.02)):
        face([(x0_, y0_, zt), (x1_, y0_, zt), (x1_, y1_, zt), (x0_, y1_, zt)], "paint", trim, hint=(0, 0, -1))
    for sg in (-1, 1):                                               # corner boards
        x = xc + sg * hw_
        face([(x - sg * 0.09, yb, zt), (x + sg * 0.012, yb, zt), (x + sg * 0.012, ye, zt), (x - sg * 0.09, ye, zt)], "paint", trim, hint=(0, 0, -1))
    # its roof: two planes, eave lines level, running back until they die into the main roof
    zr = zf - 0.20
    yr = yr_w + 0.03 + ovd * 0.0; yeave = yr - (hw_ + ovd) * pd
    pls = []
    for sg in (-1, 1):
        xe = xc + sg * (hw_ + ovd)
        e = [(xe, yeave, zr), (xe, yeave, zinv(yeave) + 0.03)]; r = [(xc, yr, zr), (xc, yr, zinv(yr) + 0.03)]
        if sg > 0: e.reverse(); r.reverse()
        pl = roof_plane(C, e[0], e[1], r[0], r[1], cell=CELL, band=False, small=True, tone=DORMER_TONE)
        pls.append(pl)
        to("dt")                                                      # the valley where it runs into the main roof: a dark lead line
        va, vb = V((xe, yeave + 0.012, zinv(yeave) + 0.03)), V((xc, yr + 0.012, zinv(yr) + 0.03))
        vn = V((sg * 0.10, 0.0, 0.0))
        face([va, vb, vb + vn, va + vn], "metal", [0.30, 0.31, 0.33], hint=(0, 1, -0.5))
        edge_face(C, (xe, yeave, zr), (xe, yeave, zinv(yeave)), EDGE, (sg, 0, 0))
        edge_face(C, (xe, yeave, zr), (xc, yr, zr), EDGE, (0, 0, -1))
        to("b", small=True)                                           # a barge board up the front, and the soffit behind it
        top_ = lambda x_: yr - abs(x_ - xc) * pd
        face([(xe, top_(xe) - 0.03, zr + 0.005), (xc, yr - 0.03, zr + 0.005), (xc, yr - 0.15, zr + 0.005), (xe, top_(xe) - 0.15, zr + 0.005)], "paint", trim, hint=(0, 0, -1))
        face([(xe, top_(xe) - 0.07, zr), (xc, yr - 0.07, zr), (xc, yr - 0.07, zf), (xe, top_(xe) - 0.07, zf)], "paint", C.soffit, hint=(0, -1, 0))
        face([(xe, yeave - 0.03, zr), (xe, yeave - 0.03, zinv(yeave)), (xc + sg * hw_, yeave - 0.03 + ovd * pd, zinv(yeave)), (xc + sg * hw_, yeave - 0.03 + ovd * pd, zr)],
             "paint", C.soffit, hint=(0, -1, 0))
    cap_line(C, (xc, yr, zr), (xc, yr, zinv(yr)), pls[0], pls[1], width=0.11, rise=0.02)

def barge(C, xe, dx, xw, za, zb, top, soffit=True):
    """A barge board up one rake, from z = za (eave end) to zb (top end): its outer face, its underside,
    its inner face, and the sloped soffit back to the end wall at xw."""
    to("b")
    trim = C.trim; xo = xe + dx * BT
    sp = R.speckle(0.06, 1.1, C.seed)
    face([(xo, top(za) - 0.035, za), (xo, top(zb) - 0.035, zb), (xo, top(zb) - FD, zb), (xo, top(za) - FD, za)], "paint", trim, hint=(dx, 0, 0), wfn=sp)
    if soffit:
        to("dt")
        face([(xe, top(za) - FD, za), (xe, top(zb) - FD, zb), (xe, top(zb) - 0.10, zb), (xe, top(za) - 0.10, za)], "paint", mul(trim, 0.9), hint=(-dx, 0, 0))
        to("b")
        face([(xe, top(za) - 0.10, za), (xe, top(zb) - 0.10, zb), (xw, top(zb) - 0.10, zb), (xw, top(za) - 0.10, za)], "paint", C.soffit, hint=(0, -1, 0))

# ----------------------------------------------------------------------------------------------
# the roof kinds
# ----------------------------------------------------------------------------------------------
def gable(C):
    B = C.B; w, d, H, over, p = B["w"], B["d"], B["wallTop"], B["over"], B["pitch"]
    hw = d / 2 + over; cz = d / 2; ridgeY = H + hw * p
    top = lambda z: H + (hw - abs(z - cz)) * p
    X0c, X1c = -over, w + over; X0r, X1r = X0c - LIP, X1c + LIP
    porch_over = bool(B.get("porch")) and B["levels"] == 1          # the porch roof runs up onto the main roof and covers this eave
    planes = []
    for sg in (-1, 1):
        ze = cz + sg * (hw + LIP); zf = cz + sg * hw; zw = 0.0 if sg < 0 else d
        e = [(X0r, top(ze), ze), (X1r, top(ze), ze)] if sg < 0 else [(X1r, top(ze), ze), (X0r, top(ze), ze)]
        r = [(X0r, ridgeY, cz), (X1r, ridgeY, cz)] if sg < 0 else [(X1r, ridgeY, cz), (X0r, ridgeY, cz)]
        pl = roof_plane(C, e[0], e[1], r[0], r[1], seams=None)
        planes.append(pl)
        edge_face(C, e[0], e[1], EDGE, (0, 0, sg))
        for xe, dx in ((X0r, -1), (X1r, 1)):
            edge_face(C, (xe, top(ze), ze), (xe, ridgeY, cz), EDGE, (dx, 0, 0))
        front = sg < 0
        a = [(X0c, H, zf), (X1c, H, zf)] if front else [(X1c, H, zf), (X0c, H, zf)]
        wl = [(X0c, zw), (X1c, zw)] if front else [(X1c, zw), (X0c, zw)]
        down = None if (front and B.get("porch")) else over + 0.20
        eave_run(C, a[0], a[1], (0, 0, sg), wl[0], wl[1], gutter=not (front and porch_over), down=down, back=over)
        for xe, dx, xw in ((X0c, -1, 0.0), (X1c, 1, w)):
            barge(C, xe, dx, xw, zf, cz, top)
            to("b")                                                  # the boxed return at the eave corner
            face([(xe + dx * 0.002, H - FD, zf), (xe + dx * 0.002, H - FD, zw), (xe + dx * 0.002, top(zw) - FD, zw)], "paint", C.trim, hint=(dx, 0, 0))
    cap_line(C, (X0r, ridgeY, cz), (X1r, ridgeY, cz), planes[0], planes[1], width=0.20 if C.metal else 0.15)
    if B["chimney"]: chimney_flashing(C, top, cz)
    if not B.get("aframe") and top(cz) - H > 1.9:                    # a louvred vent high in each gable (not behind the chimney)
        for x, dx in ((0.0, -1), (w, 1)):
            if not (B["chimney"] and dx < 0): gable_vent(C, x, dx, cz, H + (top(cz) - 0.10 - H) * 0.56)
    for i in range(B.get("dormers", 0)):
        dormer(C, w * (i + 1) / (B["dormers"] + 1), lambda z: H + (z + over) * p)
    back = planes[1]                                                 # u runs from x = X1r down to X0r on the back slope
    U = lambda x: X1r - x
    s_v = max(0.6, back["L"] - 1.05)
    pipe_vent(C, back, U(w * 0.30), s_v)
    if not C.metal:
        box_vent(C, back, U(w * 0.60), s_v)
        if w > 10: box_vent(C, back, U(w * 0.78), s_v)
    sof = H - SOFD
    film(C, (0, 0), (w, 0), (0, 0, -1), sof, sof, B["floorY"])
    film(C, (w, d), (0, d), (0, 0, 1), sof, sof, B["floorY"])
    for x, dx in ((0.0, -1), (w, 1)):
        film(C, (x, 0), (x, cz), (dx, 0, 0), top(0) - 0.10, top(cz) - 0.10, B["floorY"])
        film(C, (x, cz), (x, d), (dx, 0, 0), top(cz) - 0.10, top(d) - 0.10, B["floorY"])
        occl_poly([(x, H, 0), (x, top(cz) - 0.1, cz), (x, H, d)], 0.4)
    return dict(top=top, front=lambda z: H + (z + over) * p, ridge=ridgeY, planes=planes)

def hip(C):
    B = C.B; w, d, H, over, p = B["w"], B["d"], B["wallTop"], B["over"], B["pitch"]
    X0c, X1c, Z0c, Z1c = -over, w + over, -over, d + over
    dd = Z1c - Z0c; rise = dd / 2 * p; ridgeY = H + rise; cz = (Z0c + Z1c) / 2
    inset = min(dd / 2, (X1c - X0c) / 2.6)
    RX0, RX1 = X0c + inset, X1c - inset
    kx = inset / (dd / 2); ex, ez = LIP * kx, LIP; ye = H - LIP * p
    Cn = {(-1, -1): (X0c - ex, ye, Z0c - ez), (1, -1): (X1c + ex, ye, Z0c - ez), (-1, 1): (X0c - ex, ye, Z1c + ez), (1, 1): (X1c + ex, ye, Z1c + ez)}
    Ra, Rb = (RX0, ridgeY, cz), (RX1, ridgeY, cz)
    front = roof_plane(C, Cn[-1, -1], Cn[1, -1], Ra, Rb)
    back = roof_plane(C, Cn[1, 1], Cn[-1, 1], Rb, Ra)
    left = roof_plane(C, Cn[-1, 1], Cn[-1, -1], Ra, Ra)
    right = roof_plane(C, Cn[1, -1], Cn[1, 1], Rb, Rb)
    edge_face(C, Cn[-1, -1], Cn[1, -1], EDGE, (0, 0, -1)); edge_face(C, Cn[1, 1], Cn[-1, 1], EDGE, (0, 0, 1))
    edge_face(C, Cn[-1, 1], Cn[-1, -1], EDGE, (-1, 0, 0)); edge_face(C, Cn[1, -1], Cn[1, 1], EDGE, (1, 0, 0))
    if RX1 - RX0 > 0.05: cap_line(C, Ra, Rb, front, back)
    cap_line(C, Cn[-1, -1], Ra, front, left); cap_line(C, Cn[1, -1], Rb, front, right)
    cap_line(C, Cn[-1, 1], Ra, back, left); cap_line(C, Cn[1, 1], Rb, back, right)
    eave_run(C, (X0c, H, Z0c), (X1c, H, Z0c), (0, 0, -1), (0, 0), (w, 0), down=over + 0.20, back=over)
    eave_run(C, (X1c, H, Z1c), (X0c, H, Z1c), (0, 0, 1), (w, d), (0, d), down=over + 0.20, back=over)
    eave_run(C, (X0c, H, Z1c), (X0c, H, Z0c), (-1, 0, 0), (0, d), (0, 0))
    eave_run(C, (X1c, H, Z0c), (X1c, H, Z1c), (1, 0, 0), (w, 0), (w, d))
    U = lambda x: (X1c + ex) - x
    s_v = max(0.6, back["L"] - 1.2)
    pipe_vent(C, back, U(w * 0.36), s_v)
    box_vent(C, back, U(w * 0.56), s_v)
    sof = H - SOFD
    for p0, p1, on in (((0, 0), (w, 0), (0, 0, -1)), ((w, d), (0, d), (0, 0, 1)), ((0, d), (0, 0), (-1, 0, 0)), ((w, 0), (w, d), (1, 0, 0))):
        film(C, p0, p1, on, sof, sof, B["floorY"])
    return dict(front=lambda z: H + (z + over) * p, ridge=ridgeY, planes=[front, back, left, right], hip=dict(cz=cz, RX0=RX0, RX1=RX1, inset=inset, X0c=X0c, X1c=X1c))

def shed(C):
    B = C.B; w, d, H, over, p = B["w"], B["d"], B["wallTop"], B["over"], B["pitch"]
    X0c, X1c, Z0c, Z1c = -over, w + over, -over, d + over
    X0r, X1r = X0c - LIP, X1c + LIP; zl, zh = Z0c - LIP, Z1c + LIP
    top = lambda z: H + (z + over) * p
    pl = roof_plane(C, (X0r, top(zl), zl), (X1r, top(zl), zl), (X0r, top(zh), zh), (X1r, top(zh), zh), seams=None)
    edge_face(C, (X0r, top(zl), zl), (X1r, top(zl), zl), EDGE, (0, 0, -1))
    edge_face(C, (X0r, top(zh), zh), (X1r, top(zh), zh), EDGE, (0, 0, 1))
    for xe, dx in ((X0r, -1), (X1r, 1)):
        edge_face(C, (xe, top(zl), zl), (xe, top(zh), zh), EDGE, (dx, 0, 0))
    eave_run(C, (X0c, H, Z0c), (X1c, H, Z0c), (0, 0, -1), (X0c, 0), (X1c, 0), down=over + 0.20, back=over)
    to("b")
    trim = C.trim; yh = top(Z1c)
    face([(X0c - BT, yh - 0.035, Z1c), (X1c + BT, yh - 0.035, Z1c), (X1c + BT, yh - FD, Z1c), (X0c - BT, yh - FD, Z1c)], "paint", trim, hint=(0, 0, 1),
         wfn=R.speckle(0.06, 1.1, C.seed))                                                                          # the board along the high edge
    face([(X0c - BT, yh - FD, Z1c), (X1c + BT, yh - FD, Z1c), (X1c + BT, yh - FD, Z1c - BT), (X0c - BT, yh - FD, Z1c - BT)], "paint", mul(trim, 0.88), hint=(0, -1, 0))
    face([(X0c, yh - FD, Z1c - BT), (X1c, yh - FD, Z1c - BT), (X1c, top(Z1c - BT) - 0.10, Z1c - BT), (X0c, top(Z1c - BT) - 0.10, Z1c - BT)], "paint", mul(trim, 0.9), hint=(0, 0, -1))
    face([(X0c, top(Z1c - BT) - 0.10, Z1c - BT), (X1c, top(Z1c - BT) - 0.10, Z1c - BT), (X1c, top(d) - 0.10, d), (X0c, top(d) - 0.10, d)], "paint", C.soffit, hint=(0, -1, 0))
    for xe, dx, xw in ((X0c, -1, 0.0), (X1c, 1, w)):
        barge(C, xe, dx, xw, Z0c, Z1c, top)
        to("b")
        face([(xe + dx * 0.002, H - FD, Z0c), (xe + dx * 0.002, H - FD, 0.0), (xe + dx * 0.002, top(0.0) - FD, 0.0)], "paint", trim, hint=(dx, 0, 0))
    cz = d * 0.5
    if B["chimney"]: chimney_flashing(C, top, cz)
    U = lambda x: x - X0r
    pipe_vent(C, pl, U(w * 0.68), pl["L"] * 0.66)
    if not C.metal: box_vent(C, pl, U(w * 0.40), pl["L"] * 0.72)
    sof = H - SOFD
    film(C, (0, 0), (w, 0), (0, 0, -1), sof, sof, B["floorY"])
    film(C, (w, d), (0, d), (0, 0, 1), top(d) - 0.10, top(d) - 0.10, B["floorY"])
    for x, dx in ((0.0, -1), (w, 1)):
        film(C, (x, 0), (x, d), (dx, 0, 0), top(0) - 0.10, top(d) - 0.10, B["floorY"])
        occl_poly([(x, H, 0), (x, top(d) - 0.1, d), (x, H, d)], 0.4)
    occl_poly([(0, H, d), (0, top(d) - 0.1, d), (w, top(d) - 0.1, d), (w, H, d)], 0.4)
    return dict(top=top, front=top, ridge=top(zh), planes=[pl])

def flat(C):
    B = C.B; w, d, H, over = B["w"], B["d"], B["wallTop"], B["over"]
    X0c, X1c, Z0c, Z1c = -over, w + over, -over, d + over
    pw = 0.16; ym = H + 0.10; ptop = H + 0.55
    x0, x1, z0, z1 = X0c + pw, X1c - pw, Z0c + pw, Z1c - pw
    seed = C.seed
    drains = [(w * 0.22, z1 - 0.2), (w * 0.78, z1 - 0.2)]            # the two scuppers in the back parapet
    def wf(P, u, t):
        big = noise.noise(V((P.x * 0.30 + seed, 0.3, P.z * 0.30)))
        mid = noise.noise(V((P.x * 0.9 + seed, 7.0, P.z * 0.9)))
        edge = min(P.x - x0, x1 - P.x, P.z - z0, z1 - P.z)
        m = 1.0 + 0.07 * big + 0.03 * mid
        m *= 1 - 0.20 * max(0.0, 1 - edge / 0.7)                       # dirt lies along the parapet
        for dxp, dzp in drains:                                       # and where the water stands before it finds the scupper
            r = math.hypot(P.x - dxp, P.z - dzp)
            m *= 1 - 0.16 * max(0.0, 1 - r / 2.4)
        return (m, m, m * 1.01)
    pl = roof_plane(C, (x0, ym, z0), (x1, ym, z0), (x0, ym, z1), (x1, ym, z1), cell=FLAT_CELL, band=False, wfn=wf)
    to("rf")                                                          # the membrane turns up the parapet: a cant strip all round
    cant = mul(C.rc, 0.74)
    ring_o = [(x0, z0), (x1, z0), (x1, z1), (x0, z1)]; cw = 0.17
    ring_i = [(x0 + cw, z0 + cw), (x1 - cw, z0 + cw), (x1 - cw, z1 - cw), (x0 + cw, z1 - cw)]
    cen = V(((x0 + x1) / 2, ym, (z0 + z1) / 2))
    for i in range(4):
        a, b = ring_o[i], ring_o[(i + 1) % 4]; ai, bi = ring_i[i], ring_i[(i + 1) % 4]
        q = [V((a[0], ym + 0.22, a[1])), V((b[0], ym + 0.22, b[1])), V((bi[0], ym + 0.006, bi[1])), V((ai[0], ym + 0.006, ai[1]))]
        hint = cen - (q[0] + q[1]) / 2 + V((0, 1.5, 0))
        face(q, C.RM, cant, uv=[(p_.x / TILE, p_.z / TILE) for p_ in q], hint=hint)
    to("b")                                                           # under the oversailing parapet: a cove back to the wall, so it reads as a cornice
    trim = C.trim; cove = mul(trim, 0.96)
    wr = [(0.0, 0.0), (w, 0.0), (w, d), (0.0, d)]; orr = [(X0c + 0.02, Z0c + 0.02), (X1c - 0.02, Z0c + 0.02), (X1c - 0.02, Z1c - 0.02), (X0c + 0.02, Z1c - 0.02)]
    outs = [(0, 0, -1), (1, 0, 0), (0, 0, 1), (-1, 0, 0)]
    for i in range(4):
        a, b = wr[i], wr[(i + 1) % 4]; ao_, bo = orr[i], orr[(i + 1) % 4]
        face([(a[0], H - 0.34, a[1]), (b[0], H - 0.34, b[1]), (bo[0], H + 0.005, bo[1]), (ao_[0], H + 0.005, ao_[1])], "paint", cove,
             hint=V(outs[i]) + V((0, -1.2, 0)), wfn=R.grime(H - 0.34, H, 0.10, seed))
        film(C, a, b, outs[i], H - 0.34, H - 0.34, B["floorY"])
    # scuppers through the back parapet, each with a conductor head and a downspout down the back wall
    for xs, _z in drains:
        to("b")
        face([(xs - 0.15, ym + 0.004, z1 - 0.003), (xs + 0.15, ym + 0.004, z1 - 0.003), (xs + 0.15, ym + 0.12, z1 - 0.003), (xs - 0.15, ym + 0.12, z1 - 0.003)],
             "paint", [0.05, 0.05, 0.06], hint=(0, 0, -1))
        to("dt")
        o = (xs, 0, Z1c)
        head = mul(C.gutter, 0.95)
        obox(o, (1, 0, 0), (0, 0, 1), -0.17, 0.17, 0.0, 0.17, H - 0.16, H + 0.09, "paint", head, skip="-j", wfn=R.grime(H - 0.16, H + 0.09, 0.12, seed))
        face([(xs - 0.12, H + 0.02, Z1c + 0.172), (xs + 0.12, H + 0.02, Z1c + 0.172), (xs + 0.12, H + 0.07, Z1c + 0.172), (xs - 0.12, H + 0.07, Z1c + 0.172)],
             "paint", [0.06, 0.06, 0.07], hint=(0, 0, 1))
        downspout(C, V((xs + 0.035, 0, Z1c)), V((-1, 0, 0)), V((0, 0, 1)), over, H - 0.16)
    # what stands on the roof
    to("b", small=True)
    galv = [0.62, 0.63, 0.64]
    if B["com"]:                                                      # a packaged rooftop unit on its curb, and a roof hatch
        ux, uz = w * 0.62, d * 0.55
        obox((ux, 0, uz), (1, 0, 0), (0, 0, 1), -0.80, 0.80, -0.58, 0.58, ym, ym + 0.22, "metal", mul(galv, 0.7), skip="-k+k")
        obox((ux, 0, uz), (1, 0, 0), (0, 0, 1), -0.74, 0.74, -0.52, 0.52, ym + 0.22, ym + 0.98, "metal", galv, skip="-k", wfn=R.speckle(0.05, 1.5, seed))
        face([(ux - 0.70, ym + 0.34, uz - 0.523), (ux - 0.05, ym + 0.34, uz - 0.523), (ux - 0.05, ym + 0.86, uz - 0.523), (ux - 0.70, ym + 0.86, uz - 0.523)],
             "paint", [0.10, 0.10, 0.11], hint=(0, 0, -1))                                                             # the coil face
        face([(ux + 0.10, ym + 0.30, uz - 0.523), (ux + 0.66, ym + 0.30, uz - 0.523), (ux + 0.66, ym + 0.70, uz - 0.523), (ux + 0.10, ym + 0.70, uz - 0.523)],
             "metal", mul(galv, 0.82), hint=(0, 0, -1))                                                                # the access panel
        to("dt")
        pipe(ux - 0.30, uz, ym + 0.98, ym + 1.05, 0.30, 0.30, 8, "metal", mul(galv, 0.55), cap=True)                  # the fan ring
        for k in range(4):
            yy = ym + 0.40 + k * 0.11
            face([(ux - 0.70, yy, uz - 0.526), (ux - 0.05, yy, uz - 0.526), (ux - 0.05, yy + 0.035, uz - 0.526), (ux - 0.70, yy + 0.035, uz - 0.526)],
                 "metal", mul(galv, 0.6), hint=(0, 0, -1))
        to("b", small=True)
        hx, hz = w * 0.20, d * 0.30
        obox((hx, 0, hz), (1, 0, 0), (0, 0, 1), -0.45, 0.45, -0.40, 0.40, ym, ym + 0.30, "metal", mul(galv, 0.8), skip="-k+k")
        obox((hx, 0, hz), (1, 0, 0), (0, 0, 1), -0.48, 0.48, -0.43, 0.43, ym + 0.30, ym + 0.36, "metal", galv, skip="-k")
    else:                                                             # a house: a skylight
        sx, sz = w * 0.34, d * 0.42
        obox((sx, 0, sz), (1, 0, 0), (0, 0, 1), -0.62, 0.62, -0.42, 0.42, ym, ym + 0.20, "metal", [0.30, 0.31, 0.33], skip="-k+k")
        face([(sx - 0.62, ym + 0.20, sz - 0.42), (sx + 0.62, ym + 0.20, sz - 0.42), (sx + 0.62, ym + 0.24, sz + 0.42), (sx - 0.62, ym + 0.24, sz + 0.42)],
             "glass", [0.80, 0.88, 0.95], hint=(0, 1, 0))
    to("dt")
    for px_, pz_ in ((w * 0.80, d * 0.24), (w * 0.44, d * 0.78)):
        pipe(px_, pz_, ym - 0.02, ym + 0.12, 0.12, 0.055, 6, "metal", [0.36, 0.37, 0.39], cap=False)
        pipe(px_, pz_, ym + 0.05, ym + 0.48, 0.05, 0.05, 5, "paint", [0.84, 0.84, 0.82], cap=True)
    return dict(front=None, ridge=ptop, planes=[pl])

def gambrel(C):
    B = C.B; w, d, H, over = B["w"], B["d"], B["wallTop"], B["over"]
    hw = d / 2 + over; cz = d / 2; k = hw * 0.55
    y1 = H + hw * 0.42; y2 = y1 + hw * 0.62
    bx, ex = -over, w + over; GL = 0.05
    def top(z):
        a = abs(z - cz)
        return y1 + (k - a) / k * (y2 - y1) if a <= k else H + (hw - a) / (hw - k) * (y1 - H)
    s_lo = (y1 - H) / (hw - k)
    planes = {}
    for sg in (-1, 1):
        zE, zM = cz + sg * hw, cz + sg * k; ze = zE + sg * LIP
        yl = H - LIP * s_lo
        xa, xb = (bx - GL, ex + GL) if sg < 0 else (ex + GL, bx - GL)
        lo = roof_plane(C, (xa, yl, ze), (xb, yl, ze), (xa, y1, zM), (xb, y1, zM), seams=None)
        hi = roof_plane(C, (xa, y1, zM), (xb, y1, zM), (xa, y2, cz), (xb, y2, cz), seams=None, band=False)
        planes[sg] = (lo, hi)
        edge_face(C, (xa, yl, ze), (xb, yl, ze), EDGE, (0, 0, sg))
        for xe, dx in ((bx - GL, -1), (ex + GL, 1)):
            edge_face(C, (xe, yl, ze), (xe, y1, zM), EDGE, (dx, 0, 0)); edge_face(C, (xe, y1, zM), (xe, y2, cz), EDGE, (dx, 0, 0))
        cap_line(C, (xa, y1, zM), (xb, y1, zM), lo, hi, width=0.11, rise=0.012, tone=0.98)      # flashing at the break
        front = sg < 0; zw = 0.0 if front else d
        a = [(bx, H, zE), (ex, H, zE)] if front else [(ex, H, zE), (bx, H, zE)]
        wl = [(bx, zw), (ex, zw)] if front else [(ex, zw), (bx, zw)]
        eave_run(C, a[0], a[1], (0, 0, sg), wl[0], wl[1], down=over + 0.20, back=over)
        for xe, dx in ((bx, -1), (ex, 1)):                             # trim boards up the barn's end walls, under the roofing
            for za, zb in ((zE, zM), (zM, cz)):
                barge(C, xe, dx, None, za, zb, top, soffit=False)
    cap_line(C, (bx - GL, y2, cz), (ex + GL, y2, cz), planes[-1][1], planes[1][1], width=0.20)
    to("b")
    trim = C.trim
    for xe, dx, xw in ((bx, -1, 0.0), (ex, 1, w)):                     # the end wall oversails the wall below: a band and a soffit under it
        xo = xe + dx * BT
        face([(xo, H + 0.02, cz - hw - BT), (xo, H + 0.02, cz + hw + BT), (xo, H - FD, cz + hw + BT), (xo, H - FD, cz - hw - BT)], "paint", trim, hint=(dx, 0, 0),
             wfn=R.grime(H - FD, H, 0.12, C.seed))
        face([(xo, H - FD, cz - hw), (xo, H - FD, cz + hw), (xe - dx * 0.001, H - FD, cz + hw), (xe - dx * 0.001, H - FD, cz - hw)], "paint", mul(trim, 0.88), hint=(0, -1, 0))
        face([(xe, H - SOFD, 0.0), (xe, H - SOFD, d), (xw, H - SOFD, d), (xw, H - SOFD, 0.0)], "paint", C.soffit, hint=(0, -1, 0))
        face([(xe, H - FD, 0.0), (xe, H - FD, d), (xe, H - SOFD, d), (xe, H - SOFD, 0.0)], "paint", mul(trim, 0.9), hint=(-dx, 0, 0))
        occl_poly([(xe, H, cz - hw), (xe, y1, cz - k), (xe, y2, cz), (xe, y1, cz + k), (xe, H, cz + hw)], 0.3)
    # a louvred ventilator on the ridge, the way a barn breathes
    to("b", small=True)
    vx, half, vh = w / 2, 0.62, 0.95
    yb_ = top(cz + half) - 0.05
    obox((vx, 0, cz), (1, 0, 0), (0, 0, 1), -half, half, -half, half, yb_, y2 + vh, "paint", trim, skip="-k+k", wfn=R.grime(y2, y2 + vh, 0.10, C.seed))
    for (ax, ay) in (((1, 0, 0), (0, 0, 1)), ((0, 0, 1), (1, 0, 0))):
        for sgn in (-1, 1):
            o = V((vx, 0, cz)) + V(ay) * sgn * (half + 0.004)
            q = [o + V(ax) * -0.44 + V((0, y2 + 0.22, 0)), o + V(ax) * 0.44 + V((0, y2 + 0.22, 0)), o + V(ax) * 0.44 + V((0, y2 + vh - 0.12, 0)), o + V(ax) * -0.44 + V((0, y2 + vh - 0.12, 0))]
            face(q, "paint", [0.10, 0.10, 0.11], hint=V(ay) * sgn)
    yv = y2 + vh; ov = half + 0.16
    apex = (vx, yv + 0.62, cz)
    cs = [(vx - ov, yv - 0.04, cz - ov), (vx + ov, yv - 0.04, cz - ov), (vx + ov, yv - 0.04, cz + ov), (vx - ov, yv - 0.04, cz + ov)]
    for i in range(4):
        roof_plane(C, cs[i], cs[(i + 1) % 4], apex, apex, band=False, tone=0.96, small=True)
    to("b", small=True)
    face([cs[0], cs[1], cs[2], cs[3]], "paint", C.soffit, hint=(0, -1, 0))
    sof = H - SOFD
    film(C, (0, 0), (w, 0), (0, 0, -1), sof, sof, B["floorY"])
    film(C, (w, d), (0, d), (0, 0, 1), sof, sof, B["floorY"])
    film(C, (0, d), (0, 0), (-1, 0, 0), sof, sof, B["floorY"])
    film(C, (w, 0), (w, d), (1, 0, 0), sof, sof, B["floorY"])
    return dict(top=top, front=lambda z: H + (z + over) * s_lo, ridge=y2, planes=[planes[-1][0], planes[1][0]])

# ----------------------------------------------------------------------------------------------
# the small roofs that hang off a building
# ----------------------------------------------------------------------------------------------
def porch_roof(C, main):
    """The lean-to over a full-width porch. On a one-storey house it runs on up until it meets the main
    roof (a broken-pitch roof, no slot behind it); on a two-storey house it stops at the wall under a flashing."""
    B = C.B; P = B["porch"]; H, over = B["wallTop"], B["over"]
    q = 0.22
    Xa, Xb = P["x0"] - 0.35, P["x0"] + P["w"] + 0.35
    Z0p = -P["dep"] - 0.35; ylo = P["deckY"] + P["postH"]
    yp = lambda z: ylo + (z - Z0p) * q
    z_end = 0.0; meets = False
    mf = main.get("front")
    if mf and yp(-over) > mf(-over) - 0.02:                            # above the main eave: find where the two planes meet
        lo_, hi_ = -over, 6.0
        for _ in range(40):
            mid = (lo_ + hi_) / 2
            if yp(mid) > mf(mid): lo_ = mid
            else: hi_ = mid
        z_end = lo_ + 0.02; meets = True
    zl = Z0p - LIP
    pl = roof_plane(C, (Xa - LIP, yp(zl), zl), (Xb + LIP, yp(zl), zl), (Xa - LIP, yp(z_end), z_end), (Xb + LIP, yp(z_end), z_end),
                    seams=None, tone=0.97, small=meets)
    edge_face(C, (Xa - LIP, yp(zl), zl), (Xb + LIP, yp(zl), zl), EDGE, (0, 0, -1))
    for xe, dx in ((Xa - LIP, -1), (Xb + LIP, 1)):
        edge_face(C, (xe, yp(zl), zl), (xe, yp(z_end), z_end), EDGE, (dx, 0, 0))
    to("b")
    trim = C.trim
    for xe, dx in ((Xa, -1), (Xb, 1)):                                 # a board down each side
        face([(xe, yp(Z0p) - 0.035, Z0p), (xe, yp(z_end) - 0.035, z_end), (xe, yp(z_end) - 0.20, z_end), (xe, yp(Z0p) - 0.20, Z0p)], "paint", trim, hint=(dx, 0, 0),
             wfn=R.speckle(0.05, 1.3, C.seed))
    zc_ = min(z_end, 0.0)
    face([(Xa, yp(Z0p) - 0.09, Z0p), (Xb, yp(Z0p) - 0.09, Z0p), (Xb, yp(zc_) - 0.09, zc_), (Xa, yp(zc_) - 0.09, zc_)], "paint", C.soffit, hint=(0, -1, 0))   # the porch ceiling
    if not meets:
        face([(Xa, yp(0) - 0.01, -0.014), (Xb, yp(0) - 0.01, -0.014), (Xb, yp(0) + 0.09, -0.014), (Xa, yp(0) + 0.09, -0.014)], "metal", [0.33, 0.34, 0.36], hint=(0, 0, -1))
    return pl

def bay_roof(C):
    """The little hip roof on the Victorians' bay window, under the porch (the coded one used the old near-black picture)."""
    B = C.B; bx = B["w"] * 0.62; y = B["floorY"] + 2.32
    X0, X1, Z0, Z1 = bx - 0.22, bx + 2.52, -1.12, 0.27
    dd = Z1 - Z0; yr = y + dd / 2 * 0.55; cz = (Z0 + Z1) / 2; inset = dd / 2
    Ra, Rb = (X0 + inset, yr, cz), (X1 - inset, yr, cz)
    kw = dict(band=False, tone=0.92, small=True)
    roof_plane(C, (X0, y, Z0), (X1, y, Z0), Ra, Rb, **kw)
    roof_plane(C, (X0, y, Z1), (X0, y, Z0), Ra, Ra, **kw)
    roof_plane(C, (X1, y, Z0), (X1, y, Z1), Rb, Rb, **kw)
    to("b", small=True)
    face([(X0, y - 0.02, Z0), (X1, y - 0.02, Z0), (X1, y - 0.02, 0.0), (X0, y - 0.02, 0.0)], "paint", C.soffit, hint=(0, -1, 0))

def hood(C):
    """The little canopy over a front door."""
    B = C.B; hx, hy = B["hood"]["x"], B["hood"]["y"]
    q = 0.30; Z0h = -1.15
    yp = lambda z: hy + (z - Z0h) * q
    xa, xb = hx - 1.15, hx + 1.15; zl = Z0h - 0.02
    roof_plane(C, (xa, yp(zl), zl), (xb, yp(zl), zl), (xa, yp(0.05), 0.05), (xb, yp(0.05), 0.05), band=False, tone=0.97)
    edge_face(C, (xa, yp(zl), zl), (xb, yp(zl), zl), 0.05, (0, 0, -1))
    for xe, dx in ((xa, -1), (xb, 1)):
        edge_face(C, (xe, yp(zl), zl), (xe, yp(0.0), 0.0), 0.05, (dx, 0, 0))
    to("b")
    face([(xa, yp(zl) - 0.05, zl), (xb, yp(zl) - 0.05, zl), (xb, yp(0.0) - 0.05, 0.0), (xa, yp(0.0) - 0.05, 0.0)], "paint", C.soffit, hint=(0, -1, 0))

def portico(C, main):
    """The pediment roof over the columns (town hall, library). Where it stands taller than the main eave
    it runs back into the main roof as a cross gable."""
    B = C.B; w, H, over = B["w"], B["wallTop"], B["over"]
    pw_ = min(6.4, w * 0.5); x0 = w / 2 - pw_ / 2; dep = 2.4
    py = B["floorY"] + 4.75; xm = x0 + pw_ / 2; yr = py + 1.5
    xl, xr = x0 - 0.3, x0 + pw_ + 0.3
    zf = -dep - 0.1 - LIP
    mf = main.get("front")
    zb_e = zb_r = 0.0
    if mf and py > mf(0.0):                                            # the main roof is lower than the portico's eave at the wall
        p_main = B["pitch"]
        zb_e = (py - H) / p_main - over + 0.03; zb_r = (yr - H) / p_main - over + 0.03
    planes = []
    for xe, dx in ((xl, -1), (xr, 1)):
        xe_ = xe + dx * LIP; ye_ = py - LIP * 1.5 / (xm - xl)
        e = [(xe_, ye_, zf), (xe_, ye_, zb_e)] if dx > 0 else [(xe_, ye_, zb_e), (xe_, ye_, zf)]
        r = [(xm, yr, zf), (xm, yr, zb_r)] if dx > 0 else [(xm, yr, zb_r), (xm, yr, zf)]
        pl = roof_plane(C, e[0], e[1], r[0], r[1], band=False)
        planes.append(pl)
        edge_face(C, e[0], e[1], EDGE, (dx, 0, 0))
        edge_face(C, (xe_, ye_, zf), (xm, yr, zf), 0.05, (0, 0, -1))
    cap_line(C, (xm, yr, zf), (xm, yr, zb_r), planes[0], planes[1])
    if zb_e > 0:                                                       # the cross gable stands on the main roof: close it down to the roofing
        to("b")
        white = [0.97, 0.97, 0.95]; zc_ = 0.215
        face([(xl, mf(zc_) - 0.03, zc_), (xr, mf(zc_) - 0.03, zc_), (xr, py, zc_), (xl, py, zc_)], "paint", white, hint=(0, 0, -1))
        for xe, dx in ((xl, -1), (xr, 1)):
            face([(xe, mf(zc_) - 0.03, zc_), (xe, py, zc_), (xe, py, zb_e)], "paint", white, hint=(dx, 0, 0))

def spire(C):
    """The chapel's spire: four faces of roofing up to the point."""
    B = C.B; w, d, H = B["w"], B["d"], B["wallTop"]
    y = H + (d / 2 + 0.45) * B["pitch"]
    sy, sx, sz, Rr = y + 2.45, w / 2 - 0.1, 1.2, 0.78
    apex = (sx, sy + 3.4, sz)
    cs = [(sx + math.cos(i * math.pi / 2) * (Rr + 0.03), sy - 0.03, sz + math.sin(i * math.pi / 2) * (Rr + 0.03)) for i in range(4)]
    pls = [roof_plane(C, cs[i], cs[(i + 1) % 4], apex, apex, band=False, tone=0.88, small=True) for i in range(4)]
    for i in range(4):
        cap_line(C, cs[(i + 1) % 4], apex, pls[i], pls[(i + 1) % 4], width=0.07, rise=0.015, tone=0.80)

def aframe_skirts(C):
    """The A-frame's lower roof planes that run on down to the ground."""
    B = C.B; w, d, H = B["w"], B["d"], B["wallTop"]
    h = H + d * 0.82; cz = d / 2
    for sg in (-1, 1):
        z = cz + sg * (d / 2 + 0.5)
        e = [(-0.5, -0.05, z), (w + 0.5, -0.05, z)] if sg < 0 else [(w + 0.5, -0.05, z), (-0.5, -0.05, z)]
        r = [(-0.5, h, cz), (w + 0.5, h, cz)] if sg < 0 else [(w + 0.5, h, cz), (-0.5, h, cz)]
        roof_plane(C, e[0], e[1], r[0], r[1], tone=0.97)
        for xe, dx in ((-0.5, -1), (w + 0.5, 1)):
            edge_face(C, (xe, -0.05, z), (xe, h, cz), 0.06, (dx, 0, 0))

# ----------------------------------------------------------------------------------------------
def build(B):
    R.CUR[0] = B["id"]
    c, s_, wx, wz = B["c"], B["s"], B["wx"], B["wz"]
    R.XF[0] = lambda q: V((c * q[0] + s_ * q[2] + wx, q[1], -s_ * q[0] + c * q[2] + wz))
    C = Ctx(B)
    n0 = len(R.FACES)
    main = dict(gable=gable, hip=hip, shed=shed, flat=flat, gambrel=gambrel)[B["roof"]](C)
    if B.get("porch"): porch_roof(C, main)
    if B.get("hood"): hood(C)
    if B.get("bay"): bay_roof(C)
    if B.get("portico"): portico(C, main)
    if B.get("steeple"): spire(C)
    if B.get("aframe"): aframe_skirts(C)
    # the walls: they block the sky and bounce a little light back up under the eaves
    wa = [min(0.8, x * x * 0.75 + 0.05) for x in B["wall"]]
    occl_box(0, B["w"], 0, B["wallTop"], 0, B["d"], sum(wa) / 3)
    if B.get("porch"):
        Pp = B["porch"]; occl_box(Pp["x0"], Pp["x0"] + Pp["w"], 0, Pp["deckY"], -Pp["dep"], 0, 0.3)
    R.XF[0] = None; to(None)
    return dict(id=B["id"], sig=B["sig"], kind=B["kind"], roof=B["roof"], ridge=main["ridge"], faces=len(R.FACES) - n0)

MATS = {
    "roofShingle": dict(texture="roof_shingle.jpg", tile=TILE, rough=0.62, metal=0.0),
    "roofMetalSeam": dict(texture="roof_metal_seam.jpg", tile=TILE, rough=0.36, metal=0.30),
    "roofMembrane": dict(texture="roof_membrane.jpg", tile=TILE, rough=0.85, metal=0.0),
    "paint": dict(town="paint"), "metal": dict(town="metal"), "glass": dict(town="glass"), "siding": dict(town="siding"),
    "wallShade": dict(town="shadowBlob", shade=True),     # goes into the town's own contact-shadow material: no new draw call
}

def main():
    t0 = time.time()
    if "tex" in sys.argv:
        import roof_tex
        roof_tex.membrane(os.path.join(ROOT, "roof_membrane.jpg"))
        roof_tex.metal_seam(os.path.join(ROOT, "roof_metal_seam.jpg"))
    R.GROUND[0] = (-150, -150, 450, 350)
    R.DIRS_SMALL[0] = R.hemi_dirs(40)
    infos = [build(B) for B in PARAMS["buildings"] + GROWTH]
    print("built %d faces for %d roofs, %.1f s" % (len(R.FACES), len(infos), time.time() - t0))
    R.bake_light()
    R.write_glb(OUT, infos, mats=MATS, compact=True,
                extras=lambda i: dict(sig=i["sig"], kind=i["kind"], roof=i["roof"], ridge=round(i["ridge"], 3)))
    st = R.write_glb.stats
    tris = sorted(t for _v, t in st.values())
    print("triangles per roof: min %d, median %d, max %d, total %d" % (tris[0], tris[len(tris) // 2], tris[-1], sum(tris)))
    try:
        R.save_blend(os.path.join(WORK, "roofs_town.blend"))
    except Exception as e:
        print("roofs_town.blend not saved:", e)
    print("done in %.1f s" % (time.time() - t0))

main()
