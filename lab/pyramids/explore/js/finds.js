// What robots found up the little shafts of the Queen's Chamber, and a ride there. Only confirmed finds.
// Sizes: Gantenbrink (level part 1.96 m, climb 39.6078 degrees), the Djedi team (63.6 m to the stone, stone about 60 mm thick, space 190 x 230 x 230 mm, a second stone).
import * as THREE from 'three';
const D = Math.PI / 180, A = 39.6078 * D, S = Math.sin(A), K = Math.cos(A), clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, ease = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
export const SH = { x: 4.81, y: 834.4 * .0254 + 1.5, z: 2.64, flat: 1.96, w: .22, h: .22, end: 63.6 };
const LONG = SH.end - SH.flat, Z1 = SH.z + SH.flat, UPH = SH.h / K;
// a spot along the shaft, s metres in, lifted o above its floor (straight out from the floor)
const at = (s, o = .1) => s < SH.flat ? [SH.x, SH.y + o, SH.z + s] : [SH.x, SH.y + (s - SH.flat) * S + o * K, Z1 + (s - SH.flat) * K - o * S];
const DOOR = at(SH.end, SH.h / 2);          // the middle of the stone's face
const loc = (x, y, z) => [DOOR[0] - x, DOOR[1] + y * K + z * S, DOOR[2] - y * S + z * K];          // x right, y up, z deeper, as the robot sees it
export const TIP = at(SH.end, 0);

export function shaft(s, M, zone) {          // built with the rest of the inside, so you can also peek into it from the room
  const o = { mat: M.fine, floor: M.floor, zone, k: .004, step: .6 }, { x, y, z, w, h } = SH; s.hall([x, y, z], [x, y, Z1 + .05], w + .005, h, { ...o, step: .4 }); s.hall([x, y, Z1], [x, y + LONG * S, Z1 + LONG * K], w, UPH, o); s.quad([x - w / 2, y + h, Z1], [x + w / 2, y + h, Z1], [x + w / 2, y + UPH, Z1], [x - w / 2, y + UPH, Z1], { mat: M.fine, zone, to: [x, y + .5, Z1 + 2] });
  // the stone with the small round hole drilled in 2002
  const T = .06, R = .0105, hy = .012, W = .16, n = 28, edge = a => { const c = Math.cos(a), q = Math.sin(a), k = W / Math.max(Math.abs(c), Math.abs(q)); return [c * k, q * k]; }, uv = [50, 50, 200, 200], F = loc(0, 0, -5), Bk = loc(0, 0, 5);
  for (let i = 0; i < n; i++) { const a = i / n * 6.28319, b = (i + 1) / n * 6.28319, p = [Math.cos(a) * R, hy + Math.sin(a) * R], q = [Math.cos(b) * R, hy + Math.sin(b) * R], e = edge(a), f = edge(b); for (const [d, to] of [[0, F], [T, Bk]]) s.quad(loc(p[0], p[1], d), loc(e[0], e[1], d), loc(f[0], f[1], d), loc(q[0], q[1], d), { mat: M.fine, zone, to, nu: 4, nv: 1, uv }); s.quad(loc(p[0], p[1], 0), loc(p[0], p[1], T), loc(q[0], q[1], T), loc(q[0], q[1], 0), { mat: M.fine, zone, to: loc(0, hy, T / 2), nu: 3, nv: 1, uv }); }
  // the space behind it, and the second stone
  const a = .115, d = .19, c = loc(0, 0, T + d / 2), g = { mat: M.fine, zone, to: c, k: .0012, step: .03, uv }; for (const k of [-1, 1]) { s.quad(loc(k * a, -a - .01, T - .004), loc(k * a, -a - .01, T + d + .02), loc(k * a, a + .01, T + d + .02), loc(k * a, a + .01, T - .004), g); s.quad(loc(-a - .01, k * a, T - .004), loc(a + .01, k * a, T - .004), loc(a + .01, k * a, T + d + .02), loc(-a - .01, k * a, T + d + .02), g); } s.quad(loc(-a - .02, -a - .02, T + d), loc(a + .02, -a - .02, T + d), loc(a + .02, a + .02, T + d), loc(-a - .02, a + .02, T + d), { ...g, mat: M.rough, k: .007, step: .012 }); }

// copper pins, and the red marks on the floor behind the stone
export function bits() {
  const g = new THREE.Group(), u = { me: { value: null }, torch: { value: 1 } }, mat = (c, sp = 0, worn = 0) => new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { me: u.me, torch: u.torch, col: { value: new THREE.Color(...c) }, sp: { value: sp }, worn: { value: worn } }, vertexShader: 'varying vec3 vO,vN;void main(){vec4 q=vec4(position,1.);vO=q.xyz;vN=normal;gl_Position=projectionMatrix*modelViewMatrix*q;}', fragmentShader: `precision highp float;varying vec3 vO,vN;uniform vec3 me,col;uniform float torch,sp,worn;float h1(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z);}void main(){if(worn>0.&&n3(vO*620.)*.55+n3(vO*1900.)*.45>1.-worn)discard;vec3 e=normalize(me-vO),n=normalize(vN);float d=length(me-vO),k=abs(dot(n,e)),t=torch/(d*d*.55+.8);vec3 a=col*(.72+.5*h1(floor(vO*2600.)));vec3 c=a*t*(.25+.75*k)+vec3(1.,.9,.74)*pow(k,28.)*sp*t;c=1.-exp(-c*2.1);gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}` });
  const put = (P, I, m) => { const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); b.setIndex(I); b.computeVertexNormals(); const q = new THREE.Mesh(b, m); q.frustumCulled = false; g.add(q); };
  // a thin round bar through a list of points in the door's own frame
  const wire = (pts, r, m, flat = 1) => { const P = [], I = [], n = 10, C = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), N = pts.length * 6; for (let i = 0; i <= N; i++) { const c = C.getPoint(i / N), t = C.getTangent(i / N), u = new THREE.Vector3(1, 0, 0), v = new THREE.Vector3().crossVectors(t, u).normalize(); u.crossVectors(v, t); for (let j = 0; j < n; j++) { const a = j / n * 6.283, x = Math.cos(a) * r, y = Math.sin(a) * r * flat; P.push(...loc(c.x + u.x * x + v.x * y, c.y + u.y * x + v.y * y, c.z + u.z * x + v.z * y)); } } for (let i = 0; i < N; i++) for (let j = 0; j < n; j++) { const a = i * n + j, b = i * n + (j + 1) % n; I.push(a, b, a + n, b, b + n, a + n); } put(P, I, m); };
  const cu = mat([.115, .150, .098], .10), seal = mat([.12, .085, .06]), red = mat([.43, .095, .055], 0, .40), dim = mat([.42, .21, .14], 0, .52), black = mat([.05, .045, .04]);
  const blob = (x, y, z, r, m, dir) => { const P = [...loc(x, y, z + dir * .0012)], I = []; for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283, k = r * (.8 + .3 * Math.abs(Math.sin(i * 2.3))); P.push(...loc(x + Math.cos(a) * k, y + Math.sin(a) * k * 1.25, z + dir * .0002)); I.push(0, i + 1, (i + 1) % 18 + 1); } put(P, I, m); };
  // front: bent down flat against the stone; the left one broke off short a very long time ago
  for (const [x, len] of [[-.047, .021], [.047, .046]]) { blob(x, .037, 0, .0085, seal, -1); wire([[x, .037, .004], [x, .0365, -.0035], [x, .033, -.0048], [x + .0006, .036 - len * .6, -.0042], [x - .0004, .036 - len, -.0036]], .0038, cu, .55); }
  // back: each pin ends in a small neat loop
  for (const x of [-.047, .047]) { blob(x, .037, .06, .007, seal, 1); wire([[x, .037, .058], [x, .0372, .0655], ...Array.from({ length: 11 }, (_, i) => [x, .0372 + .0042 * Math.sin(i / 10 * 6.0), .0697 - .0042 * Math.cos(i / 10 * 6.0)])], .0013, cu); }
  // the floor marks: one straight red line by the right wall, ending in a black mark, and three signs set at an angle. The signs here are stand-ins, not copies
  const f = -.1138, line = (m, w, ...p0) => { const cr = new THREE.CatmullRomCurve3(p0.map(q => new THREE.Vector3(q[0], 0, q[1]))), p = Array.from({ length: p0.length * 7 }, (_, i) => cr.getPoint(i / (p0.length * 7 - 1))).map(q => [q.x, q.z]), P = [], I = []; p.forEach(([x, z], i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l * w / 2, nz = (b[0] - a[0]) / l * w / 2, k = (.72 + .34 * Math.abs(Math.sin(i * .9 + x * 90))) * Math.min(1, .45 + i * .25, .35 + (p.length - 1 - i) * .3); P.push(...loc(x + nx * k, f, z + nz * k), ...loc(x - nx * k, f, z - nz * k)); if (i) I.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2, i * 2 - 1, i * 2 + 1); }); put(P, I, m); };
  line(red, .0042, ...Array.from({ length: 12 }, (_, i) => [.083 + .0007 * Math.sin(i * 1.9), .063 + i * .0165])); line(black, .008, [.078, .2445], [.089, .2455]); const q = (x, z) => [-.014 + (x + z) * .7071, .176 + (z - x) * .7071], st = (m, w, ...p) => line(m, w, ...p.map(v => q(...v)));
  st(red, .0046, [-.044, .020], [-.040, -.004], [-.030, -.016], [-.021, -.008], [-.024, .006]); st(red, .0046, [-.004, -.018], [.001, .002], [.009, .018]); st(red, .0042, [-.001, .001], [.014, -.010]); st(red, .0046, [.031, -.018], [.034, .018]); st(dim, .004, [.012, .052], [.026, .046]); st(dim, .004, [-.030, .048], [-.018, .055]);
  g.uni = u; return g; }

// the ride. The camera is the robot. Drag to look around at any time
export const RIDE = {
  r0: { n: 'Up the south shaft', s: 'This shaft starts in the wall of the Queen\'s Chamber. It is about 8 inches wide, too small for any person, so you are riding as the robot.' },
  r1: { n: 'A steep climb', s: 'In 1993 a robot called Upuaut-2, built by Rudolf Gantenbrink, climbed this shaft. It is steeper than most stairs, and it keeps going for more than 200 feet.' },
  r2: { n: 'The little door', s: 'The first robot had to stop here. A small stone blocks the way, with two copper pins bent flat against it. In 2002 another robot drilled the little round hole.' },
  r3: { n: 'Behind the door', s: 'A space about 7 inches deep, then a second stone. Pictures from the Djedi robot, out in 2011, showed red paint marks on this floor and tiny loops on the backs of the pins. The signs here are stand-ins for the real ones. What is past the second stone isn\'t known.' },
};
export class Ride {
  constructor() { this.s = -1.5; this.v = 0; this.k = 'r0'; this.goal = SH.end - .30; this.free = 0; this.t = 0; }
  skip() { this.s = Math.max(this.s, this.goal - 5); this.v = Math.min(this.v, 1.2); }
  through() { this.look = 'marks'; this.goal = SH.end + .088; } pins() { this.look = 'pins'; this.goal = SH.end + .222; this.free = 0; } marks() { this.through(); this.free = 0; }
  back() { this.goal = SH.end - .30; }
  get atDoor() { return Math.abs(this.s - (SH.end - .30)) < .02 && this.goal < SH.end; } get inside() { return this.s > SH.end + .08; }
  // where the robot is, and which way is ahead
  step(dt, w) { this.t += dt; const left = this.goal - this.s, a = Math.abs(left), near = this.s > SH.end - .34, top = near ? .07 : 1.9, want = Math.sign(left) * Math.min(top, a * (near ? 1.6 : .9) + .004, 1.9); this.v += (want - this.v) * Math.min(1, dt * (near ? 4 : 1.2)); if (Math.abs(this.v * dt) >= a) { this.s = this.goal; this.v = 0; } else this.s += this.v * dt;
    if (this.yaw != null && (Math.abs(w.yaw - this.yaw) > .01 || Math.abs(w.pitch - this.pitch) > .01)) this.free = this.t; const s = this.s, up = ease((s - SH.flat + .5) / .9) * A / D, in2 = s > SH.end + .06, pin = in2 && this.look === 'pins', tp = pin ? -up + 1 : in2 ? up - 47 : up; if (!this.free || (!in2 && this.t - this.free > 3)) { const e = (((pin ? 0 : 180) - w.yaw + 540) % 360) - 180; w.yaw += e * Math.min(1, dt * 2.4); w.pitch += (tp - w.pitch) * Math.min(1, dt * 2.6); } this.yaw = w.yaw; this.pitch = w.pitch;
    const past = s - SH.end, hole = SH.h / 2 + .012, o = near || past > 0 ? mix(.115, hole, ease((past + .27) / .2)) : .115; const p = s < 0 ? [SH.x + .5 * ease(-s / 1.5) * -.6, SH.y + .115, SH.z + s] : past > -.02 ? loc(0, mix(.012, .036, ease((past - .064) / .03)), past) : at(s, o); if (s > .05 && past < -.4 && this.v) p[1] += .0022 * Math.sin(this.t * 21) * Math.min(1, Math.abs(this.v));
    this.k = past > .05 ? 'r3' : s > SH.end - 3 ? 'r2' : s > 9 ? 'r1' : 'r0'; return p; }
}
