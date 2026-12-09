/* ============================================================================
   roofs.js — Ashgrove's Blender-made roofs (12/9 roof test, east side only)
   ---------------------------------------------------------------------------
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
const here = document.currentScript && document.currentScript.src;
const BASE = here ? new URL("roofs/", here).href : "roofs/";
const R = (T.AshRoofs = { state: "loading", roofs: new Map(), tris: 0, bytes: 0, error: null });
const off = new URLSearchParams(location.search).get("roofs") === "code";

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
      const pos = read(p.attributes.POSITION), nor = read(p.attributes.NORMAL), uv = read(p.attributes.TEXCOORD_0), col = read(p.attributes.COLOR_0);
      for (let k = 0; k < pos.length; k += 3) { pos[k] = pos[k] * s[0] + t[0]; pos[k + 1] = pos[k + 1] * s[1] + t[1]; pos[k + 2] = pos[k + 2] * s[2] + t[2]; }
      prims.push({ pos, nor, uv, col, idx: read(p.indices), mat: json.materials[p.material] });
    }
    roofs.set(node.name, { prims, extras: node.extras || {} });
  }
  return { roofs, materials: json.materials };
}

/* -------------------------------------------------------------- materials - */
const images = {};          // file name -> <img>, loaded with the glb
const mats = {};            // glb material name -> a town material (made on first use: the GL context comes later)
function loadImage(name) {
  return new Promise((ok, bad) => {
    const im = new Image();
    im.onload = () => ok(im); im.onerror = () => bad(new Error("roof picture missing: " + name));
    im.src = BASE + name + "?v=" + VER;
  });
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
  if (mats[m.name]) return mats[m.name];
  const x = m.extras || {};
  if (x.town) return (mats[m.name] = T.Mats[x.town] || T.Mats.paint);
  if (x.decal) return (mats[m.name] = { tex: rampTexture(x.floor || 0.4), name: "ash_" + m.name, world: 1, rough: 1, metal: 0, decal: true });
  const img = images[x.texture];
  return (mats[m.name] = { tex: upload(img), name: "ash_" + m.name, world: x.tile || 2, rough: x.rough, metal: x.metal || 0, px: img.width, density: img.width / (x.tile || 2) });
}

/* ------------------------------------------------------------------ load - */
R.ready = (off ? Promise.reject(new Error("off (?roofs=code)")) : fetch(BASE + "ashgrove_roofs.glb?v=" + VER).then((r) => {
  if (!r.ok) throw new Error("roofs file " + r.status);
  return r.arrayBuffer();
})).then(async (buf) => {
  const g = parseGlb(buf);
  const names = [...new Set(g.materials.map((m) => m.extras && m.extras.texture).filter(Boolean))];
  for (const [i, im] of (await Promise.all(names.map(loadImage))).entries()) images[names[i]] = im;
  R.roofs = g.roofs; R.bytes = buf.byteLength; R.state = "ready";
}).catch((e) => {
  R.state = off ? "off" : "failed"; R.error = String(e && e.message || e);
  if (!off) console.warn("Ashgrove roofs: the Blender roofs did not load, the coded roofs are used.", R.error);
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
  for (const p of roof.prims) {
    const mat = matFor(p.mat), own = !(p.mat.extras && p.mat.extras.town), shade = !!mat.decal;
    const bk = b._bucket(mat), base = bk.pos.length / 3, n = p.pos.length / 3, k = 1 / mat.world;
    const box = b._cur && b._cur.box;
    for (let i = 0; i < n; i++) {
      const x = p.pos[i * 3], y = p.pos[i * 3 + 1], z = p.pos[i * 3 + 2];
      const nx = p.nor[i * 3], ny = p.nor[i * 3 + 1], nz = p.nor[i * 3 + 2];
      const l = Math.hypot(nx, ny, nz) || 1;
      bk.pos.push(x, y, z);
      bk.nor.push(nx / l, ny / l, nz / l);
      if (shade) bk.uv.push(0.02 + 0.96 * p.col[i * 4 + 3], 0.5);            // the wall shade: its light picks the place on the ramp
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
};
})();
