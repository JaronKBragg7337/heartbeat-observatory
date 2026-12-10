/* ============================================================================
   roofs.js — Ashgrove's Blender-made roofs (12/9: the east side, then the town)
   ---------------------------------------------------------------------------
   PART 2 (the 49 town buildings) is at the bottom of this file: a second,
   smaller .glb (world3/roofs/ashgrove_town_roofs.glb), one roof per town
   building, each used only if it was made for exactly the building standing
   there; otherwise that building keeps its coded roof.

   PART 1 (the east-side row):
   world3/roofs/ashgrove_roofs.glb holds one roof per east-side building, made
   in Blender from the building's own footprint (world3/roofs/README.md): real
   eaves and rakes, fascia, ridge cap, gutters, chimneys, the porch roof, with
   the soft sky light and the weathering already in the vertex colours.

   This file fetches it while the town is still loading, and hands the
   triangles to the town's own Builder, so the roofs ride in the east-side
   chunk: same shader, same draw loop, two extra draw calls (the two roof
   pictures). Trim, gutters, brick and metal reuse the town's own materials.

   If anything here fails (no file, bad file, slow network), eastside.js
   draws its old coded roof instead. ?roofs=code forces that, for comparing.
   ========================================================================== */
(function () {
"use strict";
const T = window.TOWN;
if (!T) return;

const VER = "2026-12-09-4";
const TOWN_VER = "2026-12-09-t2";
const here = document.currentScript && document.currentScript.src;
const BASE = here ? new URL("roofs/", here).href : "roofs/";
const R = (T.AshRoofs = { state: "loading", roofs: new Map(), tris: 0, bytes: 0, error: null });
const off = new URLSearchParams(location.search).get("roofs") === "code";
const canFetch = typeof fetch === "function";      // false only when the building inspector runs this file without a browser

/* ----------------------------------------------------------- read a .glb - */
const COMP = { 5120: [Int8Array, 1, 127], 5121: [Uint8Array, 1, 255], 5122: [Int16Array, 2, 32767], 5123: [Uint16Array, 2, 65535], 5125: [Uint32Array, 4, 1], 5126: [Float32Array, 4, 1] };
const WIDTH = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };
function parseGlb(buf) {
  const dv = new DataView(buf);
  if (dv.getUint32(0, true) !== 0x46546c67) throw new Error("not a glb");
  let o = 12, json = null, bin = null;
  while (o < buf.byteLength) {
    const len = dv.getUint32(o, true), type = dv.getUint32(o + 4, true);
    if (type === 0x4e4f534a) json = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, o + 8, len)));
    else if (type === 0x004e4942) bin = buf.slice(o + 8, o + 8 + len);
    o += 8 + len;
  }
  if (!json || !bin) throw new Error("glb has no data");
  const read = (i) => {                                   // accessor -> plain float array (normalised ints become 0..1 / -1..1)
    const a = json.accessors[i], v = json.bufferViews[a.bufferView], [Arr, size, max] = COMP[a.componentType];
    const n = WIDTH[a.type], stride = v.byteStride || size * n, start = (v.byteOffset || 0) + (a.byteOffset || 0);
    const out = new Float32Array(a.count * n), d = new DataView(bin, start);
    const get = { 5120: "getInt8", 5121: "getUint8", 5122: "getInt16", 5123: "getUint16", 5125: "getUint32", 5126: "getFloat32" }[a.componentType];
    for (let k = 0; k < a.count; k++) for (let c = 0; c < n; c++) {
      const val = d[get](k * stride + c * size, true);
      out[k * n + c] = a.normalized ? Math.max(val / max, -1) : val;
    }
    return out;
  };
  const roofs = new Map();
  for (const node of json.nodes) {
    if (node.mesh === undefined) continue;
    const t = node.translation || [0, 0, 0], s = node.scale || [1, 1, 1], prims = [];
    for (const p of json.meshes[node.mesh].primitives) {
      const A = p.attributes, x = p.extras || {};
      const pos = read(A.POSITION), col = read(A.COLOR_0), idx = read(p.indices);
      for (let k = 0; k < pos.length; k += 3) { pos[k] = pos[k] * s[0] + t[0]; pos[k + 1] = pos[k + 1] * s[1] + t[1]; pos[k + 2] = pos[k + 2] * s[2] + t[2]; }
      /* the town file is smaller: uv as shorts over a range it names (or none: town materials map by
         position), and no normals (every face in it is flat, so they are worked out here) */
      let uv = A.TEXCOORD_0 !== undefined ? read(A.TEXCOORD_0) : null;
      if (uv && x.uv) for (let k = 0; k < uv.length; k += 2) { uv[k] = x.uv[0] + uv[k] * x.uv[2]; uv[k + 1] = 1 - (x.uv[1] + uv[k + 1] * x.uv[3]); }
      const nor = A.NORMAL !== undefined ? read(A.NORMAL) : flatNormals(pos, idx);
      prims.push({ pos, nor, uv, col, idx, mat: json.materials[p.material], to: x.to || "b" });
    }
    roofs.set(node.name, { prims, extras: node.extras || {} });
  }
  return { roofs, materials: json.materials };
}

function flatNormals(pos, idx) {
  const nor = new Float32Array(pos.length);
  for (let i = 0; i < idx.length; i += 3) {
    const a = idx[i] * 3, b = idx[i + 1] * 3, c = idx[i + 2] * 3;
    const ux = pos[b] - pos[a], uy = pos[b + 1] - pos[a + 1], uz = pos[b + 2] - pos[a + 2];
    const vx = pos[c] - pos[a], vy = pos[c + 1] - pos[a + 1], vz = pos[c + 2] - pos[a + 2];
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, l = Math.hypot(nx, ny, nz) || 1;
    for (const k of [a, b, c]) { nor[k] += nx / l; nor[k + 1] += ny / l; nor[k + 2] += nz / l; }
  }
  return nor;
}

/* -------------------------------------------------------------- materials - */
const images = {};          // file name -> <img>, loaded with the glb
const mats = {};            // glb material name -> a town material (made on first use: the GL context comes later)
const loading = {};         // file name -> promise: the east side and the town share the roof pictures
function loadImage(name) {
  return loading[name] || (loading[name] = new Promise((ok, bad) => {
    const im = new Image();
    im.onload = () => { images[name] = im; ok(im); }; im.onerror = () => bad(new Error("roof picture missing: " + name));
    im.src = BASE + name + "?v=" + VER;
  }));
}
function upload(img) {
  const gl = T.GL.gl, tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
  if (T.GL.aniso) gl.texParameterf(gl.TEXTURE_2D, T.GL.aniso.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, T.GL.maxAniso));
  return tex;
}
/* the wall shade: a one-row picture from shadow to no shadow; each vertex picks its place on it */
function rampTexture(floor) {
  const c = document.createElement("canvas"); c.width = 64; c.height = 4;
  const x = c.getContext("2d");
  for (let i = 0; i < 64; i++) {
    const t = i / 63, v = floor + (1 - floor) * Math.pow(t, 1.25);
    x.fillStyle = `rgb(${Math.round(255 * v * (0.955 + 0.045 * t))},${Math.round(255 * v * (0.975 + 0.025 * t))},${Math.round(255 * v)})`;   // sky-lit shade is a little blue
    x.fillRect(i, 0, 1, 4);
  }
  const gl = T.GL.gl, tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return tex;
}
function matFor(m) {
  // 12/9: key on the name AND the material's own settings. Both roof files have a "wallShade" (the town's is a
  // shadow blob, the east row's a ramp decal); keyed by name alone, the town's won and the east row lost its shade.
  const x = m.extras || {}, key = m.name + "|" + JSON.stringify(x);
  if (mats[key]) return mats[key];
  if (x.town) return (mats[key] = T.Mats[x.town] || T.Mats.paint);
  if (x.decal) return (mats[key] = { tex: rampTexture(x.floor || 0.4), name: "ash_" + m.name, world: 1, rough: 1, metal: 0, decal: true });
  const img = images[x.texture] || { width: 1024 };       // (no picture only when the building inspector runs this file without a browser)
  return (mats[key] = { tex: upload(img), name: "ash_" + m.name, world: x.tile || 2, rough: x.rough, metal: x.metal || 0, px: img.width, density: img.width / (x.tile || 2) });
}

/* ------------------------------------------------------------------ load - */
R.ready = (off || !canFetch ? Promise.reject(new Error(off ? "off (?roofs=code)" : "no fetch")) : fetch(BASE + "ashgrove_roofs.glb?v=" + VER).then((r) => {
  if (!r.ok) throw new Error("roofs file " + r.status);
  return r.arrayBuffer();
})).then(async (buf) => {
  const g = parseGlb(buf);
  const names = [...new Set(g.materials.map((m) => m.extras && m.extras.texture).filter(Boolean))];
  for (const [i, im] of (await Promise.all(names.map(loadImage))).entries()) images[names[i]] = im;
  R.roofs = g.roofs; R.bytes = buf.byteLength; R.state = "ready";
}).catch((e) => {
  R.state = off ? "off" : "failed"; R.error = String(e && e.message || e);
  if (!off && canFetch) console.warn("Ashgrove roofs: the Blender roofs did not load, the coded roofs are used.", R.error);
});
/* the town waits this long at most; after that the coded roofs go up and stay */
R.wait = (ms) => Promise.race([R.ready, new Promise((ok) => setTimeout(ok, ms))]);
R.has = (id) => R.state === "ready" && R.roofs.has(id);
/* what the roof says about itself (ridge and eave heights, where the porch roof ends) */
R.info = (id) => { const r = R.roofs.get(id), x = (r && r.extras) || {}; return { ridge: x.ridge, eave: x.eave, porch: x.porch || null }; };

/* ------------------------------------------------- into the town's Builder - */
R.emit = function (b, id) {
  const roof = R.roofs.get(id);
  if (!roof) return 0;
  let tris = 0;
  for (const p of roof.prims) tris += emitPrim(b, p);
  return tris;
};
/* the town's contact-shadow picture is a round blob, 0.64 in the middle to 1 at the rim (textures.js):
   a place along its radius gives any shade in between, so the wall shade needs no material of its own */
function blobU(light) {
  const a = 0.36 * Math.min(1, 1.5 * (1 - Math.pow(Math.max(0, Math.min(1, light)), 1.25)));   // a little deeper than the bare number, so it reads on a phone
  const r = a >= 0.17 ? 0.5 * (0.36 - a) / 0.19 : 0.5 + 0.5 * (0.17 - a) / 0.17;
  return 0.5 + 0.49 * r;
}
function emitPrim(b, p) {
  let tris = 0;
  {
    const mat = matFor(p.mat), me = p.mat.extras || {}, own = !me.town, blob = !!me.shade, shade = !!mat.decal && !blob;
    const bk = b._bucket(mat), base = bk.pos.length / 3, n = p.pos.length / 3, k = 1 / mat.world;
    const box = b._cur && b._cur.box;
    for (let i = 0; i < n; i++) {
      const x = p.pos[i * 3], y = p.pos[i * 3 + 1], z = p.pos[i * 3 + 2];
      const nx = p.nor[i * 3], ny = p.nor[i * 3 + 1], nz = p.nor[i * 3 + 2];
      const l = Math.hypot(nx, ny, nz) || 1;
      bk.pos.push(x, y, z);
      bk.nor.push(nx / l, ny / l, nz / l);
      if (blob) bk.uv.push(blobU(p.col[i * 4 + 3]), 0.5);                    // the town's wall shade: a place on the shadow blob
      else if (shade) bk.uv.push(0.02 + 0.96 * p.col[i * 4 + 3], 0.5);       // the wall shade: its light picks the place on the ramp
      else if (own) bk.uv.push(p.uv[i * 2], 1 - p.uv[i * 2 + 1]);            // the roof pictures: the uv made in Blender
      else {                                                            // town materials: the town's own world-size mapping
        const ax = Math.abs(nx), ay = Math.abs(ny), az = Math.abs(nz);
        if (ay > ax && ay > az) bk.uv.push(x * k, z * k);
        else if (ax > az) bk.uv.push(z * k, y * k);
        else bk.uv.push(x * k, y * k);
      }
      bk.col.push(p.col[i * 4], p.col[i * 4 + 1], p.col[i * 4 + 2], p.col[i * 4 + 3]);
      if (box) {
        if (x < box[0]) box[0] = x; if (y < box[1]) box[1] = y; if (z < box[2]) box[2] = z;
        if (x > box[3]) box[3] = x; if (y > box[4]) box[4] = y; if (z > box[5]) box[5] = z;
      }
    }
    for (let i = 0; i < p.idx.length; i++) bk.idx.push(p.idx[i] + base);
    tris += p.idx.length / 3;
  }
  b.tris += tris;
  return tris;
}

/* ============================================================================
   PART 2 — the 49 town buildings (world3/town)
   ---------------------------------------------------------------------------
   ashgrove_town_roofs.glb has one roof per town building, made in Blender from
   that building's own footprint, wall height, roof kind and colours
   (world3/roofs/build/roofs_town.py). Each roof's faces say where they go:
     "rf"  the roofing itself     -> the building's own roof mesh (the one the
                                     x-ray camera lifts off), ONE material
     "b"   boards, soffits, shade -> the town chunk, in materials it already has
     "dt"  gutters, pipes, vents  -> the chunk's detail mesh (near buildings only)
   so the town draws no more than before: a coded roof was two draw calls a
   building (roofing + soffit paint), a Blender roof is one.

   A roof is used only when it was made for exactly the building that stands
   there (same type, place, facing, wall height, roof colour: its signature)
   and the roof picture it needs arrived. A growth building, a moved one, a
   missing or broken file: that building draws its coded roof, as before. A
   missing picture only sends the roofs that use that picture back to code.
   ?roofs=code forces the coded roofs everywhere.

   The file is fetched ONCE: index.html starts the fetch in a small inline
   script before the town's scripts load and hands it over as
   window.__ashTownRoofs (a <link rel="preload"> was not reused by Safari's
   fetch, so the 0.7 MB file came down twice).
   ========================================================================== */
const Rt = (R.town = { state: "loading", roofs: new Map(), made: 0, coded: 0, tris: 0, bytes: 0, error: null, missing: [] });
const r3 = (v) => Math.round(v * 1000) / 1000;
function sigOf(B) {
  const L = B.plan.levels, top = L[L.length - 1].y + L[L.length - 1].ceilH;
  return [B.def.key, r3(B.wx), r3(B.wz), B.c, B.s, r3(top), B.tint.roof.map(r3).join("/")].join("|");
}
function takeTown(buf) {
  const g = parseGlb(buf);
  Rt.roofs = g.roofs; Rt.bytes = buf.byteLength;
  return [...new Set(g.materials.map((m) => m.extras && m.extras.texture).filter(Boolean))];
}
const early = window.__ashTownRoofs;      // the fetch index.html already started (same version only)
Rt.ready = (off || !canFetch ? Promise.reject(new Error(off ? "off (?roofs=code)" : "no fetch"))
  : early && early.ver === TOWN_VER && early.buf ? early.buf
  : fetch(BASE + "ashgrove_town_roofs.glb?v=" + TOWN_VER).then((r) => {
    if (!r.ok) throw new Error("town roofs file " + r.status);
    return r.arrayBuffer();
  })).then(async (buf) => {
  /* a picture that does not arrive costs only the roofs that use it */
  await Promise.all(takeTown(buf).map((name) => loadImage(name).catch(() => { Rt.missing.push(name); })));
  if (Rt.missing.length) {
    for (const roof of Rt.roofs.values()) roof.noPicture = roof.prims.some((p) => Rt.missing.includes((p.mat.extras || {}).texture));
    console.warn("Ashgrove roofs: a roof picture did not load; the roofs that use it stay coded.", Rt.missing.join(", "));
  }
  Rt.state = "ready";
}).catch((e) => {
  Rt.roofs = new Map();
  Rt.state = off ? "off" : "failed"; Rt.error = String(e && e.message || e);
  if (!off && canFetch) console.warn("Ashgrove roofs: the town's Blender roofs did not load, the coded roofs are used.", Rt.error);
});
Rt.wait = (ms) => Promise.race([Rt.ready, new Promise((ok) => setTimeout(ok, ms))]);
/* no browser (the building inspector, tools/inspector): hand the file over directly */
R.loadTownSync = function (buf) { takeTown(buf); Rt.state = "ready"; Rt.error = null; };
/* is there a Blender roof made for exactly this building? */
R.townHas = function (B) {
  if (Rt.state !== "ready") return false;
  const roof = Rt.roofs.get(B.id);
  return !!roof && !roof.noPicture && roof.extras.sig === sigOf(B);
};
/* a builder the coded roof can draw into and nobody keeps: the coded roof calls still hand back the
   numbers the chimney and the rest of the building hang off, and nothing of it reaches the screen */
R.scratch = function () { const b = new T.Builder(); b._dry = true; return b; };
/* B = the town building; b / dt = its chunk's builders; rf = its own roof mesh's builder */
R.emitTown = function (B, b, dt, rf) {
  const roof = Rt.roofs.get(B.id);
  if (!roof) return 0;
  const where = { rf: rf || b, b, dt: dt || b };
  rf && rf.id(`${B.id}-K01`, "roof"); b.id(`${B.id}-FSC`, "trim"); dt && dt.id(`${B.id}-GTR`, "gutter");
  let tris = 0;
  for (const p of roof.prims) tris += emitPrim(where[p.to] || b, p);
  rf && rf.endId(); b.endId(); dt && dt.endId();
  Rt.tris += tris;
  return tris;
};
/* the town's own build, with the count of who got which roof; and the first build waits a moment for the file */
if (T.Town && T.Town.buildAsync) {
  const count = () => { Rt.made = 0; Rt.coded = 0; for (const B of T.Town.buildings || []) B.ash ? Rt.made++ : Rt.coded++; };
  const build = T.Town.build, buildAsync = T.Town.buildAsync;
  T.Town.build = function () { Rt.tris = 0; const out = build.apply(this, arguments); count(); return out; };
  T.Town.buildAsync = async function () {
    await Rt.wait(5000);             // fetched while the page's scripts and textures load; never hold the town longer than this
    Rt.tris = 0;
    const out = await buildAsync.apply(this, arguments);
    count();
    return out;
  };
}
})();
