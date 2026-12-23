// Joe and Vex: our own characters, moved by the voice files. Nothing here is a video.
import * as THREE from 'three';
const T = (g, a, n, size, norm) => new THREE.BufferAttribute(a, size, norm);
export async function unpack(url) { const r = await fetch(url); return await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); }
const tl = new THREE.TextureLoader(); export const pic = (u, srgb) => new Promise((ok, no) => tl.load(u, t => { if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.flipY = false; ok(t); }, 0, no));
// ---- skin: soft light that bleeds a little past the shadow line, like real skin
export function soften(m, tint) {
  m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <lights_physical_pars_fragment>', T0.replaceAll('TINT', `vec3(${tint.join(',')})`)).replace('#include <opaque_fragment>', '#ifdef USE_COLOR\n outgoingLight *= vColor;\n#endif\n#include <opaque_fragment>'); }; return m;
}
const T0 = THREE.ShaderChunk.lights_physical_pars_fragment.replace('float dotNL = saturate( dot( geometryNormal, directLight.direction ) );\n\tvec3 irradiance = dotNL * directLight.color;', 'float dl = dot( geometryNormal, directLight.direction ); float dotNL = saturate( dl );\n\tvec3 irradiance = mix( vec3( dotNL ), saturate( ( vec3( dl ) + TINT ) / ( 1. + TINT ) ), .85 ) * directLight.color;');
export async function person(A, who, env, bite) {
  const buf = await unpack(A + who + '.dat'), n = new DataView(buf).getUint32(0, true), M = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), B = 4 + n, at = (K, [o, c]) => { const b = K.BYTES_PER_ELEMENT; return (B + o) % b ? new K(buf.slice(B + o, B + o + c * b)) : new K(buf, B + o, c); };
  const [skin, relief, cloth, shade] = await Promise.all([pic(A + who + '_skin.webp', 1), pic(A + who + '_relief.webp'), pic(A + 'shirt_relief.webp'), pic(A + 'shirt_shade.webp', 1)]);
  const names = ['spine', 'neck', 'head', 'armL', 'armR'], par = [-1, 0, 1, 0, 0], bones = names.map(n => { const b = new THREE.Bone(); b.name = n; return b; }); M.bones.forEach((p, i) => { const q = par[i] < 0 ? [0, 0, 0] : M.bones[par[i]]; bones[i].position.set(p[0] - q[0], p[1] - q[1], p[2] - q[2]); if (par[i] >= 0) bones[par[i]].add(bones[i]); });
  const root = new THREE.Group(); root.add(bones[0]); root.updateMatrixWorld(true); const sk = new THREE.Skeleton(bones);
  const alien = who === 'alien', mats = {
    skin: soften(new THREE.MeshPhysicalMaterial({ map: skin, normalMap: relief, normalScale: new THREE.Vector2(.55, .55), roughness: alien ? .40 : .47, specularIntensity: .75, clearcoat: alien ? .22 : .10, clearcoatRoughness: .38 }), alien ? [.16, .28, .30] : [.20, .24, .30]),
    eyes: new THREE.MeshPhysicalMaterial({ color: 0x050507, roughness: .22, clearcoat: .5, clearcoatRoughness: .12 }), teeth: new THREE.MeshStandardMaterial({ color: alien ? 0x96a2a1 : 0xb8ad9f, roughness: .38 }), tongue: new THREE.MeshStandardMaterial({ color: alien ? 0x33263d : 0x4d1f24, roughness: .55 }),
    shirt: new THREE.MeshStandardMaterial({ color: alien ? 0x2a2d36 : 0x3c3c43, map: shade, normalMap: cloth, normalScale: new THREE.Vector2(1.1, 1.1), roughness: .86 }) };
  let lips = null; const morphs = [], units = ['open', 'part', 'smile', 'wide', 'purse', 'out', 'press', 'low', 'evert', 'up', 'blink', 'browup', 'browdown', 'tip', 'bite'];
  for (const [k, p] of Object.entries(M.parts)) {
    const g = new THREE.BufferGeometry(), q = at(Uint16Array, p.pos), P = new Float32Array(q.length); for (let i = 0; i < q.length; i++) P[i] = p.lo[i % 3] + q[i] / 65535 * (p.hi[i % 3] - p.lo[i % 3]) - ((k === 'teeth' || k === 'tongue') && i % 3 === 2 ? .0045 : 0);
    if (k === 'teeth') continue;                       // he has his own, made below to fit his lips
    if (k === 'tongue') for (let i = 0; i < p.n; i++) { P[i * 3 + 1] -= .0085; P[i * 3 + 2] -= .0015; P[i * 3] *= .82; }
    if (k === 'skin') { lips = readLips(P, at(Int8Array, p.morph.open[1]), p.morph.open[0] / 127, p.n, at(Uint8Array, p.ins), p.lip); g.setAttribute('color', T(g, lips.tint, 0, 3, true)); mats.skin.vertexColors = true; }
    g.setAttribute('position', T(g, P, 0, 3)); g.setAttribute('normal', T(g, at(Int8Array, p.nrm), 0, 3, true)); g.setAttribute('uv', T(g, at(Uint16Array, p.uv), 0, 2, true));
    const w5 = at(Uint8Array, p.skw), si = new Uint8Array(p.n * 4), sw = new Uint8Array(p.n * 4); for (let i = 0; i < p.n; i++) { const L = [0, 1, 2, 3, 4].map(j => [w5[i * 5 + j], j]).sort((a, b) => b[0] - a[0]); for (let j = 0; j < 4; j++) { sw[i * 4 + j] = L[j][0]; si[i * 4 + j] = L[j][1]; } sw[i * 4] = 255 - sw[i * 4 + 1] - sw[i * 4 + 2] - sw[i * 4 + 3]; }
    g.setAttribute('skinIndex', T(g, si, 0, 4)); g.setAttribute('skinWeight', T(g, sw, 0, 4, true)); g.setIndex(T(g, at(p.big ? Uint32Array : Uint16Array, p.idx), 0, 1));
    const m = new THREE.SkinnedMesh(g, mats[k]); m.name = k; const mk = Object.keys(p.morph || {});
    if (mk.length) { g.morphTargetsRelative = true; g.morphAttributes.position = []; g.morphAttributes.normal = []; for (const u of mk) { const [s, d, dn] = p.morph[u], D = at(Int8Array, d), F = new Float32Array(D.length); for (let i = 0; i < F.length; i++) F[i] = D[i] / 127 * s; g.morphAttributes.position.push(T(g, F, 0, 3)); g.morphAttributes.normal.push(T(g, at(Int8Array, dn), 0, 3, true)); } if (k === 'tongue') { const F = new Float32Array(P.length), z1 = p.hi[2], z0 = p.lo[2]; for (let i = 0; i < p.n; i++) { const f = Math.max(0, (P[i * 3 + 2] - z0) / (z1 - z0) - .35) / .65; F[i * 3 + 1] = .0125 * f * f; F[i * 3 + 2] = .003 * f; } mk.push('tip'); g.morphAttributes.position.push(T(g, F, 0, 3)); g.morphAttributes.normal.push(T(g, new Float32Array(P.length), 0, 3)); }          // the tip of the tongue goes up for L, T, D, N
if (k === 'skin' && bite) { const D = g.morphAttributes.position[mk.indexOf('open')].array, F = new Float32Array(P.length); for (let i = 0; i < p.n; i++) { const d = D[i * 3 + 1]; if (d > -.008) continue; const w = Math.min(1, -d / .026) * Math.exp(-(((P[i * 3 + 1] - p.lip + .0045) / .0078) ** 2) - (P[i * 3] / .021) ** 2) * (P[i * 3 + 2] > lips.z0 - .03 ? 1 : 0); F[i * 3 + 1] = .0014 * w; F[i * 3 + 2] = -.0062 * w; } mk.push('bite'); g.morphAttributes.position.push(T(g, F, 0, 3)); g.morphAttributes.normal.push(T(g, new Float32Array(P.length), 0, 3)); }          // f and v: the lower lip goes up and back to the teeth
m.updateMorphTargets(); m.userData.units = mk; morphs.push(m); }
    m.bind(sk, new THREE.Matrix4()); m.castShadow = k === 'skin' || k === 'shirt'; m.receiveShadow = k !== 'eyes'; m.frustumCulled = false; if (env) { mats[k].envMap = env; mats[k].envMapIntensity = k === 'eyes' ? .9 : k === 'teeth' || k === 'tongue' ? .5 : 1; } root.add(m);
  }
  { const g = teeth(lips, alien ? 0 : .0026), m = new THREE.SkinnedMesh(g, mats.teeth); m.name = 'teeth'; mats.teeth.vertexColors = true; m.updateMorphTargets(); m.userData.units = ['open']; morphs.push(m); m.bind(sk, new THREE.Matrix4()); m.receiveShadow = true; m.frustumCulled = false; if (env) { mats.teeth.envMap = env; mats.teeth.envMapIntensity = .5; } root.add(m); }
  const U = Object.fromEntries(units.map(u => [u, 0]));
  return { root, bones: Object.fromEntries(names.map((n, i) => [n, bones[i]])), mats, eye: M.eyes, U, apply() { for (const m of morphs) m.userData.units.forEach((u, i) => { m.morphTargetInfluences[i] = U[u]; }); } };
}
// ---- the inside of the mouth, measured from the face itself so it fits any head
function readLips(P, D, ds, n, ins, y0) {       // y0 = where the lips meet; ins = how far behind his own face each point lies (255 = 2 cm). Everything well behind the lips goes dark
  const near = []; for (let i = 0; i < n; i++) if (Math.abs(P[i * 3]) < .034 && P[i * 3 + 2] > .06) near.push(i);
  const front = (x, y) => { let m = -9; for (const i of near) if (Math.abs(P[i * 3] - x) < .004 && Math.abs(P[i * 3 + 1] - y) < .004) m = Math.max(m, P[i * 3 + 2]); return m; };
  const tint = new Uint8Array(n * 3).fill(255); for (let i = 0; i < n; i++) if (ins[i]) { const u = Math.max(0, Math.min(1, (ins[i] - 8) / 34)), f = 1 - u * u * (3 - 2 * u); tint[i * 3] = 255 * (.07 + .93 * f); tint[i * 3 + 1] = 255 * (.035 + .965 * f); tint[i * 3 + 2] = 255 * (.055 + .945 * f); }
  let sx = 0, sz = 0, sxx = 0, sxz = 0, m = 0; for (let x = -.022; x <= .022; x += .002) { const z = front(x, y0 + .002), q = x * x; sx += q; sz += z; sxx += q * q; sxz += q * z; m++; } const k = (m * sxz - sx * sz) / (m * sxx - sx * sx), z0 = (sz - k * sx) / m;
  const drop = x => { let w = 0, s = 0, sq = 0; for (const i of near) { const dy = P[i * 3 + 1] - y0; if (dy > .0005 || dy < -.006 || Math.abs(P[i * 3] - x) > .004) continue; const d = D[i * 3 + 1] * ds; if (d > -.004) continue; w++; s += d; sq += D[i * 3 + 2] * ds; } return w ? [s / w, sq / w] : null; };
  const c0 = drop(0) || [-.03, -.008]; return { tint, y0, z0, k, drop: x => { const e = Math.min(1, Math.abs(x) / .026); return [c0[0] * (1 - .55 * e * e), c0[1] * (1 - .3 * e * e)]; } };
}
function teeth(L, low) {                    // two rows of small even teeth on the curve of the lips: the top edge shows when he talks, the bottom row stays behind the lower lip
  const pos = [], col = [], mor = [], idx = [], C = 6, R = 5, N = 12, w = .0039;
  for (const up of [1, 0]) for (let t = up ? 0 : 2; t < (up ? N : N - 2); t++) { const b0 = pos.length / 3, mid = (t - (N - 1) / 2) * w * (up ? 1 : .80), big = up ? 1 - .10 * Math.abs(t - (N - 1) / 2) / 6 : .9;
    for (let r = 0; r <= R; r++) for (let c = 0; c <= C; c++) { const u = c / C * 2 - 1, v = r / R, a = Math.abs(u), x = Math.sin((mid + u * w * .49 * (up ? 1 : .80)) / .034) * .034, edge = .0013 * a ** 3 + (1 - big) * .008;
      const y = up ? L.y0 - .0022 - low + edge + v * .0125 : L.y0 - .0036 - edge * .7 - v * .0070, z = L.z0 + L.k * x * x * 1.25 - (up ? .0132 : .0160) - .0012 * a ** 4 - (r === 0 ? .0016 : 0) - v * v * .0012;
      pos.push(x, y, z); const g = (1 - .55 * a ** 6) * (up ? 1 - .72 * Math.min(1, v * 1.5) : .8 - .6 * v) * (1 - .55 * Math.min(1, Math.abs(x) / .021) ** 2); col.push(g, g * .99, g * .97); const d = up ? [0, 0] : L.drop(x); mor.push(0, d[0], d[1]); }
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) { const a = b0 + r * (C + 1) + c, b = a + 1, d = a + C + 1, e = d + 1; up ? idx.push(a, b, d, b, e, d) : idx.push(a, d, b, b, d, e); } }
  const g = new THREE.BufferGeometry(), n = pos.length / 3; g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(n * 2), 2)); g.setIndex(idx); g.computeVertexNormals();
  const si = new Uint8Array(n * 4), sw = new Float32Array(n * 4); for (let i = 0; i < n; i++) { si[i * 4] = 2; sw[i * 4] = 1; } g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4)); g.morphTargetsRelative = true; g.morphAttributes.position = [new THREE.Float32BufferAttribute(mor, 3)]; return g;
}
// ---- mouth shapes: which parts of the face each sound uses
const V = { A: { open: .62, up: .10 }, E: { open: .40, wide: .30, up: .14, part: .04 }, I: { open: .22, part: .12, wide: .46, up: .10, smile: .12 }, O: { open: .46, purse: .55, out: .35 }, U: { open: .16, purse: .78, out: .60 }, M: { press: .85, open: -.05 }, F: { open: .06, press: .22, up: .30 }, L: { open: .32, part: .06, up: .06, tip: 1 }, S: { open: .11, part: .16, wide: .22, up: .10 }, R: { open: .20, purse: .50, part: .08, out: .25, tip: .25 }, K: { open: .26, part: .10, wide: .12, up: .05 }, '-': {} };
export function mouth(U, keys, t, gain = 1) {      // blends the sounds just before, now and just after, the way a real mouth is always on its way somewhere
  const M = { open: 0, part: 0, smile: 0, wide: 0, purse: 0, out: 0, press: 0, low: 0, evert: 0, up: 0, tip: 0 }; let tot = 0;
  if (keys && keys.length && t > keys[0][0] - .12) { let lo = 0, hi = keys.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (keys[m][0] <= t) lo = m; else hi = m - 1; }
    for (let i = Math.max(0, lo - 3); i < Math.min(keys.length, lo + 5); i++) { const a = keys[i][0], b = i + 1 < keys.length ? keys[i + 1][0] : a + .12, k = keys[i][1]; const s = k === 'M' || k === 'F' ? .042 : .058, w = overlap(a - .025, Math.max(b - .025, a + .02), t, s) * (k === 'M' ? 1.7 : 1); tot += w; for (const u in V[k]) M[u] += V[k][u] * w; } }
  const quiet = Math.max(0, 1 - tot); tot = Math.max(tot, 1); for (const u in M) U[u] = M[u] / tot * gain; U.press += .42 * quiet; U.smile += .06 * quiet;          /* lips meet when he isn't talking */ return tot;
}
// ---- the mouth made from the sound itself (day.json has "mouth": 50 a second, one byte for each part of the face; pipeline/drawn/mouth.py)
export function mouthTrack(m, lines) {
  const s = atob(m.data), B = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) B[i] = s.charCodeAt(i); if (B.length !== m.n * m.ch.length) throw new Error('mouth data');
  const L = lines.filter(l => l.mo).map(l => [l.mo[2] - m.pre, l.mo[0], l.mo[1]]), C = m.ch.map(([k, top], i) => [k, top / 255, B.subarray(i * m.n, i * m.n + m.n)]);      // from (seconds of the show), first picture, how many
  return (U, t) => { let talk = 0; for (const k of ['open', 'part', 'smile', 'wide', 'purse', 'out', 'press', 'low', 'evert', 'up', 'tip', 'bite']) U[k] = 0;
    for (const [from, a, n] of L) { const f = (t - from) * m.fps; if (f <= 0 || f >= n - 1) continue; const i = Math.floor(f), u = f - i; for (const [k, z, b] of C) { const v = (b[a + i] + (b[a + i + 1] - b[a + i]) * u) * z; if (k === 'talk') talk = Math.max(talk, v); else U[k] += v; } }
    U.press += .42 * (1 - talk); U.smile += .06 * (1 - talk); return talk; };
}
const erf = x => { const s = Math.sign(x); x = Math.abs(x); const t = 1 / (1 + .47047 * x); return s * (1 - (.3480242 * t - .0958798 * t * t + .7478556 * t * t * t) * Math.exp(-x * x)); }, overlap = (a, b, t, s) => .5 * (erf((b - t) / (s * 1.4142)) - erf((a - t) / (s * 1.4142)));
// ---- small movement that never repeats exactly
export const drift = (t, k) => Math.sin(t * .61 + k * 1.7) * .5 + Math.sin(t * 1.07 + k * 4.1) * .3 + Math.sin(t * .23 + k * 2.9) * .5;
