// Kingdom, ring 1: one continuous world you walk through. The king gets up from his chair, walks the hall, goes down the stone
// stair to the treasury vault, out through the great doors, across the courtyard, through the gatehouse, down the lane and into
// a peasant cottage. No loading screens, no teleports: every room is in one scene, joined by real doorways.
// Looks: Fable 5.2. A Heartbeat Observatory game. Stone, timber and light are baked in Blender (blender/build_hall.py, build_out.py).
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { SUN_GLSL, makePeople } from './people.mjs';
import { makeAnimals } from './animals.mjs';
import { makeCrops } from './crops.mjs';
import { makeHarvest } from './harvest.mjs';
import { makeTreasury, money } from './treasury.mjs';
import { drawKingdomMap } from './map.mjs';
import { installShell } from './shell.mjs';
import { cameraSpace } from './camera-space.mjs';
import { makeKtx } from './ktx.mjs';

const Q = new URLSearchParams(location.search);
const $ = (id) => document.getElementById(id);
const A = './assets/';
const canvas = $('view');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, stencil: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene(); scene.background = new THREE.Color(0x050403);
let updateShell;
const obstacles = cameraSpace(THREE);
const camera = new THREE.PerspectiveCamera(55, 2, 0.08, 1600);
const U = { time: { value: 0 }, exposure: { value: 1.0 } };

// ---------- loading (the hall first; the rest of the world streams in behind it while you sit) ----------
const manager = new THREE.LoadingManager(), later = new THREE.LoadingManager();
manager.onProgress = (u, n, t) => { $('bar').style.width = Math.round(n / t * 100) + '%'; };
let texL = new THREE.TextureLoader(manager), gltfL = new GLTFLoader(manager), hdrL = new RGBELoader(manager);
const texCache = {}; const KTX = makeKtx(THREE, renderer, Q, A);       // compressed pictures with the plain ones as fallback (ktx.mjs; ?ktx=0 old path)
function tex(file, { srgb = true, repeat = true } = {}) {
  const k = file + srgb; if (texCache[k]) return texCache[k];
  const t = KTX.tex(A + file, texL); t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.flipY = false; t.anisotropy = 4; return (texCache[k] = t);
}
const white = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); white.colorSpace = THREE.SRGBColorSpace; white.needsUpdate = true;
// All models are self-contained GLBs. Retry a dropped request or a corrupt
// cached response once, including parsing. Share bytes, never live skeletons.
const debug = window.kingWatch;
function stage(value) { if (debug) debug.stage = value; }
function reportAsset(path, why) { debug?.note(path.split('/').pop() + ' ' + why); }
manager.onError = later.onError = path => reportAsset(path,'failed');
if (debug) renderer.debug.onShaderError = () => debug.note('shader failed');
const pauseFor = ms => new Promise(resolve => setTimeout(resolve,ms));
async function retryAsset(file, read) {
  for (let attempt = 0; ; attempt++) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 25000);
    try {
      const options = { signal: ctrl.signal, cache: attempt ? 'reload' : 'default' };
      const expired = new Promise((_, reject) => ctrl.signal.addEventListener('abort',
        () => reject(new Error(file + ' timeout')), {once:true}));
      return await Promise.race([read(options), expired]);
    } catch (err) {
      const reason = ctrl.signal.aborted ? 'timeout' : err?.status || 'failed';
      reportAsset(file, reason + (attempt ? '' : ' retry'));
      if (attempt) throw err;
      await pauseFor(500);
    } finally { clearTimeout(timer); }
  }
}
async function download(file, options, format) {
  const r = await fetch(A + file, options);
  if (!r.ok) throw Object.assign(new Error(file + ' HTTP ' + r.status), { status: r.status });
  return r[format]();
}
const readJSON = f => retryAsset(f, options => download(f, options, 'json'));
const buffers = new Map();
function readModel(file, share) {
  const loader = gltfL, loading = loader.manager;
  loading.itemStart(A + file);
  return retryAsset(file, async options => {
    let task = share && buffers.get(file);
    if (!task) {
      task = download(file, options, 'arrayBuffer');
      if (share) buffers.set(file,task);
    }
    try {
      const bytes = await task;
      return await loader.parseAsync(share ? bytes.slice(0) : bytes, A + file.slice(0, file.lastIndexOf('/')+1));
    } catch (err) {
      if (buffers.get(file) === task) buffers.delete(file);
      throw err;
    }
  }).finally(() => loading.itemEnd(A + file));
}
const glb = f => readModel(f,false);
const glbOnce = f => readModel(f,true);
const hdr = f => retryAsset(f, () => hdrL.loadAsync(A + f));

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
// the animals: baked light like everything else, plus a painted coat (vertex colour), see-through hair cards, and life: every vertex knows
// how much it belongs to the neck and head, the tail and the ribs, and each animal has a pivot at the root of its neck and of its tail
const LIFE = { neck: [], tail: [] }, IDENT = new THREE.Matrix4(), WORK = { xf: new THREE.Matrix4(), circles: [] };
function lifeMat({ map, tint, lm, hair, xf }) {
  return new THREE.ShaderMaterial({ uniforms: { uXf: { value: xf }, map: { value: map }, lm: { value: lm }, tint: { value: new THREE.Color().setRGB(tint[0], tint[1], tint[2]) }, exposure: U.exposure, time: U.time, uNeck: { value: LIFE.neck }, uTail: { value: LIFE.tail } },
    defines: hair ? { HAIR: 1 } : {}, side: THREE.DoubleSide,
    vertexShader: `attribute vec2 uv1; attribute vec2 uv2; attribute vec2 uv3; attribute vec4 color; varying vec2 vUv; varying vec2 vUv1; varying vec3 vC; uniform float time; uniform vec4 uNeck[7]; uniform vec4 uTail[7]; uniform mat4 uXf;
      vec3 rotAx(vec3 v, vec3 k, float a){ return v * cos(a) + cross(k, v) * sin(a) + k * dot(k, v) * (1.0 - cos(a)); }
      void main(){ vUv = uv; vUv1 = uv1; vC = color.rgb * 1.5; vec4 w = modelMatrix * vec4(position, 1.0);
        int id = int(uv3.x + 0.5); vec4 N = uNeck[id]; vec4 T = uTail[id]; float ph = float(id) * 1.7;
        vec3 r = vec3(sin(N.w), 0.0, cos(N.w)), f = vec3(cos(N.w), 0.0, -sin(N.w)); float graze = step(0.5, T.w) * step(T.w, 1.5), ox = step(1.5, T.w);
        float lift = smoothstep(0.80, 0.97, sin(time * 0.11 + ph));
        float pitch = 0.03 * sin(time * 0.6 + ph) + graze * (0.045 * sin(time * 2.6 + ph) + lift * 0.8) + ox * 0.05 * sin(time * 0.9);
        float turn = (1.0 - graze) * (1.0 - ox * 0.7) * 0.2 * sin(time * 0.23 + ph * 2.0) * smoothstep(-0.2, 0.6, sin(time * 0.07 + ph));
        vec3 d = w.xyz - N.xyz; d = rotAx(d, r, pitch * uv2.x); d = rotAx(d, vec3(0.0, 1.0, 0.0), turn * uv2.x); w.xyz = N.xyz + d;
        vec3 dt = w.xyz - T.xyz; dt = rotAx(dt, f, 0.34 * sin(time * 1.9 + ph) * smoothstep(0.1, 0.9, sin(time * 0.37 + ph * 3.0)) * uv2.y); w.xyz = T.xyz + dt;
        w.xyz += normalize(mat3(modelMatrix) * normal) * 0.007 * sin(time * 1.5 + ph) * uv3.y;
        w = uXf * vec4(w.xyz, 1.0);       // the plough team travels: one rigid move for oxen, yoke and plough together
        gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `uniform sampler2D map; uniform sampler2D lm; uniform vec3 tint; uniform float exposure; varying vec2 vUv; varying vec2 vUv1; varying vec3 vC;
      ${LM_DECODE}
      void main(){ vec4 t = texture2D(map, vUv);
        #ifdef HAIR
          if (t.a < 0.4) discard;
        #endif
        gl_FragColor = vec4(t.rgb * tint * vC * lmLight(lm, vUv1) * exposure, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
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

// standing crops: the top is a dyed carpet of ears, the sides a see-through wall of stalks; both lean in the wind
function cropMat(file, tint, side) {
  return new THREE.ShaderMaterial({ uniforms: { map: { value: tex(file) }, tint: { value: new THREE.Color().setRGB(tint[0], tint[1], tint[2]) }, exposure: U.exposure, hz: { value: HORIZON }, time: U.time, haze: { value: tex('tex/haze.png', { srgb: false }) } },
    side: side ? THREE.DoubleSide : THREE.FrontSide, defines: side ? { SIDE: 1 } : {},
    vertexShader: `varying vec2 vUv; varying vec3 vW; uniform float time; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0);
      #ifdef SIDE
        w.x += uv.y * 0.07 * sin(time * 1.3 + w.z * 0.6 + w.x);
      #endif
      vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `uniform sampler2D map; uniform sampler2D haze; uniform vec3 tint; uniform float exposure; uniform vec3 hz; uniform float time; varying vec2 vUv; varying vec3 vW;
      void main(){ vec4 t = texture2D(map, vUv);
        #ifdef SIDE
          if (t.a < 0.5) discard; vec3 a = t.rgb * tint * (0.35 + 0.75 * vUv.y);
        #else
          float gust = texture2D(haze, vW.xz * 0.02 + vec2(time * 0.02, time * 0.011)).r; vec3 a = t.rgb * tint * (0.82 + 0.5 * gust);
          a = mix(a, a * vec3(0.86, 0.95, 0.8), 0.5 + 0.5 * sin(vW.z * 0.09));
        #endif
        float d = distance(vW.xz, cameraPosition.xz); vec3 c = a * vec3(4.1, 3.5, 2.75) * 0.72; c = mix(c, hz * 1.9, smoothstep(40.0, 230.0, d));
        gl_FragColor = vec4(c * exposure, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
}

// ---------- the world ----------
let W, DIR, animals = null, people = null, treasury = null, ready2 = false, ready3 = false, doorGlow = null, plug = null, hallDark = null;
const env = {}, groups = { world: new THREE.Group() }, ROOMS = {}; scene.add(groups.world);
async function loadRoom(name, lmName) {
  const g = await glb('world/' + name + '.glb'); const lm = lmName ? tex('world/' + lmName + '_lm.webp', { srgb: false, repeat: false }) : null;
  if (lm) { lm.anisotropy = 1; lm.generateMipmaps = false; lm.minFilter = THREE.LinearFilter; }       // no mips: islands must not bleed into each other
  g.scene.traverse((o) => {
    if (!o.isMesh) return;
    const mn = o.material.name, def = W.mats[mn] || [null, [1, 1, 1]], file = matFile(def[0]), cloth = name === 'hall_cloth';
    if (name==='farm_far' && (mn==='wheat' || mn==='wheat_side')) o.userData.wheatSheet=true;
    if (name === 'farm_life' || name === 'farm_team') o.material = lifeMat({ map: file ? tex(file) : white, tint: def[1], lm, hair: mn === 'hair', xf: name === 'farm_team' ? WORK.xf : IDENT });
    else if (!lm) o.material = glowMat(mn, file, def[1]);
    else o.material = staticMat({ map: file ? tex(file) : white, tint: def[1], lm, rushes: mn === 'floor' ? 1 : mn === 'earth' ? 0.55 : 0, sway: cloth, haze: tex('tex/haze.png', { srgb: false }), gain: cloth ? 1.7 : 1 });
    if (cloth || mn === 'wattle' || mn === 'hanging' || mn === 'thatch' && name === 'farm') o.material.side = THREE.DoubleSide;
    o.matrixAutoUpdate = false; o.updateMatrix(); o.frustumCulled = false;
  });
  groups.world.add(g.scene); ROOMS[name] = g.scene;
  if (!name.endsWith('_glow') && !['farm_life','farm_team','farm_ground','hall_cloth'].includes(name)) obstacles.add(g.scene);
  return g.scene;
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
  if (mn.endsWith('_side') || mn === 'reed') return cropMat(file, tint, true);
  if (mn === 'brook') { const m = new THREE.MeshBasicMaterial(); m.color.setRGB(0.62, 0.72, 0.86); return m; }
  if (mn === 'hedge') { const m = landMat(tex(file), tint); m.side = THREE.DoubleSide; return m; }
  if (W.mats[mn] && W.mats[mn][0] === 'tex:crop.jpg') return cropMat(file, tint, false);
  if (file) return farMat(file, tint, mn === 'mud' ? 0.4 : mn === 'soil' ? 0.55 : mn === 'fallow' ? 0.62 : 0.8);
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
  return sky;
}
// land that is lit by the low sun and fades into the evening haze with distance: hedges, trees, the far hills
function landMat(map, tint, vc = false) {
  return new THREE.ShaderMaterial({ uniforms: { map: { value: map || white }, tint: { value: new THREE.Color().setRGB(tint[0], tint[1], tint[2]) }, exposure: U.exposure, hz: { value: HORIZON }, uSun: { value: DIR.clone().negate() } }, vertexColors: vc,
    vertexShader: `varying vec2 vUv; varying vec3 vW; varying vec3 vN; varying vec3 vC;
      void main(){ vUv = uv; vec4 p = vec4(position, 1.0);
        #ifdef USE_INSTANCING
          p = instanceMatrix * p; vN = normalize(mat3(instanceMatrix) * normal);
        #else
          vN = normal;
        #endif
        #ifdef USE_COLOR
          vC = color;
        #else
          vC = vec3(1.0);
        #endif
        vec4 w = modelMatrix * p; vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `uniform sampler2D map; uniform vec3 tint; uniform float exposure; uniform vec3 hz; uniform vec3 uSun; varying vec2 vUv; varying vec3 vW; varying vec3 vN; varying vec3 vC;
      void main(){ vec3 a = texture2D(map, vUv).rgb * tint * vC; float nl = clamp(dot(normalize(vN), uSun) * 0.6 + 0.4, 0.0, 1.0);
        vec3 c = a * (vec3(4.6, 3.6, 2.5) * nl + vec3(0.5, 0.65, 0.95)); float d = distance(vW.xz, cameraPosition.xz);
        c = mix(c, hz * 1.75, clamp(smoothstep(60.0, 1100.0, d) * 1.05, 0.0, 0.93));
        gl_FragColor = vec4(c * exposure, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
}
// the horizon is land: three ranges of low rounded hills with woods on them, each further and paler, and trees standing along the hedges
function makeHorizon() {
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const pos = [], col = [], idx = [], nor = [];
  for (const [R, base, amp, depth] of [[520, 10, 22, 170], [800, 22, 40, 240], [1250, 40, 80, 360]]) {
    const N = 220, ph = [rnd() * 9, rnd() * 9, rnd() * 9], rows = 5, b0 = pos.length / 3;
    const H = (a) => base + amp * (0.5 + 0.5 * Math.sin(a * 3 + ph[0])) * (0.55 + 0.45 * Math.sin(a * 7 + ph[1])) + amp * 0.18 * Math.sin(a * 19 + ph[2]);
    for (let i = 0; i <= N; i++) { const a = i / N * Math.PI * 2, h = H(a), wood = 0.5 + 0.5 * Math.sin(a * 11 + ph[1] * 3) * Math.sin(a * 5 + ph[0]);
      for (let k = 0; k < rows; k++) { const t = k / (rows - 1), r = R - depth * (1 - t), y = h * Math.sin(t * Math.PI / 2) - 1.0;
        pos.push(Math.sin(a) * r, y, -110 + Math.cos(a) * r); const slope = Math.cos(t * Math.PI / 2) * h / depth * 1.6; const nl = Math.hypot(1, slope); nor.push(-Math.sin(a) * slope / nl, 1 / nl, -Math.cos(a) * slope / nl);
        const g = 0.75 + 0.25 * Math.sin(a * 40 + k * 2.1), w = wood * t; col.push((0.30 - 0.12 * w) * g, (0.40 - 0.10 * w) * g, (0.16 - 0.04 * w) * g); } }
    for (let i = 0; i < N; i++) for (let k = 0; k < rows - 1; k++) { const a = b0 + i * rows + k, b = a + rows; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); g.setIndex(idx);
  const m = landMat(null, [1, 1, 1], true); m.side = THREE.DoubleSide; const hills = new THREE.Mesh(g, m); hills.frustumCulled = false; scene.add(hills);
}
function makeTrees(list) {
  const parts = [], lump = (x, y, z, r) => { const s = new THREE.IcosahedronGeometry(r, 1); s.translate(x, y, z); parts.push(s); };
  lump(0, 0.66, 0, 0.3); lump(0.2, 0.56, 0.1, 0.24); lump(-0.2, 0.58, -0.08, 0.25); lump(0.05, 0.86, -0.05, 0.2); lump(-0.05, 0.5, 0.2, 0.22);
  const crown = mergeGeometries(parts.map((p) => p.toNonIndexed())); const c = new Float32Array(crown.attributes.position.count * 3).fill(1); crown.setAttribute('color', new THREE.BufferAttribute(c, 3));
  const trunk = new THREE.CylinderGeometry(0.035, 0.05, 0.5, 6).toNonIndexed(); trunk.translate(0, 0.25, 0); const tc = new Float32Array(trunk.attributes.position.count * 3); for (let i = 0; i < tc.length; i += 3) { tc[i] = 1.3; tc[i + 1] = 0.8; tc[i + 2] = 0.5; } trunk.setAttribute('color', new THREE.BufferAttribute(tc, 3));
  const geo = mergeGeometries([crown, trunk]); const m = landMat(tex('tex/leafy_grass.webp'), [0.17, 0.25, 0.11], true);
  const mesh = new THREE.InstancedMesh(geo, m, list.length), M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  list.forEach((t, i) => { e.set(0, (i * 2.399) % 6.283, 0); q.setFromEuler(e); M.compose(new THREE.Vector3(t[0], 0, -t[1]), q, new THREE.Vector3(t[2] * (0.85 + (i % 5) * 0.07), t[2], t[2] * (0.85 + (i % 3) * 0.1))); mesh.setMatrixAt(i, M); });
  mesh.frustumCulled = false; groups.world.add(mesh); ROOMS.trees = mesh;
}
// ---------- work on the farm: things get done by people, in loops you can stand and watch ----------
// The plough team goes up the furrow, turns on the headland, comes back down the next land and turns again. The ploughman walks behind
// at the stilts. The farmhand carries six sacks, one at a time, from the pile to the cart; when the cart is full he carries them back.
// The farmhand can work as soon as the sacks and yard exist. The ploughman
// joins when the animals, cart and plough are complete. Keep one retry path.
async function loadTeam(ctx) {
  const man = people.figs.ploughman;
  man.waitForGear = true;
  refreshVisibility();
  let running = false, timer = 0, attempts = 0;
  async function connect() {
    if (running || ready3) return;
    running = true;
    clearTimeout(timer);
    stage('team');
    try {
      animals = await makeAnimals({ ...ctx, ROOMS, WORK, people });
      animals.work(man);
      KINGDOM.harvest=makeHarvest({...ctx,people,animals,crops:KINGDOM.crops,WORK});
      man.waitForGear = false;
      ready3 = true;
      stage('ready');
      removeEventListener('online', connect);
      document.removeEventListener('visibilitychange', resume);
      refreshVisibility();
    } catch (err) {
      stage('gear missing');
      debug?.note('team failed');
      console.warn('Kingdom could not start the team', err);
      // Retry twice in the background. Later reconnects or a foreground
      // transition can also repair a broken download without losing the walk.
      if (++attempts <= 2) timer = setTimeout(connect, attempts * 12000);
    } finally { running = false; }
  }
  function resume() { if (!document.hidden) connect(); }
  addEventListener('online', connect);
  document.addEventListener('visibilitychange', resume);
  await connect();
}
function refreshVisibility() {
  visKey = null;
  setVisible();
  updateShell?.();
}
function makeFarmWork() {
  const F = people.figs.farmhand, V = THREE.Vector3;
  // --- the sacks: six real sacks that are either on the pile, in his arms, or on the cart
  const prof = [[0, 0], [0.18, 0.02], [0.23, 0.19], [0.21, 0.38], [0.1, 0.53], [0.07, 0.56], [0.115, 0.62], [0, 0.6]].map((p) => new THREE.Vector2(p[0], p[1]));
  const sm = new THREE.MeshStandardMaterial({ map: tex('tex/hessian_230.webp'), normalMap: tex('tex/hessian_230_nor.webp', { srgb: false }), roughness: 0.95, metalness: 0, envMap: env.out }); sm.color.setRGB(0.9, 0.84, 0.74);
  const sacks = new THREE.InstancedMesh(new THREE.LatheGeometry(prof, 9), sm, 6); sacks.frustumCulled = false; groups.world.add(sacks); ROOMS.sacks = sacks;
  const C = W.farm.work.cart, ca = C[2] * Math.PI / 180, cartPt = (lx, ly) => [C[0] + lx * Math.cos(ca) - ly * Math.sin(ca), C[1] + lx * Math.sin(ca) + ly * Math.cos(ca)];
  const pile = W.farm.work.pile, slotPile = (i) => new V(pile[0] - 0.27 + 0.5 * (i % 3) + (i > 2 ? 0.2 : 0), 0.003, -(pile[1] - 0.25 + 0.5 * Math.floor(i / 3)));
  const slotCart = (i) => { const q = cartPt(-0.62 + 0.62 * (i % 3), -0.24 + 0.48 * Math.floor(i / 3)); return new V(q[0], 0.79 - 0.03 * (i % 3), -q[1]); };
  const standPile = [pile[0] - 0.95, pile[1] - 0.05], sc = cartPt(-1.75, 0.0), standCart = [sc[0], sc[1]];
  const M = new THREE.Matrix4(), q4 = new THREE.Quaternion(), one = new V(1, 1, 1), hands = new V();
  const put = (i, pos, tilt = 0) => { q4.setFromAxisAngle(new V(1, 0, 0), tilt); M.compose(pos, q4, one); sacks.setMatrixAt(i, M); sacks.instanceMatrix.needsUpdate = true; };
  for (let i = 0; i < 6; i++) put(i, slotPile(i));
  // Retire only build_farm.py's fixed pile circle. Keep the cart, barn
  // and all other obstacles, and leave the exported walk data untouched.
  const oldPile = WALK.blocks.findIndex(b => b.length === 5 && b[0] === 'c' &&
    b[1] === pile[0] && b[2] === pile[1] && b[3] === 0.8 && b[4] === 0);
  if (oldPile >= 0) WALK.blocks = WALK.blocks.filter((_, i) => i !== oldPile);
  // The six instance matrices are also the source for collisions. Project
  // the sack's profile rings along its tilted local up axis while carried.
  // The renderer uses (x, height, -y) for the walker's world coordinates.
  WORK.blocksSack = (x, y, rad, h) => {
    if (!sacks.visible) return false;
    const a = sacks.instanceMatrix.array;
    for (let m = 0; m < sacks.count * 16; m += 16) {
      const dx = x - a[m + 12], dy = y + a[m + 14], base = a[m + 13];
      if (Math.abs(dx) > 1 + rad || Math.abs(dy) > 1 + rad || h > base + .62 || h + 1.75 < base) continue;
      for (const ring of prof) {
        const u = dx - ring.y * a[m + 4], v = dy + ring.y * a[m + 6];
        if (u * u + v * v < (rad + ring.x) ** 2) return true;
      }
    }
    return false;
  };
  const job = { dir: 1, i: 0, st: 'go', t: 0, x: W.farm.people.farmhand.pos[0], y: W.farm.people.farmhand.pos[1], yaw: 0, ph: 0, carry: false };
  WORK.job = job;
  F.drive = (f, dt, t, walkW) => { const src = job.dir > 0 ? standPile : standCart, dst = job.dir > 0 ? standCart : standPile, idx = job.dir > 0 ? job.i : 5 - job.i;
    const from = job.dir > 0 ? slotPile(idx) : slotCart(idx), to = job.dir > 0 ? slotCart(idx) : slotPile(idx), face = job.dir > 0 ? (job.carry ? [C[0], C[1]] : pile) : (job.carry ? pile : [C[0], C[1]]);
    const walk = (tg, sp) => { const dx = tg[0] - job.x, dy = tg[1] - job.y, d = Math.hypot(dx, dy); if (d < 0.06) return true; const st = Math.min(d, sp * dt); job.x += dx / d * st; job.y += dy / d * st; job.yaw = lerpAng(job.yaw, Math.atan2(dx, -dy), Math.min(1, dt * 6)); job.ph = (job.ph + st / 1.19) % 1; return false; };
    let go = 0, bend = 0;
    if (job.st === 'go') { go = 1; if (walk(src, 1.15)) { job.st = 'lift'; job.t = 0; } }
    else if (job.st === 'lift') { job.t += dt / 1.3; job.yaw = lerpAng(job.yaw, Math.atan2(face[0] - job.x, -(face[1] - job.y)), Math.min(1, dt * 5)); bend = Math.sin(Math.min(job.t, 1) * Math.PI); if (job.t > 0.5) job.carry = true; if (job.t >= 1) job.st = 'carry'; }
    else if (job.st === 'carry') { go = 1; if (walk(dst, 0.85)) { job.st = 'set'; job.t = 0; } }
    else if (job.st === 'set') { job.t += dt / 1.3; job.yaw = lerpAng(job.yaw, Math.atan2(face[0] - job.x, -(face[1] - job.y)), Math.min(1, dt * 5)); bend = Math.sin(Math.min(job.t, 1) * Math.PI); if (job.t > 0.5 && job.carry) { job.carry = false; put(idx, to); }
      if (job.t >= 1) { job.i++; job.st = 'go'; if (job.i > 5) { job.i = 0; job.dir = -job.dir; job.st = 'rest'; job.t = 0; } } }
    else { job.t += dt / 3.5; if (job.t >= 1) job.st = 'go'; }       // a breather when the cart is full (or empty)
    f.root.position.set(job.x, 0.003 - f.feet, -job.y); f.root.rotation.y = job.yaw;
    if (go) walkW(f, job.ph, 1, job.carry ? ['carry'] : undefined); else { f.w[f.i('carry')] = 1; } f.lean = bend;
    if (job.carry && !f.hold) { hands.set(job.x + Math.sin(job.yaw) * 0.36, 0.95 - 0.45 * bend * (job.st === 'lift' ? (1 - job.t) * 2 : job.st === 'set' ? job.t * 2 : 0), -job.y + Math.cos(job.yaw) * 0.36); put(idx, hands, 0.35); }
    else if (job.st === 'lift' && !job.carry) put(idx, from); };
  // Follow the hands after posing, including the first frame back in view.
  people.hooks.push(() => {
    if (!F.root.visible || !job.carry || !F.hold) return;
    try { put(job.dir > 0 ? job.i : 5 - job.i, F.hold(hands), .35); }
    catch (err) {
      // Use the position estimate above if this rig cannot supply hand bones.
      debug?.note('sack grip failed');
      console.error(err);
      F.hold = null;
    }
  });
}

// the field gate at the end of the lane: a five-bar gate on its hinge post. It swings open when the king walks up to it and stays open.
let gate = null;
function makeGate() {
  const g = W.out.gate; if (!g) return; const piv = new THREE.Group(); piv.position.set(g.hinge[0], 0, -g.hinge[1]);
  const wood = new THREE.MeshStandardMaterial({ map: tex('tex/old_planks_02.webp'), roughness: 0.92, metalness: 0, envMap: env.out, envMapIntensity: 1.0 }); wood.color.setRGB(0.8, 0.72, 0.6);
  // All nine boards turn about the same hinge with the same wood finish.
  const boards=[];
  const box=(w,h,d,x,y,z=0,rz=0)=>{
    boards.push(new THREE.BoxGeometry(w,h,d).rotateZ(rz).translate(x,y,z));
  };
  for (const y of [0.28, 0.52, 0.76, 1.0, 1.24]) box(g.w, 0.085, 0.035, 0.1 + g.w / 2, y);
  for (const x of [0.14, g.w / 2 + 0.1, g.w + 0.06]) box(0.05, 1.16, 0.1, x, 0.76); box(Math.hypot(g.w - 0.12, 0.92), 0.08, 0.03, 0.1 + g.w / 2, 0.76, -0.035, Math.atan2(0.92, g.w - 0.12));
  piv.add(new THREE.Mesh(mergeGeometries(boards),wood));
  groups.world.add(piv); gate = { piv, k: 0, want: 0, open: g.open * Math.PI / 180, c: [g.hinge[0] + g.w / 2, g.hinge[1]] };
}
function tickGate(dt) { if (!gate) return; if (WALK.open.has('farm') && Math.hypot(K.x - gate.c[0], K.y - gate.c[1]) < 4.2) gate.want = 1;
  gate.k += (gate.want - gate.k) * Math.min(1, dt * 1.6); const e = gate.k * gate.k * (3 - 2 * gate.k); gate.piv.rotation.y = e * gate.open; }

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
const clamp01 = (v) => Math.min(1, Math.max(0, v));
function regH(r, x, y) { if (r.z === undefined) return floorH(x, y); if (typeof r.z === 'number') return r.z; const a = r.z[0] === 'x' ? x : y; return r.z[2] + (r.z[4] - r.z[2]) * clamp01((a - r.z[1]) / (r.z[3] - r.z[1])); }
// the region under a point that is at (about) height h: rooms can lie over one another, so height picks the storey
function regionAt(x, y, h, grow = 0, tol = 0.5) { let best = null, bd = tol;
  for (const r of WALK.regions) { if (!WALK.open.has(r.part) || x < r.r[0] - grow || x > r.r[1] + grow || y < r.r[2] - grow || y > r.r[3] + grow) continue; const d = Math.abs(regH(r, x, y) - h); if (best === null ? d <= bd : d < bd - 1e-6) { bd = d; best = r; } }
  return best; }
function blocked(x, y, rad, h) {
  for (const b of WALK.blocks) {
    if (b[0] === 'c') { if (b.length > 4 && Math.abs(b[4] - h) > 1.3) continue; if (Math.hypot(x - b[1], y - b[2]) < b[3] + rad) return true; }
    else { if (b.length > 5 && Math.abs(b[5] - h) > 1.3) continue; if (x > b[1] - rad && x < b[2] + rad && y > b[3] - rad && y < b[4] + rad) return true; }
  }
  if (WORK.blocksSack?.(x, y, rad, h)) return true;
  if (people) for (const c of people.circles()) if (Math.abs(c[3] - h) < 1.3 && Math.hypot(x - c[0], y - c[1]) < c[2] + rad) return true;
  for (const c of WORK.circles) if (Math.abs(h) < 1.3 && Math.hypot(x - c[0], y - c[1]) < c[2] + rad) return true;
  if (gate && gate.k < 0.75 && y > 67.3 && y < 68.7 && Math.abs(x) < 2.3) return true;
  if (treasury && treasury.shown().sacks > 0 && h < -2) { const b = W.vault.sacks; if (x > b[1] - rad && x < b[2] + rad && y > b[3] - rad && y < b[4] + rad) return true; }
  return false;
}
const canStand = (x, y) => { const r = regionAt(x, y, K.h); return r !== null && !blocked(x, y, 0.27, regH(r, x, y)); };
// is there air for the camera at this point? (inside some open room, between its floor and its ceiling)
function airAt(x, y, py) { for (const r of WALK.regions) { if (!WALK.open.has(r.part) || x < r.r[0] - 0.17 || x > r.r[1] + 0.17 || y < r.r[2] - 0.17 || y > r.r[3] + 0.17) continue;
    const fl = regH(r, x, y), top = r.z === undefined ? ceilH(x, y) : fl + r.c; if (py > fl + 0.25 && py < top - 0.12) return true; } return false; }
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
const TIGHT = new Set(['cot', 'stair', 'solar', 'kitchen', 'guest', 'guard', 'marshal', 'cell', 'barn', 'chapel']);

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
  const rg = regionAt(K.x, K.y, K.h, 0.3, 0.9) || K.reg; K.reg = rg;
  const fh = K.mode === 'free' && rg ? regH(rg, K.x, K.y) : seat.h; K.h += (fh - K.h) * Math.min(1, dt * 14); K.floor = fh;
  K.pos.set(K.x, K.h, -K.y); if (rg) { K.region = rg.n; K.zone = rg.zone ? (rg.zone === 'yard' ? 'out' : rg.zone) : (ZONE[rg.n] || K.zone); }
}
const tgt = new THREE.Vector3(), back = new THREE.Vector3(), probe = new THREE.Vector3(), boom = new THREE.Vector3();
function placeCamera(dt) {
  const fwd = back.set(-Math.sin(cam.yaw) * Math.cos(cam.pitch), Math.sin(cam.pitch), -Math.cos(cam.yaw) * Math.cos(cam.pitch));
  const halfH = camera.near * Math.tan(camera.fov * Math.PI / 360);
  const radius = Math.hypot(camera.near, halfH, halfH * camera.aspect) + 0.018;
  if (cam.first) {
    const e = people.kingEye();
    tgt.set(K.x,K.h+1.6,-K.y);
    boom.copy(e).addScaledVector(fwd,0.1).sub(tgt);
    const d=boom.length();
    camera.position.copy(tgt).addScaledVector(boom.normalize(),obstacles.distance(tgt,boom,d,radius));
    K.hideHead = true; K.hideBody = false;
  }
  else {
    tgt.set(K.x + Math.cos(cam.yaw) * 0.46 * K.sit, K.h + 1.52 + 0.12 * K.sit, -K.y - Math.sin(cam.yaw) * 0.46 * K.sit); const want = TIGHT.has(K.zone) ? 2.0 : 3.1; let ok = 0;
    for (let t = 0.15; t <= want + 1e-3; t += 0.15) { probe.copy(tgt).addScaledVector(fwd, -t); const x = probe.x, y = -probe.z;
      if (!airAt(x, y, probe.y)) break; ok = t; }
    // A sudden turn must pull in immediately, even at high frame rates.
    // Ease only on the way back out. The seated reference keeps its original framing.
    if (K.sit < 1) ok = obstacles.distance(tgt,boom.copy(fwd).negate(),ok,radius);
    cam.dist = Math.min(ok,cam.dist + (ok - cam.dist) * Math.min(1,dt * 3.5));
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
  else if (e.pointerId === look.id) { const dx = e.clientX - look.x, dy = e.clientY - look.y; look.x = e.clientX; look.y = e.clientY; const k = 0.0052 * (camera.fov / 55) * SET.sens;
    cam.yaw -= dx * k; cam.pitch = THREE.MathUtils.clamp(cam.pitch - dy * k * (SET.invert ? -1 : 1), -1.05, 0.95); }
});
const up = (e) => { if (e.pointerId === stick.id) { stick.id = null; input.sx = input.sy = 0; stickHome(); } if (e.pointerId === look.id) look.id = null; };
canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
addEventListener('keydown', (e) => { const k = e.key.toLowerCase(); input.keys.add(k); $('hintWalk').classList.add('gone');
  if (k === 'c') toggleView(); if (k === 'e') $('actBtn').click(); if (k === 't') stepTreasury(); if (k === 'm') openPanel($('map').hidden ? 'map' : null); if (k === 'escape') openPanel($('menu').hidden ? 'menu' : null); });
addEventListener('keyup', (e) => input.keys.delete(e.key.toLowerCase())); addEventListener('blur', () => input.keys.clear());
// ---------- menu, settings, map, what the king carries ----------
const SET = Object.assign({ sens: 1, invert: false, first: false, quality: 'high', volume: 0.8 }, (() => { try { return JSON.parse(localStorage.getItem('kingdom.settings') || '{}'); } catch (_) { return {}; } })());
const saveSet = () => { try { localStorage.setItem('kingdom.settings', JSON.stringify(SET)); } catch (_) {} };
function applySet() { cam.first = !!SET.first; renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, SET.quality === 'high' ? 2 : 1.25)); resize();
  $('setSens').value = SET.sens; $('setInvert').checked = SET.invert; $('setView').textContent = SET.first ? 'First person' : 'Third person'; $('setQuality').textContent = SET.quality === 'high' ? 'High' : 'Lighter'; $('setVol').value = SET.volume; }
const PANELS = ['menu', 'settings', 'credits', 'map', 'bag'];
function openPanel(id) { for (const p of PANELS) $(p).hidden = p !== id; input.sx = input.sy = 0; if (id === 'map') drawMap(); if (id === 'bag') $('bagPurse').innerHTML = money(KINGDOM.pence || 0); }
function toggleView() { SET.first = !SET.first; saveSet(); applySet(); }
$('menuBtn').addEventListener('click', () => openPanel('menu')); $('mapBtn').addEventListener('click', () => openPanel('map')); $('bagBtn').addEventListener('click', () => openPanel('bag'));
for (const b of document.querySelectorAll('[data-open]')) b.addEventListener('click', () => openPanel(b.dataset.open));
for (const b of document.querySelectorAll('[data-close]')) b.addEventListener('click', () => openPanel(b.dataset.close || null));
for (const p of PANELS) $(p).addEventListener('click', (e) => { if (e.target === $(p)) openPanel(null); });
$('setSens').addEventListener('input', (e) => { SET.sens = parseFloat(e.target.value); saveSet(); }); $('setInvert').addEventListener('change', (e) => { SET.invert = e.target.checked; saveSet(); });
$('setVol').addEventListener('input', (e) => { SET.volume = parseFloat(e.target.value); saveSet(); });
$('setView').addEventListener('click', toggleView); $('setQuality').addEventListener('click', () => { SET.quality = SET.quality === 'high' ? 'low' : 'high'; saveSet(); applySet(); });
// the map: drawn from the same rectangles the king walks on, so it is always the world as built; a dot where he stands
const MAPNAME = { hall: 'Great hall', yard: 'Courtyard', lane: 'Lane', cot: 'Cottage', vault: 'Treasury (below)', chanc: "Chancellor's room", great: 'Great chamber (above)', kings: "King's bedchamber (above)", kitchen: 'Kitchen', pantry: 'Pantry', buttery: 'Buttery', larder: 'Larder',
  chapel: 'Chapel', guest: 'Guest chamber', guard: 'Guard room', marshal: "Marshal's chamber (above)", cell: 'Cell (below)', barn: 'Barn', fyard: 'Farmyard', track: 'Track to the farm', fallow: 'Fallow field' };
function drawMap() { drawKingdomMap({ K, WALK, W, MAPNAME }); }
let act = '';
$('actBtn').addEventListener('click', () => { if (act === 'sit') sitDown(); else if (act === 'stand') standUp(); else if (act === 'coin') stepTreasury(); });
let demo = 0; const DEMO = [20800, 86400, 40, 2640, 9000];
function stepTreasury() { demo = (demo + 1) % DEMO.length; setTreasury(DEMO[demo]); }
function setTreasury(p) { p = Math.max(0, Math.round(p)); $('treasury').innerHTML = money(p); if (treasury) treasury.set(p); KINGDOM.pence = p; }
function resize() { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = w >= h ? 55 : 82; camera.updateProjectionMatrix(); }
addEventListener('resize', resize); addEventListener('orientationchange', () => setTimeout(resize, 250));

// ---------- start ----------
const clock = new THREE.Clock(); let frames = 0, pm;
async function start() {
  stage('world');
  W = await readJSON('world/world.json');
  DIR = new THREE.Vector3(W.sun[0], W.sun[1], W.sun[2]).normalize();
  const PART = { hall: 'hall', sdoor: 'out', yard: 'out', gate: 'out', lane: 'out', cdoor: 'out', cot: 'out', stair: 'vault', vault: 'vault' };
  WALK.regions = W.walk.regions.map((r) => Object.assign({}, r, { part: r.part ? (r.part === 'castle' ? 'out' : r.part) : PART[r.n] })); WALK.blocks = W.walk.blocks;
  pm = new THREE.PMREMGenerator(renderer);
  const envLoad = (n) => hdr('world/env_' + n + '.hdr').then((t) => { t.mapping = THREE.EquirectangularReflectionMapping; env[n] = pm.fromEquirectangular(t).texture; t.dispose(); });
  await envLoad('hall'); scene.environment = env.hall;
  stage('hall');
  const ctx = { THREE, scene, groups, W, DIR, U, tex, glb, glbOnce, readJSON, retryAsset, A, white, renderer, Q, LM_DECODE, merge: mergeGeometries, env };
  await Promise.all([loadRoom('hall_floor', 'hall_floor'), loadRoom('hall_walls', 'hall_walls'), loadRoom('hall_roof', 'hall_roof'), loadRoom('hall_props', 'hall_props'),
    loadRoom('hall_cloth', 'hall_cloth'), loadRoom('hall_glow', null), makePeople(ctx).then((p) => { people = p; })]);
  makeShafts(); makeDust(); makeSky(); makeHorizon();
  // from deep in the hall the open doors are a blaze of daylight (the eye is set for the dim room); it clears as you walk up to them
  doorGlow = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 5.1), new THREE.MeshBasicMaterial({ blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, toneMapped: false }));
  doorGlow.position.set(0, 2.5, -(W.dims.len + W.dims.depth - 0.04)); doorGlow.renderOrder = 4; groups.world.add(doorGlow);
  // until the chamber block has arrived the small door by the high table shows only dark; and from far outside, the hall doorway is dark
  plug = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 2.7), new THREE.MeshBasicMaterial({ color: 0x030202 })); plug.position.set(-4.3, 0.54 + 1.3, 0.9); plug.rotation.y = Math.PI; groups.world.add(plug);
  hallDark = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 5.2), new THREE.MeshBasicMaterial({ color: 0x060504 })); hallDark.position.set(0, 2.6, -(W.dims.len - 0.3)); hallDark.visible = false; groups.world.add(hallDark);
  setTreasury(Q.has('treasury') ? parseInt(Q.get('treasury'), 10) : 20800);
  resize();
  if (Q.has('look')) { const a = Q.get('look').split(',').map(Number); cam.yaw = a[0]; cam.pitch = a[1] || 0; }
  if (Q.has('at')) { const a = Q.get('at').split(',').map(Number); K.x = a[0]; K.y = a[1]; K.mode = 'free'; K.sit = 0; K.h = Q.has('h') ? parseFloat(Q.get('h')) : 0; if (a.length > 2) K.yaw = a[2]; if (a.length > 3) cam.yaw = a[3]; else cam.yaw = K.yaw + Math.PI; if (a.length > 4) cam.pitch = a[4]; }
  if (Q.get('view') === 'first') SET.first = true; if (Q.get('view') === 'third') SET.first = false; applySet();
  const hud = Q.get('hud') !== '0'; $('hud').hidden = !hud; $('keys').hidden = !hud; $('quick').hidden = !hud; stickEl.hidden = !hud; if (!hud) $('hintWalk').classList.add('gone');
  // the rest of the world arrives behind the hall: same scene, no break
  texL = new THREE.TextureLoader(later); gltfL = new GLTFLoader(later); hdrL = new RGBELoader(later);
  stage('rooms');
  const rest = Promise.all([envLoad('vault'), envLoad('out'), envLoad('cot'), loadRoom('stair', 'stair'), loadRoom('vault', 'vault'), loadRoom('vault_glow', null),
    loadRoom('yard', 'yard'), loadRoom('town', 'town'), loadRoom('town_far', null), loadRoom('cottage', 'cottage'), loadRoom('out_glow', null),
    envLoad('solar'), envLoad('kitchen'), envLoad('chapel'), envLoad('guard'), loadRoom('north', 'north'), loadRoom('service', 'service'), loadRoom('east', 'east'), loadRoom('gate', 'gate'), loadRoom('new_glow', null)])
    .then(async () => { treasury = await makeTreasury(ctx); treasury.set(KINGDOM.pence); await people.addGoodwife(); await people.addHousehold();
      const fl = W.flames.slice(), h = W.hall.hearth, ch = W.out.hearth, sm = W.out.smoke;
      for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283; fl.push({ p: [h[0] + Math.cos(a) * 0.2 * (i % 3) * 0.6, h[1] - 0.05 + (i % 2) * 0.1, h[2] + Math.sin(a) * 0.2 * (i % 3) * 0.6], s: 4.5 + (i % 3) * 1.6 }); }
      for (let i = 0; i < 4; i++) fl.push({ p: [ch[0] + (i % 2) * 0.12 - 0.06, ch[1] - 0.08, ch[2] + (i > 1 ? 0.1 : -0.08)], s: 2.2 + i * 0.5 });
      for (let i = 0; i < 9; i++) fl.push({ p: [sm[0], sm[1], sm[2]], s: 1.6, smoke: true });
      for (let i = 0; i < 5; i++) fl.push({ p: [ch[0], ch[1] + 0.7, ch[2]], s: 0.55, smoke: true });
      for (const f of W.flames) if (f.s > 3) for (let i = 0; i < 2; i++) fl.push({ p: [f.p[0], f.p[1] + 0.5, f.p[2]], s: 0.5, smoke: true });       // wall fireplaces: a little smoke into the hood
      updateShell = installShell({ THREE, W, ROOMS, groups, U, tex });
      makeGate(); makeFlames(fl); WALK.open.add('vault'); WALK.open.add('out'); WALK.open.add('north'); if (plug) plug.visible = false; ready2 = true; refreshVisibility(); renderer.compile(scene, camera);
      stage('farm');
      // the farm comes last, while you are still in the castle: same scene, no break
      for (const a of W.farm.animals) { const yaw = a.yaw * Math.PI / 180; LIFE.neck[a.n] = new THREE.Vector4(a.neck[0], a.neck[2], -a.neck[1], yaw); LIFE.tail[a.n] = new THREE.Vector4(a.tailroot[0], a.tailroot[2], -a.tailroot[1], a.kind === 'ox' ? 2 : a.graze && a.kind !== 'sow' ? 1 : 0); }
      await Promise.all([loadRoom('farm', 'farm'), loadRoom('farm_ground', 'farm_ground'), loadRoom('farm_life', 'farm_life'), loadRoom('farm_far', null)]); stage('workers');
      KINGDOM.crops=makeCrops(ctx,ROOMS.farm_far);
      for (const name of ['farm','farm_ground','farm_far','cottage']) {
        ROOMS[name].updateMatrixWorld(true);
        ROOMS[name].traverse(mesh=>{
          if (mesh.isMesh && mesh.visible && !mesh.isSkinnedMesh)
            fieldBoxes.push({mesh,box:new THREE.Box3().setFromObject(mesh,true).expandByScalar(.12)});
        });
      }
      await people.addFarm();
      makeFarmWork();
      WALK.open.add('farm');
      const teamTask = loadTeam(ctx);
      try { makeTrees(W.farm.trees || []); }
      catch (e) { debug?.note('trees failed'); console.error(e); }
      await teamTask;
      renderer.compile(scene, camera); });
  if (Q.has('at') || Q.has('all')) await rest;
  else rest.catch(e => { debug?.note('load stopped ' + debug.stage); console.error(e); });
  renderer.compile(scene, camera);
  $('loading').classList.add('done'); setTimeout(() => { $('loading').style.display = 'none'; }, 800);
  renderer.setAnimationLoop(tick);
}
const EXPO = { hall: 1.0, stair: 1.05, vault: 1.15, yard: 1.0, gate: 0.9, out: 0.58, cot: 1.3, solar: 1.3, kitchen: 1.7, chapel: 1.8, guest: 1.5, guard: 1.3, marshal: 1.4, cell: 1.8, farm: 0.58, barn: 3.0,
  kdoor: 1.0, chdoor: 1.0, gudoor: 1.0, gdoor: 1.0 };
// what is drawn from where: indoors the farm is put away, out on the land the castle's insides are
const LANDX = ['animals', 'sacks'], INDOOR = ['hall_floor', 'hall_walls', 'hall_roof', 'hall_props', 'hall_cloth', 'hall_glow', 'stair', 'vault', 'vault_glow', 'north', 'service', 'east', 'gate', 'new_glow'], LAND = ['farm', 'farm_ground', 'farm_life', 'farm_far', 'cottage'];
// Only rigid scenery is eligible. The camera can see a small fraction
// of these batches from downfield. The crops sway by up to 7 cm.
const fieldBoxes=[], viewPlanes=new THREE.Frustum(), viewMatrix=new THREE.Matrix4();
function trimField(camera) {
  if (!fieldBoxes.length) return;
  const active=K.y>60 && !animals?.view;
  if (!active && !fieldWasTrimmed) return;
  if (active) {
    camera.updateMatrixWorld();
    viewPlanes.setFromProjectionMatrix(viewMatrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
  }
  animals?.trim(active?viewPlanes:null);
  for (const {mesh,box} of fieldBoxes) mesh.visible=!active || viewPlanes.intersectsBox(box);
  fieldWasTrimmed=active;
}
let fieldWasTrimmed=false, visKey = '';
function setVisible() {
  const z = K.zone, deep = ['solar', 'vault', 'stair', 'kitchen', 'chapel', 'guest', 'guard', 'marshal', 'cell'].includes(z) || (z === 'hall' && K.y < 18), far = (z === 'farm' || z === 'barn' || z === 'cot') || (z === 'out' && K.y > 60);
  const key = (deep ? 'd' : '') + (far ? 'f' : ''); if (key === visKey) return; visKey = key;
  for (const n of INDOOR) if (ROOMS[n]) ROOMS[n].visible = !far; for (const n of LAND.concat(LANDX)) if (ROOMS[n]) ROOMS[n].visible = !deep;
  if (hallDark) hallDark.visible = far; if (people) people.show(!far, !deep); if (treasury && treasury.group) treasury.group.visible = !far;
}
function tick() {
  const dt = Math.min(clock.getDelta(), 0.05); U.time.value += dt; frames++;
  moveKing(dt); setVisible(); updateShell?.(); placeCamera(dt); tickGate(dt);
  people.update(dt, U.time.value, K);
  if (treasury) treasury.update(dt, U.time.value);
  U.exposure.value += ((EXPO[K.region] || EXPO[K.zone] || 1) - U.exposure.value) * Math.min(1, dt * 1.6);
  { const g = THREE.MathUtils.smoothstep(W.dims.len - K.y, 5.0, 17.0) * (K.zone === 'hall' ? 1 : 0); doorGlow.material.color.setRGB(0.95 * g, 0.88 * g, 0.72 * g); doorGlow.visible = g > 0.01; }
  const want = K.mode === 'sit' ? 'stand' : nearChair() ? 'sit' : nearChest() ? 'coin' : '';
  if (want !== act) { act = want; const b = $('actBtn'); b.hidden = !act; b.textContent = act === 'sit' ? 'Sit' : act === 'stand' ? 'Stand up' : 'Fill or empty (test)'; }
  if (KINGDOM.crops) KINGDOM.crops.update(camera.position.x,-camera.position.z);
  trimField(camera);
  renderer.render(scene, camera);
  if (frames === 3) window.__ready = true;
}
window.KINGDOM = { WORK, get gate() { return gate; }, setTreasury, renderer, K, cam, input, WALK, ROOMS, get ready3() { return ready3; }, get W() { return W; }, get people() { return people; }, get treasury() { return treasury; }, get frames() { return frames; }, get ready2() { return ready2; }, U, standUp, sitDown };
start().catch((e) => {
  debug?.note('load stopped ' + debug.stage);
  console.error(e);
  $('hint').textContent = 'Could not load the kingdom. Please reload.';
});
window.KINGDOM.ktx = KTX;
