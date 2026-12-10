# Ashgrove roofs, step 2: build the east-side roofs in Blender (no window) and write one small .glb.
#
#   blender -b --factory-startup --python world3/roofs/build/roofs.py -- <work dir> [tex]
#
#   <work dir>  scratch folder (not in git): gets roofs.blend to look at, and logs
#   tex         also re-render the two roof pictures (shingles, metal) with Cycles on the GPU
#
# Reads  world3/roofs/roofs.params.json   (made by roof_params.mjs from eastside.js)
# Writes world3/roofs/ashgrove_roofs.glb  (+ roof_shingle.jpg, roof_metal.jpg with `tex`)
#
# Every roof is made from the building's real footprint and wall height: a gable with eave and rake
# overhangs, fascia and barge boards, a shingle layer with a visible edge, a stepped ridge cap,
# gutters and downspouts, a chimney / flue / vents, knee braces under the front rake, a gable vent,
# and the porch roof. Soft sky light with one bounce (ground and walls) is gathered per vertex and
# stored in the vertex colours, together with the weathering, so the phone only draws.
#
# Coordinates in this file are the TOWN's: x east, y up, z south. Metres.
import bpy, sys, os, json, math, struct, random, time
from mathutils import Vector, noise
from mathutils.bvhtree import BVHTree

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)                       # world3/roofs
argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
WORK = argv[0] if argv else os.path.join(ROOT, "_work")
DO_TEX = "tex" in argv[1:]
os.makedirs(WORK, exist_ok=True)
PARAMS = json.load(open(os.path.join(ROOT, "roofs.params.json"), encoding="utf8"))
PITCH = PARAMS["pitch"]
TILE = 2.0            # metres of roof one picture covers up the slope (10 shingle courses)
TILE_U = 4.0          # ... and along the eave, for the shingle picture (wider, so the repeat is hard to spot from above)

# ----------------------------------------------------------------------------------------------
# geometry soup
# ----------------------------------------------------------------------------------------------
FACES = []            # dict(b, p, n, mat, c, uv, weld, ns)
OCCL = []             # (points, albedo) extra things that only block / bounce light
CUR = [None]
DETAIL = [False]     # small parts (gutters, braces, vents): they do not throw the broad wall shade
TO = [None]           # part 2 (the town): which of the town's meshes a face goes into: "rf" roof, "b" chunk, "dt" chunk detail
XF = [None]           # part 2: a function local point -> town point (the town's buildings are authored at their own origin)

def v3(a): return Vector(a)

def face(pts, mat, col, uv=None, hint=None, weld=False, ns=None, wfn=None):
    """One triangle or quad. col = one rgb for the face or one per corner. hint = a direction the
    face must look toward (fixes the winding). wfn(p) -> multiplier, per corner (weathering)."""
    pts = [v3(p) for p in pts]
    a, b, d = pts[0], pts[1], pts[-1]
    n = (b - a).cross(d - a)
    if n.length < 1e-9:
        return
    n.normalize()
    cols = [tuple(c) for c in col] if isinstance(col[0], (list, tuple)) else [tuple(col)] * len(pts)
    if hint is not None and n.dot(v3(hint)) < 0:
        pts.reverse(); cols.reverse(); n = -n
        if uv: uv = list(reversed(uv))
        if ns: ns = list(reversed(ns))
    if wfn:
        cols = [tuple(c * m for c, m in zip(cc, wfn(p))) for cc, p in zip(cols, pts)]
    if XF[0]:
        pts = [XF[0](q) for q in pts]
        o = XF[0](Vector((0, 0, 0)))
        n = XF[0](n) - o
        if ns: ns = [XF[0](v3(q)) - o for q in ns]
    FACES.append(dict(b=CUR[0], p=pts, n=n, mat=mat, c=cols, uv=uv, weld=weld, ns=ns, detail=DETAIL[0], to=TO[0]))

def prism(c, mat, col, skip="", wfn=None, uvfn=None):
    """Eight corners c[i][j][k] (i: along, j: across, k: up). skip: any of -i +i -j +j -k +k."""
    cen = Vector((0, 0, 0))
    for i in (0, 1):
        for j in (0, 1):
            for k in (0, 1):
                cen += v3(c[i][j][k])
    cen /= 8
    quads = {
        "-i": [c[0][0][0], c[0][1][0], c[0][1][1], c[0][0][1]],
        "+i": [c[1][0][0], c[1][1][0], c[1][1][1], c[1][0][1]],
        "-j": [c[0][0][0], c[1][0][0], c[1][0][1], c[0][0][1]],
        "+j": [c[0][1][0], c[1][1][0], c[1][1][1], c[0][1][1]],
        "-k": [c[0][0][0], c[1][0][0], c[1][1][0], c[0][1][0]],
        "+k": [c[0][0][1], c[1][0][1], c[1][1][1], c[0][1][1]],
    }
    for key, q in quads.items():
        if key in skip:
            continue
        fc = sum((v3(p) for p in q), Vector((0, 0, 0))) / 4
        face(q, mat, col, hint=fc - cen, wfn=wfn, uv=[uvfn(p) for p in q] if uvfn else None)

def wbox(x0, x1, y0, y1, z0, z1, mat, col, skip="", wfn=None):
    """World box. skip keys: -x +x -y +y -z +z."""
    x0, x1 = min(x0, x1), max(x0, x1); y0, y1 = min(y0, y1), max(y0, y1); z0, z1 = min(z0, z1), max(z0, z1)
    c = [[[(x, y, z) for y in (y0, y1)] for z in (z0, z1)] for x in (x0, x1)]
    sk = skip.replace("x", "i").replace("z", "j").replace("y", "k")
    prism(c, mat, col, sk, wfn)

def cyl(cx, cz, y0, y1, r0, r1, seg, mat, col, cap=True, wfn=None):
    """Upright round thing with smooth sides."""
    for i in range(seg):
        a0, a1 = i / seg * math.tau, (i + 1) / seg * math.tau
        p = [(cx + math.cos(a0) * r0, y0, cz + math.sin(a0) * r0), (cx + math.cos(a0) * r1, y1, cz + math.sin(a0) * r1),
             (cx + math.cos(a1) * r1, y1, cz + math.sin(a1) * r1), (cx + math.cos(a1) * r0, y0, cz + math.sin(a1) * r0)]
        sl = (r0 - r1) / max(1e-6, (y1 - y0))
        ns = []
        for a in (a0, a0, a1, a1):
            nn = Vector((math.cos(a), sl, math.sin(a))); nn.normalize(); ns.append(nn)
        mid = Vector((math.cos((a0 + a1) / 2), 0.2 * sl, math.sin((a0 + a1) / 2)))
        face(p, mat, col, hint=mid, ns=ns, wfn=wfn)
        if cap:
            face([(cx, y1, cz), p[1], p[2]], mat, col, hint=(0, 1, 0), wfn=wfn)

# ----------------------------------------------------------------------------------------------
# colour helpers
# ----------------------------------------------------------------------------------------------
def roof_colour(t, kind):
    """The building's roof tint was tuned for the old near-black texture. Keep its hue, lift it to a
    real roof value (weathered asphalt reflects 10-20 % of the light, not 1 %)."""
    m = max(t)
    hue = [c / m for c in t]
    v = 0.47 if kind == "shingle" else 0.46
    k = 0.55
    lum = sum(t) / 3
    v *= 0.86 + 0.9 * (lum - 0.25)              # darker tints stay the darker roofs
    return [(1 + (h - 1) * k) * v for h in hue]

def mul(c, k): return [min(1.0, x * k) for x in c]
def mix(a, b, t): return [x + (y - x) * t for x, y in zip(a, b)]

def grime(y0, y1, amt=0.14, seed=0.0):
    """Darker toward the bottom of a board (drip edge) with a little blotch."""
    def f(p):
        t = 0 if y1 == y0 else (p.y - y0) / (y1 - y0)
        nz = noise.noise(Vector((p.x * 1.7 + seed, p.y * 2.3, p.z * 1.7))) * 0.05
        m = 1 - amt * (1 - max(0, min(1, t))) + nz
        return (m, m, m * 0.985)
    return f

def speckle(amt=0.05, scale=1.3, seed=0.0):
    def f(p):
        m = 1 + noise.noise(Vector((p.x * scale + seed, p.y * scale, p.z * scale))) * amt
        return (m, m, m)
    return f

# ----------------------------------------------------------------------------------------------
# one building
# ----------------------------------------------------------------------------------------------
PORCH = {}     # per building: what eastside.js needs to hang the sign and the RECORDING light clear of the porch roof
OV = 0.50      # eave overhang past the side walls
RF = 0.45      # rake overhang past the front gable
RB = 0.30      # rake overhang past the back gable
TV = 0.18      # roof build-up, measured straight up: rafters + deck + shingles
SH = 0.03      # the shingle layer you see at the edges

def build(B):
    CUR[0] = B["id"]
    rnd = random.Random(B["id"])
    X0, X1 = B["x0"], B["x0"] + B["d"]
    Z0, Z1 = B["z0"], B["z1"]
    w = Z1 - Z0; zc = (Z0 + Z1) / 2; H = B["h"]
    p = PITCH; rise = w / 2 * p; Hr = H + rise          # Hr = underside of the roof at the ridge
    cs = math.cos(math.atan(p))
    Ls = w / 2 + OV                                      # ridge to the back of the fascia, level
    sE = Ls + 0.03 + 0.035                               # ridge to the drip edge of the shingles
    xa, xb = X0 - RF - 0.06, X1 + RB + 0.06              # shingle edges, front and back
    metal = B["kind"] == "metal"
    RM = "roofMetal" if metal else "roofShingle"
    TU = TILE if metal else TILE_U                       # metres one picture covers along the eave
    rc = roof_colour(B["roof"], B["kind"])
    trim = B["trim"]
    soffit = mul(mix(trim, [0.9, 0.9, 0.87], 0.35), 0.96) if sum(trim) / 3 > 0.55 else [0.84, 0.84, 0.80]   # dark trim keeps a light soffit
    dark_metal = [0.30, 0.31, 0.33]
    seed = rnd.random() * 40
    u_off = rnd.random()

    def S(side, x, s, dy):                               # a point in the slope's own frame
        return (x, Hr - s * p + dy, zc + side * s)

    def sbox(side, x0, x1, s0, s1, d0, d1, mat, col, skip="", wfn=None, d1b=None, uvfn=None):
        """A box that follows the slope: x along the ridge, s down the slope, d straight up from the
        underside plane. d1b = top height at x1 when the top tilts along x."""
        t1 = d1 if d1b is None else d1b
        c = [[[S(side, x0, s0, d0), S(side, x0, s0, d1)], [S(side, x0, s1, d0), S(side, x0, s1, d1)]],
             [[S(side, x1, s0, d0), S(side, x1, s0, t1)], [S(side, x1, s1, d0), S(side, x1, s1, t1)]]]
        prism(c, mat, col, skip, wfn, uvfn)

    chim = B.get("chimney"); flue = B.get("flue")
    stack = chim or flue
    stack_x = X0 + B["d"] * stack["along"] if stack else None

    # ---- weathering of the roof surface, per vertex -------------------------------------------
    def roof_weather(side, x, s):
        t = s / sE                                        # 0 ridge .. 1 eave
        big = noise.noise(Vector((x * 0.35 + seed, s * 0.45, side * 3.1)))            # broad patches
        mid = noise.noise(Vector((x * 1.1 + seed, s * 1.3, side * 7.7 + 5)))
        streak = max(0.0, noise.noise(Vector((x * 2.6 + seed, side * 2.0, 0.5)))) * t  # runs toward the eave
        m = 1.0 + 0.035 * big + 0.02 * mid - 0.10 * streak    # faint: only the runs toward the eave read
        m *= 1.05 - 0.05 * t                              # sun-bleached near the ridge
        m *= 1 - 0.13 * max(0.0, (t - 0.86) / 0.14)       # damp, dark eave band
        g = 0.0
        if side > 0 and not metal:                        # the north slope keeps a little green
            g = 0.06 * max(0.0, mid * 0.5 + 0.5) * (0.35 + 0.65 * t)
        if stack and side == stack["side"] and abs(x - stack_x) < 0.55 and s > stack["off"]:
            m *= 1 - 0.16 * max(0.0, 1 - (s - stack["off"]) / 2.6)                     # soot / rain streak below the stack
        if metal:
            m = 1 + (m - 1) * 0.6
        return (m * (1 - g * 0.8), m * (1 + g * 0.5), m * (1 - g * 1.2))

    # ---- the two slopes -------------------------------------------------------------------------
    S1 = 0.26                                            # first row clear of the ridge cap
    ns_ = max(1, round((sE - S1) / 0.45))
    srow = [0.0, S1] + [S1 + (sE - S1) * i / ns_ for i in range(1, ns_ + 1)]
    seam_n = int((X1 - X0 + RF + RB - 0.3) // 0.45)
    seam_x0 = (X0 - RF + X1 + RB) / 2 - seam_n * 0.45 / 2
    if metal:                                            # columns sit mid-pan, never under a seam
        xcol = [xa] + [seam_x0 + (k + 0.5) * 0.45 for k in range(-1, seam_n + 1) if xa + 0.1 < seam_x0 + (k + 0.5) * 0.45 < xb - 0.1] + [xb]
    else:
        nx = max(8, round((xb - xa) / 0.45))
        xcol = [xa + (xb - xa) * i / nx for i in range(nx + 1)]
    for side in (-1, 1):
        for i in range(len(xcol) - 1):
            xs = [xcol[i], xcol[i + 1]]
            for j in range(len(srow) - 1):
                s0, s1 = srow[j], srow[j + 1]
                pts = [S(side, xs[0], s0, TV), S(side, xs[1], s0, TV), S(side, xs[1], s1, TV), S(side, xs[0], s1, TV)]
                prm = [(xs[0], s0), (xs[1], s0), (xs[1], s1), (xs[0], s1)]
                uv = [((x - X0) / TU + u_off, ((sE - s) / cs) / TILE) for x, s in prm]
                col = [tuple(c * m for c, m in zip(rc, roof_weather(side, x, s))) for x, s in prm]
                face(pts, RM, col, uv=uv, hint=(0, 1, 0), weld=True)
        suv = lambda q: ((q[0] - X0) / TU + u_off, 0.02)
        # the edge of the roofing: eave lip, and the two rake lips
        sbox(side, xa, xb, Ls + 0.03, sE, TV - SH, TV, RM, mul(rc, 0.80), skip="+k-j", uvfn=suv)
        for (e0, e1) in ((xa, xa + 0.03), (xb - 0.03, xb)):
            sbox(side, e0, e1, 0, sE, TV - SH, TV, RM, mul(rc, 0.80), skip="+k", uvfn=suv)
        # a thin metal drip edge under the shingles along the eave
        sbox(side, xa + 0.03, xb - 0.03, Ls + 0.03, Ls + 0.05, TV - SH - 0.035, TV - SH, "metal", [0.80, 0.80, 0.80], skip="+k-j")
        # fascia along the eave, barge boards up both rakes
        sbox(side, X0 - RF - 0.03, X1 + RB + 0.03, Ls, Ls + 0.03, -0.05, TV - SH, "paint", trim, skip="+k",
             wfn=grime(Hr - Ls * p - 0.05, Hr - Ls * p + 0.15, 0.16, seed))
        for (e0, e1) in ((X0 - RF - 0.03, X0 - RF), (X1 + RB, X1 + RB + 0.03)):
            sbox(side, e0, e1, 0, Ls, -0.05, TV - SH, "paint", trim, skip="+k", wfn=speckle(0.06, 1.1, seed))
        # soffits: under the eave, and under the two rakes
        face([S(side, X0 - RF, w / 2 - 0.02, 0), S(side, X1 + RB, w / 2 - 0.02, 0), S(side, X1 + RB, Ls, 0), S(side, X0 - RF, Ls, 0)],
             "paint", soffit, hint=(0, -1, 0))
        face([S(side, X0 - RF, 0, 0), S(side, X0 + 0.02, 0, 0), S(side, X0 + 0.02, w / 2, 0), S(side, X0 - RF, w / 2, 0)],
             "paint", soffit, hint=(0, -1, 0))
        face([S(side, X1 - 0.02, 0, 0), S(side, X1 + RB, 0, 0), S(side, X1 + RB, w / 2, 0), S(side, X1 - 0.02, w / 2, 0)],
             "paint", soffit, hint=(0, -1, 0))

        if metal:
            # standing seams, real ones, every 0.45 m
            n = seam_n; x_first = seam_x0
            for k in range(n + 1):
                xs_ = x_first + k * 0.45
                sbox(side, xs_ - 0.011, xs_ + 0.011, 0.03, sE - 0.012, TV - 0.005, TV + 0.045, RM, mul(rc, 1.06), skip="-k-j",
                     uvfn=lambda q: (0.5, q[1] * 0.2))
            # gable trim over the top of the barge board
            for (e0, e1) in ((xa - 0.012, xa + 0.06), (xb - 0.06, xb + 0.012)):
                sbox(side, e0, e1, 0, sE + 0.006, TV - SH - 0.05, TV + 0.022, RM, mul(rc, 0.94), skip="", uvfn=lambda q: (0.5, q[1] * 0.2))
            # ridge cap flashing
            sbox(side, xa - 0.012, xb + 0.012, 0, 0.22, TV + 0.040, TV + 0.058, RM, mul(rc, 1.02), skip="-j-k", uvfn=lambda q: (q[0] * 0.2, 0.5))
            sbox(side, xa - 0.012, xb + 0.012, 0.205, 0.22, TV + 0.012, TV + 0.058, RM, mul(rc, 0.92), skip="+k-k", uvfn=lambda q: (q[0] * 0.2, 0.5))
            for (e0, e1) in ((xa - 0.012, xa + 0.06), (xb - 0.06, xb + 0.012)):      # closed ends: no slot of sky under the cap from the street
                sbox(side, e0, e1, 0, 0.22, TV + 0.018, TV + 0.058, RM, mul(rc, 0.94), skip="-j-k+k", uvfn=lambda q: (0.5, q[1] * 0.2))
        else:
            # ridge cap shingles: one piece every 0.30 m, each lapping the next
            k = 0; xk = xa
            while xk < xb - 0.02:
                x1 = min(xb, xk + 0.33)
                tone = 0.95 + rnd.random() * 0.07
                sbox(side, xk, x1, 0, 0.155, TV - 0.01, TV + 0.030, RM, mul(rc, tone), skip="-k-j", d1b=TV + 0.018,
                     uvfn=lambda q: ((q[0] - X0) / TU + u_off, 0.06))
                xk += 0.30; k += 1
            # two low box vents near the ridge on the back half
            if side == 1:
                for ax in (0.30, 0.52):
                    xv = X0 + B["d"] * ax
                    galv = [0.60, 0.61, 0.62]
                    # a slant-back box vent: a flat flange under the shingles, a hood that is low up-slope and
                    # tall down-slope, and the dark louvred mouth on the down-slope face
                    sbox(side, xv - 0.07, xv + 0.45, 0.54, 1.06, TV - 0.005, TV + 0.008, "metal", mul(galv, 0.86), skip="-k")
                    c = [[[S(side, xv, 0.62, TV - 0.01), S(side, xv, 0.62, TV + 0.035)], [S(side, xv, 0.98, TV - 0.01), S(side, xv, 0.98, TV + 0.15)]],
                         [[S(side, xv + 0.38, 0.62, TV - 0.01), S(side, xv + 0.38, 0.62, TV + 0.035)], [S(side, xv + 0.38, 0.98, TV - 0.01), S(side, xv + 0.38, 0.98, TV + 0.15)]]]
                    prism(c, "metal", galv, skip="-k")
                    face([S(side, xv + 0.03, 0.982, TV + 0.02), S(side, xv + 0.35, 0.982, TV + 0.02), S(side, xv + 0.35, 0.982, TV + 0.12), S(side, xv + 0.03, 0.982, TV + 0.12)],
                         "paint", [0.07, 0.07, 0.08], hint=(0, 0.3, side))
                    for lv in (0.045, 0.07, 0.095):
                        sbox(side, xv + 0.03, xv + 0.35, 0.983, 0.990, TV + lv, TV + lv + 0.012, "metal", mul(galv, 0.9), skip="-j")

        # ---- gutter and downspout --------------------------------------------------------------
        DETAIL[0] = True
        yE = Hr - Ls * p                                   # underside of the roof at the fascia
        zf = zc + side * (Ls + 0.03)                       # outer face of the fascia
        gcol = mul(trim, 0.97)
        gin = mul(trim, 0.55)                              # inside the trough: leaves, damp
        g0, g1 = X0 - RF, X1 + RB
        gw = grime(yE - 0.01, yE + 0.11, 0.10, seed + 3)
        wbox(g0, g1, yE, yE + 0.11, zf, zf + side * 0.010, "paint", gcol, skip="-y", wfn=gw)                 # back
        wbox(g0, g1, yE - 0.01, yE + 0.002, zf, zf + side * 0.085, "paint", gcol, skip="+y", wfn=gw)         # bottom, outside
        face([(g0, yE + 0.012, zf + side * 0.01), (g1, yE + 0.012, zf + side * 0.01), (g1, yE + 0.012, zf + side * 0.085), (g0, yE + 0.012, zf + side * 0.085)],
             "paint", gin, hint=(0, 1, 0))                                                                     # bottom, inside
        c = [[[(g0, yE - 0.01, zf + side * 0.080), (g0, yE + 0.095, zf + side * 0.118)], [(g0, yE - 0.01, zf + side * 0.092), (g0, yE + 0.095, zf + side * 0.130)]],
             [[(g1, yE - 0.01, zf + side * 0.080), (g1, yE + 0.095, zf + side * 0.118)], [(g1, yE - 0.01, zf + side * 0.092), (g1, yE + 0.095, zf + side * 0.130)]]]
        prism(c, "paint", gcol, skip="-k", wfn=gw)                                                            # front, leaning out
        wbox(g0, g1, yE + 0.085, yE + 0.108, zf + side * 0.118, zf + side * 0.142, "paint", gcol, wfn=gw)     # the rolled bead
        for xe in (g0, g1 - 0.01):
            wbox(xe, xe + 0.01, yE - 0.01, yE + 0.10, zf, zf + side * 0.13, "paint", gcol, wfn=gw)           # end caps
        xd = X0 + 0.55
        zw = zc + side * w / 2                             # the side wall
        dc = mul(trim, 0.95)
        dw = speckle(0.05, 1.5, seed)
        wbox(xd, xd + 0.07, yE - 0.12, yE - 0.008, zf + side * 0.018, zf + side * 0.073, "paint", dc, skip="+y", wfn=dw)   # outlet
        ya, za = yE - 0.10, zf + side * 0.045
        yb, zb = yE - 0.62, zw + side * 0.040
        c = [[[(xd, ya - 0.045, za - side * 0.02), (xd, ya + 0.03, za + side * 0.03)], [(xd, yb - 0.03, zb - side * 0.028), (xd, yb + 0.045, zb + side * 0.03)]],
             [[(xd + 0.07, ya - 0.045, za - side * 0.02), (xd + 0.07, ya + 0.03, za + side * 0.03)], [(xd + 0.07, yb - 0.03, zb - side * 0.028), (xd + 0.07, yb + 0.045, zb + side * 0.03)]]]
        prism(c, "paint", dc, wfn=dw)                                                                         # the offset back to the wall
        wbox(xd, xd + 0.07, 0.30, yb + 0.03, zw + side * 0.012, zw + side * 0.068, "paint", dc, skip="+y", wfn=grime(0.2, 1.6, 0.14, seed))  # the long drop
        c = [[[(xd, 0.36, zw + side * 0.012), (xd, 0.36, zw + side * 0.068)], [(xd, 0.10, zw + side * 0.25), (xd, 0.155, zw + side * 0.275)]],
             [[(xd + 0.07, 0.36, zw + side * 0.012), (xd + 0.07, 0.36, zw + side * 0.068)], [(xd + 0.07, 0.10, zw + side * 0.25), (xd + 0.07, 0.155, zw + side * 0.275)]]]
        prism(c, "paint", mul(dc, 0.9), wfn=dw)                                                               # the kick-out at the ground
        for ys in (1.25, 3.0):
            wbox(xd - 0.012, xd + 0.082, ys, ys + 0.035, zw, zw + side * 0.078, "metal", [0.72, 0.72, 0.72])
        DETAIL[0] = False

    # ---- chimney / flue / vents ---------------------------------------------------------------
    def roof_y(side, s):                                   # top of the roofing at a point on a slope
        return Hr - s * p + TV

    if chim:
        sd, s0 = chim["side"], chim["off"]
        cx0, cx1 = stack_x - 0.38, stack_x + 0.38
        sa, sb = s0 - 0.31, s0 + 0.31
        za, zb = zc + sd * sa, zc + sd * sb
        ytop = Hr + TV + 0.85
        ybase = roof_y(sd, sb) - 0.25
        brick = [0.56, 0.36, 0.31]
        def soot(pp):
            t = max(0.0, min(1.0, (pp.y - (ytop - 0.9)) / 0.9))
            nz = noise.noise(Vector((pp.x * 2.1, pp.y * 2.1, pp.z * 2.1))) * 0.07
            m = 1.0 - 0.30 * t * t + nz
            return (m, m * 0.98, m * 0.97)
        ys = [ybase, ybase + (ytop - ybase) * 0.5, ytop - 0.22]
        for a, b in zip(ys, ys[1:]):
            wbox(cx0, cx1, a, b, za, zb, "brick", brick, skip="-y+y", wfn=soot)
        wbox(cx0 - 0.045, cx1 + 0.045, ytop - 0.22, ytop - 0.11, min(za, zb) - 0.045, max(za, zb) + 0.045, "brick", mul(brick, 0.92), wfn=soot)   # corbel
        wbox(cx0, cx1, ytop - 0.11, ytop, za, zb, "brick", mul(brick, 0.9), skip="-y+y", wfn=soot)
        wbox(cx0 - 0.07, cx1 + 0.07, ytop, ytop + 0.085, min(za, zb) - 0.07, max(za, zb) + 0.07, "concrete", [0.78, 0.76, 0.72], wfn=speckle(0.08, 3.0))  # cap
        cyl(stack_x, (za + zb) / 2, ytop + 0.085, ytop + 0.36, 0.125, 0.115, 8, "concrete", [0.74, 0.42, 0.30], cap=False)     # clay pot
        cyl(stack_x, (za + zb) / 2, ytop + 0.10, ytop + 0.30, 0.09, 0.09, 8, "metal", [0.06, 0.06, 0.06], cap=True)          # the dark inside of it
        # lead flashing where it meets the roof: an apron low side, steps up the sides, a back pan
        lead = [0.33, 0.34, 0.36]                         # weathered lead: dark, close to the roof, so it never reads as a bright patch
        sbox(sd, cx0 - 0.02, cx1 + 0.02, sb, sb + 0.16, TV - 0.005, TV + 0.012, "metal", lead, skip="-k")
        sbox(sd, cx0 - 0.02, cx1 + 0.02, sb, sb + 0.014, TV, TV + 0.20, "metal", lead, skip="-k")
        sbox(sd, cx0 - 0.02, cx1 + 0.02, sa - 0.014, sa, TV, TV + 0.17, "metal", lead, skip="-k")
        for (e0, e1) in ((cx0 - 0.014, cx0), (cx1, cx1 + 0.014)):
            sbox(sd, e0, e1, sa, sb, TV, TV + 0.17, "metal", lead, skip="-k")
        for (e0, e1) in ((cx0 - 0.11, cx0), (cx1, cx1 + 0.11)):
            sbox(sd, e0, e1, sa - 0.05, sb + 0.1, TV - 0.005, TV + 0.010, "metal", lead, skip="-k")
    if flue:
        sd, s0 = flue["side"], flue["off"]
        fz = zc + sd * s0
        yr = roof_y(sd, s0)
        steel = [0.62, 0.63, 0.65]
        sbox(sd, stack_x - 0.26, stack_x + 0.26, s0 - 0.28, s0 + 0.30, TV - 0.005, TV + (0.052 if metal else 0.012), "metal", [0.45, 0.46, 0.48], skip="-k")
        cyl(stack_x, fz, yr - 0.1, yr + 0.20, 0.21, 0.115, 10, "metal", [0.45, 0.46, 0.48], cap=False)         # the cone boot
        cyl(stack_x, fz, yr + 0.1, Hr + TV + 0.70, 0.10, 0.10, 10, "metal", steel, cap=True,
            wfn=lambda pp: ((0.82, 0.80, 0.78) if pp.y > Hr + TV + 0.45 else (1, 1, 1)))                       # the pipe, sooty at the top
        cyl(stack_x, fz, yr + 0.26, yr + 0.30, 0.15, 0.105, 10, "metal", steel, cap=False)                     # storm collar
        cyl(stack_x, fz, Hr + TV + 0.78, Hr + TV + 0.88, 0.19, 0.03, 10, "metal", mul(steel, 0.85), cap=True)  # rain cap
        cyl(stack_x, fz, Hr + TV + 0.775, Hr + TV + 0.785, 0.03, 0.19, 10, "metal", [0.2, 0.2, 0.2], cap=False)
        for a in range(3):                                                                                      # cap legs
            ang = a * math.tau / 3 + 0.4
            lx, lz = stack_x + math.cos(ang) * 0.09, fz + math.sin(ang) * 0.09
            wbox(lx - 0.008, lx + 0.008, Hr + TV + 0.69, Hr + TV + 0.79, lz - 0.008, lz + 0.008, "metal", steel, skip="-y+y")
    # one plumbing vent on every roof (south slope, toward the back)
    pvx, pvs = X0 + B["d"] * 0.42, 2.3
    if stack and stack["side"] == -1 and abs(stack_x - pvx) < 1.2:
        pvx = X0 + B["d"] * 0.30
    pvz = zc - pvs; pvy = roof_y(-1, pvs)
    sbox(-1, pvx - 0.17, pvx + 0.17, pvs - 0.17, pvs + 0.2, TV - 0.005, TV + (0.052 if metal else 0.010), "metal", [0.40, 0.41, 0.43], skip="-k")
    cyl(pvx, pvz, pvy - 0.08, pvy + 0.12, 0.12, 0.055, 8, "metal", [0.40, 0.41, 0.43], cap=False)
    cyl(pvx, pvz, pvy + 0.05, pvy + 0.42, 0.045, 0.045, 8, "paint", [0.86, 0.86, 0.84], cap=True)
    if B.get("mast"):                                      # a flashing collar where the TV mast comes through the ridge
        mx = X0 + B["d"] * 0.6
        cyl(mx, zc, Hr + TV - 0.02, Hr + TV + 0.22, 0.34, 0.24, 10, "metal", [0.45, 0.46, 0.48], cap=True)

    # ---- front gable: vent, knee braces --------------------------------------------------------
    DETAIL[0] = True
    yv = H + rise * 0.47
    vz = 0.30
    wbox(X0 - 0.045, X0, yv - 0.06, yv + 0.66, zc - vz - 0.06, zc + vz + 0.06, "paint", trim, skip="+x")                     # frame
    face([(X0 - 0.047, yv, zc - vz), (X0 - 0.047, yv + 0.6, zc - vz), (X0 - 0.047, yv + 0.6, zc + vz), (X0 - 0.047, yv, zc + vz)],
         "paint", [0.10, 0.10, 0.10], hint=(-1, 0, 0))                                                                       # the dark behind the slats
    for i in range(6):
        y0 = yv + 0.012 + i * 0.1
        c = [[[(X0 - 0.050, y0 + 0.045, zc - vz), (X0 - 0.050, y0 + 0.075, zc - vz)], [(X0 - 0.050, y0 + 0.045, zc + vz), (X0 - 0.050, y0 + 0.075, zc + vz)]],
             [[(X0 - 0.085, y0, zc - vz), (X0 - 0.085, y0 + 0.03, zc - vz)], [(X0 - 0.085, y0, zc + vz), (X0 - 0.085, y0 + 0.03, zc + vz)]]]
        prism(c, "paint", mul(trim, 0.93), skip="-j+j")
    for bz in (zc, zc - w / 4, zc + w / 4, Z0 + 0.22, Z1 - 0.22):
        s = abs(bz - zc)
        yu = Hr - (s + 0.05) * p                           # soffit height at the low side of the brace
        t = 0.05
        bc = mul(trim, 0.98)
        wbox(X0 - 0.085, X0, yu - 0.58, yu - 0.02, bz - t, bz + t, "paint", bc, skip="+x+y", wfn=grime(yu - 0.6, yu - 0.1, 0.10, seed))   # leg on the wall
        wbox(X0 - RF - 0.02, X0, yu - 0.115, yu - 0.015, bz - t, bz + t, "paint", bc, skip="+x")                                     # arm under the soffit
        c = [[[(X0 - 0.085, yu - 0.56, bz - t * 0.8), (X0 - 0.085, yu - 0.46, bz - t * 0.8)], [(X0 - 0.085, yu - 0.56, bz + t * 0.8), (X0 - 0.085, yu - 0.46, bz + t * 0.8)]],
             [[(X0 - RF + 0.02, yu - 0.115, bz - t * 0.8), (X0 - RF + 0.10, yu - 0.115, bz - t * 0.8)], [(X0 - RF + 0.02, yu - 0.115, bz + t * 0.8), (X0 - RF + 0.10, yu - 0.115, bz + t * 0.8)]]]
        prism(c, "paint", bc, skip="")                                                                                               # the strut

    DETAIL[0] = False
    # ---- porch roof -----------------------------------------------------------------------------
    PP = PARAMS["porch"]
    yw, q = 3.30, 0.14                                     # height at the wall, fall per metre: clear of the window heads
                                                           # (3.12) at the wall, down onto the beam (2.86) at the posts
    xo = X0 - 2.78; hz = 2.72
    top = lambda x: yw - q * (X0 - x)
    nxp, nzp = 4, 6
    for i in range(nxp):
        for j in range(nzp):
            xs = [xo - 0.055 + (X0 - xo + 0.055) * (i + a) / nxp for a in (0, 1)]
            zs = [zc - hz - 0.055 + (2 * hz + 0.11) * (j + a) / nzp for a in (0, 1)]
            prm = [(xs[0], zs[0]), (xs[0], zs[1]), (xs[1], zs[1]), (xs[1], zs[0])]
            pts = [(x, top(x), z) for x, z in prm]
            uv = [(z / TU + u_off, (x - (xo - 0.055)) / TILE) for x, z in prm]
            def pw(x, z):
                t = 1 - (x - xo) / (X0 - xo)
                m = 1 + 0.07 * noise.noise(Vector((x * 0.9 + seed, z * 0.9, 9.0))) - 0.10 * max(0, (t - 0.8) / 0.2)
                m *= 1 - 0.12 * max(0.0, 1 - (X0 - x) / 0.5)   # dirt against the wall
                return m
            col = [mul(rc, pw(x, z) * 0.78) for x, z in prm]         # nearly flat, so it takes more sky: keep it as dark as the main slopes read
            face(pts, RM, col, uv=uv, hint=(0, 1, 0), weld=True)
    lipc = mul(rc, 0.8)
    pc = lambda x0, x1, z0, z1, d0, d1: [[[(x0, top(x0) + d0, z0), (x0, top(x0) + d1, z0)], [(x0, top(x0) + d0, z1), (x0, top(x0) + d1, z1)]],
                                         [[(x1, top(x1) + d0, z0), (x1, top(x1) + d1, z0)], [(x1, top(x1) + d0, z1), (x1, top(x1) + d1, z1)]]]
    luv = lambda pp: (pp[2] / TU, 0.02)
    FH = 0.21                                              # the porch fascia: a real board, like the main roof's
    prism(pc(xo - 0.055, xo, zc - hz - 0.055, zc + hz + 0.055, -0.035, 0), RM, lipc, skip="+k+i", uvfn=luv)       # roofing edge, front
    prism(pc(xo, X0, zc - hz - 0.055, zc - hz - 0.02, -0.035, 0), RM, lipc, skip="+k", uvfn=luv)                 # and the two sides
    prism(pc(xo, X0, zc + hz + 0.02, zc + hz + 0.055, -0.035, 0), RM, lipc, skip="+k", uvfn=luv)
    prism(pc(xo - 0.03, xo - 0.012, zc - hz - 0.045, zc + hz + 0.045, -0.06, -0.035), "metal", [0.80, 0.80, 0.80], skip="+k")   # drip edge
    fw = grime(top(xo) - FH, top(xo), 0.14, seed + 7)
    prism(pc(xo - 0.028, xo, zc - hz - 0.028, zc + hz + 0.028, -FH, -0.035), "paint", trim, skip="+k", wfn=fw)   # fascia, front
    prism(pc(xo, X0, zc - hz - 0.028, zc - hz, -FH, -0.035), "paint", trim, skip="+k", wfn=speckle(0.05, 1.3, seed))   # fascia, sides
    prism(pc(xo, X0, zc + hz, zc + hz + 0.028, -FH, -0.035), "paint", trim, skip="+k", wfn=speckle(0.05, 1.3, seed))
    face([(xo, top(xo) - 0.13, zc - hz), (X0, top(X0) - 0.13, zc - hz), (X0, top(X0) - 0.13, zc + hz), (xo, top(xo) - 0.13, zc + hz)],
         "paint", mul(soffit, 1.0), hint=(0, -1, 0))                                                               # the porch ceiling
    px = X0 - PP["postX"]
    wbox(px - 0.01, px + 0.15, 2.66, 2.86, zc - hz, zc + hz, "paint", trim, skip="+y", wfn=speckle(0.04, 1.2, seed))   # the beam on the posts
    for sgn in (-1, 1):
        zp = zc + sgn * (PP["postHalf"] - 0.07)                                                                    # inner face of the post
        c = [[[(px + 0.03, 2.22, zp), (px + 0.03, 2.32, zp)], [(px + 0.03, 2.66, zp - sgn * 0.44), (px + 0.03, 2.66, zp - sgn * 0.33)]],
             [[(px + 0.11, 2.22, zp), (px + 0.11, 2.32, zp)], [(px + 0.11, 2.66, zp - sgn * 0.44), (px + 0.11, 2.66, zp - sgn * 0.33)]]]
        prism(c, "paint", trim)                                                                                    # knee braces, post to beam
    FL = 0.07                                              # flashing at the wall: stops short of the roofing edge at both ends
    wbox(X0 - 0.03, X0, yw - 0.01, yw + FL, zc - hz, zc + hz, "metal", [0.33, 0.34, 0.36], skip="+x-y")
    PORCH[B["id"]] = dict(top=round(yw + FL, 3), edgeX=round(xo - 0.028, 3), under=round(top(xo) - FH, 3))

    # ---- things that only block and bounce light ---------------------------------------------
    wa = [min(0.8, c * c * 0.75 + 0.05) for c in B["wall"]]
    alb = sum(wa) / 3
    def obox(x0, x1, y0, y1, z0, z1, a):
        c = [(x0, y0, z0), (x1, y0, z0), (x1, y0, z1), (x0, y0, z1), (x0, y1, z0), (x1, y1, z0), (x1, y1, z1), (x0, y1, z1)]
        for q_ in ((0, 1, 2, 3), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)):
            OCCL.append(([c[i] for i in q_], a, q_ in ((0, 1, 2, 3), (4, 5, 6, 7))))      # last = a lid the real building does not have
    obox(X0, X1, 0, H, Z0, Z1, alb)
    OCCL.append(([(X0, H, Z0), (X0, Hr, zc), (X0, H, Z1)], alb, False))
    OCCL.append(([(X1, H, Z0), (X1, Hr, zc), (X1, H, Z1)], alb, False))
    obox(X0 - 2.4, X0, 0, 0.24, zc - 2.4, zc + 2.4, 0.22)                                # porch deck
    for sgn in (-1, 1):
        obox(px, px + 0.14, 0.24, 2.92, zc + sgn * PP["postHalf"] - 0.07, zc + sgn * PP["postHalf"] + 0.07, 0.6)
    # ---- the soft shadow the roof and porch throw on the walls (a multiply decal, 2 cm off the wall) ----
    def shade(pts, hint):
        a, b_, c_, d_ = pts
        for tri in ((a, b_, c_), (a, c_, d_)):
            face(list(tri), "wallShade", [1, 1, 1], hint=hint, weld=True)
    def gable_wall(xw, hint, step):
        n = max(2, round(w / step)); n += n % 2            # an even count puts a column on the ridge line
        zs = [Z0 + w * i / n for i in range(n + 1)]
        base = [H * i / max(1, round(H / 0.5)) for i in range(max(1, round(H / 0.5)) + 1)]
        def col(z):
            yt = H + (w / 2 - abs(z - zc)) * p
            return base + [max(H, yt - dk) for dk in (2.6, 1.5, 0.8, 0.4, 0.15, 0.0)]
        for i in range(n):
            ca, cb = col(zs[i]), col(zs[i + 1])
            for j in range(len(ca) - 1):
                shade([(xw, ca[j], zs[i]), (xw, cb[j], zs[i + 1]), (xw, cb[j + 1], zs[i + 1]), (xw, ca[j + 1], zs[i])], hint)
    gable_wall(X0 - 0.02, (-1, 0, 0), 0.5)
    gable_wall(X1 + 0.02, (1, 0, 0), 1.0)
    rows = [0.0] + [H - dk for dk in (2.6, 1.5, 0.8, 0.4, 0.15, 0.0)]
    nxw = max(2, round(B["d"] / 0.5))
    for side in (-1, 1):
        zw = zc + side * (w / 2 + 0.02)
        for i in range(nxw):
            xs = [X0 + B["d"] * i / nxw, X0 + B["d"] * (i + 1) / nxw]
            for j in range(len(rows) - 1):
                shade([(xs[0], rows[j], zw), (xs[1], rows[j], zw), (xs[1], rows[j + 1], zw), (xs[0], rows[j + 1], zw)], (0, 0, side))
    return dict(id=B["id"], ridge=Hr + TV, eave=Hr - Ls * p, porch=PORCH[B["id"]])

# ----------------------------------------------------------------------------------------------
# light: soft sky + one bounce, gathered per corner with Blender's BVH
# ----------------------------------------------------------------------------------------------
def hemi_dirs(n):
    out = []
    for i in range(n):                                  # cosine-weighted, evenly spread
        u = (i + 0.5) / n; r = math.sqrt(u); th = i * 2.399963229728653
        out.append((r * math.cos(th), r * math.sin(th), math.sqrt(1 - u)))
    return out
DIRS = hemi_dirs(96)
GROUND = [(150, -50, 450, 350)]     # x0, z0, x1, z1 of the ground the light bounces off
DIRS_SMALL = [None]                 # part 2: fewer rays for the many small unwelded parts (None = the same 96)

def bake_light():
    t0 = time.time()
    def tree(keep):
        verts, polys, albedo, fnor = [], [], [], []
        def add(pts, a):
            base = len(verts); verts.extend([tuple(p) for p in pts]); polys.append(tuple(range(base, base + len(pts)))); albedo.append(a)
            a_, b_, d_ = v3(pts[0]), v3(pts[1]), v3(pts[-1]); n = (b_ - a_).cross(d_ - a_); n.normalize(); fnor.append(n)
        for f in FACES:
            if f["mat"] == "wallShade" or not keep(f): continue      # the shade is a film on the wall, it blocks nothing
            c = f["c"][0]; add(f["p"], min(0.85, (sum(c) / 3 * 0.8) ** 2 + 0.02))
        for pts, a, _lid in OCCL:
            add(pts, a)
        gx0, gz0, gx1, gz1 = GROUND[0]
        add([(gx0, 0, gz0), (gx1, 0, gz0), (gx1, 0, gz1), (gx0, 0, gz1)], 0.24)          # the ground: grass, paths
        return BVHTree.FromPolygons(verts, polys, all_triangles=False, epsilon=0.0), albedo, fnor
    ALL = tree(lambda f: True)
    BIG = tree(lambda f: not f["detail"])
    GROUND_E = 1.9      # what the ground sends back up: sky plus sun on it, on a clear day
    def gather(ctx, pnt, n, dirs=DIRS):
        bvh, albedo, fnor = ctx
        up = Vector((0, 1, 0)) if abs(n.y) < 0.95 else Vector((1, 0, 0))
        t = up.cross(n); t.normalize(); b = n.cross(t)
        e = 0.0
        for dx, dy, dz in dirs:
            d = t * dx + b * dy + n * dz
            hit = bvh.ray_cast(pnt, d, 9.0)
            if hit[0] is None:
                e += 1.0 if d.y > 0 else 0.24 * GROUND_E
            else:
                i = hit[2]; hn = fnor[i]
                if hn.dot(d) > 0: hn = -hn
                # light the thing we hit is itself standing in (open-sky guess), times its colour
                ein = (0.5 + 0.5 * hn.y) * (GROUND_E if hn.y > 0.9 else 1.0) + (0.5 - 0.5 * hn.y) * 0.24 * GROUND_E
                near = min(1.0, hit[3] / 0.6)             # tight corners trap the bounce too
                e += albedo[i] * ein * (0.35 + 0.65 * near)
        e /= len(dirs)
        e0 = (0.5 + 0.5 * n.y) + (0.5 - 0.5 * n.y) * 0.24 * GROUND_E    # the same surface with nothing around it
        return max(0.0, min(1.0, e / e0))
    nrays = 0; cache = {}
    for f in FACES:
        pts = f["p"]; cen = sum(pts, Vector((0, 0, 0))) / len(pts)
        shade = f["mat"] == "wallShade"
        ctx = BIG if shade or f.get("soft") else ALL     # soft (part 2): the town's coarse roofing grids ignore small things standing on them
        ao = []
        for i, pnt in enumerate(pts):
            n = f["ns"][i] if f["ns"] else f["n"]
            if f["weld"]:
                key = (shade, round(pnt.x, 3), round(pnt.y, 3), round(pnt.z, 3), round(n.x, 2), round(n.y, 2), round(n.z, 2))
                if key not in cache:
                    v = gather(ctx, pnt + n * 0.03, n); nrays += len(DIRS)
                    cache[key] = min(1.0, v / 0.93) ** 1.5 if shade else v   # the wall shade reads a little deeper than the bare
                    # number, and open wall is exactly "no shade": the film never adds a tone of its own there
                ao.append(cache[key])
            else:
                ds = DIRS_SMALL[0] or DIRS
                ao.append(gather(ctx, pnt + (cen - pnt) * 0.14 + f["n"] * 0.012, n, ds)); nrays += len(ds)
        f["ao"] = ao
    print("light: %d rays, %.1f s" % (nrays, time.time() - t0))

# ----------------------------------------------------------------------------------------------
# is every roof closed?  (the town's building inspector does not reach the east side, so the same
# questions are asked here: any hole from the sky, any line of sight from outside into the roof space)
# ----------------------------------------------------------------------------------------------
def check_closed():
    verts, polys = [], []
    def add(pts):
        base = len(verts); verts.extend([tuple(p) for p in pts]); polys.append(tuple(range(base, base + len(pts))))
    for f in FACES:
        if f["mat"] != "wallShade": add(f["p"])
    for pts, _a, lid in OCCL:
        if not lid: add(pts)                                  # walls and gables as eastside.js draws them, no lids
    bvh = BVHTree.FromPolygons(verts, polys, all_triangles=False, epsilon=0.0)
    bad = 0
    for B in PARAMS["buildings"]:
        X0, X1, Z0, Z1, H = B["x0"], B["x0"] + B["d"], B["z0"], B["z1"], B["h"]
        w = Z1 - Z0; zc = (Z0 + Z1) / 2; rise = w / 2 * PITCH
        holes = 0; n = 0
        x = X0 + 0.1
        while x < X1:
            z = Z0 + 0.1
            while z < Z1:
                n += 1
                hit = bvh.ray_cast(Vector((x, 60.0, z)), Vector((0, -1, 0)), 100.0)
                if hit[0] is None or hit[0].y < H - 0.001: holes += 1
                z += 0.2
            x += 0.2
        # lines of sight: from all round the building, at eye height and above, to points inside the roof space
        targets = []
        x = X0 + 0.25
        while x < X1:
            z = Z0 + 0.25
            while z < Z1:
                top = H + (w / 2 - abs(z - zc)) * PITCH
                for y in (H + 0.04, H + (top - H) * 0.5, top - 0.06):
                    if y < top - 0.02: targets.append(Vector((x, y, z)))
                z += 0.5
            x += 0.5
        eyes = []
        for ey in (0.4, 1.66, 3.0, 4.5, 6.5, 9.0, 14.0, 25.0):
            for t in range(24):
                a = t / 24 * math.tau
                for r in (1.2, 3.0, 8.0):
                    e = Vector(((X0 + X1) / 2 + math.cos(a) * (B["d"] / 2 + r) * 1.2, ey, zc + math.sin(a) * (w / 2 + r) * 1.2))
                    under = X0 - 0.6 < e.x < X1 + 0.45 and Z0 - 0.7 < e.z < Z1 + 0.7
                    if under and e.y > H - 0.45: continue           # that spot is inside the roof itself, nobody can stand there
                    eyes.append(e)
        sight = 0; rays = 0
        for i, tg in enumerate(targets):
            for e in eyes[i % 3::3]:
                d = tg - e; dist = d.length; rays += 1
                hit = bvh.ray_cast(e, d / dist, dist - 0.01)
                if hit[0] is None:
                    sight += 1
                    if sight <= 6: print('     open: eye %s -> %s' % (tuple(round(v, 2) for v in e), tuple(round(v, 2) for v in tg)))
        print("  %-13s roof holes %d of %d sky rays; lines of sight into the roof space %d of %d" % (B["id"], holes, n, sight, rays))
        bad += holes + sight
    print("roof check: %s" % ("PASS, every roof is closed" if not bad else "FAIL, %d open rays" % bad))
    return bad

# ----------------------------------------------------------------------------------------------
# write the .glb (glTF 2.0, KHR_mesh_quantization: short positions, byte normals and colours)
# ----------------------------------------------------------------------------------------------
MAT_TRIS = {}
MATS = {
    "roofShingle": dict(texture="roof_shingle.jpg", tile=TILE, rough=0.62, metal=0.0),
    "roofMetal": dict(texture="roof_metal.jpg", tile=TILE, rough=0.36, metal=0.30),
    "paint": dict(town="paint"), "metal": dict(town="metal"), "brick": dict(town="brick"), "concrete": dict(town="concrete"),
    "wallShade": dict(decal=True, floor=0.42),     # alpha of each vertex = how much sky light reaches the wall there
}

def write_glb(path, infos, mats=None, compact=False, extras=None):
    """mats / compact / extras are for part 2 (the town): its own material table; a smaller file (no
    normals: every town face is flat and the page works them out; pictures' uv as shorts; faces split
    by which town mesh they go into); and what each roof says about itself."""
    MATS_ = mats or MATS
    bin_ = bytearray(); views = []; accs = []; meshes = []; nodes = []
    matnames = list(MATS_.keys())
    def view(data, target=None, stride=None):
        while len(bin_) % 4: bin_.append(0)
        v = dict(buffer=0, byteOffset=len(bin_), byteLength=len(data))
        if target: v["target"] = target
        if stride: v["byteStride"] = stride
        bin_.extend(data); views.append(v); return len(views) - 1
    stats = {}
    for info in infos:
        bid = info["id"]
        fs = [f for f in FACES if f["b"] == bid]
        lo = Vector((1e9, 1e9, 1e9)); hi = Vector((-1e9, -1e9, -1e9))
        for f in fs:
            for q in f["p"]:
                for k in range(3):
                    lo[k] = min(lo[k], q[k]); hi[k] = max(hi[k], q[k])
        size = hi - lo
        prims = []; nv_all = 0; nt_all = 0
        for mi, mn, to in [(i, m, t) for i, m in enumerate(matnames) for t in ((None, "rf", "b", "dt") if compact else (None,))]:
            mf = [f for f in fs if f["mat"] == mn and f.get("to") == to]
            if mn == "wallShade":                          # open wall needs no film: only the shaded parts are drawn (less blending for the phone)
                mf = [f for f in mf if min(f["ao"]) < 0.996]
            if not mf: continue
            MAT_TRIS[mn] = MAT_TRIS.get(mn, 0) + sum(len(f["p"]) - 2 for f in mf)
            index = {}; P = bytearray(); N = bytearray(); U = bytearray(); C = bytearray(); idx = []
            own_uv = "texture" in MATS_[mn]
            if compact and own_uv:
                us = [u for f in mf for u, _v in f["uv"]]; vs_ = [v for f in mf for _u, v in f["uv"]]
                uvr = (min(us), min(vs_), max(1e-6, max(us) - min(us)), max(1e-6, max(vs_) - min(vs_)))
            for f in mf:
                ids = []
                for i, q in enumerate(f["p"]):
                    n = f["ns"][i] if f["ns"] else f["n"]
                    ao = f["ao"][i]
                    # the light goes into alpha (the town's shader dims the sky light by it) and, more
                    # gently, into the colour itself, so a deep corner is darker in sunlight as well
                    k = 0.62 + 0.38 * ao
                    col = tuple(max(0, min(255, round(c * k * 255))) for c in f["c"][i]) + (max(0, min(255, round(ao * 255))),)
                    uv = f["uv"][i] if f["uv"] else (0.0, 0.0)
                    qp = tuple(round((q[k_] - lo[k_]) / size[k_] * 65535) if size[k_] > 0 else 0 for k_ in range(3))
                    qn = tuple(max(-127, min(127, round(c * 127))) for c in n)
                    key = (qp, qn, round(uv[0], 4), round(uv[1], 4), col)
                    j = index.get(key)
                    if j is None:
                        j = len(index); index[key] = j
                        P += struct.pack("<3Hxx", *qp); C += struct.pack("<4B", *col)
                        if not compact:
                            N += struct.pack("<3bx", *qn); U += struct.pack("<2f", uv[0], 1.0 - uv[1])
                        elif own_uv:
                            U += struct.pack("<2H", round((uv[0] - uvr[0]) / uvr[2] * 65535), round((uv[1] - uvr[1]) / uvr[3] * 65535))
                    ids.append(j)
                idx += [ids[0], ids[1], ids[2]]
                if len(ids) == 4: idx += [ids[0], ids[2], ids[3]]
            nv = len(index); assert nv < 65536
            a = {}
            accs.append(dict(bufferView=view(P, 34962, 8), componentType=5123, normalized=True, count=nv, type="VEC3", min=[0, 0, 0], max=[1, 1, 1])); a["POSITION"] = len(accs) - 1
            if not compact:
                accs.append(dict(bufferView=view(N, 34962, 4), componentType=5120, normalized=True, count=nv, type="VEC3")); a["NORMAL"] = len(accs) - 1
                accs.append(dict(bufferView=view(U, 34962), componentType=5126, count=nv, type="VEC2")); a["TEXCOORD_0"] = len(accs) - 1
            elif own_uv:
                accs.append(dict(bufferView=view(U, 34962, 4), componentType=5123, normalized=True, count=nv, type="VEC2")); a["TEXCOORD_0"] = len(accs) - 1
            accs.append(dict(bufferView=view(C, 34962), componentType=5121, normalized=True, count=nv, type="VEC4")); a["COLOR_0"] = len(accs) - 1
            accs.append(dict(bufferView=view(struct.pack("<%dH" % len(idx), *idx), 34963), componentType=5123, count=len(idx), type="SCALAR"))
            prims.append(dict(attributes=a, indices=len(accs) - 1, material=mi))
            if compact:
                prims[-1]["extras"] = dict(to=to or "b")
                if own_uv: prims[-1]["extras"]["uv"] = [round(v, 6) for v in uvr]
            nv_all += nv; nt_all += len(idx) // 3
        meshes.append(dict(name=bid + "-roof", primitives=prims))
        nodes.append(dict(name=bid, mesh=len(meshes) - 1, translation=[lo.x, lo.y, lo.z], scale=[size.x, size.y, size.z],
                          extras=extras(info) if extras else dict(ridge=round(info["ridge"], 3), eave=round(info["eave"], 3), porch=info["porch"])))
        stats[bid] = (nv_all, nt_all)
    images = []; textures = []; materials = []
    for mn in matnames:
        m = MATS_[mn]; g = dict(name=mn, extras=m, pbrMetallicRoughness=dict(roughnessFactor=m.get("rough", 0.9), metallicFactor=m.get("metal", 0.0)))
        if m.get("decal"):
            g["alphaMode"] = "BLEND"; g["pbrMetallicRoughness"]["baseColorFactor"] = [0, 0, 0, 0.0]
        if "texture" in m:
            images.append(dict(uri=m["texture"])); textures.append(dict(source=len(images) - 1, sampler=0))
            g["pbrMetallicRoughness"]["baseColorTexture"] = dict(index=len(textures) - 1)
        materials.append(g)
    while len(bin_) % 4: bin_.append(0)
    doc = dict(asset=dict(version="2.0", generator="Heartbeat Observatory world3/roofs/build/roofs.py (Blender %s)" % bpy.app.version_string),
               extensionsUsed=["KHR_mesh_quantization"], extensionsRequired=["KHR_mesh_quantization"],
               scene=0, scenes=[dict(nodes=list(range(len(nodes))))], nodes=nodes, meshes=meshes, materials=materials,
               images=images, textures=textures, samplers=[dict(wrapS=10497, wrapT=10497, magFilter=9729, minFilter=9987)],
               accessors=accs, bufferViews=views, buffers=[dict(byteLength=len(bin_))])
    js = json.dumps(doc, separators=(",", ":")).encode("utf8")
    while len(js) % 4: js += b" "
    total = 12 + 8 + len(js) + 8 + len(bin_)
    with open(path, "wb") as fh:
        fh.write(struct.pack("<4sII", b"glTF", 2, total))
        fh.write(struct.pack("<I4s", len(js), b"JSON")); fh.write(js)
        fh.write(struct.pack("<I4s", len(bin_), b"BIN\0")); fh.write(bin_)
    for k, (nv, nt) in stats.items():
        print("  %-13s %5d vertices %5d triangles" % (k, nv, nt))
    write_glb.stats = stats
    print("  triangles by material:", ", ".join("%s %d" % kv for kv in MAT_TRIS.items()))
    print("wrote %s  %.1f KB  (%d triangles)" % (path, total / 1024, sum(t for _, t in stats.values())))

# ----------------------------------------------------------------------------------------------
# a .blend to open and look at (not shipped)
# ----------------------------------------------------------------------------------------------
def save_blend(path):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    by = {}
    for f in FACES: by.setdefault(f["b"], []).append(f)
    for bid, fs in by.items():
        vs, ps, cols = [], [], []
        for f in fs:
            base = len(vs)
            vs += [(q.x, -q.z, q.y) for q in f["p"]]; ps.append(tuple(range(base, base + len(f["p"]))))
            for i in range(len(f["p"])):
                k = 0.62 + 0.38 * f["ao"][i]; cols.append(tuple(c * k for c in f["c"][i]) + (1.0,))
        me = bpy.data.meshes.new(bid); me.from_pydata(vs, [], ps); me.update()
        ca = me.color_attributes.new("Col", "FLOAT_COLOR", "CORNER")
        for i, c in enumerate(cols): ca.data[i].color = c
        ob = bpy.data.objects.new(bid, me); bpy.context.scene.collection.objects.link(ob)
    bpy.ops.wm.save_as_mainfile(filepath=path)

# ----------------------------------------------------------------------------------------------
def main():
    t0 = time.time()
    if DO_TEX:
        sys.path.insert(0, HERE)
        import roof_tex
        roof_tex.make_all(ROOT, WORK, TILE, TILE_U)
    infos = [build(B) for B in PARAMS["buildings"]]
    print("built %d faces for %d roofs, %.1f s" % (len(FACES), len(infos), time.time() - t0))
    bake_light()
    bad = check_closed()
    write_glb(os.path.join(ROOT, "ashgrove_roofs.glb"), infos)
    try:
        save_blend(os.path.join(WORK, "roofs.blend"))
    except Exception as e:
        print("roofs.blend not saved:", e)
    print("done in %.1f s" % (time.time() - t0))
    if bad: sys.exit(3)

if __name__ == "__main__":      # part 2 (roofs_town.py) uses this file as its toolbox and runs its own main
    main()
