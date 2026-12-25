// hb-render: numbers about the wet patch, read from the simulated moisture field (never from a picture).
// moisture: Float32Array res*res (water inside the sand, same units as saturation), film: water on top.
// A cell counts as "wet" when it holds more than `frac` of the sand's capacity. Only the biggest connected patch is measured.
// roughness = perimeter / (2*sqrt(pi*area)): 1.0 for a perfect disc, larger for fingers and ragged edges.
// solidity = area / convex hull area: 1.0 for a convex blob, lower when fingers reach out.

export function wetStats(moisture, film, res, cellSize, capacity, frac = 0.15) {
  const N = res * res, thr = capacity * frac, lab = new Int32Array(N);
  let best = null, nl = 0;
  const stack = [];
  for (let s = 0; s < N; s++) {
    if (lab[s] || moisture[s] < thr) continue;
    nl++; const cells = []; stack.push(s); lab[s] = nl;
    while (stack.length) {
      const c = stack.pop(); cells.push(c);
      const x = c % res, z = (c / res) | 0;
      for (const d of [x > 0 ? c - 1 : -1, x < res - 1 ? c + 1 : -1, z > 0 ? c - res : -1, z < res - 1 ? c + res : -1]) {
        if (d >= 0 && !lab[d] && moisture[d] >= thr) { lab[d] = nl; stack.push(d); }
      }
    }
    if (!best || cells.length > best.length) best = cells;
  }
  let total = 0, filmTotal = 0, filmCells = 0, wetAll = 0;
  for (let i = 0; i < N; i++) { total += moisture[i]; if (moisture[i] >= thr) wetAll++; }
  if (film) for (let i = 0; i < N; i++) { filmTotal += film[i]; if (film[i] > 0.012) filmCells++; }
  const out = { wetCellsAll: wetAll, allAreaM2: wetAll * cellSize * cellSize, largestShare: 0, moistureTotal: total, filmTotal, filmAreaM2: filmCells * cellSize * cellSize, areaM2: 0, perimeterM: 0, roughness: null, solidity: null, equivRadiusM: 0, extentM: 0, cells: best ? best.length : 0, maxSaturation: 0, centroid: null };
  let mx = 0; for (let i = 0; i < N; i++) if (moisture[i] > mx) mx = moisture[i];
  out.maxSaturation = mx / capacity;
  out.largestShare = best && wetAll ? best.length / wetAll : 0;
  if (!best || best.length < 6) return out;
  const inB = new Uint8Array(N); for (const c of best) inB[c] = 1;
  let edges = 0, cx = 0, cz = 0, minx = 1e9, maxx = -1, minz = 1e9, maxz = -1; const pts = [];
  for (const c of best) {
    const x = c % res, z = (c / res) | 0;
    if (!(x > 0 && inB[c - 1])) edges++; if (!(x < res - 1 && inB[c + 1])) edges++;
    if (!(z > 0 && inB[c - res])) edges++; if (!(z < res - 1 && inB[c + res])) edges++;
    cx += x; cz += z; minx = Math.min(minx, x); maxx = Math.max(maxx, x); minz = Math.min(minz, z); maxz = Math.max(maxz, z);
    pts.push([x, z]);
  }
  // staircase perimeter overestimates a smooth edge by ~4/pi for a circle; correct with that factor so a disc reads ~1.0
  const A = best.length * cellSize * cellSize, Pm = edges * cellSize * (Math.PI / 4);
  out.areaM2 = A; out.perimeterM = Pm; out.equivRadiusM = Math.sqrt(A / Math.PI);
  out.roughness = Pm / (2 * Math.sqrt(Math.PI * A));
  out.extentM = Math.max(maxx - minx, maxz - minz) * cellSize;
  out.centroid = [cx / best.length, cz / best.length];
  // convex hull (monotone chain) over cell centres
  pts.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo = [], up = [];
  for (const p of pts) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
  for (let i = pts.length - 1; i >= 0; i--) { const p = pts[i]; while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
  const hull = lo.slice(0, -1).concat(up.slice(0, -1));
  let ha = 0; for (let i = 0; i < hull.length; i++) { const a = hull[i], b = hull[(i + 1) % hull.length]; ha += a[0] * b[1] - b[0] * a[1]; }
  ha = Math.abs(ha) / 2 + best.length * 0 + 0.5 * hull.length;   // + half a cell around the edge (cell centres vs cell areas)
  out.solidity = Math.min(1, best.length / ha);
  return out;
}

// coarse copy of a field for the history (down-sampled by averaging, rounded)
export function coarse(field, res, k) {
  const n = res / k | 0, out = new Array(n * n);
  for (let z = 0; z < n; z++) for (let x = 0; x < n; x++) {
    let s = 0; for (let dz = 0; dz < k; dz++) for (let dx = 0; dx < k; dx++) s += field[(x * k + dx) + res * (z * k + dz)];
    out[x + n * z] = Math.round(s / (k * k) * 1000) / 1000;
  }
  return out;
}
