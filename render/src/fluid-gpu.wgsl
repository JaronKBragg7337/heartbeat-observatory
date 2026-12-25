// hb-render: Position Based Fluids on the GPU (WGSL). Same model as src/fluid.js, many more particles.
// Neighbors: hashed grid with per-cell linked lists (atomics), rebuilt every step.
// Collisions: ground height grid (bilinear) + one lathe shell as a 2D (r,y) signed distance grid.
// Sand soak: absorbed drops add their volume into a fixed-point wetness map (atomics); the map
// then spreads with the same capillary rule as the JS version.

struct FP {
  dt: f32, h: f32, rho0: f32, spacing: f32,
  n: u32, iters: u32, tableMask: u32, step: u32,
  gravity: vec4f,                 // xyz, w = viscosity
  limits: vec4f,                  // maxSpeed, friction, domain, tensileK
  groundRect: vec4f,              // x0, z0, size, res
  bottleGrid: vec4f,              // cell, yMin, nr, ny
  wet: vec4f,                     // x0, z0, size, res
  soak: vec4f,                    // absorbRate, deposit, saturation, trail
  soak2: vec4f,                   // diffusion a (per pass), passes, scorrW, unused
  inv0: vec4f, inv1: vec4f, inv2: vec4f, inv3: vec4f,   // bottle world->local (columns)
  fwd0: vec4f, fwd1: vec4f, fwd2: vec4f,                // bottle local->world rotation (columns)
  hist: vec4f,                    // event history: bottle-local mouth height, on (1/0), event capacity, sand soak saturation (0 = use soak.z)
  spl: vec4f,                     // splash: min hit speed, probability per qualifying hit, upward scale, sideways scale (probability 0 = off)
  spl2: vec4f,                    // splash slots: first spare slot, spare slot count, spawn-request base (aux index), event base (aux index)
  flow0: vec4f,                   // neck gate: local y of the gate plane, inner neck radius, discharge coefficient Cd, flow model on (1/0)
  flow1: vec4f,                   // gate centre (world xyz), particle volume (m3)
  flow2: vec4f,                   // neck axis pointing out (world xyz), effective air stiffness Kg (Pa per m3 of water gone)
  flow3: vec4f,                   // bubble-entry under-pressure (Pa), pressure right after a bubble (Pa), controller state base (aux index), log capacity (steps)
  flow4: vec4f,                   // drip threshold (m3/s), drop size (particles), initial surface-ripple amplitude, air path (0 sealed .. 1 vented)
  flow5: vec4f,                   // fall height mouth->sand (m), surface tension / density (m3/s2), unused, unused
  bead: vec4f,                    // sand repellency 0..1, longest bead time (s), dry threshold (moisture), soak speed-up after the bead sinks
  sand2: vec4f,                   // permeability noise amplitude, noise scale (1/m), slope drift, dent per (m/s)^2 (m)
  sand3: vec4f,                   // infiltration time constant (s), capacity (moisture units), cell size (m), edge pinning of a water layer on this surface (0..1)
  flow6: vec4f,                   // liquid density (kg/m3), flow under which the lip holds the water (m3/s), unused x2
  bodyV: vec4f,                   // centre velocity, moving-body flag
  bodyW: vec4f,                   // angular velocity, radians/s; w = normal impact energy redirected sideways
  bodyC: vec4f,                   // centre of mass, world
};

@group(0) @binding(0) var<uniform> P: FP;
@group(0) @binding(1) var<storage, read_write> pos: array<vec4f>;    // xyz, w: 1 alive / 0 dead
@group(0) @binding(2) var<storage, read_write> vel: array<vec4f>;
@group(0) @binding(3) var<storage, read_write> pred: array<vec4f>;
@group(0) @binding(4) var<storage, read_write> lam: array<f32>;
@group(0) @binding(5) var<storage, read_write> dp: array<vec4f>;
@group(0) @binding(6) var<storage, read_write> head: array<atomic<i32>>;
@group(0) @binding(7) var<storage, read_write> nxt: array<i32>;
@group(0) @binding(8) var<storage, read> ground: array<f32>;
@group(0) @binding(9) var<storage, read> bottleSDF: array<f32>;
@group(0) @binding(10) var<storage, read_write> wetAdd: array<atomic<u32>>;
@group(0) @binding(11) var<storage, read_write> wetA: array<f32>;
@group(0) @binding(12) var<storage, read_write> wetB: array<f32>;
@group(0) @binding(13) var<storage, read_write> counters: array<atomic<u32>>; // 0: absorbed, 1: events written
@group(0) @binding(14) var<storage, read_write> aux: array<vec4u>;   // [0..n) per-particle state (x flags 1 inside bottle / 2 known, y last sand step+1, z last bottle step+1); then 512 splash requests (2 x vec4u); then history events (3 x vec4u)


const PI = 3.14159265;
const WET_SCALE = 65536.0;

fn W(q: f32) -> f32 { if (q >= 1.0) { return 0.0; } let t = 1.0 - q * q; return (315.0 / (64.0 * PI)) * t * t * t; }
fn dWdq(q: f32) -> f32 { if (q >= 1.0) { return 0.0; } let t = 1.0 - q; return -(45.0 / PI) * t * t; }

fn hashCell(c: vec3i) -> u32 {
  let h = (u32(c.x) * 73856093u) ^ (u32(c.y) * 19349663u) ^ (u32(c.z) * 83492791u);
  return h & P.tableMask;
}
fn cellOf(p: vec3f) -> vec3i { return vec3i(floor(p / P.h)); }

fn rnd(i: u32, k: u32) -> f32 {
  var s = i * 747796405u + P.step * 2891336453u + k * 1181783497u + 1u;
  s = ((s >> ((s >> 28u) + 4u)) ^ s) * 277803737u;
  s = (s >> 22u) ^ s;
  return f32(s) * (1.0 / 4294967296.0);
}

fn groundH(x: f32, z: f32) -> f32 {
  let res = i32(P.groundRect.w);
  let fx = clamp((x - P.groundRect.x) / P.groundRect.z * f32(res - 1), 0.0, f32(res) - 1.001);
  let fz = clamp((z - P.groundRect.y) / P.groundRect.z * f32(res - 1), 0.0, f32(res) - 1.001);
  let ix = i32(fx); let iz = i32(fz); let tx = fx - f32(ix); let tz = fz - f32(iz);
  let a = ground[ix + res * iz]; let b = ground[ix + 1 + res * iz]; let c = ground[ix + res * (iz + 1)]; let d = ground[ix + 1 + res * (iz + 1)];
  var h = mix(mix(a, b, tx), mix(c, d, tx), tz);
  let wr = i32(P.wet.w); let N = u32(wr * wr);
  let wx = (x-P.wet.x)/P.wet.z*f32(wr)-0.5; let wz = (z-P.wet.y)/P.wet.z*f32(wr)-0.5;
  if (wx >= 0.0 && wz >= 0.0 && wx < f32(wr-1) && wz < f32(wr-1)) {
    let i=i32(floor(wx)); let j=i32(floor(wz)); let sx=wx-f32(i); let sz=wz-f32(j);
    let h00=wetA[2u*N+u32(i+j*wr)]; let h10=wetA[2u*N+u32(i+1+j*wr)];
    let h01=wetA[2u*N+u32(i+(j+1)*wr)]; let h11=wetA[2u*N+u32(i+1+(j+1)*wr)];
    h += mix(mix(h00,h10,sx),mix(h01,h11,sx),sz);
  }
  return h;
}

fn bodyVelocity(p: vec3f) -> vec3f { return P.bodyV.xyz + cross(P.bodyW.xyz,p-P.bodyC.xyz); }

// bottle shell distance (negative inside the plastic) + world-space outward gradient
fn bottleQuery(p: vec3f) -> vec4f {
  let l = vec3f(dot(P.inv0.xyz, p) + P.inv3.x, dot(P.inv1.xyz, p) + P.inv3.y, dot(P.inv2.xyz, p) + P.inv3.z);
  let r = length(l.xz);
  let cell = P.bottleGrid.x; let nr = i32(P.bottleGrid.z); let ny = i32(P.bottleGrid.w);
  let fx = clamp(r / cell, 0.0, f32(nr) - 1.001); let fy = clamp((l.y - P.bottleGrid.y) / cell, 0.0, f32(ny) - 1.001);
  let i = i32(fx); let j = i32(fy); let tx = fx - f32(i); let ty = fy - f32(j);
  let d00 = bottleSDF[i + nr * j]; let d10 = bottleSDF[i + 1 + nr * j]; let d01 = bottleSDF[i + nr * (j + 1)]; let d11 = bottleSDF[i + 1 + nr * (j + 1)];
  let v = mix(mix(d00, d10, tx), mix(d01, d11, tx), ty);
  let gr = mix(d10 - d00, d11 - d01, ty) / cell;
  let gy = mix(d01 - d00, d11 - d10, tx) / cell;
  let cr = select(1.0, l.x / r, r > 1e-9); let sr = select(0.0, l.z / r, r > 1e-9);
  let gl = vec3f(gr * cr, gy, gr * sr);
  let g = P.fwd0.xyz * gl.x + P.fwd1.xyz * gl.y + P.fwd2.xyz * gl.z;
  return vec4f(normalize(g + vec3f(1e-9)), v);
}

// Signed cavity distance: negative is inside the water volume. The grid follows
// the shell grid in the same buffer and is used only until a particle exits.
fn cavityQuery(p: vec3f) -> vec4f {
  let l=localOf(p); let r=length(l.xz);
  let cell=P.bottleGrid.x; let nr=i32(P.bottleGrid.z); let ny=i32(P.bottleGrid.w);
  let fx=clamp(r/cell,0.0,f32(nr)-1.001); let fy=clamp((l.y-P.bottleGrid.y)/cell,0.0,f32(ny)-1.001);
  let i=i32(fx); let j=i32(fy); let tx=fx-f32(i); let ty=fy-f32(j); let off=nr*ny;
  let d00=bottleSDF[off+i+nr*j];let d10=bottleSDF[off+i+1+nr*j];
  let d01=bottleSDF[off+i+nr*(j+1)];let d11=bottleSDF[off+i+1+nr*(j+1)];
  let d=mix(mix(d00,d10,tx),mix(d01,d11,tx),ty);
  let gr=mix(d10-d00,d11-d01,ty)/cell;let gy=mix(d01-d00,d11-d10,tx)/cell;
  let cr=select(1.0,l.x/r,r>1e-9);let sr=select(0.0,l.z/r,r>1e-9);
  let gl=vec3f(gr*cr,gy,gr*sr);let g=P.fwd0.xyz*gl.x+P.fwd1.xyz*gl.y+P.fwd2.xyz*gl.z;
  return vec4f(normalize(g+vec3f(1e-9)),d);
}

fn localOf(p: vec3f) -> vec3f {
  return vec3f(dot(P.inv0.xyz, p) + P.inv3.x, dot(P.inv1.xyz, p) + P.inv3.y, dot(P.inv2.xyz, p) + P.inv3.z);
}
const RELEASED = 0x80000000u;
const BEADNOW = 0x40000000u;
const FIRSTMASK = 0x3FFFFFFFu;
fn protectedInsideBottle(p: vec3f, i: u32) -> bool {
  if (P.flow0.w < 0.5 || (aux[i].w & RELEASED) != 0u) { return false; }
  if (P.bodyV.w > 0.5) { return true; }
  let l=localOf(p);
  return l.y > -P.spacing && l.y < P.flow6.w && length(l.xz) < P.flow6.z + P.spacing;
}

// neck gate: water that has not been let through (no token) cannot pass this plane
fn gateClamp(p: vec3f, i: u32) -> vec3f {
  if (P.flow0.w < 0.5) { return p; }
  if ((aux[i].w & RELEASED) != 0u) { return p; }
  let l = localOf(p);
  let lim = P.flow0.x - P.spacing * 0.5;
  if (length(l.xz) < P.flow0.y + 0.002 && l.y > lim && l.y < lim + 0.02) { return p - P.flow2.xyz * (l.y - lim); }
  return p;
}
fn takeToken() -> bool {
  for (var k = 0; k < 6; k++) {
    let cur = atomicLoad(&counters[4]);
    if (cur == 0u) { return false; }
    let r = atomicCompareExchangeWeak(&counters[4], cur, cur - 1u);
    if (r.exchanged) { atomicAdd(&counters[7], 1u); return true; }
  }
  return false;
}

fn collide(pIn: vec3f, i: u32) -> vec3f {
  var p = pIn;
  let r = P.spacing * 0.5;
  if (P.bodyV.w > 0.5 && (aux[i].w & RELEASED) == 0u) {
    let cavity=cavityQuery(p);
    if (cavity.w > -r) { p -= cavity.xyz*(cavity.w+r); }
  } else {
    let q = bottleQuery(p);
    if (q.w < r) { p += q.xyz * (r - q.w); }
  }
  let g = groundH(p.x, p.z);
  if (p.y < g + r && !protectedInsideBottle(p,i)) { p.y = g + r; }
  return p;
}

@compute @workgroup_size(256)
fn predict(@builtin(global_invocation_id) gid: vec3u) {
  let i = gid.x; if (i >= P.n) { return; }
  if (pos[i].w < 0.5) { pred[i] = vec4f(1e6, 1e6, 1e6, 0.0); return; }
  var v = vel[i].xyz + P.gravity.xyz * P.dt;
  var p = pos[i].xyz + v * P.dt;
  if (P.flow0.w > 0.5 && (aux[i].w & RELEASED) == 0u) {
    // at the neck gate: a particle passes only if the flow model has a token for it (the model decides how much leaves)
    let l = localOf(p);
    // the head pushes water toward the neck harder than a 1 mm particle solver resolves: while the controller has tokens in hand,
    // water in the last 12 mm before the gate is drawn toward it (it still cannot pass without a token)
    if (length(l.xz) < P.flow0.y + 0.0015 && l.y > P.flow0.x - 0.012 && l.y <= P.flow0.x - 2.0 * P.spacing && atomicLoad(&counters[4]) > 0u) {
      let ax = P.flow2.xyz;
      let vOut = bitcast<f32>(aux[u32(P.flow3.z) + 3u].x);
      let va = dot(v, ax);
      if (va < vOut) { v += ax * (vOut - va) * 0.35; p = pos[i].xyz + v * P.dt; }
    }
    if (length(l.xz) < P.flow0.y + 0.0015 && l.y > P.flow0.x - 2.0 * P.spacing && l.y < P.flow0.x + 0.01) {
      let token = takeToken();
      let previous = localOf(pos[i].xyz);
      let inertialExit = P.bodyV.w > 0.5 && previous.y <= P.flow0.x && l.y > P.flow0.x && dot(v-bodyVelocity(p),P.flow2.xyz) > 0.02;
      if (token || inertialExit) {
        aux[i].w = aux[i].w | RELEASED;
        let ax = P.flow2.xyz;
        let vOut = bitcast<f32>(aux[u32(P.flow3.z) + 3u].x);
        if (token) {
          let bv = select(vec3f(0.0),bodyVelocity(p),P.bodyV.w > 0.5);
          let rel = v-bv;
          v = bv + ax * max(vOut,dot(rel,ax)) + (rel - ax * dot(rel, ax)) * 0.3;
        } else { atomicAdd(&counters[7],1u); }
        p = pos[i].xyz + v * P.dt;
      }
    }
  }
  p = collide(p,i);
  p = gateClamp(p, i);
  pred[i] = vec4f(p, 1.0);
  vel[i] = vec4f(v, 0.0);
}

@compute @workgroup_size(256)
fn clearHeads(@builtin(global_invocation_id) gid: vec3u) {
  let i = gid.x; if (i > P.tableMask) { return; }
  atomicStore(&head[i], -1);
}

@compute @workgroup_size(256)
fn insert(@builtin(global_invocation_id) gid: vec3u) {
  let i = gid.x; if (i >= P.n) { return; }
  if (pred[i].w < 0.5) { nxt[i] = -1; return; }
  let k = hashCell(cellOf(pred[i].xyz));
  nxt[i] = atomicExchange(&head[k], i32(i));
}

@compute @workgroup_size(256)
fn lambdaPass(@builtin(global_invocation_id) gid: vec3u) {
  let i = gid.x; if (i >= P.n) { return; }
  if (pred[i].w < 0.5) { lam[i] = 0.0; return; }
  let p = pred[i].xyz;
  let c = cellOf(p);
  var rho = W(0.0); var g = vec3f(0.0); var sum2 = 0.0;
  for (var dz = -1; dz <= 1; dz++) { for (var dy = -1; dy <= 1; dy++) { for (var dx = -1; dx <= 1; dx++) {
    var j = atomicLoad(&head[hashCell(c + vec3i(dx, dy, dz))]);
    var guard = 0;
    while (j >= 0 && guard < 512) {
      guard++;
      if (u32(j) != i) {
        let e = p - pred[j].xyz;
        let d2 = dot(e, e);
        if (d2 < P.h * P.h) {
          let q = sqrt(d2) / P.h;
          rho += W(q);
          if (q > 1e-6) {
            let dw = dWdq(q) / (q * P.h);
            let cg = dw * e / P.rho0;
            g += cg; sum2 += dot(cg, cg);
          }
        }
      }
      j = nxt[j];
    }
  }}}
  sum2 += dot(g, g);
  let C = max(rho / P.rho0 - 1.0, 0.0);
  lam[i] = -C / (sum2 + 1.0);
  vel[i].w = rho / P.rho0;   // local density ratio, read by deltaPass for the cohesion weight
}

@compute @workgroup_size(256)
fn deltaPass(@builtin(global_invocation_id) gid: vec3u) {
  let i = gid.x; if (i >= P.n) { return; }
  if (pred[i].w < 0.5) { dp[i] = vec4f(0.0); return; }
  let p = pred[i].xyz; let li = lam[i];
  let c = cellOf(p);
  var acc = vec3f(0.0);
  var coh = vec3f(0.0);
  let sparseI = 1.0 - smoothstep(0.3, 0.75, vel[i].w);   // only lone drops and drop edges feel cohesion; stream and pool bulk do not
  for (var dz = -1; dz <= 1; dz++) { for (var dy = -1; dy <= 1; dy++) { for (var dx = -1; dx <= 1; dx++) {
    var j = atomicLoad(&head[hashCell(c + vec3i(dx, dy, dz))]);
    var guard = 0;
    while (j >= 0 && guard < 512) {
      guard++;
      if (u32(j) != i) {
        let e = p - pred[j].xyz;
        let d2 = dot(e, e);
        if (d2 < P.h * P.h && d2 > 1e-14) {
          let q = sqrt(d2) / P.h;
          let sc = -P.limits.w * pow(W(q) / P.soak2.z, 4.0);
          let dw = dWdq(q) / (q * P.h);
          acc += (li + lam[j] + sc) * dw / P.rho0 * e;
          // surface-tension-like pull between neighbors past rest spacing: lone bits draw together and merge
          let bell = sin(3.14159265 * clamp((q - 0.4) / 0.6, 0.0, 1.0));
          coh -= (e / sqrt(d2)) * bell;
        }
      }
      j = nxt[j];
    }
  }}}
  dp[i] = vec4f(acc * P.h + coh * (P.soak2.w * P.spacing * sparseI), 0.0);
}

@compute @workgroup_size(256)
fn applyPass(@builtin(global_invocation_id) gid: vec3u) {
  let i = gid.x; if (i >= P.n) { return; }
  if (pred[i].w < 0.5) { return; }
  var p = pred[i].xyz + dp[i].xyz;
  p = collide(p,i);
  p = gateClamp(p, i);
  pred[i] = vec4f(p, 1.0);
}

// velocities + XSPH viscosity (reads vel of neighbors from the previous step's velocities stored in vel)
@compute @workgroup_size(256)
fn velocityPass(@builtin(global_invocation_id) gid: vec3u) {
  let i = gid.x; if (i >= P.n) { return; }
  if (pred[i].w < 0.5) { return; }
  let p = pred[i].xyz;
  var v = (p - pos[i].xyz) / P.dt;
  // XSPH over neighbors' raw velocities (their (pred - pos)/dt)
  let c = cellOf(p);
  var acc = vec3f(0.0);
  var dens = W(0.0);
  for (var dz = -1; dz <= 1; dz++) { for (var dy = -1; dy <= 1; dy++) { for (var dx = -1; dx <= 1; dx++) {
    var j = atomicLoad(&head[hashCell(c + vec3i(dx, dy, dz))]);
    var guard = 0;
    while (j >= 0 && guard < 512) {
      guard++;
      if (u32(j) != i) {
        let e = p - pred[j].xyz;
        let d2 = dot(e, e);
        if (d2 < P.h * P.h) {
          dens += W(sqrt(d2) / P.h);
          let vj = (pred[j].xyz - pos[j].xyz) / P.dt;
          acc += (vj - v) * W(sqrt(d2) / P.h) / P.rho0;
        }
      }
      j = nxt[j];
    }
  }}}
  v += P.gravity.w * acc * 4.0;
  dp[i] = vec4f(v, dens / P.rho0);   // w = local density ratio (1 = bulk water, small = a lone drop)
}

// history event: kind 1 left the bottle mouth, 2 hit sand, 3 hit bottle, 4 soaked into sand.
// record = [id, kind, step, 0] [px, py, pz, 0] [vx, vy, vz, 0] (floats bit-cast)
fn emitEvent(i: u32, kind: u32, p: vec3f, v: vec3f, par: u32) {
  let eb = u32(P.spl2.w);
  let k = atomicAdd(&counters[1], 1u);
  if (k >= u32(P.hist.z)) { return; }
  aux[eb + k * 3u] = vec4u(i, kind, P.step, par);
  aux[eb + k * 3u + 1u] = vec4u(bitcast<u32>(p.x), bitcast<u32>(p.y), bitcast<u32>(p.z), 0u);
  aux[eb + k * 3u + 2u] = vec4u(bitcast<u32>(v.x), bitcast<u32>(v.y), bitcast<u32>(v.z), 0u);
}

// ---- sand permeability: a fixed random field (grain packing, hydrophobic patches), 2 octaves of value noise ----
fn hash2(ix: i32, iz: i32) -> f32 {
  var h = (u32(ix) * 374761393u) ^ (u32(iz) * 668265263u);
  h = (h ^ (h >> 13u)) * 1274126177u;
  return f32((h ^ (h >> 16u)) & 0xFFFFFFu) / 16777216.0;
}
fn vnoise(x: f32, z: f32) -> f32 {
  let ix = i32(floor(x)); let iz = i32(floor(z));
  let fx = x - floor(x); let fz = z - floor(z);
  let ux = fx * fx * (3.0 - 2.0 * fx); let uz = fz * fz * (3.0 - 2.0 * fz);
  return mix(mix(hash2(ix, iz), hash2(ix + 1, iz), ux), mix(hash2(ix, iz + 1), hash2(ix + 1, iz + 1), ux), uz);
}
// multiplier around 1 for the cell (cx, cz)
fn permAt(cx: i32, cz: i32) -> f32 {
  let k = P.sand2.y * P.sand3.z;
  let x = f32(cx) * k; let z = f32(cz) * k;
  let n = 0.65 * vnoise(x, z) + 0.35 * vnoise(x * 2.7 + 11.0, z * 2.7 + 5.0);
  return max(0.12, 1.0 + P.sand2.x * (n * 2.0 - 1.0));
}

@compute @workgroup_size(256)
fn finalizePass(@builtin(global_invocation_id) gid: vec3u) {
  let i = gid.x; if (i >= P.n) { return; }
  if (pos[i].w < 0.5) { return; }
  var p = pred[i].xyz;
  var v = dp[i].xyz;
  let vpre = vel[i].xyz;                                   // velocity before the solver's collision response (the real impact speed)
  let gh = groundH(p.x, p.z);
  var alive = 1.0;
  var st = aux[i];
  let histOn = P.hist.y > 0.5;
  if (P.flow0.w > 0.5) {
    let l = localOf(p);
    if (l.y < P.flow0.x - 0.003) {
      atomicAdd(&counters[5], 1u);
      if (l.y < P.flow0.x - 0.02 && dp[i].w > 0.8) { atomicMax(&counters[6], u32(max(0.0, (p.y + 1.0) * 100000.0))); }
    }
  }
  if (histOn) {
    let ly = dot(P.inv1.xyz, p) + P.inv3.y;
    let inside = ly < P.hist.x;
    if ((st.x & 2u) == 0u) { st.x = (st.x & 0xFFFFFF00u) | 2u | select(0u, 1u, inside); }
    else {
      if ((st.x & 1u) != 0u && !inside) { emitEvent(i, 1u, p, v, 0u); }
      st.x = (st.x & 0xFFFFFF00u) | 2u | select(0u, 1u, inside);
    }
    if (!inside) {
      let bq = bottleQuery(p);
      if (bq.w < P.spacing * 0.75) { if (P.step + 1u - st.z > 30u) { emitEvent(i, 3u, p, v, 0u); } st.z = P.step + 1u; }
    }
  }
  let dens = dp[i].w;
  let sparse = 1.0 - smoothstep(0.3, 0.75, dens);        // 1 = lone drop / spray bit, 0 = part of the stream or pool
  var beadNow = false;
  // peak downward speed while airborne (mm/s in bits 8..23 of st.x): what the water arrives with, whether it lands on sand or on the pool
  var fallPeak = f32((st.x >> 8u) & 0xFFFFu) * 0.001;
  if (p.y >= gh + P.spacing * 0.9) {
    fallPeak = max(fallPeak, max(0.0, -vpre.y));
    st.x = (st.x & 0xFF0000FFu) | (min(u32(fallPeak * 1000.0), 65535u) << 8u);
  }
  if (p.y < gh + P.spacing * 0.9 && !protectedInsideBottle(p,i)) {
    let vn = min(max(max(0.0, -vpre.y), fallPeak), P.flow5.z);           // impact speed (capped at what a fall from this bottle can reach; solver spikes above it are not impacts): set by the fall height and the exit speed, not by the response below
    let res = i32(P.wet.w);
    let nCell = u32(res * res);
    let fx = (p.x - P.wet.x) / P.wet.z * f32(res); let fz = (p.z - P.wet.y) / P.wet.z * f32(res);
    let cx = i32(floor(fx)); let cz = i32(floor(fz));
    let inMap = cx >= 1 && cz >= 1 && cx < res - 1 && cz < res - 1;
    var local = 0.0;
    if (inMap) { local = wetA[u32(cx + res * cz)]; }
    // first touch after being airborne (50 ms gap): history event, dimple, and a chance to throw off secondary droplets
    let firstContact=P.step + 1u - st.y > 30u;
    if (firstContact) {
      if (histOn) { emitEvent(i, 2u, p, vec3f(vpre.x, -vn, vpre.z), 0u); }
      // dimple: depth grows with the impact energy (v^2) and shrinks as the sand is already wet (wet sand is firm and film-covered)
      if (inMap) {
        let dry = clamp(1.0 - local / max(P.sand3.y * 0.4, 1e-4), 0.0, 1.0);
        let d = P.sand2.w * vn * vn * dry;
        for (var dz = -1; dz <= 1; dz++) { for (var dx = -1; dx <= 1; dx++) {
          let wgt = select(0.075, 0.4, dx == 0 && dz == 0);
          atomicAdd(&wetAdd[nCell + u32((cx + dx) + res * (cz + dz))], u32(d * wgt * 1.0e8));
        }}
      }
      // energy decides the splash: nothing below the threshold speed, a small chance above, never more than a few droplets
      let pSplash = P.spl.y * clamp((vn - P.spl.x) / 0.35, 0.0, 1.5);
      if (P.spl.y > 0.0 && vn > P.spl.x && rnd(i, 21u) < pSplash) {
        let r = atomicAdd(&counters[3], 1u);
        if (r < 512u) {
          let sb = u32(P.spl2.z) + r * 2u;
          aux[sb] = vec4u(i, bitcast<u32>(p.x), bitcast<u32>(p.y), bitcast<u32>(p.z));
          var vq = vpre; let vl = length(vq); if (vl > P.flow5.z) { vq *= P.flow5.z / vl; }
          vq = vec3f(vpre.x, -vn, vpre.z); let vl2 = length(vq); if (vl2 > P.flow5.z) { vq *= P.flow5.z / vl2; }
          aux[sb + 1u] = vec4u(bitcast<u32>(vq.x), bitcast<u32>(vq.y), bitcast<u32>(vq.z), 0u);
        }
      }
    }
    st.y = P.step + 1u;
    st.x = st.x & 0xFF0000FFu;
    // Normal impact momentum feeds a radial sheet in every direction, including
    // back toward the source. The fraction belongs to the contacted material.
    if (firstContact && vn > 0.1) {
      let a = rnd(i, 11u) * 6.2831853; let m = vn * sqrt(clamp(P.bodyW.w,0.0,1.0)) * (0.7 + 0.6*rnd(i,12u));
      v.x += cos(a) * m; v.z += sin(a) * m;
    }
    // Coulomb-like surface drag is integrated in time instead of multiplying
    // away a fixed fraction every solver step. A film lubricates the contact.
    var filmHere=0.0;if(inMap) {filmHere=wetA[nCell+u32(cx+res*cz)];}
    let lubricated=clamp(filmHere/max(0.05*P.sand3.y,1e-6),0.0,1.0);
    let lateralSpeed=length(v.xz);let loss=P.limits.y*9.81*P.dt*mix(1.0,0.15,lubricated);
    let drag=max(0.0,1.0-loss/max(lateralSpeed,1e-8));
    v = vec3f(v.x * drag, select(v.y * mix(0.35, 0.08, sparse), v.y * 0.2, v.y < 0.0), v.z * drag);
    // contact line pinning: the rim of a water layer (few neighbours) sticks to the surface (contact angle / roughness), so a puddle keeps
    // a thickness instead of spreading to one particle thick. Strength is a property of the surface.
    let rim = 1.0 - smoothstep(0.45, 0.85, dens);
    let pinK = P.sand3.w * rim * (1.0 - sparse);
    v.x *= exp(-pinK*30.0*P.dt); v.z *= exp(-pinK*30.0*P.dt);
    // water sliding on sand cannot move faster sideways than the fall that fed it (energy): the solver's pressure spikes are cut here
    let lat = length(v.xz); var latMax = max(0.2, length(vpre.xz) + 0.5 * vn);
    if(firstContact) {latMax=min(latMax,max(0.03,length(vec3f(vpre.x,vn,vpre.z))));}
    if (lat > latMax) { v.x *= latMax / lat; v.z *= latMax / lat; }
    // sand soak: soaked water goes onto the sand surface (film) and the film infiltrates (soakFold); a particle leaves the free
    // water when it has sunk in. Dry, water-repellent sand holds it as a bead for a while first (P.bead.x = repellency).
    if (inMap) {
      let sat = select(P.soak.z, P.hist.w, P.hist.w > 0.0);
      var rate = P.soak.x * max(select(0.15, 0.03, P.hist.w > 0.0), pow(max(0.0, 1.0 - local / sat), select(1.0, 2.0, P.hist.w > 0.0))) * (1.0 + select(5.0, 2.0, P.hist.w > 0.0) * sparse);
      rate *= permAt(cx, cz);
      if (P.bead.x > 0.001 && local < P.bead.z) {
        var first = st.w & FIRSTMASK;
        if (first == 0u) { first = P.step + 1u; if (histOn && sparse > 0.5) { emitEvent(i, 6u, p, vpre, 0u); } }
        let age = f32(P.step + 1u - first) * P.dt;
        let bT = P.bead.x * P.bead.y * (0.25 + 0.75 * rnd(i, 13u));
        if (age < bT) { rate = 0.0; beadNow = sparse > 0.5; }
        else { rate *= P.bead.w; if ((st.w & BEADNOW) != 0u && histOn) { emitEvent(i, 7u, p, v, 0u); } }
        st.w = (st.w & RELEASED) | first | select(0u, BEADNOW, beadNow);
      } else {
        if ((st.w & BEADNOW) != 0u && histOn) { emitEvent(i, 7u, p, v, 0u); }
        st.w = st.w & (RELEASED | FIRSTMASK);
      }
      let sp = length(v.xz);
      if (sp > 0.02) { atomicAdd(&wetAdd[u32(cx + res * cz)], u32(P.soak.w * P.dt * sp * WET_SCALE)); }
      if (rnd(i, 7u) < rate * P.dt) {
        alive = 0.0;
        atomicAdd(&counters[0], 1u);
        if (histOn) { emitEvent(i, 4u, p, v, 0u); }
        for (var dz = -1; dz <= 1; dz++) { for (var dx = -1; dx <= 1; dx++) {
          let wgt = select(0.075, 0.4, dx == 0 && dz == 0);
          let ci = u32((cx + dx) + res * (cz + dz));
          let mass = P.soak.y * wgt;
          atomicAdd(&wetAdd[ci], u32(mass * WET_SCALE));
          let momentum = (vpre.xz * 0.5 + v.xz * 0.5) * mass * WET_SCALE;
          atomicAdd(&wetAdd[2u*nCell+ci], bitcast<u32>(i32(momentum.x)));
          atomicAdd(&wetAdd[3u*nCell+ci], bitcast<u32>(i32(momentum.y)));
        }}
      }
    }
  } else {
    if ((st.w & BEADNOW) != 0u && histOn) { emitEvent(i, 7u, p, v, 0u); }
    st.w = st.w & (RELEASED | FIRSTMASK);
  }
  let sp = length(v);
  if (sp > P.limits.x) { v *= P.limits.x / sp; }
  if (max(abs(p.x), max(abs(p.y), abs(p.z))) > P.limits.z) { alive = 0.0; }
  aux[i] = st;
  if (alive < 0.5) { p = vec3f(1e6); }
  pos[i] = vec4f(p, alive);
  vel[i] = vec4f(v, 0.0);
}

// wet map. Two fields per cell: moisture inside the sand (wetA[0..N)) and a water film on top of it (wetA[N..2N)).
// Soaked particles add to the film; the film infiltrates into the pores at a rate that falls as the cell fills up;
// moisture then spreads sideways by capillary flow. Nothing is drawn: every dark cell is a cell water reached.
@compute @workgroup_size(256)
fn soakFold(@builtin(global_invocation_id) gid: vec3u) {
  let i = gid.x; let res = u32(P.wet.w); let N = res * res; if (i >= N) { return; }
  let add = f32(atomicExchange(&wetAdd[i], 0u)) / WET_SCALE;
  var film = wetA[N + i] + add;
  var momentum = vec2f(wetA[3u*N+i],wetA[4u*N+i]);
  momentum += vec2f(f32(bitcast<i32>(atomicExchange(&wetAdd[2u*N+i],0u))), f32(bitcast<i32>(atomicExchange(&wetAdd[3u*N+i],0u)))) / WET_SCALE;
  var moist = wetA[i];
  let room = max(0.0, P.sand3.y - moist);
  let cx = i32(i % res); let cz = i32(i / res);
  // film -> pores: first-order with the infiltration time constant, slowed by how full the pores already are and by the local permeability
  let k = permAt(cx, cz) * sqrt(room / P.sand3.y) / P.sand3.x;
  var inf = film * (1.0 - exp(-k * P.dt));
  inf = min(inf, room);
  momentum *= select(0.0,(film-inf)/film,film>1e-8);
  film -= inf; moist += inf;
  wetA[N + i] = film;
  wetA[i] = moist;
  wetA[3u*N+i]=momentum.x; wetA[4u*N+i]=momentum.y;
}

// capillary flux between cell i and neighbour j (positive = i loses): symmetric diffusion limited by relative permeability,
// times a noisy edge weight (grain packing). (Water on TOP creeps downhill: see filmSpread.)
fn edgeFlux(i: u32, j: u32, a: f32) -> f32 {
  let res = u32(P.wet.w);
  let c = wetA[i]; let d = wetA[j];
  let s = min(1.0, (c + d) * 0.5 / P.soak.z);
  let perm = 0.03 + 0.97 * s * s;   // relative permeability: the wetting front stays sharp (dry sand barely conducts)
  let ci = vec2i(i32(i % res), i32(i / res)); let cj = vec2i(i32(j % res), i32(j / res));
  let w = 0.5 * (permAt(ci.x, ci.y) + permAt(cj.x, cj.y));
  let cs = P.wet.z / f32(res);
  let hi = groundH(P.wet.x + (f32(ci.x) + 0.5) * cs, P.wet.y + (f32(ci.y) + 0.5) * cs);
  let hj = groundH(P.wet.x + (f32(cj.x) + 0.5) * cs, P.wet.y + (f32(cj.y) + 0.5) * cs);
  // water creeps downhill along the relief only while there is surface water around (film); once the film has soaked in the pore water stays put
  let N = res * res;
  let fAvail = (wetA[N + i] + wetA[N + j]);
  let gate = fAvail / (fAvail + 0.03 * P.sand3.y);
  let drift = P.sand2.z * (hi - hj) / cs * (c + d) * 0.5 * gate;
  return a * (perm * w * (c - d) + drift);
}
@compute @workgroup_size(256)
fn soakSpread(@builtin(global_invocation_id) gid: vec3u) {
  let i = gid.x; let res = u32(P.wet.w); if (i >= res * res) { return; }
  let x = i % res; let z = i / res;
  let c = wetA[i];
  let a = P.soak2.x;
  var v = c;
  // edge of the map: no flux through it (the map is a closed box), so water is never lost
  if (x > 0u) { v -= edgeFlux(i, i - 1u, a); }
  if (x < res - 1u) { v -= edgeFlux(i, i + 1u, a); }
  if (z > 0u) { v -= edgeFlux(i, i - res, a); }
  if (z < res - 1u) { v -= edgeFlux(i, i + res, a); }
  wetB[i] = max(v, 0.0);
}
// Conservative shallow-film transport: the water delivered by a particle brings
// horizontal momentum. A surface-height gradient pushes water both ways; donor
// cell fluxes preserve mass and a CFL cap keeps all four outflows nonnegative.
@compute @workgroup_size(256)
fn filmSpread(@builtin(global_invocation_id) gid: vec3u) {
  let i = gid.x; let res = u32(P.wet.w); let N = res * res; if (i >= N) { return; }
  let x = i % res; let z = i / res;
  let cs = P.wet.z / f32(res);
  let fi = wetA[N + i];
  let thickness = P.flow1.w / max(P.soak.y * cs * cs, 1e-12);
  let hi = groundH(P.wet.x + (f32(x) + 0.5) * cs, P.wet.y + (f32(z) + 0.5) * cs) + fi*thickness;
  let vcap=cs/(4.0*P.dt);
  var vi=vec2f(wetA[3u*N+i],wetA[4u*N+i])/max(fi,1e-8);
  if (length(vi)>vcap) { vi=normalize(vi)*vcap; }
  var f = fi; var momentum = vi*fi;
  for (var n = 0; n < 4; n++) {
    var jx = i32(x); var jz = i32(z);
    if (n == 0) { jx -= 1; } else if (n == 1) { jx += 1; } else if (n == 2) { jz -= 1; } else { jz += 1; }
    if (jx < 0 || jz < 0 || jx >= i32(res) || jz >= i32(res)) { continue; }
    let j = u32(jx) + res * u32(jz);
    let fj=wetA[N+j];
    let hj = groundH(P.wet.x + (f32(jx) + 0.5) * cs, P.wet.y + (f32(jz) + 0.5) * cs) + fj*thickness;
    var vj=vec2f(wetA[3u*N+j],wetA[4u*N+j])/max(fj,1e-8);
    if (length(vj)>vcap) { vj=normalize(vj)*vcap; }
    let dir=vec2f(f32(jx)-f32(x),f32(jz)-f32(z));
    let face=dot((vi+vj)*0.5,dir)-0.5*9.81*P.dt*(hj-hi)/cs;
    let outflow=fi*min(0.24,max(face,0.0)*P.dt/cs);
    let inflow=fj*min(0.24,max(-face,0.0)*P.dt/cs);
    f+=inflow-outflow; momentum+=vj*inflow-vi*outflow;
  }
  momentum *= exp(-P.dt*max(0.2,P.limits.y*5.0));
  wetB[N + i] = max(f, 0.0); wetB[3u*N+i]=momentum.x; wetB[4u*N+i]=momentum.y;
}
@compute @workgroup_size(256)
fn filmCopy(@builtin(global_invocation_id) gid: vec3u) {
  let i = gid.x; let res = u32(P.wet.w); let N = res * res; if (i >= N) { return; }
  wetA[N + i] = wetB[N + i];
  wetA[3u*N+i]=wetB[3u*N+i]; wetA[4u*N+i]=wetB[4u*N+i];
}
@compute @workgroup_size(256)
fn soakCopy(@builtin(global_invocation_id) gid: vec3u) {
  let i = gid.x; let res = u32(P.wet.w); if (i >= res * res) { return; }
  wetA[i] = wetB[i];
}

// ---- neck flow controller (one thread, once per step, before the particles move) ----
// Physics: water leaves through the neck by gravity head (Torricelli with a discharge coefficient). If the neck is full of
// water (flooded) air has to come back through the same opening: water leaving drops the pressure in the bottle
// (dP = Kg * volume gone), the flow falls as dP eats the head, and when dP passes the bubble-entry pressure a bubble
// gets in and the pressure drops back. That cycle IS the glug; nothing is timed. If the neck is not flooded, air passes
// over the water (no pressure build-up) and the flow is a plain free outflow. `airPath` (0..1) adds a separate air route.
// The controller reads the water level in the bottle (highest water particle below the neck, smoothed over 20 ms) and
// the neck geometry; it hands out tokens, and the neck gate lets one particle through per token.
@compute @workgroup_size(1)
fn ctlPass() {
  if (P.flow0.w < 0.5) { return; }
  let cb = u32(P.flow3.z);
  var s0 = bitcast<vec4f>(aux[cb]);       // dp, hs, phase, bubbleTimer
  var s1 = bitcast<vec4f>(aux[cb + 1u]);  // tokenFrac, dripAcc, nextDrop, unused
  let st2 = aux[cb + 2u];                 // glug count, last regime
  var glugCount = st2.x;
  let dt = P.dt;
  let g = length(P.gravity.xyz);
  let nBelow = f32(atomicLoad(&counters[5]));
  let maxYq = atomicLoad(&counters[6]);
  let released = atomicLoad(&counters[7]);
  atomicStore(&counters[5], 0u); atomicStore(&counters[6], 0u); atomicStore(&counters[7], 0u);
  let yMeas = f32(maxYq) * 1.0e-5 - 1.0;
  var hs = s0.y;
  if (hs == 0.0 || P.step == 0u) { hs = yMeas; }
  else if (maxYq > 0u) { hs += (yMeas - hs) * min(1.0, dt / 0.02); }
  var dpp = s0.x;
  let rn = P.flow0.y; let ax = P.flow2.xyz; let gc = P.flow1.xyz;
  let rv = rn * sqrt(max(0.0, 1.0 - ax.y * ax.y));
  let bottomY = gc.y - rv;
  // water on the lip is held by surface tension: depth below the hold depth does not flow (the last bit stays in the bottle)
  let depthRaw = hs - bottomY;
  let depth = select(depthRaw, max(0.0, depthRaw - P.flow5.w), depthRaw < 1.9 * rv);
  let flooded = depth >= 1.9 * rv;
  let dcl = clamp(depth, 0.0, 2.0 * rv);
  var aseg = 0.0;
  if (rv > 1e-6) { aseg = max(0.0, rv * rv * acos(clamp(1.0 - dcl / rv, -1.0, 1.0)) - (rv - dcl) * sqrt(max(0.0, 2.0 * rv * dcl - dcl * dcl))); }
  else if (depthRaw > 0.0) { aseg = PI*rn*rn; }
  var hbar = select(0.5 * dcl, hs - gc.y, flooded);
  hbar = max(hbar, 0.0);
  let cd = P.flow0.z;
  let qFree = cd * aseg * sqrt(2.0 * g * hbar);
  var Q = qFree;
  var glug = 0u;
  var bt = s0.w + dt;
  let rho = P.flow6.x;
  let vent = clamp(P.flow4.w, 0.0, 1.0);
  if (flooded && nBelow > 30.0) {
    let drive = g * hbar - dpp / rho;
    Q = cd * aseg * sqrt(2.0 * max(drive, 0.0));
    dpp += P.flow2.w * Q * dt - vent * dpp * (dt / 0.01);
    // a bubble gets in when the under-pressure passes the entry pressure, or the flow has all but stalled for a moment
    if (dpp >= P.flow3.x || (Q < 0.12 * qFree && bt > 0.03)) { dpp = P.flow3.y; glug = 1u; glugCount += 1u; bt = 0.0; }
  } else {
    dpp = dpp * exp(-dt / 0.012);          // air passes over the water: pressure equalises at once
    if (nBelow <= 30.0 || depth <= 0.0) { Q = 0.0; }
  }
  // regimes: 0 no flow, 1 flooded neck (glugs), 2 free outflow, 3 thin jet that breaks up (Plateau-Rayleigh), 4 drips
  var regime = select(2u, 1u, flooded);
  if (Q <= 1e-9) { regime = 0u; }
  let vj = select(0.0, Q / max(aseg, 1e-7), aseg > 0.0);
  let vFall = sqrt(vj * vj + 2.0 * g * P.flow5.x * 0.5);
  let rj = sqrt(max(Q, 1e-12) / (3.14159265 * max(vFall, 0.05)));
  // jet breakup: ripple growth rate 0.34*sqrt(sigma/(rho r^3)) over the fall time; wavelength 9.02 r (Rayleigh)
  let tFall = P.flow5.x / max(0.5 * (vj + vFall), 0.1);
  let omega = 0.34 * sqrt(P.flow5.y / (rj * rj * rj));
  let amp = min(1.0, P.flow4.z * exp(omega * tFall));
  var rate = Q;
  var phase = s0.z;
  var vOut = clamp(vj, 0.06, 1.5);
  if (regime != 0u && Q < P.flow6.y) { Q = 0.0; regime = 0u; }   // too little to form a drop that lets go: the lip holds it
  if (regime != 0u && Q < P.flow4.x) {
    regime = 4u;                                         // drips: water collects into drops of a set size and lets go one by one
    vOut = 0.1;
    var dripAcc = s1.y + Q * dt / P.flow1.w;
    var nextDrop = s1.z;
    if (nextDrop < 1.0) { nextDrop = P.flow4.y; }
    rate = 0.0;
    if (dripAcc >= nextDrop) { s1.x += nextDrop; dripAcc -= nextDrop; nextDrop = P.flow4.y * (0.7 + 0.6 * rnd(P.step, 91u)); }
    s1.y = dripAcc; s1.z = nextDrop;
  } else if (regime != 0u && amp > 0.12) {
    if (regime != 1u) { regime = 3u; }
    phase += 6.2831853 * (vFall / (9.02 * rj)) * dt;
    if (phase > 6.2831853) { phase -= 6.2831853; }
    // release pattern: ripple sharpened as the jet nears breakup; normalised so the mean flow stays Q
    let pw = 1.0 + 3.0 * amp * amp;
    var mean = 0.0;
    for (var k = 0; k < 16; k++) { mean += pow(max(0.0, 1.0 + amp * sin(6.2831853 * f32(k) / 16.0)), pw); }
    mean /= 16.0;
    rate = Q * pow(max(0.0, 1.0 + amp * sin(phase)), pw) / max(mean, 1e-4);
  }
  s1.x += rate * dt / P.flow1.w;
  let perStep = Q * dt / P.flow1.w;
  let cap = max(160.0, 6.0 * perStep + 10.0);
  var add = 0u;
  if (s1.x >= 1.0) { add = u32(floor(s1.x)); s1.x -= f32(add); }
  let have = f32(atomicLoad(&counters[4]));
  if (have + f32(add) > cap) { add = u32(max(0.0, cap - have)); }
  if (add > 0u) { atomicAdd(&counters[4], add); }
  aux[cb] = bitcast<vec4u>(vec4f(dpp, hs, phase, bt));
  aux[cb + 1u] = bitcast<vec4u>(s1);
  aux[cb + 2u] = vec4u(glugCount, regime, 0u, 0u);
  aux[cb + 3u] = vec4u(bitcast<u32>(vOut), 0u, 0u, 0u);
  // log: 3 vec4 per step
  let lb = cb + 4u + P.step * 3u;
  if (P.step < u32(P.flow3.w)) {
    aux[lb] = vec4u(P.step, bitcast<u32>(Q * 1.0e6), bitcast<u32>(hbar * 1000.0), bitcast<u32>(dpp));
    aux[lb + 1u] = vec4u(u32(nBelow), bitcast<u32>(hs), regime | (glug << 8u), bitcast<u32>(amp));
    aux[lb + 2u] = vec4u(released, bitcast<u32>(vOut), bitcast<u32>(rj * 1000.0), bitcast<u32>(depth * 1000.0));
  }
}

// Secondary droplets. finalizePass queued up to 512 requests (parent id, hit position, hit velocity). Each request throws
// 1-3 new particles into spare, dead slots (a ring buffer over the slots after the real particles): up and outward in
// random directions, so a gentle pour still throws off irregular bits. The new particles are normal fluid afterwards.
@compute @workgroup_size(64)
fn spawnPass(@builtin(global_invocation_id) gid: vec3u) {
  let j = gid.x;
  let cnt = min(atomicLoad(&counters[3]), 512u);
  if (j >= cnt) { return; }
  let extra = u32(P.spl2.y);
  if (extra == 0u) { return; }
  let sb = u32(P.spl2.z) + j * 2u;
  let q0 = aux[sb]; let q1 = aux[sb + 1u];
  let par = q0.x;
  let p = vec3f(bitcast<f32>(q0.y), bitcast<f32>(q0.z), bitcast<f32>(q0.w));
  let v = vec3f(bitcast<f32>(q1.x), bitcast<f32>(q1.y), bitcast<f32>(q1.z));
  let vn = max(0.0, -v.y);
  let ring = atomicLoad(&counters[2]);
  let nd = 1u + u32(rnd(par, 31u) * 1.999);
  for (var d = 0u; d < nd; d++) {
    let slot = u32(P.spl2.x) + ((ring + j * 3u + d) % extra);
    if (pos[slot].w > 0.5) { continue; }
    let a = rnd(par, 40u + d) * 6.2831853;
    let lat = (0.3 + 0.7 * rnd(par, 50u + d)) * vn * P.spl.w;
    let up = (0.6 + 1.4 * rnd(par, 60u + d)) * vn * P.spl.z;
    var nv = vec3f(v.x * 0.15 + cos(a) * lat, up, v.z * 0.15 + sin(a) * lat);
    let vcap = 0.45 * length(v);   // a secondary droplet never leaves faster than 0.45 of the impact speed
    let nl = length(nv); if (nl > vcap) { nv *= vcap / nl; }
    let np = p + vec3f(cos(a), 0.0, sin(a)) * (0.0020 + 0.0030 * rnd(par, 70u + d)) + vec3f(0.0, P.spacing * 1.2, 0.0);
    pos[slot] = vec4f(np, 1.0);
    vel[slot] = vec4f(nv, 0.0);
    aux[slot] = vec4u(0u, P.step + 1u, 0u, RELEASED);
    if (P.hist.y > 0.5) { emitEvent(slot, 5u, np, nv, par + 1u); }
  }
}

@compute @workgroup_size(1)
fn spawnReset() {
  let cnt = min(atomicLoad(&counters[3]), 512u);
  atomicAdd(&counters[2], cnt * 3u);
  atomicStore(&counters[3], 0u);
}
