// Kingdom: compressed pictures (KTX2 / Basis Universal) with the plain WebP/JPG/PNG as the fallback, in place.
// tex() in main.mjs asks here for every picture. A picture that has a .ktx2 beside it (listed in assets/ktx.json, written by
// blender/tools/ktx_pack.py) is loaded compressed and STAYS compressed on the graphics chip (4 to 9 times less memory than RGBA8).
// If the device cannot use it, the file is missing or anything fails, the old picture is loaded into the SAME texture object:
// no reload, no blank room. ?ktx=0 forces the old path for everything, ?ktx=1 forces compressed wherever a file exists.
// ?ktxlm=u|a6|0 and ?ktxtex=u|0 pick the light pictures and the surface pictures separately (for side-by-side photographs).
// Transcoder: Basis Universal (Binomial LLC, Apache-2.0) through three.js KTX2Loader (MIT). Encoder: Khronos KTX-Software 4.4.2.
import { KTX2Loader } from 'three/addons/loaders/KTX2Loader.js';
import { read } from 'three/addons/libs/ktx-parse.module.js';
import { ZSTDDecoder } from 'three/addons/libs/zstddec.module.js';

export function makeKtx(THREE, renderer, Q, A) {
  const list = [];                                            // every picture asked for: { url, t, how, ms }
  const want = Q.get('ktx'), off = want === '0';
  const ex = (n) => renderer.extensions.has(n);
  const can = { astc: ex('WEBGL_compressed_texture_astc'), bptc: ex('EXT_texture_compression_bptc'), etc2: ex('WEBGL_compressed_texture_etc'), s3tc: ex('WEBGL_compressed_texture_s3tc') };
  const any = can.astc || can.bptc || can.etc2 || can.s3tc;   // with none of these the transcoder would hand back RGBA8: no memory saved, so keep the old path
  const D = { lm: Q.get('ktxlm'), tex: Q.get('ktxtex') };
  let loader = null, manifest = null;
  const local = /^(127\.0\.0\.1|localhost|\[::1\])$/.test(location.hostname);
  const K = { on: !off && any, can, list, manifest: null };
  if (K.on) {
    loader = new KTX2Loader(new THREE.LoadingManager()).setTranscoderPath(new URL('./vendor/three/examples/jsm/libs/basis/', import.meta.url).href).detectSupport(renderer);
    manifest = bounded(fetch(A + 'ktx.json', { cache: 'no-cache' }).then(r => {
      if (!r.ok) throw new Error('KTX manifest ' + r.status);
      return r.json();
    })).catch(() => { window.kingWatch?.note('plain textures'); return {}; }).then(m => (K.manifest = m));
  }
  console.log('[kingdom ktx] ' + (K.on ? 'compressed pictures ON' : 'compressed pictures OFF' + (off ? ' (?ktx=0)' : ' (no compressed format on this device)'))
    + ': astc=' + +can.astc + ' bptc=' + +can.bptc + ' etc2=' + +can.etc2 + ' s3tc=' + +can.s3tc + '; KINGDOM.ktx.report() for bytes');

  const FMT = {}; for (const k of ['RGBA_ASTC_4x4_Format', 'RGBA_ASTC_5x5_Format', 'RGBA_ASTC_6x6_Format', 'RGBA_ASTC_8x8_Format', 'RGBA_BPTC_Format', 'RGB_ETC2_Format', 'RGBA_ETC2_EAC_Format', 'RGBA_S3TC_DXT5_Format', 'RGB_S3TC_DXT1_Format', 'RGBAFormat', 'RGB_ETC1_Format']) FMT[THREE[k]] = k.replace('_Format', '').replace('Format', '');
  const mips = (t) => t.minFilter !== THREE.LinearFilter && t.minFilter !== THREE.NearestFilter;
  // bytes this texture holds on the graphics chip, from what was really uploaded
  K.bytes = (t) => {
    if (!t.image) return 0;
    if (t.isCompressedTexture) return t.userData.ktxBytes || t.mipmaps.reduce((s, m) => s + m.data.byteLength, 0);
    const w = t.image.width || 0, h = t.image.height || 0; let b = w * h * 4;
    if (t.generateMipmaps && mips(t)) { let x = w, y = h; while (x > 1 || y > 1) { x = Math.max(1, x >> 1); y = Math.max(1, y >> 1); b += x * y * 4; } }
    return b;
  };
  K.report = (quiet) => {
    const g = {}, f = {}; let tot = 0, n = 0, pend = 0;
    for (const e of list) { if (!e.how) { pend++; continue; } const b = K.bytes(e.t), k = e.url.includes('_lm.') ? 'light' : e.url.includes('people/') ? 'people' : 'surface'; g[k] = (g[k] || 0) + b; tot += b; n++;
      const fm = e.t.isCompressedTexture ? FMT[e.t.format] || String(e.t.format) : 'RGBA8'; f[fm] = (f[fm] || 0) + 1; }
    const mb = (x) => ((x || 0) / 1048576).toFixed(1);
    const line = '[kingdom ktx] ' + n + ' pictures on the chip: ' + mb(tot) + ' MB (light ' + mb(g.light) + ', surface ' + mb(g.surface) + ', people ' + mb(g.people) + '); formats ' + Object.keys(f).map((k) => k + ' x' + f[k]).join(', ') + (pend ? '; ' + pend + ' still loading' : '');
    if (!quiet) console.log(line);
    return { total: tot, groups: g, formats: f, pending: pend, line, items: list.map((e) => ({ url: e.url.replace(A, ''), how: e.how, ms: e.ms, bytes: K.bytes(e.t), fmt: e.t.isCompressedTexture ? FMT[e.t.format] || e.t.format : 'RGBA8', w: e.t.image && e.t.image.width, h: e.t.image && e.t.image.height, levels: e.t.isCompressedTexture ? e.t.mipmaps.length : (e.t.generateMipmaps && mips(e.t) ? 'auto' : 1) })) };
  };
  let timer = 0; const settle = () => { clearTimeout(timer); timer = setTimeout(() => { if (!list.some((e) => !e.how)) K.report(); }, 2500); };

  // which compressed file (if any) to use for this picture on this device: 'u' = the Basis file, 'a6' = straight ASTC 6x6
  function pick(key, isLm) {
    const m = manifest_ && manifest_[key]; if (!m) return null;
    const force = isLm ? D.lm : D.tex; if (force === '0') return null;
    const v = (m.v || []).filter((x) => x[0] !== 'a' || can.astc);
    if (force && force !== '1') return v.includes(force) ? force : null;
    if (v.includes('a6')) return 'a6';                         // phones: no transcode, 3.56 bits a texel
    if (v.includes('u')) return 'u';                           // transcoded to ASTC 4x4, BC7, ETC2 or DXT, whichever the chip has
    return null;
  }
  // a .ktx2 that already holds ASTC blocks (written by ktx create --format ASTC_NxN): read it and hand the blocks to the chip as they are
  const ASTC = { 157: 'RGBA_ASTC_4x4_Format', 158: 'RGBA_ASTC_4x4_Format', 161: 'RGBA_ASTC_5x5_Format', 162: 'RGBA_ASTC_5x5_Format', 165: 'RGBA_ASTC_6x6_Format', 166: 'RGBA_ASTC_6x6_Format', 171: 'RGBA_ASTC_8x8_Format', 172: 'RGBA_ASTC_8x8_Format' };
  let zstd = null;
  async function rawAstc(url) {
    const r = await fetch(url); if (!r.ok) throw new Error('HTTP ' + r.status);
    const c = read(new Uint8Array(await r.arrayBuffer())), f = ASTC[c.vkFormat]; if (!f) throw new Error('not an ASTC file');
    if (c.supercompressionScheme === 2) { zstd = zstd || (async () => { const z = new ZSTDDecoder(); await z.init(); return z; })(); }
    else if (c.supercompressionScheme !== 0) throw new Error('unknown supercompression');
    const z = c.supercompressionScheme === 2 ? await zstd : null;
    const mipmaps = c.levels.map((l, i) => ({ data: z ? z.decode(l.levelData, l.uncompressedByteLength) : l.levelData, width: Math.max(1, c.pixelWidth >> i), height: Math.max(1, c.pixelHeight >> i) }));
    return { isCompressedTexture: true, mipmaps, image: { width: c.pixelWidth, height: c.pixelHeight }, format: THREE[f], type: THREE.UnsignedByteType };
  }
  let manifest_ = null; const NONE = new Uint8Array(0);
  // if the browser throws the graphics context away and gives a new one, fetch the compressed pictures again (ours were let go)
  renderer.domElement.addEventListener('webglcontextlost', () => { for (const e of list) if (e.freed) e.t.version = 0; });
  renderer.domElement.addEventListener('webglcontextrestored', () => { for (const e of list) if (e.freed) { e.how = null; fill(e, e.url, new THREE.LoadingManager()); } });
  // A stalled transcoder must not leave a texture pending forever.
  async function bounded(work) {
    let timer;
    const limit = new Promise((_, fail) => { timer = setTimeout(() => fail(new Error('texture timeout')), 30000); });
    try { return await Promise.race([work, limit]); }
    finally { clearTimeout(timer); }
  }
  async function fill(e, url, manager) {
    const t = e.t, t0 = performance.now(), key = url.slice(A.length).replace(/\.\w+$/, ''), isLm = /_lm$/.test(key);
    const bust = K.bust ? '?b=' + K.bust : '';
    const reset = () => { if (!e.filled) return; t.dispose(); t.isCompressedTexture = false; t.mipmaps = []; t.format = THREE.RGBAFormat; t.type = THREE.UnsignedByteType; t.generateMipmaps = e.orig.gm; t.minFilter = e.orig.mf; t.onUpdate = null; delete t.userData.ktxBytes; e.freed = false; };       // filled before (K.use, or a new graphics context): start clean
    const old = () => new Promise((ok) => new THREE.ImageLoader(new THREE.LoadingManager()).load(url + bust, (img) => { reset(); t.image = img; t.needsUpdate = true; e.filled = true; ok(); }, undefined, () => { window.kingWatch?.note('missing ' + url.split('/').pop()); console.warn('[kingdom ktx] picture missing: ' + url); ok(); }));
    manager.itemStart(url);
    try {
      manifest_ = await manifest; const v = pick(key, isLm);
      if (!e.orig) e.orig = { gm: t.generateMipmaps, mf: t.minFilter };       // the settings tex() and loadRoom gave it (they are set by now: we are past the first await)
      if (!v) { await old(); e.how = 'old'; }
      else {
        if (local && manifest_[key].m) {                       // on the build machine only: a picture baked after its .ktx2 was packed wins, and says so
          const h = await fetch(url, { method: 'HEAD', cache: 'no-cache' }).catch(() => null), lmod = h && h.ok && Date.parse(h.headers.get('last-modified') || '');
          if (lmod && lmod / 1000 > manifest_[key].m + 2) { console.warn('[kingdom ktx] ' + key + ' was rebuilt after its .ktx2: showing the new picture uncompressed. Run: python blender/tools/ktx_pack.py'); throw new Error('stale'); }
        }
        const get = (x) => { const f = A + key + (x === 'u' ? '' : '.' + x) + '.ktx2' + bust; return bounded(x[0] === 'a' ? rawAstc(f) : loader.loadAsync(f)); };
        let got = v; const k = await get(v).catch((err) => { if (v === 'u' || !manifest_[key].v.includes('u')) throw err; got = 'u'; return get('u'); });       // the ASTC file failed: the Basis file is the next best
        if (!k.isCompressedTexture) throw new Error('no compressed format');
        reset(); e.filled = true;
        t.isCompressedTexture = true; t.mipmaps = k.mipmaps; t.image = k.image; t.format = k.format; t.type = k.type; t.generateMipmaps = false;
        if (k.mipmaps.length === 1 && mips(t)) t.minFilter = THREE.LinearFilter;
        t.userData.ktxBytes = k.mipmaps.reduce((s, m) => s + m.data.byteLength, 0);
        t.onUpdate = () => { t.onUpdate = null; for (const m of t.mipmaps) m.data = NONE; e.freed = true; };       // once the chip has the blocks, let go of our copy (it would double the memory)
        t.needsUpdate = true; e.how = got;
      }
    } catch (err) {
      if (String(err && err.message) !== 'stale') console.warn('[kingdom ktx] ' + key + ': compressed picture failed (' + (err && err.message || err) + '), using the plain one');
      await old(); e.how = 'old (fallback)';
    }
    e.ms = Math.round(performance.now() - t0); manager.itemEnd(url); settle();
  }
  // for photographs at the very same frame: load every picture again, in place, as another variant ('0' = the plain picture)
  K.use = async (lm, tex, bust) => { D.lm = lm; D.tex = tex; K.bust = bust || ''; await Promise.all(list.map((e) => { e.how = null; return fill(e, e.url, new THREE.LoadingManager()); })); };
  // the one call: a texture now, its picture when it arrives (same contract as TextureLoader.load)
  K.tex = (url, texL) => {
    if (!K.on) { const e = { url, t: null, how: null, ms: 0 }, t0 = performance.now(); e.t = texL.load(url, () => { e.how = 'old'; e.ms = Math.round(performance.now() - t0); }, undefined, () => { e.how = 'missing'; }); list.push(e); return e.t; }
    const e = { url, t: new THREE.Texture(), how: null, ms: 0 }; list.push(e); fill(e, url, texL.manager); return e.t;
  };
  return K;
}
