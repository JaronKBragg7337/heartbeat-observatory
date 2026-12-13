// Grid navigation: A* on a 0.4 m grid with line-of-sight smoothing. Pure logic, no THREE.
export const CELL = 0.4, X0 = -15, Z0 = -10, NX = 76, NZ = 62;
const cx = x => Math.floor((x - X0) / CELL), cz = z => Math.floor((z - Z0) / CELL);
const wx = i => X0 + (i + 0.5) * CELL, wz = j => Z0 + (j + 0.5) * CELL;
export class Nav {
  constructor() { this.blocked = new Uint8Array(NX * NZ); this.boxes = []; }
  clear() { this.blocked.fill(0); this.boxes = []; }
  addBox(x0, z0, x1, z1, tag) { // blocked rectangle in world metres; a cell is blocked if its centre is within 0.22 m of the box
    this.boxes.push({ x0, z0, x1, z1, tag }); const m = 0.22;
    for (let i = Math.max(0, cx(x0 - m)); i <= Math.min(NX - 1, cx(x1 + m)); i++) for (let j = Math.max(0, cz(z0 - m)); j <= Math.min(NZ - 1, cz(z1 + m)); j++) { const x = wx(i), z = wz(j); if (x >= x0 - m && x <= x1 + m && z >= z0 - m && z <= z1 + m) this.blocked[j * NX + i] = 1; }
  }
  collides(x, z, r) { for (const b of this.boxes) { const px = Math.max(b.x0, Math.min(x, b.x1)), pz = Math.max(b.z0, Math.min(z, b.z1)); if ((x - px) ** 2 + (z - pz) ** 2 < r * r) return b; } return null; }
  isBlocked(x, z) { const i = cx(x), j = cz(z); return i < 0 || j < 0 || i >= NX || j >= NZ || this.blocked[j * NX + i] > 0; }
  // 12/13 fix pass 2: temporary "someone is standing there" cells (value 2) so a walker can plan a route around people who are standing still.
  tmpBlock(circles) { this._tmp = []; for (const [x, z, r] of circles) for (let i = Math.max(0, cx(x - r)); i <= Math.min(NX - 1, cx(x + r)); i++) for (let j = Math.max(0, cz(z - r)); j <= Math.min(NZ - 1, cz(z + r)); j++) { if (Math.hypot(wx(i) - x, wz(j) - z) <= r && !this.blocked[j * NX + i]) { this.blocked[j * NX + i] = 2; this._tmp.push(j * NX + i); } } }
  tmpClear() { if (this._tmp) for (const k of this._tmp) this.blocked[k] = 0; this._tmp = []; }
  nearestFree(x, z) {
    let i0 = cx(x), j0 = cz(z); if (i0 >= 0 && j0 >= 0 && i0 < NX && j0 < NZ && !this.blocked[j0 * NX + i0]) return [i0, j0];
    for (let r = 1; r < 12; r++) { let best = null, bd = 1e9; for (let i = i0 - r; i <= i0 + r; i++) for (let j = j0 - r; j <= j0 + r; j++) { if (i < 0 || j < 0 || i >= NX || j >= NZ || this.blocked[j * NX + i]) continue; const d = (i - i0) ** 2 + (j - j0) ** 2; if (d < bd) { bd = d; best = [i, j]; } } if (best) return best; }
    return null;
  }
  los(x0, z0, x1, z1) {
    const d = Math.hypot(x1 - x0, z1 - z0), n = Math.ceil(d / (CELL * 0.5));
    for (let k = 1; k < n; k++) { const t = k / n; if (this.isBlocked(x0 + (x1 - x0) * t, z0 + (z1 - z0) * t)) return false; }
    return true;
  }
  path(sx, sz, gx, gz) {
    const s = this.nearestFree(sx, sz), g = this.nearestFree(gx, gz); if (!s || !g) return null;
    const idx = (i, j) => j * NX + i; const open = [[0, s[0], s[1]]]; const gs = new Map(); const came = new Map(); gs.set(idx(s[0], s[1]), 0);
    const h = (i, j) => Math.hypot(i - g[0], j - g[1]);
    const closed = new Set(); let found = false; let iter = 0;
    while (open.length && iter++ < 6000) {
      let bi = 0; for (let k = 1; k < open.length; k++) if (open[k][0] < open[bi][0]) bi = k;
      const [, i, j] = open.splice(bi, 1)[0]; const id = idx(i, j); if (closed.has(id)) continue; closed.add(id);
      if (i === g[0] && j === g[1]) { found = true; break; }
      for (let di = -1; di <= 1; di++) for (let dj = -1; dj <= 1; dj++) {
        if (!di && !dj) continue; const ni = i + di, nj = j + dj; if (ni < 0 || nj < 0 || ni >= NX || nj >= NZ) continue;
        if (this.blocked[idx(ni, nj)]) continue;
        if (di && dj && (this.blocked[idx(i + di, j)] || this.blocked[idx(i, j + dj)])) continue;
        const nid = idx(ni, nj); const ng = gs.get(id) + (di && dj ? 1.414 : 1);
        if (ng < (gs.get(nid) ?? 1e9)) { gs.set(nid, ng); came.set(nid, id); open.push([ng + h(ni, nj), ni, nj]); }
      }
    }
    if (!found) return null;
    const pts = []; let id = idx(g[0], g[1]);
    while (id !== undefined) { pts.push([wx(id % NX), wz(Math.floor(id / NX))]); id = came.get(id); }
    pts.reverse();
    // smooth by line of sight
    const out = []; let a = [sx, sz], k = 0;
    while (k < pts.length) { let far = k; for (let m = pts.length - 1; m > k; m--) if (this.los(a[0], a[1], pts[m][0], pts[m][1])) { far = m; break; } out.push({ x: pts[far][0], z: pts[far][1] }); a = pts[far]; k = far + 1; }
    return out;
  }
  reachable(sx, sz, gx, gz) { return !!this.path(sx, sz, gx, gz); }
}
