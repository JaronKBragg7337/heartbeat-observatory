// Where things are on the Earth. Drawn on a ball; distances we show use the Earth's real, slightly squashed shape (WGS84).
export const R = 6371000, D = Math.PI / 180;
export const vec = (la, lo, r = 1) => { const c = Math.cos(la * D) * r; return [c * Math.cos(lo * D), Math.sin(la * D) * r, -c * Math.sin(lo * D)]; };
export const ll = v => { const r = Math.hypot(v[0], v[1], v[2]); return [Math.asin(v[1] / r) / D, Math.atan2(-v[2], v[0]) / D]; };
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const unit = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
export const ang = (a, b) => { const c = cross(a, b); return Math.atan2(Math.hypot(c[0], c[1], c[2]), dot(a, b)); };
export const slerp = (a, b, t) => { const w = ang(a, b); if (w < 1e-9) return a.slice(); const s = Math.sin(w), p = Math.sin((1 - t) * w) / s, q = Math.sin(t * w) / s; return [a[0] * p + b[0] * q, a[1] * p + b[1] * q, a[2] * p + b[2] * q]; };
// metres between two spots on the real shape of the Earth (Vincenty)
export function far(la1, lo1, la2, lo2) {
  const a = 6378137, f = 1 / 298.257223563, b = a * (1 - f), U1 = Math.atan((1 - f) * Math.tan(la1 * D)), U2 = Math.atan((1 - f) * Math.tan(la2 * D)), L = (lo2 - lo1) * D;
  let l = L, i = 0, s, c, g, sa, c2, m, p; const su1 = Math.sin(U1), cu1 = Math.cos(U1), su2 = Math.sin(U2), cu2 = Math.cos(U2);
  do { const sl = Math.sin(l), cl = Math.cos(l); s = Math.hypot(cu2 * sl, cu1 * su2 - su1 * cu2 * cl); if (!s) return 0; c = su1 * su2 + cu1 * cu2 * cl; g = Math.atan2(s, c); sa = cu1 * cu2 * sl / s; c2 = 1 - sa * sa; m = c2 ? c - 2 * su1 * su2 / c2 : 0;
    const C = f / 16 * c2 * (4 + f * (4 - 3 * c2)); p = l; l = L + (1 - C) * f * sa * (g + C * s * (m + C * c * (-1 + 2 * m * m))); } while (Math.abs(l - p) > 1e-11 && ++i < 200);
  if (i >= 200 || !isFinite(l)) return ang(vec(la1, lo1), vec(la2, lo2)) * R;
  const u = c2 * (a * a - b * b) / (b * b), A = 1 + u / 16384 * (4096 + u * (-768 + u * (320 - 175 * u))), B = u / 1024 * (256 + u * (-128 + u * (74 - 47 * u)));
  return b * A * (g - B * s * (m + B / 4 * (c * (-1 + 2 * m * m) - B / 6 * m * (-3 + 4 * s * s) * (-3 + 4 * m * m))));
}
export const mx = (lo, z) => (lo + 180) / 360 * 2 ** z, my = (la, z) => { const s = Math.sin(la * D); return (.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * 2 ** z; };
export const tlo = (x, z) => x / 2 ** z * 360 - 180, tla = (y, z) => Math.atan(Math.sinh(Math.PI * (1 - 2 * y / 2 ** z))) / D;
export const miles = m => m / 1609.344;
export const say = m => { const mi = miles(m); return mi >= 10 ? Math.round(mi).toLocaleString('en-US') + ' miles' : mi >= .19 ? mi.toFixed(1) + ' miles' : Math.round(m * 3.28084).toLocaleString('en-US') + ' feet'; };
export const feet = m => Math.round(m * 3.28084).toLocaleString('en-US') + ' feet';
