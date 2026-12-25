// hb-render finishing: only used when a scene has look.finish or look.haze. The older post.wgsl stays as it is.
// haze clean-up -> put picture and haze together -> glow -> colour, lens and film
struct F {
  size: vec4u,   // width, height, step, flags (1 = picture was denoised, 2 = has haze)
  a: vec4f,      // exposure, glow, glow threshold softness (unused), haze smoothing
  bal: vec4f,    // colour balance rgb, saturation
  shade: vec4f,  // tint of the shadows rgb, contrast
  lite: vec4f,   // tint of the lights rgb, lens falloff
  b: vec4f,      // grain, curve (0 = the older ACES, 1 = AgX), seed, level weight
};
@group(0) @binding(0) var<uniform> Q: F;
@group(0) @binding(1) var<storage, read> accum: array<vec4f>;
@group(0) @binding(2) var<storage, read> gbuf: array<vec4f>;
@group(0) @binding(3) var<storage, read> src: array<vec4f>;
@group(0) @binding(4) var<storage, read_write> dst: array<vec4f>;
@group(0) @binding(5) var<storage, read_write> outRGBA: array<u32>;
@group(0) @binding(6) var<storage, read> extra: array<vec4f>;
const KER = array<f32, 5>(1.0 / 16.0, 1.0 / 4.0, 3.0 / 8.0, 1.0 / 4.0, 1.0 / 16.0);
fn lum(c: vec3f) -> f32 { return dot(c, vec3f(0.2126, 0.7152, 0.0722)); }

@compute @workgroup_size(8, 8)
fn hazeStart(@builtin(global_invocation_id) g: vec3u) {
  let W = Q.size.x; let H = Q.size.y; if (g.x >= W || g.y >= H) { return; }
  // every point starts as the average of its close neighbours at the same distance, so one unlucky dark or bright point can't survive
  let i = g.y * W + g.x; let o = W * H * 2u; let d0 = gbuf[o + i].w / max(accum[i].w, 1.0); var sum = vec3f(0.0); var ws = 0.0;
  for (var y = -2; y <= 2; y++) { for (var x = -2; x <= 2; x++) {
    let p = vec2i(g.xy) + vec2i(x, y); if (p.x < 0 || p.y < 0 || p.x >= i32(W) || p.y >= i32(H)) { continue; }
    let j = u32(p.y) * W + u32(p.x); let c = gbuf[o + j] / max(accum[j].w, 1.0); let dz = (c.w - d0) / max(0.10 * d0, 0.02);
    let w = KER[x + 2] * KER[y + 2] * exp(-min(dz * dz, 40.0)); sum += c.rgb * w; ws += w;
  } }
  dst[i] = vec4f(sum / max(ws, 1e-6), d0);
}
fn albedo(i: u32) -> vec3f { return max(gbuf[i * 2u].rgb / max(accum[i].w, 1.0), vec3f(0.02)); }
fn facing(i: u32) -> vec3f { return normalize(gbuf[i * 2u + 1u].xyz + vec3f(1e-6)); }
// light only (surface colour divided out), and in w how unsure each pixel still is
@compute @workgroup_size(8, 8)
fn cleanStart(@builtin(global_invocation_id) g: vec3u) {
  let W = Q.size.x; let H = Q.size.y; if (g.x >= W || g.y >= H) { return; }
  let i = g.y * W + g.x; let n = max(accum[i].w, 1.0); let c = accum[i].rgb / n; let a = albedo(i); let l = lum(c); let al = lum(a);
  let v = max(gbuf[i * 2u + 1u].w / n - l * l, 0.0) / n;
  dst[i] = vec4f(c / a, v / (al * al));
}
// smooth only as far as the noise explains: a real edge or shadow stays
@compute @workgroup_size(8, 8)
fn cleanStep(@builtin(global_invocation_id) g: vec3u) {
  let W = Q.size.x; let H = Q.size.y; if (g.x >= W || g.y >= H) { return; }
  let i = g.y * W + g.x; let st = i32(Q.size.z); let c0 = src[i]; let n0 = facing(i); let a0 = albedo(i); let l0 = lum(c0.rgb);
  var vs = 0.0; var vw = 0.0;
  for (var y = -1; y <= 1; y++) { for (var x = -1; x <= 1; x++) { let p = clamp(vec2i(g.xy) + vec2i(x, y), vec2i(0), vec2i(i32(W) - 1, i32(H) - 1)); let k = f32((2 - abs(x)) * (2 - abs(y))); vs += src[u32(p.y) * W + u32(p.x)].w * k; vw += k; } }
  let sl = Q.a.z * sqrt(max(vs / vw, 0.0)) + 1e-4 + 0.004 * l0;
  var sum = c0.rgb * KER[2] * KER[2]; var ws = KER[2] * KER[2]; var v = c0.w * ws * ws;
  for (var y = -2; y <= 2; y++) { for (var x = -2; x <= 2; x++) {
    if (x == 0 && y == 0) { continue; }
    let p = vec2i(g.xy) + vec2i(x, y) * st; if (p.x < 0 || p.y < 0 || p.x >= i32(W) || p.y >= i32(H)) { continue; }
    let j = u32(p.y) * W + u32(p.x); let c = src[j]; let da = albedo(j) - a0;
    let w = KER[x + 2] * KER[y + 2] * pow(max(dot(facing(j), n0), 0.0), 90.0) * exp(-dot(da, da) * 9.0) * exp(-abs(lum(c.rgb) - l0) / sl);
    sum += c.rgb * w; ws += w; v += c.w * w * w;
  } }
  dst[i] = vec4f(sum / ws, v / (ws * ws));
}
// a single far-too-bright dot is an accident of chance, not light: hold it to its brightest neighbours
@compute @workgroup_size(8, 8)
fn calm(@builtin(global_invocation_id) g: vec3u) {
  let W = Q.size.x; let H = Q.size.y; if (g.x >= W || g.y >= H) { return; }
  let i = g.y * W + g.x; let c = src[i]; var a = 0.0; var b = 0.0; var d = 0.0;
  for (var y = -1; y <= 1; y++) { for (var x = -1; x <= 1; x++) {
    if (x == 0 && y == 0) { continue; }
    let p = clamp(vec2i(g.xy) + vec2i(x, y), vec2i(0), vec2i(i32(W) - 1, i32(H) - 1)); let l = lum(src[u32(p.y) * W + u32(p.x)].rgb);
    if (l > a) { d = b; b = a; a = l; } else if (l > b) { d = b; b = l; } else if (l > d) { d = l; }
  } }
  let l = lum(c.rgb); let m = d * 1.15 + 1e-4;
  dst[i] = vec4f(c.rgb * select(1.0, m / l, l > m), c.w);
}
// haze has no surface detail: smooth it widely, stopping only where the distance jumps or a shaft really ends
@compute @workgroup_size(8, 8)
fn hazeSmooth(@builtin(global_invocation_id) g: vec3u) {
  let W = Q.size.x; let H = Q.size.y; if (g.x >= W || g.y >= H) { return; }
  let i = g.y * W + g.x; let c0 = src[i]; let st = i32(Q.size.z); let l0 = lum(c0.rgb);
  var sum = vec4f(0.0); var ws = 0.0;
  for (var y = -2; y <= 2; y++) { for (var x = -2; x <= 2; x++) {
    let p = vec2i(g.xy) + vec2i(x, y) * st; if (p.x < 0 || p.y < 0 || p.x >= i32(W) || p.y >= i32(H)) { continue; }
    let c = src[u32(p.y) * W + u32(p.x)];
    let dz = (c.w - c0.w) / max(0.06 * c0.w, 0.02); let l = lum(c.rgb); let dl = (l - l0) / max(Q.a.w * (l + l0) * 0.5 + 1e-5, 1e-6);
    let w = KER[x + 2] * KER[y + 2] * exp(-min(dz * dz, 40.0)) * exp(-min(dl * dl, 40.0)); sum += c * w; ws += w;
  } }
  dst[i] = vec4f(sum.rgb / max(ws, 1e-6), c0.w);
}
// the clean picture in real light values, haze added
@compute @workgroup_size(8, 8)
fn compose(@builtin(global_invocation_id) g: vec3u) {
  let W = Q.size.x; let H = Q.size.y; if (g.x >= W || g.y >= H) { return; }
  let i = g.y * W + g.x; var c: vec3f;
  if ((Q.size.w & 1u) == 1u) { c = src[i].rgb * albedo(i); } else { c = accum[i].rgb / max(accum[i].w, 1.0); }
  if ((Q.size.w & 2u) == 2u) { c += extra[i].rgb; }
  dst[i] = vec4f(c, 1.0);
}
// glow: blur wider and wider (each step twice as far)
@compute @workgroup_size(8, 8)
fn blur(@builtin(global_invocation_id) g: vec3u) {
  let W = Q.size.x; let H = Q.size.y; if (g.x >= W || g.y >= H) { return; }
  let i = g.y * W + g.x; let st = i32(Q.size.z); var sum = vec3f(0.0); var ws = 0.0;
  for (var y = -2; y <= 2; y++) { for (var x = -2; x <= 2; x++) {
    let p = clamp(vec2i(g.xy) + vec2i(x, y) * st, vec2i(0), vec2i(i32(W) - 1, i32(H) - 1)); let w = KER[x + 2] * KER[y + 2];
    sum += src[u32(p.y) * W + u32(p.x)].rgb * w; ws += w;
  } }
  dst[i] = vec4f(sum / ws, 1.0);
}
@compute @workgroup_size(8, 8)
fn addLevel(@builtin(global_invocation_id) g: vec3u) {
  let W = Q.size.x; let H = Q.size.y; if (g.x >= W || g.y >= H) { return; }
  let i = g.y * W + g.x; dst[i] = vec4f(dst[i].rgb * step(0.5, f32(Q.size.z)) + src[i].rgb * Q.b.w, 1.0);
}
fn aces(x: vec3f) -> vec3f { return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), vec3f(0.0), vec3f(1.0)); }
fn enc(c: vec3f) -> vec3f { return select(1.055 * pow(max(c, vec3f(1e-9)), vec3f(1.0 / 2.4)) - 0.055, c * 12.92, c <= vec3f(0.0031308)); }
// AgX (Troy Sobotka's curve, the short fit by Benjamin Wrensch, MIT): bright colours fade toward white instead of turning into flat neon
fn agx(cin: vec3f, contrast: f32, sat: f32) -> vec3f {
  let A = mat3x3f(vec3f(0.842479062253094, 0.0423282422610123, 0.0423756549057051), vec3f(0.0784335999999992, 0.878468636469772, 0.0784336), vec3f(0.0792237451477643, 0.0791661274605434, 0.879142973793104));
  let B = mat3x3f(vec3f(1.19687900512017, -0.0528968517574562, -0.0529716355144438), vec3f(-0.0980208811401368, 1.15190312990417, -0.0980434501171241), vec3f(-0.0990297440797205, -0.0989611768448433, 1.15107367264116));
  var v = A * max(cin, vec3f(0.0));
  v = clamp(log2(max(v, vec3f(1e-10))), vec3f(-12.47393), vec3f(4.026069)); v = (v + 12.47393) / 16.5;
  let x2 = v * v; let x4 = x2 * x2;
  v = 15.5 * x4 * x2 - 40.14 * x4 * v + 31.96 * x4 - 6.868 * x2 * v + 0.4298 * x2 + 0.1191 * v - 0.00232;
  v = pow(max(v, vec3f(0.0)), vec3f(contrast)); let l = lum(v); v = vec3f(l) + sat * (v - vec3f(l));
  return clamp(B * v, vec3f(0.0), vec3f(1.0));
}
fn rnd2(p: vec2u, s: u32) -> f32 { var h = (p.x * 374761393u) ^ (p.y * 668265263u) ^ (s * 2246822519u); h = (h ^ (h >> 13u)) * 1274126177u; return f32((h ^ (h >> 16u)) & 0xffffffu) / 16777215.0; }
fn film(p: vec2u, s: u32) -> f32 { return rnd2(p, s) + rnd2(p, s + 1u) + rnd2(p, s + 2u) - 1.5; }
@compute @workgroup_size(8, 8)
fn develop(@builtin(global_invocation_id) g: vec3u) {
  let W = Q.size.x; let H = Q.size.y; if (g.x >= W || g.y >= H) { return; }
  let i = g.y * W + g.x;
  var c = mix(src[i].rgb, extra[i].rgb, Q.a.y);
  let uv = (vec2f(g.xy) + 0.5) / vec2f(f32(W), f32(H)) * 2.0 - 1.0; let r2 = (uv.x * uv.x * f32(W * W) / f32(H * H) + uv.y * uv.y) * 0.22;
  c *= mix(1.0, 1.0 / ((1.0 + r2) * (1.0 + r2)), Q.lite.w);
  c *= Q.a.x * Q.bal.rgb;
  let l = lum(c); let t = smoothstep(0.0, 1.0, l / (l + 0.35)); c *= mix(Q.shade.rgb, Q.lite.rgb, t);
  var s: vec3f;
  if (Q.b.y > 0.5) { s = agx(c, Q.shade.w, Q.bal.w); } else { let k = aces(c); let kl = lum(k); s = enc(clamp(pow(max(vec3f(kl) + Q.bal.w * (k - vec3f(kl)), vec3f(0.0)), vec3f(Q.shade.w)), vec3f(0.0), vec3f(1.0))); }
  if (Q.b.x > 0.0) { let sl = lum(s); let n = film(g.xy, 7u) * 0.6 + (film(g.xy / 2u, 31u)) * 0.4; s += n * Q.b.x * (0.35 + 1.4 * sl * (1.0 - sl)); }
  s = clamp(s, vec3f(0.0), vec3f(1.0));
  outRGBA[i] = u32(s.r * 255.0 + 0.5) | (u32(s.g * 255.0 + 0.5) << 8u) | (u32(s.b * 255.0 + 0.5) << 16u) | (255u << 24u);
}
