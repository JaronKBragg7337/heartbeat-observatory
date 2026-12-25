// hb-render: the event log and trails. Every simulated object gets a stable id; the solver itself logs what happens
// to it (left the bottle, hit the sand, soaked in, splashed, beaded) and a small traced set (1 in trackMod particles)
// gets position/velocity rows. Pure JS (no GPU, no DOM) so the clip tool, the phone page and the MCP server all read
// and write the same file. See README "Event log and trails".
//
// File: <clip>.history.jsonl, one JSON object per line, "k" says what it is:
//   {"k":"meta", format, units, ids, clip, scene, fps, frames, width, height, dt, simStart, simEnd, cameras:[[px,py,pz,tx,ty,tz,fovDeg],...]}
//   {"k":"ev", t, id, e, target, p:[x,y,z], v:[vx,vy,vz], children?, parent?}
//   {"k":"s",  id, rate, s:[[t,x,y,z,vx,vy,vz],...]}                         (one line per traced particle; rate 'low' rows only with --all-particles)
//   {"k":"drop", id, t, p:[x,y,z], n, members:[ids...]}                       (only with --drops: a drop = a cluster of lone free particles)
//   {"k":"mem", id, t, drop}                                                 (only with --drops: traced particle belongs to a drop at t)
//   {"k":"flow", cols:[...], rows:[[...],...]}                                (neck flow over time: why the stream changed; see FLOW_COLS)
//   {"k":"sand", t, ...numbers, moist?:[...], film?:[...]}                    (the sand side: wet-patch numbers always; the coarse moisture/film grids only with --sand-grids)
//   events: e = 'glug' (id G-0001: a bubble got in), 'regime' (id R-0001: the flow changed kind), 'beaded' / 'unbeaded' (a drop sat on dry sand, then sank)
// FORMAT, FLOW_COLS and REGIMES are copied by hb-core (src/adapters/engine-v1.js): keep their values as they are.

export const FORMAT = 'hb-history/1';
export const FLOW_COLS = ['t', 'flow_mL_s', 'head_mm', 'underpressure_Pa', 'water_in_bottle_particles', 'regime', 'ripple_amp', 'level_y_m', 'released_this_step', 'exit_speed_m_s', 'jet_radius_mm', 'depth_over_neck_floor_mm'];
export const REGIMES = ['no flow', 'glugging (neck flooded)', 'free outflow', 'thin jet breaking into drops', 'drips'];
import { coarse } from './wetstats.js';
export const wid = (index) => 'W-' + String(index + 1).padStart(4, '0');     // water particle id  (GPU index + 1)
export const widIndex = (id) => (/^W-\d{4,}$/.test(id) ? parseInt(id.slice(2), 10) - 1 : -1);
export const did = (n) => 'D-' + String(n).padStart(4, '0');                  // drop id
const r2 = (v) => Math.round(v * 1e2) / 1e2, r4 = (v) => Math.round(v * 1e4) / 1e4, r3 = (v) => Math.round(v * 1e3) / 1e3;

export class History {
  constructor(meta = {}) { this.meta = Object.assign({ format: FORMAT }, meta); this.events = []; this.traces = new Map(); this.drops = []; this.members = []; this.tracked = []; this.flow = []; this.sand = []; }

  // ---- flow + sand queries ----
  flowAt(t) { const F = this.flow; if (!F.length) return null; let lo = 0, hi = F.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (F[m][0] <= t) lo = m; else hi = m; } return F[Math.abs(F[lo][0] - t) <= Math.abs(F[hi][0] - t) ? lo : hi]; }
  // plain-words answer to "why did the flow change between t0 and t1"
  whyFlow(t0, t1) {
    const a = this.flowAt(t0), b = this.flowAt(t1); if (!a || !b) return { error: 'no flow recorded in this clip' };
    const win = this.flow.filter((r) => r[0] >= t0 && r[0] <= t1), qs = win.map((r) => r[1]);
    const glugs = this.events.filter((e) => e.e === 'glug' && e.t >= t0 && e.t <= t1), reg = this.events.filter((e) => e.e === 'regime' && e.t >= t0 && e.t <= t1);
    const f = (x) => Math.round(x * 10) / 10, why = [];
    why.push(`flow went from ${f(a[1])} to ${f(b[1])} mL/s; the water head over the neck went from ${f(a[2])} to ${f(b[2])} mm (flow follows the square root of the head)`);
    if (glugs.length) why.push(`${glugs.length} glug(s): each is a bubble getting in after the bottle's air pressure fell about ${f(glugs[0].dp_before)} Pa below outside; the stream surges after each one and thins as the pressure builds again`);
    for (const r of reg) why.push(`t=${r.t}s: ${r.why}`);
    if (!glugs.length && !reg.length) why.push('no glugs or change of kind in this window: the change is the falling water level alone');
    return { t0, t1, from: { flow_mL_s: a[1], head_mm: a[2], regime: REGIMES[a[5]] }, to: { flow_mL_s: b[1], head_mm: b[2], regime: REGIMES[b[5]] }, minFlow: qs.length ? Math.min(...qs) : null, maxFlow: qs.length ? Math.max(...qs) : null, glugs: glugs.length, regimeChanges: reg, why };
  }
  // sand side: what the sand held at time t (nearest row)
  sandAt(t) { const S = this.sand; if (!S.length) return null; let best = S[0]; for (const r of S) if (Math.abs(r.t - t) < Math.abs(best.t - t)) best = r; return best; }
  // true when the sand rows carry the per-spot moisture/film grids (clips recorded with --sand-grids, and older clips)
  hasSandGrids() { return this.sand.some((r) => Array.isArray(r.moist)); }
  // the life of the moisture at a point (x,z in metres): how much was in the pores and on top over time (needs the grids)
  sandPoint(x, z) {
    const M = this.meta.sand; if (!M) return null; const n = M.coarseRes, cell = M.size / n;
    const cx = Math.floor((x - M.origin[0]) / cell), cz = Math.floor((z - M.origin[1]) / cell); if (cx < 0 || cz < 0 || cx >= n || cz >= n) return null;
    return this.sand.filter((r) => Array.isArray(r.moist)).map((r) => ({ t: r.t, moisture: r.moist[cx + n * cz], film: r.film[cx + n * cz] }));
  }

  addSample(id, rate, t, p, v) {
    let tr = this.traces.get(id);
    if (!tr) { tr = { id, rate, s: [] }; this.traces.set(id, tr); if (rate === 'full') this.tracked.push(tr); }
    tr.s.push([r4(t), r4(p[0]), r4(p[1]), r4(p[2]), r3(v[0]), r3(v[1]), r3(v[2])]);
    return tr;
  }
  addEvent(ev) { this.events.push(ev); }

  // ---- queries (used by the overlay, the page and the MCP tools) ----
  eventsFor(id) { return this.events.filter((e) => e.id === id || e.parent === id || (e.children && e.children.includes(id))); }
  eventsBetween(t0, t1, { kind, id, limit = 200 } = {}) {
    const out = [];
    for (const e of this.events) { if (e.t < t0 || e.t > t1) continue; if (kind && e.e !== kind) continue; if (id && e.id !== id) continue; out.push(e); if (out.length >= limit) break; }
    return out;
  }
  // position and velocity of a traced particle at time t (linear between its samples); null if t is outside its recorded life
  stateAt(id, t) {
    const tr = this.traces.get(id); if (!tr || !tr.s.length) return null;
    const s = tr.s;
    if (t < s[0][0] - 1e-6 || t > s[s.length - 1][0] + 1e-6) return null;
    let lo = 0, hi = s.length - 1;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (s[m][0] <= t) lo = m; else hi = m; }
    const a = s[lo], b = s[hi], k = b[0] > a[0] ? (t - a[0]) / (b[0] - a[0]) : 0;
    const L = (i) => a[i] + (b[i] - a[i]) * k;
    return { p: [L(1), L(2), L(3)], v: [L(4), L(5), L(6)] };
  }

  // ---- (de)serialise ----
  toJSONL() {
    const L = [JSON.stringify(this.meta)];
    const evs = this.events.slice().sort((a, b) => a.t - b.t);
    for (const e of evs) L.push(JSON.stringify({ k: 'ev', ...e }));
    for (const tr of this.traces.values()) L.push(JSON.stringify({ k: 's', id: tr.id, rate: tr.rate, s: tr.s }));
    for (const d of this.drops) L.push(JSON.stringify({ k: 'drop', ...d }));
    for (const m of this.members) L.push(JSON.stringify({ k: 'mem', ...m }));
    for (let i = 0; i < this.flow.length; i += 400) L.push(JSON.stringify({ k: 'flow', cols: FLOW_COLS, rows: this.flow.slice(i, i + 400) }));
    for (const r of this.sand) L.push(JSON.stringify({ k: 'sand', ...r }));
    return L.join('\n') + '\n';
  }
  static fromJSONL(text) {
    const H = new History();
    for (const line of text.split('\n')) {
      if (!line) continue;
      let o; try { o = JSON.parse(line); } catch (e) { continue; }
      if (o.k === 'meta') H.meta = o;
      else if (o.k === 'ev') { const { k, ...e } = o; H.events.push(e); }
      else if (o.k === 's') { const tr = { id: o.id, rate: o.rate, s: o.s }; H.traces.set(o.id, tr); if (o.rate === 'full') H.tracked.push(tr); }
      else if (o.k === 'drop') { const { k, ...d } = o; H.drops.push(d); }
      else if (o.k === 'mem') { const { k, ...m } = o; H.members.push(m); }
      else if (o.k === 'flow') { for (const r of o.rows) H.flow.push(r); }
      else if (o.k === 'sand') { const { k, ...r } = o; H.sand.push(r); }
    }
    return H;
  }
  // frame index <-> sim time (frames are evenly spaced from simStart to simEnd)
  // (a clip may carry a timeMap: keyframes [u, t] of output fraction -> simulated time, so slow motion can change along the clip)
  frameTime(f) {
    const M = this.meta; if (M.frames <= 1) return M.simStart;
    const u = f / (M.frames - 1), K = M.timeMap;
    if (!K || K.length < 2) return M.simStart + (M.simEnd - M.simStart) * u;
    for (let k = 1; k < K.length; k++) if (u <= K[k][0] || k === K.length - 1) { const a = K[k - 1], b = K[k]; return a[1] + (b[1] - a[1]) * Math.min(1, Math.max(0, (u - a[0]) / (b[0] - a[0]))); }
  }
  frameOf(t) {
    const M = this.meta; if (M.frames <= 1) return 0;
    const K = M.timeMap;
    if (!K || K.length < 2) return Math.max(0, Math.min(M.frames - 1, Math.round((t - M.simStart) / (M.simEnd - M.simStart) * (M.frames - 1))));
    let u = 1;
    for (let k = 1; k < K.length; k++) if (t <= K[k][1] || k === K.length - 1) { const a = K[k - 1], b = K[k]; u = a[0] + (b[0] - a[0]) * Math.min(1, Math.max(0, (t - a[1]) / (b[1] - a[1]))); break; }
    return Math.max(0, Math.min(M.frames - 1, Math.round(u * (M.frames - 1))));
  }
}

// ---- recorder: turns raw solver output into history rows ----
// sample(step, pos, vel): called every `stride` solver steps with the full GPU arrays (xyz + alive flag, xyz).
// events(list): decoded GPU events. Traced = id % trackMod == 0 (full rate, the trails). Optional (off unless asked):
//   lowRows   (--all-particles) every other free particle also gets a row every `lowEvery` samples (1 in lowMod of them)
//   sandGrids (--sand-grids)    sand rows also carry the coarse moisture/film grids (the summary numbers are always kept)
export class Recorder {
  // evKeep: keep 1 in evKeep of the hit/soak/emit events of untraced particles in the FILE (all of them feed `agg`, the exact running statistics)
  constructor(H, { dt, n, isInside, trackMod = 20, lowEvery = 8, evKeep = 1, lowMod = 1, lowRows = false, sandGrids = false }) {
    Object.assign(this, { H, dt, n, isInside, trackMod, lowEvery, evKeep, lowMod, lowRows, sandGrids }); this.k = 0; this.freeSince = new Float32Array(n).fill(-1);
    this.agg = { impacts: [], arrivals: [], emittedSet: new Map(), soakLags: [], beads: [], emitted: 0, soaked: 0, splashKids: [], beadStart: new Map(), firstHit: new Map(), counts: {} };
  }
  sample(step, pos, vel) {
    const t = step * this.dt, H = this.H; this.k++;
    const low = this.lowRows && this.k % this.lowEvery === 0;
    const di = this.lowRows ? 1 : this.trackMod;   // without --all-particles only the traced set is visited
    for (let i = 0; i < this.n; i += di) {
      if (pos[i * 4 + 3] < 0.5) continue;
      const x = pos[i * 4], y = pos[i * 4 + 1], z = pos[i * 4 + 2];
      if (this.isInside(x, y, z)) continue;
      const tracked = i % this.trackMod === 0;
      if (this.freeSince[i] < 0) this.freeSince[i] = t;
      if (tracked || (low && i % this.lowMod === 0) || (this.lowRows && this.freeSince[i] === t)) H.addSample(wid(i), tracked ? 'full' : 'low', t, [x, y, z], [vel[i * 4], vel[i * 4 + 1], vel[i * 4 + 2]]);
    }
  }
  // controller rows from the GPU (one per solver step): keep every 6th as a flow row, turn bubbles and changes of regime into events
  flow(rows, gatePos) {
    const H = this.H, dt = this.dt;
    if (!this._fl) this._fl = { reg: -1, cand: -1, candN: 0, lastGlug: null, lastRow: null, g: 0, r: 0 };
    const F = this._fl, f2 = (v) => Math.round(v * 100) / 100;
    for (const r of rows) {
      const t = r.step * dt;
      if (F.lastGlug && !F.lastGlug.q_after_mL_s && F.lastGlug.t < t) F.lastGlug.q_after_mL_s = f2(r.q);
      if (r.step % 6 === 0) H.flow.push([r4(t), f2(r.q), f2(r.hbar), f2(r.dp), r.inside, r.regime, r3(r.amp), r4(r.level), r.released, f2(r.vOut), f2(r.rj), f2(r.depth)]);
      if (r.glug) {
        const prev = F.lastRow ? F.lastRow.q : r.q;
        const ev = { t: r4(t), id: 'G-' + String(++F.g).padStart(4, '0'), e: 'glug', target: 'NECK', p: gatePos ? gatePos.map(r4) : undefined, q_before_mL_s: f2(r.q), q_after_mL_s: 0, head_mm: f2(r.hbar), dp_before: f2(F.lastRow ? F.lastRow.dp : 0),
          why: 'the neck was full of water, so air could only get in as a bubble; water leaving had pulled the pressure in the bottle ' + Math.round(F.lastRow ? F.lastRow.dp : 0) + ' Pa below outside until a bubble got in and the pressure dropped back; flow surges then thins again' };
        H.addEvent(ev); F.lastGlug = ev;
      }
      // a regime counts once it has held for 12 steps (no flicker)
      if (r.regime === F.cand) F.candN++; else { F.cand = r.regime; F.candN = 1; }
      if (F.candN === 12 && r.regime !== F.reg) {
        if (F.reg >= 0) {
          const why = { '1>2': 'the water level fell below the top of the neck, so air now passes over the water: no more glugging, a plain free outflow',
            '2>3': 'the flow is thin enough that surface ripples grow (Plateau-Rayleigh) and break the jet into drops before it reaches the sand',
            '1>3': 'the flow is thin enough that surface ripples break the jet into drops', '3>4': 'flow fell below the drip threshold: water gathers at the lip into single drops that let go one by one',
            '2>4': 'flow fell below the drip threshold: single drops', '4>0': 'the last drop has gone: no water reaches the neck', '3>0': 'no water reaches the neck any more', '2>0': 'no water reaches the neck any more',
            '1>0': 'no water reaches the neck any more', '0>1': 'water reaches the neck again and fills it', '0>2': 'water reaches the neck', '3>2': 'the flow grew thick enough again to stay one stream', '4>3': 'flow grew above the drip threshold' }[F.reg + '>' + r.regime] || ('flow changed kind: ' + REGIMES[F.reg] + ' to ' + REGIMES[r.regime]);
          H.addEvent({ t: r4(t - 12 * dt), id: 'R-' + String(++F.r).padStart(4, '0'), e: 'regime', target: 'NECK', from: REGIMES[F.reg], to: REGIMES[r.regime], flow_mL_s: f2(r.q), head_mm: f2(r.hbar), why });
        }
        F.reg = r.regime;
      }
      F.lastRow = r;
    }
  }
  // one row about the sand side per clip frame
  sandRow(t, st, moist, film, enteredParticles, vp, res, coarseK) {
    const H = this.H, S = this._sandPrev || { t: 0, entered: 0, area: 0 };
    const row = { t: r4(t), area_m2: Math.round(st.areaM2 * 1e7) / 1e7, perimeter_m: Math.round(st.perimeterM * 1e5) / 1e5, roughness: st.roughness && Math.round(st.roughness * 1000) / 1000, solidity: st.solidity && Math.round(st.solidity * 1000) / 1000,
      moisture_total: Math.round(st.moistureTotal * 1000) / 1000, film_total: Math.round(st.filmTotal * 1000) / 1000, film_area_m2: Math.round(st.filmAreaM2 * 1e7) / 1e7, max_saturation: Math.round(st.maxSaturation * 1000) / 1000,
      entered_mL: Math.round(enteredParticles * vp * 1e9) / 1e3, spread_m2_per_s: t > S.t ? Math.round((st.areaM2 - S.area) / (t - S.t) * 1e7) / 1e7 : 0 };
    this._sandPrev = { t, entered: enteredParticles, area: st.areaM2 };
    if (this.sandGrids) { row.moist = coarse(moist, res, coarseK); row.film = coarse(film, res, coarseK); }
    H.sand.push(row);
  }
  events(list) {
    const A = this.agg;
    for (const e of list) {
      const t0 = e.step * this.dt, sp0 = Math.hypot(e.v[0], e.v[1], e.v[2]);
      A.counts[e.kind] = (A.counts[e.kind] || 0) + 1;
      if (e.kind === 1) { A.emitted++; if (!A.emittedSet.has(e.index)) A.emittedSet.set(e.index, t0); }
      else if (e.kind === 2) { A.impacts.push([t0, sp0, Math.max(0, -e.v[1]), e.index]); if (!A.firstHit.has(e.index)) { A.firstHit.set(e.index, t0); if (A.emittedSet.has(e.index)) A.arrivals.push([t0, sp0, Math.max(0, -e.v[1]), e.index, t0 - A.emittedSet.get(e.index), e.p[1]]); } }
      else if (e.kind === 4) { A.soaked++; const h = A.firstHit.get(e.index); if (h !== undefined) A.soakLags.push(t0 - h); }
      else if (e.kind === 5) A.splashKids.push([t0, sp0, e.index, e.parent]);
      else if (e.kind === 6) A.beadStart.set(e.index, t0);
      else if (e.kind === 7) { const b = A.beadStart.get(e.index); if (b !== undefined) { A.beads.push(t0 - b); A.beadStart.delete(e.index); } }
      if (this.evKeep > 1 && (e.kind === 1 || e.kind === 2 || e.kind === 4) && e.index % this.trackMod !== 0 && e.index % this.evKeep !== 0) continue;
      const id = wid(e.index);
      const ev = { t: r4(e.step * this.dt), id, e: e.kind === 1 ? 'emitted' : e.kind === 4 ? 'soaked' : e.kind === 5 ? 'spawned' : e.kind === 6 ? 'beaded' : e.kind === 7 ? 'unbeaded' : 'collided', p: [r3(e.p[0]), r3(e.p[1]), r3(e.p[2])] };
      if (e.kind !== 4) ev.v = [r2(e.v[0]), r2(e.v[1]), r2(e.v[2])];   // soak events carry no velocity (the drop has stopped)
      if (e.kind === 2) ev.target = 'SAND'; else if (e.kind === 3) ev.target = 'BOTTLE'; else if (e.kind >= 4) ev.target = 'SAND';
      if (e.kind === 2) ev.speed = r3(Math.hypot(e.v[0], e.v[1], e.v[2])), ev.fall_speed = r3(Math.max(0, -e.v[1]));   // the speed it actually hit with (before the sand stopped it)
      if (e.kind === 5 && e.parent >= 0) ev.parent = wid(e.parent);   // a splash droplet thrown off by that drop's impact
      this.H.addEvent(ev);
    }
  }
}

// ---- drops (optional, --drops): clusters of lone free particles, with persistent ids, merge and split events ----
export class DropTracker {
  constructor(H) { this.H = H; this.next = 1; this.owner = new Map(); }   // owner: particle index -> drop id from the previous frame
  update(t, cpu, isInside, cell) {
    const n = cpu.n, H = this.H;
    const idx = [];
    for (let i = 0; i < n; i++) if (cpu.dens[i] < 0.75 && !isInside(cpu.x[i * 3], cpu.x[i * 3 + 1], cpu.x[i * 3 + 2])) idx.push(i);
    // grid + union-find
    const key = (x, y, z) => x + ',' + y + ',' + z, grid = new Map(), par = new Int32Array(idx.length);
    const find = (a) => { while (par[a] !== a) { par[a] = par[par[a]]; a = par[a]; } return a; };
    idx.forEach((pi, a) => { par[a] = a; const c = [Math.floor(cpu.x[pi * 3] / cell), Math.floor(cpu.x[pi * 3 + 1] / cell), Math.floor(cpu.x[pi * 3 + 2] / cell)]; const k = key(...c); (grid.get(k) || grid.set(k, []).get(k)).push([a, c]); });
    for (const [, list] of grid) for (const [a, c] of list) for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) for (let dz = -1; dz <= 1; dz++) {
      const o = grid.get(key(c[0] + dx, c[1] + dy, c[2] + dz)); if (!o) continue;
      for (const [b] of o) { if (b <= a) continue; const pa = idx[a], pb = idx[b]; const ex = cpu.x[pa * 3] - cpu.x[pb * 3], ey = cpu.x[pa * 3 + 1] - cpu.x[pb * 3 + 1], ez = cpu.x[pa * 3 + 2] - cpu.x[pb * 3 + 2]; if (ex * ex + ey * ey + ez * ez < cell * cell) { const ra = find(a), rb = find(b); if (ra !== rb) par[ra] = rb; } }
    }
    const clusters = new Map();
    idx.forEach((pi, a) => { const r = find(a); (clusters.get(r) || clusters.set(r, []).get(r)).push(pi); });
    const list = [...clusters.values()].filter((m) => m.length >= 3).sort((a, b) => b.length - a.length);
    const newOwner = new Map(), claimed = new Set();
    for (const members of list) {
      const votes = new Map(); for (const pi of members) { const d = this.owner.get(cpu.id ? cpu.id[pi] : pi); if (d) votes.set(d, (votes.get(d) || 0) + 1); }
      const sorted = [...votes.entries()].sort((a, b) => b[1] - a[1]);
      let id = null; const parents = sorted.map((s) => s[0]);
      for (const d of parents) if (!claimed.has(d)) { id = d; break; }
      let parent = null;
      if (!id) { id = did(this.next++); if (parents.length) { parent = parents[0]; H.addEvent({ t: r4(t), id, e: 'split', target: 'DROP', parent }); } else H.addEvent({ t: r4(t), id, e: 'formed', target: 'DROP', n: members.length }); }
      else if (parents.length > 1) { const kids = parents.filter((d) => d !== id); H.addEvent({ t: r4(t), id, e: 'merged', target: 'DROP', children: kids }); }
      claimed.add(id);
      let cx = 0, cy = 0, cz = 0; for (const pi of members) { cx += cpu.x[pi * 3]; cy += cpu.x[pi * 3 + 1]; cz += cpu.x[pi * 3 + 2]; }
      const m = members.length; const ids = members.slice(0, 16).map((pi) => wid(cpu.id ? cpu.id[pi] : pi));
      H.drops.push({ id, t: r4(t), p: [r4(cx / m), r4(cy / m), r4(cz / m)], n: m, members: ids });
      for (const pi of members) { const pid = cpu.id ? cpu.id[pi] : pi; newOwner.set(pid, id); if (pid % (H.meta.trackMod || 10) === 0) H.members.push({ id: wid(pid), t: r4(t), drop: id }); }
    }
    this.owner = newOwner;
    return list.length;
  }
}
