// Lines between places. Only arithmetic in here, so the page and the tests run the very same code.
// A place is { la, lo, v (its spot on a unit ball), g (region), y (year), n (name) }.
import { vec, ang, dot, cross, unit, far, slerp, ll, R, D } from './geo.js';
const KM = 1000 / R;
// Pyramids standing close together count as one place, or Giza alone would swamp every pattern.
export function gather(list, km = 30) {
  const out = [], lim = km * KM;
  for (const p of list) { const v = p.v || vec(p.la, p.lo); let hit = null; for (const o of out) if (ang(o.v, v) < lim) { hit = o; break; } if (hit) { hit.all.push(p); if (p.y != null && (hit.y == null || p.y < hit.y)) hit.y = p.y; } else out.push({ la: p.la, lo: p.lo, v, g: p.g, y: p.y, n: p.pn || p.n, id: p.id, all: [p] }); }
  return out;
}
export function nearest(P) { const L = []; for (let i = 0; i < P.length; i++) { let b = -1, c = -2; for (let j = 0; j < P.length; j++) if (j !== i) { const d = dot(P[i].v, P[j].v); if (d > c) { c = d; b = j; } } if (b >= 0) L.push([i, b, ang(P[i].v, P[b].v)]); } return L; }
export function web(P) { const L = []; for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) L.push([i, j, ang(P[i].v, P[j].v)]); return L; }
export function tree(P) { // the shortest set of lines that joins every place
  const n = P.length, L = []; if (n < 2) return L; const d = new Float64Array(n).fill(9), from = new Int32Array(n), on = new Uint8Array(n); let k = 0; on[0] = 1;
  for (let s = 1; s < n; s++) { let b = -1; for (let i = 0; i < n; i++) if (!on[i]) { const a = ang(P[k].v, P[i].v); if (a < d[i]) { d[i] = a; from[i] = k; } if (b < 0 || d[i] < d[b]) b = i; } on[b] = 1; L.push([from[b], b, d[b]]); k = b; } return L;
}
export function mesh(P) { // the natural net of triangles: the skin around all the points
  const n = P.length; if (n < 4) return tree(P); const V = P.map((p, i) => { const e = 1e-7, h = Math.sin(i * 12.9898) * 43758.5453, r = h - Math.floor(h); return unit([p.v[0] + e * r, p.v[1] + e * ((r * 7) % 1), p.v[2] + e * ((r * 13) % 1)]); });
  const mk = (a, b, c) => { const u = V[a], v = V[b], w = V[c], N = cross([v[0] - u[0], v[1] - u[1], v[2] - u[2]], [w[0] - u[0], w[1] - u[1], w[2] - u[2]]); return { a, b, c, N, k: dot(N, u) }; };
  let a = 0, b = 1, c = 2, d = 3; const vol = (a, b, c, d) => { const f = mk(a, b, c); return dot(f.N, V[d]) - f.k; }; while (d < n - 1 && Math.abs(vol(a, b, c, d)) < 1e-6) d++; if (vol(a, b, c, d) > 0) [b, c] = [c, b];
  let F = [mk(a, b, c), mk(a, d, b), mk(b, d, c), mk(c, d, a)];
  for (let i = 0; i < n; i++) { if (i === a || i === b || i === c || i === d) continue; const see = [], keep = []; for (const f of F) (dot(f.N, V[i]) - f.k > 1e-14 ? see : keep).push(f); if (!see.length) continue; const E = new Map(); for (const f of see) for (const [p, q] of [[f.a, f.b], [f.b, f.c], [f.c, f.a]]) { const r = q + ',' + p; if (E.has(r)) E.delete(r); else E.set(p + ',' + q, [p, q]); } F = keep; for (const [p, q] of E.values()) F.push(mk(p, q, i)); }
  const S = new Set(), L = []; for (const f of F) for (const [p, q] of [[f.a, f.b], [f.b, f.c], [f.c, f.a]]) { const k = Math.min(p, q) * 1e4 + Math.max(p, q); if (!S.has(k)) { S.add(k); L.push([Math.min(p, q), Math.max(p, q), ang(P[p].v, P[q].v)]); } } return L;
}
export function families(P) { const G = {}; P.forEach((p, i) => (G[p.g] ||= []).push(i)); const L = []; for (const ids of Object.values(G)) for (const [a, b, d] of tree(ids.map(i => P[i]))) L.push([ids[a], ids[b], d]); return L; }
export function story(P) { const o = P.map((p, i) => i).filter(i => P[i].y != null).sort((a, b) => P[a].y - P[b].y); return o.slice(1).map((b, k) => [o[k], b, ang(P[o[k]].v, P[b].v)]); }
// straight lines that go all the way around the world and pass near the most places
export function straight(P, km = 25, most = 6) {
  const n = P.length, t = Math.sin(km * KM), X = new Float64Array(n), Y = new Float64Array(n), Z = new Float64Array(n); P.forEach((p, i) => { X[i] = p.v[0]; Y[i] = p.v[1]; Z[i] = p.v[2]; });
  const T = []; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { let a = Y[i] * Z[j] - Z[i] * Y[j], b = Z[i] * X[j] - X[i] * Z[j], c = X[i] * Y[j] - Y[i] * X[j]; const l = Math.hypot(a, b, c); if (l < .02) continue; a /= l; b /= l; c /= l; let k = 0; for (let q = 0; q < n; q++) { const s = a * X[q] + b * Y[q] + c * Z[q]; if (s < t && s > -t) k++; } if (k > 2) T.push([k, a, b, c]); }
  T.sort((a, b) => b[0] - a[0]); const out = []; for (const q of T) { const N = [q[1], q[2], q[3]]; if (out.some(o => Math.abs(dot(o.N, N)) > Math.cos(2.5 * D))) continue; const on = []; for (let i = 0; i < n; i++) if (Math.abs(dot(N, P[i].v)) < t) on.push(i); out.push({ N, on }); if (out.length >= most) break; } return out;
}
export const straightTop = (P, km = 25) => straight(P, km, 1)[0]?.on.length || 2;
// three places the same distance apart, and four that make a square. off = how far from perfect, as a share of the side
export function shapes(P, most = 8, small = 700, big = 9000) {
  const n = P.length, A = []; for (let i = 0; i < n; i++) A.push(new Float64Array(n)); for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) A[i][j] = A[j][i] = ang(P[i].v, P[j].v); const lo = small * KM, hi = big * KM, T = [];
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const s = A[i][j]; if (s < lo || s > hi) continue; for (let k = j + 1; k < n; k++) { const a = A[i][k], b = A[j][k], m = (s + a + b) / 3, e = Math.max(Math.abs(s - m), Math.abs(a - m), Math.abs(b - m)) / m; if (e < .02) T.push({ kind: 'triangle', at: [i, j, k], off: e, side: m }); } }
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const s = A[i][j]; if (s < lo * 1.4 || s > hi) continue; const m = unit([P[i].v[0] + P[j].v[0], P[i].v[1] + P[j].v[1], P[i].v[2] + P[j].v[2]]), N = unit(cross(P[i].v, P[j].v)), c = Math.cos(s / 2), q = Math.sin(s / 2), g = [1, -1].map(w => [m[0] * c + N[0] * q * w, m[1] * c + N[1] * q * w, m[2] * c + N[2] * q * w]).map(v => { let b = -1, d = -2; for (let k = 0; k < n; k++) if (k !== i && k !== j) { const e = dot(P[k].v, v); if (e > d) { d = e; b = k; } } return [b, Math.acos(Math.min(1, d))]; }); if (g[0][0] < i || g[1][0] < i && 0) continue; const side = (A[i][g[0][0]] + A[g[0][0]][j] + A[j][g[1][0]] + A[g[1][0]][i]) / 4, e = Math.max(g[0][1], g[1][1]) / side; if (e < .06 && g[0][0] !== g[1][0]) T.push({ kind: 'square', at: [i, g[0][0], j, g[1][0]], off: e, side }); }
  T.sort((a, b) => a.off - b.off); const out = []; for (const t of T) { if (out.filter(o => o.at.filter(x => t.at.includes(x)).length >= 2).length) continue; out.push(t); if (out.length >= most) break; } out.found = T.length; return out;
}
export const shapeCount = P => shapes(P, 1).found;
// The ring: every place at nearly the same distance from one middle. wide = how thick the ring may be (km, edge to edge), apart = places closer together than this count once.
export function onRing(P, c, r, wide = 7.6) { return P.map((p, i) => ({ i, d: far(c[0], c[1], p.la, p.lo) / 1000 })).filter(q => Math.abs(q.d - r) <= wide / 2 + .2); }
export function bestRing(P, c, wide = 7.6, apart = 500, exact = true) {
  const v = vec(c[0], c[1]), Q = P.map((p, i) => ({ i, d: exact ? far(c[0], c[1], p.la, p.lo) / 1000 : ang(v, p.v) * R / 1000 })).filter(q => q.d > 300 && q.d < 19700).sort((a, b) => a.d - b.d); let best = { on: [], r: 0 };
  for (let i = 0, j = 0; i < Q.length; i++) { while (j < Q.length && Q[j].d - Q[i].d <= wide) j++; if (j - i <= best.on.length) continue; const keep = []; for (let k = i; k < j; k++) if (!keep.some(o => ang(P[o.i].v, P[Q[k].i].v) * R / 1000 < apart)) keep.push(Q[k]); if (keep.length > best.on.length) best = { on: keep, r: (keep[0].d + keep[keep.length - 1].d) / 2 }; } return best;
}
// ---- chance. Real places bunch up (Egypt, Mexico), so scattering points evenly would be an unfair test. This picks up each region's bunch whole,
// keeps its pattern, and drops it somewhere else at random. Then the same finder runs again.
export function rng(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export const spot = r => { const z = r() * 2 - 1, a = r() * 2 * Math.PI, c = Math.sqrt(1 - z * z); return [c * Math.cos(a), z, c * Math.sin(a)]; };
export function shuffle(P, r) { const Q = {}; return P.map(p => { const q = Q[p.g] ||= (() => { const u1 = r(), u2 = r() * 2 * Math.PI, u3 = r() * 2 * Math.PI, a = Math.sqrt(1 - u1), b = Math.sqrt(u1); return [a * Math.sin(u2), a * Math.cos(u2), b * Math.sin(u3), b * Math.cos(u3)]; })(); const [x, y, z, w] = q, v = p.v, t = [2 * (y * v[2] - z * v[1]), 2 * (z * v[0] - x * v[2]), 2 * (x * v[1] - y * v[0])], u = [v[0] + w * t[0] + y * t[2] - z * t[1], v[1] + w * t[1] + z * t[0] - x * t[2], v[2] + w * t[2] + x * t[1] - y * t[0]], g = ll(u); return { ...p, v: u, la: g[0], lo: g[1] }; }); }
