// Joe and Vex: our own characters, moved by the voice files. Nothing here is a video.
import * as THREE from 'three';
const T = (g, a, n, size, norm) => new THREE.BufferAttribute(a, size, norm);
export async function unpack(url) { const r = await fetch(url); return await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); }
const tl = new THREE.TextureLoader(); export const pic = (u, srgb) => new Promise((ok, no) => tl.load(u, t => { if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.flipY = false; ok(t); }, 0, no));
// ---- skin: soft light that bleeds a little past the shadow line, like real skin
export function soften(m, tint) {
  m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <lights_physical_pars_fragment>', T0.replaceAll('TINT', `vec3(${tint.join(',')})`)); }; return m;
}
const T0 = THREE.ShaderChunk.lights_physical_pars_fragment.replace('float dotNL = saturate( dot( geometryNormal, directLight.direction ) );\n\tvec3 irradiance = dotNL * directLight.color;', 'float dl = dot( geometryNormal, directLight.direction ); float dotNL = saturate( dl );\n\tvec3 irradiance = mix( vec3( dotNL ), saturate( ( vec3( dl ) + TINT ) / ( 1. + TINT ) ), .85 ) * directLight.color;');
export async function person(A, who, env) {
  const buf = await unpack(A + who + '.dat'), n = new DataView(buf).getUint32(0, true), M = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), B = 4 + n, at = (K, [o, c]) => { const b = K.BYTES_PER_ELEMENT; return (B + o) % b ? new K(buf.slice(B + o, B + o + c * b)) : new K(buf, B + o, c); };
  const [skin, relief, cloth, shade] = await Promise.all([pic(A + who + '_skin.webp', 1), pic(A + who + '_relief.webp'), pic(A + 'shirt_relief.webp'), pic(A + 'shirt_shade.webp', 1)]);
  const names = ['spine', 'neck', 'head', 'armL', 'armR'], par = [-1, 0, 1, 0, 0], bones = names.map(n => { const b = new THREE.Bone(); b.name = n; return b; }); M.bones.forEach((p, i) => { const q = par[i] < 0 ? [0, 0, 0] : M.bones[par[i]]; bones[i].position.set(p[0] - q[0], p[1] - q[1], p[2] - q[2]); if (par[i] >= 0) bones[par[i]].add(bones[i]); });
  const root = new THREE.Group(); root.add(bones[0]); root.updateMatrixWorld(true); const sk = new THREE.Skeleton(bones);
  const alien = who === 'alien', mats = {
    skin: soften(new THREE.MeshPhysicalMaterial({ map: skin, normalMap: relief, normalScale: new THREE.Vector2(.55, .55), roughness: alien ? .40 : .47, specularIntensity: .75, clearcoat: alien ? .22 : .10, clearcoatRoughness: .38 }), alien ? [.16, .28, .30] : [.20, .24, .30]),
    eyes: new THREE.MeshPhysicalMaterial({ color: 0x050507, roughness: .22, clearcoat: .5, clearcoatRoughness: .12 }), teeth: new THREE.MeshStandardMaterial({ color: alien ? 0x5d6a70 : 0x8e857b, roughness: .42 }), tongue: new THREE.MeshStandardMaterial({ color: alien ? 0x3a4a66 : 0x7a2c30, roughness: .4 }),
    shirt: new THREE.MeshStandardMaterial({ color: alien ? 0x2a2d36 : 0x3c3c43, map: shade, normalMap: cloth, normalScale: new THREE.Vector2(1.1, 1.1), roughness: .86 }) };
  const morphs = [], units = ['open', 'part', 'smile', 'wide', 'purse', 'out', 'press', 'low', 'evert', 'up', 'blink', 'browup', 'browdown'];
  for (const [k, p] of Object.entries(M.parts)) {
    const g = new THREE.BufferGeometry(), q = at(Uint16Array, p.pos), P = new Float32Array(q.length); for (let i = 0; i < q.length; i++) P[i] = p.lo[i % 3] + q[i] / 65535 * (p.hi[i % 3] - p.lo[i % 3]) - ((k === 'teeth' || k === 'tongue') && i % 3 === 2 ? .0045 : 0);
    g.setAttribute('position', T(g, P, 0, 3)); g.setAttribute('normal', T(g, at(Int8Array, p.nrm), 0, 3, true)); g.setAttribute('uv', T(g, at(Uint16Array, p.uv), 0, 2, true));
    const w5 = at(Uint8Array, p.skw), si = new Uint8Array(p.n * 4), sw = new Uint8Array(p.n * 4); for (let i = 0; i < p.n; i++) { const L = [0, 1, 2, 3, 4].map(j => [w5[i * 5 + j], j]).sort((a, b) => b[0] - a[0]); for (let j = 0; j < 4; j++) { sw[i * 4 + j] = L[j][0]; si[i * 4 + j] = L[j][1]; } sw[i * 4] = 255 - sw[i * 4 + 1] - sw[i * 4 + 2] - sw[i * 4 + 3]; }
    g.setAttribute('skinIndex', T(g, si, 0, 4)); g.setAttribute('skinWeight', T(g, sw, 0, 4, true)); g.setIndex(T(g, at(p.big ? Uint32Array : Uint16Array, p.idx), 0, 1));
    const m = new THREE.SkinnedMesh(g, mats[k]); m.name = k; const mk = Object.keys(p.morph || {});
    if (mk.length) { g.morphTargetsRelative = true; g.morphAttributes.position = []; g.morphAttributes.normal = []; for (const u of mk) { const [s, d, dn] = p.morph[u], D = at(Int8Array, d), F = new Float32Array(D.length); for (let i = 0; i < F.length; i++) F[i] = D[i] / 127 * s; g.morphAttributes.position.push(T(g, F, 0, 3)); g.morphAttributes.normal.push(T(g, at(Int8Array, dn), 0, 3, true)); } m.updateMorphTargets(); m.userData.units = mk; morphs.push(m); }
    m.bind(sk, new THREE.Matrix4()); m.castShadow = k === 'skin' || k === 'shirt'; m.receiveShadow = k !== 'eyes'; m.frustumCulled = false; if (env) { mats[k].envMap = env; mats[k].envMapIntensity = k === 'eyes' ? .9 : k === 'teeth' || k === 'tongue' ? .5 : 1; } root.add(m);
  }
  const U = Object.fromEntries(units.map(u => [u, 0]));
  return { root, bones: Object.fromEntries(names.map((n, i) => [n, bones[i]])), mats, eye: M.eyes, U, apply() { for (const m of morphs) m.userData.units.forEach((u, i) => { m.morphTargetInfluences[i] = U[u]; }); } };
}
// ---- mouth shapes: which parts of the face each sound uses
const V = { A: { open: .66, part: .06, low: .06 }, E: { open: .42, part: .10, wide: .28, low: .06 }, I: { open: .24, part: .16, wide: .42, low: .05, smile: .10 }, O: { open: .46, purse: .55, out: .35 }, U: { open: .20, purse: .95, out: .60 }, M: { press: .85, open: -.04 }, F: { open: .10, press: .30, up: .10, part: .08 }, L: { open: .34, part: .10, low: .05 }, S: { open: .10, part: .22, wide: .20, low: .04 }, R: { open: .22, purse: .50, part: .12, out: .25 }, K: { open: .28, part: .18, wide: .12 }, '-': {} };
export function mouth(U, keys, t, gain = 1) {      // blends the sounds just before, now and just after, the way a real mouth is always on its way somewhere
  const M = { open: 0, part: 0, smile: 0, wide: 0, purse: 0, out: 0, press: 0, low: 0, evert: 0, up: 0 }; let tot = 0;
  if (keys && keys.length && t > keys[0][0] - .12) { let lo = 0, hi = keys.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (keys[m][0] <= t) lo = m; else hi = m - 1; }
    for (let i = Math.max(0, lo - 3); i < Math.min(keys.length, lo + 5); i++) { const a = keys[i][0], b = i + 1 < keys.length ? keys[i + 1][0] : a + .12, k = keys[i][1]; const s = k === 'M' || k === 'F' ? .042 : .058, w = overlap(a - .025, Math.max(b - .025, a + .02), t, s) * (k === 'M' ? 1.7 : 1); tot += w; for (const u in V[k]) M[u] += V[k][u] * w; } }
  tot = Math.max(tot, 1); for (const u in M) U[u] = M[u] / tot * gain; return tot;
}
const erf = x => { const s = Math.sign(x); x = Math.abs(x); const t = 1 / (1 + .47047 * x); return s * (1 - (.3480242 * t - .0958798 * t * t + .7478556 * t * t * t) * Math.exp(-x * x)); }, overlap = (a, b, t, s) => .5 * (erf((b - t) / (s * 1.4142)) - erf((a - t) / (s * 1.4142)));
// ---- small movement that never repeats exactly
export const drift = (t, k) => Math.sin(t * .61 + k * 1.7) * .5 + Math.sin(t * 1.07 + k * 4.1) * .3 + Math.sin(t * .23 + k * 2.9) * .5;
