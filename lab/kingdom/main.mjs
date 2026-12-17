// Kingdom, ring 1: one continuous world you walk through. The king gets up from his chair, walks the hall, goes down the stone
// stair to the treasury vault, out through the great doors, across the courtyard, through the gatehouse, down the lane and into
// a peasant cottage. No loading screens, no teleports: every room is in one scene, joined by real doorways.
// Looks: Fable 5.2. A Heartbeat Observatory game. Stone, timber and light are baked in Blender (blender/build_hall.py, build_out.py).
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { SUN_GLSL, makePeople } from './people.mjs';
import { makeTreasury, money } from './treasury.mjs';

const Q = new URLSearchParams(location.search);
const $ = (id) => document.getElementById(id);
const A = './assets/';
const canvas = $('view');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, stencil: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene(); scene.background = new THREE.Color(0x050403);
const camera = new THREE.PerspectiveCamera(55, 2, 0.08, 600);
const U = { time: { value: 0 }, exposure: { value: 1.0 } };

// ---------- loading (the hall first; the rest of the world streams in behind it while you sit) ----------
const manager = new THREE.LoadingManager(), later = new THREE.LoadingManager();
manager.onProgress = (u, n, t) => { $('bar').style.width = Math.round(n / t * 100) + '%'; };
let texL = new THREE.TextureLoader(manager), gltfL = new GLTFLoader(manager), hdrL = new RGBELoader(manager);
const texCache = {};
function tex(file, { srgb = true, repeat = true } = {}) {
  const k = file + srgb; if (texCache[k]) return texCache[k];
  const t = texL.load(A + file); t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.flipY = false; t.anisotropy = 4; return (texCache[k] = t);
}
const white = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); white.colorSpace = THREE.SRGBColorSpace; white.needsUpdate = true;
const glb = (f) => new Promise((ok, no) => gltfL.load(A + f, (g) => ok(g), undefined, no));
const hdr = (f) => new Promise((ok, no) => hdrL.load(A + f, (t) => ok(t), undefined, no));

// ---------- materials for the baked world ----------
const LM_DECODE = `vec3 lmLight(sampler2D m, vec2 uv){ vec3 s = pow(texture2D(m, uv).rgb, vec3(2.2)); return 1.5 * s / (1.0 - min(s, vec3(0.992))); }`;
function staticMat({ map, tint, lm, rushes = 0, sway = false, haze = null, gain = 1 }) {
  return new THREE.ShaderMaterial({
    uniforms: { map: { value: map }, lm: { value: lm }, tint: { value: new THREE.Color().setRGB(tint[0], tint[1], tint[2]) }, exposure: U.exposure, time: U.time,
      rush: { value: rushes ? tex('tex/rushes.webp') : null }, haze: { value: haze }, gain: { value: gain }, rushAmt: { value: rushes } },
    defines: Object.assign({}, rushes ? { RUSH: 1 } : {}, sway ? { SWAY: 1 } : {}),
    vertexShader: `attribute vec2 uv1; varying vec2 vUv; varying vec2 vUv1; varying vec3 vW; uniform float time;
      void main(){ vUv = uv; vUv1 = uv1; vec3 p = position;
        vec4 w = modelMatrix * vec4(p, 1.0);
        #ifdef SWAY
          float hang = clamp(1.0 - uv.y, 0.0, 1.0); hang *= hang;
          vec3 dir = abs(normalize(mat3(modelMatrix) * normal));
          w.xyz += dir * hang * (0.035 * sin(time * 0.8 + w.x * 1.3 + w.z * 0.9) + 0.015 * sin(time * 1.9 + w.y * 3.0 + w.z));
        #endif
        vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `uniform sampler2D map; uniform sampler2D lm; uniform vec3 tint; uniform float exposure; uniform float gain;
      varying vec2 vUv; varying vec2 vUv1; varying vec3 vW;
      #ifdef RUSH
        uniform sampler2D rush; uniform sampler2D haze; uniform float rushAmt;
      #endif
      ${LM_DECODE}
      void main(){ vec3 a = texture2D(map, vUv).rgb * tint;
        #ifdef RUSH
          vec4 r = texture2D(rush, vW.xz / 2.3); float thick = smoothstep(0.2, 0.75, texture2D(haze, vW.xz / 11.0).r);
          vec4 r2 = texture2D(rush, vW.zx / 1.7 + 0.37);
          a = mix(a, r2.rgb * 0.8, r2.a * thick * 0.9 * rushAmt); a = mix(a, r.rgb, r.a * (0.45 + 0.55 * thick) * rushAmt);
        #endif
        gl_FragColor = vec4(a * lmLight(lm, vUv1) * exposure * gain, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
}
function matFile(pic) { return !pic ? null : pic.startsWith('src:') ? 'tex/' + pic.slice(4) + '.webp' : 'tex/' + pic.slice(4); }
const HORIZON = new THREE.Color().setRGB(0.92, 0.80, 0.62);
// far ground that is not baked: sunlit, fading into the evening haze
function farMat(file, tint, gain = 1) {
  return new THREE.ShaderMaterial({ uniforms: { map: { value: tex(file) }, tint: { value: new THREE.Color().setRGB(tint[0], tint[1], tint[2]) }, exposure: U.exposure, hz: { value: HORIZON }, gain: { value: gain } },
    vertexShader: `varying vec2 vUv; varying vec3 vW; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `uniform sampler2D map; uniform vec3 tint; uniform float exposure; uniform vec3 hz; uniform float gain; varying vec2 vUv; varying vec3 vW;
      void main(){ vec3 a = texture2D(map, vUv).rgb * tint; a = mix(a, a * vec3(0.8, 0.9, 0.7), 0.5 + 0.5 * sin(vW.x * 0.21) * sin(vW.z * 0.047));
        float d = distance(vW.xz, cameraPosition.xz); vec3 c = a * vec3(4.1, 3.5, 2.75) * gain; c = mix(c, hz * 1.9, smoothstep(30.0, 190.0, d));
        gl_FragColor = vec4(c * exposure, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
}

// ---------- the world ----------
let W, DIR, people = null, treasury = null, ready2 = false, doorGlow = null;
const env = {}, groups = { world: new THREE.Group() }; scene.add(groups.world);
async function loadRoom(name, lmName) {
  const g = await glb('world/' + name + '.glb'); const lm = lmName ? tex('world/' + lmName + '_lm.webp', { srgb: false, repeat: false }) : null;
  if (lm) { lm.anisotropy = 1; lm.generateMipmaps = false; lm.minFilter = THREE.LinearFilter; }       // no mips: islands must not bleed into each other
  g.scene.traverse((o) => {
    if (!o.isMesh) return;
    const mn = o.material.name, def = W.mats[mn] || [null, [1, 1, 1]], file = matFile(def[0]), cloth = name === 'hall_cloth';
    if (!lm) o.material = glowMat(mn, file, def[1]);
    else o.material = staticMat({ map: file ? tex(file) : white, tint: def[1], lm, rushes: mn === 'floor' ? 1 : mn === 'earth' ? 0.55 : 0, sway: cloth, haze: tex('tex/haze.png', { srgb: false }), gain: cloth ? 1.7 : 1 });
    if (cloth || mn === 'wattle') o.material.side = THREE.DoubleSide;
    o.matrixAutoUpdate = false; o.updateMatrix(); o.frustumCulled = false;
  });
  groups.world.add(g.scene); return g.scene;
}
function glowMat(mn, file, tint) {
  if (mn === 'glass') return new THREE.ShaderMaterial({ uniforms: { map: { value: tex(file) }, exposure: U.exposure }, side: THREE.DoubleSide,
    vertexShader: `varying vec2 vUv; varying vec3 vW; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `uniform sampler2D map; uniform float exposure; varying vec2 vUv; varying vec3 vW;
      void main(){ vec3 g = texture2D(map, vUv).rgb; float sunside = smoothstep(4.0, 6.0, vW.x); float south = smoothstep(-27.0, -28.5, vW.z);
        vec3 c = mix(vec3(0.62, 0.78, 1.0) * 1.5, vec3(1.0, 0.86, 0.6) * 5.5, sunside); c = mix(c, vec3(0.95, 0.9, 0.8) * 2.6, south);
        if (!gl_FrontFacing) c = vec3(0.10, 0.12, 0.13);
        gl_FragColor = vec4(g * c * (gl_FrontFacing ? 1.0 : exposure), 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
  if (mn === 'ember') { const m = new THREE.MeshBasicMaterial({ map: tex('tex/glow.jpg', { repeat: false }), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }); m.color.setRGB(2.6, 0.7, 0.12); return m; }
  if (file) return farMat(file, tint, mn === 'mud' ? 0.4 : 0.8);
  const m = new THREE.MeshBasicMaterial(); m.color.setRGB(1.3, 1.7, 2.6); return m;      // the sky seen through the vault's loop
}
// sky, and a far edge of woods and hills so the land goes on
function makeSky() {
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { uSun: { value: DIR.clone().negate() }, exposure: U.exposure, hz: { value: HORIZON }, haze: { value: tex('tex/haze.png', { srgb: false }) }, time: U.time },
    vertexShader: `varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * viewMatrix * vec4(position + cameraPosition, 1.0); gl_Position.z = gl_Position.w * 0.9999; }`,
    fragmentShader: `uniform vec3 uSun; uniform float exposure; uniform vec3 hz; uniform sampler2D haze; uniform float time; varying vec3 vD;
      void main(){ vec3 d = normalize(vD); float h = max(d.y, 0.0);
        vec3 c = mix(hz * 1.15, vec3(0.16, 0.34, 0.80) * 0.95, pow(h, 0.38));
        float s = max(dot(d, uSun), 0.0); c += vec3(1.0, 0.72, 0.42) * (pow(s, 6.0) * 0.7 + pow(s, 60.0) * 2.0 + pow(s, 900.0) * 40.0);
        vec2 uv = d.xz / (d.y + 0.25) * 0.22 + vec2(time * 0.0012, 0.0); float cl = texture2D(haze, uv).r * texture2D(haze, uv * 2.3 + 0.4).r;
        c = mix(c, vec3(1.0, 0.84, 0.68) * 2.0, smoothstep(0.22, 0.6, cl) * 0.6 * smoothstep(0.0, 0.25, d.y));
        gl_FragColor = vec4(c * exposure, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(300, 24, 12), m); sky.frustumCulled = false; sky.renderOrder = -10; scene.add(sky);
  // the far edge: drawn once on a canvas, wrapped round the world
  const cv = document.createElement('canvas'); cv.width = 2048; cv.height = 128; const x = cv.getContext('2d'); let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (const [base, amp, col, n] of [[70, 26, '#93a48f', 60], [88, 16, '#72866a', 120], [102, 9, '#566a48', 260]]) {
    x.fillStyle = col; x.beginPath(); x.moveTo(0, 128); const ph = rnd() * 9;
    for (let i = 0; i <= 2048; i += 4) x.lineTo(i, base - amp * (0.5 + 0.5 * Math.sin(i / 2048 * Math.PI * 2 * 3 + ph)) * (0.6 + 0.4 * Math.sin(i / 2048 * Math.PI * 2 * 7 + ph * 2)));
    x.lineTo(2048, 128); x.fill();
    for (let i = 0; i < n; i++) { const tx = rnd() * 2048, r = 3 + rnd() * (base > 100 ? 7 : 4), ty = base - amp * 0.3 + rnd() * 6; x.beginPath(); x.arc(tx, ty, r, 0, 7); x.arc(tx + r * 0.8, ty + 1, r * 0.8, 0, 7); x.fill(); }
  }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping;
  const ring = new THREE.Mesh(new THREE.CylinderGeometry(215, 215, 30, 48, 1, true), new THREE.MeshBasicMaterial({ map: t, transparent: true, side: THREE.BackSide, depthWrite: false }));
  ring.material.color.setRGB(1.0, 0.92, 0.78); ring.position.set(0, 14.6, -50); ring.renderOrder = -9; ring.frustumCulled = false; scene.add(ring);
  return ring;
}

// ---------- light shafts through the west windows, and the dust in them ----------
function makeShafts() {
  const d = DIR, win = W.win, dm = W.dims, XW = dm.hw + dm.depth; const pos = [], cy = [], idx = [];
  const n = 12, w = win.wo, ol = [[-w / 2, win.sillo]];
  for (let i = 0; i <= n; i++) { const a = -w / 2 * Math.cos(Math.PI * i / n); ol.push([a, win.spring + Math.sqrt(Math.max(w * w - (Math.abs(a) + w / 2) ** 2, 0))]); }
  ol.push([w / 2, win.sillo]);
  for (const wd of W.windows) {
    if (wd.side < 0) continue;
    const base = pos.length / 3, c = new THREE.Vector3(); const P0 = [], P1 = [];
    for (const [a, h] of ol) {
      const p0 = new THREE.Vector3(XW, h, -(wd.y + a));
      let t = (h - 0.02) / -d.y; const tw = (p0.x + dm.hw - 0.03) / -d.x;
      const yb = -(p0.z + d.z * t); if (yb < dm.daisY) t = (h - dm.daisZ - 0.02) / -d.y;
      t = Math.min(t, tw); const p1 = p0.clone().addScaledVector(d, t); P0.push(p0); P1.push(p1); c.add(p0).add(p1);
    }
    c.multiplyScalar(1 / (2 * ol.length));
    for (const p of P0.concat(P1)) { pos.push(p.x, p.y, p.z); cy.push(wd.y); }
    const N = ol.length, tri = (a, b, c2) => {
      const pa = new THREE.Vector3().fromArray(pos, (base + a) * 3), pb = new THREE.Vector3().fromArray(pos, (base + b) * 3), pc = new THREE.Vector3().fromArray(pos, (base + c2) * 3);
      const nrm = pb.clone().sub(pa).cross(pc.clone().sub(pa)); const out = pa.clone().add(pb).add(pc).multiplyScalar(1 / 3).sub(c);
      if (nrm.dot(out) >= 0) idx.push(base + a, base + b, base + c2); else idx.push(base + a, base + c2, base + b);
    };
    for (let i = 0; i < N; i++) { const j = (i + 1) % N; tri(i, j, N + j); tri(i, N + j, N + i); }
    for (let i = 1; i < N - 1; i++) tri(N, N + i, N + i + 1);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aCy', new THREE.Float32BufferAttribute(cy, 1)); g.setIndex(idx);
  const M = new THREE.Matrix3().set(0, 0, d.x, 0, 1, d.y, -1, 0, d.z).invert();
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { time: U.time, Minv: { value: M }, haze: { value: tex('tex/haze.png', { srgb: false }) }, box: { value: new THREE.Vector4(w / 2, win.sillo, win.spring + w * 0.72, XW) }, power: { value: 1.0 } },
    vertexShader: `attribute float aCy; varying vec3 vW; varying float vCy; void main(){ vCy = aCy; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `uniform mat3 Minv; uniform sampler2D haze; uniform float time; uniform vec4 box; uniform float power; varying vec3 vW; varying float vCy;
      void main(){ vec3 O = vec3(box.w, 0.0, -vCy); vec3 pB = Minv * (vW - O); vec3 cB = Minv * (cameraPosition - O); vec3 dd = pB - cB;
        dd += vec3(equal(dd, vec3(0.0))) * 1e-5;
        vec3 lo = vec3(-box.x, box.y, 0.0), hi = vec3(box.x, box.z, 1e4);
        vec3 t0 = (lo - cB) / dd, t1 = (hi - cB) / dd; vec3 tm = min(t0, t1);
        float tn = clamp(max(max(tm.x, tm.y), tm.z), 0.0, 1.0);
        float len = (1.0 - tn) * distance(vW, cameraPosition);
        vec3 mid = mix(cB, pB, 0.5 + 0.5 * tn);
        float n = texture2D(haze, vec2(mid.x * 0.5 + mid.z * 0.11 + time * 0.012, mid.y * 0.3 - time * 0.02)).r;
        float n2 = texture2D(haze, vec2(mid.z * 0.21 - time * 0.01, mid.y * 0.5 + mid.x * 0.3)).r;
        float glow = 1.0 - exp(-len * 0.07 * (0.45 + 1.1 * n * n2 * 2.0));
        float fade = mix(1.0, 0.5, clamp(pB.z / 15.0, 0.0, 1.0));
        gl_FragColor = vec4(vec3(1.0, 0.82, 0.55) * glow * fade * power, 1.0); }` });
  const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = 5; groups.world.add(mesh); return mesh;
}
function makeDust() {
  const N = 700, p = new Float32Array(N * 3), ph = new Float32Array(N);
  for (let i = 0; i < N; i++) { p[i * 3] = -5.2 + Math.random() * 10.6; p[i * 3 + 1] = 0.3 + Math.random() * 6.5; p[i * 3 + 2] = -1 - Math.random() * 26; ph[i] = Math.random() * 100; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('ph', new THREE.BufferAttribute(ph, 1));
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { time: U.time, uSunDir: { value: DIR }, px: { value: renderer.getPixelRatio() } },
    vertexShader: `attribute float ph; uniform float time; uniform float px; varying float vA; ${SUN_GLSL}
      void main(){ vec3 p = position; p.x += sin(time * 0.11 + ph) * 0.5; p.y += sin(time * 0.07 + ph * 1.7) * 0.4 - mod(time * 0.012 + ph, 1.0) * 0.5; p.z += cos(time * 0.09 + ph * 0.6) * 0.5;
        vA = sunMask(p) * (0.55 + 0.45 * sin(time * 1.3 + ph * 9.0));
        vec4 mv = viewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv; gl_PointSize = px * clamp(9.0 / -mv.z, 0.8, 4.0); }`,
    fragmentShader: `varying float vA; void main(){ float r = length(gl_PointCoord - 0.5); gl_FragColor = vec4(vec3(1.0, 0.86, 0.62) * vA * smoothstep(0.5, 0.1, r) * 0.8, 1.0); }` });
  const pts = new THREE.Points(g, m); pts.frustumCulled = false; pts.renderOrder = 6; groups.world.add(pts);
}

// ---------- flames, their glow, and smoke (one draw each) ----------
function makeFlames(list) {
  const quad = new THREE.InstancedBufferGeometry(); quad.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, 0.5, 1, 0, -0.5, 1, 0], 3));
  quad.setAttribute('uv', new THREE.Float32BufferAttribute([0, 1, 1, 1, 1, 0, 0, 0], 2)); quad.setIndex([0, 1, 2, 0, 2, 3]);
  const ip = [], is = [];
  for (const f of list) { ip.push(f.p[0], f.p[1], f.p[2]); is.push(f.s, Math.random() * 10, f.smoke ? 2 : 0); if (f.smoke) continue; ip.push(f.p[0], f.p[1] + 0.03 * f.s, f.p[2]); is.push(f.s, Math.random() * 10, 1); }
  quad.setAttribute('iPos', new THREE.InstancedBufferAttribute(new Float32Array(ip), 3)); quad.setAttribute('iSet', new THREE.InstancedBufferAttribute(new Float32Array(is), 3));
  quad.instanceCount = ip.length / 3;
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { time: U.time, flame: { value: tex('tex/flame.jpg', { repeat: false }) }, glow: { value: tex('tex/glow.jpg', { repeat: false }) } },
    vertexShader: `attribute vec3 iPos; attribute vec3 iSet; uniform float time; varying vec2 vUv; varying vec3 vSet; varying float vF;
      void main(){ vUv = uv; vSet = iSet; float s = iSet.x; float t = time * 7.0 + iSet.y * 3.0;
        vF = 0.82 + 0.12 * sin(t * 1.3) + 0.08 * sin(t * 2.9 + 1.0);
        vec3 right = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]); vec3 up = vec3(0.0, 1.0, 0.0); vec3 p; vec3 cu = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
        if (iSet.z < 0.5) { float w = 0.055 * s, h = 0.13 * s * (0.9 + 0.2 * vF); p = iPos + right * position.x * w + up * position.y * h; p.y -= 0.012 * s; }
        else if (iSet.z < 1.5) { float g = 0.55 * sqrt(s); p = iPos + right * position.x * g + cu * (position.y - 0.5) * g; }
        else { float a = fract(time * 0.05 + iSet.y * 0.1); vF = a; float g = s * (0.5 + 1.6 * a); p = iPos + vec3(sin(iSet.y * 7.0 + a * 3.0) * 0.5 * a - 1.4 * a * a, a * 5.5 * s * 0.5, cos(iSet.y * 5.0) * 0.4 * a) + right * position.x * g + cu * (position.y - 0.5) * g; }
        gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); }`,
    fragmentShader: `uniform sampler2D flame; uniform sampler2D glow; uniform float time; varying vec2 vUv; varying vec3 vSet; varying float vF;
      void main(){ vec3 c;
        if (vSet.z < 0.5) { float f = time * 9.0 + vSet.y * 4.0; float a = floor(mod(f, 4.0)), b = mod(a + 1.0, 4.0), k = fract(f);
          vec3 A = texture2D(flame, vec2((vUv.x + a) * 0.25, vUv.y)).rgb, B = texture2D(flame, vec2((vUv.x + b) * 0.25, vUv.y)).rgb; c = mix(A, B, k) * vec3(2.4, 1.9, 1.3); }
        else if (vSet.z < 1.5) c = texture2D(glow, vUv).rgb * vec3(1.0, 0.5, 0.16) * 0.42 * vF;
        else c = texture2D(glow, vUv).rgb * vec3(0.5, 0.52, 0.56) * 0.16 * sin(vF * 3.1416);
        gl_FragColor = vec4(c, 1.0); }` });
  const mesh = new THREE.Mesh(quad, m); mesh.frustumCulled = false; mesh.renderOrder = 7; groups.world.add(mesh);
}

// ---------- where the king can walk (Blender metres: x across, y down the hall and on out to the lane) ----------
const WALK = { regions: [], blocks: [], open: new Set(['hall']) };
function inRegion(x, y, grow = 0) { for (const r of WALK.regions) if (WALK.open.has(r.part) && x >= r.r[0] - grow && x <= r.r[1] + grow && y >= r.r[2] - grow && y <= r.r[3] + grow) return r.n; return null; }
function blocked(x, y, rad) {
  for (const b of WALK.blocks) {
    if (b[0] === 'c') { if (Math.hypot(x - b[1], y - b[2]) < b[3] + rad) return true; }
    else if (x > b[1] - rad && x < b[2] + rad && y > b[3] - rad && y < b[4] + rad) return true;
  }
  if (people) for (const c of people.circles()) if (Math.hypot(x - c[0], y - c[1]) < c[2] + rad) return true;
  if (treasury && treasury.shown().sacks > 0) { const b = W.vault.sacks; if (x > b[1] - rad && x < b[2] + rad && y > b[3] - rad && y < b[4] + rad) return true; }
  return false;
}
const canStand = (x, y) => inRegion(x, y) !== null && !blocked(x, y, 0.27);
function floorH(x, y) {
  const st = W.out.stair, D = W.out.dims;
  if (x < -5.45 && y > 12.4 && y < 18) {
    if (x > st.x0) return 0; const run = st.x0 - st.x1 + 0.28; if (x > st.x0 - run) return -(st.x0 - x) / run * st.drop;
    return -st.drop + ((x < st.vx1 - 9.45 && y > 13.9 && y < 16.4) ? 0.16 : 0);
  }
  if (y < D.yd0 - 0.5 && Math.abs(x) < 5.6) { if (y < 6.0) return 0.54 + ((Math.abs(x) < 1.5 && y > 0.35 && y < 3.1) ? 0.16 : 0); if (y < 6.8) return 0.54 * (6.8 - y) / 0.8; return 0; }
  if (x < D.cx1 - 0.1 && x > D.cx0 && y > D.cy0 && y < D.cy1) return 0.012;
  return 0;
}
function ceilH(x, y) {
  const st = W.out.stair, D = W.out.dims;
  if (x < -5.45 && y > 12.4 && y < 18) { if (x > st.vx1) return floorH(x, y) + (x > st.x0 ? 2.5 : 2.2); const d = y - (st.cy + 1.15); return -st.drop + 1.05 + Math.sqrt(Math.max(6.25 - d * d, 0)) - 0.25; }
  if (y < D.yd0 - 1.0) return 8.6;
  if (y < D.yd0 + 0.2) return 3.6;
  if (y > D.yd1 - 0.3 && y < D.gh1 + 0.3 && Math.abs(x) < 1.6) return 3.5;
  if (x < D.cx1 + 0.2 && x > D.cx0 && y > D.cy0 && y < D.cy1) { if (x > D.cx1 - 0.5) return 1.8; if (y > 58.2) return 1.9; return Math.max(1.8, D.eave + (2.5 - Math.abs(x - D.cmx)) * 1.04 - 0.35); }
  if (x < D.cx1 + 0.7 && x > D.cx1 - 0.1 && y > D.cy0 - 0.5 && y < D.cy1 + 0.5) return 1.7;
  return 60;
}
const ZONE = { hall: 'hall', sdoor: 'hall', stair: 'stair', vault: 'vault', yard: 'out', gate: 'out', lane: 'out', cdoor: 'out', cot: 'cot' };

// ---------- the king ----------
const K = { x: 0, y: 1.4, h: 0.7, yaw: Math.PI, mode: 'sit', sit: 1, speed: 0, phase: 0, t: 0, pos: new THREE.Vector3(), zone: 'hall', floor: 0.7, hideHead: false, hideBody: false, from: null };
const cam = { yaw: 0.14, pitch: -0.08, dist: 0.9, first: false };
const input = { sx: 0, sy: 0, jog: false, keys: new Set() };
function standUp() { if (K.mode !== 'sit') return; K.mode = 'rising'; K.t = 0; }
function sitDown() { if (K.mode !== 'free') return; K.mode = 'sitting'; K.t = 0; K.from = { x: K.x, y: K.y, yaw: K.yaw }; }
const nearChair = () => K.mode === 'free' && Math.hypot(K.x - 0, K.y - 2.35) < 1.35;
const nearChest = () => treasury && K.zone === 'vault' && K.pos.distanceTo(treasury.chestWorld) < 3.2;
const lerpAng = (a, b, k) => { let d = b - a; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return a + d * k; };
function moveKing(dt) {
  let mx = input.sx, my = input.sy;
  if (input.keys.has('w') || input.keys.has('arrowup')) my += 1; if (input.keys.has('s') || input.keys.has('arrowdown')) my -= 1;
  if (input.keys.has('d') || input.keys.has('arrowright')) mx += 1; if (input.keys.has('a') || input.keys.has('arrowleft')) mx -= 1;
  let mag = Math.min(1, Math.hypot(mx, my)); const seat = people.seat;
  if (K.mode === 'sit') { K.sit = 1; K.speed = 0; if (mag > 0.35) standUp(); }
  else if (K.mode === 'rising') { K.t += dt / 0.9; const k = THREE.MathUtils.smoothstep(K.t, 0, 1); K.sit = 1 - k; K.y = seat.y + 0.95 * k; K.x = seat.x; K.yaw = Math.PI; if (K.t >= 1) K.mode = 'free'; }
  else if (K.mode === 'sitting') { K.t += dt / 1.3; const a = THREE.MathUtils.smoothstep(K.t, 0, 0.55), b = THREE.MathUtils.smoothstep(K.t, 0.45, 1);
    K.x = THREE.MathUtils.lerp(K.from.x, seat.x, a); K.y = THREE.MathUtils.lerp(THREE.MathUtils.lerp(K.from.y, seat.y + 0.95, a), seat.y, b); K.yaw = lerpAng(K.from.yaw, Math.PI, a); K.sit = b; K.speed = a < 1 ? 0.9 : 0; K.phase = (K.phase + K.speed * dt / people.STRIDE) % 1;
    if (K.t >= 1) { K.mode = 'sit'; K.speed = 0; } }
  else {
    const jog = (input.jog || input.keys.has('shift') || mag > 0.93) && mag > 0.3, target = mag < 0.12 ? 0 : jog ? 2.9 : 1.4 * Math.max(0.45, mag);
    K.speed += (target - K.speed) * Math.min(1, dt * 7);
    if (mag > 0.12) {
      const fx = -Math.sin(cam.yaw), fz = -Math.cos(cam.yaw), rx = Math.cos(cam.yaw), rz = -Math.sin(cam.yaw);
      let dx = (fx * my + rx * mx) / mag, dz = (fz * my + rz * mx) / mag; const dl = Math.hypot(dx, dz) || 1; dx /= dl; dz /= dl;
      K.yaw = lerpAng(K.yaw, Math.atan2(dx, dz), Math.min(1, dt * 9));
      const step = K.speed * dt, nx = K.x + dx * step, ny = K.y - dz * step;
      if (canStand(nx, ny)) { K.x = nx; K.y = ny; } else if (canStand(nx, K.y)) K.x = nx; else if (canStand(K.x, ny)) K.y = ny; else K.speed *= 0.5;
    }
    K.phase = (K.phase + K.speed * dt / (people.STRIDE * (K.speed > 2 ? 1.75 : 1))) % 1; K.sit = 0;
  }
  const fh = K.mode === 'free' ? floorH(K.x, K.y) : seat.h; K.h += (fh - K.h) * Math.min(1, dt * 14); K.floor = fh;
  K.pos.set(K.x, K.h, -K.y); K.region = inRegion(K.x, K.y, 0.3) || K.region; K.zone = ZONE[K.region] || K.zone;
}
const tgt = new THREE.Vector3(), back = new THREE.Vector3(), probe = new THREE.Vector3();
function placeCamera(dt) {
  const fwd = back.set(-Math.sin(cam.yaw) * Math.cos(cam.pitch), Math.sin(cam.pitch), -Math.cos(cam.yaw) * Math.cos(cam.pitch));
  if (cam.first) { const e = people.kingEye(); camera.position.copy(e).addScaledVector(fwd, 0.1); K.hideHead = true; K.hideBody = false; }
  else {
    tgt.set(K.x + Math.cos(cam.yaw) * 0.46 * K.sit, K.h + 1.52 + 0.12 * K.sit, -K.y - Math.sin(cam.yaw) * 0.46 * K.sit); const want = K.zone === 'cot' || K.zone === 'stair' ? 2.0 : 3.1; let ok = 0;
    for (let t = 0.15; t <= want + 1e-3; t += 0.15) { probe.copy(tgt).addScaledVector(fwd, -t); const x = probe.x, y = -probe.z;
      if (inRegion(x, y, 0.17) === null || probe.y > ceilH(x, y) - 0.12 || probe.y < floorH(x, y) + 0.25) break; ok = t; }
    cam.dist += (ok - cam.dist) * Math.min(1, dt * (ok < cam.dist ? 30 : 3.5));
    camera.position.copy(tgt).addScaledVector(fwd, -cam.dist); K.hideHead = false; K.hideBody = cam.dist < 0.5;
  }
  camera.rotation.set(cam.pitch, cam.yaw, 0, 'YXZ');
}

// ---------- touch, mouse, keys ----------
const stick = { id: null, ox: 0, oy: 0 }, look = { id: null, x: 0, y: 0 };
const stickEl = $('stick'), knob = $('knob');
function stickHome() { stickEl.style.left = ''; stickEl.style.top = ''; knob.style.transform = 'translate(-50%, -50%)'; stickEl.classList.remove('on'); }
canvas.addEventListener('pointerdown', (e) => {
  try { canvas.setPointerCapture(e.pointerId); } catch (_) {} $('hintWalk').classList.add('gone');
  if (e.pointerType !== 'mouse' && stick.id === null && e.clientX < innerWidth * 0.42 && e.clientY > innerHeight * 0.28) {
    stick.id = e.pointerId; stick.ox = e.clientX; stick.oy = e.clientY; stickEl.style.left = e.clientX + 'px'; stickEl.style.top = e.clientY + 'px'; stickEl.classList.add('on');
  } else if (look.id === null) { look.id = e.pointerId; look.x = e.clientX; look.y = e.clientY; }
});
canvas.addEventListener('pointermove', (e) => {
  if (e.pointerId === stick.id) { const R = 52; let dx = e.clientX - stick.ox, dy = e.clientY - stick.oy; const l = Math.hypot(dx, dy); if (l > R) { dx *= R / l; dy *= R / l; }
    input.sx = dx / R; input.sy = -dy / R; knob.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`; }
  else if (e.pointerId === look.id) { const dx = e.clientX - look.x, dy = e.clientY - look.y; look.x = e.clientX; look.y = e.clientY; const k = 0.0052 * (camera.fov / 55);
    cam.yaw -= dx * k; cam.pitch = THREE.MathUtils.clamp(cam.pitch - dy * k, -1.05, 0.95); }
});
const up = (e) => { if (e.pointerId === stick.id) { stick.id = null; input.sx = input.sy = 0; stickHome(); } if (e.pointerId === look.id) look.id = null; };
canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
addEventListener('keydown', (e) => { const k = e.key.toLowerCase(); input.keys.add(k); $('hintWalk').classList.add('gone');
  if (k === 'c') $('viewBtn').click(); if (k === 'e') $('actBtn').click(); if (k === 't') stepTreasury(); });
addEventListener('keyup', (e) => input.keys.delete(e.key.toLowerCase())); addEventListener('blur', () => input.keys.clear());
$('viewBtn').addEventListener('click', () => { cam.first = !cam.first; $('viewBtn').textContent = cam.first ? 'Third person' : 'First person'; });
let act = '';
$('actBtn').addEventListener('click', () => { if (act === 'sit') sitDown(); else if (act === 'stand') standUp(); else if (act === 'coin') stepTreasury(); });
$('creditsBtn').addEventListener('click', () => { $('credits').hidden = false; });
$('closeCredits').addEventListener('click', () => { $('credits').hidden = true; });
$('credits').addEventListener('click', (e) => { if (e.target === $('credits')) $('credits').hidden = true; });
let demo = 0; const DEMO = [20800, 86400, 40, 2640, 9000];
function stepTreasury() { demo = (demo + 1) % DEMO.length; setTreasury(DEMO[demo]); }
function setTreasury(p) { p = Math.max(0, Math.round(p)); $('treasury').innerHTML = money(p); if (treasury) treasury.set(p); KINGDOM.pence = p; }
function resize() { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = w >= h ? 55 : 82; camera.updateProjectionMatrix(); }
addEventListener('resize', resize); addEventListener('orientationchange', () => setTimeout(resize, 250));

// ---------- start ----------
const clock = new THREE.Clock(); let frames = 0, pm;
async function start() {
  W = await (await fetch(A + 'world/world.json')).json();
  DIR = new THREE.Vector3(W.sun[0], W.sun[1], W.sun[2]).normalize();
  const PART = { hall: 'hall', sdoor: 'out', yard: 'out', gate: 'out', lane: 'out', cdoor: 'out', cot: 'out', stair: 'vault', vault: 'vault' };
  WALK.regions = W.walk.regions.map((r) => ({ n: r.n, r: r.r, part: PART[r.n] })); WALK.blocks = W.walk.blocks;
  pm = new THREE.PMREMGenerator(renderer);
  const envLoad = (n) => hdr('world/env_' + n + '.hdr').then((t) => { t.mapping = THREE.EquirectangularReflectionMapping; env[n] = pm.fromEquirectangular(t).texture; t.dispose(); });
  await envLoad('hall'); scene.environment = env.hall;
  const ctx = { THREE, scene, groups, W, DIR, U, tex, glb, A, white, renderer, Q, LM_DECODE, merge: mergeGeometries, env };
  await Promise.all([loadRoom('hall_floor', 'hall_floor'), loadRoom('hall_walls', 'hall_walls'), loadRoom('hall_roof', 'hall_roof'), loadRoom('hall_props', 'hall_props'),
    loadRoom('hall_cloth', 'hall_cloth'), loadRoom('hall_glow', null), makePeople(ctx).then((p) => { people = p; })]);
  makeShafts(); makeDust(); makeSky();
  // from deep in the hall the open doors are a blaze of daylight (the eye is set for the dim room); it clears as you walk up to them
  doorGlow = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 5.1), new THREE.MeshBasicMaterial({ blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, toneMapped: false }));
  doorGlow.position.set(0, 2.5, -(W.dims.len + W.dims.depth - 0.04)); doorGlow.renderOrder = 4; groups.world.add(doorGlow);
  setTreasury(Q.has('treasury') ? parseInt(Q.get('treasury'), 10) : 20800);
  resize();
  if (Q.has('look')) { const a = Q.get('look').split(',').map(Number); cam.yaw = a[0]; cam.pitch = a[1] || 0; }
  if (Q.has('at')) { const a = Q.get('at').split(',').map(Number); K.x = a[0]; K.y = a[1]; K.mode = 'free'; K.sit = 0; K.h = 0; if (a.length > 2) K.yaw = a[2]; if (a.length > 3) cam.yaw = a[3]; else cam.yaw = K.yaw + Math.PI; if (a.length > 4) cam.pitch = a[4]; }
  if (Q.get('view') === 'first') { cam.first = true; $('viewBtn').textContent = 'Third person'; }
  const hud = Q.get('hud') !== '0'; $('hud').hidden = !hud; $('keys').hidden = !hud; stickEl.hidden = !hud; if (!hud) $('hintWalk').classList.add('gone');
  // the rest of the world arrives behind the hall: same scene, no break
  texL = new THREE.TextureLoader(later); gltfL = new GLTFLoader(later); hdrL = new RGBELoader(later);
  const rest = Promise.all([envLoad('vault'), envLoad('out'), envLoad('cot'), loadRoom('stair', 'stair'), loadRoom('vault', 'vault'), loadRoom('vault_glow', null),
    loadRoom('yard', 'yard'), loadRoom('town', 'town'), loadRoom('town_far', null), loadRoom('cottage', 'cottage'), loadRoom('out_glow', null)])
    .then(async () => { treasury = await makeTreasury(ctx); treasury.set(KINGDOM.pence); await people.addGoodwife();
      const fl = W.flames.slice(), h = W.hall.hearth, ch = W.out.hearth, sm = W.out.smoke;
      for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283; fl.push({ p: [h[0] + Math.cos(a) * 0.2 * (i % 3) * 0.6, h[1] - 0.05 + (i % 2) * 0.1, h[2] + Math.sin(a) * 0.2 * (i % 3) * 0.6], s: 4.5 + (i % 3) * 1.6 }); }
      for (let i = 0; i < 4; i++) fl.push({ p: [ch[0] + (i % 2) * 0.12 - 0.06, ch[1] - 0.08, ch[2] + (i > 1 ? 0.1 : -0.08)], s: 2.2 + i * 0.5 });
      for (let i = 0; i < 9; i++) fl.push({ p: [sm[0], sm[1], sm[2]], s: 1.6, smoke: true });
      for (let i = 0; i < 5; i++) fl.push({ p: [ch[0], ch[1] + 0.7, ch[2]], s: 0.55, smoke: true });
      makeFlames(fl); WALK.open.add('vault'); WALK.open.add('out'); ready2 = true; renderer.compile(scene, camera); });
  if (Q.has('at') || Q.has('all')) await rest; else rest.catch((e) => console.error(e));
  renderer.compile(scene, camera);
  $('loading').classList.add('done'); setTimeout(() => { $('loading').style.display = 'none'; }, 800);
  renderer.setAnimationLoop(tick);
}
const EXPO = { hall: 1.0, stair: 1.05, vault: 1.15, yard: 1.0, gate: 0.9, out: 0.58, cot: 1.3 };
function tick() {
  const dt = Math.min(clock.getDelta(), 0.05); U.time.value += dt; frames++;
  moveKing(dt); placeCamera(dt);
  people.update(dt, U.time.value, K);
  if (treasury) treasury.update(dt, U.time.value);
  U.exposure.value += ((EXPO[K.region] || EXPO[K.zone] || 1) - U.exposure.value) * Math.min(1, dt * 1.6);
  { const g = THREE.MathUtils.smoothstep(W.dims.len - K.y, 5.0, 17.0) * (K.zone === 'hall' ? 1 : 0); doorGlow.material.color.setRGB(0.95 * g, 0.88 * g, 0.72 * g); doorGlow.visible = g > 0.01; }
  const want = K.mode === 'sit' ? 'stand' : nearChair() ? 'sit' : nearChest() ? 'coin' : '';
  if (want !== act) { act = want; const b = $('actBtn'); b.hidden = !act; b.textContent = act === 'sit' ? 'Sit' : act === 'stand' ? 'Stand up' : 'Fill or empty (test)'; }
  renderer.render(scene, camera);
  if (frames === 3) window.__ready = true;
}
window.KINGDOM = { setTreasury, renderer, K, cam, input, WALK, get people() { return people; }, get treasury() { return treasury; }, get frames() { return frames; }, get ready2() { return ready2; }, U, standUp, sitDown };
start().catch((e) => { console.error(e); $('hint').textContent = 'Could not load the hall: ' + e.message; });
