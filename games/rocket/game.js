// Heartbeat Rocket v2 - working title "Rocket".
// Real physics in one flat plane (physics.js: inverse-square gravity, thrust, fuel mass, drag that thins with
// height, stages, reentry heat), drawn in real-looking 3D with three.js. Our own small planet: radius
// 640 km, surface gravity 9.81, air up to 80 km, so orbit is about 2.3 km/s.
// v2: stages, going all the way around, the map with a path that shows where you go, coming home with a
// heat shield.
// v2.1: the flight guide (a short line before, during and after each event, and why it happens) and
// Do it yourself mode (no autopilot helpers; unlocks after going all the way around once).
// v3: the Moon (fly past, land with legs, plant a flag with your name, come home), satellites that stay in
// orbit between flights (weather, relay, telescope; a ring of 3 relays), and a space station that grows one
// docked part at a time. Helpers fly the tricky parts in Helpers-on mode; Do it yourself gives hints instead.
// Built by Claude (Opus 5.5) for Heartbeat Observatory. CC0.
import * as THREE from 'three';
import {
  R, G0, ATM_TOP, PAD_H, SITE_R, STEP, DEG, NOSES, TANKS, ENGINES, PAYLOADS,
  newFlight as physicsFlight, orbitInfo, inOrbit, conicPath, suggestedLean, stage, mass,
  fuelLeft, hasMoreStages, dropStage, separateCapsule, startComeHome, canUsePack, resumeBurn, coastLimit, H_SCALE,
  MOON_R, MOON_A, MOON_SOI, MOON_G, moonPos, moonVel, moonAngle, bodyRel, bodyOrbit, wrapA,
} from './physics.js';
import {
  advance, autoWarp, apStart, apStop, predictFrom, kepFromState, kepAt, kepPeri, kepApo, relayRing, relaySlot,
  moonWindow, stationWindow, relayWindow, relToStation, leanFor, progradeH, timeToTop, bestLeaveSide,
  diyAimHint, diyAimTime, diyLandHint, diyLeaveHint, diyHomeHint, diyDockHint,
  RELAY_R, STATION_R, DOCK_RANGE, DOCK_SPEED, SATS, MODULES, moduleFor,
} from './missions.js';
import { GOALS, SAVE_KEY, WARPS, DEFAULT_SAVE, migrate, noseChoices, staysUp, reachGoalIn, goalsOnLanding } from './save.js';

// ---------------------------------------------------------------- saved progress (this device only)
// ?dev=1: a separate test save with everything unlocked (never touches the real progress)
const DEV = /[?&]dev=1/.test(location.search);
const KEY = DEV ? 'hb-rocket-dev' : SAVE_KEY;
function loadSave() {
  let raw = null;
  try { raw = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { raw = null; }
  const s = migrate(raw);
  if (DEV && !raw) {
    for (const g of GOALS.slice(0, 4)) s.reached[g.id] = true;
    for (const k of Object.keys(s.unlocked)) s.unlocked[k] = true;
    s.config = { ...s.config, tank: 'tall', engine: 'big', stages: 3, legs: true }; s.flights = 3;
  }
  return s;
}
let save = loadSave();
function writeSave() { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) { /* private mode: play on */ } }
writeSave();
function currentGoal() { return GOALS.find(g => !save.reached[g.id]) || null; }
const G = Object.fromEntries(GOALS.map(g => [g.id, g]));

// ---------------------------------------------------------------- dom
const $ = id => document.getElementById(id);
const canvas = $('c');
const ui = {
  goalText: $('goalText'), hangar: $('hangarUI'), flight: $('flightUI'), parts: $('parts'),
  vNose: $('vNose'), vTank: $('vTank'), vEngine: $('vEngine'), vFins: $('vFins'), pFins: $('pFins'),
  pStages: $('pStages'), vStages: $('vStages'), newStages: $('newStages'),
  pShield: $('pShield'), vShield: $('vShield'), newShield: $('newShield'),
  newFins: $('newFins'), newTank: $('newTank'), tip: $('hangarTip'),
  fuelTrack: $('fuelTrack'), prog: $('prog'), progFill: $('progFill'), progDot: $('progDot'), progGoal: $('progGoal'),
  leanTrack: $('leanTrack'), leanThumb: $('leanThumb'), leanGhost: $('leanGhost'), leanHint: $('leanHint'),
  act: $('btnAct'), warp: $('btnWarp'), ff: $('ff'), mini: $('mini'), heatGlow: $('heatGlow'),
  toast: $('toast'), nums: $('nums'), btnNums: $('btnNums'), btnSound: $('btnSound'),
  card: $('card'), cardArt: $('cardArt'), cardTitle: $('cardTitle'), cardText: $('cardText'),
  cardUnlock: $('cardUnlock'), cardNext: $('cardNext'), cardBtn: $('cardBtn'), cardBtn2: $('cardBtn2'),
  mapWrap: $('mapWrap'), map: $('map'), mapCap: $('mapCap'), loading: $('loading'),
  eng: $('btnEng'), guide: $('guide'), guideK: $('guideK'), guideT: $('guideT'),
  opts: $('opts'), btnDiy: $('btnDiy'), vDiy: $('vDiy'), btnGuide: $('btnGuide'), vGuide: $('vGuide'),
  pLegs: $('pLegs'), vLegs: $('vLegs'), newLegs: $('newLegs'), newNose: $('newNose'), kNose: $('kNose'),
  newStages3: $('newStages'), btnFlag: $('btnFlag'), vFlag: $('vFlag'), tags: $('tags'),
  cardName: $('cardName'), nameIn: $('nameIn'),
};

// ---------------------------------------------------------------- renderer
let renderer;
try {
  // keep the finished frame: some phone browsers show an empty sky when it is thrown away early
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: matchMedia('(pointer: coarse)').matches });
} catch (e) {
  ui.loading.querySelector('p').textContent = 'This browser cannot show 3D right now. Try Safari or Chrome.';
  throw e;
}
let dpr = Math.min(window.devicePixelRatio || 1, 2);
renderer.setPixelRatio(dpr);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(52, 1, 0.5, 40000);

// Sun: behind the camera's side and a little to the left, so the rocket is lit from the front.
const SUN = new THREE.Vector3(-0.45, 0.62, 0.64).normalize();
const SITE = new THREE.Vector3(0, 1, 0);

const sunLight = new THREE.DirectionalLight(0xfff3e2, 3.0);
scene.add(sunLight, sunLight.target);
const hemi = new THREE.HemisphereLight(0x9cc4ff, 0x4a4a32, 1.1);
scene.add(hemi);

// soft sky environment for the metal and paint (generated once, tiny)
{
  const envScene = new THREE.Scene();
  const g = new THREE.SphereGeometry(10, 32, 16);
  const m = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
    fragmentShader: `varying vec3 vP; void main(){ float y = normalize(vP).y;
      vec3 sky = mix(vec3(0.75,0.85,1.0), vec3(0.25,0.45,0.85), smoothstep(0.0,0.8,y));
      vec3 gnd = mix(vec3(0.35,0.33,0.25), vec3(0.15,0.17,0.1), smoothstep(0.0,-0.6,y));
      gl_FragColor = vec4(y>0.0 ? sky : gnd, 1.0); }`,
  });
  envScene.add(new THREE.Mesh(g, m));
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(envScene, 0.02).texture;
  pm.dispose(); g.dispose(); m.dispose();
}

// ---------------------------------------------------------------- sky, planet, air, clouds, stars (one full-screen pass)
const skyMat = new THREE.ShaderMaterial({
  depthTest: false, depthWrite: false,
  uniforms: {
    uUp: { value: new THREE.Vector3(0, 1, 0) }, uCamR: { value: R + 10 }, uCamAlt: { value: 10 },
    uSun: { value: SUN }, uSite: { value: SITE }, uTime: { value: 0 }, uStar: { value: 420 },
    uInvProj: { value: new THREE.Matrix4() }, uCamRot: { value: new THREE.Matrix4() },
    uMoon: { value: 0 }, uMR: { value: MOON_R }, uMRot: { value: 0 },
  },
  vertexShader: /* glsl */`
    uniform mat4 uInvProj; uniform mat4 uCamRot; varying vec3 vDir;
    void main(){ vec4 p = vec4(position.xy, 1.0, 1.0); vec4 v = uInvProj * p; v /= v.w;
      vDir = (uCamRot * vec4(v.xyz, 0.0)).xyz; gl_Position = vec4(position.xy, 1.0, 1.0); }`,
  fragmentShader: /* glsl */`
    precision highp float;
    varying vec3 vDir;
    uniform vec3 uUp; uniform float uCamR; uniform float uCamAlt; uniform vec3 uSun; uniform vec3 uSite;
    uniform float uTime; uniform float uStar;
    uniform float uMoon; uniform float uMR; uniform float uMRot;
    #define PR ${R.toFixed(1)}
    #define AT 80000.0
    #define HR 6500.0
    #define HM 1200.0
    #define CLOUD_H 2300.0
    const vec3 BR = vec3(5.8e-6, 13.5e-6, 33.1e-6) * 1.05;
    const float BM = 2.5e-6;
    const vec3 SUNC = vec3(1.0, 0.96, 0.9) * 20.0;

    float hash13(vec3 p3){ p3 = fract(p3 * 0.1031); p3 += dot(p3, p3.zyx + 31.32); return fract((p3.x + p3.y) * p3.z); }
    float vnoise(vec3 p){ vec3 i = floor(p); vec3 f = fract(p); f = f*f*(3.0-2.0*f);
      float a = hash13(i), b = hash13(i+vec3(1,0,0)), c = hash13(i+vec3(0,1,0)), d = hash13(i+vec3(1,1,0));
      float e = hash13(i+vec3(0,0,1)), g = hash13(i+vec3(1,0,1)), h = hash13(i+vec3(0,1,1)), k = hash13(i+vec3(1,1,1));
      return mix(mix(mix(a,b,f.x), mix(c,d,f.x), f.y), mix(mix(e,g,f.x), mix(h,k,f.x), f.y), f.z); }
    float fbm(vec3 p, int oct){ float a = 0.5, s = 0.0;
      for (int i = 0; i < 6; i++){ if (i >= oct) break; s += a * vnoise(p); p = p * 2.03 + vec3(1.7, 9.2, 3.1); a *= 0.5; }
      return s; }

    float airmass(float mu){ mu = clamp(mu, 0.0, 1.0); float z = degrees(acos(mu));
      return 1.0 / (mu + 0.50572 * pow(max(96.07995 - z, 0.01), -1.6364)); }
    // optical depth toward the sun from a point (unit normal np, altitude h); huge if the planet blocks the sun
    vec2 lightDepth(vec3 np, float h){
      float r = PR + h; float dip = sqrt(max(h * (2.0 * PR + h), 0.0)) / r;
      float m = dot(np, uSun) + dip;
      if (m < -0.02) return vec2(1e9);
      return vec2(HR * exp(-h / HR), HM * exp(-h / HM)) * airmass(max(m, 0.0));
    }

    vec3 ground(vec3 n, float dist, out float ocean){
      float c = fbm(n * 2.6 + vec3(3.1, 1.7, 5.2), 5);
      float sd = length(n - uSite) * PR;                 // metres from the launch pad
      float c0 = c;
      c = max(c, mix(c, 0.56, exp(-pow(sd / 90000.0, 2.0))));   // the pad always sits on green land
      float land = smoothstep(0.5, 0.512, c);
      ocean = 1.0 - land;
      float m = fbm(n * 32.0 + vec3(7.0), 3);
      vec3 green = vec3(0.08, 0.16, 0.045), dry = vec3(0.22, 0.19, 0.11), rock = vec3(0.17, 0.16, 0.15);
      vec3 l = mix(green, dry, smoothstep(0.5, 0.75, m));
      l = mix(l, rock, smoothstep(0.62, 0.74, c0) * (1.0 - exp(-pow(sd / 60000.0, 2.0))));
      float lat = abs(dot(n, normalize(vec3(0.25, 0.3, 1.0))));
      l = mix(l, vec3(0.75), smoothstep(0.84, 0.9, lat + (m - 0.5) * 0.15));
      float fine = 1.0 - smoothstep(2000.0, 30000.0, dist);
      if (fine > 0.0){
        float dn = fbm(n * 5000.0, 2);
        l *= mix(1.0, 0.7 + 0.6 * dn, fine);
        float ff = 1.0 - smoothstep(60.0, 1500.0, dist);
        if (ff > 0.0) l *= mix(1.0, 0.82 + 0.36 * vnoise(n * 120000.0), ff);
      }
      l = mix(l, vec3(0.30, 0.29, 0.27), 1.0 - smoothstep(22.0, 30.0, sd));   // concrete apron
      l = mix(l, vec3(0.14, 0.13, 0.12), 1.0 - smoothstep(6.0, 9.0, abs(sd - 90.0)) ); // ring road
      vec3 sea = mix(vec3(0.008, 0.03, 0.07), vec3(0.02, 0.08, 0.11), smoothstep(0.44, 0.5, c));
      return mix(sea, l, land);
    }

    // ---- standing on (or near) the Moon: grey dust and craters, no air, black sky with stars
    float crater(vec3 q, float fr, float seed){
      vec3 c = floor(q * fr); vec3 f = q * fr - c;
      vec3 ctr = vec3(hash13(c + seed), hash13(c + seed + 3.7), hash13(c + seed + 7.1)) * 0.6 + 0.2;
      float rad = 0.12 + 0.3 * hash13(c + seed + 11.3);
      float dd = length(f - ctr) / rad;
      if (hash13(c + seed + 19.1) > 0.55) return 0.0;
      return dd < 1.0 ? -0.25 * (1.0 - dd * dd) : 0.32 * exp(-pow((dd - 1.0) * 5.0, 2.0));
    }
    vec3 moonSky(vec3 d){
      float b = uCamR * dot(uUp, d);
      float cG = (uCamR - uMR) * (uCamR + uMR);
      float disc = b * b - cG;
      vec3 col = vec3(0.0);
      if (b < 0.0 && disc > 0.0){
        float t = cG / (-b + sqrt(disc));
        vec3 n = normalize(uUp * uCamR + d * t);
        float cr = cos(uMRot), sr = sin(uMRot);
        vec3 q = vec3(cr * n.x + sr * n.y, -sr * n.x + cr * n.y, n.z);
        float maria = smoothstep(0.45, 0.62, fbm(q * 1.8 + vec3(4.0, 1.0, 2.0), 4));
        float alb = mix(0.16, 0.085, maria) * (0.85 + 0.3 * fbm(q * 9.0, 3));
        float k = crater(q, 6.0, 1.0) + crater(q, 23.0, 5.0) * 0.8 + crater(q, 90.0, 9.0) * 0.6;
        float near = 1.0 - smoothstep(4000.0, 40000.0, t);
        if (near > 0.0) k += near * (crater(q, 700.0, 13.0) * 0.6 + crater(q, 3000.0, 17.0) * 0.5);
        alb *= 1.0 + k;
        float fine = 1.0 - smoothstep(30.0, 2500.0, t);
        if (fine > 0.0) alb *= mix(1.0, 0.8 + 0.4 * vnoise(q * uMR * 0.6), fine);
        float ndl = max(dot(n, uSun), 0.0);
        // sunlight, plus "planet-shine": the big bright planet in the sky lights the Moon's night side softly
        col = vec3(0.95, 0.93, 0.9) * alb * (SUNC * ndl / 3.14159 * 1.3) + alb * vec3(0.75, 0.85, 1.1) * (0.55 + 0.45 * smoothstep(0.3, -0.3, dot(n, uSun)));
      } else {
        vec3 sd = d * uStar; vec3 cell = floor(sd); float hs = hash13(cell);
        if (hs > 0.9965){
          vec3 cen = cell + 0.5 + (vec3(hash13(cell + 1.3), hash13(cell + 2.7), hash13(cell + 5.1)) - 0.5) * 0.5;
          col += vec3(0.9, 0.95, 1.0) * smoothstep(0.32, 0.0, length(sd - cen)) * (0.4 + (hs - 0.9965) * 300.0);
        }
        float mu = dot(d, uSun);
        col += SUNC * (smoothstep(0.99975, 0.9999, mu) * 6.0 + pow(max(mu, 0.0), 900.0) * 0.4);
      }
      return col;
    }

    void main(){
      vec3 d = normalize(vDir);
      if (uMoon > 0.5){
        vec3 mc = moonSky(d);
        mc = 1.0 - exp(-mc * 1.05); mc = pow(mc, vec3(1.0 / 2.2));
        mc += (hash13(vec3(gl_FragCoord.xy, uTime)) - 0.5) / 255.0;
        gl_FragColor = vec4(mc, 1.0); return;
      }
      float b = uCamR * dot(uUp, d);
      // planet surface
      float cG = uCamAlt * (2.0 * PR + uCamAlt);
      float discG = b * b - cG;
      float tG = -1.0;
      if (b < 0.0 && discG > 0.0) tG = cG / (-b + sqrt(discG));
      // air shell
      float cA = (uCamR - PR - AT) * (uCamR + PR + AT);
      float discA = b * b - cA;
      float t0 = 0.0, t1 = 0.0;
      if (discA > 0.0){
        float sq = sqrt(discA);
        if (cA < 0.0){ t0 = 0.0; t1 = b > 0.0 ? (-cA) / (b + sq) : (-b + sq); }
        else if (b < 0.0){ t0 = cA / (-b + sq); t1 = -b + sq; }
      }
      if (tG > 0.0) t1 = min(t1, tG);

      vec3 sumR = vec3(0.0), sumM = vec3(0.0); float odR = 0.0, odM = 0.0;
      if (t1 > t0){
        float ds = (t1 - t0) / 12.0;
        for (int i = 0; i < 12; i++){
          float t = t0 + ds * (float(i) + 0.5);
          vec3 p = uUp * uCamR + d * t; float r = length(p); float h = max(r - PR, 0.0); vec3 np = p / r;
          float dR = exp(-h / HR) * ds, dM = exp(-h / HM) * ds;
          odR += dR * 0.5; odM += dM * 0.5;
          vec2 ld = lightDepth(np, h);
          vec3 att = exp(-(BR * (odR + ld.x) + BM * 1.1 * (odM + ld.y)));
          sumR += dR * att; sumM += dM * att;
          odR += dR * 0.5; odM += dM * 0.5;
        }
      }
      vec3 T = exp(-(BR * odR + BM * 1.1 * odM));
      float mu = dot(d, uSun);
      float pR = 0.0596831 * (1.0 + mu * mu);
      float g = 0.76; float g2 = g * g;
      float pM = 0.1193662 * ((1.0 - g2) * (1.0 + mu * mu)) / ((2.0 + g2) * pow(1.0 + g2 - 2.0 * g * mu, 1.5));
      vec3 inscatter = SUNC * (sumR * BR * pR + sumM * BM * pM);

      vec3 col;
      if (tG > 0.0){
        vec3 n = normalize(uUp * uCamR + d * tG);
        float ocean; vec3 alb = ground(n, tG, ocean);
        vec2 ld = lightDepth(n, 0.0);
        vec3 sunT = exp(-(BR * ld.x + BM * 1.1 * ld.y));
        float ndl = max(dot(n, uSun), 0.0);
        vec3 amb = vec3(0.35, 0.5, 0.8) * 0.5 * smoothstep(-0.15, 0.4, dot(n, uSun));
        col = alb * (SUNC * sunT * ndl / 3.14159 + amb + vec3(0.05, 0.07, 0.13));   // a little moonlight on the night side
        col += ocean * SUNC * sunT * 0.35 * pow(max(dot(reflect(d, n), uSun), 0.0), 220.0);
        col = col * T + inscatter;
      } else {
        col = inscatter;
        // stars, fading out where the sky is bright
        vec3 sd = d * uStar; vec3 cell = floor(sd); float hs = hash13(cell);
        if (hs > 0.9965){
          vec3 cen = cell + 0.5 + (vec3(hash13(cell + 1.3), hash13(cell + 2.7), hash13(cell + 5.1)) - 0.5) * 0.5;
          float s = smoothstep(0.32, 0.0, length(sd - cen)) * (0.4 + (hs - 0.9965) * 300.0);
          float sky = dot(inscatter, vec3(0.3, 0.5, 0.2));
          col += vec3(0.9, 0.95, 1.0) * s * T * (1.0 - smoothstep(0.01, 0.12, sky));
        }
        // the sun
        col += T * SUNC * (smoothstep(0.99975, 0.9999, mu) * 6.0 + pow(max(mu, 0.0), 900.0) * 0.6);
      }

      // the cloud layer (thin shell at 2.3 km)
      float cC = (uCamAlt - CLOUD_H) * (2.0 * PR + uCamAlt + CLOUD_H);
      float discC = b * b - cC;
      if (discC > 0.0){
        float sq = sqrt(discC); float tc = -1.0;
        if (cC < 0.0) tc = b > 0.0 ? (-cC) / (b + sq) : (-b + sq);
        else if (b < 0.0) tc = cC / (-b + sq);
        if (tc > 0.0 && (tG < 0.0 || tc < tG)){
          vec3 nc = normalize(uUp * uCamR + d * tc);
          float cov = fbm(nc * 150.0 + vec3(uTime * 0.0004, 0.0, 0.0), 4) + 0.35 * fbm(nc * 1300.0, 2) - 0.17;
          float near = exp(-pow(length(nc - uSite) * PR / 5000.0, 2.0));
          float a = smoothstep(0.42, 0.62, cov + near * 0.12);
          a *= 1.0 - smoothstep(60000.0, 260000.0, tc);
          vec2 ldc = lightDepth(nc, CLOUD_H);
          vec3 sT = exp(-(BR * ldc.x + BM * ldc.y));
          float lit = max(dot(nc, uSun), 0.0);
          float under = cC < 0.0 ? 0.62 : 1.0;
          vec3 cc = SUNC * sT * (0.12 + 0.2 * lit) * under * (0.85 + 0.3 * cov) + vec3(0.25, 0.33, 0.45) * 0.6 * lit;
          float k = t1 > 0.0 ? clamp(tc / t1, 0.0, 1.0) : 0.0;
          vec3 Tc = pow(T, vec3(k));
          col = mix(col, cc * Tc + inscatter * k, a);
        }
      }

      col = 1.0 - exp(-col * 1.05);
      col = pow(col, vec3(1.0 / 2.2));
      col += (hash13(vec3(gl_FragCoord.xy, uTime)) - 0.5) / 255.0;
      gl_FragColor = vec4(col, 1.0);
    }`,
});
const skyQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), skyMat);
skyQuad.frustumCulled = false; skyQuad.renderOrder = -1000;
scene.add(skyQuad);

// ---------------------------------------------------------------- materials + textures
function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}
function tankTexture(heightM, booster) {
  const w = 512, h = Math.max(128, Math.round(512 * heightM / (2 * Math.PI * 1.25)));
  return canvasTex(w, h, (g) => {
    g.fillStyle = '#ecebe6'; g.fillRect(0, 0, w, h);
    // panel seams
    g.strokeStyle = 'rgba(40,40,40,.10)'; g.lineWidth = 2;
    for (let y = 32; y < h; y += 52) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    for (let x = 0; x < w; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
    // subtle grime toward the bottom
    const gr = g.createLinearGradient(0, h * 0.6, 0, h); gr.addColorStop(0, 'rgba(90,80,60,0)'); gr.addColorStop(1, 'rgba(90,80,60,.16)');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    // orange band near the top + roll pattern at the bottom
    g.fillStyle = booster ? '#2b2f36' : '#e8742c'; g.fillRect(0, 14, w, 16);
    if (booster) { g.fillStyle = '#1d1f22'; for (let x = 0; x < w; x += w / 4) g.fillRect(x, h * 0.42, w / 8, h * 0.06); }
    g.fillStyle = '#1d1f22';
    const bandY = h - 46; g.fillRect(0, bandY, w / 4, 30); g.fillRect(w / 2, bandY, w / 4, 30);
    // name down the side (faces the camera)
    g.save(); g.translate(w * 0.5, h * 0.5); g.rotate(-Math.PI / 2);
    g.fillStyle = '#2b2f36'; g.font = `700 ${Math.min(44, h * 0.09)}px "Bricolage Grotesque", "Trebuchet MS", sans-serif`;
    g.textAlign = 'center'; g.textBaseline = 'middle';
    if (h > 160) g.fillText('HEARTBEAT', 0, 0);
    g.restore();
  });
}
const M = {
  white: new THREE.MeshStandardMaterial({ color: 0xf1efe9, roughness: 0.42, metalness: 0.05 }),
  shield: new THREE.MeshStandardMaterial({ color: 0x3a2e25, roughness: 0.85, metalness: 0.1 }),
  dark: new THREE.MeshStandardMaterial({ color: 0x2b2d31, roughness: 0.45, metalness: 0.7 }),
  metal: new THREE.MeshStandardMaterial({ color: 0xa6abb2, roughness: 0.32, metalness: 0.9 }),
  bell: new THREE.MeshStandardMaterial({ color: 0x5b4b40, roughness: 0.38, metalness: 0.9, side: THREE.DoubleSide }),
  orange: new THREE.MeshStandardMaterial({ color: 0xe0692a, roughness: 0.5, metalness: 0.1 }),
  glass: new THREE.MeshStandardMaterial({ color: 0x0c141c, roughness: 0.06, metalness: 0.95 }),
  concrete: new THREE.MeshStandardMaterial({ color: 0x6e6b65, roughness: 0.95, metalness: 0 }),
  steel: new THREE.MeshStandardMaterial({ color: 0xb24a2a, roughness: 0.6, metalness: 0.5 }),
  trench: new THREE.MeshStandardMaterial({ color: 0x1c1b1a, roughness: 1, metalness: 0 }),
  heat: new THREE.MeshStandardMaterial({ color: 0x2c211a, roughness: 0.9, metalness: 0.05, emissive: 0x000000 }),
  inter: new THREE.MeshStandardMaterial({ color: 0x3a3d42, roughness: 0.5, metalness: 0.6, side: THREE.DoubleSide }),
};
const tankTex = {}; for (const k of Object.keys(TANKS)) tankTex[k] = tankTexture(TANKS[k].h, k === 'booster' || k === 'heavy');
const tankMats = {}; for (const k of Object.keys(TANKS)) tankMats[k] = new THREE.MeshStandardMaterial({ map: tankTex[k], roughness: 0.42, metalness: 0.05 });
const stdMats = [...Object.values(M), ...Object.values(tankMats)];

// ---------------------------------------------------------------- the rocket model (a stack: booster, upper stage, capsule)
const rocket = new THREE.Group(); scene.add(rocket);
const rocketBody = new THREE.Group(); rocket.add(rocketBody);
let rocketDims = { height: 10, bellR: 0.7, top: 10 };
const stackG = { drops: [], upper: null, caps: null, upperH: 0, capsH: 0 };

function lathe(points, segs = 40) { return new THREE.LatheGeometry(points.map(p => new THREE.Vector2(p[0], p[1])), segs); }
function bellGeometry(rExit, h) {
  const pts = []; const rThroat = rExit * 0.34;
  for (let i = 0; i <= 12; i++) { const t = i / 12; pts.push([rThroat + (rExit - rThroat) * Math.pow(t, 1.7), h * (1 - t)]); }
  return lathe(pts, 36);
}
function finGeometry() {
  const s = new THREE.Shape();
  s.moveTo(0, 0); s.lineTo(1.15, -0.55); s.lineTo(1.2, 0.25); s.lineTo(0, 1.9); s.lineTo(0, 0);
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.07, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 1 });
  g.translate(0, 0, -0.035); return g;
}
const geoCache = {};
function cached(key, make) { return geoCache[key] || (geoCache[key] = make()); }

// one tank + engine pair, its bell tip at y = 0. Returns its height.
function buildStageModel(g, tankKey, engKey, finsOn) {
  const E = ENGINES[engKey], T = TANKS[tankKey];
  let y = 0;
  if (E.cluster) {
    for (let i = 0; i < E.cluster; i++) {
      const a = i / E.cluster * Math.PI * 2 + Math.PI / 2;
      const b = new THREE.Mesh(cached('bell' + engKey, () => bellGeometry(E.bellR, E.bellH)), M.bell);
      const rr = E.cluster >= 5 ? 0.74 : 0.62;
      b.position.set(Math.cos(a) * rr, 0, Math.sin(a) * rr); g.add(b);
    }
  } else {
    g.add(new THREE.Mesh(cached('bell' + engKey, () => bellGeometry(E.bellR, E.bellH)), M.bell));
  }
  y = E.bellH;
  const mount = new THREE.Mesh(cached('mount' + engKey, () => new THREE.CylinderGeometry(1.2, E.cluster ? 1.05 : E.bellR * 0.5, 0.55, 32)), M.dark);
  mount.position.y = y + 0.27; g.add(mount);
  if (engKey === 'big') {
    const pump = new THREE.Mesh(cached('pump', () => new THREE.CylinderGeometry(0.16, 0.16, 0.7, 12)), M.metal);
    pump.position.set(0.55, y + 0.05, 0.25); g.add(pump);
    const pump2 = pump.clone(); pump2.position.set(-0.5, y + 0.05, -0.3); g.add(pump2);
  }
  y += 0.55;
  const ring = cached('ring', () => new THREE.CylinderGeometry(1.29, 1.29, 0.16, 40));
  const r1 = new THREE.Mesh(ring, M.dark); r1.position.y = y + 0.08; g.add(r1); y += 0.16;
  const tank = new THREE.Mesh(cached('tank' + tankKey, () => new THREE.CylinderGeometry(1.25, 1.25, T.h, 48, 1, true)), tankMats[tankKey]);
  tank.rotation.y = Math.PI; tank.position.y = y + T.h / 2; g.add(tank);
  if (finsOn) {
    const fg = cached('fin', finGeometry);
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2 + Math.PI / 4;
      const f = new THREE.Mesh(fg, M.orange);
      f.position.set(Math.sin(a) * 1.22, y - 0.6, Math.cos(a) * 1.22);
      f.rotation.y = a - Math.PI / 2; g.add(f);
    }
  }
  y += T.h;
  const r2 = new THREE.Mesh(ring, M.dark); r2.position.y = y + 0.08; g.add(r2); y += 0.16;
  return y;
}
// capsule or pointy nose, with the heat shield under it when it is on. Bottom at y = 0. Returns its height.
function buildCapsule(g, noseKey, shieldOn) {
  let y = 0;
  if (shieldOn) {
    const sh = new THREE.Mesh(cached('heatshield', () => new THREE.CylinderGeometry(1.33, 1.24, 0.38, 44)), M.heat);
    sh.position.y = 0.19; g.add(sh);
    y = 0.38;
  }
  if (noseKey === 'capsule') {
    const cap = new THREE.Mesh(cached('capsule', () => lathe([[1.27, 0], [1.29, 0.1], [1.2, 0.3], [0.95, 1.0], [0.64, 1.7], [0.5, 1.95], [0.48, 2.25], [0.4, 2.33], [0, 2.35]], 48)), M.white);
    cap.position.y = y; g.add(cap);
    if (!shieldOn) {
      const sh = new THREE.Mesh(cached('shield', () => new THREE.CylinderGeometry(1.3, 1.28, 0.12, 40)), M.shield);
      sh.position.y = y + 0.06; g.add(sh);
    }
    const win = new THREE.Mesh(cached('win', () => new THREE.CircleGeometry(0.2, 24)), M.glass);
    win.position.set(0, y + 1.15, 0.86); win.rotation.x = -0.42; g.add(win);
    const win2 = win.clone(); win2.position.set(0.62, y + 0.95, 0.68); win2.rotation.set(-0.3, 0.75, 0); win2.scale.setScalar(0.7); g.add(win2);
    y += 2.35;
  } else {
    const pts = []; const L = 3.5;
    for (let i = 0; i <= 16; i++) { const t = i / 16; pts.push([1.26 * Math.pow(1 - Math.pow(t, 1.9), 0.62), t * L]); }
    pts.push([0, L]);
    const cone = new THREE.Mesh(cached('pointy', () => lathe(pts, 48)), M.white);
    cone.position.y = y; g.add(cone);
    const win = new THREE.Mesh(cached('win', () => new THREE.CircleGeometry(0.2, 24)), M.glass);
    win.position.set(0, y + 1.25, 0.98); win.rotation.x = -0.35; win.scale.setScalar(0.85); g.add(win);
    const tip = new THREE.Mesh(cached('tip', () => new THREE.SphereGeometry(0.09, 12, 8)), M.dark);
    tip.position.y = y + L; g.add(tip);
    y += L;
  }
  return y;
}
// landing legs on the top stage: four struts out to wide feet level with the engine bell's tip
function buildLegs(g) {
  const strut = cached('legStrut', () => new THREE.CylinderGeometry(0.07, 0.07, 1, 8));
  const foot = cached('legFoot', () => new THREE.CylinderGeometry(0.42, 0.5, 0.12, 16));
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 2 + Math.PI / 4, c = Math.cos(a), sn = Math.sin(a);
    const top = new THREE.Vector3(c * 1.22, 2.4, sn * 1.22), ft = new THREE.Vector3(c * 2.5, 0.06, sn * 2.5);
    const mid = top.clone().add(ft).multiplyScalar(0.5), len = top.distanceTo(ft);
    const m = new THREE.Mesh(strut, M.metal); m.position.copy(mid); m.scale.y = len;
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), top.clone().sub(ft).normalize()); g.add(m);
    const brace = new THREE.Mesh(strut, M.dark); const b0 = new THREE.Vector3(c * 1.22, 1.0, sn * 1.22), b1 = mid;
    brace.position.copy(b0.clone().add(b1).multiplyScalar(0.5)); brace.scale.y = b0.distanceTo(b1);
    brace.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b1.clone().sub(b0).normalize()); g.add(brace);
    const fm = new THREE.Mesh(foot, M.dark); fm.position.copy(ft); g.add(fm);
  }
}
// a pointed fairing (the shell around a satellite or station part on the way up). Bottom at y = 0.
const fairingBand = { weather: 0x5fa8e8, relay: 0x7fd69b, telescope: 0xb79cff, module: 0xffd36a };
function buildFairing(g, kind) {
  const pts = []; const L = 5.2;
  for (let i = 0; i <= 18; i++) { const t = i / 18; pts.push([1.3 * Math.pow(1 - Math.pow(t, 2.1), 0.55), t * L]); }
  pts.push([0, L]);
  const shell = new THREE.Mesh(cached('fairing', () => lathe(pts, 48)), M.white); g.add(shell);
  const band = new THREE.Mesh(cached('fband', () => new THREE.CylinderGeometry(1.31, 1.31, 0.35, 44, 1, true)),
    new THREE.MeshStandardMaterial({ color: fairingBand[kind] || 0xe0692a, roughness: 0.5 }));
  band.position.y = 0.6; g.add(band);
  return L;
}
// cfg: { nose, tank, engine, fins, shield, stages, legs, payload }
function buildRocket(cfg) {
  while (rocketBody.children.length) rocketBody.remove(rocketBody.children[0]);
  rocketBody.position.set(0, 0, 0); rocketBody.rotation.set(0, 0, 0);
  clearDebris();
  let y = 0;
  stackG.drops = [];
  const lowers = cfg.stages === 3 ? ['heavy', 'booster'] : cfg.stages === 2 ? ['booster'] : [];
  lowers.forEach((k, i) => {
    const bg = new THREE.Group();
    const bh = buildStageModel(bg, k, k, cfg.fins && i === 0);
    // a dark ring (the interstage) hides the next engine up until this stage drops away
    const E = ENGINES[i + 1 < lowers.length ? lowers[i + 1] : cfg.engine], ih = E.bellH + 0.55;
    const inter = new THREE.Mesh(cached('inter' + E.name, () => new THREE.CylinderGeometry(1.27, 1.27, ih, 44, 1, true)), M.inter);
    inter.position.y = bh + ih / 2; bg.add(inter);
    bg.position.y = y; rocketBody.add(bg); stackG.drops.push({ g: bg, h: bh }); y += bh;
  });
  const ug = new THREE.Group();
  const uh = buildStageModel(ug, cfg.tank, cfg.engine, cfg.fins && !lowers.length);
  if (cfg.legs) buildLegs(ug);
  ug.position.y = y; rocketBody.add(ug); stackG.upper = ug; stackG.upperH = uh; y += uh;
  const cg = new THREE.Group();
  const ch = cfg.payload ? buildFairing(cg, cfg.payload) : buildCapsule(cg, cfg.nose, cfg.shield);
  cg.position.y = y; rocketBody.add(cg); stackG.caps = cg; stackG.capsH = ch; y += ch;
  rocketDims = { height: y, bellR: lowers.length ? 1.25 : ENGINES[cfg.engine].bellR, top: y };
  chute.position.y = y;
}
// after a stage drops: the stack is shorter and the rocket's base moves up
function shiftStack(h, bellR) {
  rocketBody.position.y -= h;
  rocketDims = { height: rocketDims.height - h, bellR, top: rocketDims.top - h };
  chute.position.y = rocketDims.top;
}

// pieces that fell off (spent stages), flying on their own for a while
const debris = [];
function shed(group, x, y, f, push) {
  const holder = new THREE.Group();
  group.position.set(0, 0, 0); holder.add(group); scene.add(holder);
  const dx = Math.sin(f.heading), dy = Math.cos(f.heading);
  debris.push({ g: holder, x, y, vx: f.vx - dx * push, vy: f.vy - dy * push, heading: f.heading, spin: (Math.random() < 0.5 ? -1 : 1) * (0.25 + Math.random() * 0.25), t: 0 });
  // a puff where they came apart
  for (let i = 0; i < 14; i++) {
    const a = Math.random() * Math.PI * 2;
    spawnSmoke(x + dx * 0.5, y + dy * 0.5, Math.sin(a) * 1.4, f.vx + Math.cos(a) * 4, f.vy + Math.sin(a) * 4, (Math.random() - 0.5) * 4,
      1.5 + Math.random(), 1.2, 5 + Math.random() * 3, 0.45, 0);
  }
}
function updateDebris(dt) {
  for (let i = debris.length - 1; i >= 0; i--) {
    const d = debris[i]; d.t += dt;
    const r = Math.hypot(d.x, d.y), h = r - R;
    if (d.t > 90 || h < 0) { scene.remove(d.g); debris.splice(i, 1); continue; }
    const rho = h < ATM_TOP ? 1.225 * Math.exp(-h / H_SCALE) : 0, v = Math.hypot(d.vx, d.vy);
    const g = 9.81 * R * R / (r * r * r), drag = rho * v * 0.5 * 4 / 2500;
    const steps = Math.max(1, Math.ceil(dt / 0.05)), s = dt / steps;
    for (let k = 0; k < steps; k++) { d.vx += (-g * d.x - drag * d.vx) * s; d.vy += (-g * d.y - drag * d.vy) * s; d.x += d.vx * s; d.y += d.vy * s; }
    d.heading += d.spin * dt;
    d.g.position.set(d.x, d.y, 0);
    d.g.quaternion.setFromUnitVectors(Y, tmpDir.set(Math.sin(d.heading), Math.cos(d.heading), 0));
    d.g.visible = !F || Math.hypot(d.x - F.x, d.y - F.y) < 25000;
  }
}
function clearDebris() { for (const d of debris) scene.remove(d.g); debris.length = 0; }
const tmpDir = new THREE.Vector3();

// parachute (canopy + lines), hidden until opened
const chute = new THREE.Group(); rocket.add(chute);
{
  const tex = canvasTex(256, 32, (g, w, h) => { for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#f6f2ea' : '#e8642a'; g.fillRect(i * w / 16, 0, w / 16 + 1, h); } });
  const pts = []; for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI * 0.42; pts.push(new THREE.Vector2(Math.sin(a) * 7.5, Math.cos(a) * 3.2)); }
  const canopy = new THREE.Mesh(new THREE.LatheGeometry(pts.reverse(), 16),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8, side: THREE.DoubleSide }));
  canopy.position.y = 13; chute.add(canopy);
  const lp = [];
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; lp.push(0, 0, 0, Math.sin(a) * 7.0, 13 + 3.2 * Math.cos(0.42 * Math.PI) , Math.cos(a) * 7.0); }
  const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(lp, 3));
  chute.add(new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: 0xd8d2c4, transparent: true, opacity: 0.7 })));
  chute.visible = false;
  stdMats.push(canopy.material);
}

// exhaust flame (two additive cones)
const flameMat = new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  uniforms: { uTime: { value: 0 }, uPower: { value: 0 }, uVac: { value: 0 }, uCore: { value: 1 } },
  vertexShader: /* glsl */`
    varying float vY; varying vec3 vN; varying vec3 vV;
    void main(){ vY = -position.y; vec4 mv = modelViewMatrix * vec4(position, 1.0);
      vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
  fragmentShader: /* glsl */`
    varying float vY; varying vec3 vN; varying vec3 vV;
    uniform float uTime; uniform float uPower; uniform float uVac; uniform float uCore;
    float h(float n){ return fract(sin(n) * 43758.5453); }
    void main(){
      float edge = pow(abs(dot(vN, vV)), 1.6);
      float flick = 0.85 + 0.15 * sin(uTime * 60.0 + vY * 9.0) + 0.1 * sin(uTime * 37.0 - vY * 21.0);
      float fall = pow(clamp(1.0 - vY, 0.0, 1.0), mix(1.4, 2.6, uVac));
      vec3 hot = mix(vec3(1.0, 0.95, 0.8), vec3(1.0, 0.55, 0.15), smoothstep(0.0, 0.5, vY));
      hot = mix(hot, vec3(0.55, 0.65, 1.0), uVac * 0.55 * smoothstep(0.1, 0.8, vY));
      float a = edge * fall * flick * uPower * mix(1.0, 0.55, uVac) * uCore;
      gl_FragColor = vec4(hot * a * 1.6, a);
    }`,
});
const flameGeo = new THREE.CylinderGeometry(1, 0.35, 1, 28, 6, true); flameGeo.translate(0, -0.5, 0);
const flameOuter = new THREE.Mesh(flameGeo, flameMat);
const flameCoreMat = flameMat.clone(); flameCoreMat.uniforms = THREE.UniformsUtils.clone(flameMat.uniforms); flameCoreMat.uniforms.uCore.value = 1.4;
const flameCore = new THREE.Mesh(flameGeo, flameCoreMat);
rocket.add(flameOuter, flameCore);
const engineLight = new THREE.PointLight(0xff9a4a, 0, 80, 1.6); engineLight.position.y = -3; rocket.add(engineLight);

// reentry plasma: a glowing cap on the front and a long hot tail behind, both along the way you are moving
const plasmaMat = new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  uniforms: { uTime: { value: 0 }, uP: { value: 0 } },
  vertexShader: /* glsl */`
    varying float vY; varying vec3 vN; varying vec3 vV; varying float vA;
    void main(){ vY = -position.y; vA = atan(position.z, position.x); vec4 mv = modelViewMatrix * vec4(position, 1.0);
      vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
  fragmentShader: /* glsl */`
    varying float vY; varying vec3 vN; varying vec3 vV; varying float vA;
    uniform float uTime; uniform float uP;
    void main(){
      float edge = 0.5 + 0.5 * pow(1.0 - abs(dot(vN, vV)), 1.2);
      float streak = 0.65 + 0.35 * sin(vA * 9.0 + vY * 14.0 - uTime * 40.0) * sin(vA * 5.0 - uTime * 23.0);
      float fall = pow(clamp(1.0 - vY, 0.0, 1.0), 1.7);
      vec3 c = mix(vec3(1.0, 0.92, 0.75), vec3(1.0, 0.36, 0.12), smoothstep(0.0, 0.45, vY));
      c = mix(c, vec3(0.95, 0.3, 0.55), smoothstep(0.45, 1.0, vY) * 0.6);
      float a = edge * fall * streak * uP;
      gl_FragColor = vec4(c * a * 2.2, 1.0);   // additive: the colour itself is the light
    }`,
});
const plasma = new THREE.Group(); scene.add(plasma);
const plasmaTail = new THREE.Mesh(new THREE.CylinderGeometry(1, 0.55, 1, 32, 8, true).translate(0, -0.5, 0), plasmaMat);
const plasmaBow = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 14, 0, Math.PI * 2, 0, Math.PI * 0.5), plasmaMat);
plasma.add(plasmaTail, plasmaBow); plasma.visible = false;

// ---------------------------------------------------------------- launch pad
const pad = new THREE.Group(); scene.add(pad);
{
  const slab = new THREE.Mesh(new THREE.CylinderGeometry(SITE_R, SITE_R + 2.5, PAD_H + 0.6, 40), M.concrete);
  slab.position.y = (PAD_H - 0.6) / 2 - 0.0; pad.add(slab);
  const hole = new THREE.Mesh(new THREE.CircleGeometry(2.0, 24), M.trench); hole.rotation.x = -Math.PI / 2; hole.position.y = PAD_H + 0.01; pad.add(hole);
  // launch tower truss (one instanced draw)
  const beam = new THREE.BoxGeometry(1, 1, 1);
  const beams = [];
  const tx = -5.2, tz = -1.0, w = 2.2, H = 26;
  const post = (x, z) => beams.push({ p: [x, PAD_H + H / 2, z], s: [0.22, H, 0.22], r: 0 });
  post(tx - w / 2, tz - w / 2); post(tx + w / 2, tz - w / 2); post(tx - w / 2, tz + w / 2); post(tx + w / 2, tz + w / 2);
  for (let yy = PAD_H + 2; yy < PAD_H + H; yy += 2.6) {
    beams.push({ p: [tx, yy, tz - w / 2], s: [w, 0.14, 0.14], r: 0 }, { p: [tx, yy, tz + w / 2], s: [w, 0.14, 0.14], r: 0 });
    beams.push({ p: [tx - w / 2, yy, tz], s: [0.14, 0.14, w], r: 0 }, { p: [tx + w / 2, yy, tz], s: [0.14, 0.14, w], r: 0 });
    beams.push({ p: [tx, yy + 1.3, tz + w / 2], s: [Math.hypot(w, 2.6), 0.1, 0.1], r: Math.atan2(2.6, w) });
  }
  for (const [yy, len] of [[PAD_H + 7, 3.4], [PAD_H + 13, 3.4]]) beams.push({ p: [tx + w / 2 + len / 2, yy, tz + 0.6], s: [len, 0.35, 0.6], r: 0 });
  const inst = new THREE.InstancedMesh(beam, M.steel, beams.length);
  const mtx = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  beams.forEach((bm, i) => { e.set(0, 0, bm.r); q.setFromEuler(e); mtx.compose(new THREE.Vector3(...bm.p), q, new THREE.Vector3(...bm.s)); inst.setMatrixAt(i, mtx); });
  pad.add(inst);
  const light = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 16, 8), M.metal);
  light.position.set(10, PAD_H + 8, -6); pad.add(light);
  const l2 = light.clone(); l2.position.set(-11, PAD_H + 8, 7); pad.add(l2);
  pad.position.set(0, R, 0);
}

// ---------------------------------------------------------------- the Moon and the planet far away, and things in orbit
// Far things are drawn at a fixed distance in the right direction and shrunk to keep the right size on screen
// (the camera only sees 40 km). Near the Moon, the sky shader draws the Moon as the ground instead.
const FAR = 30000;
const moonTex = canvasTex(1024, 512, (g, w, h) => {
  g.fillStyle = '#8e8a84'; g.fillRect(0, 0, w, h);
  let sd = 3; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 14; i++) {    // dark "seas" of old lava
    const x = rnd() * w, y = h * (0.25 + rnd() * 0.5), r = 40 + rnd() * 120;
    const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(70,68,66,.55)'); gr.addColorStop(1, 'rgba(70,68,66,0)');
    g.fillStyle = gr; g.beginPath(); g.ellipse(x, y, r * 1.3, r, 0, 0, Math.PI * 2); g.fill();
  }
  for (let i = 0; i < 420; i++) {   // craters: dark bowl, bright rim
    const x = rnd() * w, y = rnd() * h, r = Math.pow(rnd(), 3) * 26 + 1.5;
    g.fillStyle = 'rgba(40,38,36,.32)'; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
    g.strokeStyle = 'rgba(235,232,225,.35)'; g.lineWidth = Math.max(1, r * 0.22); g.beginPath(); g.arc(x - r * 0.12, y - r * 0.12, r, 0, Math.PI * 2); g.stroke();
  }
});
const farMat = new THREE.ShaderMaterial({
  uniforms: { map: { value: moonTex }, uSun: { value: SUN }, uGlow: { value: 0 } },
  vertexShader: 'varying vec3 vN; varying vec2 vUv; void main(){ vUv = uv; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform sampler2D map; uniform vec3 uSun; varying vec3 vN; varying vec2 vUv;
    void main(){ vec3 c = texture2D(map, vUv).rgb; c = pow(c, vec3(2.2)); float l = max(dot(normalize(vN), uSun), 0.0);
      vec3 col = c * (l * 2.2 + 0.06); col = 1.0 - exp(-col * 1.4); gl_FragColor = vec4(pow(col, vec3(1.0 / 2.2)), 1.0); }`,
});
const moonGeo = new THREE.SphereGeometry(1, 64, 32); moonGeo.rotateX(Math.PI / 2);   // poles along z: it turns in the flight plane
const moonFar = new THREE.Mesh(moonGeo, farMat); moonFar.frustumCulled = false; moonFar.renderOrder = -900; scene.add(moonFar);
let planetFar = null;     // a picture of the planet seen from far away (made once the map's planet picture is ready)
function ensurePlanetFar() {
  if (planetFar || !planetImg) return;
  const t = new THREE.CanvasTexture(planetImg); t.colorSpace = THREE.SRGBColorSpace;
  planetFar = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthWrite: false, transparent: true }));
  planetFar.renderOrder = -900; planetFar.frustumCulled = false; scene.add(planetFar);
}
// is a ball (centre c, radius r) between the camera and a far point in direction dir at distance D?
function blocked(cam, dir, D, cx, cy, cz, r) {
  const ox = cam.x - cx, oy = cam.y - cy, oz = cam.z - cz;
  const b = ox * dir.x + oy * dir.y + oz * dir.z, c = ox * ox + oy * oy + oz * oz - r * r, disc = b * b - c;
  if (disc < 0) return false; const t = -b - Math.sqrt(disc); return t > 0 && t < D;
}
const tmpFar = new THREE.Vector3();
function placeFar(obj, cx, cy, radius, hideIf) {
  tmpFar.set(cx - camera.position.x, cy - camera.position.y, -camera.position.z);
  const D = tmpFar.length(); tmpFar.divideScalar(D);
  const k = Math.min(D, FAR) / D;
  obj.position.copy(camera.position).addScaledVector(tmpFar, D * k);
  obj.scale.setScalar(radius * k * (obj.isSprite ? 2.08 : 1));
  obj.visible = !hideIf(tmpFar, D);
}

// satellites and the station (simple, real-looking shapes) - built when needed, placed from their saved orbits
const foilTex = canvasTex(128, 128, (g, w, h) => {
  g.fillStyle = '#c9962e'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(${Math.random() < 0.5 ? '255,226,140' : '120,80,20'},.25)`; g.fillRect(Math.random() * w, Math.random() * h, 8 + Math.random() * 30, 3 + Math.random() * 10); }
});
const cellTex = canvasTex(128, 64, (g, w, h) => {
  g.fillStyle = '#122648'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(160,190,240,.55)'; g.lineWidth = 1.5;
  for (let x = 0; x <= w; x += 16) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
  for (let y = 0; y <= h; y += 16) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
});
const SM = {
  foil: new THREE.MeshStandardMaterial({ map: foilTex, roughness: 0.35, metalness: 0.8 }),
  cell: new THREE.MeshStandardMaterial({ map: cellTex, roughness: 0.3, metalness: 0.4, side: THREE.DoubleSide }),
  hull: new THREE.MeshStandardMaterial({ color: 0xe9e6df, roughness: 0.55, metalness: 0.1 }),
  ring: new THREE.MeshStandardMaterial({ color: 0x8c9096, roughness: 0.4, metalness: 0.8 }),
  dish: new THREE.MeshStandardMaterial({ color: 0xf2f0ea, roughness: 0.35, metalness: 0.2, side: THREE.DoubleSide }),
};
stdMats.push(...Object.values(SM));
function panel(w, h) { const m = new THREE.Mesh(cached('panel' + w + 'x' + h, () => new THREE.BoxGeometry(w, 0.05, h)), SM.cell); return m; }
function buildSat(kind) {
  const g = new THREE.Group();
  const bus = new THREE.Mesh(cached('bus', () => new THREE.BoxGeometry(1.3, 1.3, 1.3)), SM.foil); g.add(bus);
  for (const s of [-1, 1]) { const p = panel(3.6, 1.1); p.position.x = s * 2.55; g.add(p);
    const arm = new THREE.Mesh(cached('arm', () => new THREE.CylinderGeometry(0.04, 0.04, 0.9, 6)), SM.ring); arm.rotation.z = Math.PI / 2; arm.position.x = s * 0.95; g.add(arm); }
  if (kind === 'relay') {
    const pts = []; for (let i = 0; i <= 10; i++) { const r = i / 10 * 1.3; pts.push([r, r * r * 0.25]); }
    const dish = new THREE.Mesh(cached('dish', () => lathe(pts, 32)), SM.dish); dish.position.y = 0.75; g.add(dish);
    const feed = new THREE.Mesh(cached('feed', () => new THREE.CylinderGeometry(0.03, 0.03, 0.9, 6)), SM.ring); feed.position.y = 1.1; g.add(feed);
    const dish2 = dish.clone(); dish2.scale.setScalar(0.45); dish2.position.y = -0.75; dish2.rotation.x = Math.PI; g.add(dish2);
  } else if (kind === 'weather') {
    const cam = new THREE.Mesh(cached('wcam', () => new THREE.CylinderGeometry(0.32, 0.4, 0.7, 20)), SM.ring); cam.position.y = -0.95; g.add(cam);
    const lens = new THREE.Mesh(cached('wlens', () => new THREE.CircleGeometry(0.28, 20)), M.glass); lens.rotation.x = Math.PI / 2; lens.position.y = -1.31; g.add(lens);
    const ant = new THREE.Mesh(cached('want', () => new THREE.CylinderGeometry(0.03, 0.03, 1.2, 6)), SM.ring); ant.position.set(0.4, 1.2, 0.4); g.add(ant);
  } else if (kind === 'telescope') {
    const tube = new THREE.Mesh(cached('ttube', () => new THREE.CylinderGeometry(0.85, 0.85, 4.2, 28, 1, true)), SM.hull); tube.position.y = 2.6; g.add(tube);
    const mir = new THREE.Mesh(cached('tmir', () => new THREE.CircleGeometry(0.8, 28)), M.glass); mir.rotation.x = -Math.PI / 2; mir.position.y = 0.66; g.add(mir);
    const lid = new THREE.Mesh(cached('tlid', () => new THREE.CircleGeometry(0.86, 28)), SM.hull); lid.position.set(0, 4.75, -0.8); lid.rotation.x = -0.4; g.add(lid);
  }
  return g;
}
function buildModule(kind) {
  const g = new THREE.Group();
  const body = (len, r) => { const c = new THREE.Mesh(cached('mod' + len + '_' + r, () => new THREE.CylinderGeometry(r, r, len, 32)), SM.hull); c.rotation.z = Math.PI / 2; return c; };
  const ringAt = (x, r) => { const m = new THREE.Mesh(cached('mring' + r, () => new THREE.CylinderGeometry(r + 0.08, r + 0.08, 0.3, 32)), SM.ring); m.rotation.z = Math.PI / 2; m.position.x = x; return m; };
  if (kind === 'solar') {
    const truss = new THREE.Mesh(cached('truss', () => new THREE.BoxGeometry(6, 0.5, 0.5)), SM.ring); g.add(truss);
    for (const s of [-1, 1]) for (const z of [-1, 1]) { const p = panel(2.6, 9); p.position.set(s * 1.6, 0, z * 5.2); g.add(p); }
  } else if (kind === 'dock') {
    const hub = new THREE.Mesh(cached('hub', () => new THREE.SphereGeometry(1.5, 24, 16)), SM.hull); g.add(hub);
    for (const a of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) { const port = ringAt(0, 0.7); port.rotation.set(0, a, Math.PI / 2); port.position.set(Math.cos(a) * 1.6, 0, Math.sin(a) * 1.6); g.add(port); }
  } else {
    const len = kind === 'hab' ? 7 : 6, r = kind === 'hab' ? 2.1 : 1.6;
    g.add(body(len, r), ringAt(-len / 2, r), ringAt(len / 2, r));
    if (kind === 'lab') for (let i = -1; i <= 1; i++) { const w = new THREE.Mesh(cached('win', () => new THREE.CircleGeometry(0.2, 24)), M.glass); w.position.set(i * 1.4, 0, r + 0.01); g.add(w); }
    if (kind === 'core') { const rad = new THREE.Mesh(cached('radiator', () => new THREE.BoxGeometry(3, 0.06, 1.6)), SM.dish); rad.position.set(0, r + 0.9, 0); g.add(rad); }
  }
  return g;
}
// where each station part sits: along a line, with solar wings and hubs off to the sides
const MOD_SLOT = [[0, 0, 0], [-6.2, 0, 0], [6.6, 0, 0], [-13, 0, 0], [0, 0, -5], [13.6, 0, 0], [-19.5, 0, 0], [20.2, 0, 0], [0, 0, 5], [-26, 0, 0]];
function buildStation(mods) {
  const g = new THREE.Group();
  mods.forEach((k, i) => { const m = buildModule(k); const sl = MOD_SLOT[i % MOD_SLOT.length]; m.position.set(sl[0] + Math.floor(i / MOD_SLOT.length) * 40, sl[1], sl[2]); if (sl[2]) m.rotation.y = Math.PI / 2; g.add(m); });
  return g;
}
// a flag with the player's name
function flagTexture(name) {
  return canvasTex(256, 160, (g, w, h) => {
    g.fillStyle = '#f07a2e'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#fff8ec'; g.fillRect(0, h * 0.62, w, h * 0.38);
    g.beginPath(); g.arc(w * 0.22, h * 0.32, h * 0.18, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#16233b'; g.font = `800 ${Math.min(46, 360 / Math.max(4, name.length))}px "Bricolage Grotesque","Trebuchet MS",sans-serif`;
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(name, w * 0.5, h * 0.81);
  });
}
function buildFlag(name) {
  const g = new THREE.Group(); g.scale.setScalar(1.5);
  const pole = new THREE.Mesh(cached('pole', () => new THREE.CylinderGeometry(0.04, 0.04, 3.2, 8)), SM.ring); pole.position.y = 1.6; g.add(pole);
  const cloth = new THREE.Mesh(cached('cloth', () => new THREE.PlaneGeometry(1.6, 1.0)), new THREE.MeshStandardMaterial({ map: flagTexture(name || 'Explorer'), side: THREE.DoubleSide, roughness: 0.8 }));
  cloth.position.set(0.82, 2.65, 0); g.add(cloth);
  return g;
}
const orbiters = new THREE.Group(); scene.add(orbiters);
const live = { sats: new Map(), station: null, stationN: -1, flags: new Map(), released: null };
function worldT() { return F ? F.T0 + F.t : save.worldT; }
function updateOrbiters() {
  const T = worldT(), near = 60000;
  const at = F && mode !== 'hangar' ? [F.x, F.y] : [0, R];
  save.sats.forEach((s, i) => {
    const p = kepAt(s.kep, T), d = Math.hypot(p.x - at[0], p.y - at[1]);
    let o = live.sats.get(s);
    if (d < near) {
      if (!o) { o = buildSat(s.kind); orbiters.add(o); live.sats.set(s, o); }
      o.visible = true; o.position.set(p.x, p.y, 0);
      o.quaternion.setFromUnitVectors(Y, tmpDir.set(p.x, p.y, 0).normalize());
      o.rotateY(i * 0.7 + T * 0.01);
    } else if (o) o.visible = false;
  });
  const st = save.station;
  if (st) {
    const p = kepAt(st.kep, T), d = Math.hypot(p.x - at[0], p.y - at[1]);
    if (d < near) {
      if (!live.station || live.stationN !== st.modules.length) { if (live.station) orbiters.remove(live.station); live.station = buildStation(st.modules); live.stationN = st.modules.length; orbiters.add(live.station); }
      live.station.visible = true; live.station.position.set(p.x, p.y, 0);
      live.station.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), tmpDir.set(p.vx, p.vy, 0).normalize());
    } else if (live.station) live.station.visible = false;
  }
  const mp = moonPos(T), ma = moonAngle(T);
  save.flags.forEach((fl) => {
    const a = ma + fl.a, x = mp[0] + Math.cos(a) * MOON_R, y = mp[1] + Math.sin(a) * MOON_R;
    const d = Math.hypot(x - at[0], y - at[1]);
    let o = live.flags.get(fl);
    if (d < 4000) {
      if (!o) { o = buildFlag(fl.name); orbiters.add(o); live.flags.set(fl, o); }
      o.visible = true; o.position.set(x, y, fl.z || 6);
      o.quaternion.setFromUnitVectors(Y, tmpDir.set(Math.cos(a), Math.sin(a), 0));
    } else if (o) o.visible = false;
  });
}

// ---------------------------------------------------------------- billboards (smoke + cloud puffs)
function makeBillboards(max, colors) {
  const base = new THREE.PlaneGeometry(1, 1);
  const g = new THREE.InstancedBufferGeometry();
  g.index = base.index; g.setAttribute('position', base.getAttribute('position'));
  const off = new THREE.InstancedBufferAttribute(new Float32Array(max * 3), 3); off.setUsage(THREE.DynamicDrawUsage);
  const dat = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4); dat.setUsage(THREE.DynamicDrawUsage);
  g.setAttribute('iOff', off); g.setAttribute('iDat', dat); g.instanceCount = 0;
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { uLit: { value: new THREE.Color(colors.lit) }, uShade: { value: new THREE.Color(colors.shade) },
      uGlow: { value: new THREE.Color(1.0, 0.55, 0.2) }, uSun2: { value: new THREE.Vector2(0, 1) }, uNear: { value: colors.near } },
    vertexShader: /* glsl */`
      attribute vec3 iOff; attribute vec4 iDat; uniform float uNear;
      varying vec2 vUv; varying vec4 vD; varying float vFade;
      void main(){ vUv = position.xy; vD = iDat;
        vec4 mv = modelViewMatrix * vec4(iOff, 1.0);
        float a = iDat.z * 6.2831; mat2 rot = mat2(cos(a), -sin(a), sin(a), cos(a));
        mv.xy += rot * position.xy * iDat.x;
        vFade = smoothstep(uNear * 0.2, uNear, -mv.z);
        gl_Position = projectionMatrix * mv; }`,
    fragmentShader: /* glsl */`
      varying vec2 vUv; varying vec4 vD; varying float vFade;
      uniform vec3 uLit; uniform vec3 uShade; uniform vec3 uGlow; uniform vec2 uSun2;
      float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
        return mix(mix(h2(i), h2(i+vec2(1,0)), f.x), mix(h2(i+vec2(0,1)), h2(i+vec2(1,1)), f.x), f.y); }
      void main(){
        float r = length(vUv) * 2.0; if (r > 1.0) discard;
        float n = n2(vUv * 4.0 + vD.z * 17.0) * 0.6 + n2(vUv * 9.0 - vD.z * 9.0) * 0.4;
        float a = smoothstep(1.0, 0.25, r + (n - 0.5) * 0.55) * vD.y * vFade;
        float l = clamp(0.62 + 0.45 * dot(vUv * 2.0, uSun2) + (n - 0.5) * 0.3, 0.0, 1.0);
        vec3 c = mix(uShade, uLit, l) + uGlow * vD.w;
        gl_FragColor = vec4(c, a);
      }`,
  });
  const mesh = new THREE.Mesh(g, mat); mesh.frustumCulled = false;
  return { mesh, off, dat, g, mat, max };
}

// smoke: positions kept in doubles here; drawn relative to an anchor near the rocket
const smoke = makeBillboards(420, { lit: 0xf3efe8, shade: 0x8d8a86, near: 4 });
smoke.mesh.renderOrder = 2; scene.add(smoke.mesh);
const parts = []; // {x,y,z,vx,vy,vz,age,life,s0,s1,a,warm,seed}
function spawnSmoke(x, y, z, vx, vy, vz, life, s0, s1, a, warm) {
  if (parts.length >= smoke.max) parts.shift();
  parts.push({ x, y, z, vx, vy, vz, age: 0, life, s0, s1, a, warm, seed: Math.random() });
}

// cloud puffs around the launch column, so the rocket really flies through the cloud band
const puffs = makeBillboards(70, { lit: 0xffffff, shade: 0xb4bfcc, near: 60 });
puffs.mesh.renderOrder = 1; scene.add(puffs.mesh);
const puffList = [];
{
  let s = 7;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 70; i++) {
    const alt = 1950 + rnd() * 700, x = (rnd() - 0.5) * 1400, z = -40 - rnd() * 700 + (i < 18 ? 700 * rnd() : 0);
    puffList.push({ x, y: R + alt, z: Math.min(z, 260), size: 90 + rnd() * 200, seed: rnd() });
  }
}

// ---------------------------------------------------------------- sound (made in code, no files)
const sound = {
  ctx: null, eng: null, engGain: null, filt: null, master: null,
  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    try {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      const ctx = this.ctx = new AC();
      this.master = ctx.createGain(); this.master.gain.value = save.sound ? 0.8 : 0; this.master.connect(ctx.destination);
      const len = ctx.sampleRate * 2, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
      let last = 0; for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; }
      this.noise = buf;
      const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
      this.filt = ctx.createBiquadFilter(); this.filt.type = 'lowpass'; this.filt.frequency.value = 500;
      this.engGain = ctx.createGain(); this.engGain.gain.value = 0;
      src.connect(this.filt).connect(this.engGain).connect(this.master); src.start();
    } catch (e) { this.ctx = null; }
  },
  setMuted(m) { if (this.master) this.master.gain.setTargetAtTime(m ? 0 : 0.8, this.ctx.currentTime, 0.05); },
  engine(level, air) {
    if (!this.ctx) return; const t = this.ctx.currentTime;
    const v = level * (0.12 + 0.88 * Math.min(1, air * 1.4 + 0.05));
    this.engGain.gain.setTargetAtTime(v * 0.9, t, 0.08);
    this.filt.frequency.setTargetAtTime(220 + 700 * level * (0.3 + 0.7 * air), t, 0.2);
  },
  burst(dur, freq, vol, when = 0) {
    if (!this.ctx) return; const ctx = this.ctx, t = ctx.currentTime + when;
    const s = ctx.createBufferSource(); s.buffer = this.noise;
    const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = freq;
    const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.02); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    s.connect(f).connect(g).connect(this.master); s.start(t, Math.random()); s.stop(t + dur + 0.05);
  },
  cough() { this.burst(0.25, 700, 0.9, 0); this.burst(0.2, 600, 0.6, 0.32); this.burst(0.35, 420, 0.45, 0.62); },
  thud() { this.burst(0.8, 260, 1.2); },
  chime(up = true) {
    if (!this.ctx) return; const ctx = this.ctx; const notes = up ? [523.25, 659.25, 783.99, 1046.5] : [392, 523.25];
    notes.forEach((fq, i) => { const t = ctx.currentTime + i * 0.12; const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = fq;
      const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.22, t + 0.02); g.gain.exponentialRampToValueAtTime(0.001, t + 0.9);
      o.connect(g).connect(this.master); o.start(t); o.stop(t + 1); });
  },
};

// ---------------------------------------------------------------- game state
let mode = 'hangar';          // hangar | flight | paused (a card over a flight that goes on) | result
let F = null;                 // current flight
let lean = 0;                 // slider -1..1
let simAcc = 0, simSpeed = 1, clock = 0, hangarT = 0;
const camPos = new THREE.Vector3(), camTarget = new THREE.Vector3();
let camSmooth = null;

function cfgFins() { return !!(save.unlocked.fins && save.config.fins); }
function cfgShield() { return !!(save.unlocked.shield && save.config.shield); }
function cfgStages() { const n = save.config.stages; return n === 3 && save.unlocked.stage3 ? 3 : (n >= 2 && save.unlocked.stages ? 2 : 1); }
function cfgDiy() { return !!(save.diy && save.reached.orbit); }
function cfgLegs() { return !!(save.unlocked.legs && save.config.legs); }
function cfgPayload() { return PAYLOADS[save.config.nose] && save.unlocked[save.config.nose] ? save.config.nose : null; }
function flightCfg() {
  const c = save.config, diy = cfgDiy(), pl = cfgPayload();
  return { nose: pl ? 'capsule' : c.nose, tank: c.tank, engine: c.engine, fins: cfgFins(), shield: cfgShield() && !pl, stages: cfgStages(),
    legs: cfgLegs() && !pl, payload: pl, coastAssist: !!save.unlocked.stages && !diy, diy, T0: save.worldT };
}
function newFlight() {
  const f = physicsFlight(flightCfg());
  Object.assign(f, { newGoals: [], endIn: -1, track: [], exploded: false, dropAuto: -1, burnPressed: false, sputter: 0, hint: '', said: new Set(),
    tip: 0, flagDone: false, released: null, docked: false, predT: 0, pred: null });
  return f;
}
const MOON_GOALS = ['moonfly', 'moonland', 'moonhome'];
function goalIs(...ids) { const g = currentGoal(); return !!g && ids.includes(g.id); }
function vRadial(f) { return (f.vx * f.x + f.vy * f.y) / Math.hypot(f.x, f.y); }

function explode(f, hot) {
  f.exploded = true; sound.thud();
  rocket.visible = false; plasma.visible = false;
  const ux = f.x / Math.hypot(f.x, f.y), uy = f.y / Math.hypot(f.x, f.y);
  for (let i = 0; i < 70; i++) {
    const a = Math.random() * Math.PI * 2, sp = 4 + Math.random() * 14, up = 3 + Math.random() * 12;
    const vx0 = hot ? f.vx * 0.4 : 0, vy0 = hot ? f.vy * 0.4 : 0;
    spawnSmoke(f.x + ux * 3, f.y + uy * 3, (Math.random() - 0.5) * 4,
      vx0 + Math.cos(a) * sp * uy + ux * up, vy0 - Math.cos(a) * sp * ux + uy * up, Math.sin(a) * sp,
      3 + Math.random() * 3, 3 + Math.random() * 3, 12 + Math.random() * 10, 0.8, hot ? 2.2 : (i < 30 ? 1.2 : 0.3));
  }
}

// ---------------------------------------------------------------- flight events (from physics, goals, results)
function handleEvents(f) {
  for (const e of f.events) {
    if (e === 'stageEmpty') {
      f.sputter = 0.9; sound.cough(); f.dropAuto = f.diy ? -1 : 5;
      say(f, 'stage1', f.diy ? 'Bottom tank empty! Tap Drop stage.' : 'Bottom tank empty! Tap Drop stage, or it drops by itself.', 'now', { urgent: true, must: f.diy });
    }
    else if (e === 'burnout') {
      f.sputter = 0.9; sound.cough();
      say(f, 'fuel1', 'Out of fuel! The engine stops, but the rocket keeps moving.', 'now', { urgent: true });
      if (vRadial(f) > 40 && !inOrbit(f)) say(f, 'fuel2', 'Why still going up? It is still fast. Gravity slows it bit by bit, like a ball thrown up.', 'why', { valid: g => vRadial(g) > 0 });
    }
    else if (e === 'coast') {
      sound.chime(false);
      say(f, 'coast1', 'The top of your path reaches space now. The engine rests to save fuel.', 'now', { urgent: true, must: true });
      say(f, 'coast2', 'Why rest? You keep flying up on your speed. The fuel waits for the big push at the top.', 'why');
    }
    else if (e === 'orbitCut') { sound.burst(0.3, 500, 0.3); say(f, 'orbit1', 'The engine stopped by itself: you are fast enough to go all the way around!', 'now', { urgent: true }); }
    else if (e === 'retroDone') {
      if (f.capsuleOnly) say(f, 'home7', 'Slow enough! Now the capsule drops into the air.', 'now', { urgent: true });
      else { doSeparate(); say(f, 'home3', 'Slow enough! The empty tank lets go. Only the capsule comes home.', 'now', { urgent: true }); }
    }
    else if (e === 'packWait') say(f, 'pack2', 'Waiting for the top of your path. A small push up there does the most.', 'now', { urgent: true, valid: g => g.packWait });
    else if (e === 'packFire') { sound.burst(0.3, 700, 0.3); say(f, 'pack3', 'Come-home rockets firing! They push backward to slow the capsule down.', 'now', { urgent: true }); }
    else if (e === 'retroNoFuel') { say(f, 'home4', 'Out of fuel! Not enough to slow down, so you keep going around.', 'now', { urgent: true, must: true }); }
    else if (e === 'toasty') { f.endIn = 2.4; explode(f, true); }
    else if (e === 'landed') {
      f.endIn = 1.4; sound.burst(0.3, 300, 0.4); say(f, 'land1', 'Touchdown! Slow enough for a soft landing.', 'now', { urgent: true });
      for (const id of goalsOnLanding(save, f)) reachGoal(f, G[id]);
    }
    else if (e === 'crash') { f.endIn = 2.0; explode(f, false); }
    else if (e === 'tipped') { f.endIn = 3.0; sound.thud(); f.tiltSide = wrapA(f.heading - Math.atan2(bodyRel(f).rx, bodyRel(f).ry)) >= 0 ? 1 : -1; }
    else if (e === 'soiIn') {
      sound.chime(false);
      say(f, 'soi1', 'You are in the Moon\'s pull now!', 'now', { urgent: true });
      say(f, 'soi2', 'Why only now? The Moon is much smaller than your planet, so its pull only wins when you are close.', 'why');
    }
    else if (e === 'soiOut') { if (f.moonVisited) say(f, 'soi3', 'Out of the Moon\'s pull. Your planet pulls you again.', 'now', { valid: g => !g.inMoon }); }
    else if (e === 'flyby') {
      if (!f.moonLanded) say(f, 'fly1', 'Closest to the Moon! Its pull bends your path around it.', 'now', { urgent: true });
      if (!save.reached.moonfly) reachGoal(f, G.moonfly);
    }
    else if (e === 'moonLanded') {
      sound.burst(0.4, 260, 0.5);
      say(f, 'land6', 'Touchdown on the Moon! You are standing on another world.', 'now', { urgent: true, must: true });
      say(f, 'lowg', 'Why so floaty? The Moon is small, so its gravity pulls only a sixth as hard as your planet.', 'why');
      if (!save.reached.moonfly && save.reached.home) reachGoal(f, G.moonfly, true);
      if (!save.reached.moonland && save.reached.moonfly) { reachGoal(f, G.moonland, true); showMoonCard(f); }
    }
    else if (e === 'moonLiftoff') say(f, 'leave0', 'Lifting off from the Moon! Low gravity makes it easy to climb.', 'now', { urgent: true });
    else if (e.startsWith('ap:')) apSaid(f, e.slice(3));
    else if (e.startsWith('apDone:')) apDoneSaid(f, e.slice(7));
  }
  f.events.length = 0;
}
function checkGoals(f) {
  for (const g of GOALS) {
    if (g.alt == null || save.reached[g.id] || f.newGoals.includes(g)) continue;
    if (f.maxAlt >= g.alt) reachGoal(f, g);
  }
  if (f.outcome) return;
  if (!f.engineOn && !f.coasting && !f.inMoon && Math.hypot(f.x, f.y) > MOON_A * 1.6 && orbitInfo(f).escape) { f.outcome = 'escape'; f.endIn = 2.5; return; }
  if (!f.wasOrbit && !f.engineOn && !f.retro && !f.inMoon && inOrbit(f)) {
    f.wasOrbit = true;
    if (!save.reached.orbit) { reachGoal(f, G.orbit, true); showOrbitCard(f); }
    else {
      say(f, 'orbit2', 'Orbit! You are falling, but so fast sideways that you keep missing the ground.', 'now', { urgent: true });
      orbitNextToast(f);     // been around before: say right away what the goal is now, and which button does it
    }
    say(f, 'orbit3', 'Why does it keep going around? There is no air up here to slow it down.', 'why', { valid: inOrbit });
    if (fuelLeft(f) <= 0 && !f.payloadKind) say(f, canUsePack(f) ? 'home6' : 'home5', canUsePack(f) ? 'The tank is empty, but the capsule has small come-home rockets. Tap Come home.' : 'No fuel left to come home. Tap X when you are done.', 'tip', { must: true, valid: inOrbit });
  }
}
// in orbit again with the orbit goal already done: a short note with the goal now and the button that does it
function orbitNextToast(f) {
  const g = currentGoal();
  if (!g || f.payloadKind || f.noCapsule) return;
  const canGo = fuelLeft(f) > 0;
  if (g.id === 'home') toast('Orbit! Next: come home safe', canUsePack(f) || canGo ? (f.diy && canGo ? 'Point backward and tap Burn to slow down.' : 'Tap Come home when you are ready.') : 'No fuel left this time.');
  else if (MOON_GOALS.includes(g.id)) toast(`Orbit! Next: ${g.title}`, !canGo ? 'Out of fuel this time: the tall tank and big engine keep more.' : f.diy ? 'Open the map: burn when the Moon reaches the ghost Moon.' : 'Tap To the Moon.');
}
function reachGoal(f, g, quiet) {
  f.newGoals.push(g);
  reachGoalIn(save, g.id);
  writeSave();
  sound.chime(true);
  if (!quiet) toast(g.done, g.unlockText);
  setGoalText();
  ui.progGoal.style.backgroundImage = progIcon();
  ui.prog.hidden = !progGoal();
}
function progGoal() { const g = currentGoal(); return !!g && ['clouds', 'space', 'orbit'].includes(g.id); }

function finishFlight() {
  const f = F; if (!f) return;
  mode = 'result'; guideClear();
  save.flights++; save.best = Math.max(save.best, Math.min(f.maxAlt, 1e9)); save.worldT = f.T0 + f.t; writeSave();
  showResult(f);
}

const ART = {
  cloud: '<svg viewBox="0 0 120 80"><defs><linearGradient id="cg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#cfd9e6"/></linearGradient></defs><path d="M30 66c-12 0-20-8-20-18s8-18 19-18c3-12 13-20 26-20 14 0 25 9 27 22 11 0 20 8 20 17s-8 17-19 17z" fill="url(#cg)"/><path d="M60 52 l6 -22 l6 22z" fill="#f07a2e"/></svg>',
  space: '<svg viewBox="0 0 120 90"><circle cx="60" cy="120" r="70" fill="#3d6fb6"/><circle cx="60" cy="120" r="74" fill="none" stroke="#8fc0ff" stroke-opacity=".5" stroke-width="4"/><circle cx="20" cy="18" r="2" fill="#fff"/><circle cx="96" cy="12" r="2.5" fill="#fff"/><circle cx="104" cy="40" r="1.6" fill="#fff"/><circle cx="34" cy="40" r="1.4" fill="#fff"/><path d="M60 10l7 18 19 2-15 12 5 19-16-10-16 10 5-19-15-12 19-2z" fill="#ffd36a"/></svg>',
  orbit: '<svg viewBox="0 0 120 90"><defs><radialGradient id="og" cx=".35" cy=".35"><stop offset="0" stop-color="#6aa2e6"/><stop offset="1" stop-color="#1d3d6e"/></radialGradient></defs><circle cx="60" cy="45" r="24" fill="url(#og)"/><path d="M48 30c6-4 14-3 18 2-4 3-11 4-18-2z" fill="#4e7d3e"/><ellipse cx="60" cy="45" rx="48" ry="34" fill="none" stroke="#7fd69b" stroke-width="3.5"/><path d="M104 36l4 9-9-2z" fill="#7fd69b"/><circle cx="12" cy="45" r="5" fill="#fff"/></svg>',
  chute: '<svg viewBox="0 0 120 90"><path d="M20 40a40 30 0 0 1 80 0z" fill="#e8642a"/><path d="M40 40a20 30 0 0 1 40 0z" fill="#f6f2ea"/><path d="M20 40l36 36M100 40l-36 36M60 40v34" stroke="#d8d2c4" stroke-width="1.5"/><rect x="52" y="72" width="16" height="12" rx="3" fill="#f1efe9"/></svg>',
  puff: '<svg viewBox="0 0 120 90"><circle cx="45" cy="52" r="20" fill="#9a958e"/><circle cx="70" cy="46" r="24" fill="#b9b4ac"/><circle cx="58" cy="62" r="18" fill="#d8d3cb"/><circle cx="84" cy="62" r="13" fill="#a7a29a"/><path d="M28 70l-10 8M96 70l10 8M60 22v-10" stroke="#f0b53a" stroke-width="4" stroke-linecap="round"/></svg>',
  heavy: '<svg viewBox="0 0 120 90"><rect x="30" y="64" width="60" height="10" rx="3" fill="#8d8a83"/><rect x="50" y="18" width="20" height="44" rx="4" fill="#f1efe9"/><path d="M50 18l10-12 10 12z" fill="#f1efe9"/><path d="M38 80q22-14 44 0" stroke="#f0b53a" stroke-width="4" fill="none" stroke-linecap="round"/></svg>',
  toasty: '<svg viewBox="0 0 120 90"><path d="M42 18q-6 8 0 14t0 14M60 12q-6 8 0 14t0 14M78 18q-6 8 0 14t0 14" stroke="#b9b4ac" stroke-width="3" fill="none" stroke-linecap="round" opacity=".8"/><path d="M36 82l8-30q16-8 32 0l8 30z" fill="#4a3426"/><path d="M44 52q16-8 32 0l-3-10q-13-6-26 0z" fill="#2b1d14"/><circle cx="60" cy="66" r="6" fill="#ff9a4d"/><path d="M30 84h60" stroke="#f07a2e" stroke-width="4" stroke-linecap="round"/></svg>',
  moon: '<svg viewBox="0 0 120 90"><circle cx="20" cy="16" r="1.6" fill="#fff"/><circle cx="104" cy="22" r="2" fill="#fff"/><circle cx="92" cy="70" r="1.4" fill="#fff"/><circle cx="58" cy="46" r="30" fill="#b8b3aa"/><circle cx="48" cy="38" r="6" fill="#9a958d"/><circle cx="68" cy="56" r="8" fill="#a29d95"/><circle cx="66" cy="32" r="3.5" fill="#9a958d"/><path d="M8 80q40-34 104-40" stroke="#7fd69b" stroke-width="3" fill="none" stroke-dasharray="6 5"/><path d="M110 38l3 6-7-1z" fill="#7fd69b"/></svg>',
  moonland: '<svg viewBox="0 0 120 90"><circle cx="18" cy="14" r="1.6" fill="#fff"/><circle cx="100" cy="12" r="2" fill="#fff"/><circle cx="96" cy="26" r="8" fill="#5f9be0"/><path d="M0 76q60-14 120 0v14H0z" fill="#9a958d"/><path d="M52 70l-8 8M68 70l8 8" stroke="#a6abb2" stroke-width="3" stroke-linecap="round"/><rect x="52" y="44" width="16" height="26" rx="3" fill="#f1efe9"/><path d="M52 44l8-12 8 12z" fill="#f1efe9"/><path d="M84 78V52" stroke="#d8d2c4" stroke-width="2"/><path d="M84 52h16v10H84z" fill="#f07a2e"/></svg>',
  sat: '<svg viewBox="0 0 120 90"><circle cx="60" cy="130" r="70" fill="#3d6fb6"/><rect x="50" y="30" width="20" height="20" rx="2" fill="#c9962e"/><rect x="14" y="35" width="32" height="10" fill="#1d3d6e" stroke="#8fb6e8"/><rect x="74" y="35" width="32" height="10" fill="#1d3d6e" stroke="#8fb6e8"/><path d="M46 40h4M70 40h4" stroke="#a6abb2" stroke-width="2"/><path d="M60 30q0-10 10-14" stroke="#f2f0ea" stroke-width="2.5" fill="none"/></svg>',
  station: '<svg viewBox="0 0 120 90"><rect x="30" y="38" width="60" height="14" rx="7" fill="#e9e6df"/><rect x="54" y="10" width="12" height="70" fill="#8c9096"/><rect x="40" y="6" width="40" height="14" fill="#1d3d6e" stroke="#8fb6e8"/><rect x="40" y="70" width="40" height="14" fill="#1d3d6e" stroke="#8fb6e8"/><circle cx="44" cy="45" r="2.5" fill="#0c141c"/><circle cx="76" cy="45" r="2.5" fill="#0c141c"/></svg>',
  tipped: '<svg viewBox="0 0 120 90"><path d="M0 74q60-12 120 0v16H0z" fill="#9a958d"/><g transform="rotate(72 60 66)"><rect x="52" y="34" width="16" height="30" rx="3" fill="#f1efe9"/><path d="M52 34l8-12 8 12z" fill="#f1efe9"/></g><path d="M30 40q6-8 12 0M84 30q6-8 12 0" stroke="#ffd36a" stroke-width="3" fill="none" stroke-linecap="round"/></svg>',
  home: '<svg viewBox="0 0 120 90"><path d="M24 40a36 26 0 0 1 72 0z" fill="#e8642a"/><path d="M42 40a18 26 0 0 1 36 0z" fill="#f6f2ea"/><path d="M24 40l30 30M96 40l-30 30M60 40v28" stroke="#d8d2c4" stroke-width="1.5"/><path d="M50 82l3-14h14l3 14z" fill="#f1efe9"/><rect x="48" y="81" width="24" height="5" rx="2" fill="#2a201a"/><path d="M8 88h104" stroke="#7fd69b" stroke-width="4" stroke-linecap="round"/><path d="M100 14l2.5 6 6.5.5-5 4 1.6 6.3L100 27l-5.6 3.8L96 24.5l-5-4 6.5-.5z" fill="#ffd36a"/></svg>',
};

function showCard({ art, title, text = '', unlock = '', next = '', btn = 'Back to hangar', btn2 = '', askName = false }) {
  ui.cardName.hidden = !askName;
  ui.toast.classList.remove('show');
  if (askName) ui.nameIn.value = save.name || '';
  ui.cardArt.innerHTML = art;
  ui.cardTitle.textContent = title;
  ui.cardText.textContent = text; ui.cardText.hidden = !text;
  ui.cardUnlock.innerHTML = unlock; ui.cardUnlock.hidden = !unlock;
  ui.cardNext.innerHTML = next; ui.cardNext.hidden = !next;
  ui.cardBtn.textContent = btn;
  ui.cardBtn2.textContent = btn2; ui.cardBtn2.hidden = !btn2;
  ui.card.hidden = false;
  ui.act.hidden = true; ui.ff.hidden = true; ui.warp.hidden = true; ui.leanHint.hidden = true; ui.eng.hidden = true;
  setTimeout(() => ui.cardBtn.focus({ preventScroll: true }), 50);
}
function showOrbitCard(f) {
  mode = 'paused';
  const g = GOALS[2];
  const hasFuel = fuelLeft(f) > 0 || canUsePack(f);
  showCard({
    art: ART.orbit, title: g.done,
    text: 'Your rocket is falling sideways so fast that it keeps missing the ground. That is an orbit!',
    unlock: `${g.unlockText}<small>${f.shield ? g.unlockSub : 'This rocket has no shield yet, so coming home now will get toasty! Try it, or put the shield on next time.'}</small>`,
    next: `Next goal: <b>Come home safe</b>${!hasFuel ? '' : f.diy ? '. Point backward and tap <b>Burn</b> to slow down.' : '. Tap <b>Come home</b> when you are ready.'}`,
    btn: 'Keep flying', btn2: 'Back to hangar',
  });
}

function showMoonCard(f) {
  mode = 'paused';
  const g = G.moonland;
  showCard({
    art: ART.moonland, title: g.done,
    text: `You touched down at ${f.landSpeed < 3 ? 'a gentle' : 'a bumpy but safe'} ${f.landSpeed.toFixed(1)} m/s. The Moon has no air, so your engine did all the slowing down.`,
    unlock: `${g.unlockText}<small>${g.unlockSub}</small>`,
    next: `Next goal: <b>Come home from the Moon</b>${fuelLeft(f) > 0 ? (f.diy ? '. Plant your flag, then burn up and lean the way the arrow shows.' : '. Plant your flag, then tap <b>Fly home</b>.') : ''}`,
    btn: 'Keep flying', btn2: 'Back to hangar', askName: true,
  });
}
// a satellite or station part left the rocket: it is saved right away, so it stays even if you leave now
function payloadCard(f, title, text, unlockGoals) {
  mode = 'paused';
  const un = unlockGoals.filter(g => g.unlock.length || g.unlockText).map(g => `${g.unlockText}<small>${g.unlockSub}</small>`).join('');
  const cur = currentGoal();
  showCard({ art: title.includes('tation') || title.includes('ocked') ? ART.station : ART.sat, title, text, unlock: un,
    next: cur ? `Next goal: <b>${cur.title}</b>` : 'Keep building: satellites, station parts, flags.', btn: 'Keep flying', btn2: 'Back to hangar' });
}
function showResult(f) {
  const got = f.newGoals;
  let art, title, text = '', unlock = '', next = '';
  const cur = currentGoal();
  if (f.outcome === 'toasty') {
    art = ART.toasty; title = 'Too toasty!';
    text = save.unlocked.shield
      ? (save.config.shield ? 'Coming home that fast heats the air until it glows, and this capsule had no heat shield. Your next rocket has the shield on. Try again!'
        : 'Coming home that fast heats the air until it glows, and your capsule got way too hot. Turn the heat shield on in the hangar.')
      : (f.maxAlt > ATM_TOP && orbitInfo(f).apo !== Infinity && f.maxAlt < 200000
        ? 'So close to going all the way around! Coming back down that fast made it way too hot. Lean over a bit sooner, and tap Burn at the top.'
        : 'Falling from way up high makes you super fast, and super fast through the air gets HOT. Go all the way around to unlock the heat shield.');
    if (got.length) unlock = got.filter(g => g.unlock.length).map(g => `${g.unlockText}<small>${g.unlockSub}</small>`).join('');
  } else if (f.outcome === 'tipped') {
    art = ART.tipped; title = 'Oops, it tipped over!';
    text = f.legs ? 'It touched down leaning too far over. Land standing up straight, nice and slow.'
      : 'Without legs, a rocket can\'t stand on the bumpy Moon. Put the landing legs on in the hangar.';
    if (got.length) unlock = got.filter(g => g.unlock.length).map(g => `${g.unlockText}<small>${g.unlockSub}</small>`).join('');
  } else if (f.outcome === 'crash' && f.inMoon) {
    art = ART.puff; title = 'Moon bonk!';
    text = f.diy ? 'You made a brand new crater! Burn longer to slow down: start when the guide says, and stand up straight near the ground.'
      : 'You made a brand new crater! Next time tap Land on the Moon, and the helper slows you down.';
    if (got.length) unlock = got.filter(g => g.unlock.length).map(g => `${g.unlockText}<small>${g.unlockSub}</small>`).join('');
  } else if (got.length) {
    const top = got[got.length - 1];
    art = top.id === 'clouds' ? ART.cloud : top.id === 'space' ? ART.space : top.id === 'orbit' ? ART.orbit
      : top.id === 'moonfly' ? ART.moon : top.id === 'moonland' ? ART.moonland : ['sat', 'ring'].includes(top.id) ? ART.sat
      : ['station', 'dock', 'station4'].includes(top.id) ? ART.station : ART.home;
    title = top.done;
    if (top.id === 'home') text = 'All the way around the planet, through the fire, and down under the parachute. A real space trip!';
    else if (top.id === 'moonhome') text = 'To the Moon, down onto it, up again, and all the way home through the fire. Real astronauts did exactly this!';
    else if (top.id === 'moonfly') text = f.outcome === 'landed' ? 'Out past the Moon and back home again!' : 'The Moon\'s pull bent your path as you flew by.';
    else if (f.outcome === 'landed') text = got.length > 1 ? 'Clouds and space in one flight! And you landed safely.' : 'And your capsule landed safely.';
    else if (f.outcome === 'crash') text = f.diy && !f.chuteOn ? 'You did it! But the parachute stayed closed, so the landing went bonk. Tap Open parachute next time.' : 'The landing was a bit bumpy, but you did it!';
    else if (top.id === 'orbit') text = 'Your rocket is falling sideways so fast that it keeps missing the ground.';
    else if (got.length > 1) text = 'Clouds and space in one flight!';
    unlock = got.map(g => `${g.unlockText}<small>${g.unlockSub}</small>`).join('');
  } else {
    const hint = hintFor(f, cur);
    art = hint.art; title = hint.title; text = hint.text;
  }
  next = cur ? `Next goal: <b>${cur.title}</b>` : 'Keep building: satellites, station parts and flags.';
  showCard({ art, title, text, unlock, next });
}

function suggestion(f) {
  const c = save.config;
  if (c.tank === 'short') return 'Try the medium tank?';
  if (c.engine === 'small' && f.maxAlt < 50000) return 'Try the big engine? It pushes much harder.';
  if (save.unlocked.tall && c.tank !== 'tall') return 'Try the tall tank?';
  if (f.leanLow > 0.35) return 'Try going straight up for longer before you lean.';
  if (save.unlocked.fins && !c.fins) return 'Try adding fins?';
  return 'Every flight teaches you something. Try again?';
}
function orbitTip(f) {
  const c = save.config;
  if (f.diy && cfgStages() === 2 && c.tank !== 'short' && f.maxAlt > 20000) {
    if (f.maxAlt < ATM_TOP) return 'Lean over a little at a time after 9 km, and keep burning until the top of your path is in space.';
    return 'Do it yourself: tap Stop engine once the top of your path is in space. Coast up, then lean flat and tap Burn at the top.';
  }
  if (cfgStages() === 1 && save.unlocked.stages) return 'Tap + Stage in the hangar. A booster gives you lots more push.';
  if (c.tank === 'short') return 'Try the medium tank on top of the booster?';
  if (c.engine === 'small' && (c.tank === 'tall' || f.maxAlt < ATM_TOP)) return 'Try the big engine on top. The small one is too weak to push that much fuel sideways.';
  if (f.leanLow > 0.6) return 'Go straight up first. Lean when you see "Lean now".';
  if (!f.coastUsed) return f.maxAlt < ATM_TOP ? 'Lean over more once you are above the clouds, so the top of your path reaches space.' : 'Lean over once you are above the clouds, so you go sideways and not just up.';
  if (!f.burnPressed) return 'When the engine rests, wait for the top of your path, lean flat and tap Burn!';
  return 'At the top, lean all the way flat while you burn.';
}
function moonTip(f, goal) {
  const c = save.config;
  if (cfgStages() < 3) return 'Tap Stages in the hangar for 3 stages. The Moon needs the giant booster.';
  if (c.tank !== 'tall' || c.engine !== 'big') return 'Try the tall tank and the big engine on top. The Moon trip needs lots of fuel.';
  if (goal.id !== 'moonfly' && !cfgLegs()) return 'Put the landing legs on in the hangar.';
  if (!f.wasOrbit) return 'First go all the way around. The trip to the Moon starts from orbit.';
  return f.diy ? 'Open the map in orbit. Burn when the Moon reaches the ghost Moon, and stop when your path reaches the Moon\'s pull.'
    : 'In orbit, tap To the Moon. The helper waits for the right moment and does the burn.';
}
function payloadTip(f, goal) {
  if (!cfgPayload()) return goal.id === 'sat' || goal.id === 'ring' ? 'Tap the top part in the hangar to carry a satellite instead of the capsule.' : 'Tap the top part in the hangar and pick the station part.';
  if (goal.id === 'ring' && cfgPayload() !== 'relay') return 'A ring needs relay satellites. Pick Relay sat in the hangar.';
  if (!f.wasOrbit) return 'First go all the way around, then let it go.';
  if (goal.id === 'ring') return f.diy ? 'Relays need to be high (about 1,200 km) and spread out. Raise your orbit, make it round, then release.' : 'In orbit, tap Release. The helper climbs to the relay height and finds the open spot in the ring.';
  return f.diy ? 'Release it once your whole path is above the air.' : 'In orbit, tap the button and the helper does the rest.';
}
function hintFor(f, goal) {
  if (f.outcome === 'heavy') return { art: ART.heavy, title: 'Too heavy to lift off!',
    text: 'The small engine can\'t push that much fuel. Try the big engine?' };
  if (f.outcome === 'crash') {
    if (f.diy && !f.chuteOn && !f.engineWasOnAtHit) return { art: ART.puff, title: 'Bonk! No parachute',
      text: 'In Do it yourself mode the parachute only opens when you tap it. Tap Open parachute once you are falling below the clouds.' };
    if (f.leanLow > 0.5 || f.engineWasOnAtHit) return { art: ART.puff, title: 'Bonk!',
      text: 'Leaning a lot sent your rocket sideways into the ground. Go straight up first, then lean just a little.' };
    return { art: ART.puff, title: 'Bonk!', text: 'It came down too fast. The parachute needs a little time to open, so open it early.' };
  }
  if (f.outcome === 'escape') return { art: ART.space, title: 'Wow, it flew away!', text: 'Your rocket is going so fast it will never come back. That is called escape speed.' };
  if (f.wasOrbit && !f.outcome) return { art: ART.orbit, title: 'Still going around!',
    text: fuelLeft(f) > 0 ? (f.diy ? 'Your rocket is still in orbit. Next time, point backward and burn to fly back down.' : 'Your rocket is still in orbit. Next time, tap Come home to fly back down.') : canUsePack(f) ? 'Your rocket is still in orbit. Next time, tap Come home: even with an empty tank, the capsule has small come-home rockets.' : 'Your rocket is still in orbit. Keep some fuel next time so you can come home.' };
  if (f.moonLanded && !f.outcome) return { art: ART.moonland, title: 'Still on the Moon!', text: fuelLeft(f) > 0 ? 'Your rocket is waiting on the Moon. Next time, fly home before you tap X.' : 'Out of fuel on the Moon. Keep more fuel next time: the tall tank and big engine on top.' };
  if (f.moonVisited && !f.outcome) return { art: ART.moon, title: 'Nice Moon trip!', text: 'You visited the Moon\'s pull. To finish a Moon goal, keep flying until you are home.' };
  if (!goal) return { art: ART.station, title: 'Nice flight!', text: 'Every goal done! Keep adding satellites, station parts and flags.' };
  if (MOON_GOALS.includes(goal.id)) return { art: ART.moon, title: 'Nice flight!', text: moonTip(f, goal) };
  if (['sat', 'ring', 'station', 'dock', 'station4'].includes(goal.id)) return { art: ART.sat, title: 'Nice flight!', text: payloadTip(f, goal) };
  if (goal.id === 'home') return { art: ART.chute, title: 'Nice flight!',
    text: cfgDiy() ? 'To come home safe: go all the way around, point backward and burn, drop the tank, and open the parachute.' : 'To come home safe: go all the way around, tap Come home, and keep the heat shield on.' };
  if (goal.id === 'orbit') return { art: ART.chute, title: f.maxAlt > ATM_TOP ? 'So close!' : 'Nice flight!', text: orbitTip(f) };
  const frac = goal.alt ? f.maxAlt / goal.alt : 0;
  const name = goal.id === 'clouds' ? 'the clouds' : 'space';
  const t = frac < 0.25 ? `Your rocket ran out of fuel only a little way up toward ${name}.`
    : frac < 0.5 ? `Your rocket ran out of fuel part of the way to ${name}.`
    : frac < 0.85 ? `Your rocket got more than halfway to ${name} before the fuel ran out.`
    : `So close! Your rocket ran out of fuel just below ${name}.`;
  return { art: ART.chute, title: 'Nice try!', text: `${t} ${suggestion(f)}` };
}

// ---------------------------------------------------------------- ui wiring
let toastTimer = 0;
function toast(big, small) {
  ui.toast.innerHTML = `${big}${small ? `<small>${small}</small>` : ''}`;
  ui.toast.classList.add('show'); clearTimeout(toastTimer); toastUntil = clock + 3.4;
  toastTimer = setTimeout(() => ui.toast.classList.remove('show'), 3400);
}
function setGoalText() { const g = currentGoal(); ui.goalText.textContent = g ? g.title : 'Keep building your sky'; }

function refreshHangar() {
  const c = save.config;
  const pl = cfgPayload();
  ui.vNose.textContent = pl ? PAYLOADS[pl].name : NOSES[c.nose].name;
  ui.kNose.textContent = noseChoices(save).length > 2 ? 'On top' : 'Nose';
  ui.newNose.hidden = !['weather', 'relay', 'telescope', 'module'].some(k => save.seen[k] === false);
  ui.vTank.textContent = TANKS[c.tank].name;
  ui.vEngine.textContent = ENGINES[c.engine].name;
  ui.pFins.hidden = !save.unlocked.fins;
  ui.vFins.textContent = c.fins ? 'On' : 'Off';
  ui.pStages.hidden = !save.unlocked.stages;
  ui.vStages.textContent = cfgStages() === 3 ? '3 stages' : cfgStages() === 2 ? '2 stages' : '+ Stage';
  ui.pShield.hidden = !save.unlocked.shield || !!pl;
  ui.vShield.textContent = c.shield ? 'On' : 'Off';
  ui.pLegs.hidden = !save.unlocked.legs || !!pl;
  ui.vLegs.textContent = c.legs ? 'On' : 'Off';
  ui.newLegs.hidden = save.seen.legs !== false;
  const n = [...ui.parts.children].filter(b => !b.hidden).length;
  ui.parts.classList.toggle('four', n === 4 || n === 8);
  ui.newFins.hidden = save.seen.fins !== false;
  ui.newTank.hidden = save.seen.tall !== false;
  ui.newStages.hidden = save.seen.stages !== false && save.seen.stage3 !== false;
  ui.newShield.hidden = save.seen.shield !== false;
  ui.tip.textContent = save.flights === 0 ? 'Tap a part to change it' : '';
  ui.tip.hidden = save.flights !== 0;
  refreshOpts();
  buildRocket(flightCfg());
  setGoalText();
  pop = 1;
  resize();
}
function refreshOpts() {
  const diyOk = !!save.reached.orbit, guideOk = save.flights > 0, flagOk = !!save.unlocked.flag;
  ui.btnDiy.hidden = !diyOk; ui.btnGuide.hidden = !guideOk; ui.btnFlag.hidden = !flagOk; ui.opts.hidden = !diyOk && !guideOk && !flagOk;
  ui.vFlag.textContent = save.name || 'Your name';
  ui.btnDiy.setAttribute('aria-pressed', String(cfgDiy())); ui.vDiy.textContent = cfgDiy() ? 'Do it yourself' : 'Helpers on';
  ui.btnGuide.setAttribute('aria-pressed', String(save.guideAll)); ui.vGuide.textContent = save.guideAll ? 'Every line' : 'New tips';
}
let pop = 0;
function cycle(list, cur) { const i = list.indexOf(cur); return list[(i + 1) % list.length]; }
ui.btnLaunchEl = $('btnLaunch');
$('pNose').addEventListener('click', () => {
  const list = noseChoices(save);
  const nx = cycle(list, save.config.nose); save.config.nose = nx;
  if (PAYLOADS[nx]) { save.seen[nx] = true; const info = nx === 'module' ? (save.station ? moduleFor(save.station.modules.length) : moduleFor(0)) : SATS[nx];
    toast(nx === 'module' ? (save.station ? `Station part: ${info.name}` : 'Station part: the core') : info.name, info.why); }
  writeSave(); refreshHangar(); tapSound();
});
$('pTank').addEventListener('click', () => {
  const list = save.unlocked.tall ? ['short', 'medium', 'tall'] : ['short', 'medium'];
  const nx = cycle(list, save.config.tank);
  if (!save.unlocked.tall && save.config.tank === 'medium') toast('Tall tank', 'Reach space to unlock it');
  save.config.tank = nx; if (nx === 'tall') save.seen.tall = true; writeSave(); refreshHangar(); tapSound();
});
$('pEngine').addEventListener('click', () => { save.config.engine = cycle(['small', 'big'], save.config.engine); writeSave(); refreshHangar(); tapSound(); });
ui.pFins.addEventListener('click', () => { save.config.fins = !save.config.fins; save.seen.fins = true; writeSave(); refreshHangar(); tapSound(); });
ui.pStages.addEventListener('click', () => {
  const max = save.unlocked.stage3 ? 3 : 2, cur = cfgStages();
  save.config.stages = cur >= max ? 1 : cur + 1; save.seen.stages = true; save.seen.stage3 = true; writeSave(); refreshHangar(); tapSound();
  if (save.config.stages === 2) toast('Booster added!', 'It pushes first. Drop it when it is empty.');
  if (save.config.stages === 3) toast('Giant booster added!', 'Three stages: enough push to reach the Moon.');
});
ui.pLegs.addEventListener('click', () => { save.config.legs = !save.config.legs; save.seen.legs = true; writeSave(); refreshHangar(); tapSound(); });
ui.btnFlag.addEventListener('click', () => {
  tapSound();
  let n = null; try { n = window.prompt('The name on your flag:', save.name || ''); } catch (e) { n = null; }
  if (n === null) return;
  save.name = n.replace(/[<>]/g, '').trim().slice(0, 16); writeSave(); refreshOpts();
  toast('Flag: ' + (save.name || 'Explorer'), 'Plant it on the Moon.');
});
ui.pShield.addEventListener('click', () => { save.config.shield = !save.config.shield; save.seen.shield = true; writeSave(); refreshHangar(); tapSound(); });
ui.btnDiy.addEventListener('click', () => {
  save.diy = !cfgDiy(); writeSave(); refreshHangar(); tapSound();
  if (save.diy) toast('Do it yourself!', 'No helpers: you drop stages, burn, and open the parachute.');
  else toast('Helpers on', 'The rocket does the tricky parts for you.');
});
ui.btnGuide.addEventListener('click', () => {
  save.guideAll = !save.guideAll; writeSave(); refreshHangar(); tapSound();
  toast(save.guideAll ? 'Guide: every line' : 'Guide: new tips', save.guideAll ? 'The guide explains everything, every flight.' : 'Lines you have seen in 3 flights are skipped.');
});
function tapSound() { sound.init(); sound.burst(0.08, 1800, 0.25); }

ui.btnLaunchEl.addEventListener('click', () => { sound.init(); startFlight(); });
$('btnHome').addEventListener('click', () => {
  if (F && (F.newGoals.length || F.wasOrbit || F.moonVisited) && mode === 'flight') { finishFlight(); return; }
  toHangar();
});
function keepName() {
  if (ui.cardName.hidden) return;
  const n = ui.nameIn.value.replace(/[<>]/g, '').trim().slice(0, 16);
  if (n !== save.name) { save.name = n; writeSave(); refreshOpts(); }
}
ui.cardBtn.addEventListener('click', () => {
  keepName();
  if (mode === 'paused') { mode = 'flight'; ui.card.hidden = true; last = performance.now(); return; }
  toHangar();
});
ui.cardBtn2.addEventListener('click', () => { keepName(); toHangar(); });
ui.nameIn.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); ui.cardBtn.click(); } });
ui.act.addEventListener('click', () => { if (F) doAction(F); });
ui.eng.addEventListener('click', () => toggleEngine(F));
ui.warp.addEventListener('click', () => { save.warp = cycle(WARPS, save.warp); writeSave(); tapSound(); updateWarpLabel(); });
function updateWarpLabel() { ui.warp.innerHTML = save.warp === 1 ? 'Speed 1x &rsaquo;' : `Speed ${save.warp}x &rsaquo;&rsaquo;`; }
updateWarpLabel();
$('btnMap').addEventListener('click', () => { ui.mapWrap.hidden = false; requestAnimationFrame(drawMap); drawMap(); });
$('btnMapClose').addEventListener('click', () => { ui.mapWrap.hidden = true; });

ui.btnNums.addEventListener('click', () => { save.nums = !save.nums; writeSave(); applyNums(); });
function applyNums() { ui.btnNums.setAttribute('aria-pressed', String(save.nums)); ui.nums.hidden = !save.nums; }
ui.btnSound.addEventListener('click', () => { save.sound = !save.sound; writeSave(); sound.init(); sound.setMuted(!save.sound); applySound(); });
function applySound() { ui.btnSound.classList.toggle('off', !save.sound); ui.btnSound.setAttribute('aria-label', save.sound ? 'Sound on' : 'Sound off'); }

// lean slider: press anywhere on the track, drag; snaps to the middle notch
const THUMB_HALF = 38;
{
  const tr = ui.leanTrack; let active = null;
  const setFrom = (clientX) => {
    const r = tr.getBoundingClientRect();
    let v = ((clientX - r.left - THUMB_HALF) / (r.width - THUMB_HALF * 2)) * 2 - 1;
    v = Math.max(-1, Math.min(1, v)); if (Math.abs(v) < 0.05) v = 0; setLean(v);
  };
  tr.addEventListener('pointerdown', (e) => { active = e.pointerId; tr.setPointerCapture(e.pointerId); setFrom(e.clientX); e.preventDefault(); });
  tr.addEventListener('pointermove', (e) => { if (e.pointerId === active) setFrom(e.clientX); });
  const end = (e) => { if (e.pointerId === active) active = null; };
  tr.addEventListener('pointerup', end); tr.addEventListener('pointercancel', end);
  tr.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') setLean(Math.max(-1, lean - 0.1)); else if (e.key === 'ArrowRight') setLean(Math.min(1, lean + 0.1));
    else if (e.key === 'Home' || e.key === '0') setLean(0); else return; e.preventDefault();
  });
}
function leanPx(v) { const r = ui.leanTrack.clientWidth; return v * (r / 2 - THUMB_HALF - 6); }
function setLean(v) {
  lean = v;
  ui.leanThumb.style.transform = `translateX(${leanPx(v)}px)`;
  ui.leanTrack.setAttribute('aria-valuenow', v.toFixed(2));
}
window.addEventListener('keydown', (e) => {
  if (mode !== 'flight') { if (mode === 'hangar' && (e.key === ' ' || e.key === 'Enter') && document.activeElement === document.body) startFlight(); return; }
  if (e.key === 'a' || e.key === 'ArrowLeft') { if (document.activeElement !== ui.leanTrack) setLean(Math.max(-1, lean - 0.1)); }
  if (e.key === 'd' || e.key === 'ArrowRight') { if (document.activeElement !== ui.leanTrack) setLean(Math.min(1, lean + 0.1)); }
  if ((e.key === 'p' || e.key === ' ') && F && !ui.act.hidden) { doAction(F); e.preventDefault(); }
  if (e.key === 'e' && F && F.diy) toggleEngine(F);
  if (e.key === 'm') { ui.mapWrap.hidden = !ui.mapWrap.hidden; if (!ui.mapWrap.hidden) drawMap(); }
});

// the one big button in flight changes with what is needed now
let actKind = '';
function pickAction(f) {
  if (f.outcome || mode !== 'flight') return '';
  const vr = vRadial(f), sp = Math.hypot(f.vx, f.vy);
  if (f.needDrop && !f.ap) return 'drop';
  if (f.ap) return '';                                  // a helper is flying; the line under the slider says what it does
  // on and near the Moon
  if (f.onMoon) {
    if (save.unlocked.flag && !f.flagDone) return 'flag';
    return !f.diy && fuelLeft(f) > 0 ? 'leave' : '';
  }
  if (f.inMoon) return !f.diy && f.legs && fuelLeft(f) > 0 && f.balt > 1500 ? 'land' : '';
  // a satellite or station part on top, in orbit
  if (f.payloadKind && !f.released && !f.engineOn && inOrbit(f)) {
    if (f.payloadKind === 'module' && save.station) {
      if (!f.diy) return 'dock';
      const r = relToStation(f, save.station.kep);
      return r.d < DOCK_RANGE && r.rv < DOCK_SPEED ? 'dockNow' : '';
    }
    return f.payloadKind === 'module' ? 'core' : 'release';
  }
  if (f.diy) {   // do it yourself: no Burn / Come home here (the engine button does that); you drop the tank and open the chute
    if (f.wasOrbit && !f.retro && !f.engineOn && canUsePack(f) && inOrbit(f)) return 'home';   // empty tank: the capsule's come-home rockets
    if (f.wasOrbit && !f.capsuleOnly && !f.noCapsule && !f.payloadKind && !f.engineOn && f.alt > 20000 && f.alt < 400000 && !inOrbit(f) && orbitInfo(f).peri < ATM_TOP) return 'sep';
    if (!f.chuteOn && !f.noCapsule && f.lifted && vr < -5 && f.alt < ATM_TOP && f.plasma < 0.05 && sp < 500) return 'chute';
    return '';
  }
  if (f.coasting && fuelLeft(f) > 0 && (vr < 220 || f.alt > ATM_TOP + 20000) && !(vr < 0 && f.alt < ATM_TOP - 15000)) return 'burn';
  if (f.wasOrbit && !f.retro && !f.capsuleOnly && !f.noCapsule && !f.engineOn && (fuelLeft(f) > 0 || canUsePack(f)) && !f.payloadKind) {
    const o = orbitInfo(f), low = inOrbit(f) && o.apo < 2000000;
    if (low && fuelLeft(f) > 0 && !f.moonVisited && (goalIs(...MOON_GOALS) || (save.reached.moonhome && f.legs))) return 'moon';
    if (inOrbit(f) && (low || fuelLeft(f) <= 0)) return 'home';
    if (f.moonVisited && !f.inMoon && (o.escape || o.peri > 45000)) return 'gohome';
  }
  if (!f.engineOn && !f.chuteOn && !f.noCapsule && f.lifted && vr < -5 && f.alt < ATM_TOP && f.plasma < 0.05 && sp < 500) return 'chute';
  return '';
}
const ACT_TEXT = { drop: 'Drop stage', burn: 'Burn!', home: 'Come home', chute: 'Open parachute', sep: 'Drop tank',
  moon: 'To the Moon', land: 'Land on the Moon', leave: 'Fly home', flag: 'Plant flag', gohome: 'Come home',
  release: 'Release satellite', core: 'Start the station', dock: 'Go to station', dockNow: 'Dock' };
function doAction(f) {
  const k = pickAction(f);
  if (k === 'drop') doDrop();
  else if (k === 'burn') { if (resumeBurn(f)) { f.burnPressed = true; sound.burst(0.4, 900, 0.5); } }
  else if (k === 'home') {
    const pack = fuelLeft(f) <= 0;
    if (pack) doSeparate();          // the empty tank lets go first, then the capsule's own small rockets fire
    if (startComeHome(f)) {
      if (pack) say(f, 'pack1', 'The tank is empty, so the capsule uses its own small come-home rockets.', 'now', { urgent: true });
      if (pack) { sound.burst(0.12, 1400, 0.25); return; }
      say(f, 'home1', 'Turning around. Pushing backward slows the rocket down.', 'now', { urgent: true, replaces: ['home0'] });
      say(f, 'home2', 'Why slow down? Slower means you cannot miss the ground any more, so you drop into the air.', 'why');
    }
  }
  else if (k === 'sep') { doSeparate(); say(f, 'sep1', 'Tank dropped. The capsule turns its heat shield to the front.', 'now', { urgent: true, replaces: ['dhome3'] }); }
  else if (k === 'chute') openChute(f);
  else if (k === 'moon') apStart(f, 'moon');
  else if (k === 'land') apStart(f, 'land');
  else if (k === 'leave') apStart(f, 'leave');
  else if (k === 'gohome') apStart(f, 'home');
  else if (k === 'flag') plantFlag(f);
  else if (k === 'release' || k === 'core') {
    if (f.diy) { doRelease(f); return; }
    if (k === 'core') { apStart(f, 'release', { targetR: STATION_R }); return; }
    if (f.payloadKind === 'relay') {
      const T = f.T0 + f.t, pts = save.sats.filter(x => x.kind === 'relay').map(x => kepAt(x.kep, T));
      apStart(f, 'release', { targetR: RELAY_R, slot: relaySlot(pts), slotT: T });
    } else apStart(f, 'release', {});
  }
  else if (k === 'dock') apStart(f, 'dock', { station: save.station.kep });
  else if (k === 'dockNow') apStart(f, 'dock', { station: save.station.kep, close: true });
  sound.burst(0.12, 1400, 0.25);
}
const HOOKS = {
  drop: () => doDrop(),
  separate: (f) => { doSeparate(); say(f, 'home3', 'The empty tank lets go. Only the capsule comes home.', 'now', { urgent: true }); },
  release: (f) => doRelease(f),
  docked: (f) => doDocked(f),
  event: (f) => handleEvents(f),
};
// let the satellite / station part go: it is saved at once, with its orbit
function doRelease(f) {
  if (f.released || !f.payloadKind) return;
  const kind = f.payloadKind, T = f.T0 + f.t, ux = Math.sin(f.heading), uy = Math.cos(f.heading);
  const kep = kepFromState(f.x + ux * (rocketDims.height + 3), f.y + uy * (rocketDims.height + 3), f.vx + ux * 0.5, f.vy + uy * 0.5, T);
  if (stackG.caps) { shed(stackG.caps, f.x + ux * (rocketDims.height - stackG.capsH), f.y + uy * (rocketDims.height - stackG.capsH), f, 0.6); stackG.caps = null; }
  f.payload = Math.max(0, f.payload - f.payloadM); f.payloadKind = null; f.released = { kind, kep };
  sound.burst(0.5, 1100, 0.5);
  const ok = staysUp(kep);
  const got = [];
  if (!ok) {
    say(f, 'satLow', 'Too low! Part of its path is in the air, so it will fall back down.', 'now', { urgent: true, must: true });
    return;
  }
  if (kind === 'module') {
    save.station = { kep, modules: ['core'] };
    if (!save.reached.station) { reachGoal(f, G.station, true); got.push(G.station); }
  } else {
    save.sats.push({ kind, kep, n: save.sats.filter(x => x.kind === kind).length + 1 });
    if (!save.reached.sat) { reachGoal(f, G.sat, true); got.push(G.sat); }
    if (kind === 'relay' && !save.reached.ring && save.reached.sat && ringOk(T)) { reachGoal(f, G.ring, true); got.push(G.ring); }
  }
  writeSave();
  const info = kind === 'module' ? moduleFor(0) : SATS[kind];
  say(f, 'sat2', kind === 'module' ? 'Station part released! It stays in orbit, even after you go home.' : 'Satellite released! It stays up here, even after you go home.', 'now', { urgent: true });
  say(f, 'satWhy' + kind, `Its job: ${info.why}`, 'why');
  if (kind === 'relay') { const n = save.sats.filter(x => x.kind === 'relay').length; say(f, 'relayN' + Math.min(n, 3), n >= 3 ? (ringOk(T) ? 'The relays can all see each other: a ring around the planet!' : 'Tip: a ring needs every relay to see the next one past the planet. Spread them out, up high.') : `Relay ${n} of 3 for the ring.`, n >= 3 ? 'now' : 'tip'); }
  if (got.length) payloadCard(f, got[got.length - 1].done, info.why, got);
}
function ringOk(T) { return relayRing(save.sats.filter(x => x.kind === 'relay').map(x => kepAt(x.kep, T))).ok; }
function doDocked(f) {
  if (f.docked || !save.station) return;
  f.docked = true;
  const m = moduleFor(save.station.modules.length);
  save.station.modules.push(m.kind);
  if (stackG.caps) { stackG.caps.visible = false; stackG.caps = null; }      // the part is now part of the station
  f.payload = Math.max(0, f.payload - f.payloadM); f.payloadKind = null;
  { const st = kepAt(save.station.kep, f.T0 + f.t), dx = f.x - st.x, dy = f.y - st.y, d = Math.max(1, Math.hypot(dx, dy));
    f.vx = st.vx + dx / d * 1.2; f.vy = st.vy + dy / d * 1.2; f.x = st.x + dx / d * 40; f.y = st.y + dy / d * 40; }   // the empty stage backs away
  sound.chime(true);
  const got = [];
  if (!save.reached.dock && save.reached.station) { reachGoal(f, G.dock, true); got.push(G.dock); }
  if (!save.reached.station4 && save.reached.dock && save.station.modules.length >= 4) { reachGoal(f, G.station4, true); got.push(G.station4); }
  writeSave();
  say(f, 'dock4', `Docked! New part: ${m.name}. Your station has ${save.station.modules.length} parts now.`, 'now', { urgent: true, must: true });
  payloadCard(f, got.length ? got[got.length - 1].done : `Docked: ${m.name}!`, m.why, got);
}
function plantFlag(f) {
  if (!f.onMoon || f.flagDone) return;
  f.flagDone = true;
  save.flags.push({ a: f.onMoon.a - 6 / MOON_R, name: (save.name || 'Explorer').slice(0, 16), z: 3 });   // a few steps to the rocket's right
  writeSave(); sound.chime(true);
  say(f, 'flag1', `Your flag is planted${save.name ? ', ' + save.name : ''}! It stays on the Moon for good.`, 'now', { urgent: true });
  if (!f.diy && fuelLeft(f) > 0) say(f, 'leaveT', 'When you are ready, tap Fly home.', 'tip');
}
// do it yourself: the engine button (Burn / Stop engine)
function toggleEngine(f) {
  if (!f || !f.diy || mode !== 'flight' || f.outcome || !f.lifted || f.capsuleOnly || f.needDrop || f.ap) return;
  if (f.engineOn) {
    f.engineOn = false; sound.burst(0.3, 500, 0.3);
    const o = orbitInfo(f);
    if (!f.wasOrbit && f.alt < ATM_TOP && (o.escape || o.apo > ATM_TOP))
      say(f, 'coast2', 'Why stop? You keep flying up on your speed. The fuel waits for the big push at the top.', 'why', { replaces: ['dcoast0'] });
  } else if (resumeBurn(f)) { f.burnPressed = true; sound.burst(0.4, 900, 0.5); }
}
function doDrop() {
  const f = F; if (!f || !f.needDrop) return;
  const d = stackG.drops[0];
  const ox = f.x, oy = f.y;
  if (!dropStage(f, d ? d.h : 0)) return;
  if (d) { stackG.drops.shift(); shed(d.g, ox, oy, f, 3); shiftStack(d.h, stackG.drops.length ? 1.25 : ENGINES[stage(f).engine].bellR); }
  sound.burst(0.5, 1100, 0.5);
  say(f, 'stage2', 'Stage dropped! The next engine lights up.', 'now', { urgent: true, replaces: ['stage0', 'stage1'] });
  say(f, 'stage3', 'Why drop it? An empty tank is just extra weight. A lighter rocket speeds up more.', 'why');
  layoutFuel(f);
}
function doSeparate() {
  const f = F; if (!f || f.capsuleOnly || !stackG.upper) return;
  const ox = f.x, oy = f.y, h = stackG.upperH;
  if (!separateCapsule(f, h)) return;
  shed(stackG.upper, ox, oy, f, 2); stackG.upper = null;
  shiftStack(h, 0.5);
  sound.burst(0.5, 1100, 0.5);
  layoutFuel(f);
}
function openChute(f) {
  if (f.chuteOn) return;
  if (f.engineOn && fuelLeft(f) > 0) { if (!f.diy) return; f.engineOn = false; }
  f.chuteOn = true; chute.visible = true; sound.burst(0.5, 1200, 0.35);
  say(f, 'chute1', 'Parachute open! The big canopy catches lots of air.', 'now', { urgent: true, replaces: ['chute0', 'dchute0', 'dchute1', 'dchute2'] });
  say(f, 'chute2', 'Why slower? Air pushes back on the big canopy. Down low the air is thick, so it pushes hard.', 'why');
}

// fuel bar: one piece per stage, the top piece is the top stage
function layoutFuel(f) {
  ui.fuelTrack.innerHTML = '';
  if (f.capsuleOnly) { ui.fuelTrack.parentElement.hidden = true; return; }
  ui.fuelTrack.parentElement.hidden = false;
  for (let i = f.stages.length - 1; i >= f.si; i--) {
    const seg = document.createElement('div'); seg.className = 'fseg';
    const fill = document.createElement('div'); fill.className = 'fuel-fill'; seg.appendChild(fill);
    seg.dataset.i = i; ui.fuelTrack.appendChild(seg);
  }
}
function updateFuel(f) {
  for (const seg of ui.fuelTrack.children) {
    const s = f.stages[+seg.dataset.i]; const fr = s.fuel / s.fuelMax;
    const fill = seg.firstChild; fill.style.height = (fr * 100).toFixed(1) + '%'; fill.classList.toggle('low', fr < 0.2);
  }
}

function startFlight() {
  if (mode !== 'hangar') return;
  F = newFlight(); mode = 'flight';
  for (const k of Object.keys(save.seen)) save.seen[k] = true; writeSave();
  parts.length = 0; rocket.visible = true; chute.visible = false; chute.scale.setScalar(0.01); plasma.visible = false;
  setLean(0); simAcc = 0;
  ui.hangar.hidden = true; ui.flight.hidden = false; document.body.classList.add('flying');
  ui.card.hidden = true; ui.mapWrap.hidden = true; ui.act.hidden = true; ui.warp.hidden = true;
  ui.progGoal.style.backgroundImage = progIcon();
  ui.prog.hidden = !progGoal();
  layoutFuel(F); actKind = '';
  guideClear(); guide.log.length = 0; ui.eng.hidden = true; ui.eng.dataset.on = ''; ui.flight.classList.remove('pair');
}
function toHangar() {
  if (F) { save.worldT = Math.max(save.worldT, F.T0 + F.t); writeSave(); }
  mode = 'hangar'; F = null; parts.length = 0; guideClear();
  ui.card.hidden = true; ui.mapWrap.hidden = true; ui.flight.hidden = true; ui.hangar.hidden = false;
  document.body.classList.remove('flying');
  rocket.visible = true; chute.visible = false; plasma.visible = false; camSmooth = null;
  ui.heatGlow.style.opacity = 0;
  sound.engine(0, 1);
  refreshHangar();
}
function progIcon() {
  const g = currentGoal();
  const svg = !g || g.id === 'clouds'
    ? '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 80"><path d="M30 66c-12 0-20-8-20-18s8-18 19-18c3-12 13-20 26-20 14 0 25 9 27 22 11 0 20 8 20 17s-8 17-19 17z" fill="#fff"/></svg>'
    : g.id === 'orbit'
    ? '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="5" fill="#5f9be0"/><ellipse cx="12" cy="12" rx="10.5" ry="7" fill="none" stroke="#7fd69b" stroke-width="2"/></svg>'
    : '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M12 2l3 7 7 .6-5.4 4.6 1.7 7.3L12 17.6 5.7 21.5l1.7-7.3L2 9.6 9 9z" fill="#ffd36a"/></svg>';
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

// ---------------------------------------------------------------- the planet picture for the map (same land and sea as the flight view)
function fract(x) { return x - Math.floor(x); }
function hash13(x, y, z) {
  x = fract(x * 0.1031); y = fract(y * 0.1031); z = fract(z * 0.1031);
  const d = x * (z + 31.32) + y * (y + 31.32) + z * (x + 31.32);
  x += d; y += d; z += d; return fract((x + y) * z);
}
function vnoise(x, y, z) {
  const ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z);
  let fx = x - ix, fy = y - iy, fz = z - iz;
  fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy); fz = fz * fz * (3 - 2 * fz);
  const L = (a, b, t) => a + (b - a) * t;
  const a = hash13(ix, iy, iz), b = hash13(ix + 1, iy, iz), c = hash13(ix, iy + 1, iz), d = hash13(ix + 1, iy + 1, iz);
  const e = hash13(ix, iy, iz + 1), g = hash13(ix + 1, iy, iz + 1), h = hash13(ix, iy + 1, iz + 1), k = hash13(ix + 1, iy + 1, iz + 1);
  return L(L(L(a, b, fx), L(c, d, fx), fy), L(L(e, g, fx), L(h, k, fx), fy), fz);
}
function fbm(x, y, z, oct) {
  let a = 0.5, s = 0;
  for (let i = 0; i < oct; i++) { s += a * vnoise(x, y, z); x = x * 2.03 + 1.7; y = y * 2.03 + 9.2; z = z * 2.03 + 3.1; a *= 0.5; }
  return s;
}
const sstep = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
let planetImg = null;
function makePlanetImage(N, done) {
  const cv = document.createElement('canvas'); cv.width = cv.height = N;
  const g = cv.getContext('2d'); const img = g.createImageData(N, N); const px = img.data;
  const sun = [-0.45, 0.62, 0.64]; const sl = Math.hypot(...sun); sun[0] /= sl; sun[1] /= sl; sun[2] /= sl;
  let row = 0;
  const work = () => {
    const end = Math.min(N, row + 24);
    for (; row < end; row++) {
      for (let col = 0; col < N; col++) {
        const u = (col + 0.5) / N * 2 - 1, v = 1 - (row + 0.5) / N * 2, rr = u * u + v * v;
        if (rr > 1) continue;
        const nz = Math.sqrt(1 - rr), nx = u, ny = v;
        let c = fbm(nx * 2.6 + 3.1, ny * 2.6 + 1.7, nz * 2.6 + 5.2, 5);
        const sd = Math.hypot(nx, ny - 1, nz) * R;
        const c0 = c;
        c = Math.max(c, c + (0.56 - c) * Math.exp(-Math.pow(sd / 90000, 2)));
        const land = sstep(0.5, 0.512, c);
        const m = fbm(nx * 32 + 7, ny * 32 + 7, nz * 32 + 7, 3);
        const dryT = sstep(0.5, 0.75, m);
        let lr = 0.08 + (0.22 - 0.08) * dryT, lg = 0.16 + (0.19 - 0.16) * dryT, lb = 0.045 + (0.11 - 0.045) * dryT;
        const rk = sstep(0.62, 0.74, c0) * (1 - Math.exp(-Math.pow(sd / 60000, 2)));
        lr += (0.17 - lr) * rk; lg += (0.16 - lg) * rk; lb += (0.15 - lb) * rk;
        const st = sstep(0.44, 0.5, c);
        const sr = 0.008 + 0.012 * st, sg = 0.03 + 0.05 * st, sb = 0.07 + 0.04 * st;
        let r = sr + (lr - sr) * land, gg = sg + (lg - sg) * land, b = sb + (lb - sb) * land;
        const ndl = Math.max(0, nx * sun[0] + ny * sun[1] + nz * sun[2]);
        const light = 4.6 * ndl + 0.55;           // brighter night side than real, so the map stays readable
        r *= light; gg *= light; b *= light;
        // air haze toward the rim
        const haze = Math.pow(1 - nz, 2.2) * 0.9 * (0.35 + ndl);
        r += 0.10 * haze; gg += 0.22 * haze; b += 0.55 * haze;
        const tm = (x) => Math.pow(1 - Math.exp(-x * 1.05), 1 / 2.2) * 255;
        const o = (row * N + col) * 4;
        px[o] = tm(r); px[o + 1] = tm(gg); px[o + 2] = tm(b);
        px[o + 3] = 255 * Math.min(1, (1 - Math.sqrt(rr)) * N * 0.5);   // soft edge
      }
    }
    if (row < N) setTimeout(work, 0);
    else { g.putImageData(img, 0, 0); planetImg = cv; done && done(); }
  };
  work();
}

// ---------------------------------------------------------------- map (zoomed-out planet + predicted path)
// Drawn with a plain 2D canvas (no WebGL lines), so it looks the same on every phone.
const MAPCOL = { orbit: '#7fd69b', almost: '#ffd36a', fall: '#ff9a4d', away: '#9cc7ff' };
function pathState(f) {
  if (!f.lifted || f.outcome === 'landed' || f.outcome === 'crash') return { path: null, kind: 'none' };
  const p = conicPath(f.x, f.y, f.vx, f.vy);
  const o = orbitInfo(f);
  let kind = 'fall';
  if (p.escape) kind = 'away';
  else if (p.wraps && o.peri > ATM_TOP) kind = 'orbit';
  else if (p.wraps) kind = 'almost';
  return { path: p, kind, o };
}
// the long path (patched conics), worked out a few times a second
function longPath(f) {
  const now = performance.now();
  if (!f.pred || now - f.predT > (f.engineOn ? 150 : 400)) { f.pred = predictFrom(f, { maxT: 700000, turns: 1.02 }); f.predT = now; }
  return f.pred;
}
function mapFrame(f) {
  const o = orbitInfo(f);
  if (f.inMoon) return 'moon';
  if (MOON_GOALS.includes(currentGoal()?.id) && f.wasOrbit) return 'system';
  if (f.moonVisited || f.alt > 1500000 || (!o.escape && o.apo > 1800000) || (o.escape && f.alt > ATM_TOP)) return 'system';
  return 'planet';
}
function drawPlanetView(g, w, h, f, opt) {
  const frame = mapFrame(f);
  if (frame !== 'planet') return drawFarView(g, w, h, f, opt, frame);
  const { path, kind } = pathState(f);
  const mini = !!opt.mini;
  // framing: the whole planet once the path goes far around; otherwise zoom in on the flight so the path is big
  const pts = [[0, R], [f.x, f.y]];
  if (path) for (let i = 0; i < path.pts.length; i += 4) pts.push(path.pts[i]);
  if (path && path.pts.length) pts.push(path.pts[path.pts.length - 1]);
  for (let i = 0; i < f.track.length; i += 3) pts.push(f.track[i]);
  let maxAng = 0, maxR = R;
  for (const p of pts) { maxAng = Math.max(maxAng, Math.abs(Math.atan2(p[0], p[1]))); maxR = Math.max(maxR, Math.hypot(p[0], p[1])); }
  const orbStuff = !mini && f.wasOrbit && (save.sats.length || save.station);
  if (orbStuff) for (const sa of save.sats) maxR = Math.max(maxR, Math.min(R * 3.2, kepApo(sa.kep) + R));
  let cx0, cy0, ext;
  const padTop = opt.padTop || 0, padBot = opt.padBot || 0, availH = h - padTop - padBot;
  if (mini || kind === 'orbit' || kind === 'almost' || kind === 'away' || maxAng > 0.6 || maxR > R * 1.35) {
    cx0 = 0; cy0 = 0; ext = Math.min(R * 3.2, Math.max(R * (mini ? 1.16 : 1.22), maxR * 1.06));
    if (mini) ext = Math.min(ext, R * 1.7);
  } else {
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (const p of pts) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    const half = Math.max(6000, (x1 - x0) * 0.62, (y1 - y0) * 0.62 * Math.max(1, w / availH));
    cx0 = (x0 + x1) / 2; cy0 = (y0 + y1) / 2 - half * 0.18; ext = half;
  }
  const s = Math.min(w, availH) * (mini ? 0.5 : 0.44) / ext;
  const cx = w / 2 - cx0 * s, cy = padTop + availH / 2 + cy0 * s;
  const P = (x, y) => [cx + x * s, cy - y * s];
  const Rpx = R * s;
  if (!mini) drawStars(g, w, h);
  const zoomedIn = Rpx > 1400;
  if (zoomedIn) {
    // close up: a huge circle would be blocky (and risky for some browsers), so draw just the piece of ground in view
    const ac = Math.atan2(cx0, cy0), span = Math.min(Math.PI, (Math.max(w, h) / s) / R * 1.2 + 0.002);
    const surf = [];
    for (let i = 0; i <= 48; i++) { const a = ac - span + 2 * span * i / 48; surf.push(P(R * Math.sin(a), R * Math.cos(a))); }
    const deep = (Math.max(w, h) * 2) / s;
    g.beginPath(); surf.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y));
    for (let i = 48; i >= 0; i--) { const a = ac - span + 2 * span * i / 48; const [x, y] = P((R - deep) * Math.sin(a), (R - deep) * Math.cos(a)); g.lineTo(x, y); }
    g.closePath();
    const [tx, ty] = P(R * Math.sin(ac), R * Math.cos(ac)), [bx, by] = P((R - 60 / s) * Math.sin(ac), (R - 60 / s) * Math.cos(ac));
    const gg = g.createLinearGradient(tx, ty, bx, by); gg.addColorStop(0, '#567f40'); gg.addColorStop(1, '#22391d');
    g.fillStyle = gg; g.fill();
    g.lineJoin = 'round';
    g.strokeStyle = 'rgba(120,175,255,.28)'; g.lineWidth = 14; strokePoly(g, surf);
    g.strokeStyle = 'rgba(200,230,255,.7)'; g.lineWidth = 2; strokePoly(g, surf);
  } else drawPlanet(g, cx, cy, Rpx, s);
  if (!mini && !zoomedIn && f.wasOrbit && (!f.ap || f.ap.say === 'wait' || f.ap.say === 'slot')) drawTimingGhost(g, P, s, f, mini);
  drawTrack(g, P, f, mini);
  drawStart(g, P, mini);
  // where we're going
  if (path && path.pts.length > 1) {
    const col = MAPCOL[kind] || MAPCOL.fall;
    const sp = path.pts.map(p => P(p[0], p[1]));
    drawPathLine(g, sp, col, mini, !!path.hit);
    if (path.hit) drawHit(g, P(path.hit[0], path.hit[1]), mini, 'Lands here');
  }
  if (!mini && !zoomedIn) drawOrbiters(g, P, s, f, false);
  drawRocketMark(g, P, f, mini);
  return kind;
}
function drawStars(g, w, h) {
  g.fillStyle = 'rgba(255,255,255,.55)';
  for (let i = 0; i < 70; i++) { const x = fract(Math.sin(i * 12.9898) * 43758.5) * w, y = fract(Math.sin(i * 78.233) * 12345.6) * h; g.fillRect(x, y, i % 7 ? 1 : 1.6, i % 7 ? 1 : 1.6); }
}
function drawPlanet(g, cx, cy, Rpx, s) {
  // air: a thin glowing shell
  const ra = Math.max(Rpx + 2, (R + ATM_TOP) * s);
  const at = g.createRadialGradient(cx, cy, Rpx * 0.985, cx, cy, ra);
  at.addColorStop(0, 'rgba(120,175,255,.55)'); at.addColorStop(0.5, 'rgba(110,170,255,.22)'); at.addColorStop(1, 'rgba(110,170,255,0)');
  g.fillStyle = at; g.beginPath(); g.arc(cx, cy, ra, 0, Math.PI * 2); g.fill();
  if (planetImg && Rpx > 3) g.drawImage(planetImg, cx - Rpx, cy - Rpx, Rpx * 2, Rpx * 2);
  else {
    const pg = g.createRadialGradient(cx - Rpx * 0.4, cy - Rpx * 0.4, Rpx * 0.1, cx, cy, Math.max(1, Rpx));
    pg.addColorStop(0, '#4f7fb8'); pg.addColorStop(1, '#13284a');
    g.fillStyle = pg; g.beginPath(); g.arc(cx, cy, Math.max(2, Rpx), 0, Math.PI * 2); g.fill();
  }
}
function drawMoonDisc(g, x, y, rpx, flags, T) {
  rpx = Math.max(rpx, 5);
  const mg = g.createRadialGradient(x - rpx * 0.35, y - rpx * 0.35, rpx * 0.1, x, y, rpx);
  mg.addColorStop(0, '#d9d5cd'); mg.addColorStop(1, '#6f6b65');
  g.fillStyle = mg; g.beginPath(); g.arc(x, y, rpx, 0, Math.PI * 2); g.fill();
  if (rpx > 14) {
    g.fillStyle = 'rgba(80,76,72,.45)';
    for (let i = 0; i < 9; i++) { const a = i * 2.39996, rr = rpx * (0.15 + 0.6 * fract(i * 0.618)); g.beginPath(); g.arc(x + Math.cos(a) * rr, y + Math.sin(a) * rr, rpx * (0.05 + 0.08 * fract(i * 0.37)), 0, Math.PI * 2); g.fill(); }
  }
  if (flags && rpx > 9) for (const fl of save.flags) {   // little flags where people landed
    const a = moonAngle(T) + fl.a, fx = x + Math.cos(a) * rpx, fy = y - Math.sin(a) * rpx;
    g.strokeStyle = '#fff8ec'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(fx, fy); g.lineTo(fx + Math.cos(a) * 8, fy - Math.sin(a) * 8); g.stroke();
    g.fillStyle = '#f07a2e'; g.fillRect(fx + Math.cos(a) * 8 - 1, fy - Math.sin(a) * 8 - 1, 6, 4);
  }
}
const SATCOL = { weather: '#5fa8e8', relay: '#7fd69b', telescope: '#b79cff' };
function drawOrbiters(g, P, s, f, small) {
  const T = f ? f.T0 + f.t : save.worldT;
  // relay links (green when they can see each other, red when the planet is in the way)
  const relays = save.sats.filter(x => x.kind === 'relay').map(x => kepAt(x.kep, T));
  if (relays.length >= 2) {
    const ring = relayRing(relays);
    g.setLineDash([4, 5]); g.lineWidth = 1.6;
    for (const l of ring.links) { g.strokeStyle = l.clear ? 'rgba(127,214,155,.75)' : 'rgba(255,106,74,.6)'; const a = P(l.a.x, l.a.y), b = P(l.b.x, l.b.y); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); }
    g.setLineDash([]);
  }
  for (const sa of save.sats) {
    const p = kepAt(sa.kep, T), [x, y] = P(p.x, p.y), col = SATCOL[sa.kind] || '#fff';
    g.strokeStyle = 'rgba(0,0,0,.7)'; g.lineWidth = 4.5; g.beginPath(); g.moveTo(x - 9, y); g.lineTo(x + 9, y); g.stroke();
    g.strokeStyle = col; g.lineWidth = 2.4; g.beginPath(); g.moveTo(x - 9, y); g.lineTo(x + 9, y); g.stroke();
    g.fillStyle = col; g.strokeStyle = 'rgba(0,0,0,.8)'; g.lineWidth = 1.5; g.fillRect(x - 3.5, y - 3.5, 7, 7); g.strokeRect(x - 3.5, y - 3.5, 7, 7);
  }
  if (save.station) {
    const p = kepAt(save.station.kep, T), [x, y] = P(p.x, p.y);
    g.fillStyle = '#ffd36a'; g.strokeStyle = 'rgba(0,0,0,.75)'; g.lineWidth = 1.5;
    g.fillRect(x - 6, y - 2, 12, 4); g.strokeRect(x - 6, y - 2, 12, 4); g.fillRect(x - 1.5, y - 7, 3, 14); g.strokeRect(x - 1.5, y - 7, 3, 14);
    if (!small) label(g, `Station (${save.station.modules.length})`, x, y - 16, '#ffe2a0');
  }
}
// "burn when ... is here": a ghost of the target where it should be for a burn now
function drawTimingGhost(g, P, s, f, mini) {
  if (!inOrbit(f) || f.inMoon) return;
  let w = null, rT = 0, lab = '', col = '#d7ccff';
  if (!f.payloadKind && (goalIs(...MOON_GOALS) || (save.reached.moonhome && f.legs)) && !f.moonVisited) { w = moonWindow(f); rT = MOON_A; lab = 'Burn when the Moon is here'; }
  else if (f.payloadKind === 'module' && save.station && f.diy) { w = stationWindow(f, save.station.kep); rT = w.rT; lab = 'Burn when the station is here'; col = '#ffe2a0'; }
  else if (f.payloadKind === 'relay' && f.diy) { w = relayWindow(f, save.sats.filter(x => x.kind === 'relay').map(x => x.kep)); if (w) { rT = RELAY_R; lab = 'Burn when the open spot is here'; col = '#a6ecbb'; } }
  if (!w) return;
  const gx = Math.cos(w.ghost) * rT, gy = Math.sin(w.ghost) * rT, [x, y] = P(gx, gy);
  const ready = Math.abs(w.err) < 0.06;
  g.setLineDash([5, 5]); g.strokeStyle = ready ? '#7fd69b' : col; g.lineWidth = 2.2;
  g.beginPath(); g.arc(x, y, Math.max(9, (rT === MOON_A ? MOON_R : 4000) * s), 0, Math.PI * 2); g.stroke(); g.setLineDash([]);
  if (!mini) label(g, ready ? 'Burn now!' : lab, x, y + 22, ready ? '#a6ecbb' : col);
}
function drawTrack(g, P, f, mini) {
  if (f.track.length < 2) return;
  g.strokeStyle = 'rgba(255,248,236,.6)'; g.lineWidth = mini ? 1 : 2; g.setLineDash(mini ? [2, 2] : [3, 4]); g.beginPath();
  f.track.forEach((p, i) => { const [a, b] = P(p[0], p[1]); i ? g.lineTo(a, b) : g.moveTo(a, b); });
  const [rx, ry] = P(f.x, f.y); g.lineTo(rx, ry); g.stroke(); g.setLineDash([]);
}
function drawStart(g, P, mini) {
  const [sx, sy] = P(0, R);
  const fl = mini ? 7 : 16;
  g.lineCap = 'round';
  g.strokeStyle = 'rgba(0,0,0,.6)'; g.lineWidth = mini ? 3 : 4; g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx, sy - fl); g.stroke();
  g.strokeStyle = '#fff8ec'; g.lineWidth = mini ? 1.4 : 2; g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx, sy - fl); g.stroke();
  g.fillStyle = '#f07a2e'; g.beginPath(); g.moveTo(sx, sy - fl); g.lineTo(sx + fl * 0.6, sy - fl * 0.8); g.lineTo(sx, sy - fl * 0.6); g.closePath(); g.fill();
  if (!mini) label(g, 'Start', sx, sy - fl - 10, '#fff8ec');
}
function drawPathLine(g, sp, col, mini, ends) {
  g.lineJoin = 'round'; g.lineCap = 'round';
  g.strokeStyle = 'rgba(0,0,0,.55)'; g.lineWidth = mini ? 3.4 : 8; strokePoly(g, sp);
  g.strokeStyle = col; g.lineWidth = mini ? 1.8 : 4.5; strokePoly(g, sp);
  // arrows along the path: which way you are going
  const every = mini ? 34 : 64; let acc = every * 0.55; let arrows = 0;
  for (let i = 1; i < sp.length; i++) {
    const dx = sp[i][0] - sp[i - 1][0], dy = sp[i][1] - sp[i - 1][1], L = Math.hypot(dx, dy);
    if (L < 1e-6) continue;
    acc += L;
    if (acc >= every && (!ends || i < sp.length - 2)) { acc = 0; arrows++; arrow(g, sp[i][0], sp[i][1], Math.atan2(dy, dx), mini ? 4.2 : 9, col); }
  }
  if (!arrows && sp.length > 2) {   // a short path still gets one arrow in its middle
    const m = Math.floor(sp.length / 2), a0 = sp[m - 1], a1 = sp[m];
    arrow(g, a1[0], a1[1], Math.atan2(a1[1] - a0[1], a1[0] - a0[0]), mini ? 4.2 : 9, col);
  }
}
function drawHit(g, hp, mini, text) {
  const [hx, hy] = hp, k = mini ? 3.5 : 8;
  g.strokeStyle = 'rgba(0,0,0,.6)'; g.lineWidth = mini ? 3.5 : 6;
  g.beginPath(); g.moveTo(hx - k, hy - k); g.lineTo(hx + k, hy + k); g.moveTo(hx + k, hy - k); g.lineTo(hx - k, hy + k); g.stroke();
  g.strokeStyle = '#ff6a4a'; g.lineWidth = mini ? 1.8 : 3.2;
  g.beginPath(); g.moveTo(hx - k, hy - k); g.lineTo(hx + k, hy + k); g.moveTo(hx + k, hy - k); g.lineTo(hx - k, hy + k); g.stroke();
  if (!mini && text) label(g, text, hx, hy + 22, '#ffb49a');
}
function drawRocketMark(g, P, f, mini, vx, vy) {
  const [rx, ry] = P(f.x, f.y);
  vx = vx ?? f.vx; vy = vy ?? f.vy;
  const v = Math.hypot(vx, vy);
  const ang = v > 3 ? Math.atan2(-vy, vx) : Math.atan2(-Math.cos(f.heading), Math.sin(f.heading));
  const k = mini ? 5.5 : 11;
  g.save(); g.translate(rx, ry); g.rotate(ang);
  g.beginPath(); g.moveTo(k * 1.25, 0); g.lineTo(-k * 0.8, k * 0.75); g.lineTo(-k * 0.35, 0); g.lineTo(-k * 0.8, -k * 0.75); g.closePath();
  g.fillStyle = '#fff8ec'; g.strokeStyle = 'rgba(0,0,0,.7)'; g.lineWidth = mini ? 1.2 : 2; g.fill(); g.stroke();
  g.restore();
  if (!mini) {
    const pulse = 0.5 + 0.5 * Math.sin(clock * 4);
    g.strokeStyle = `rgba(255,154,77,${0.35 + 0.4 * pulse})`; g.lineWidth = 2;
    g.beginPath(); g.arc(rx, ry, k * 1.6 + pulse * 4, 0, Math.PI * 2); g.stroke();
  }
}
// far views: the planet and the Moon's orbit ('system'), or close around the Moon ('moon')
const MOONCOL = '#d7ccff';
function drawFarView(g, w, h, f, opt, frame) {
  const mini = !!opt.mini, T = f.T0 + f.t;
  const padTop = opt.padTop || 0, padBot = opt.padBot || 0, availH = h - padTop - padBot;
  const p = f.onMoon ? { pts: [], end: 'moon' } : longPath(f);
  const mp = moonPos(T);
  let cx0 = 0, cy0 = 0, ext;
  // points to draw: real positions (planet frame), or relative to the Moon now ('moon' frame)
  const pts = p.pts.map(q => {
    if (frame !== 'moon' || !q[3]) return [q[0], q[1], q[3]];
    const m = moonPos(T + q[2]); return [q[0] - m[0] + mp[0], q[1] - m[1] + mp[1], q[3]];
  });
  const inSoi = frame === 'moon' ? pts.filter(q => q[2]) : pts;
  if (frame === 'moon') {
    cx0 = mp[0]; cy0 = mp[1];
    let far = MOON_R * 1.25;
    for (const q of inSoi) far = Math.max(far, Math.min(MOON_SOI * 1.05, Math.hypot(q[0] - mp[0], q[1] - mp[1]) * 1.05));
    far = Math.max(far, Math.hypot(f.x - mp[0], f.y - mp[1]) * 1.1);
    ext = Math.min(MOON_SOI * 1.08, far);
  } else ext = MOON_A * 1.13;
  if (mini) ext = frame === 'moon' ? Math.min(ext, Math.max(MOON_R * 1.6, Math.hypot(f.x - mp[0], f.y - mp[1]) * 1.25)) : ext;
  const s = Math.min(w, availH) * (mini ? 0.5 : 0.46) / ext;
  const cx = w / 2 - cx0 * s, cy = padTop + availH / 2 + cy0 * s;
  const P = (x, y) => [cx + x * s, cy - y * s];
  if (!mini) drawStars(g, w, h);
  // the Moon's orbit and its pull
  if (frame === 'system') {
    const [ox, oy] = P(0, 0);
    g.setLineDash([3, 6]); g.strokeStyle = 'rgba(215,204,255,.35)'; g.lineWidth = 1.5; g.beginPath(); g.arc(ox, oy, MOON_A * s, 0, Math.PI * 2); g.stroke(); g.setLineDash([]);
    drawPlanet(g, ox, oy, R * s, s);
    if (!mini) drawOrbiters(g, P, s, f, true);
  }
  const [mx, my] = P(mp[0], mp[1]);
  g.fillStyle = 'rgba(215,204,255,.07)'; g.strokeStyle = 'rgba(215,204,255,.35)'; g.lineWidth = 1.2; g.setLineDash([2, 5]);
  g.beginPath(); g.arc(mx, my, MOON_SOI * s, 0, Math.PI * 2); g.fill(); g.stroke(); g.setLineDash([]);
  drawMoonDisc(g, mx, my, MOON_R * s, frame === 'moon', T);
  if (!mini && frame === 'system') label(g, 'Moon', mx, my - Math.max(14, MOON_R * s + 12), '#e6e0ff');
  if (!mini && frame === 'moon' && MOON_SOI * s < Math.max(w, h)) label(g, 'The Moon\'s pull', mx, my - MOON_SOI * s - 10, 'rgba(215,204,255,.8)');
  if (!mini && frame === 'system' && f.wasOrbit && (!f.ap || f.ap.say === 'wait')) drawTimingGhost(g, P, s, f, mini);
  if (frame === 'system') drawTrack(g, P, f, mini);
  // the path: planet part in its usual colour, the part in the Moon's pull in lavender
  const endsAt = p.end;
  const kind = endsAt === 'air' ? 'fall' : endsAt === 'far' ? 'away' : endsAt === 'moon' ? 'moonhit' : 'orbit';
  if (pts.length > 1) {
    let seg = [], segIn = pts[0][2];
    const flush = (last) => {
      if (seg.length < 2) return;
      const col = segIn ? MOONCOL : (kind === 'fall' ? MAPCOL.fall : kind === 'away' ? MAPCOL.away : MAPCOL.orbit);
      drawPathLine(g, seg.map(q => P(q[0], q[1])), col, mini, last && (endsAt === 'air' || endsAt === 'moon'));
    };
    for (const q of pts) {
      if (q[2] !== segIn) { seg.push(q); flush(false); seg = [q]; segIn = q[2]; }
      else seg.push(q);
      if (frame === 'moon' && !q[2] && seg.length > 1 && !segIn) { /* outside the pull: keep it short in the Moon view */ }
    }
    flush(true);
  }
  // markers: where the Moon's pull starts, closest pass, hits
  if (!mini && p.soiIn && frame === 'system') {
    const [sx, sy] = P(p.soiIn.x, p.soiIn.y);
    g.fillStyle = MOONCOL; g.beginPath(); g.arc(sx, sy, 5, 0, Math.PI * 2); g.fill();
    // the ghost Moon: where the Moon will be when you get there
    const [gx, gy] = P(p.soiIn.mx, p.soiIn.my);
    g.setLineDash([4, 4]); g.strokeStyle = 'rgba(215,204,255,.7)'; g.lineWidth = 1.8;
    g.beginPath(); g.arc(gx, gy, Math.max(7, MOON_R * s), 0, Math.PI * 2); g.stroke(); g.setLineDash([]);
    label(g, 'Meets the Moon here', gx, gy + 24, '#e6e0ff');
  }
  if (p.hitMoon) {
    const m = frame === 'moon' ? (() => { const mm = moonPos(T + p.hitMoon.t); return [p.hitMoon.x - mm[0] + mp[0], p.hitMoon.y - mm[1] + mp[1]]; })() : [p.hitMoon.x, p.hitMoon.y];
    drawHit(g, P(m[0], m[1]), mini, frame === 'moon' ? 'Hits the Moon here' : '');
  } else if (!mini && frame === 'moon' && p.closest && p.moonPe) {
    const c = p.closest, mm = moonPos(T + c.t), [qx, qy] = P(c.x - mm[0] + mp[0], c.y - mm[1] + mp[1]);
    g.fillStyle = '#fff8ec'; g.beginPath(); g.arc(qx, qy, 4.5, 0, Math.PI * 2); g.fill();
    label(g, `Closest: ${Math.round((p.moonPe - MOON_R) / 1000)} km up`, qx, qy - 16, '#fff8ec');
  }
  if (p.air && frame === 'system') drawHit(g, P(p.air.x, p.air.y), mini, mini ? '' : 'Home!');
  if (frame === 'moon' && f.onMoon) { /* standing: just the mark */ }
  const B = bodyRel(f);
  drawRocketMark(g, P, f, mini, frame === 'moon' ? B.vx : f.vx, frame === 'moon' ? B.vy : f.vy);
  return frame === 'moon' ? (p.hitMoon ? 'moonhit' : f.onMoon ? 'onmoon' : 'moonpass') : (p.soiIn ? 'tomoon' : kind);
}
function strokePoly(g, sp) { g.beginPath(); g.moveTo(sp[0][0], sp[0][1]); for (let i = 1; i < sp.length; i++) g.lineTo(sp[i][0], sp[i][1]); g.stroke(); }
function arrow(g, x, y, a, k, col) {
  g.save(); g.translate(x, y); g.rotate(a);
  g.beginPath(); g.moveTo(k, 0); g.lineTo(-k * 0.7, k * 0.8); g.lineTo(-k * 0.7, -k * 0.8); g.closePath();
  g.fillStyle = col; g.strokeStyle = 'rgba(0,0,0,.6)'; g.lineWidth = 1.5; g.fill(); g.stroke(); g.restore();
}
function label(g, t, x, y, col) {
  g.font = '700 14px "Atkinson Hyperlegible", system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineWidth = 4; g.strokeStyle = 'rgba(4,7,14,.85)'; g.strokeText(t, x, y); g.fillStyle = col; g.fillText(t, x, y);
}
function fitCanvas(cv) {
  const w = cv.clientWidth, h = cv.clientHeight, pr = Math.min(2, window.devicePixelRatio || 1);
  if (!w || !h) return null;
  if (cv.width !== Math.round(w * pr) || cv.height !== Math.round(h * pr)) { cv.width = Math.round(w * pr); cv.height = Math.round(h * pr); }
  const g = cv.getContext('2d'); g.setTransform(pr, 0, 0, pr, 0, 0); g.clearRect(0, 0, w, h);
  return { g, w, h };
}
const MAPCAP = {
  pad: 'This is your planet. You start at the flag.',
  fall: 'Your path comes back down to the ground at the X.',
  almost: 'Almost all the way around! The air down low will slow you down.',
  orbit: 'All the way around! The green line never touches the ground. That is an orbit.',
  away: 'You are going so fast you will fly away from the planet!',
  tomoon: 'Your path reaches the Moon! Purple shows where the Moon\'s pull bends it.',
  moonpass: 'Purple: your path in the Moon\'s pull. Its pull bends your path around it.',
  moonhit: 'Your path runs into the Moon at the X. Slow down to land!',
  onmoon: 'You are on the Moon! The big planet in the sky is home.',
};
function drawMap() {
  if (ui.mapWrap.hidden || !F) return;
  const c = fitCanvas(ui.map); if (!c) return;
  const kind = drawPlanetView(c.g, c.w, c.h, F, { padTop: 70, padBot: 110 });
  let cap = !F.lifted ? MAPCAP.pad : (MAPCAP[kind] || MAPCAP.fall);
  if (F.engineOn && fuelLeft(F) > 0 && F.lifted && kind !== 'orbit' && !F.inMoon) cap = 'The engine is still pushing, so your path keeps growing. ' + cap;
  if (F.lifted && kind !== 'none' && !['onmoon', 'moonhit'].includes(kind)) cap += ' The arrows show which way you are going.';
  if (F.wasOrbit && inOrbit(F) && !F.inMoon && !F.ap && (goalIs(...MOON_GOALS) || (save.reached.moonhome && F.legs)) && !F.moonVisited && !F.payloadKind)
    cap = F.diy ? 'Wait until the Moon reaches the dashed ghost Moon. Then lean flat forward and burn until your path reaches the Moon.' : 'Tap To the Moon: the helper waits until the Moon reaches the dashed ghost, then burns.';
  if (save.sats.some(x => x.kind === 'relay') && !F.inMoon && kind === 'orbit') { const r = relayRing(save.sats.filter(x => x.kind === 'relay').map(x => kepAt(x.kep, F.T0 + F.t))); if (r.n >= 2) cap += r.ok ? ' Your relays make a ring!' : ' Green dashes: relays that can see each other.'; }
  if (ui.mapCap.textContent !== cap) ui.mapCap.textContent = cap;
}
function drawMini() {
  if (!F || ui.flight.hidden) return;
  const c = fitCanvas(ui.mini); if (!c) return;
  c.g.save(); c.g.beginPath(); c.g.arc(c.w / 2, c.h / 2, c.w / 2, 0, Math.PI * 2); c.g.clip();
  drawPlanetView(c.g, c.w, c.h, F, { mini: true });
  c.g.restore();
}

// ---------------------------------------------------------------- per-frame update
const tmpV = new THREE.Vector3(), tmpQ = new THREE.Quaternion(), Z = new THREE.Vector3(0, 0, 1), Y = new THREE.Vector3(0, 1, 0);
let numsT = 0, mapT = 0, miniT = 0, trackT = 0, hintShown = '';
let turbo = 1;                // test hook only: run the clock faster in automated checks

function update(dtReal) {
  clock += dtReal;
  if (pop > 0) pop = Math.max(0, pop - dtReal * 3);

  if (F && (mode === 'flight' || mode === 'result' || mode === 'paused')) {
    const f = F;
    const st = stage(f), burning = f.engineOn && st && st.fuel > 0;
    const vr = vRadial(f);
    // speed up the slow parts (coasting, going around, hanging under the parachute)
    let sp = 1;
    const orbiting = f.wasOrbit && !f.engineOn && !f.retro && !f.inMoon && !f.ap && f.alt > ATM_TOP && inOrbit(f) && orbitInfo(f).apo < 1500000;
    const aw = autoWarp(f);
    if (f.ap && f.ap.warp) sp = f.ap.warp;
    else if (aw && !(burning && f.throttle > 0)) sp = aw;
    // in the Moon's pull with landing legs: slow enough to tap Land on the Moon in time
    if (f.inMoon && !f.ap && f.legs && !f.diy && !f.moonLanded && f.balt > 1500 && fuelLeft(f) > 0) sp = Math.min(sp, 60);
    else if (f.inMoon) { const B = bodyRel(f); sp = burning || f.onMoon ? 1 : Math.max(1, Math.min(40, f.balt / (Math.hypot(B.vx, B.vy) * 6 + 1))); }
    else if (burning) sp = f.retro ? 2 : (f.diy && f.wasOrbit ? 1 : (f.alt > 15000 ? 2 : 1));
    else if (f.retro) sp = 4;
    else if (f.needDrop) sp = 1;
    else if (f.coasting) sp = vr < 260 ? 1 : (f.alt > 4000 ? 4 : 1);
    else if (f.diy && !f.wasOrbit && f.lifted && vr > 0 && f.alt > 20000 && fuelLeft(f) > 0) sp = vr < 260 ? 1 : 4;   // coasting up on your own
    else if (f.chuteOn) sp = f.alt > 60 ? 12 : 1;
    else if (orbiting) sp = save.warp;
    else if (f.alt > ATM_TOP) sp = 10;
    else if (f.plasma > 0.02) sp = 2;
    else if (f.alt > 4000) sp = 4;
    simSpeed = sp;
    if (mode === 'flight' && !f.outcome) {
      advance(f, dtReal * sp * turbo, lean, HOOKS);
      if (!f.lifted && burning && f.t > 5) { f.engineOn = false; f.outcome = 'heavy'; f.endIn = 1.2; }
      checkGoals(f);
      // the empty stage drops by itself if nobody taps
      if (f.needDrop && f.dropAuto > 0) { f.dropAuto -= dtReal; if (f.dropAuto <= 0) doDrop(); }
      // auto-open the parachute low down if nobody pressed it
      if (!f.diy && !f.engineOn && !f.chuteOn && f.lifted && !f.inMoon && !f.noCapsule && vr < 0 && f.alt < 5000) openChute(f);
      { const s2 = stage(f); guideWatch(f, f.engineOn && s2 && s2.fuel > 0); }
      trackT -= dtReal * sp; if (trackT <= 0) { f.track.push([f.x, f.y]); trackT = 2; if (f.track.length > 1500) f.track.splice(0, 2); }
    } else if (f.outcome && f.endIn > 0) {
      f.endIn -= dtReal; if (f.endIn <= 0 && mode === 'flight') finishFlight();
    }
    if (mode === 'flight') {
      // the one action button
      const k = pickAction(f);
      if (k !== actKind) { actKind = k; ui.act.hidden = !k; if (k) { ui.act.textContent = ACT_TEXT[k]; ui.act.dataset.kind = k; } }
      // do it yourself: the engine button beside the action button
      const engShow = f.diy && f.lifted && !f.outcome && !f.capsuleOnly && !f.needDrop && !f.chuteOn && !f.ap && fuelLeft(f) > 0;
      ui.eng.hidden = !engShow;
      if (engShow && ui.eng.dataset.on !== String(!!f.engineOn)) { ui.eng.dataset.on = String(!!f.engineOn); ui.eng.textContent = f.engineOn ? 'Stop engine' : 'Burn'; }
      ui.flight.classList.toggle('pair', engShow && !ui.act.hidden);
      ui.warp.hidden = !(orbiting && !f.outcome);
      ui.ff.hidden = sp === 1 || !!f.outcome || !ui.warp.hidden;
      updateLeanHint(f, burning);
      updateFuel(f);
      // progress toward the goal: height for clouds/space, sideways speed for going around
      const g = currentGoal();
      let pf = 0;
      if (g && g.alt) pf = f.alt / g.alt;
      else if (g && g.id === 'orbit') { const r = Math.hypot(f.x, f.y), vt = Math.abs(f.x * f.vy - f.y * f.vx) / r; pf = vt / Math.sqrt(9.81 * R * R / (R + ATM_TOP + 10000)); }
      pf = Math.max(0, Math.min(1, pf));
      ui.progFill.style.height = (pf * 100) + '%'; ui.progDot.style.bottom = (pf * 100) + '%';
      miniT -= dtReal; if (miniT <= 0) { drawMini(); miniT = 0.12; }
    }
    if (!ui.mapWrap.hidden) { mapT -= dtReal; if (mapT <= 0) { drawMap(); mapT = 0.1; } }
  }
  guideTick(dtReal);

  // ---- rocket transform + effects
  let base, dir, up, alt, air = 1, power = 0, body = { x: 0, y: 0, r: R, moon: false };
  if (F && mode !== 'hangar') {
    base = tmpV.set(F.x, F.y, 0).clone();
    let hd = F.heading;
    if (F.outcome === 'tipped') { F.tip = Math.min(1, F.tip + dtReal * 1.6); hd += (F.tiltSide || 1) * F.tip * F.tip * 1.35; }
    dir = new THREE.Vector3(Math.sin(hd), Math.cos(hd), 0);
    if (F.inMoon) { const mp = moonPos(F.T0 + F.t); body = { x: mp[0], y: mp[1], r: MOON_R, moon: true }; }
    up = new THREE.Vector3(F.x - body.x, F.y - body.y, 0).normalize(); alt = F.inMoon ? F.balt : F.alt; air = F.air;
    power = F.thr > 0 ? F.ign : 0;
    if (F.sputter > 0) { F.sputter -= dtReal; power = (Math.sin(F.sputter * 40) > 0.3 ? 0.6 : 0) * F.sputter; }
    if (F.capsuleOnly) power = 0;
  } else {
    base = new THREE.Vector3(0, R + PAD_H, 0); dir = Y.clone(); up = Y.clone(); alt = PAD_H;
  }
  rocket.position.copy(base);
  tmpQ.setFromUnitVectors(Y, dir); rocket.quaternion.copy(tmpQ);
  rocketBody.scale.setScalar(1 + Math.sin(pop * Math.PI) * 0.04);
  if (F && F.chuteOn) { const s = Math.max(0.02, F.chute); chute.scale.set(s, Math.sqrt(s), s); }

  const vac = 1 - air;
  const len = (rocketDims.bellR * 7 + 4) * (0.6 + 0.4 * power) * (1 + vac * 0.8);
  flameOuter.scale.set(rocketDims.bellR * (1 + vac * 2.2), len, rocketDims.bellR * (1 + vac * 2.2));
  flameCore.scale.set(rocketDims.bellR * 0.62, len * 0.55, rocketDims.bellR * 0.62);
  flameMat.uniforms.uPower.value = power; flameMat.uniforms.uVac.value = vac; flameMat.uniforms.uTime.value = clock;
  flameCoreMat.uniforms.uPower.value = power; flameCoreMat.uniforms.uVac.value = vac; flameCoreMat.uniforms.uTime.value = clock;
  flameOuter.visible = flameCore.visible = power > 0.01 && rocket.visible;
  engineLight.intensity = power * 60 * (0.85 + Math.random() * 0.3);
  engineLight.color.setHex(0xff9a4a);
  sound.engine(mode === 'flight' ? power : 0, air);

  // ---- reentry glow
  const pl = F && mode !== 'hangar' && rocket.visible ? F.plasma : 0;
  plasma.visible = pl > 0.01;
  if (plasma.visible) {
    const v = Math.hypot(F.vx, F.vy), vd = tmpDir.set(F.vx / v, F.vy / v, 0);
    const H = rocketDims.height, c = Math.abs(vd.dot(dir));
    const center = base.clone().addScaledVector(dir, H * 0.5);
    const front = center.addScaledVector(vd, c * H * 0.5 + (1 - c) * 1.3 + 0.4);
    plasma.position.copy(front);
    plasma.quaternion.setFromUnitVectors(Y, vd);
    const wide = 1.55 + (1 - c) * H * 0.35;
    plasmaBow.scale.set(wide, 0.7 + pl * 0.6, wide);
    plasmaTail.scale.set(wide * 1.05, (H + 10) * (0.6 + pl * 1.4), wide * 1.05);
    plasmaMat.uniforms.uP.value = Math.min(1, pl * 1.3); plasmaMat.uniforms.uTime.value = clock;
    engineLight.color.setHex(0xff7a3a); engineLight.intensity = Math.max(engineLight.intensity, pl * 90);
  }
  M.heat.emissive.setRGB(1.0 * pl, 0.32 * pl, 0.08 * pl);
  ui.heatGlow.style.opacity = (pl * 0.75).toFixed(3);

  // smoke
  if (F && mode !== 'hangar' && power > 0.05 && air > 0.01 && rocket.visible) {
    const rate = (F.alt < 40 ? 70 : 30) * power * Math.min(1, air * 1.6) * dtReal * simSpeed;
    let n = Math.floor(rate + Math.random());
    const ex = -dir.x, ey = -dir.y;
    while (n-- > 0) {
      const jet = 25 + Math.random() * 15;
      if (F.alt < 40) {
        const a = Math.random() < 0.5 ? 1 : -1, sp = 12 + Math.random() * 20;
        spawnSmoke(F.x + (Math.random() - 0.5) * 2, F.y + 0.5, (Math.random() - 0.5) * 6,
          a * sp * up.y, 2 + Math.random() * 3, (Math.random() - 0.5) * 14, 6 + Math.random() * 4, 2.5, 18 + Math.random() * 10, 0.75, 0.3);
      } else {
        spawnSmoke(F.x + ex * 2, F.y + ey * 2, (Math.random() - 0.5) * 1.2,
          ex * jet + F.vx * 0.15, ey * jet + F.vy * 0.15, (Math.random() - 0.5) * 3, 5 + Math.random() * 4, 1.6, 9 + Math.random() * 8, 0.55 * Math.min(1, air * 2), 0.25);
      }
    }
  }
  const simDt = dtReal * (F && mode === 'flight' ? simSpeed : (mode === 'paused' ? 0 : 1));
  updateSmoke(simDt, base);
  updateDebris(simDt);
  updatePuffs();

  // ---- lights fade toward space
  const airLook = body.moon ? 0 : Math.exp(-Math.max(0, alt) / 9000);
  hemi.intensity = 0.15 + 0.95 * airLook;
  hemi.color.setRGB(0.6 * airLook + 0.05, 0.75 * airLook + 0.05, 1.0 * airLook + 0.08);
  for (const m of stdMats) m.envMapIntensity = 0.25 + 0.75 * airLook;
  sunLight.position.copy(base).addScaledVector(SUN, 100); sunLight.target.position.copy(base);
  pad.visible = Math.hypot(base.x, base.y - R) < 8000;

  // ---- camera
  updateCamera(dtReal, base, dir, up, alt, body);
  updateFar(body);
  updateOrbiters();
  updateTags();

  // ---- grown-up numbers
  numsT -= dtReal;
  if (save.nums && numsT <= 0) { numsT = 0.1; ui.nums.textContent = numbersText(); }
}

// "lean now" help: a glowing spot on the slider shows where to hold it (from the second goal ladder step on)
function fmtWait(t) { return t > 5400 ? `${(t / 3600).toFixed(1)} h` : t > 90 ? `${Math.round(t / 60)} min` : `${Math.max(1, Math.round(t))} s`; }
const AP_TEXT = {
  moon: { wait: 'Helper: waiting for the Moon', burn: 'Helper: burning toward the Moon', fix: 'Helper: fine-tuning the aim', coast: 'On the way to the Moon...' },
  land: { pe: 'Helper: aiming low over the Moon', approach: 'Helper: coming down toward the Moon', brake: 'Helper: braking', descent: 'Helper: slowing for touchdown' },
  leave: { rise: 'Helper: lifting off', push: 'Helper: pushing toward home', fix: 'Helper: fine-tuning the way home', cruise: 'Falling toward home...' },
  home: { wait: 'Helper: waiting for the top of the path', burn: 'Helper: burning to come home', coast: 'Falling home...' },
  release: { slot: 'Helper: waiting for the open spot', raise: 'Helper: climbing higher', toApo: 'Helper: coasting to the top', circ: 'Helper: making the orbit round' },
  dock: { wait: 'Helper: waiting to catch up', circ: 'Helper: making the orbit round', raise: 'Helper: climbing', transfer: 'Helper: climbing toward the station', coast: 'Coasting toward the station...', approach: 'Helper: lining up' },
};
let diyCache = { t: -1, h: null };
// the live Do-it-yourself hint for the new moments (Moon trips, docking); null = use the old hints
function diyLive(f, burning) {
  if (clock - diyCache.t < (f.engineOn ? 0.1 : 0.2) && diyCache.f === f) return diyCache.h;
  let h = null;
  const wantsMoon = !f.payloadKind && (goalIs(...MOON_GOALS) || (save.reached.moonhome && f.legs));
  if (f.inMoon && (f.onMoon || f.moonLanded)) h = diyLeaveHint(f);
  else if (f.inMoon) {
    const ah = f.balt > 300000 && !f.flyby ? diyAimHint(f, longPath(f)) : null;
    if (ah && (ah.key === 'aimLow' || ah.key === 'aimHit')) h = ah;
    else if (f.legs) h = diyLandHint(f);
  } else if (f.moonVisited && !f.capsuleOnly && f.alt > 400000) h = diyHomeHint(f);
  else if (wantsMoon && !f.moonVisited && f.wasOrbit) {
    const o = orbitInfo(f), fwd = leanFor(f, progradeH(f));
    if (diyAimTime(f)) h = diyAimHint(f, longPath(f));                 // far out: aim the pass low over the Moon
    else if (f.engineOn) {                                               // the big burn: keep going until the path reaches the Moon
      if (o.escape || o.apo + R > MOON_A - MOON_SOI * 1.6) { const p = longPath(f); h = p.soiIn ? { lean: fwd, burn: false, key: 'moonStop' } : { lean: fwd, burn: true, key: 'moonBurn' }; }
      else h = { lean: fwd, burn: true, key: 'moonBurn' };
    } else if (inOrbit(f) && o.apo < 2000000) {
      const w = moonWindow(f), go = Math.abs(w.err) < 0.06;
      h = { lean: fwd, burn: go ? true : null, key: go ? 'moonGo' : 'moonWait', w };
    } else h = { lean: null, burn: null, key: 'moonCoast' };
  } else if (f.payloadKind === 'module' && save.station && f.wasOrbit) {
    const r = relToStation(f, save.station.kep);
    if (r.d < 300000) h = diyDockHint(f, save.station.kep);
  }
  diyCache = { t: clock, h, f };
  return h;
}
const DIY_TEXT = {
  aimLow: (h) => h.lean > 0 ? 'Aim lower: lean → and burn a little' : 'Aim lower: ← lean and burn a little',
  aimHit: (h) => 'Path hits the Moon! Burn a little ' + (h.lean > 0 ? '→' : '←'),
  landBrake: () => 'Lean back and burn: stop sliding!', landFall: (h) => h.burn ? 'Burn now to slow down!' : 'Stand up straight...',
  landBurst: (h) => h.burn ? 'Keep burning...' : 'Stop engine!', landWait: () => '',
  leaveUp: () => 'Burn straight up', leavePush: (h) => h.side > 0 ? 'Lean → and burn' : '← Lean and burn', leaveDone: () => 'Stop engine! Your path comes home', leaveEnough: () => 'Stop engine',
  homeWait: () => 'Wait for the top of your path', homeBurn: (h) => h.lean > 0 ? 'Point backward → and burn' : '← Point backward and burn', homeOk: () => '',
  moonWait: () => 'Wait until the Moon reaches the ghost (map)', moonGo: (h) => h.lean > 0 ? 'Lean flat → and tap Burn now!' : '← Lean flat and tap Burn now!',
  moonBurn: () => 'Keep burning until the path reaches the Moon', moonStop: () => 'Stop engine! Your path reaches the Moon',
  dockClose: (h) => h.burn ? 'Burn toward the station' : 'Lean toward the station', dockMatch: (h) => h.burn ? 'Burn to match its speed' : 'Lean to match its speed', dockReady: () => 'Close enough: tap Dock!',
  aimOk: () => '', aimStuck: () => '', dockFar: () => '', moonCoast: () => '',
};
function updateLeanHint(f, burning) {
  let show = false, target = 0, text = '';
  const side = lean < -0.05 ? -1 : 1;
  const dl = f.diy && !f.ap && !f.outcome ? diyLive(f, burning) : null;
  if (f.ap) {
    const A = f.ap, t = (AP_TEXT[A.kind] || {})[A.say];
    text = t || '';
    if (A.kind === 'moon' && A.say === 'wait' && A.left > 3) text += ` (${fmtWait(A.left)})`;
    if (A.kind === 'dock' && save.station) { const d = relToStation(f, save.station.kep).d; if (d < 200000) text += ` · ${d < 1000 ? Math.round(d) + ' m' : (d / 1000).toFixed(1) + ' km'}`; }
  } else if (dl && dl.key) {
    if (dl.lean !== null && dl.lean !== undefined) { show = true; target = dl.lean; }
    const fn = DIY_TEXT[dl.key]; text = fn ? fn(dl) : '';
  } else if (f.diy) {
    const moonTrip = f.moonVisited || f.inMoon || (!f.payloadKind && (goalIs(...MOON_GOALS) || (save.reached.moonhome && f.legs)));
    if (!f.outcome && f.lifted && !f.capsuleOnly && !f.chuteOn && fuelLeft(f) > 0) {
      const back = Math.sign(f.x * f.vy - f.y * f.vx) || 1;     // the slider side that points the rocket backward
      if (f.wasOrbit && (moonTrip || f.payloadKind)) { /* the new hints (or none) cover these trips */ }
      else if (f.wasOrbit) {
        if (inOrbit(f) || burning) { show = true; target = back; if (Math.abs(lean - back) > 0.25) text = back < 0 ? '← Point backward' : 'Point backward →'; }
      } else if (!f.engineOn && vRadial(f) > 0 && f.alt > 30000) {
        show = true; target = side; if (Math.abs(lean) < 0.75) text = side > 0 ? 'Lean flat →' : '← Lean flat';
      } else if (burning && f.alt > 8500 && f.alt < ATM_TOP + 30000) {
        const sl = suggestedLean(f); show = true; target = sl * side;
        if (Math.abs(lean) < sl - 0.22) text = side > 0 ? 'Lean now →' : '← Lean now';
        else if (Math.abs(lean) > sl + 0.3 && f.alt < 40000) text = 'Lean a little less';
      }
    }
  } else if (save.unlocked.stages && !f.outcome && f.lifted && !f.retro && !f.capsuleOnly) {
    if (f.coasting && fuelLeft(f) > 0) {
      target = side; show = true;
      if (Math.abs(lean) < 0.75) text = side > 0 ? 'Lean flat →' : '← Lean flat';
      else if (pickAction(f) !== 'burn') text = 'Coasting up to the top...';
    } else if (burning && f.alt > 8500 && f.alt < ATM_TOP + 30000) {
      const sl = suggestedLean(f); target = sl * side; show = true;
      if (Math.abs(lean) < sl - 0.22) text = side > 0 ? 'Lean now →' : '← Lean now';
      else if (Math.abs(lean) > sl + 0.3 && f.alt < 40000) text = 'Lean a little less';
    }
  }
  ui.leanGhost.hidden = !show;
  if (show) ui.leanGhost.style.transform = `translateX(${leanPx(target)}px)`;
  if (text !== hintShown) { hintShown = text; ui.leanHint.textContent = text; ui.leanHint.hidden = !text; }
}

// ---------------------------------------------------------------- flight guide
// Says what is coming up, what is happening now, and why - one short line at a time, from a queue. A line
// that has shown in 3 flights is skipped after that (hangar "Guide: Every line" brings them all back), except
// lines a kid needs in order to act ("must"). Lines that waited too long are dropped, so nothing comes late.
const GUIDE_TAG = { next: 'Coming up', now: 'Now', why: 'Why?', tip: 'Tip' };
const guide = { q: [], cur: null, t: 0, dur: 0, hideT: 0, log: [] };
let toastUntil = 0;
function say(f, id, text, kind = 'now', opt = {}) {
  if (!f || !f.said || f.said.has(id)) return;
  f.said.add(id);
  if (opt.replaces) {
    guide.q = guide.q.filter(l => !opt.replaces.includes(l.id));
    if (guide.cur && opt.replaces.includes(guide.cur.id)) guide.t = Math.max(guide.t, guide.dur);
  }
  if (!opt.must && !save.guideAll && (save.heard[id] || 0) >= 3) return;
  const line = { id, text, kind, must: !!opt.must, urgent: !!opt.urgent, born: clock, ttl: kind === 'why' ? 14 : 8, valid: opt.valid };
  if (line.urgent) { let i = 0; while (i < guide.q.length && guide.q[i].urgent) i++; guide.q.splice(i, 0, line); }
  else guide.q.push(line);
  while (guide.q.length > 6) { const k = guide.q.findIndex(l => !l.must); if (k < 0) break; guide.q.splice(k, 1); }
}
function guideClear() { guide.q.length = 0; guide.cur = null; guide.hideT = 0; ui.guide.classList.remove('show'); ui.guide.hidden = true; }
function guideTick(dt) {
  if (mode !== 'flight' || !ui.mapWrap.hidden || clock < toastUntil) { ui.guide.classList.remove('show'); return; }  // wait, don't advance
  if (guide.cur) {
    ui.guide.classList.add('show');
    guide.t += dt;
    const cut = guide.q.length && guide.q[0].urgent && guide.t > (guide.cur.urgent ? 2.2 : 1.4);
    if (guide.t >= guide.dur || cut) { guide.cur = null; ui.guide.classList.remove('show'); guide.hideT = 0.28; }
  }
  if (guide.cur) return;
  if (guide.hideT > 0) { guide.hideT -= dt; if (guide.hideT > 0) return; }
  while (guide.q.length) {
    const l = guide.q.shift();
    if (!l.must && clock - l.born > l.ttl) continue;
    if (l.valid && F && !l.valid(F)) continue;      // its moment has passed
    showLine(l); return;
  }
  ui.guide.hidden = true;
}
function showLine(l) {
  guide.cur = l; guide.t = 0; guide.dur = Math.max(3.2, Math.min(5.8, 2.2 + l.text.length * 0.04));
  ui.guide.dataset.kind = l.kind; ui.guideK.textContent = GUIDE_TAG[l.kind] || ''; ui.guideT.textContent = l.text;
  ui.guide.hidden = false; void ui.guide.offsetWidth; ui.guide.classList.add('show');
  save.heard[l.id] = (save.heard[l.id] || 0) + 1; writeSave();
  guide.log.push({ id: l.id, kind: l.kind, text: l.text, alt: F ? Math.round(F.alt) : 0, t: F ? +F.t.toFixed(1) : 0 });
  if (guide.log.length > 100) guide.log.shift();
}
function pointingBack(f) {
  const v = Math.hypot(f.vx, f.vy); if (v < 50) return false;
  return (Math.sin(f.heading) * -f.vx + Math.cos(f.heading) * -f.vy) / v > 0.96;
}
// watches the flight every frame and queues the right line before, during and after each event
function guideWatch(f, burning) {
  if (f.outcome) return;
  guideWatchV3(f, burning);
  const diy = f.diy, st = stage(f), fuel = fuelLeft(f), vr = vRadial(f), v = Math.hypot(f.vx, f.vy);
  const fr = st ? st.fuel / st.fuelMax : 0;
  const o = f.lifted ? orbitInfo(f) : null;
  const orbitPath = o && !o.escape && o.peri > ATM_TOP;
  // launch + liftoff
  if (!f.lifted) {
    if (diy) say(f, 'diy0', 'Do it yourself: no helpers. You press every button, and the guide gives tips.', 'tip', { must: true });
    say(f, 'launch0', 'Engine starting! Liftoff comes when its push is bigger than the rocket\'s weight.', 'next');
    if (f.t > 2.5 && burning) say(f, 'heavy0', 'Not moving... The rocket weighs more than the engine can push.', 'now', { urgent: true, must: true, replaces: ['launch0'] });
    return;
  }
  say(f, 'lift', 'Liftoff! The push is bigger than the weight.', 'now', { urgent: true, replaces: ['launch0'] });
  say(f, 'liftWhy', 'Fire shoots down, so the rocket gets pushed up. Like a balloon letting its air out.', 'why');
  // clouds
  if (vr > 0 && f.alt > 1100 && f.maxAlt < 2000) say(f, 'clouds0', 'Coming up: the clouds, about 2 km up.', 'next', { valid: g => g.alt < 2000 });
  if (f.maxAlt >= 2000 && f.alt < 3500 && vr > 0) say(f, 'clouds1', 'In the clouds! Clouds are tiny drops of water floating in the air.', 'now', { replaces: ['clouds0'] });
  // leaning over (the gravity turn), once going around is the goal
  if (save.unlocked.stages && burning && !f.wasOrbit && !f.retro) {
    if (f.alt > 300 && f.alt < 6000 && Math.abs(lean) > 0.35) say(f, 'lowLean', 'Tip: go straight up first. Down low, thick air tips a leaning rocket over.', 'tip', { valid: g => g.alt < 8000 });
    if (f.alt > 6500 && f.alt < 9000) say(f, 'turn0', 'Coming up: at 9 km, start leaning over, a little at a time.', 'next', { valid: g => g.alt < 9000 });
    if (f.alt >= 9000 && f.alt < 30000) {
      say(f, 'turn1', 'Lean now! Hold the slider on the green glow.', 'now', { replaces: ['turn0'] });
      say(f, 'turn2', 'Why only a little? Thick air pushes a tilted rocket over. Higher up the air is thinner.', 'why');
      say(f, 'turn3', 'Why lean at all? Going around the planet takes sideways speed, not just height.', 'why');
    }
  }
  // stages and fuel
  if (st && hasMoreStages(f) && burning && fr < 0.2) say(f, 'stage0', 'Bottom tank almost empty. Next: drop it so the rocket gets lighter.', 'next', { valid: g => !g.needDrop && hasMoreStages(g) });
  if (st && !hasMoreStages(f) && burning && fr < 0.15 && !f.wasOrbit) say(f, 'fuel0', 'Fuel almost gone. When it runs out, the engine stops.', 'next', { valid: g => fuelLeft(g) > 0 });
  if (!f.wasOrbit && !burning && vr < 0 && f.maxAlt > 600 && f.alt > 300 && !orbitPath) say(f, 'top0', 'That was the top! Now gravity pulls the rocket back down.', 'now', { valid: g => vRadial(g) < 0 && !g.chuteOn });
  // space
  if (vr > 0 && f.alt > ATM_TOP - 15000 && f.maxAlt < ATM_TOP) say(f, 'space0', `Coming up: space, at ${ATM_TOP / 1000} km. The air is almost gone.`, 'next', { valid: g => g.alt < ATM_TOP });
  if (f.maxAlt >= ATM_TOP && !f.wasOrbit) {
    say(f, 'space1', 'You are in space! The sky turns black up here.', 'now', { replaces: ['space0'] });
    say(f, 'space2', 'Why black? Air makes the sky blue by spreading sunlight around. Space has almost no air.', 'why');
  }
  // the burn at the top
  const act = actKind;
  if (!diy && act === 'burn' && !f.burnPressed) say(f, 'burn0', 'Almost at the top! Lean flat, then tap Burn to go sideways fast.', 'now', { urgent: true, must: true, valid: () => actKind === 'burn' });
  if (diy && !f.wasOrbit) {
    if (burning && o && f.alt < ATM_TOP && Math.abs(lean) > 0.25 && (o.escape || o.apo > ATM_TOP + 15000) && !orbitPath)
      say(f, 'dcoast0', 'Tip: the top of your path is in space now. Tap Stop engine and coast up to it.', 'tip', { must: true, valid: g => g.engineOn });
    if (!f.engineOn && fuel > 0 && vr > 0 && vr < 260 && f.alt > 40000)
      say(f, 'dcoast1', 'Almost at the top! Lean flat, then tap Burn to go sideways fast.', 'now', { urgent: true, must: true, valid: g => !g.engineOn && !g.wasOrbit });
    if (burning && orbitPath && o.peri > ATM_TOP + 2000)
      say(f, 'dorbit0', 'You are going all the way around! Tap Stop engine to save fuel.', 'now', { urgent: true, must: true, valid: g => g.engineOn });
  }
  if (f.burnPressed && burning && f.alt > 40000 && !f.wasOrbit) say(f, 'burn1', 'Why sideways? Go sideways fast enough and you fall around the planet, not into it.', 'why');
  if (burning && !f.wasOrbit && !f.retro && o && !o.escape && o.peri > 0 && o.peri < ATM_TOP && f.alt > 40000)
    say(f, 'orbit0', 'Almost! The low side of your path is lifting up out of the air.', 'next', { valid: g => !g.wasOrbit });
  // coming home
  if (!diy && act === 'home') say(f, 'home0', 'To come home, tap Come home. The rocket turns around and slows down.', 'next', { valid: () => actKind === 'home' });
  if (diy && f.wasOrbit && !f.capsuleOnly && !f.payloadKind && !f.moonVisited && !(goalIs(...MOON_GOALS) || (save.reached.moonhome && f.legs))) {
    if (inOrbit(f) && !f.engineOn && fuel > 0) {
      say(f, 'dhome0', 'To come home: lean all the way back, so the rocket points backward.', 'tip', { must: true, valid: g => !g.engineOn && !g.capsuleOnly && inOrbit(g) });
      if (pointingBack(f)) say(f, 'dhome1', 'Pointing backward. Now tap Burn to slow down.', 'now', { urgent: true, must: true, valid: g => !g.engineOn && !g.capsuleOnly && inOrbit(g) });
    }
    if (burning && pointingBack(f)) {
      say(f, 'home1', 'Burning backward. That slows the rocket down.', 'now', { replaces: ['dhome1'] });
      say(f, 'home2', 'Why slow down? Slower means you cannot miss the ground any more, so you drop into the air.', 'why');
    }
    if (burning && o && !o.escape && o.peri < 30000) say(f, 'dhome2', 'Your path dips into the air now. Tap Stop engine!', 'now', { urgent: true, must: true, valid: g => g.engineOn });
    if (!f.engineOn && o && o.peri < ATM_TOP && f.alt > 20000) say(f, 'dhome3', 'Tip: tap Drop tank. Only the capsule with its heat shield should meet the hot air.', 'tip', { must: true, valid: g => !g.capsuleOnly });
  }
  // the hot way down
  if ((f.wasOrbit || f.maxAlt > ATM_TOP) && vr < 0) {
    if (f.alt > ATM_TOP && f.alt < ATM_TOP + 12000 && v > 1500) say(f, 'heat0', 'Coming up: the air. Hitting it this fast makes it super hot!', 'next', { valid: g => g.plasma < 0.25 });
    if (f.plasma > 0.25) {
      say(f, 'heat1', 'So hot it glows! The air in front gets squeezed so hard it heats up.', 'now', { replaces: ['heat0'] });
      if (f.shield) say(f, 'heat2', 'The heat shield faces the front and soaks up the heat. The capsule stays cool.', 'why');
      else say(f, 'heat3', 'No heat shield! Nothing protects the capsule from this heat...', 'now', { must: true });
    }
  }
  // the parachute
  if (vr < -5 && !f.chuteOn && f.plasma < 0.05 && !burning) {
    if (!diy && f.maxAlt > 1500 && f.alt < 11000 && f.alt > 5200) say(f, 'chute0', 'Coming up: the parachute. It opens by itself at 5 km, so it has time to slow you.', 'next', { valid: g => !g.chuteOn });
    if (diy && f.maxAlt > 300) {
      if (f.alt < 15000) say(f, 'dchute0', 'Get ready to tap Open parachute. In this mode it will not open by itself!', 'tip', { must: true, valid: g => !g.chuteOn });
      if (f.alt < 3500) say(f, 'dchute1', 'Open the parachute now!', 'now', { urgent: true, must: true, valid: g => !g.chuteOn, replaces: ['dchute0'] });
      if (f.alt < 1200) say(f, 'dchute2', 'Hurry! Tap Open parachute!', 'now', { urgent: true, must: true, valid: g => !g.chuteOn, replaces: ['dchute1'] });
    }
  }
}

// lines for the v3 moments: the Moon, satellites, the station
function guideWatchV3(f, burning) {
  if (!f.lifted && f.legs && !f.payloadKind) say(f, 'legs0', 'Landing legs on: this rocket can stand on the Moon.', 'tip');
  if (!f.lifted && f.payloadKind) {
    const info = f.payloadKind === 'module' ? (save.station ? moduleFor(save.station.modules.length) : moduleFor(0)) : SATS[f.payloadKind];
    say(f, 'pay0' + f.payloadKind, `On top today: ${f.payloadKind === 'module' ? info.name : info.name.toLowerCase()}. ${info.why}`, 'tip');
  }
  const diy = f.diy, act = actKind, o = f.lifted && !f.inMoon ? orbitInfo(f) : null;
  const wantsMoon = !f.payloadKind && (goalIs(...MOON_GOALS) || (save.reached.moonhome && f.legs));
  // in orbit, before the Moon trip
  if (wantsMoon && f.wasOrbit && !f.moonVisited && inOrbit(f) && !f.ap) {
    if (!diy && act === 'moon') say(f, 'moon0', 'Next: the trip to the Moon. Tap To the Moon when you are ready.', 'next', { valid: () => actKind === 'moon' });
    if (diy) say(f, 'dmoon0', 'Open the map: burn when the Moon reaches the dashed ghost Moon.', 'tip', { must: true, valid: g => inOrbit(g) && !g.engineOn });
    if (diy && Math.abs(moonWindow(f).err) < 0.06 && !f.engineOn) say(f, 'dmoon1', 'The Moon is in place! Lean flat forward and tap Burn.', 'now', { urgent: true, must: true, valid: g => !g.engineOn });
    if (f.legs === false && goalIs('moonland', 'moonhome')) say(f, 'nolegs0', 'Tip: no landing legs on this rocket. Turn them on in the hangar to land.', 'tip');
  }
  if (diy && wantsMoon && f.engineOn && !f.moonVisited && !f.said.has('dmoon2') && o && (o.escape || o.apo + R > MOON_A - MOON_SOI * 1.6) && longPath(f).soiIn)
    say(f, 'dmoon2', 'Your path reaches the Moon\'s pull! Tap Stop engine.', 'now', { urgent: true, must: true, valid: g => g.engineOn });
  if (f.ap && f.ap.kind === 'moon' && f.ap.say === 'burn') say(f, 'moon3', 'Burning forward. More speed stretches the far side of your path out to the Moon.', 'now');
  // the long trip
  if (!f.inMoon && f.alt > 1500000 && vRadial(f) > 0 && !f.moonVisited) {
    say(f, 'moon4', 'On the way! The trip takes hours, so time speeds up.', 'now');
    say(f, 'moon5', 'Why slower and slower? Climbing away from your planet trades speed for height, like a ball thrown up.', 'why');
    if (diy && diyAimTime(f) && !f.said.has('daim0')) { const ah = diyAimHint(f, longPath(f)); if (ah.key === 'aimLow' || ah.key === 'aimHit') say(f, 'daim0', 'Aim closer: lean the way the arrow shows and burn a little. The map shows your closest pass.', 'tip', { must: true }); }
  }
  if (diy && f.engineOn && f.throttle < 1) say(f, 'gentle0', 'Far out in space the engine runs gently, so small taps can aim just right.', 'tip');
  // in the Moon's pull
  if (f.inMoon && !f.onMoon && !f.moonLanded) {
    if (!f.legs && !f.payloadKind) say(f, 'nolegs1', 'No landing legs, so this is a fly-by. Watch the Moon go past!', 'tip');
    if (!diy && act === 'land') say(f, 'land0', 'Next: landing. Tap Land on the Moon and the helper slows you down.', 'next', { valid: () => actKind === 'land' });
    if (f.legs && diy && f.balt < 80000) say(f, 'dland0', 'To land: lean back to stop sliding sideways, then stand up straight and burn to slow down.', 'tip', { must: true });
    if (f.ap && f.ap.say === 'brake') { say(f, 'land1', 'Burning backward to stop sliding sideways.', 'now'); say(f, 'land2', 'Why the engine? The Moon has no air, so a parachute can\'t slow you. Only the engine can.', 'why'); }
    if (f.balt < 3000 && f.legs) {
      say(f, 'land3', 'Slowing down for a soft touchdown.', 'now');
      say(f, 'land4', 'Why land slow? A hard bump breaks the rocket. Slow and gentle, like setting a glass of water down.', 'why');
      say(f, 'land5', 'Why legs? The Moon is bumpy and dusty. Wide legs keep the rocket from tipping over.', 'why');
    }
  }
  if (f.onMoon && diy && fuelLeft(f) > 0) say(f, 'dleave0', 'To fly home: burn straight up, then lean the way the arrow shows. Stop when the path comes home.', 'tip', { must: true, valid: g => g.inMoon });
  if (f.inMoon && f.moonLanded && !f.onMoon && f.ap && f.ap.say === 'push') { say(f, 'leave1', 'Pushing sideways, backward along the Moon\'s path.', 'now'); say(f, 'leave2', 'Why backward? Going slower than the Moon, you fall toward your planet instead of following the Moon.', 'why'); }
  // coming home from the Moon
  if (f.moonVisited && !f.inMoon && !f.capsuleOnly && diy && f.alt > 400000) {
    const hh = diyHomeHint(f);
    if (hh && hh.key !== 'homeOk') say(f, 'dret0', 'Your path doesn\'t reach home\'s air yet. At the top of your path, point backward and burn a little.', 'tip', { must: true });
  }
  if (f.moonVisited && !f.inMoon && vRadial(f) < 0 && f.alt < 2000000 && f.alt > ATM_TOP + 20000) say(f, 'ret1', 'Falling home from the Moon: you will hit the air super fast. Heat shield to the front!', 'next');
  // satellites and the station
  if (f.payloadKind && f.wasOrbit && inOrbit(f) && !f.ap && !f.engineOn) {
    if (!diy && (act === 'release' || act === 'core')) say(f, 'sat0', act === 'core' ? 'Tap Start the station. The helper makes the orbit round, then lets the first part go.' : 'Tap Release satellite. The helper makes the orbit round, then lets it go.', 'next', { valid: () => actKind === act });
    if (!diy && act === 'dock') say(f, 'dock0', 'Tap Go to station. The helper flies you there and lines you up.', 'next', { valid: () => actKind === 'dock' });
    if (diy && (act === 'release' || act === 'core')) say(f, 'dsat0', 'Tip: tap Release now, or first make your orbit round and high so it stays up longer.', 'tip');
    if (diy && f.payloadKind === 'relay') say(f, 'drelay0', 'Relays need to be high, about 1,200 km, and spread out. The map shows the open spot.', 'tip', { must: true });
    if (diy && f.payloadKind === 'module' && save.station) say(f, 'ddock0', 'Open the map. Burn forward when the station reaches the dashed ghost.', 'tip', { must: true });
  }
  if (diy && act === 'dockNow') say(f, 'ddock2', 'Close enough! Tap Dock and the helper lines you up.', 'now', { urgent: true, must: true, valid: () => actKind === 'dockNow' });
  if (f.ap && f.ap.kind === 'release' && f.ap.say === 'circ') say(f, 'sat1', 'Making the orbit round, so the satellite stays at the same height all the way around.', 'now');
  if (f.ap && f.ap.kind === 'release' && f.ap.say === 'raise' && f.ap.targetR === RELAY_R) {
    say(f, 'relay1', 'Climbing high, so the relays can see past the curve of the planet.', 'now');
    say(f, 'relay2', 'Why three? Each relay passes messages to the next one, all the way around.', 'why');
  }
  if (f.ap && f.ap.kind === 'release' && f.ap.say === 'raise' && f.ap.targetR === STATION_R) say(f, 'stn2', 'Why build in pieces? A whole station is too heavy for one rocket, so it goes up one part at a time.', 'why');
  if (f.ap && f.ap.kind === 'dock' && f.ap.say === 'wait') { say(f, 'dock1', 'Waiting so you can catch up with the station.', 'now'); say(f, 'dock2', 'Why wait? A lower orbit is quicker. You catch up from below, then climb to meet it.', 'why'); }
  if (f.ap && f.ap.kind === 'dock' && f.ap.say === 'approach') say(f, 'dock3', 'Station ahead! Lining up, slower and slower.', 'now');
}
function apSaid(f, kind) {
  if (kind === 'moon') { say(f, 'moon1', 'Helper on: it waits until the Moon is about here (see the map), then burns.', 'now', { urgent: true }); say(f, 'moon2', 'Why wait? The Moon moves. You aim where it WILL be when you get there, like throwing a ball to a running friend.', 'why'); }
  if (kind === 'land') say(f, 'land1b', 'Helper landing: first it stops you sliding sideways, then it slows your fall.', 'now', { urgent: true });
  if (kind === 'leave') say(f, 'leave3', 'Flying home: up first, then sideways.', 'now', { urgent: true });
  if (kind === 'home') say(f, 'ret0', 'Waiting for the top of your path, then burning backward to fall home.', 'now', { urgent: true });
}
function apDoneSaid(f, what) {
  if (what === 'dock:lost') say(f, 'dockLost', 'Missed the station this time. Tap Go to station to try again.', 'now', { urgent: true, must: true });
  if (what === 'dock:wrongway') say(f, 'dockWay', 'The station goes around the other way! Next time lean the other way on the way up.', 'now', { urgent: true, must: true });
  if (what === 'home:nofuel' || what === 'leave:nofuel') say(f, 'apFuel', 'Out of fuel! Keep more fuel next time.', 'now', { urgent: true, must: true });
  if (what === 'land:left') say(f, 'landLeft', 'Flew past the Moon without landing. Its pull let go of you.', 'now', { urgent: true });
}

function numbersText() {
  if (mode === 'hangar' || !F) {
    const f = physicsFlight(flightCfg());
    let m0 = mass(f), dv = 0;
    const twr = f.stages[0].eng.thrust * f.stages[0].eng.ispSL / f.stages[0].eng.ispVac / (m0 * G0);
    for (let i = 0; i < f.stages.length; i++) {
      const s = f.stages[i], m1 = m0 - s.fuel;
      dv += s.eng.ispVac * G0 * Math.log(m0 / m1); m0 = m1 - s.dry;
    }
    return `mass   ${(mass(f) / 1000).toFixed(2)} t\nstages ${f.stages.length}\nthrust ${(f.stages[0].eng.thrust / 1000).toFixed(0)} kN\nTWR    ${twr.toFixed(2)}\nΔv     ${(dv / 1000).toFixed(2)} km/s\nbest   ${(save.best / 1000).toFixed(1)} km`;
  }
  const f = F, v = Math.hypot(f.vx, f.vy), r = Math.hypot(f.x, f.y), vr = (f.vx * f.x + f.vy * f.y) / r;
  const o = orbitInfo(f), st = stage(f);
  const km = (x) => Math.abs(x) >= 10000 ? (x / 1000).toFixed(1) + ' km' : x.toFixed(0) + ' m';
  if (f.inMoon) { const B = bodyRel(f), mo = bodyOrbit(f);
    return `MOON\nheight ${km(f.balt)}\nspeed  ${Math.hypot(B.vx, B.vy).toFixed(0)} m/s\nfuel   ${st ? (100 * st.fuel / st.fuelMax).toFixed(0) : 0} %\nstage  ${f.capsuleOnly ? 'capsule' : (f.si + 1) + '/' + f.stages.length}\nlow pt ${km(mo.peri)}${simSpeed > 1 ? `\ntime   ${Math.round(simSpeed)}x` : ''}`; }
  return `height ${km(f.alt)}\nspeed  ${v.toFixed(0)} m/s\nup     ${vr.toFixed(0)} m/s\nfuel   ${st ? (100 * st.fuel / st.fuelMax).toFixed(0) : 0} %\nstage  ${f.capsuleOnly ? 'capsule' : (f.si + 1) + '/' + f.stages.length}\ntop    ${km(Math.min(f.maxAlt, 9e9))}\napo    ${o.escape ? 'escape' : km(o.apo)}\nperi   ${o.escape ? '-' : km(o.peri)}${f.plasma > 0 ? `\nheat   ${(f.heat * 100).toFixed(0)} %` : ''}${simSpeed > 1 ? `\ntime   ${Math.round(simSpeed)}x` : ''}`;
}

function updateSmoke(dt, base) {
  // re-anchor near the rocket so numbers stay small on the GPU
  const ax = Math.round(base.x / 1000) * 1000, ay = Math.round(base.y / 1000) * 1000;
  smoke.mesh.position.set(ax, ay, 0);
  let n = 0; const o = smoke.off.array, d = smoke.dat.array;
  for (let i = parts.length - 1; i >= 0; i--) {
    const p = parts[i]; p.age += dt;
    if (p.age > p.life) { parts.splice(i, 1); continue; }
    const k = Math.exp(-dt * 0.9); p.vx *= k; p.vy *= k; p.vz *= k;
    const r = Math.hypot(p.x, p.y); p.vx += p.x / r * 1.2 * dt; p.vy += p.y / r * 1.2 * dt;  // warm smoke rises a little
    p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
  }
  for (const p of parts) {
    const t = p.age / p.life;
    o[n * 3] = p.x - ax; o[n * 3 + 1] = p.y - ay; o[n * 3 + 2] = p.z;
    d[n * 4] = p.s0 + (p.s1 - p.s0) * Math.sqrt(t);
    d[n * 4 + 1] = p.a * Math.min(1, t * 8) * (1 - t) * (1 - t);
    d[n * 4 + 2] = p.seed; d[n * 4 + 3] = p.warm * Math.max(0, 1 - t * 4);
    n++;
  }
  smoke.g.instanceCount = n; smoke.off.needsUpdate = true; smoke.dat.needsUpdate = true;
}
function updatePuffs() {
  const camAlt = camera.position.length() - R;
  puffs.mesh.visible = camAlt < 14000;
  if (!puffs.mesh.visible) return;
  const ax = 0, ay = R + 2300; puffs.mesh.position.set(ax, ay, 0);
  const o = puffs.off.array, d = puffs.dat.array;
  puffList.forEach((p, i) => {
    o[i * 3] = p.x - ax; o[i * 3 + 1] = p.y - ay; o[i * 3 + 2] = p.z;
    d[i * 4] = p.size; d[i * 4 + 1] = 0.85; d[i * 4 + 2] = p.seed; d[i * 4 + 3] = 0;
  });
  puffs.g.instanceCount = puffList.length; puffs.off.needsUpdate = true; puffs.dat.needsUpdate = true;
  // light direction in screen space for the puffs' shading
  const s = SUN.clone().transformDirection(camera.matrixWorldInverse);
  puffs.mat.uniforms.uSun2.value.set(s.x, s.y).normalize();
  smoke.mat.uniforms.uSun2.value.set(s.x, s.y).normalize();
}

// camera: hangar showcase, then a chase view that tilts down as you climb so the curve of the planet shows
let uiPad = { top: 80, bottom: 200 };
function updateCamera(dt, base, dir, up, alt, body) {
  body = body || { x: 0, y: 0, r: R, moon: false };
  const east = new THREE.Vector3(up.y, -up.x, 0);
  const H = rocketDims.height;
  let target, dist, el, az = 0;
  const center = base.clone().addScaledVector(dir, H * 0.5);
  const fovT = Math.tan(camera.fov * DEG / 2);
  if (mode === 'hangar' || !F) {
    hangarT += dt;
    const avail = Math.max(0.35, 1 - (uiPad.top + uiPad.bottom) / Math.max(1, canvas.clientHeight));
    dist = (H * 0.5 + 2) / (fovT * avail * 0.88);
    if (camera.aspect < 0.8) dist = Math.max(dist, (H * 0.5 + 2.5) / (fovT * avail * 0.95));
    dist = Math.max(dist, 16);
    el = 4 * DEG; az = 0.55 * Math.sin(hangarT * 0.18) + 0.25;
    target = center;
  } else {
    const chuteOpen = F.chuteOn ? F.chute : 0;
    const B = bodyRel(F);
    dist = 20 + H * 1.5 + chuteOpen * 26 + Math.min(20, Math.hypot(B.vx, B.vy) / 60);
    el = (6 + 26 * smoothstep(400, 45000, alt)) * DEG;
    target = center.clone().addScaledVector(up, chuteOpen * 9);
    az = 0.12 * Math.sin(clock * 0.05);
    // docking, or just let a satellite go: frame that one too
    let near = null;
    if (save.station && (F.payloadKind === 'module' || F.docked)) near = kepAt(save.station.kep, F.T0 + F.t);
    else if (F.released && F.released.kind !== 'module') near = kepAt(F.released.kep, F.T0 + F.t);
    else if (F.released) near = save.station ? kepAt(save.station.kep, F.T0 + F.t) : null;
    if (near) {
      const dd = Math.hypot(near.x - F.x, near.y - F.y);
      if (dd < 700) { const k = smoothstep(700, 300, dd); target.lerp(tmpV.set((near.x + F.x) / 2, (near.y + F.y) / 2, 0), k * 0.5); dist = Math.max(dist, dist + k * dd * 1.6); }
    }
  }
  let off = new THREE.Vector3()
    .addScaledVector(Z, Math.cos(az) * Math.cos(el))
    .addScaledVector(east, Math.sin(az) * Math.cos(el))
    .addScaledVector(up, Math.sin(el)).multiplyScalar(dist);
  // far out (on the way to or from the Moon): look past the rocket toward where you are going
  if (F && mode !== 'hangar') {
    let look = null, kk = 0;
    if (F.inMoon) { look = [body.x, body.y]; kk = smoothstep(25000, 90000, alt); }
    else if (F.alt > 900000) {
      const mp = moonPos(F.T0 + F.t), out = (F.x * F.vx + F.y * F.vy) > 0;
      look = out ? mp : [0, 0]; kk = smoothstep(900000, 2500000, F.alt);
    }
    if (look && kk > 0) {
      const away = new THREE.Vector3(F.x - look[0], F.y - look[1], 0).normalize();
      const far = away.multiplyScalar(0.92).addScaledVector(Z, 0.4).normalize().multiplyScalar(dist * 1.15);
      off.lerp(far, kk);
    }
  }
  const want = target.clone().add(off);
  void want;
  if (!camSmooth) camSmooth = { pos: want.clone(), tgt: target.clone(), up: up.clone() };
  const k = 1 - Math.exp(-dt * 6);
  // follow position exactly along the flight (no lag at 2 km/s), smooth only the framing offset
  camSmooth.off = camSmooth.off ? camSmooth.off.lerp(off, k) : off.clone();
  camSmooth.up.lerp(up, k).normalize();
  camera.position.copy(target).add(camSmooth.off);
  // keep the camera above the ground (of the planet, or of the Moon)
  { const bx = camera.position.x - body.x, by = camera.position.y - body.y, bz = camera.position.z, cr = Math.hypot(bx, by, bz);
    if (cr < body.r + 2.5) { const k = (body.r + 2.5) / cr; camera.position.set(body.x + bx * k, body.y + by * k, bz * k); } }
  camera.up.copy(camSmooth.up);
  camera.lookAt(target);
  // launch rumble
  if (F && mode === 'flight' && F.thr > 0 && F.alt < 300) {
    const s = 0.06 * (1 - F.alt / 300);
    camera.position.addScaledVector(east, (Math.random() - 0.5) * s * dist * 0.05).addScaledVector(up, (Math.random() - 0.5) * s * dist * 0.05);
  }
  camera.updateMatrixWorld();
  skyMat.uniforms.uTime.value = clock;
  if (body.moon) {
    tmpV.set(camera.position.x - body.x, camera.position.y - body.y, camera.position.z);
    const cr = tmpV.length();
    skyMat.uniforms.uMoon.value = 1; skyMat.uniforms.uUp.value.copy(tmpV).divideScalar(cr);
    skyMat.uniforms.uCamR.value = cr; skyMat.uniforms.uCamAlt.value = cr - MOON_R; skyMat.uniforms.uMR.value = MOON_R;
    skyMat.uniforms.uMRot.value = moonAngle(worldT());
  } else {
    const camAlt = camera.position.length() - R;
    skyMat.uniforms.uMoon.value = 0;
    skyMat.uniforms.uUp.value.copy(camera.position).normalize();
    skyMat.uniforms.uCamR.value = R + camAlt;
    skyMat.uniforms.uCamAlt.value = camAlt;
  }
}
function updateFar(body) {
  const T = worldT(), mp = moonPos(T);
  if (body.moon) moonFar.visible = false;
  else { placeFar(moonFar, mp[0], mp[1], MOON_R, (d, D) => blocked(camera.position, d, D, 0, 0, 0, R)); moonFar.rotation.set(0, 0, moonAngle(T)); }
  ensurePlanetFar();
  if (planetFar) {
    if (body.moon) placeFar(planetFar, 0, 0, R * 1.05, (d, D) => blocked(camera.position, d, D, body.x, body.y, 0, MOON_R));
    else planetFar.visible = false;
  }
}
// little name tags over satellites, the station and flags close by
const tagEls = new Map();
function updateTags() {
  const seen = new Set();
  if (F && mode !== 'hangar' && ui.mapWrap.hidden) {
    const T = worldT(), list = [];
    save.sats.forEach(sa => { const p = kepAt(sa.kep, T), d = Math.hypot(p.x - F.x, p.y - F.y); if (d < 60000 && d > 15) list.push({ key: sa, name: `${SATS[sa.kind].short} sat`, x: p.x, y: p.y, d }); });
    if (save.station) { const p = kepAt(save.station.kep, T), d = Math.hypot(p.x - F.x, p.y - F.y); if (d < 200000 && d > 25) list.push({ key: save.station, name: 'Station', x: p.x, y: p.y, d }); }
    const w = canvas.clientWidth, h = canvas.clientHeight;
    for (const it of list) {
      tmpV.set(it.x, it.y, 0).project(camera);
      let x = (tmpV.x * 0.5 + 0.5) * w, y = (-tmpV.y * 0.5 + 0.5) * h;
      const behind = tmpV.z > 1;
      if (behind) { x = w - x; y = h - y; }
      const edge = behind || x < 20 || x > w - 20 || y < 90 || y > h - 220;
      x = Math.max(60, Math.min(w - 60, x)); y = Math.max(110, Math.min(h - 230, y));
      let el = tagEls.get(it.key);
      if (!el) { el = document.createElement('div'); el.className = 'tag'; ui.tags.appendChild(el); tagEls.set(it.key, el); }
      const dist = it.d < 1000 ? `${Math.round(it.d)} m` : `${(it.d / 1000).toFixed(it.d < 10000 ? 1 : 0)} km`;
      const txt = `${it.name} · ${dist}`;
      if (el.textContent !== txt) el.textContent = txt;
      el.classList.toggle('edge', edge);
      el.style.transform = `translate(${x.toFixed(0)}px, ${y.toFixed(0)}px) translate(-50%, -130%)`;
      seen.add(it.key);
    }
  }
  for (const [k, el] of tagEls) if (!seen.has(k)) { el.remove(); tagEls.delete(k); }
}
function smoothstep(a, b, x) { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }

// ---------------------------------------------------------------- resize + loop
function resize() {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  renderer.setPixelRatio(dpr);
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.fov = w / h < 0.7 ? 58 : 50;
  const topEl = document.querySelector('.top'), botEl = ui.hangar;
  uiPad.top = topEl ? topEl.getBoundingClientRect().bottom : 80;
  uiPad.bottom = botEl && !botEl.hidden ? h - botEl.getBoundingClientRect().top + 10 : 200;
  const shift = (uiPad.bottom - uiPad.top) / 2;
  camera.setViewOffset(w, h, 0, mode === 'hangar' ? shift : 0, w, h);
  camera.updateProjectionMatrix();
  setLean(lean);
  starScale();
}
function starScale() { skyMat.uniforms.uStar.value = Math.max(260, canvas.clientHeight * dpr * 0.32); }
window.addEventListener('resize', resize);
window.addEventListener('orientationchange', () => setTimeout(resize, 200));

let last = performance.now(), frameAvg = 16, perfT = 0, lastMode = mode;
function frame(now) {
  requestAnimationFrame(frame);
  let dt = (now - last) / 1000; last = now;
  if (!(dt > 0)) dt = 1 / 60;
  dt = Math.min(dt, 0.1);           // a hidden tab pauses instead of jumping ahead
  if (mode !== lastMode) { lastMode = mode; resize(); }
  update(dt);
  skyMat.uniforms.uInvProj.value.copy(camera.projectionMatrixInverse);
  skyMat.uniforms.uCamRot.value.extractRotation(camera.matrixWorld);
  renderer.render(scene, camera);
  // keep it smooth on slower phones: step the resolution down if frames run long
  frameAvg = frameAvg * 0.95 + dt * 1000 * 0.05; perfT += dt;
  if (perfT > 3 && frameAvg > 24 && dpr > 1) { dpr = Math.max(1, dpr - 0.25); resize(); perfT = 0; }
}

// ---------------------------------------------------------------- start
applyNums(); applySound(); refreshHangar(); resize();
setTimeout(() => makePlanetImage(448), 600);
requestAnimationFrame((t) => { last = t; frame(t); });
setTimeout(() => ui.loading.classList.add('done'), 250);
document.addEventListener('visibilitychange', () => { if (document.hidden) sound.engine(0, 1); last = performance.now(); });

// test hook for automated checks (harmless for players)
window.__rocket = { get fps() { return 1000 / frameAvg; }, get dpr() { return dpr; }, get F() { return F; }, get mode() { return mode; }, get save() { return save; },
  get act() { return actKind; }, get guide() { return { cur: guide.cur && guide.cur.text, q: guide.q.map(l => l.id), log: guide.log }; },
  toggleEngine: () => F && toggleEngine(F), get simSpeed() { return simSpeed; }, get planetReady() { return !!planetImg; }, setLean, doAction: () => F && doAction(F), setTurbo: (k) => { turbo = k; }, R,
  // v3 test helpers: jump a flight to a state, start a helper, refresh the hangar after editing the save
  set: (o) => F && Object.assign(F, o), start: (k, o) => F && apStart(F, k, o || {}), refresh: () => { writeSave(); refreshHangar(); }, moonPos, kepAt, longPath: () => F && longPath(F), get hint() { return F && F.diy ? diyLive(F, false) : null; } };

