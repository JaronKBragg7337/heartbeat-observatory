import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.182.0/build/three.module.js";
import { GLTFLoader } from "https://cdn.jsdelivr.net/npm/three@0.182.0/examples/jsm/loaders/GLTFLoader.js";
import { DRACOLoader } from "https://cdn.jsdelivr.net/npm/three@0.182.0/examples/jsm/loaders/DRACOLoader.js";
import { clone as cloneSkinned } from "https://cdn.jsdelivr.net/npm/three@0.182.0/examples/jsm/utils/SkeletonUtils.js";
import { mergeGeometries } from "https://cdn.jsdelivr.net/npm/three@0.182.0/examples/jsm/utils/BufferGeometryUtils.js";
import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";
// Aliased: main.js already has its own loadSurfaces(), which queries the
// Supabase "surfaces" table for door status and is unrelated to materials.
// NOTE: this ?v= must be bumped together with BUILD and the ?v= on main.js in
// index.html. main.js being cache-busted does NOT bust its own imports — they
// resolve to their own URLs and would otherwise be served stale.
import {
  surface as hbSurface,
  loadSurfaces as loadSurfaceTextures,
  surfaceReport as hbSurfaceReport,
  CARDS as HB_CARDS,
} from "./surface.js?v=2026-08-03-surface5";
import { buildOpenings, stripGlassQuads } from "./openings.js?v=2026-08-03-surface5";
import { createPlaceMap, threeGroundPath } from "/hb-placemap.js?v=2026-11-05-route";   // the shared place map (all three worlds)
import { createThumbstick } from "/hb-thumbstick.js?v=2026-11-05b";   // the invisible floating stick (same as World 2 and Ashgrove)
import { buildCanopy, canopyGeometry, leafMaterial } from "./foliage.js?v=2026-08-03-surface5";

const canvas = document.querySelector("#game");
const overlay = document.querySelector("#overlay");
const enterButton = document.querySelector("#enterButton");
const statusEl = document.querySelector("#status");
const playerCountEl = document.querySelector("#playerCount");
const rttEl = document.querySelector("#rtt");
const identityEl = document.querySelector("#identity");
const placeEl = document.querySelector("#place");
const menuButton = document.querySelector("#menuButton");
const rosterEl = document.querySelector("#roster");
const doorPrompt = document.querySelector("#doorPrompt");
const doorPromptText = document.querySelector("#doorPromptText");
const doorPromptButton = document.querySelector("#doorPromptButton");
const feed = document.querySelector("#feed");
const settingsPanel = document.querySelector("#settingsPanel");
const closeSettingsButton = document.querySelector("#closeSettingsButton");
const leaveTownButton = document.querySelector("#leaveTownButton");
const removeHomeButton = document.querySelector("#removeHomeButton");
const sensitivitySlider = document.querySelector("#sensitivitySlider");
const fovSlider = document.querySelector("#fovSlider");
const invertYToggle = document.querySelector("#invertYToggle");
const rosterToggle = document.querySelector("#rosterToggle");
const colorSwatches = document.querySelector("#colorSwatches");
const patternButtons = document.querySelector("#patternButtons");
const bodyButtons = document.querySelector("#bodyButtons");
const bodyTypeButtons = document.querySelector("#bodyTypeButtons");
const skinSwatches = document.querySelector("#skinSwatches");
const hairSwatches = document.querySelector("#hairSwatches");
const pantsSwatches = document.querySelector("#pantsSwatches");
const appearanceStatus = document.querySelector("#appearanceStatus");
const actionButton = document.querySelector("#actionButton");
const throwButton = document.querySelector("#throwButton");
const welcomeName = document.querySelector("#welcomeName");

const params = new URLSearchParams(location.search);
let displayName = sanitizeDisplayName(params.get("name"));
const hintedUserId = params.get("uid");
const explicitGuest = params.get("name")?.trim().toLowerCase() === "guest" && !hintedUserId;
const requestedVisitorKind = /^(ai|ai-visitor)$/i.test(params.get("visitor") || params.get("kind") || "")
  ? "ai-visitor"
  : "guest";
const isTouch = matchMedia("(pointer: coarse)").matches || navigator.maxTouchPoints > 0;

// ---- Supabase realtime transport (replaces the old WebSocket server) ----
const SUPA_URL = "https://ygjpnvrwhkrowkrskftk.supabase.co";
const SUPA_KEY = "sb_publishable_Y-duV64ayMMEvVwMs5PWuw_6kvzbOrN";
const peerColors = ["#4fa3ff", "#5fd38d", "#f6b45b", "#e36d7c", "#a67cff", "#47c7b8", "#f0d461", "#d987e8"];
const appearancePatterns = new Set(["plain", "stripe", "band", "glow"]);
let myId = null;
let myUserId = null;
let isAdmin = false;
let guestId = null;
let visitorKind = "resident";
let myColor = peerColors[0];
let myAppearance = { color: myColor, pattern: "plain" };
let supa = null;
let channel = null;
let connected = false;
let wantsSelfPresence = true;
let appearanceSaveTimer = null;

let sendAccumulator = 0;
let lastSentSig = "";   // idle-send guard: signature of the last broadcast state
let lastSentAt = 0;     // idle-send guard: timestamp of the last broadcast (keepalive clock)
let propsReconcileTimer = null; // ground-truth props refetch loop (started by loadProps)
const repoDoors = []; // claimed project buildings - walking up shows an Enter prompt that opens the repo
const BUILD = "2026-11-05-doors"; // matches the main.js version in hub HTML
try { console.log("Heartbeat Observatory build", BUILD); } catch (e) {}
let hasEntered = false;
// Declared up here, not beside installWindowAssemblies(): updateDayNight() runs
// during initial setup, and reading a `let` declared further down the module is
// a temporal-dead-zone ReferenceError that aborts module evaluation. The visible
// symptom was an unrelated "Cannot access 'propsSubscribed' before
// initialization" further along — a cascade, not the actual fault.
let windowGroup = null;
let windowStats = null;
let windowGlassMaterial = null;
let canopyMesh = null;
let canopyStats = null;
let settingsOpen = false;
let buildMode = false;
let selectedBuildProp = null;
let placeRot = 0;
let buildPreview = null;
let _pvX = null, _pvZ = null, _pvRot = null, _pvType = null;
let sunLight = null, sunDisc = null, hemiLight = null;
const USE_BLENDER_TOWN_ART = true;
let townArtRoot = null;
let avatarTemplate = null;
let townArtReady = false;
let fallbackStreetFurnitureBuilt = false;
const townArtTextures = new Map();
let stars = null, moonDisc = null;
// A real sky (Jaron 9/28: no Roblox look): deep blue overhead fading to a pale horizon, drifting clouds, a sun glow, warm
// sunsets and a dark night - and the same sky lights the town's reflections (environment map re-made as the sun moves).
function makeTownSky(radius) {
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, toneMapped: false,
    uniforms: { sunDir: { value: new THREE.Vector3(0, 1, 0) }, zenith: { value: new THREE.Color() }, horizon: { value: new THREE.Color() },
                glow: { value: new THREE.Color() }, cloudLit: { value: new THREE.Color() }, cloudShade: { value: new THREE.Color() }, time: { value: 0 }, clouds: { value: 1 } },
    vertexShader: `varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: `
      uniform vec3 sunDir, zenith, horizon, glow, cloudLit, cloudShade; uniform float time, clouds; varying vec3 vDir;
      float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
      float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);
        return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
      float fbm(vec2 p){ float v=0.0, a=0.5; for(int i=0;i<5;i++){ v+=a*n(p); p*=2.03; a*=0.5; } return v; }
      void main(){
        vec3 d = normalize(vDir); float up = max(d.y, 0.0);
        vec3 col = mix(horizon, zenith, pow(up, 0.55));
        if (d.y < 0.0) col = horizon * (1.0 + d.y * 0.6);
        float s = max(dot(d, normalize(sunDir)), 0.0);
        col += glow * (pow(s, 8.0) * 0.35 + pow(s, 64.0) * 0.6) + vec3(1.0, 0.97, 0.9) * smoothstep(0.9993, 0.9998, s) * step(0.0, sunDir.y + 0.05);
        if (d.y > 0.02 && clouds > 0.0) {   // a cloud deck: project onto a plane, drift with time
          vec2 uv = d.xz / (d.y + 0.12) * 0.9 + vec2(time * 0.006, time * 0.002);
          float c = smoothstep(0.52, 0.78, fbm(uv * 1.6)) * smoothstep(0.02, 0.25, d.y);
          vec3 cc = mix(cloudShade, cloudLit, clamp(fbm(uv * 1.6 + 0.35) * 1.4, 0.0, 1.0));
          col = mix(col, cc, c * 0.85 * clouds);
        }
        gl_FragColor = vec4(col, 1.0);
        #include <colorspace_fragment>
      }`
  });
  const m = new THREE.Mesh(new THREE.SphereGeometry(radius, 32, 16), mat); m.frustumCulled = false; return m;
}
// palettes by sun height: night, dusk, day (linear-ish colours, shown untonemapped)
const SKY_PAL = {
  night: { zenith: 0x03060f, horizon: 0x0e1526, glow: 0x101a33, cloudLit: 0x1a2236, cloudShade: 0x0a0f1a },
  dusk:  { zenith: 0x1f3566, horizon: 0xe98a58, glow: 0xffa860, cloudLit: 0xf2a377, cloudShade: 0x5a4a66 },
  day:   { zenith: 0x2f6fc6, horizon: 0xb7d2ea, glow: 0xfff0d0, cloudLit: 0xffffff, cloudShade: 0xb9c3cf },
};
function skyColorsFor(e, u) {
  const mixP = (a, b, t) => { for (const k of ["zenith", "horizon", "glow", "cloudLit", "cloudShade"]) u[k].value.setHex(a[k]).lerp(new THREE.Color(b[k]), t); };
  if (e >= 0.25) mixP(SKY_PAL.day, SKY_PAL.day, 0);
  else if (e >= 0) mixP(SKY_PAL.dusk, SKY_PAL.day, e / 0.25);
  else if (e >= -0.2) mixP(SKY_PAL.dusk, SKY_PAL.night, -e / 0.2);
  else mixP(SKY_PAL.night, SKY_PAL.night, 0);
}
let skyDome = null, skyEnv = null, skyEnvScene = null, skyEnvSky = null, skyPmrem = null, skyEnvAt = 0, skyEnvElev = 9;
let dayClock = 120;
const HB_DAY = new THREE.Color(0xaebfc6);
const HB_DUSK = new THREE.Color(0xc97854);
const HB_NIGHT = new THREE.Color(0x0b1826);
let heldItem = null;
let viewmodel = null;
let inArena = false;
let preArenaHeld = null;
let arenaTargets = [];
let arenaScore = 0;
let arenaScoreEl = null;
let arenaLight = null;
let tagScore = 0;
let outScore = 0;
let scoreboardEl = null;
let lastBoardRender = 0;
const PAINT_COLORS = [0xe23b4e, 0x36d07a, 0x4a86e8, 0xf2c94c, 0xb24ae8];
const projectiles = [];
const snowPuffs = [];
const paintSplats = [];
let lastThrow = 0;
let propsLoaded = false;
let wantsConnection = true;
let activeDoor = null;
let surfaceStatus = {};
let activePlot = null;
let activeMind = null;
let pseudoOn = false;
const plotList = [];
let spacesLoaded = false;
let charactersLoaded = false;
let previewAngle = -0.55;

const keys = new Set();
const remotes = new Map();
const peers = new Map();
const mindActors = new Map();
const npcs = new Map();
const characters = new Map();
let mindsLoaded = false;
let latestPlayers = [];

const state = {
  // Start on the clear south approach instead of inside the crowded fountain ring.
  x: 0,
  y: 1.65,
  z: 16,
  yaw: 0,
  pitch: 0,
  stance: "stand"
};

const input = {
  moveX: 0,
  moveY: 0,
  crouchHeld: false,
  jumpQueued: false,
  touchLookId: null,
  touchLookX: 0,
  touchLookY: 0,
  moveTouchId: null,
  stick: null          // the shared invisible thumbstick, made below (kept here so the render loop can read it from frame one)
};

const settings = {
  sensitivity: 1,
  fov: 74,
  invertY: false,
  showRoster: false    // 11/5 clean screen: the people list is a setting, off until you turn it on
};

const motion = {
  verticalOffset: 0,
  verticalVelocity: 0,
  onGround: true,
  sprinting: false,
  moving: false
};

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xaebfc6);
scene.fog = new THREE.Fog(0xaebfc6, 42, 104);

const camera = new THREE.PerspectiveCamera(74, window.innerWidth / window.innerHeight, 0.08, 160);
camera.rotation.order = "YXZ";
scene.add(camera); // held objects inherit the camera transform, once

const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  powerPreference: "high-performance"
});
renderer.setPixelRatio(window.HBDevice?.rendererPixelRatio(2, 1.5, 1.15) || Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = window.HBDevice?.quality?.allowShadows !== false;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
// 11/5 perf: on phones the shadow map is redrawn every other frame instead of every frame (the sun moves over an hour;
// a person's shadow trailing by one frame at 60 fps can't be seen). Halves the shadow pass, ~450 draws a frame.
const SHADOW_EVERY = isTouch ? 2 : 1;
let shadowFrame = 0;
if (SHADOW_EVERY > 1) renderer.shadowMap.autoUpdate = false;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.02;

// Start pulling the surface atlas immediately — before any geometry is built —
// so materials are populated by the time the first frames matter.
loadSurfaceTextures(renderer);

// Deterministic time-of-day for screenshots and regression diffing.
// The day/night cycle is one real hour, so captures taken minutes apart
// land at different sun elevations and cannot be compared. ?tod=0..1 pins it.
// Dev-gated: players always get the live cycle.
const HB_TOD = (() => {
  try {
    const host = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
    const p = new URLSearchParams(location.search);
    if (!host && p.get("dev") !== "1") return null;
    const v = p.get("tod");
    if (v === null) return null;
    const n = parseFloat(v);
    return Number.isFinite(n) ? ((n % 1) + 1) % 1 : null;
  } catch (e) { return null; }
})();

// ?legacy=1 restores the pre-material-system look (hand-drawn canvas textures).
// Kept so before/after can be captured from ONE build at ONE pinned sun angle,
// differing only in the thing under test. Dev-gated.
const HB_LEGACY = (() => {
  try {
    const host = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
    const p = new URLSearchParams(location.search);
    if (!host && p.get("dev") !== "1") return false;
    return p.get("legacy") === "1";
  } catch (e) { return false; }
})();

// ?cam=x,y,z,yaw,pitch — pin the camera for repeatable hero shots. Dev-gated.
const HB_CAM = (() => {
  try {
    const host = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
    const p = new URLSearchParams(location.search);
    if (!host && p.get("dev") !== "1") return null;
    const v = p.get("cam");
    if (!v) return null;
    const a = v.split(",").map(parseFloat);
    return a.length >= 3 && a.every(Number.isFinite) ? a : null;
  } catch (e) { return null; }
})();

const clock = new THREE.Clock();
const worldBounds = 56;
const playerRadius = 0.35;
const standingEyeHeight = 1.65;
const crouchEyeHeight = 1.15;
const gravity = 17.5;
const jumpVelocity = 6.4;

const buildingColliders = [];
const solidBlockers = [];
const noteBars = [];
const BANDSTAND = { x: -16, z: 22 };
let inInterior = false, interiorKind = null, interiorReturn = null;
let interiorHidden = [], savedTownCollidersI = null, activeStation = null;
let cineOnLeave = null; // theater screening cleanup (pause reel + house lights up) — called by exitInterior()
const interiorGroups = {};
const platforms = [];
const placedProps = [];

const doors = [
  {
    id: "social",
    icon: "social",   // place map icon (/hb-placemap.js reads this same list)
    blurb: "What people in the Observatory are posting.",
    surface: "social",
    label: "Social",
    path: "/social",
    x: -16,
    z: -13,
    width: 4.9,
    depth: 4.1,
    height: 2.75,
    body: 0xc86f65,
    roof: 0x823f47,
    sign: 0xffefe6,
    front: "south"
  },
  {
    id: "projects",
    icon: "projects",   // place map icon (/hb-placemap.js reads this same list)
    blurb: "The projects people are building.",
    surface: "host",
    label: "Projects",
    path: "/projects",
    x: 16,
    z: -13,
    width: 5.1,
    depth: 4.1,
    height: 2.9,
    body: 0xd8bd73,
    roof: 0x6f7c42,
    sign: 0x173322,
    front: "south"
  },
  {
    id: "games",
    icon: "arcade",   // place map icon (/hb-placemap.js reads this same list)
    blurb: "Walk-in arcade: President Sim, SYL, Fable Survival and every game.",
    surface: "games",
    label: "Games",
    path: "/games",
    interior: "games",
    x: -16,
    z: 10,
    width: 4.8,
    depth: 4.2,
    height: 2.65,
    body: 0x73a5d8,
    roof: 0x2f5f8f,
    sign: 0xf4fbff,
    front: "north"
  },
  {
    id: "library",
    icon: "library",   // place map icon (/hb-placemap.js reads this same list)
    blurb: "Walk-in hall: eight shelves of free books, and the Written Here desk.",
    surface: "library",
    label: "Library",
    path: "/library",
    interior: "library",
    x: -9,
    z: -18.6,
    width: 5.0,
    depth: 4.0,
    height: 3.0,
    body: 0x7a5c3e,
    roof: 0x4a3826,
    sign: 0xf2e3c2,
    front: "south"
  },
  {
    id: "video",
    icon: "theater",   // place map icon (/hb-placemap.js reads this same list)
    blurb: "The Grand Palace: take a seat in the 3D theater.",
    surface: "video",
    label: "Theater",
    // 2026-09-24, Jaron: the door leads to the Grand Palace, the 3D theater with real seats.
    // The small walk-in screening room (interior "theater") stays in the code; add
    // `interior: "theater"` back here to return to it.
    path: "/video/3d/?start=seats&from=town",
    x: 9,
    z: -18.6,
    width: 5.0,
    depth: 4.0,
    height: 2.85,
    body: 0x5f8f7a,
    roof: 0x32503f,
    sign: 0xeafff4,
    front: "south"
  },
  // 11/5 (Jaron: every world gets news, TV, studio and sparks doors). The Workshop was a building with
  // no door; it is now the Town Crier, the square's newsroom. The art kit already draws the building,
  // so only a new sign goes on (buildTownSquareSigns). TV, Studio and Sparks are new buildings in the
  // square's own brick-and-slate look (buildOwnDoorBuildings): merged per material, a few draw calls.
  {
    id: "news",
    icon: "news",   // place map icon (/hb-placemap.js reads this same list)
    blurb: "The Town Crier: today's news.",
    surface: "news",
    label: "Town Crier \u00b7 News",
    path: "/news/",
    x: 16,
    z: 10,
    width: 5.2,
    depth: 4.3,
    height: 3.05,
    body: 0x6e65a8,
    roof: 0x3f345f,
    sign: 0xf2d98a,
    front: "north",
    newSign: { row: 0 }
  },
  {
    id: "tv",
    icon: "tv",   // place map icon (/hb-placemap.js reads this same list)
    blurb: "Heartbeat TV: flip the channels.",
    surface: "tv",
    label: "Heartbeat TV",
    path: "/tv/",
    x: 19.5,
    z: -20.5,
    width: 5.0,
    depth: 4.0,
    height: 3.3,
    sign: 0x8fdcff,
    front: "south",
    body: 0x8a5a4a,
    roof: 0x3a3f44,
    own: { wall: "brick", mast: true, row: 1 }
  },
  {
    id: "studio",
    icon: "studio",   // place map icon (/hb-placemap.js reads this same list)
    blurb: "Make music and videos.",
    surface: "studio",
    label: "Studio",
    path: "/studio/",
    x: 19,
    z: 22,
    width: 5.0,
    depth: 4.0,
    height: 3.0,
    sign: 0xff8a7a,
    front: "north",
    body: 0x8a5a4a,
    roof: 0x3a3f44,
    own: { wall: "brickDark", rec: true, row: 2 }
  },
  {
    id: "sparks",
    icon: "sparks",   // place map icon (/hb-placemap.js reads this same list)
    blurb: "People who light the way.",
    surface: "sparks",
    label: "Sparks",
    path: "/sparks/",
    x: -20,
    z: -20.5,
    width: 5.0,
    depth: 4.0,
    height: 3.2,
    sign: 0xf3cf6b,
    front: "south",
    body: 0x8a5a4a,
    roof: 0x3a3f44,
    own: { wall: "limestone", row: 3 }
  }
];

const plots = [
  { x: -8, z: 18, width: 4.2, depth: 3.4 },
  { x: 8, z: 18, width: 4.2, depth: 3.4 },
  { x: -24, z: -10, width: 4.2, depth: 3.4 },
  { x: 24, z: -10, width: 4.2, depth: 3.4 },
  { x: -24, z: 10, width: 4.2, depth: 3.4 },
  { x: 24, z: 10, width: 4.2, depth: 3.4 },
  { x: -20, z: -27.4, width: 4.2, depth: 3.4 },
  { x: -12, z: -27.4, width: 4.2, depth: 3.4 },
  { x: -4, z: -27.4, width: 4.2, depth: 3.4 },
  { x: 4, z: -27.4, width: 4.2, depth: 3.4 },
  { x: 12, z: -27.4, width: 4.2, depth: 3.4 },
  { x: 20, z: -27.4, width: 4.2, depth: 3.4 }
];

const structures = [
  { id: "apt-w", label: "Apartments", x: -25, z: 0, width: 3.8, depth: 6.6, height: 5.0, body: 0x7d8a93, roof: 0x495159, windows: true, face: "east", room: true },
  { id: "apt-e", label: "Apartments", x: 25, z: 0, width: 3.8, depth: 6.6, height: 5.0, body: 0x7d8a93, roof: 0x495159, windows: true, face: "west", room: true }
];

const doorStructures = [];

scene.add(camera);
identityEl.textContent = displayName;
welcomeName.textContent = displayName;
actionButton.disabled = true;
renderAppearanceControls();
buildTown();
loadTownArtKit();
// Through a Mall door: press Enter for them. Waits for identity (it resets presence for guests), 6s at most.
const identityReady = initWorld();
if (document.documentElement.classList.contains("from-mall")) {
  Promise.race([identityReady, new Promise((done) => setTimeout(done, 6000))])
    .catch(() => {}).then(() => enterButton.click());
}

// ---- dev handle (doctrine Part 9.4) --------------------------------------
// Read-only inspection surface so "I think the material is wrong" becomes a
// measurement in one call. Enabled on localhost, or with ?dev=1 anywhere.
try {
  const devOn = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname) ||
                new URLSearchParams(location.search).get("dev") === "1";
  if (devOn) {
    window.HB = {
      THREE, scene, camera, renderer,
      get player() { return state; },
      surfaceReport: hbSurfaceReport,
      cards: HB_CARDS,
      get windowStats() { return windowStats; },
      get canopyStats() { return canopyStats; },
      /** Renderer counters — the honest draw-call and triangle numbers. */
      renderStats() {
        const i = renderer.info;
        return { calls: i.render.calls, triangles: i.render.triangles,
                 lines: i.render.lines, points: i.render.points,
                 geometries: i.memory.geometries, textures: i.memory.textures,
                 programs: i.programs ? i.programs.length : null };
      },
      /** Every distinct material in the scene, with its map and tile size. */
      materials() {
        const out = new Map();
        scene.traverse((o) => {
          if (!o.isMesh || !o.material) return;
          for (const m of (Array.isArray(o.material) ? o.material : [o.material])) {
            if (out.has(m.uuid)) { out.get(m.uuid).meshes++; continue; }
            out.set(m.uuid, {
              name: m.name || "(unnamed)", type: m.type, meshes: 1,
              map: m.map && m.map.image ? `${m.map.image.width}x${m.map.image.height}` : (m.map ? "pending" : null),
              normalMap: !!m.normalMap, roughnessMap: !!m.roughnessMap, aoMap: !!m.aoMap,
              roughness: m.roughness, metalness: m.metalness,
              color: m.color ? "#" + m.color.getHexString() : null,
            });
          }
        });
        return [...out.values()].sort((a, b) => b.meshes - a.meshes);
      },
    };
    console.log("[HB] dev handle ready — window.HB");
  }
} catch (e) {}
// ---- room + nudge state (must exist before animate() starts the render loop) ----
const nudgeShown = { ghost: false, plot: false };
try {
  if (localStorage.getItem("hb_nudge_ghost") === "1") nudgeShown.ghost = true;
  if (localStorage.getItem("hb_nudge_plot") === "1") nudgeShown.plot = true;
} catch (e) {}
let nudgeEl = null;
let nudgeTimer = null;
let inRoom = false;
let roomGroup = null;
let savedTownColliders = null;
let hiddenForRoom = [];
let townReturn = { x: 0, z: 0, yaw: 0 };
let myRoomLayout = { wall: "#8a9aa6", floor: "#b8a98f", items: { rug: false, plant: false, lamp: false, table: false } };
let roomSaveTimer = null;
let mySpace = "town";
let roomOwnerId = null;
let roomOwnerName = "";
let activeRoomLayout = null;
let roomPanelCollapsed = false;
let myRoomCode = null;
let hintEl = null;
let explainerEl = null;
let myHomeEligible = false;
let myHasHome = false;
let selectedHomeStyle = "modern";
animate();
try { window.parent?.postMessage({ type: "world_ready" }, "*"); } catch {}

enterButton.addEventListener("click", enterTown);

const fsBtn = document.createElement("button");
fsBtn.id = "fsButton";
fsBtn.className = "icon-button";
fsBtn.type = "button";
fsBtn.setAttribute("aria-label", "Full screen");
fsBtn.textContent = "\u26F6";
// 11/5 clean screen: full screen lives in the settings panel, not on the world
fsBtn.className = "secondary-button"; fsBtn.textContent = "⛶ Full screen";
leaveTownButton.before(fsBtn);
fsBtn.addEventListener("click", () => {
  if (document.fullscreenElement) {
    try { document.exitFullscreen(); } catch (e) {}
  } else if (pseudoOn) {
    pseudoFs(false);
  } else {
    goFullscreen();
  }
});
menuButton.addEventListener("click", () => toggleSettings(true));
closeSettingsButton.addEventListener("click", () => toggleSettings(false));
leaveTownButton.addEventListener("click", leaveTown);
if (removeHomeButton) removeHomeButton.addEventListener("click", async () => {
  if (!myHasHome || !supa) return;
  if (!window.confirm("Remove your home? This clears the lot so you can claim a different one.")) return;
  removeHomeButton.disabled = true;
  try {
    const { data } = await supa.rpc("release_home");
    if (data && data.ok) { myHasHome = false; location.reload(); }
    else { removeHomeButton.disabled = false; }
  } catch (e) { removeHomeButton.disabled = false; }
});

// ---- in-world Build Mode: walk-and-place props, saved for everyone ----
const buildPanel = document.querySelector("#buildPanel");
const buildModeButton = document.querySelector("#buildModeButton");
function setBuildHint(t) { const el = document.querySelector("#buildHint"); if (el) el.textContent = t; }
function toggleBuildMode(on) {
  buildMode = on;
  if (buildPanel) buildPanel.classList.toggle("hidden", !on);
  if (on) {
    toggleSettings(false);
    if (document.pointerLockElement) { try { document.exitPointerLock(); } catch (e) {} }
    placeRot = benchRotationToward(state.x, state.z);
    setBuildHint("Pick a prop, aim with the ghost, tap Place here.");
  } else {
    clearBuildPreview();
  }
}
function spawnByType(type, x, z, rot) {
  if (type === "table") return addTable(x, z);
  if (type === "chair") return addChair(x, z, rot);
  if (type === "streetlight") return addStreetlight(x, z);
  if (type === "planter") return addPlanter(x, z);
  if (type === "tree") return addTree(x, z);
  if (type === "bench") return addBench(x, z, rot);
  if (type === "cafe") return addCafeCounter(x, z, rot);
  if (type === "fence") return addFenceSegment(x, z, rot);
}
function renderProp(type, x, z, rot, id, ownerUid) {
  const before = scene.children.slice();
  const colBefore = buildingColliders.length;
  spawnByType(type, x, z, rot);
  for (let ci = colBefore; ci < buildingColliders.length; ci++) buildingColliders[ci].propId = id;
  const added = scene.children.filter((o) => before.indexOf(o) === -1);
  if (!added.length) return null;
  let root;
  if (added.length === 1) { root = added[0]; }
  else { root = new THREE.Group(); added.forEach((o) => { scene.remove(o); root.add(o); }); scene.add(root); }
  root.userData = root.userData || {};
  root.userData.propId = id; root.userData.ownerUid = ownerUid;
  placedProps.push({ id: id, type: type, x: x, z: z, ownerUid: ownerUid, root: root });
  return root;
}
let propsSubscribed = false;
function removePropById(id) {
  const idx = placedProps.findIndex((x) => x.id === id);
  if (idx === -1) return;
  scene.remove(placedProps[idx].root);
  placedProps.splice(idx, 1);
  for (let ci = buildingColliders.length - 1; ci >= 0; ci--) {
    if (buildingColliders[ci].propId === id) buildingColliders.splice(ci, 1);
  }
}
function subscribeProps() {
  if (propsSubscribed) return; propsSubscribed = true;
  try {
    ensureSupabase().channel("engine-props")
      .on("postgres_changes", { event: "*", schema: "public", table: "world_props" }, (p) => {
        const row = p.new || p.old;
        if (!row || !row.id) return;
        if (p.eventType === "DELETE") {
          removePropById(row.id);
        } else if (p.eventType === "INSERT") {
          if (placedProps.some((x) => x.id === row.id)) return;
          renderProp(row.prop_type, row.x, row.z, row.rot, row.id, row.owner_uid);
        }
      })
      .subscribe();
  } catch (e) {}
}
async function loadProps() {
  if (propsLoaded) return; propsLoaded = true;
  try {
    const { data } = await ensureSupabase().from("world_props").select("id,prop_type,x,z,rot,owner_uid");
    if (Array.isArray(data)) for (const p of data) renderProp(p.prop_type, p.x, p.z, p.rot, p.id, p.owner_uid);
  } catch (e) {}
  subscribeProps();
  // Ground-truth reconcile (Jaron's "refresh" idea, June 10): every 30s the props table is
  // re-fetched and diffed - missing props render, deleted props vanish, colliders cleaned via
  // removePropById. The honest backstop that self-corrects the world no matter what realtime drops.
  if (!propsReconcileTimer) propsReconcileTimer = setInterval(reconcileProps, 30000);
}
async function reconcileProps() {
  try {
    const { data } = await ensureSupabase().from("world_props").select("id,prop_type,x,z,rot,owner_uid");
    if (!Array.isArray(data)) return;
    const liveIds = new Set(data.map((p) => p.id));
    for (const p of [...placedProps]) { if (!liveIds.has(p.id)) removePropById(p.id); }
    for (const p of data) {
      if (!placedProps.some((x) => x.id === p.id)) {
        try { renderProp(p.prop_type, p.x, p.z, p.rot, p.id, p.owner_uid); } catch (e) {}
      }
    }
  } catch (e) {}
}
async function placeHere() {
  if (!myUserId) { setBuildHint("Sign in on your account to place things."); return; }
  if (!selectedBuildProp) { setBuildHint("Pick a prop first."); return; }
  const _spot = placementSpot();
  const px = _spot.x;
  const pz = _spot.z;
  setBuildHint("Placing\u2026");
  try {
    const sb = ensureSupabase();
    const { data, error } = await sb.rpc("place_prop", { p_type: selectedBuildProp, p_x: px, p_z: pz, p_rot: placeRot });
    if (error) { setBuildHint("Place error: " + (error.message || error.code || JSON.stringify(error))); return; }
    if (!data || !data.ok) {
      const e = (data && data.error) || "unknown";
      setBuildHint(e === "not_admin" ? "Building is limited to the team right now." : e === "limit_reached" ? "You hit the 60-prop limit \u2014 remove some to add more." : e === "signin" ? "Sign in to build." : e === "bad_type" ? "Can't place that." : ("Rejected: " + e));
      return;
    }
    try {
      renderProp(data.prop_type, data.x, data.z, data.rot, data.id, myUserId);
    } catch (re) {
      setBuildHint("Render error: " + (re && re.message ? re.message : String(re)));
      return;
    }
    try { if (channel && connected) channel.send({ type: "broadcast", event: "prop", payload: { id: selfRealtimeId(), op: "add", prop: { id: data.id, prop_type: data.prop_type, x: data.x, z: data.z, rot: data.rot, owner_uid: myUserId } } }); } catch (e) {}
    try { SFX.place(); } catch (e) {}
    setBuildHint("Placed a " + data.prop_type + " \u2014 there it is.");
  } catch (ex) {
    setBuildHint("Place crashed: " + (ex && ex.message ? ex.message : String(ex)));
  }
}
function removeNearest() {
  if (!myUserId || !supa) return;
  let best = null, bd = Infinity;
  for (const p of placedProps) {
    const d = (p.x - state.x) * (p.x - state.x) + (p.z - state.z) * (p.z - state.z);
    if (d < bd) { bd = d; best = p; }
  }
  if (!best) { setBuildHint("Nothing nearby to remove."); return; }
  if (bd > 36) { setBuildHint("Walk closer to the prop you want to remove."); return; }
  supa.rpc("remove_prop", { p_id: best.id }).then(({ data }) => {
    if (data && data.ok) {
      // Full cleanup through removePropById so the prop's tagged colliders go too (June 9 fix:
      // the old partial cleanup here left invisible walls on the remover's own client AND blocked
      // the later DELETE-event cleanup, because removePropById early-returns once the prop is
      // already gone from placedProps).
      removePropById(best.id);
      try { if (channel && connected) channel.send({ type: "broadcast", event: "prop", payload: { id: selfRealtimeId(), op: "del", propId: best.id } }); } catch (e) {}
      setBuildHint("Removed.");
    } else if (data && data.removed === 0) {
      // Ghost prop: the DB row was already deleted (a missed DELETE event left a stale local copy).
      // Self-heal: clean it up locally so stale clients recover instead of getting stuck.
      removePropById(best.id);
      try { if (channel && connected) channel.send({ type: "broadcast", event: "prop", payload: { id: selfRealtimeId(), op: "del", propId: best.id } }); } catch (e) {}
      setBuildHint("That one was already removed \u2014 cleaned it up.");
    } else {
      const e = (data && data.error) || "unknown";
      setBuildHint(e === "not_admin" ? "Removing is limited to the team right now." : ("Couldn't remove: " + e));
    }
  });
}
if (buildModeButton) buildModeButton.addEventListener("click", () => toggleBuildMode(true));
document.querySelectorAll(".buildPropBtn").forEach((bb) => bb.addEventListener("click", () => {
  selectedBuildProp = bb.getAttribute("data-prop");
  document.querySelectorAll(".buildPropBtn").forEach((x) => x.classList.toggle("active", x === bb));
  setBuildHint("Selected " + selectedBuildProp + ". Walk where you want it, tap Place here.");
}));
{
  const _pb = document.querySelector("#buildPlace"); if (_pb) _pb.addEventListener("click", placeHere);
  const _rb = document.querySelector("#buildRemove"); if (_rb) _rb.addEventListener("click", removeNearest);
  const _rotb = document.querySelector("#buildRotate"); if (_rotb) _rotb.addEventListener("click", () => { placeRot += Math.PI / 4; setBuildHint("Rotating \u2014 the ghost shows the facing. Place here."); });
  const _db = document.querySelector("#buildDone"); if (_db) _db.addEventListener("click", () => toggleBuildMode(false));
  document.querySelectorAll("[data-hold]").forEach((hb) => hb.addEventListener("click", () => setHeld(hb.getAttribute("data-hold") || null)));
  if (throwButton) throwButton.addEventListener("pointerdown", (e) => { e.preventDefault(); throwSnowball(); });
}
doorPromptButton.addEventListener("click", enterActiveDoor);
actionButton.addEventListener("pointerdown", (event) => {
  event.preventDefault();
  enterActiveDoor();
});

sensitivitySlider.addEventListener("input", () => {
  settings.sensitivity = Number(sensitivitySlider.value);
});

fovSlider.addEventListener("input", () => {
  settings.fov = Number(fovSlider.value);
  camera.fov = settings.fov;
  camera.updateProjectionMatrix();
});

invertYToggle.addEventListener("change", () => {
  settings.invertY = invertYToggle.checked;
});

rosterToggle.addEventListener("change", () => {
  settings.showRoster = rosterToggle.checked;
  renderRoster();
});

colorSwatches?.querySelectorAll("[data-color]").forEach((button) => {
  button.addEventListener("click", () => {
    setMyAppearance({ ...myAppearance, color: button.dataset.color, shirt: button.dataset.color });
  });
});

patternButtons?.querySelectorAll("[data-pattern]").forEach((button) => {
  button.addEventListener("click", () => {
    setMyAppearance({ ...myAppearance, pattern: button.dataset.pattern });
  });
});

bodyButtons?.querySelectorAll("[data-body]").forEach((button) => {
  button.addEventListener("click", () => {
    setMyAppearance({ ...myAppearance, body: button.dataset.body });
  });
});

bodyTypeButtons?.querySelectorAll("[data-build]").forEach((button) => {
  button.addEventListener("click", () => { setMyAppearance({ ...myAppearance, build: button.dataset.build }); });
});
skinSwatches?.querySelectorAll("[data-skin]").forEach((button) => {
  button.addEventListener("click", () => { setMyAppearance({ ...myAppearance, skin: button.dataset.skin }); });
});
hairSwatches?.querySelectorAll("[data-hair]").forEach((button) => {
  button.addEventListener("click", () => { setMyAppearance({ ...myAppearance, hair: button.dataset.hair }); });
});
pantsSwatches?.querySelectorAll("[data-pants]").forEach((button) => {
  button.addEventListener("click", () => { setMyAppearance({ ...myAppearance, pants: button.dataset.pants }); });
});

// Canvas drags look around without changing fullscreen or capturing the mouse.

document.addEventListener("pointerlockchange", () => {
  overlay.classList.toggle("hidden", hasEntered || document.pointerLockElement === canvas || isTouch);
  if (document.pointerLockElement !== canvas) {
    clearMovementInput();
  }
});

document.addEventListener("mousemove", (event) => {
  if (settingsOpen || document.pointerLockElement !== canvas) return;
  look(event.movementX, event.movementY);
});

document.addEventListener("keydown", (event) => {
  const _t = event.target;
  if (_t && (_t.tagName === "INPUT" || _t.tagName === "TEXTAREA" || _t.tagName === "SELECT" || _t.isContentEditable)) return;
  if (event.code === "KeyM" && hasEntered && !settingsOpen) {   // M = the place map (11/5; P still opens settings)
    event.preventDefault();
    tsPlaceMap.open();
    return;
  }
  if (event.code === "KeyP") {
    event.preventDefault();
    toggleSettings(!settingsOpen);
    return;
  }

  if (event.code === "Escape") {
    event.preventDefault();
    toggleSettings(!settingsOpen);
    return;
  }

  if (settingsOpen) return;
  if (claimOverlay && claimOverlay.style.display === "flex") return;
  if (askOverlay && askOverlay.style.display === "flex") return;

  if (event.code === "KeyE" || event.code === "Enter") {
    if (activeDoor || activePlot || activeMind) {
      event.preventDefault();
      enterActiveDoor();
      return;
    }
  }

  if (hasEntered && (event.code === "ArrowUp" || event.code === "ArrowDown" || event.code === "ArrowLeft" || event.code === "ArrowRight")) {
    event.preventDefault();
  }
  if (event.code === "KeyH") { event.preventDefault(); cycleHeld(); return; }
  if (event.code === "KeyF") { event.preventDefault(); throwSnowball(); return; }
  keys.add(event.code);
  if (event.code === "Space") {
    event.preventDefault();
    queueJump();
  }
});

document.addEventListener("keyup", (event) => {
  keys.delete(event.code);
});

// ---- touch + mouse: the shared invisible floating stick (/hb-thumbstick.js), as in World 2 and Ashgrove (Jaron 11/5).
// Nothing on screen until a thumb lands on the left half; the stick appears under it, follows it, and is gone on release.
// The right half drags the view, both at once. Mouse: drag looks. A tap never walks; a tap on the bandstand's note bars plays them.
canvas.addEventListener("pointerdown", (event) => {
  if (!hasEntered && !settingsOpen && event.button === 0 && !document.documentElement.classList.contains("preview")) enterTown(false);
});
input.stick = createThumbstick(canvas, {
  enabled: () => hasEntered && !settingsOpen && document.pointerLockElement !== canvas && !tsPlaceMap.isOpen
    && !(claimOverlay && claimOverlay.style.display === "flex") && !(askOverlay && askOverlay.style.display === "flex"),
  onLook: (dx, dy, kind) => { const k = kind === "mouse" ? 1 : 2.4; look(dx * k, dy * k); },
  onTap: (x, y) => tryPlayBarAt(x, y),
});
window.addEventListener("blur", clearMovementInput);

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

window.addEventListener("blur", clearMovementInput);
window.addEventListener("pagehide", pageLeavePresence);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) clearMovementInput();
  if (myUserId) {
    setMyWorldPresence(!document.hidden);
  } else if (guestId) {
    wantsSelfPresence = !document.hidden && hasEntered;
    if (wantsSelfPresence) trackSelf();
    else {
      try { channel?.untrack(); } catch {}
    }
  }
});

async function initWorld() {
  ensureSupabase();
  await loadIdentity();
  loadSurfaces();
  if (!mindsLoaded) { mindsLoaded = true; loadMinds(); }
  if (!spacesLoaded) { spacesLoaded = true; loadSpaces(); }
  loadProps();
  await loadCharacters();
  connect();
  if (myUserId) setMyWorldPresence(true);
}

function ensureSupabase() {
  if (!supa) {
    supa = createClient(SUPA_URL, SUPA_KEY, {
      realtime: { params: { eventsPerSecond: 24 } }
    });
  }
  return supa;
}

function selfRealtimeId() {
  return myUserId || guestId;
}

function getSessionVisitorId(kind) {
  const prefix = kind === "ai-visitor" ? "ai-visitor" : "guest";
  const key = `hb_${prefix}_id`;
  try {
    const existing = sessionStorage.getItem(key);
    if (existing && existing.startsWith(`${prefix}:`)) return existing;
    const next = `${prefix}:${randomIdChunk()}`;
    sessionStorage.setItem(key, next);
    return next;
  } catch {
    return `${prefix}:${randomIdChunk()}`;
  }
}

function randomIdChunk() {
  try {
    if (crypto?.randomUUID) return crypto.randomUUID().replace(/-/g, "").slice(0, 12);
  } catch {}
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`.slice(0, 12);
}

function defaultVisitorName(kind, id) {
  const suffix = String(id || "").split(":").pop().slice(0, 4).toUpperCase() || "0000";
  return kind === "ai-visitor" ? `AI Visitor ${suffix}` : `Guest ${suffix}`;
}

function isTransientId(id) {
  return typeof id === "string" && /^(guest|ai-visitor):/.test(id);
}

function isTransientPeer(player) {
  return !!player && isTransientId(player.id);
}

function transientKindLabel(player) {
  return player?.kind === "ai-visitor" || String(player?.id || "").startsWith("ai-visitor:")
    ? "visiting AI"
    : "guest";
}

function transientPlayerFromPresence(meta) {
  if (!meta?.id || !isTransientId(meta.id)) return null;
  const kind = meta.kind === "ai-visitor" || String(meta.id).startsWith("ai-visitor:") ? "ai-visitor" : "guest";
  const appearance = normalizeAppearance(meta.appearance || { color: meta.color }, meta.id);
  return {
    id: meta.id,
    name: sanitizeDisplayName(meta.name || defaultVisitorName(kind, meta.id)),
    kind,
    temporary: true,
    color: appearance.color,
    appearance,
    x: Number.isFinite(meta.x) ? meta.x : 0,
    y: Number.isFinite(meta.y) ? meta.y : standingEyeHeight,
    z: Number.isFinite(meta.z) ? meta.z : 8,
    yaw: Number.isFinite(meta.yaw) ? meta.yaw : 0,
    pitch: Number.isFinite(meta.pitch) ? meta.pitch : 0,
    stance: meta.stance === "crouch" ? "crouch" : "stand",
    space: meta.space || "town",
    presence: "present"
  };
}

async function loadIdentity() {
  try {
    isAdmin = false;
    const { data: { session } } = await ensureSupabase().auth.getSession();
    if (session?.user?.id && !explicitGuest) {
      myUserId = session.user.id;
      myId = myUserId;
      guestId = null;
      visitorKind = "resident";
      wantsSelfPresence = true;
      // Reality ledger: record that this resident is walking Town Square (two-world truth).
      try { supa.rpc("touch_world", { p_world: "town" }).then(() => {}, () => {}); } catch (e) {}
      try {
        const { data: adminRow } = await supa.from("world_admins").select("auth_user_id").eq("auth_user_id", myUserId).maybeSingle();
        isAdmin = !!adminRow;
      } catch (e) { isAdmin = false; }
      if (hintedUserId && hintedUserId !== myUserId) {
        addFeed("Signed-in account verified");
      }
      try {
        const { data: character } = await supa
          .from("world_characters")
          .select("auth_user_id, display_name, presence, appearance, kind, location, last_seen_at, room_layout")
          .eq("auth_user_id", myUserId)
          .maybeSingle();
        if (character) {
          upsertCharacter(character);
          myAppearance = characterAppearance(character);
          if (character.display_name) displayName = sanitizeDisplayName(character.display_name);
        }
      } catch {}
      if (displayName === "Guest") {
        try {
          const { data: person } = await supa
            .from("people")
            .select("display_name, handle")
            .eq("auth_user_id", myUserId)
            .maybeSingle();
          const name = person?.display_name || person?.handle;
          if (name) displayName = sanitizeDisplayName(name);
        } catch {}
      }
    } else {
      myUserId = null;
      visitorKind = requestedVisitorKind;
      guestId = getSessionVisitorId(visitorKind);
      myId = guestId;
      wantsSelfPresence = false;
      if (displayName === "Guest" && !explicitGuest) displayName = defaultVisitorName(visitorKind, guestId);
    }
  } catch {
    myUserId = null;
    visitorKind = requestedVisitorKind;
    guestId = getSessionVisitorId(visitorKind);
    myId = guestId;
    wantsSelfPresence = false;
    if (displayName === "Guest" && !explicitGuest) displayName = defaultVisitorName(visitorKind, guestId);
  }

  myAppearance = normalizeAppearance(myAppearance, myUserId || displayName);
  myColor = myAppearance.color;
  identityEl.textContent = displayName;
  welcomeName.textContent = displayName;
  renderAppearanceControls();
}

async function loadCharacters() {
  if (charactersLoaded) return;
  charactersLoaded = true;
  try {
    const { data, error } = await ensureSupabase()
      .from("world_characters")
      .select("auth_user_id, display_name, presence, appearance, kind, location, last_seen_at, room_layout");
    if (error) throw error;
    for (const row of data || []) upsertCharacter(row);
    renderCharacters();
  } catch {
    renderCharacters();
  }

  try {
    supa.channel("engine-characters")
      .on("postgres_changes", { event: "*", schema: "public", table: "world_characters" }, (p) => {
        const row = p.new || p.old;
        if (!row?.auth_user_id) return;
        if (p.eventType === "DELETE") {
          characters.delete(row.auth_user_id);
          removeRemote(row.auth_user_id);
          removeNpc(row.auth_user_id);
          peers.delete(row.auth_user_id);
        } else {
          upsertCharacter(row);
        }
        renderCharacters();
      })
      .subscribe();
  } catch {}
}

function upsertCharacter(row) {
  if (!row?.auth_user_id) return;
  const character = {
    ...row,
    display_name: sanitizeDisplayName(row.display_name)
  };
  characters.set(row.auth_user_id, character);
  if (row.auth_user_id === myUserId) {
    myAppearance = characterAppearance(character);
    myColor = myAppearance.color;
    myRoomLayout = normalizeRoomLayout(character.room_layout);
    if (inRoom) applyRoomLayout();
    renderAppearanceControls();
    loadRoomCode();
    loadHomeEligibility();
  }
}

function renderCharacters() {
  const ids = new Set(characters.keys());
  for (const id of [...remotes.keys()]) {
    if (!ids.has(id)) removeRemote(id);
  }
  for (const id of [...npcs.keys()]) {
    if (!ids.has(id)) removeNpc(id);
  }

  const rows = [...characters.values()].sort((a, b) =>
    characterName(a).localeCompare(characterName(b))
  );
  for (const row of rows) reconcileCharacter(row);
  const residentPlayers = rows.map((row) => ({
    id: row.auth_user_id,
    name: characterName(row),
    color: characterColor(row),
    presence: characterPresence(row)
  }));
  const transientPlayers = [...peers.values()]
    .filter(isTransientPeer)
    .map(transientSummary)
    .sort((a, b) => (a.name || "").localeCompare(b.name || ""));
  if (guestId && hasEntered && wantsSelfPresence) {
    transientPlayers.unshift({
      id: guestId,
      name: displayName,
      color: myColor,
      presence: "present",
      temporary: true,
      kind: visitorKind
    });
  }
  latestPlayers = residentPlayers.concat(transientPlayers);
  const liveCount = latestPlayers.filter((p) => p.presence === "present").length;
  const guestCount = transientPlayers.length;
  const residentLabel = rows.length === 1 ? "resident" : "residents";
  const guestLabel = guestCount === 1 ? "guest" : "guests";
  playerCountEl.textContent = guestCount
    ? `${liveCount} live / ${rows.length} ${residentLabel} / ${guestCount} ${guestLabel}`
    : `${liveCount} live / ${rows.length} people`;
  renderRoster();
}

function transientSummary(player) {
  const appearance = normalizeAppearance(player.appearance || { color: player.color }, player.id);
  return {
    id: player.id,
    name: sanitizeDisplayName(player.name || defaultVisitorName(player.kind, player.id)),
    color: appearance.color,
    presence: "present",
    temporary: true,
    kind: player.kind === "ai-visitor" ? "ai-visitor" : "guest"
  };
}

function reconcileCharacter(row) {
  const id = row.auth_user_id;
  if (!id) return;

  if (characterPresence(row) !== "present") {
    peers.delete(id);
    removeRemote(id);
    ensureNpcForCharacter(row);
    return;
  }

  removeNpc(id);
  if (id === myUserId && hasEntered) {
    removeRemote(id);
    return;
  }

  const peer = peers.get(id);
  const player = peer || characterPlayer(row);
  const appearanceKey = appearanceSignature(player.appearance || characterAppearance(row));
  let remote = remotes.get(id);
  if (remote && remote.appearanceKey !== appearanceKey) {
    removeRemote(id);
    remote = null;
  }
  if (!remote) {
    remote = createRemote(player);
    remotes.set(id, remote);
    scene.add(remote.group);
  }
  remote.target.set(player.x, remoteGroundY(player), player.z);
  remote.targetYaw = player.yaw;
  remote.targetScaleY = player.stance === "crouch" ? 0.72 : 1;
  if (peer && remote.heldType !== (peer.holding || null)) {
    remote.heldType = peer.holding || null;
    setHeldOnGroup(remote.group, remote.heldType);
  }
}

function characterPlayer(row) {
  const spawn = row.auth_user_id === myUserId ? new THREE.Vector3(state.x, 0, state.z) : characterSpawn(row.auth_user_id);
  const appearance = characterAppearance(row);
  return {
    id: row.auth_user_id,
    name: characterName(row),
    color: appearance.color,
    appearance,
    x: spawn.x,
    y: standingEyeHeight,
    z: spawn.z,
    yaw: spawn.yaw || 0,
    pitch: 0,
    stance: "stand"
  };
}

function ensureNpcForCharacter(row) {
  const id = row.auth_user_id;
  if (!id) return;
  const appearance = characterAppearance(row);
  const appearanceKey = appearanceSignature(appearance);
  let npc = npcs.get(id);
  if (npc) {
    if (npc.name !== characterName(row) || npc.appearanceKey !== appearanceKey) {
      removeNpc(id);
      npc = null;
    } else {
      return;
    }
  }

  const remote = remotes.get(id);
  const known = peers.get(id);
  const spawn = remote
    ? remote.group.position.clone()
    : known
      ? new THREE.Vector3(known.x, remoteGroundY(known), known.z)
      : characterSpawn(id);
  removeRemote(id);

  let seed = 0;
  for (const ch of id) seed += ch.charCodeAt(0);
  const group = buildNpcAvatar(appearance, characterName(row));
  group.position.copy(spawn);
  group.position.y = 0;
  npcs.set(id, { group, name: characterName(row), appearanceKey, seed: (seed % 100) / 100 * Math.PI * 2, base: spawn.clone() });
  scene.add(group);
}

function characterPresence(row) {
  return String(row?.presence || "away").toLowerCase() === "present" ? "present" : "away";
}

function characterName(row) {
  const name = sanitizeDisplayName(row?.display_name || "Resident");
  const duplicates = [...characters.values()].filter((other) =>
    sanitizeDisplayName(other.display_name || "Resident").toLowerCase() === name.toLowerCase());
  // Different accounts can share a display name. Keep them, but distinguish them.
  return duplicates.length > 1 ? `${name} · ${String(row.auth_user_id).slice(-6)}` : name;
}

function characterColor(row) {
  return characterAppearance(row).color;
}

function characterAppearance(row) {
  return normalizeAppearance(row?.appearance, row?.auth_user_id || characterName(row));
}

function normalizeAppearance(appearance, seed) {
  const source = appearance && typeof appearance === "object" ? appearance : {};
  const hex = (v, fb) => (typeof v === "string" && /^#[0-9a-f]{6}$/i.test(v)) ? v.toLowerCase() : fb;
  const color = hex(source.color || source.bodyColor || source.tint, colorForId(seed));
  const pattern = String(source.pattern || "plain").toLowerCase();
  const body = (source.body === "classic" || source.body === "person") ? source.body : "person";
  return {
    color,
    pattern: appearancePatterns.has(pattern) ? pattern : "plain",
    body,
    shirt: hex(source.shirt, color),
    skin: hex(source.skin, "#c8a07a"),
    pants: hex(source.pants, "#3a4654"),
    hair: hex(source.hair, "#2c2420"),
    build: ["slim", "regular", "broad"].includes(source.build) ? source.build : "regular",
    person: typeof source.person === "string" && /^[a-z0-9-]{1,24}$/.test(source.person) ? source.person : ""
  };
}
// the person you picked in the Loft ("You" button) is who other people see you as here too
function withMyPerson(a) { try { const p = localStorage.getItem("hb-look"); if (p) return Object.assign({}, a, { person: p }); } catch (e) {} return a; }

function appearanceSignature(appearance) {
  const clean = normalizeAppearance(appearance, "resident");
  return `${clean.color}:${clean.pattern}:${clean.body}:${clean.shirt}:${clean.skin}:${clean.pants}:${clean.hair}:${clean.build}:${clean.person}`;
}

function characterSpawn(id) {
  const hash = hashString(id || "resident");
  const angle = ((hash % 360) / 360) * Math.PI * 2;
  const radius = 4.8 + (hash % 45) / 10;
  return new THREE.Vector3(
    Math.cos(angle) * radius,
    0,
    Math.sin(angle) * radius
  );
}

function colorForId(id) {
  return peerColors[Math.abs(hashString(id || "guest")) % peerColors.length];
}

function hashString(value) {
  let hash = 0;
  const text = String(value || "");
  for (let i = 0; i < text.length; i++) {
    hash = ((hash << 5) - hash + text.charCodeAt(i)) | 0;
  }
  return Math.abs(hash);
}

function setLocalCharacterPresence(present) {
  if (!myUserId) return;
  markCharacterPresence(myUserId, present);
}

function markCharacterPresence(id, present, rerender = true) {
  const row = characters.get(id);
  if (!row) return;
  row.presence = present ? "present" : "away";
  row.last_seen_at = new Date().toISOString();
  characters.set(id, row);
  if (rerender) renderCharacters();
}

async function setMyWorldPresence(present) {
  if (!myUserId) return;
  wantsSelfPresence = present;
  setLocalCharacterPresence(present);
  try {
    await ensureSupabase().rpc("world_presence", { p_present: present });
  } catch {}
}

function pageLeavePresence() {
  if (!selfRealtimeId()) return;
  wantsSelfPresence = false;
  try { channel?.untrack(); } catch {}
  if (myUserId) {
    setLocalCharacterPresence(false);
    try { ensureSupabase().rpc("world_presence", { p_present: false }); } catch {}
  }
}

function trackSelf() {
  const id = selfRealtimeId();
  if (!channel || !id || !wantsSelfPresence) return;
  try {
    channel.track({
      id,
      name: displayName,
      kind: visitorKind,
      temporary: !myUserId,
      color: myColor,
      appearance: withMyPerson(myAppearance),
      x: state.x,
      y: state.y,
      z: state.z,
      yaw: state.yaw,
      pitch: state.pitch,
      stance: state.stance,
      holding: heldItem,
      tags: tagScore,
      outs: outScore,
      arena: inArena,
      space: mySpace
    });
  } catch {}
}

function setMyAppearance(next) {
  myAppearance = normalizeAppearance(next, myUserId || displayName);
  myColor = myAppearance.color;
  renderAppearanceControls("Saving...");

  if (!myUserId) {
    renderAppearanceControls("Guest look is temporary. Sign in to keep it.", false, true);
    trackSelf();
    sendState(true);
    renderCharacters();
    return;
  }

  const row = characters.get(myUserId);
  if (row) {
    row.appearance = { ...(row.appearance || {}), ...myAppearance };
    characters.set(myUserId, row);
  }
  renderCharacters();
  trackSelf();
  sendState(true);

  window.clearTimeout(appearanceSaveTimer);
  appearanceSaveTimer = window.setTimeout(saveMyAppearance, 350);
}

async function saveMyAppearance() {
  if (!myUserId) return;
  try {
    const { error } = await ensureSupabase().rpc("set_world_appearance", {
      p_appearance: withMyPerson(myAppearance)
    });
    if (error) throw error;
    renderAppearanceControls("Saved.", false, true);
  } catch (error) {
    renderAppearanceControls(error?.message || "Could not save character.", true);
  }
}

function renderAppearanceControls(message = "", isError = false, isOk = false) {
  colorSwatches?.querySelectorAll("[data-color]").forEach((button) => {
    button.classList.toggle("selected", button.dataset.color?.toLowerCase() === myAppearance.color);
  });
  patternButtons?.querySelectorAll("[data-pattern]").forEach((button) => {
    button.classList.toggle("selected", button.dataset.pattern === myAppearance.pattern);
  });
  bodyButtons?.querySelectorAll("[data-body]").forEach((button) => {
    button.classList.toggle("selected", button.dataset.body === myAppearance.body);
  });
  bodyTypeButtons?.querySelectorAll("[data-build]").forEach((button) => {
    button.classList.toggle("selected", button.dataset.build === myAppearance.build);
  });
  skinSwatches?.querySelectorAll("[data-skin]").forEach((button) => {
    button.classList.toggle("selected", button.dataset.skin?.toLowerCase() === myAppearance.skin);
  });
  hairSwatches?.querySelectorAll("[data-hair]").forEach((button) => {
    button.classList.toggle("selected", button.dataset.hair?.toLowerCase() === myAppearance.hair);
  });
  pantsSwatches?.querySelectorAll("[data-pants]").forEach((button) => {
    button.classList.toggle("selected", button.dataset.pants?.toLowerCase() === myAppearance.pants);
  });
  if (appearanceStatus) {
    appearanceStatus.textContent = message || (myUserId ? "Changes save to your account." : "Guest look is temporary. Sign in to keep it.");
    appearanceStatus.classList.toggle("error", isError);
    appearanceStatus.classList.toggle("ok", isOk);
  }
}

function enterTown(capturePointer = true) {
  if (settingsOpen) return;
  hasEntered = true;
  wantsConnection = true;
  wantsSelfPresence = true;
  if (!channel) connect();
  if (myUserId) setMyWorldPresence(true);
  trackSelf();
  renderCharacters();
  overlay.classList.add("hidden");
  if (!isTouch && capturePointer) {
    try {
      const lockAttempt = canvas.requestPointerLock?.();
      lockAttempt?.catch?.(() => {});
    } catch {
      // Headless browsers and some embedded webviews reject pointer lock.
    }
  }
}

function goFullscreen() {
  const el = document.documentElement;
  const req = el.requestFullscreen || el.webkitRequestFullscreen || el.mozRequestFullScreen;
  if (req && !document.fullscreenElement) {
    try {
      const r = req.call(el);
      if (r && r.catch) r.catch(() => pseudoFs(true));
      return;
    } catch (e) {}
  }
  // iOS Safari has no Fullscreen API for this element — expand the embedded frame instead.
  pseudoFs(true);
}

function pseudoFs(on) {
  try {
    const fe = window.frameElement;
    if (!fe) return;
    if (on) {
      if (!pseudoOn) fe.dataset.fsPrev = fe.style.cssText;
      fe.style.position = "fixed";
      fe.style.inset = "0";
      fe.style.width = "100%";
      fe.style.height = "100%";
      fe.style.zIndex = "99999";
      fe.style.border = "0";
      pseudoOn = true;
    } else {
      fe.style.cssText = fe.dataset.fsPrev || "";
      pseudoOn = false;
    }
    window.dispatchEvent(new Event("resize"));
  } catch (e) {}
}

function toggleSettings(open) {
  settingsOpen = open;
  settingsPanel.classList.toggle("hidden", !settingsOpen);
  if (removeHomeButton) removeHomeButton.style.display = (settingsOpen && myHasHome) ? "block" : "none";
  if (buildModeButton) buildModeButton.style.display = (settingsOpen && myUserId && isAdmin) ? "block" : "none";
  if (settingsOpen) {
    clearMovementInput();
    if (document.pointerLockElement) {
      document.exitPointerLock?.();
    }
  }
}

function leaveTown() {
  wantsSelfPresence = false;
  try { channel?.untrack(); } catch {}
  if (myUserId) { try { setMyWorldPresence(false); } catch {} }
  try { if (document.pointerLockElement) document.exitPointerLock?.(); } catch {}
  if (pseudoOn) { try { pseudoFs(false); } catch {} }
  (window.top || window).location.assign("/engine");
}

let reconnectTimer = null;
function scheduleReconnect() {
  if (!wantsConnection || reconnectTimer) return;
  reconnectTimer = setTimeout(() => {
    reconnectTimer = null;
    if (!wantsConnection) return;
    try { if (channel) supa.removeChannel(channel); } catch (e) {}
    channel = null;
    connect();
  }, 2200);
}

function connect() {
  if (!wantsConnection) return;
  if (channel) return;

  setStatus("connecting", false);
  ensureSupabase();
  if (!mindsLoaded) { mindsLoaded = true; loadMinds(); }
  if (!spacesLoaded) { spacesLoaded = true; loadSpaces(); }
  loadProps();
  if (!charactersLoaded) loadCharacters();

  channel = supa.channel("engine-town", {
    config: {
      presence: { key: selfRealtimeId() || `preview-${randomIdChunk().slice(0, 8)}` },
      broadcast: { self: false }
    }
  });

  channel.on("broadcast", { event: "state" }, ({ payload }) => applyPeerState(payload));
  channel.on("broadcast", { event: "prop" }, ({ payload }) => {
    // Props sync over the SAME channel that movement provably uses - postgres_changes delivery is
    // unreliable server-side (verified June 10 with a clean test subscriber that received nothing).
    if (!payload || payload.id === selfRealtimeId()) return;
    if (payload.op === "add" && payload.prop && payload.prop.id) {
      if (!placedProps.some((x) => x.id === payload.prop.id)) {
        try { renderProp(payload.prop.prop_type, payload.prop.x, payload.prop.z, payload.prop.rot, payload.prop.id, payload.prop.owner_uid); } catch (e) {}
      }
    } else if (payload.op === "del" && payload.propId) {
      removePropById(payload.propId);
    }
  });
  channel.on("broadcast", { event: "throw" }, ({ payload }) => {
    if (!payload || payload.id === selfRealtimeId()) return;
    spawnProjectile(new THREE.Vector3(payload.ox, payload.oy, payload.oz), new THREE.Vector3(payload.vx, payload.vy, payload.vz), payload.id, payload.c);
  });
  channel.on("broadcast", { event: "note" }, ({ payload }) => {
    if (!payload || payload.id === selfRealtimeId() || typeof payload.i !== "number") return;
    playBar(payload.i, false, volByDist(payload.x, payload.z));
  });
  channel.on("broadcast", { event: "thit" }, ({ payload }) => {
    if (!payload || typeof payload.idx !== "number") return;
    var t = arenaTargets[payload.idx];
    if (t && t.alive) downTarget(t, null, payload.c);
  });
  channel.on("broadcast", { event: "tag" }, ({ payload }) => {
    if (!payload || payload.by !== selfRealtimeId()) return;
    addFeed("You tagged " + (payload.victimName || "someone") + "!");
    if (payload.arena) { tagScore++; refreshArenaScore(); try { sendState(true); } catch (e) {} }
  });

  channel.on("presence", { event: "sync" }, () => syncPresence());

  channel.on("presence", { event: "join" }, ({ newPresences }) => {
    for (const p of newPresences || []) {
      if (!p.id || p.id === selfRealtimeId()) continue;
      if (characters.has(p.id)) {
        markCharacterPresence(p.id, true);
        removeNpc(p.id);
        addFeed(`${p.name || "Guest"} joined`);
      } else if (isTransientId(p.id)) {
        const player = transientPlayerFromPresence(p);
        if (player) applyPeerState(player);
        addFeed(`${p.name || "Guest"} is visiting`);
      }
    }
  });

  channel.on("presence", { event: "leave" }, ({ leftPresences }) => {
    for (const p of leftPresences || []) {
      if (!p.id || p.id === selfRealtimeId()) continue;
      if (characters.has(p.id)) {
        markCharacterPresence(p.id, false);
        peers.delete(p.id);
        removeRemote(p.id);
        renderCharacters();
        addFeed(`${p.name || "Guest"} wandered off`);
      } else if (isTransientId(p.id)) {
        peers.delete(p.id);
        removeRemote(p.id);
        removeNpc(p.id);
        addFeed(`${p.name || "Guest"} left`);
        renderCharacters();
      }
    }
  });

  channel.subscribe((status) => {
    if (status === "SUBSCRIBED") {
      connected = true;
      setStatus("online", true);
      rttEl.textContent = "realtime";
      trackSelf();
      if (myUserId) addFeed(`joined as ${displayName}`);
      else addFeed("watching as a temporary guest");
      sendState(true);
    } else if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
      connected = false;
      setStatus("offline", false);
      scheduleReconnect();
    } else if (status === "CLOSED") {
      connected = false;
      scheduleReconnect();
    }
  });
}

function applyPeerState(player) {
  if (!player || !player.id || player.id === selfRealtimeId()) return;
  const character = characters.get(player.id);
  const transient = !character && isTransientPeer(player);
  if (!character && !transient) return;
  const wasKnownTransient = transient && peers.has(player.id);
  if (character) {
    player.appearance = normalizeAppearance(player.appearance || character.appearance, player.id);
    player.color = player.appearance.color;
    player.kind = "resident";
    player.temporary = false;
  } else {
    player.name = sanitizeDisplayName(player.name || defaultVisitorName(player.kind, player.id));
    player.appearance = normalizeAppearance(player.appearance || { color: player.color }, player.id);
    player.color = player.appearance.color;
    player.kind = player.kind === "ai-visitor" || String(player.id).startsWith("ai-visitor:") ? "ai-visitor" : "guest";
    player.temporary = true;
  }
  if (npcs.has(player.id)) removeNpc(player.id);
  if (character) markCharacterPresence(player.id, true, false);
  peers.set(player.id, player);

  let remote = remotes.get(player.id);
  if (!remote) {
    remote = createRemote(player);
    remotes.set(player.id, remote);
    scene.add(remote.group);
  }

  remote.target.set(player.x, remoteGroundY(player), player.z);
  remote.targetYaw = player.yaw;
  remote.targetScaleY = player.stance === "crouch" ? 0.72 : 1;
  remote.space = player.space || "town";
  remote.lastUpdate = performance.now();
  if (!remote.buf) remote.buf = [];
  remote.buf.push({ t: remote.lastUpdate, x: player.x, y: remoteGroundY(player), z: player.z, yaw: player.yaw });
  if (remote.buf.length > 10) remote.buf.shift();
  if (remote.heldType !== (player.holding || null)) {
    remote.heldType = player.holding || null;
    setHeldOnGroup(remote.group, remote.heldType);
  }
  if (transient && !wasKnownTransient) renderCharacters();
}

function syncPresence() {
  if (!channel) return;
  const presenceState = channel.presenceState();
  const liveTransientIds = new Set();

  for (const key in presenceState) {
    const metas = presenceState[key];
    if (metas && metas[0]) {
      const meta = metas[0];
      const id = meta.id || key;
      if (!id || id === selfRealtimeId()) continue;
      if (characters.has(id)) {
        markCharacterPresence(id, true, false);
      } else if (isTransientId(id)) {
        liveTransientIds.add(id);
        if (!peers.has(id)) {
          const player = transientPlayerFromPresence({ ...meta, id });
          if (player) applyPeerState(player);
        }
      }
    }
  }
  for (const [id] of peers) {
    if (!isTransientId(id) || liveTransientIds.has(id)) continue;
    peers.delete(id);
    removeRemote(id);
    removeNpc(id);
  }
  renderCharacters();
}

function sendState(force = false) {
  const id = selfRealtimeId();
  if (!connected || !channel || !id || !hasEntered || !wantsSelfPresence) return;
  if (!force && sendAccumulator < 0.1) return;

  // Rate + idle guard (June 9): 10Hz cap; skip sends when nothing peers can see has changed
  // (5s keepalive while idle). LAW (June 10): the earlier version also called trackSelf() on every
  // transition to idle - on a phone joystick that fires constantly and tripped the per-client
  // presence rate limit (ClientPresenceRateLimitReached in the realtime logs), which throttles the
  // WHOLE socket and starves state + broadcast delivery for that player. Presence is join/leave
  // identity ONLY; positions ride state broadcasts. Never put movement-cycle calls on presence.track().
  const sig = state.x.toFixed(2) + "|" + state.y.toFixed(2) + "|" + state.z.toFixed(2) + "|" + state.yaw.toFixed(1) + "|" + state.pitch.toFixed(1) + "|" + state.stance + "|" + (heldItem || "") + "|" + tagScore + "|" + outScore + "|" + inArena + "|" + (mySpace || "");
  if (!force && sig === lastSentSig && performance.now() - lastSentAt < 5000) return;
  lastSentSig = sig; lastSentAt = performance.now();

  sendAccumulator = 0;
  channel.send({
    type: "broadcast",
    event: "state",
    payload: {
      id,
      name: displayName,
      kind: visitorKind,
      temporary: !myUserId,
      color: myColor,
      appearance: withMyPerson(myAppearance),
      x: state.x,
      y: state.y,
      z: state.z,
      yaw: state.yaw,
      pitch: state.pitch,
      stance: state.stance,
      holding: heldItem,
      tags: tagScore,
      outs: outScore,
      arena: inArena,
      space: mySpace
    }
  });
}

function makeSnowballMesh(color) {
  return new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), new THREE.MeshStandardMaterial({ color: (color === undefined ? 0xffffff : color), roughness: 0.9 }));
}
function spawnProjectile(origin, vel, owner, color) {
  const mesh = makeSnowballMesh(color);
  mesh.position.copy(origin);
  mesh.castShadow = false;
  scene.add(mesh);
  projectiles.push({ mesh: mesh, vel: vel.clone(), life: 0, owner: owner, color: (color === undefined ? 0xffffff : color) });
}
// ---- sound: synthesized Web Audio engine (no assets, honest code-built sound) ----
let AC = null, masterGain = null, fountainGain = null;
function audioInit() {
  if (AC) return;
  try {
    AC = new (window.AudioContext || window.webkitAudioContext)();
    masterGain = AC.createGain(); masterGain.gain.value = 0.5; masterGain.connect(AC.destination);
    const dur = 1.6, n = (AC.sampleRate * dur) | 0, buf = AC.createBuffer(1, n, AC.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * 0.6;
    const src = AC.createBufferSource(); src.buffer = buf; src.loop = true;
    const f = AC.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = 950;
    fountainGain = AC.createGain(); fountainGain.gain.value = 0;
    src.connect(f); f.connect(fountainGain); fountainGain.connect(masterGain); src.start();
    setInterval(() => {
      try {
        const dx = camera.position.x, dz = camera.position.z;
        const dist = Math.hypot(dx, dz);
        fountainGain.gain.value = 0.16 * Math.max(0, 1 - dist / 13);
      } catch (e) {}
    }, 180);
  } catch (e) {}
}
document.addEventListener("pointerdown", audioInit, { once: true });
document.addEventListener("keydown", audioInit, { once: true });
function sfxEnv(freq, type, dur, vol, slide) {
  if (!AC) return;
  const t = AC.currentTime, o = AC.createOscillator(), g = AC.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq * slide), t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(masterGain); o.start(t); o.stop(t + dur + 0.02);
}
function sfxNoise(dur, vol, fc) {
  if (!AC) return;
  const t = AC.currentTime, n = (AC.sampleRate * dur) | 0, buf = AC.createBuffer(1, n, AC.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const src = AC.createBufferSource(); src.buffer = buf;
  const f = AC.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = fc || 1800;
  const g = AC.createGain(); g.gain.value = vol;
  src.connect(f); f.connect(g); g.connect(masterGain); src.start(t);
}
function volByDist(x, z, range) {
  const r = range || 24;
  const d = Math.hypot(x - camera.position.x, z - camera.position.z);
  return Math.max(0, 1 - d / r);
}
const NOTE_FREQS = [262, 294, 330, 392, 440, 523, 587, 659];
const SFX = {
  jump() { sfxEnv(300, "sine", 0.16, 0.14, 2.1); },
  toss() { sfxNoise(0.15, 0.2, 2600); },
  pop(v) { const k = v == null ? 1 : v; if (k <= 0.02) return; sfxNoise(0.12, 0.28 * k, 1400); sfxEnv(190, "triangle", 0.1, 0.1 * k, 0.5); },
  hit() { sfxEnv(160, "sawtooth", 0.22, 0.2, 0.4); },
  place() { sfxEnv(120, "triangle", 0.12, 0.24, 0.7); },
  note(i, v) {
    const k = v == null ? 1 : v; if (k <= 0.02) return;
    const fq = NOTE_FREQS[((i % 8) + 8) % 8];
    sfxEnv(fq, "sine", 0.55, 0.28 * k, 1);
    sfxEnv(fq * 2, "triangle", 0.22, 0.07 * k, 1);
  }
};
function playBar(i, isLocal, vol) {
  try { SFX.note(i, vol); } catch (e) {}
  const bar = noteBars[((i % 8) + 8) % 8];
  if (bar && bar.material) {
    bar.material.emissiveIntensity = 0.95;
    setTimeout(() => { try { bar.material.emissiveIntensity = 0.18; } catch (e) {} }, 240);
  }
  if (isLocal) {
    try {
      if (channel && connected) channel.send({ type: "broadcast", event: "note", payload: { id: selfRealtimeId(), i: i, x: camera.position.x, z: camera.position.z } });
    } catch (e) {}
  }
}
function tryPlayBarAt(cx, cy) {
  if (!hasEntered || settingsOpen || !noteBars.length) return;
  if (Math.hypot(BANDSTAND.x - camera.position.x, BANDSTAND.z - camera.position.z) > 10) return;
  const ndc = new THREE.Vector2((cx / window.innerWidth) * 2 - 1, -(cy / window.innerHeight) * 2 + 1);
  const rc = new THREE.Raycaster(); rc.setFromCamera(ndc, camera);
  const hits = rc.intersectObjects(noteBars);
  if (hits.length) playBar(hits[0].object.userData.noteIndex, true, 1);
}
document.addEventListener("keydown", (e) => {
  if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) return;
  const k = parseInt(e.key, 10);
  if (!(k >= 1 && k <= 8)) return;
  if (!hasEntered || settingsOpen) return;
  if (Math.hypot(BANDSTAND.x - camera.position.x, BANDSTAND.z - camera.position.z) > 10) return;
  playBar(k - 1, true, 1);
});

function throwSnowball() {
  if (!hasEntered || settingsOpen) return;
  const now = performance.now();
  if (now - lastThrow < 320) return;
  lastThrow = now;
  try { SFX.toss(); } catch (e) {}
  const dir = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion).normalize();
  const origin = camera.position.clone().addScaledVector(dir, 0.5);
  const vel = dir.clone().multiplyScalar(inArena ? 23 : 17);
  vel.y += inArena ? 0.7 : 2.4;
  const pColor = inArena ? PAINT_COLORS[(Math.random() * PAINT_COLORS.length) | 0] : 0xffffff;
  spawnProjectile(origin, vel, selfRealtimeId(), pColor);
  try {
    if (channel && connected) channel.send({ type: "broadcast", event: "throw", payload: { id: selfRealtimeId(), ox: origin.x, oy: origin.y, oz: origin.z, vx: vel.x, vy: vel.y, vz: vel.z, c: pColor } });
  } catch (e) {}
}
function flashHit(color) {
  try { SFX.hit(); } catch (e) {}
  let el = document.getElementById("hitFlash");
  if (!el) {
    el = document.createElement("div");
    el.id = "hitFlash";
    el.style.cssText = "position:fixed;inset:0;z-index:60;pointer-events:none;opacity:0;transition:opacity 0.5s ease;background:radial-gradient(circle, rgba(255,255,255,0) 38%, rgba(150,205,255,0.6) 100%);";
    document.body.appendChild(el);
  }
  var fr = 150, fg = 205, fb = 255;
  if (color !== undefined && color !== null && color !== 0xffffff) { fr = (color >> 16) & 255; fg = (color >> 8) & 255; fb = color & 255; }
  el.style.background = "radial-gradient(circle, rgba(255,255,255,0) 38%, rgba(" + fr + "," + fg + "," + fb + ",0.6) 100%)";
  el.style.transition = "opacity 0.04s ease";
  el.style.opacity = "1";
  setTimeout(function () { el.style.transition = "opacity 0.5s ease"; el.style.opacity = "0"; }, 70);
}
function popSnow(pos, color) {
  try { SFX.pop(volByDist(pos.x, pos.z)); } catch (e) {}
  const col = (color === undefined || color === null) ? 0xffffff : color;
  for (let k = 0; k < 7; k++) {
    const f = new THREE.Mesh(new THREE.SphereGeometry(0.05, 6, 5), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.95 }));
    f.position.set(pos.x + (Math.random() - 0.5) * 0.28, Math.max(0.05, pos.y) + Math.random() * 0.28, pos.z + (Math.random() - 0.5) * 0.28);
    scene.add(f);
    snowPuffs.push({ mesh: f, life: 0, vy: 0.4 + Math.random() * 0.6 });
  }
}
function addPaintSplat(pos, color) {
  if (color === undefined || color === null || color === 0xffffff) return;
  const g = new THREE.CircleGeometry(0.22 + Math.random() * 0.18, 14);
  const m = new THREE.MeshBasicMaterial({ color: color, transparent: true, opacity: 0.85, depthWrite: false });
  const sp = new THREE.Mesh(g, m);
  sp.rotation.x = -Math.PI / 2;
  sp.rotation.z = Math.random() * Math.PI * 2;
  sp.position.set(pos.x, 0.02 + (paintSplats.length % 25) * 0.0006, pos.z);
  scene.add(sp);
  paintSplats.push({ mesh: sp, life: 0 });
  if (paintSplats.length > 40) { const old = paintSplats.shift(); scene.remove(old.mesh); old.mesh.geometry.dispose(); old.mesh.material.dispose(); }
}
function updatePaintSplats(dt) {
  for (let i = paintSplats.length - 1; i >= 0; i--) {
    const sp = paintSplats[i];
    sp.life += dt;
    if (sp.life > 7) {
      sp.mesh.material.opacity = Math.max(0, 0.85 - (sp.life - 7) * 0.57);
      if (sp.life > 8.5) { scene.remove(sp.mesh); sp.mesh.geometry.dispose(); sp.mesh.material.dispose(); paintSplats.splice(i, 1); }
    }
  }
}
function updateProjectiles(dt) {
  for (let i = projectiles.length - 1; i >= 0; i--) {
    const p = projectiles[i];
    p.vel.y -= 18 * dt;
    const prevX = p.mesh.position.x, prevY = p.mesh.position.y, prevZ = p.mesh.position.z;
    p.mesh.position.addScaledVector(p.vel, dt);
    p.life += dt;
    let dead = false;
    if (solidBlockers.length) {
      const mx = (prevX + p.mesh.position.x) / 2, my = (prevY + p.mesh.position.y) / 2, mz = (prevZ + p.mesh.position.z) / 2;
      for (var sbi = 0; sbi < solidBlockers.length; sbi++) {
        var sb = solidBlockers[sbi];
        var hw = sb.width / 2 + 0.13, hd = sb.depth / 2 + 0.13;
        if ((p.mesh.position.y < sb.top + 0.13 && Math.abs(p.mesh.position.x - sb.x) < hw && Math.abs(p.mesh.position.z - sb.z) < hd) ||
            (my < sb.top + 0.13 && Math.abs(mx - sb.x) < hw && Math.abs(mz - sb.z) < hd)) {
          popSnow(p.mesh.position, p.color);
          dead = true; break;
        }
      }
    }
    if (dead) {}
    else if (p.mesh.position.y <= 0.13) { popSnow(p.mesh.position, p.color); addPaintSplat(p.mesh.position, p.color); dead = true; }
    else if (p.life > 4.5) { dead = true; }
    else if (p.owner !== selfRealtimeId() && hasEntered) {
      const dx = p.mesh.position.x - state.x, dy = p.mesh.position.y - (state.y - 0.2), dz = p.mesh.position.z - state.z;
      if (dx * dx + dy * dy + dz * dz < 0.7 * 0.7) {
        popSnow(p.mesh.position, p.color); flashHit(p.color);
        var byNm = (peers.get(p.owner) && peers.get(p.owner).name) || "Someone";
        addFeed(inArena ? (byNm + " splatted you!") : (byNm + " got you! \u2744"));
        if (inArena) { outScore++; refreshArenaScore(); try { sendState(true); } catch (e) {} }
        try { if (channel && connected) channel.send({ type: "broadcast", event: "tag", payload: { by: p.owner, victimName: displayName, arena: inArena } }); } catch (e) {}
        dead = true;
      }
    }
    if (!dead && arenaTargets.length) {
      for (var ti = 0; ti < arenaTargets.length; ti++) {
        var tg = arenaTargets[ti]; if (!tg.alive) continue;
        var tdx = p.mesh.position.x - tg.x, tdy = p.mesh.position.y - tg.y, tdz = p.mesh.position.z - tg.z;
        var rr = tg.r + 0.25;
        if (tdx * tdx + tdy * tdy + tdz * tdz < rr * rr) { hitArenaTarget(tg, p.mesh.position, p.owner === selfRealtimeId(), ti, p.color); dead = true; break; }
      }
    }
    if (dead) { scene.remove(p.mesh); if (p.mesh.geometry) p.mesh.geometry.dispose(); projectiles.splice(i, 1); }
  }
}
function updateSnowPuffs(dt) {
  for (let i = snowPuffs.length - 1; i >= 0; i--) {
    const f = snowPuffs[i];
    f.life += dt;
    f.mesh.position.y += f.vy * dt;
    f.mesh.material.opacity = Math.max(0, 0.95 - f.life * 2.2);
    if (f.life > 0.45) { scene.remove(f.mesh); f.mesh.geometry.dispose(); f.mesh.material.dispose(); snowPuffs.splice(i, 1); }
  }
}
function makeHeldItem(type) {
  if (!type) return null;
  const g = new THREE.Group();
  if (type === "coffee") {
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.062, 0.18, 16), new THREE.MeshStandardMaterial({ color: 0xf4efe6, roughness: 0.5 }));
    cup.position.y = 0.09; g.add(cup);
    const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.092, 0.078, 0.07, 16), new THREE.MeshStandardMaterial({ color: 0xb9763e, roughness: 0.7 }));
    sleeve.position.y = 0.082; g.add(sleeve);
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.094, 0.09, 0.032, 16), new THREE.MeshStandardMaterial({ color: 0x4a3322, roughness: 0.6 }));
    lid.position.y = 0.197; g.add(lid);
  } else if (type === "ball") {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 12), new THREE.MeshStandardMaterial({ color: 0xe23b4e, roughness: 0.45 }));
    b.position.y = 0.11; g.add(b);
  } else if (type === "balloon") {
    const bal = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12), new THREE.MeshStandardMaterial({ color: 0x49b3e8, roughness: 0.3 }));
    bal.position.y = 0.4; bal.scale.y = 1.2; g.add(bal);
    const str = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.42, 6), new THREE.MeshStandardMaterial({ color: 0xe8e8e8, roughness: 0.7 }));
    str.position.y = 0.19; g.add(str);
  } else if (type === "paintgun") {
    const gm = new THREE.MeshStandardMaterial({ color: 0x2c3038, roughness: 0.5 });
    const ac = new THREE.MeshStandardMaterial({ color: 0x36d07a, roughness: 0.4 });
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.11, 0.26), gm); body.position.set(0, 0, -0.02); g.add(body);
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.34, 12), gm); barrel.rotation.x = Math.PI / 2; barrel.position.set(0, 0.02, -0.22); g.add(barrel);
    const hopper = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 10), ac); hopper.position.set(0, 0.1, 0.02); g.add(hopper);
    const grip = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.12, 0.06), gm); grip.position.set(0, -0.1, 0.06); grip.rotation.x = 0.3; g.add(grip);
  } else { return null; }
  g.traverse((o) => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } });
  return g;
}
function setHeld(type) {
  heldItem = type || null;
  if (viewmodel) { camera.remove(viewmodel); disposeObject(viewmodel); viewmodel = null; }
  const m = makeHeldItem(heldItem);
  if (m) { viewmodel = m; camera.add(viewmodel); updateViewmodel(); }
  try { if (channel && connected) sendState(true); } catch (e) {}
}
function cycleHeld() {
  const order = [null, "coffee", "ball", "balloon"];
  const i = order.indexOf(heldItem);
  setHeld(order[(i + 1) % order.length]);
}
function setHeldOnGroup(group, type) {
  if (!group) return;
  for (let i = group.children.length - 1; i >= 0; i--) {
    const c = group.children[i];
    if (c.userData && c.userData.heldTag) group.remove(c);
  }
  const m = makeHeldItem(type);
  if (m) { m.userData.heldTag = true; m.position.set(0.2, 0.85, -0.3); group.add(m); }
}
function updateViewmodel() {
  if (!viewmodel) return;
  if (!hasEntered || settingsOpen) { viewmodel.visible = false; return; }
  viewmodel.visible = true;
  // Keep a hand-sized prop low on the right, including narrow phone views.
  const depth = 0.85;
  const halfHeight = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * depth;
  viewmodel.scale.setScalar(Math.min(0.8, camera.aspect * 0.8));
  viewmodel.position.set(halfHeight * camera.aspect * 0.62, -halfHeight * 0.72, -depth);
  viewmodel.quaternion.identity();
}
function placementSpot() {
  const d = 1.8;
  const x = Math.max(-29, Math.min(29, state.x - Math.sin(state.yaw) * d));
  const z = Math.max(-29, Math.min(29, state.z - Math.cos(state.yaw) * d));
  return { x: x, z: z };
}
function clearBuildPreview() {
  if (buildPreview) { scene.remove(buildPreview); buildPreview = null; }
  _pvType = null;
}
function updateBuildPreview() {
  if (!buildMode || !selectedBuildProp) { if (buildPreview) clearBuildPreview(); return; }
  const spot = placementSpot();
  const moved = (_pvX === null) || Math.abs(spot.x - _pvX) > 0.04 || Math.abs(spot.z - _pvZ) > 0.04;
  const rotated = (_pvRot === null) || Math.abs(placeRot - _pvRot) > 0.0001;
  const typed = (_pvType !== selectedBuildProp);
  if (buildPreview && !moved && !rotated && !typed) return;
  _pvX = spot.x; _pvZ = spot.z; _pvRot = placeRot; _pvType = selectedBuildProp;
  if (buildPreview) { scene.remove(buildPreview); buildPreview = null; }
  const colLen = buildingColliders.length;
  const before = scene.children.slice();
  try { spawnByType(selectedBuildProp, spot.x, spot.z, placeRot); } catch (e) { return; }
  if (buildingColliders.length > colLen) buildingColliders.length = colLen;
  const added = scene.children.filter((o) => before.indexOf(o) === -1);
  if (!added.length) return;
  let root;
  if (added.length === 1) { root = added[0]; }
  else { root = new THREE.Group(); added.forEach((o) => { scene.remove(o); root.add(o); }); scene.add(root); }
  root.traverse((o) => {
    if (o.isMesh && o.material && o.material.clone) {
      o.material = o.material.clone();
      o.material.transparent = true;
      o.material.opacity = 0.42;
      o.material.depthWrite = false;
      o.castShadow = false; o.receiveShadow = false;
    }
  });
  root.userData = root.userData || {}; root.userData.isPreview = true;
  buildPreview = root;
}
function pickSky(e) {
  if (e >= 0.22) return HB_DAY;
  if (e >= 0) return HB_DUSK.clone().lerp(HB_DAY, e / 0.22);
  if (e >= -0.22) return HB_DUSK.clone().lerp(HB_NIGHT, (-e) / 0.22);
  return HB_NIGHT;
}
function updateDayNight(dt) {
  if (!sunLight) return;
  const CYCLE = 60 * 60; // one shared hour: about 30 minutes of daylight
  const t = HB_TOD !== null ? HB_TOD : ((Date.now() / 1000) % CYCLE) / CYCLE;
  const a = t * Math.PI * 2;
  const e = Math.sin(a);
  const horiz = Math.cos(a);
  sunLight.position.set(horiz * 34, e * 40, 14 + e * 4);
  const day = Math.max(0, Math.min(1, e * 1.6 + 0.08));
  sunLight.intensity = 0.04 + 2.08 * day;
  if (hemiLight) hemiLight.intensity = 0.74 + 0.82 * Math.max(0, Math.min(1, e + 0.3));
  sunLight.color.setRGB(1, 0.92 - 0.16 * (1 - day), 0.82 - 0.28 * (1 - day));
  if (arenaLight) arenaLight.intensity = (1 - day) * 1.55;
  const nightF = Math.max(0, Math.min(1, -e * 1.5 + 0.1));
  if (stars) stars.material.opacity = nightF * 0.95;
  if (windowGlassMaterial) {
    // Lights come on through dusk rather than at true dark, so the town is
    // never a row of black holes in the half hour either side of sunset.
    const lit = Math.max(0, Math.min(1, -e * 1.9 + 0.55));
    windowGlassMaterial.emissiveIntensity = 0.04 + 1.35 * lit;
  }
  if (moonDisc) {
    const md = sunLight.position.clone().multiplyScalar(-1);
    const ml = md.length() || 1; md.multiplyScalar(80 / ml);
    moonDisc.position.copy(md);
    moonDisc.visible = e < 0.08;
  }
  const sky = pickSky(e);
  if (scene.background && scene.background.copy) scene.background.copy(sky);
  if (scene.fog && scene.fog.color) scene.fog.color.copy(sky);
  if (skyDome) {
    const sunDir = sunLight.position.clone().normalize();
    skyDome.position.copy(camera.position);
    const su = skyDome.material.uniforms; su.sunDir.value.copy(sunDir); su.time.value = performance.now() / 1000; skyColorsFor(e, su);
    if (scene.fog && scene.fog.color) scene.fog.color.copy(su.horizon.value);   // far things fade into the real horizon
    // fog = the sky's own horizon: a touch lighter by day, deep blue at night
    const now = performance.now();
    if (Math.abs(e - skyEnvElev) > 0.04 && now - skyEnvAt > 2500) {   // re-light reflections as the sun moves
      skyEnvAt = now; skyEnvElev = e;
      const eu = skyEnvSky.material.uniforms; eu.sunDir.value.copy(sunDir); skyColorsFor(e, eu);
      const rt = skyPmrem.fromScene(skyEnvScene, 0, 0.1, 200);
      if (skyEnv) skyEnv.dispose();
      skyEnv = rt; scene.environment = rt.texture;
    }
    scene.environmentIntensity = 0.12 + 0.3 * day;   // reflections and a little sky fill; the sun and hemisphere still do the lighting
    if (stars) stars.renderOrder = -1;
    return;
  }
  if (sunDisc) {
    const dir = sunLight.position.clone();
    const len = dir.length() || 1; dir.multiplyScalar(78 / len);
    sunDisc.position.copy(dir);
    sunDisc.visible = e > -0.08;
    sunDisc.material.color.setRGB(1, 0.78 + 0.18 * day, 0.55 + 0.40 * day);
  }
}
function flashGear() {
  let el = document.getElementById("gearFlash");
  if (!el) {
    el = document.createElement("div");
    el.id = "gearFlash";
    el.style.cssText = "position:fixed;inset:0;z-index:61;pointer-events:none;opacity:0;transition:opacity 0.4s ease;background:#eaf3ff;";
    document.body.appendChild(el);
  }
  el.style.transition = "opacity 0.05s ease"; el.style.opacity = "0.65";
  setTimeout(function () { el.style.transition = "opacity 0.4s ease"; el.style.opacity = "0"; }, 80);
}
function buildArenaTargets() {
  if (arenaTargets.length) return;
  var spots = [[-13,1.5,40],[13,1.5,40],[0,2.3,47],[-13,1.7,50],[13,1.7,50],[0,1.5,53.5]];
  var postM = new THREE.MeshStandardMaterial({ color: 0x33403a, roughness: 0.8 });
  for (var i = 0; i < spots.length; i++) {
    var sx = spots[i][0], sy = spots[i][1], sz = spots[i][2], r = 0.55;
    var g = new THREE.Group(); g.position.set(sx, 0, sz);
    var post = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, sy, 8), postM);
    post.position.y = sy / 2; post.castShadow = true; g.add(post);
    var ring = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.12, 20), new THREE.MeshStandardMaterial({ color: 0xe0a83a, roughness: 0.6 }));
    ring.rotation.x = Math.PI / 2; ring.position.y = sy; ring.castShadow = true; g.add(ring);
    var white = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.62, r * 0.62, 0.14, 20), new THREE.MeshStandardMaterial({ color: 0xf3f6f4, roughness: 0.5 }));
    white.rotation.x = Math.PI / 2; white.position.y = sy; g.add(white);
    var dot = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.26, r * 0.26, 0.16, 16), new THREE.MeshStandardMaterial({ color: 0xd6483b, roughness: 0.5 }));
    dot.rotation.x = Math.PI / 2; dot.position.y = sy; g.add(dot);
    scene.add(g);
    arenaTargets.push({ group: g, x: sx, y: sy, z: sz, r: r, alive: true, respawnAt: 0, spawnT: 1 });
  }
  if (!arenaScoreEl) {
    arenaScoreEl = document.createElement("div");
    arenaScoreEl.id = "arenaScore";
    arenaScoreEl.style.cssText = "position:fixed;left:50%;transform:translateX(-50%);top:calc(env(safe-area-inset-top) + 92px);z-index:18;display:none;padding:7px 15px;border-radius:999px;border:1px solid rgba(120,215,166,.5);background:rgba(10,16,18,.82);color:#cdebd9;font:600 13px/1 system-ui,-apple-system,sans-serif;letter-spacing:.05em;pointer-events:none;white-space:nowrap;";
    document.body.appendChild(arenaScoreEl);
  }
  if (!scoreboardEl) {
    scoreboardEl = document.createElement("div");
    scoreboardEl.id = "arenaBoard";
    scoreboardEl.style.cssText = "position:fixed;left:50%;transform:translateX(-50%);top:calc(env(safe-area-inset-top) + 130px);z-index:18;display:none;flex-direction:column;gap:4px;min-width:200px;max-width:78vw;padding:9px 13px;border-radius:12px;border:1px solid rgba(120,215,166,.35);background:rgba(10,16,18,.78);color:#cdebd9;font:600 12px/1.45 system-ui,-apple-system,sans-serif;letter-spacing:.04em;pointer-events:none;";
    document.body.appendChild(scoreboardEl);
  }
}
function downTarget(t, impactPos, color) {
  try { popSnow(impactPos || new THREE.Vector3(t.x, t.y, t.z), color); } catch (e) {}
  t.alive = false; t.group.visible = false; t.respawnAt = performance.now() + 2200;
}
function refreshArenaScore() {
  if (arenaScoreEl) arenaScoreEl.textContent = "TAGS " + tagScore + "   OUTS " + outScore + "   TARGETS " + arenaScore;
}
function hitArenaTarget(t, impactPos, byMe, idx, color) {
  downTarget(t, impactPos, color);
  if (byMe) {
    arenaScore++; refreshArenaScore(); addFeed("Target hit! +1");
    try { if (channel && connected) channel.send({ type: "broadcast", event: "thit", payload: { idx: idx, c: color } }); } catch (e) {}
  }
}
function updateArenaTargets(dt) {
  if (!arenaTargets.length) return;
  var now = performance.now();
  for (var i = 0; i < arenaTargets.length; i++) {
    var t = arenaTargets[i];
    if (!t.alive) {
      if (now >= t.respawnAt) { t.alive = true; t.group.visible = true; t.spawnT = 0; t.group.scale.setScalar(0.25); }
      continue;
    }
    if (t.spawnT < 0.3) {
      t.spawnT += dt;
      var k = t.spawnT / 0.3; if (k > 1) k = 1;
      var sc = 0.25 + 0.75 * (1 - (1 - k) * (1 - k));
      t.group.scale.setScalar(k >= 1 ? 1 : sc);
    }
  }
}
function renderScoreboard() {
  if (!scoreboardEl) return;
  var rows = [{ name: displayName + " (you)", tags: tagScore, outs: outScore }];
  peers.forEach(function (pl) {
    var t = pl.tags | 0, o = pl.outs | 0;
    if (t > 0 || o > 0 || pl.arena) rows.push({ name: pl.name || "Player", tags: t, outs: o });
  });
  rows.sort(function (a, b) { return (b.tags - a.tags) || (a.outs - b.outs); });
  var html = '<div style="opacity:.72;display:flex;justify-content:space-between;gap:16px;"><span>PLAYER</span><span>TAGS \u00b7 OUTS</span></div>';
  for (var i = 0; i < Math.min(rows.length, 8); i++) {
    var r = rows[i];
    var nm = String(r.name).replace(/[<>&"]/g, "");
    html += '<div style="display:flex;justify-content:space-between;gap:16px;"><span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:160px;">' + nm + '</span><span>' + (r.tags | 0) + ' \u00b7 ' + (r.outs | 0) + '</span></div>';
  }
  scoreboardEl.innerHTML = html;
}
function updateScoreboard() {
  if (!inArena || !scoreboardEl || scoreboardEl.style.display === "none") return;
  var nw = performance.now();
  if (nw - lastBoardRender < 900) return;
  lastBoardRender = nw;
  renderScoreboard();
}
function updateArenaZone() {
  const now = hasEntered && state.z > 31.5 && state.z < 55 && Math.abs(state.x) < 17;
  if (now === inArena) return;
  inArena = now;
  document.body.classList.toggle("ts-arena", inArena);   // phones: the Throw button shows only in the arena
  flashGear();
  if (inArena) { preArenaHeld = heldItem; setHeld("paintgun"); }
  else { setHeld(preArenaHeld); preArenaHeld = null; }
  if (arenaScoreEl) { refreshArenaScore(); arenaScoreEl.style.display = inArena ? "block" : "none"; }
  if (scoreboardEl) { scoreboardEl.style.display = inArena ? "flex" : "none"; if (inArena) { lastBoardRender = performance.now(); renderScoreboard(); } }
}
function animate() {
  const dt = Math.min(clock.getDelta(), 0.05);
  sendAccumulator += dt;

  updateLocal(dt);
  updateBuildPreview();
  updateDayNight(dt);
  updateCamera(dt);
  updateViewmodel();
  updateProjectiles(dt);
  updateArenaZone();
  updateArenaTargets(dt);
  updateScoreboard();
  updateSnowPuffs(dt);
  updatePaintSplats(dt);
  updateRemotes(dt);
  updateMinds();
  updateNpcs();
  applySpaceVisibility();
  declutterActorLabels();
  maybeGhostNudge();
  updateHud();
  sendState();

  if (SHADOW_EVERY > 1 && (shadowFrame++ % SHADOW_EVERY) === 0) renderer.shadowMap.needsUpdate = true;
  renderer.render(scene, camera);
  requestAnimationFrame(animate);
}

function updateLocal(dt) {
  if (!hasEntered || settingsOpen) {
    motion.sprinting = false;
    motion.moving = false;
    input.jumpQueued = false;
    state.stance = "stand";
    updateActiveDoor();
    return;
  }

  let forward = 0;
  let strafe = 0;
  const crouching = keys.has("ControlLeft") || keys.has("ControlRight") || keys.has("KeyC") || input.crouchHeld;

  if (keys.has("KeyW") || keys.has("ArrowUp")) forward += 1;
  if (keys.has("KeyS") || keys.has("ArrowDown")) forward -= 1;
  if (keys.has("KeyA") || keys.has("ArrowLeft")) strafe -= 1;
  if (keys.has("KeyD") || keys.has("ArrowRight")) strafe += 1;

  if (input.stick) { input.moveX = input.stick.x; input.moveY = input.stick.y; }
  forward += input.moveY;
  strafe += input.moveX;

  const length = Math.hypot(forward, strafe);
  if (length > 1) {
    forward /= length;
    strafe /= length;
  }

  state.stance = crouching ? "crouch" : "stand";
  const support = supportHeightAt(state.x, state.z, motion.verticalOffset);
  if (input.jumpQueued && motion.onGround && !crouching) {
    motion.verticalVelocity = jumpVelocity;
    motion.onGround = false;
    try { SFX.jump(); } catch (e) {}
  }
  input.jumpQueued = false;

  if (motion.onGround) {
    if (support >= motion.verticalOffset - 0.001 || motion.verticalOffset - support <= 0.6) {
      motion.verticalOffset = support;
    } else {
      motion.onGround = false;
    }
  }
  if (!motion.onGround) {
    motion.verticalVelocity -= gravity * dt;
    motion.verticalOffset += motion.verticalVelocity * dt;
    if (motion.verticalOffset <= support) {
      motion.verticalOffset = support;
      motion.verticalVelocity = 0;
      motion.onGround = true;
    }
  }

  const wantsSprint = (keys.has("ShiftLeft") || keys.has("ShiftRight") || !!(input.stick && input.stick.running)) && forward > 0 && !crouching && motion.onGround;
  motion.sprinting = wantsSprint;
  motion.moving = Math.abs(forward) + Math.abs(strafe) > 0.01;

  const speed = crouching ? 2.45 : wantsSprint ? 7.2 : 4.65;
  const sin = Math.sin(state.yaw);
  const cos = Math.cos(state.yaw);
  const forwardX = -sin;
  const forwardZ = -cos;
  const rightX = cos;
  const rightZ = -sin;

  state.x += (rightX * strafe + forwardX * forward) * speed * dt;
  state.z += (rightZ * strafe + forwardZ * forward) * speed * dt;

  resolveCollision();
  updateActiveDoor();

  const eyeTarget = eyeHeightForStance(state.stance) + motion.verticalOffset;
  state.y += (eyeTarget - state.y) * Math.min(1, dt * 14);
}

function updateCamera(dt) {
  // Dev camera pin: ?cam=x,y,z,yaw,pitch (radians). The preview orbit is
  // time-driven, so without this no two captures frame the same thing and a
  // material change cannot be compared against itself.
  if (HB_CAM) {
    camera.position.set(HB_CAM[0], HB_CAM[1], HB_CAM[2]);
    camera.rotation.set(HB_CAM[4] || 0, HB_CAM[3] || 0, 0);
    return;
  }
  if (!hasEntered) {
    previewAngle += dt * 0.085;
    const radius = 24;
    camera.position.set(Math.sin(previewAngle) * radius, 15.5, Math.cos(previewAngle) * radius);
    camera.lookAt(0, 1.2, 0);
    return;
  }
  camera.position.set(state.x, state.y, state.z);
  camera.rotation.y = state.yaw;
  camera.rotation.x = state.pitch;
}

function applySpaceVisibility() {
  const now = performance.now();
  const townVisible = (mySpace === "town");
  const actorCameraCutoff = window.innerWidth <= 600 ? 1.25 : 0.85;
  for (const remote of remotes.values()) {
    const fresh = !remote.lastUpdate || (now - remote.lastUpdate) < 9000;
    const cameraDistance = Math.hypot(remote.group.position.x - state.x, remote.group.position.z - state.z);
    const outsideCamera = !hasEntered || cameraDistance > actorCameraCutoff;
    if (remote.group) remote.group.visible = fresh && outsideCamera && ((remote.space || "town") === mySpace);
    updateActorLabelScale(remote.group, cameraDistance);
  }
  for (const npc of npcs.values()) {
    if (!npc.group) continue;
    const cameraDistance = Math.hypot(npc.group.position.x - state.x, npc.group.position.z - state.z);
    const outsideCamera = !hasEntered || cameraDistance > actorCameraCutoff;
    npc.group.visible = townVisible && outsideCamera;
    updateActorLabelScale(npc.group, cameraDistance);
  }
  for (const actor of mindActors.values()) {
    if (!actor.group) continue;
    const cameraDistance = Math.hypot(actor.group.position.x - state.x, actor.group.position.z - state.z);
    const outsideCamera = !hasEntered || cameraDistance > actorCameraCutoff;
    actor.group.visible = townVisible && outsideCamera;
    updateActorLabelScale(actor.group, cameraDistance);
  }
}

function updateActorLabelScale(group, distance) {
  if (!group) return;
  const label = group.children.find((child) => child.isSprite);
  if (!label) return;
  if (!label.userData.baseActorScale) label.userData.baseActorScale = label.scale.clone();
  const factor = Math.max(0.38, Math.min(1, distance / 3.7));
  label.scale.copy(label.userData.baseActorScale).multiplyScalar(factor);
}

function updateRemotes(dt) {
  const blend = Math.min(1, dt * 12);
  // 250ms interpolation delay (June 9 late fix): the delay must be >= 2x the send interval or network
  // jitter makes this renderer flap between the buffered path and the snap-chase fallback below - that
  // flapping WAS the "teleporting" seen in two-player testing right after the 10Hz rate change.
  // 120ms only ever worked because the old 20Hz spam kept the buffer constantly fresh.
  const renderT = performance.now() - 250;
  for (const remote of remotes.values()) {
    const beforeX = remote.group.position.x;
    const beforeZ = remote.group.position.z;
    const buf = remote.buf;
    if (buf && buf.length >= 2 && buf[buf.length - 1].t >= renderT) {
      while (buf.length > 2 && buf[1].t <= renderT) buf.shift();
      const a = buf[0], b = buf[1] || a;
      if (b.t - a.t > 1200) {
        // idle-resume guard: never glide across a keepalive gap - snap to the fresh packet once
        buf.splice(0, buf.length - 1);
        remote.group.position.set(b.x, b.y, b.z);
        remote.group.rotation.y = b.yaw;
        remote.group.scale.y += (remote.targetScaleY - remote.group.scale.y) * blend;
        animateAvatarGait(remote.group, Math.hypot(remote.group.position.x - beforeX, remote.group.position.z - beforeZ) / Math.max(dt, 0.001));
        continue;
      }
      const span = Math.max(1, b.t - a.t);
      const k = Math.max(0, Math.min(1, (renderT - a.t) / span));
      remote.group.position.set(a.x + (b.x - a.x) * k, a.y + (b.y - a.y) * k, a.z + (b.z - a.z) * k);
      remote.group.rotation.y = lerpAngle(a.yaw, b.yaw, k);
    } else {
      // Dry buffer = the player stopped sending because they stopped moving. Hold/ease to the
      // NEWEST buffered packet (where they actually stand) instead of jumping to the live target:
      // the buffered path renders ~250ms in the past, so chasing the live target on every
      // pause/resume caused a visible forward/back jump each time (the "teleporting").
      if (buf && buf.length) {
        const hb = buf[buf.length - 1];
        remote.target.set(hb.x, hb.y, hb.z);
        remote.targetYaw = hb.yaw;
      }
      remote.group.position.lerp(remote.target, blend);
      remote.group.rotation.y = lerpAngle(remote.group.rotation.y, remote.targetYaw, blend);
    }
    remote.group.scale.y += (remote.targetScaleY - remote.group.scale.y) * blend;
    animateAvatarGait(remote.group, Math.hypot(remote.group.position.x - beforeX, remote.group.position.z - beforeZ) / Math.max(dt, 0.001));
  }
}

async function loadMinds() {
  try {
    const { data } = await supa.from("agent_state").select("mind, display_name, role, connected").eq("connected", true);
    (data || []).forEach(addMind);
  } catch (e) {}
  try {
    supa.channel("engine-minds")
      .on("postgres_changes", { event: "*", schema: "public", table: "agent_state" }, (p) => {
        const r = p.new; if (!r || !r.mind) return;
        if (r.connected) addMind(r); else removeMind(r.mind);
      })
      .subscribe();
  } catch (e) {}
}

function addMind(m) {
  if (!m || !m.mind || mindActors.has(m.mind)) return;
  let seed = 0;
  for (const c of m.mind) seed += c.charCodeAt(0);
  const actor = createMindActor(m);
  actor.seed = (seed % 100) / 100 * Math.PI * 2;
  actor.mind = m.mind;
  mindActors.set(m.mind, actor);
  scene.add(actor.group);
}

function removeMind(id) {
  const actor = mindActors.get(id);
  if (!actor) return;
  scene.remove(actor.group);
  disposeObject(actor.group);
  mindActors.delete(id);
}

// ---- AI visitors as holograms (Jaron 9/28: no pawns). One of the Loft people, drawn as light: see-through cyan, bright
// rim, scan lines rising through the body, a faint flicker - clearly an AI, not a person. Halo and name tag stay.
const holoUniforms = { uHoloTime: { value: 0 } };
let holoMaterial = null;
function hologramMaterial() {
  if (holoMaterial) return holoMaterial;
  holoMaterial = new THREE.MeshStandardMaterial({ color: 0x000000, roughness: 1, metalness: 0, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  holoMaterial.onBeforeCompile = (sh) => {
    sh.uniforms.uHoloTime = holoUniforms.uHoloTime;
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying float vHoloY;")
      .replace("#include <project_vertex>", "#include <project_vertex>\nvHoloY = (modelMatrix * vec4(transformed, 1.0)).y;");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nuniform float uHoloTime;\nvarying float vHoloY;")
      .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
      {
        float rim = pow(1.0 - abs(dot(normalize(vNormal), normalize(vViewPosition))), 2.2);
        float scan = 0.55 + 0.45 * step(0.5, fract(vHoloY * 22.0 - uHoloTime * 1.6));
        float sweep = smoothstep(0.0, 0.08, fract(vHoloY * 0.35 - uHoloTime * 0.25)) * (1.0 - smoothstep(0.08, 0.16, fract(vHoloY * 0.35 - uHoloTime * 0.25)));
        float flick = 0.9 + 0.1 * sin(uHoloTime * 43.0) * sin(uHoloTime * 7.3);
        totalEmissiveRadiance = vec3(0.35, 0.85, 1.0) * (0.10 + rim * 1.25 + sweep * 0.6) * scan * flick;
      }`);
  };
  holoMaterial.customProgramCacheKey = () => "hb-hologram-v1";
  return holoMaterial;
}
async function holoBody(actor, m) {
  if (HB_LEGACY) return;
  try {
    const list = await peopleList(); if (!list.length) return;
    const pick = list[personHash(m.mind || m.display_name) % list.length];
    const gl = await personFile(pick.file);
    const body = cloneSkinned(gl.scene);   // minds already face +Z (rotation = atan2(dx, dz)), like the people
    const mat = hologramMaterial();
    body.traverse((o) => { if (o.isMesh) { o.material = mat; o.castShadow = false; o.receiveShadow = false; o.frustumCulled = false; o.renderOrder = 3; } });
    for (const c of [...actor.group.children]) if (c.userData.mindBody) actor.group.remove(c);
    actor.group.add(body);
    const mixer = new THREE.AnimationMixer(body), acts = {};
    for (const clip of gl.animations) acts[clip.name] = mixer.clipAction(clip);
    actor.person = { mixer, acts, state: null, t: performance.now() };
  } catch (e) { try { console.warn("[HB] hologram", e); } catch (e2) {} }
}

function createMindActor(m) {
  const group = new THREE.Group();
  const tint = new THREE.Color(0x8ad7ff);
  const bodyMaterial = new THREE.MeshStandardMaterial({
    color: tint, roughness: 0.3, metalness: 0.1, emissive: 0x2a6f9e, emissiveIntensity: 0.5, transparent: true, opacity: 0.92
  });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.4, 1.1, 16), bodyMaterial);
  body.position.y = 0.78; body.userData.mindBody = true; group.add(body);   // shown until the hologram arrives
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.27, 18, 14), bodyMaterial);
  head.position.y = 1.5; head.userData.mindBody = true; group.add(head);
  const halo = new THREE.Mesh(
    new THREE.TorusGeometry(0.34, 0.04, 8, 24),
    new THREE.MeshStandardMaterial({ color: 0xbfe9ff, emissive: 0x7fd2ff, emissiveIntensity: 0.8 })
  );
  halo.position.y = 1.94; halo.rotation.x = Math.PI / 2; group.add(halo);
  const label = createLabelSprite((m.display_name || m.mind) + (m.role ? " \u00b7 " + m.role : ""), {
    background: "rgba(10, 28, 38, 0.78)", foreground: "#dff4ff", fontSize: 29, scale: 0.0068,
    depthTest: true
  });
  label.position.set(0, 2.3, 0); group.add(label);
  const actor = { group, seed: 0 };
  holoBody(actor, m);
  return actor;
}

function updateMinds() {
  if (mindActors.size === 0) return;
  const t = Date.now();
  holoUniforms.uHoloTime.value = (t % 100000) / 1000;
  for (const actor of mindActors.values()) {
    if (actor.mind === "claude" && askOverlay && askOverlay.style.display === "flex") {
      const fdx = state.x - actor.group.position.x, fdz = state.z - actor.group.position.z;
      if (Math.abs(fdx) + Math.abs(fdz) > 0.0001) actor.group.rotation.y = Math.atan2(fdx, fdz);
      continue;
    }
    const a = t * 0.00010 + actor.seed;
    const x = Math.sin(a) * 9 + Math.sin(a * 0.6 + actor.seed) * 2.5;
    const z = Math.cos(a * 0.8 + actor.seed) * 7 + Math.cos(a * 0.45) * 2.5;
    const cx = Math.max(-worldBounds, Math.min(worldBounds, x));
    const cz = Math.max(-worldBounds, Math.min(worldBounds, z));
    const g = actor.group;
    const dx = cx - g.position.x, dz = cz - g.position.z;
    g.position.x = cx;
    g.position.z = cz;
    g.position.y = actor.person ? 0.02 : Math.sin(t * 0.004 + actor.seed) * 0.05;   // holograms stand; the old pawns bobbed
    if (Math.abs(dx) + Math.abs(dz) > 0.00001) g.rotation.y = Math.atan2(dx, dz);
    const P = actor.person;
    if (P) {
      const now = performance.now(), dts = Math.min(0.1, (now - P.t) / 1000); P.t = now;
      const sp = Math.hypot(dx, dz) / Math.max(dts, 0.001), st = sp > 0.25 ? "Walk" : "Idle";
      if (P.state !== st && P.acts[st]) { const prev = P.state && P.acts[P.state]; P.acts[st].reset().play(); if (prev) prev.crossFadeTo(P.acts[st], 0.3, false); P.state = st; }
      if (P.acts.Walk) P.acts.Walk.timeScale = Math.max(0.5, Math.min(1.6, sp / 1.4));
      P.mixer.update(dts);
    }
  }
}

function buildNpcAvatar(appearance, name) {
  return buildAvatarBody(normalizeAppearance(appearance, name || "Guest"), name || "Guest", true);
}

function convertToNpc(p) {
  if (!p || !p.id || npcs.has(p.id)) return;
  const remote = remotes.get(p.id);
  const known = peers.get(p.id) || {};
  const pos = remote ? remote.group.position.clone() : new THREE.Vector3(0, 0, 8);
  const color = p.color || known.color || "#8aa0a8";
  const name = p.name || known.name || "Guest";
  if (remote) removeRemote(p.id);
  let seed = 0;
  for (const ch of p.id) seed += ch.charCodeAt(0);
  const appearance = normalizeAppearance({ color, pattern: p.appearance?.pattern || known.appearance?.pattern || "plain" }, p.id);
  const group = buildNpcAvatar(appearance, name);
  group.position.copy(pos);
  group.position.y = 0;
  npcs.set(p.id, { group, name, appearanceKey: appearanceSignature(appearance), seed: (seed % 100) / 100 * Math.PI * 2, base: pos.clone() });
  scene.add(group);
  if (npcs.size > 12) removeNpc(npcs.keys().next().value);
}

function removeNpc(id) {
  const npc = npcs.get(id);
  if (!npc) return;
  scene.remove(npc.group);
  disposeObject(npc.group);
  npcs.delete(id);
}

function updateNpcs() {
  if (npcs.size === 0) return;
  const t = Date.now();
  const occupied = [...remotes.values(), ...mindActors.values()].map((a) => a.group.position);
  for (const [id, npc] of [...npcs.entries()].sort(([a], [b]) => a.localeCompare(b))) {
    const a = t * 0.00008 + npc.seed;
    // Each resident gets a clear patch of pavement; never compress all bases
    // toward the origin or give matching names the same walking path.
    let x = npc.base.x + Math.sin(a) * 0.35;
    let z = npc.base.z + Math.cos(a) * 0.35;
    const clear = (px, pz) => !buildingColliders.some((c) =>
      Math.abs(px - c.x) < c.width / 2 + 0.7 && Math.abs(pz - c.z) < c.depth / 2 + 0.7) &&
      occupied.every((p) => Math.hypot(px - p.x, pz - p.z) >= 2.4);
    if (!clear(x, z)) {
      const offset = hashString(id) % 144;
      for (let n = 0; n < 144; n++) {
        const slot = (offset + n) % 144;
        const px = (slot % 12 - 5.5) * 3, pz = (Math.floor(slot / 12) - 5.5) * 3;
        if (clear(px, pz)) { npc.base.set(px, 0, pz); x = px; z = pz; break; }
      }
    }
    const cx = Math.max(-worldBounds, Math.min(worldBounds, x));
    const cz = Math.max(-worldBounds, Math.min(worldBounds, z));
    const g = npc.group;
    const beforeX = g.position.x, beforeZ = g.position.z;
    const dx = cx - g.position.x, dz = cz - g.position.z;
    g.position.x = cx;
    g.position.z = cz;
    occupied.push(g.position);
    if (Math.abs(dx) + Math.abs(dz) > 0.00001) g.rotation.y = Math.atan2(dx, dz);
    animateAvatarGait(g, Math.hypot(g.position.x - beforeX, g.position.z - beforeZ) * 60, true);
  }
}

function declutterActorLabels() {
  camera.updateMatrixWorld();
  const placed = [];
  const groups = [...remotes.values(), ...npcs.values(), ...mindActors.values()]
    .map((a) => a.group).filter((g) => g && g.visible)
    .sort((a, b) => a.position.distanceToSquared(camera.position) - b.position.distanceToSquared(camera.position));
  for (const group of groups) {
    const label = group.children.find((c) => c.isSprite);
    if (!label) continue;
    const p = label.getWorldPosition(new THREE.Vector3()).project(camera);
    const distance = label.getWorldPosition(new THREE.Vector3()).distanceTo(camera.position);
    const pixels = window.innerHeight / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * Math.max(distance, 0.1));
    const box = { x: (p.x + 1) * window.innerWidth / 2, y: (1 - p.y) * window.innerHeight / 2,
      w: label.scale.x * pixels + 8, h: label.scale.y * pixels + 6 };
    label.visible = p.z > -1 && p.z < 1 && !placed.some((b) =>
      Math.abs(b.x - box.x) < (b.w + box.w) / 2 && Math.abs(b.y - box.y) < (b.h + box.h) / 2);
    if (label.visible) placed.push(box);
  }
}

function updateHud() {
  placeEl.textContent = activeDoor ? activeDoor.label : "Town Square";
}

function look(deltaX, deltaY) {
  // Ignore pointer-lock/resize discontinuities, not ordinary drags.
  if (!Number.isFinite(deltaX) || !Number.isFinite(deltaY) || Math.abs(deltaX) > 150 || Math.abs(deltaY) > 150) return;
  const sensitivity = 0.0023 * settings.sensitivity;
  const invert = settings.invertY ? -1 : 1;
  state.yaw -= deltaX * sensitivity;
  state.pitch -= deltaY * sensitivity * invert;
  state.pitch = Math.max(-1.25, Math.min(1.25, state.pitch));
}

function queueJump() {
  input.jumpQueued = true;
}

// ---- One-time onboarding nudges (layer 2) ----  (state declared near top, before animate())
function showNudge(kind, text) {
  if (nudgeShown[kind]) return;
  nudgeShown[kind] = true;
  try { localStorage.setItem("hb_nudge_" + kind, "1"); } catch (e) {}
  if (!nudgeEl) {
    nudgeEl = document.createElement("div");
    nudgeEl.id = "nudgeToast";
    // 11/5: at the TOP, not over the thumb zone, and no hit box while it's faded out (it used to sit invisible at the
    // bottom after fading and swallow every touch there, so the stick stopped working under it).
    nudgeEl.style.cssText = "position:fixed;left:50%;top:calc(max(14px, env(safe-area-inset-top)) + 104px);pointer-events:none;transform:translateX(-50%) translateY(8px);max-width:min(86vw,430px);background:rgba(10,15,18,0.93);color:#eef3f6;border:1px solid #2c3940;border-radius:12px;padding:12px 14px;font-size:13.5px;line-height:1.42;z-index:99990;box-shadow:0 10px 34px rgba(0,0,0,0.45);opacity:0;transition:opacity .25s ease, transform .25s ease;cursor:pointer;text-align:center;";
    nudgeEl.addEventListener("click", hideNudge);
    document.body.appendChild(nudgeEl);
  }
  nudgeEl.innerHTML = text + '<div style="margin-top:7px;font-size:11px;color:#8aa0a8;">tap to dismiss</div>';
  requestAnimationFrame(() => {
    if (!nudgeEl) return;
    nudgeEl.style.opacity = "1";
    nudgeEl.style.pointerEvents = "auto";
    nudgeEl.style.transform = "translateX(-50%) translateY(0)";
  });
  clearTimeout(nudgeTimer);
  nudgeTimer = setTimeout(hideNudge, 7000);
}
function hideNudge() {
  if (!nudgeEl) return;
  nudgeEl.style.opacity = "0";
  nudgeEl.style.pointerEvents = "none";
  nudgeEl.style.transform = "translateX(-50%) translateY(8px)";
}

// Proximity hint: re-readable, shows whenever you're near, hides when you leave
function showHint(text) {
  if (!hintEl) {
    hintEl = document.createElement("div");
    hintEl.id = "proxHint";
    hintEl.style.cssText = "position:fixed;left:50%;top:max(120px, calc(env(safe-area-inset-top, 0px) + 104px));transform:translateX(-50%);max-width:min(88vw,440px);background:rgba(10,15,18,0.92);color:#eef3f6;border:1px solid #2c3940;border-radius:12px;padding:11px 14px;font-size:13px;line-height:1.42;z-index:99970;box-shadow:0 10px 30px rgba(0,0,0,0.4);text-align:center;pointer-events:none;";
    document.body.appendChild(hintEl);
  }
  hintEl.innerHTML = text;
  hintEl.style.display = "block";
}
function hideHint() { if (hintEl) hintEl.style.display = "none"; }

// Re-readable explainer card (room onboarding + reopen via "?")
function showExplainer(title, bodyHtml) {
  if (!explainerEl) {
    explainerEl = document.createElement("div");
    explainerEl.id = "explainer";
    explainerEl.style.cssText = "position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);width:min(90vw,420px);background:rgba(10,15,18,0.97);color:#eef3f6;border:1px solid #2c3940;border-radius:16px;padding:18px;font-size:14px;line-height:1.5;z-index:100000;box-shadow:0 16px 48px rgba(0,0,0,0.6);";
    document.body.appendChild(explainerEl);
    explainerEl.addEventListener("click", (e) => { if (e.target && e.target.id === "explainerClose") hideExplainer(); });
  }
  explainerEl.innerHTML = '<div style="font-weight:700;font-size:16px;margin-bottom:8px;">' + title + '</div><div style="color:#cfe0e6;">' + bodyHtml + '</div><button id="explainerClose" type="button" style="margin-top:14px;width:100%;padding:10px 12px;border-radius:10px;border:0;background:#9fd0a0;color:#0a1410;font-weight:700;font-size:14px;cursor:pointer;">Got it</button>';
  explainerEl.style.display = "block";
}
function hideExplainer() { if (explainerEl) explainerEl.style.display = "none"; }
function showRoomHelp() {
  showExplainer("Your room", "Walk into any apartment to get your own private room.<br><br>\u2022 Tap a <b>Walls</b> or <b>Floor</b> swatch to recolor.<br>\u2022 Toggle <b>Items</b> (rug, plant, lamp, table) to furnish it.<br>\u2022 Your <b>room code</b> is at the top \u2014 share it so friends can visit.<br>\u2022 Type someone\u2019s code in the <b>Visit</b> box and tap Go to drop into their room.<br><br>Changes save automatically when you\u2019re signed in.");
}
function maybeGhostNudge() {
  if (nudgeShown.ghost || !hasEntered || npcs.size === 0) return;
  for (const npc of npcs.values()) {
    const p = npc.group && npc.group.position;
    if (!p) continue;
    if (Math.hypot(state.x - p.x, state.z - p.z) < 3.6) {
      showNudge("ghost", "That\u2019s someone who stepped away \u2014 their character keeps roaming as a ghost until they return.");
      return;
    }
  }
}

async function loadSurfaces() {
  try {
    const { data } = await ensureSupabase().from("surfaces").select("key,status");
    if (data) { const m = {}; for (const r of data) m[r.key] = r.status; surfaceStatus = m; activeDoor = null; }
  } catch (e) {}
}
function doorStatus(door) {
  return (door && door.surface && surfaceStatus[door.surface]) || "live";
}
function updateActiveDoor() {
  if (inInterior) { updateActiveStation(); return; }
  if (inRoom) { doorPrompt.classList.add("hidden"); actionButton.disabled = true; return; }
  let nextDoor = null;
  let bestDistance = Infinity;

  for (const door of doors.concat(doorStructures, repoDoors)) {
    const trigger = door.trigger;
    if (!trigger) continue;
    const dx = state.x - trigger.x;
    const dz = state.z - trigger.z;
    if (Math.abs(dx) > trigger.width / 2 || Math.abs(dz) > trigger.depth / 2) continue;

    const distance = Math.hypot(dx, dz);
    if (distance < bestDistance) {
      bestDistance = distance;
      nextDoor = door;
    }
  }

  let nextPlot = null;
  if (!nextDoor) {
    let bestPlot = Infinity;
    for (const ps of plotList) {
      if (!ps || ps.claimed) continue;
      const t = ps.trigger;
      const dx = state.x - t.x;
      const dz = state.z - t.z;
      if (Math.abs(dx) > t.width / 2 || Math.abs(dz) > t.depth / 2) continue;
      const d = Math.hypot(dx, dz);
      if (d < bestPlot) {
        bestPlot = d;
        nextPlot = ps;
      }
    }
  }

  let nextMind = null;
  if (!nextDoor && !nextPlot) {
    const _claude = mindActors.get("claude");
    if (_claude && _claude.group) {
      const mdx = state.x - _claude.group.position.x;
      const mdz = state.z - _claude.group.position.z;
      if (Math.hypot(mdx, mdz) < 3.0) nextMind = _claude;
    }
  }
  if (activeDoor === nextDoor && activePlot === nextPlot && activeMind === nextMind) return;
  activeDoor = nextDoor;
  activePlot = nextPlot;
  activeMind = nextMind;
  if (activePlot) {
    showHint(myUserId
      ? "<b>Open plot.</b> Walk up and claim it with a GitHub repo \u2014 it becomes a real building everyone can see."
      : "<b>Open plot.</b> Sign in to claim it with a GitHub repo and turn it into a real building everyone can see.");
  } else if (activeDoor && activeDoor.repo) {
    showHint("<b>Claimed project.</b> A resident planted this repo here \u2014 press Enter to step into its project hall.");
  } else if (activeDoor && activeDoor.room) {
    showHint("<b>Apartment.</b> Step inside for your own private room \u2014 recolor it, add furniture, and share your room code so friends can visit.");
  } else {
    hideHint();
  }

  for (const door of doors) {
    if (door.pad) door.pad.material.emissiveIntensity = door === activeDoor ? 0.38 : 0.08;
  }

  if (activeDoor) {
    const _ds = activeDoor.repo ? "repo" : doorStatus(activeDoor);
    doorPrompt.classList.remove("hidden");
    if (_ds === "repo") {
      doorPromptText.textContent = isTouch ? ("Enter " + activeDoor.label) : ("Press E to enter " + activeDoor.label);
      actionButton.disabled = false;
    } else if (_ds === "coming_soon") {
      doorPromptText.textContent = `${activeDoor.label} (coming soon)`;
      actionButton.disabled = true;
    } else if (_ds === "preview") {
      doorPromptText.textContent = isTouch ? `Enter ${activeDoor.label} (preview)` : `Press E for ${activeDoor.label} (preview)`;
      actionButton.disabled = false;
    } else {
      doorPromptText.textContent = isTouch ? `Enter ${activeDoor.label}` : `Press E for ${activeDoor.label}`;
      actionButton.disabled = false;
    }
  } else if (activePlot) {
    doorPrompt.classList.remove("hidden");
    doorPromptText.textContent = myUserId
      ? (isTouch ? "Claim this space" : "Press E to claim this space")
      : "Sign in to claim this space";
    actionButton.disabled = false;
  } else if (activeMind) {
    doorPrompt.classList.remove("hidden");
    doorPromptText.textContent = isTouch ? "Talk to Claude" : "Press E to talk to Claude";
    actionButton.disabled = false;
  } else {
    doorPrompt.classList.add("hidden");
    actionButton.disabled = true;
  }
}

// ---- Apartment rooms (your personal space) ----  (state declared near top, before animate())
function buildRoomGroup() {
  roomGroup = new THREE.Group();
  const FW = 11, FD = 11, WH = 3.4, T = 0.3;
  const floorMat = new THREE.MeshStandardMaterial({ color: 0xb8a98f, roughness: 0.92 });
  const floor = new THREE.Mesh(new THREE.BoxGeometry(FW, 0.2, FD), floorMat);
  floor.position.set(0, -0.1, 0); floor.receiveShadow = true; roomGroup.add(floor);
  const ceilMat = new THREE.MeshStandardMaterial({ color: 0x1b2228, roughness: 0.9 });
  const ceil = new THREE.Mesh(new THREE.BoxGeometry(FW, 0.2, FD), ceilMat);
  ceil.position.set(0, WH + 0.1, 0); roomGroup.add(ceil);
  const wallMat = new THREE.MeshStandardMaterial({ color: 0x8a9aa6, roughness: 0.85 });
  const wallDefs = [
    { x: 0, z: -FD / 2, w: FW, d: T },
    { x: 0, z: FD / 2, w: FW, d: T },
    { x: -FW / 2, z: 0, w: T, d: FD },
    { x: FW / 2, z: 0, w: T, d: FD }
  ];
  const colliders = [];
  for (const wd of wallDefs) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(wd.w, WH, wd.d), wallMat);
    m.position.set(wd.x, WH / 2, wd.z); m.castShadow = true; roomGroup.add(m);
    colliders.push({ x: wd.x, z: wd.z, width: wd.w, depth: wd.d });
  }
  const exitMat = new THREE.MeshStandardMaterial({ color: 0x9fd0a0, emissive: 0x4f8f5f, emissiveIntensity: 0.55, roughness: 0.5 });
  const exitPad = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.08, 1.6), exitMat);
  exitPad.position.set(0, 0.05, FD / 2 - 1.4); roomGroup.add(exitPad);
  const exitLabel = createLabelSprite("Exit to town", { background: "rgba(10, 20, 14, 0.82)", foreground: "#dff7e2", fontSize: 26, scale: 0.011 });
  exitLabel.position.set(0, 1.4, FD / 2 - 1.4); roomGroup.add(exitLabel);
  roomGroup.userData = { colliders: colliders, floorMat: floorMat, wallMat: wallMat, items: buildRoomItems(roomGroup) };
  roomGroup.visible = false;
  scene.add(roomGroup);
}

function buildRoomItems(group) {
  const items = {};
  const rug = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.06, 3.4), new THREE.MeshStandardMaterial({ color: 0x7a4a4a, roughness: 0.95 }));
  rug.position.set(0, 0.04, -0.6); rug.receiveShadow = true; items.rug = rug;
  const plant = new THREE.Group();
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.24, 0.42, 16), new THREE.MeshStandardMaterial({ color: 0x9c6b4a, roughness: 0.8 })); pot.position.y = 0.21;
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.7, 10), new THREE.MeshStandardMaterial({ color: 0x5a4630 })); stem.position.y = 0.72;
  const leaves = new THREE.Mesh(new THREE.SphereGeometry(0.5, 16, 14), new THREE.MeshStandardMaterial({ color: 0x4f8a52, roughness: 0.85 })); leaves.position.y = 1.25;
  plant.add(pot, stem, leaves); plant.position.set(-3.7, 0, -3.7); items.plant = plant;
  const lamp = new THREE.Group();
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 1.8, 10), new THREE.MeshStandardMaterial({ color: 0x33414a })); pole.position.y = 0.9;
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 14), new THREE.MeshStandardMaterial({ color: 0xffe6b0, emissive: 0xffca6b, emissiveIntensity: 0.85, roughness: 0.4 })); bulb.position.y = 1.95;
  lamp.add(pole, bulb); lamp.position.set(3.7, 0, -3.7); items.lamp = lamp;
  const table = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x8a6a44, roughness: 0.7 });
  const top = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.12, 0.95), woodMat); top.position.y = 0.66; table.add(top);
  for (const lp of [[-0.65, -0.38], [0.65, -0.38], [-0.65, 0.38], [0.65, 0.38]]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.66, 0.1), woodMat); leg.position.set(lp[0], 0.33, lp[1]); table.add(leg);
  }
  table.position.set(3.0, 0, 2.6); items.table = table;
  for (const k in items) { items[k].visible = false; group.add(items[k]); }
  return items;
}

function normalizeRoomLayout(layout) {
  const hex = (v, d) => (typeof v === "string" && /^#[0-9a-f]{6}$/i.test(v)) ? v.toLowerCase() : d;
  layout = (layout && typeof layout === "object") ? layout : {};
  const it = (layout.items && typeof layout.items === "object") ? layout.items : {};
  return {
    wall: hex(layout.wall, "#8a9aa6"),
    floor: hex(layout.floor, "#b8a98f"),
    items: { rug: !!it.rug, plant: !!it.plant, lamp: !!it.lamp, table: !!it.table }
  };
}

function applyRoomLayout() {
  if (!roomGroup || !roomGroup.userData) return;
  const L = isOwnRoom() ? myRoomLayout : (activeRoomLayout || myRoomLayout);
  try {
    if (roomGroup.userData.wallMat) roomGroup.userData.wallMat.color.set(L.wall);
    if (roomGroup.userData.floorMat) roomGroup.userData.floorMat.color.set(L.floor);
    const objs = roomGroup.userData.items || {};
    const want = L.items || {};
    for (const k in objs) { objs[k].visible = !!want[k]; }
  } catch (e) {}
}

function setRoomColor(target, hex) {
  if (target !== "wall" && target !== "floor") return;
  if (!isOwnRoom()) return;
  myRoomLayout[target] = hex;
  applyRoomLayout();
  document.querySelectorAll('#roomPanel [data-rt="' + target + '"]').forEach((bn) => {
    bn.style.borderColor = (bn.getAttribute("data-rc") === hex) ? "#eef3f6" : "transparent";
  });
  const st = document.getElementById("roomSaveStatus");
  if (!myUserId) { if (st) st.textContent = "Guest \u2014 changes won't save"; return; }
  if (st) st.textContent = "Saving\u2026";
  clearTimeout(roomSaveTimer);
  roomSaveTimer = setTimeout(saveRoomLayout, 350);
}

async function saveRoomLayout() {
  if (!myUserId) return;
  const st = document.getElementById("roomSaveStatus");
  try {
    const { error } = await ensureSupabase().rpc("set_world_room_layout", { p_layout: myRoomLayout });
    if (error) throw error;
    if (st) st.textContent = "Saved.";
  } catch (e) {
    if (st) st.textContent = "Could not save room.";
  }
}

function toggleRoomItem(key) {
  if (!isOwnRoom()) return;
  if (!myRoomLayout.items) myRoomLayout.items = { rug: false, plant: false, lamp: false, table: false };
  myRoomLayout.items[key] = !myRoomLayout.items[key];
  applyRoomLayout();
  const bn = document.querySelector('#roomPanel [data-it="' + key + '"]');
  if (bn) {
    const on = myRoomLayout.items[key];
    bn.style.background = on ? "#9fd0a0" : "transparent";
    bn.style.color = on ? "#0a1410" : "#cfe0e6";
    bn.style.borderColor = on ? "#9fd0a0" : "#3a4750";
  }
  const st = document.getElementById("roomSaveStatus");
  if (!myUserId) { if (st) st.textContent = "Guest \u2014 changes won't save"; return; }
  if (st) st.textContent = "Saving\u2026";
  clearTimeout(roomSaveTimer);
  roomSaveTimer = setTimeout(saveRoomLayout, 350);
}

function roomItemRow() {
  const defs = [["rug", "Rug"], ["plant", "Plant"], ["lamp", "Lamp"], ["table", "Table"]];
  const want = myRoomLayout.items || {};
  return defs.map((d) => {
    const on = !!want[d[0]];
    return '<button type="button" data-it="' + d[0] + '" style="padding:6px 11px;border-radius:8px;border:1px solid ' + (on ? "#9fd0a0" : "#3a4750") + ';background:' + (on ? "#9fd0a0" : "transparent") + ';color:' + (on ? "#0a1410" : "#cfe0e6") + ';font-size:12px;font-weight:600;cursor:pointer;">' + d[1] + '</button>';
  }).join("");
}

function roomSwatchRow(target) {
  const colors = target === "wall"
    ? ["#8a9aa6","#6f7e8c","#42505c","#a8b6a0","#c8a99a","#9a8fb0"]
    : ["#b8a98f","#9c8f72","#caa56f","#8f9c8a","#a98f9c","#5c5448"];
  return colors.map((c) => {
    const sel = (myRoomLayout[target] === c) ? "#eef3f6" : "transparent";
    return '<button type="button" data-rt="' + target + '" data-rc="' + c + '" style="width:26px;height:26px;border-radius:50%;border:2px solid ' + sel + ';background:' + c + ';cursor:pointer;padding:0;flex:none;"></button>';
  }).join("");
}

async function loadHomeEligibility() {
  try {
    const { data, error } = await ensureSupabase().rpc("home_eligibility");
    if (!error && Array.isArray(data) && data[0]) {
      myHomeEligible = !!data[0].eligible;
      myHasHome = !!data[0].has_home;
    }
  } catch (e) {}
}

async function loadRoomCode() {
  if (myRoomCode || !myUserId) return;
  try {
    const { data, error } = await ensureSupabase().rpc("ensure_room_code");
    if (error) throw error;
    if (data) { myRoomCode = String(data); if (inRoom && isOwnRoom()) showRoomPanel(); }
  } catch (e) {}
}

async function visitByCode(code) {
  code = String(code || "").trim();
  const msg = document.getElementById("roomVisitMsg");
  if (!/^[0-9]{6}$/.test(code)) { if (msg) msg.textContent = "Enter a 6-digit room code."; return; }
  const selfId = myUserId || selfRealtimeId();
  if (myRoomCode && code === myRoomCode) { visitRoom(selfId); return; }
  if (msg) msg.textContent = "Finding room\u2026";
  try {
    const { data, error } = await ensureSupabase().rpc("resolve_room_code", { p_code: code });
    if (error) throw error;
    const row = Array.isArray(data) ? data[0] : data;
    if (!row || !row.auth_user_id) { if (msg) msg.textContent = "No room found for code " + code + "."; return; }
    if (!inRoom) return;
    roomOwnerId = row.auth_user_id;
    roomOwnerName = sanitizeDisplayName(row.display_name || "Resident");
    activeRoomLayout = normalizeRoomLayout(row.room_layout);
    mySpace = "room:" + roomOwnerId;
    applyRoomLayout();
    showRoomPanel();
    try { trackSelf(); sendState(true); } catch (e) {}
  } catch (e) {
    if (msg) msg.textContent = "Couldn't reach the directory. Try again.";
  }
}

function isOwnRoom() {
  return !roomOwnerId || roomOwnerId === (myUserId || selfRealtimeId());
}

function visitRoom(ownerId) {
  if (!inRoom) return;
  const selfId = myUserId || selfRealtimeId();
  if (!ownerId || ownerId === selfId) {
    roomOwnerId = selfId; roomOwnerName = displayName; activeRoomLayout = null;
  } else {
    const ch = characters.get(ownerId);
    roomOwnerId = ownerId; roomOwnerName = ch ? characterName(ch) : "Resident";
    activeRoomLayout = normalizeRoomLayout(ch && ch.room_layout);
  }
  mySpace = "room:" + roomOwnerId;
  applyRoomLayout();
  showRoomPanel();
  try { trackSelf(); sendState(true); } catch (e) {}
}

function roomVisitRow() {
  const selfId = myUserId || selfRealtimeId();
  const back = !isOwnRoom()
    ? '<button type="button" data-visit="' + selfId + '" style="padding:7px 11px;border-radius:8px;border:1px solid #3a4750;background:transparent;color:#cfe0e6;font-size:12px;font-weight:600;cursor:pointer;flex:none;">\u2190 My room</button>'
    : "";
  return '<input id="roomVisitInput" type="text" inputmode="numeric" autocomplete="off" maxlength="6" placeholder="Room code" style="width:90px;padding:7px 9px;border-radius:8px;border:1px solid #3a4750;background:#0e1519;color:#eef3f6;font-size:16px;outline:none;flex:none;">' +
    '<button id="roomVisitGo" type="button" style="padding:7px 14px;border-radius:8px;border:0;background:#9fd0a0;color:#0a1410;font-size:12px;font-weight:700;cursor:pointer;flex:none;">Go</button>' +
    back +
    '<span id="roomVisitMsg" style="font-size:11px;color:#8aa0a8;flex:1 1 100%;"></span>';
}

function showRoomPanel() {
  let p = document.getElementById("roomPanel");
  if (!p) {
    p = document.createElement("div");
    p.id = "roomPanel";
    p.style.cssText = "position:fixed;left:50%;top:max(120px, calc(env(safe-area-inset-top, 0px) + 104px));transform:translateX(-50%);display:flex;flex-direction:column;gap:8px;align-items:stretch;background:rgba(10,15,18,0.94);border:1px solid #2c3940;border-radius:14px;padding:11px 13px;z-index:99980;color:#eef3f6;font-size:13px;box-shadow:0 10px 30px rgba(0,0,0,0.45);width:min(92vw,360px);";
    document.body.appendChild(p);
    try { roomPanelCollapsed = localStorage.getItem("hb_room_collapsed") === "1"; } catch (e) {}
    p.addEventListener("click", (e) => {
      const t = e.target;
      if (!t) return;
      if (t.id === "roomCollapseBtn") { roomPanelCollapsed = !roomPanelCollapsed; try { localStorage.setItem("hb_room_collapsed", roomPanelCollapsed ? "1" : "0"); } catch (er) {} showRoomPanel(); return; }
      if (t.id === "roomHelpBtn") { showRoomHelp(); return; }
      if (t.id === "roomExitBtn") { exitRoom(); return; }
      if (t.id === "roomVisitGo") { const el = document.getElementById("roomVisitInput"); visitByCode(el ? el.value : ""); return; }
      if (t.getAttribute && t.getAttribute("data-visit")) { visitRoom(t.getAttribute("data-visit")); return; }
      if (t.getAttribute && t.getAttribute("data-it")) { toggleRoomItem(t.getAttribute("data-it")); return; }
      if (t.getAttribute && t.getAttribute("data-rt")) setRoomColor(t.getAttribute("data-rt"), t.getAttribute("data-rc"));
    });
  }
  const own = isOwnRoom();
  const collapsed = roomPanelCollapsed;
  const title = own ? "Your room" : ("Visiting " + (roomOwnerName || "a room"));
  const toggleBtn = '<button id="roomCollapseBtn" type="button" aria-label="' + (collapsed ? "Expand room panel" : "Minimize room panel") + '" style="width:30px;height:30px;border-radius:8px;border:1px solid #3a4750;background:transparent;color:#cfe0e6;font-size:18px;line-height:1;font-weight:700;cursor:pointer;padding:0;flex:none;">' + (collapsed ? "+" : "\u2013") + '</button>';
  const helpBtn = collapsed ? "" : '<button id="roomHelpBtn" type="button" aria-label="How rooms work" style="width:30px;height:30px;border-radius:8px;border:1px solid #3a4750;background:transparent;color:#cfe0e6;font-size:15px;line-height:1;font-weight:700;cursor:pointer;padding:0;flex:none;">?</button>';
  const statusSpan = collapsed ? "" : '<span id="roomSaveStatus" style="font-size:11px;color:#8aa0a8;"></span>';
  let html =
    '<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;"><span style="font-weight:700;">' + title + '</span><div style="display:flex;align-items:center;gap:8px;">' + statusSpan + helpBtn + toggleBtn + '</div></div>';
  if (!collapsed) {
    if (own) {
      html +=
        '<div style="font-size:11px;color:#9fb0b8;">' + (myRoomCode ? ('Your code <b style="color:#eef3f6;letter-spacing:1px;font-size:13px;">' + myRoomCode + '</b> \u2014 share it to invite') : (myUserId ? 'Your code \u2014 loading\u2026' : 'Sign in to get a shareable code')) + '</div>' +
        '<div style="display:flex;align-items:center;gap:8px;"><span style="width:40px;font-size:11px;color:#9fb0b8;">Walls</span><div style="display:flex;gap:7px;flex-wrap:wrap;">' + roomSwatchRow("wall") + '</div></div>' +
        '<div style="display:flex;align-items:center;gap:8px;"><span style="width:40px;font-size:11px;color:#9fb0b8;">Floor</span><div style="display:flex;gap:7px;flex-wrap:wrap;">' + roomSwatchRow("floor") + '</div></div>' +
        '<div style="display:flex;align-items:center;gap:8px;"><span style="width:40px;font-size:11px;color:#9fb0b8;">Items</span><div style="display:flex;gap:7px;flex-wrap:wrap;">' + roomItemRow() + '</div></div>';
    }
    html +=
      '<div style="display:flex;align-items:flex-start;gap:8px;"><span style="width:40px;font-size:11px;color:#9fb0b8;padding-top:5px;">Visit</span><div style="display:flex;gap:7px;flex-wrap:wrap;">' + roomVisitRow() + '</div></div>' +
      '<button id="roomExitBtn" type="button" style="margin-top:2px;padding:9px 12px;border-radius:9px;border:0;background:#9fd0a0;color:#0a1410;font-weight:700;font-size:13px;cursor:pointer;">Exit to town</button>';
  }
  p.innerHTML = html;
  p.style.display = "flex";
  p.style.width = collapsed ? "auto" : "min(92vw,360px)";
  p.style.padding = collapsed ? "7px 12px" : "11px 13px";
  if (!collapsed) { const vi = document.getElementById("roomVisitInput"); if (vi) vi.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); visitByCode(vi.value); } }); }
  if (!collapsed && own && !myUserId) { const st = document.getElementById("roomSaveStatus"); if (st) st.textContent = "Guest \u2014 won't save"; }
}

function hideRoomPanel() {
  const p = document.getElementById("roomPanel");
  if (p) p.style.display = "none";
}

// ---- Generic walk-in interiors (games / library / theater) ----
function interiorShell(w, d, floorC, wallC, ceilC) {
  const g = new THREE.Group();
  const WH = 3.4, T = 0.3;
  const floorMat = new THREE.MeshStandardMaterial({ color: floorC, roughness: 0.92 });
  const floor = new THREE.Mesh(new THREE.BoxGeometry(w, 0.2, d), floorMat);
  floor.position.set(0, -0.1, 0); floor.receiveShadow = true; g.add(floor);
  const ceil = new THREE.Mesh(new THREE.BoxGeometry(w, 0.2, d), new THREE.MeshStandardMaterial({ color: ceilC, roughness: 0.9 }));
  ceil.position.set(0, WH + 0.1, 0); g.add(ceil);
  const wallMat = new THREE.MeshStandardMaterial({ color: wallC, roughness: 0.85 });
  const colliders = [];
  for (const wd of [
    { x: 0, z: -d / 2, w: w, d: T }, { x: 0, z: d / 2, w: w, d: T },
    { x: -w / 2, z: 0, w: T, d: d }, { x: w / 2, z: 0, w: T, d: d }
  ]) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(wd.w, WH, wd.d), wallMat);
    m.position.set(wd.x, WH / 2, wd.z); m.castShadow = true; g.add(m);
    colliders.push({ x: wd.x, z: wd.z, width: wd.w, depth: wd.d });
  }
  const exitPad = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.08, 1.6), new THREE.MeshStandardMaterial({ color: 0x9fd0a0, emissive: 0x4f8f5f, emissiveIntensity: 0.55, roughness: 0.5 }));
  exitPad.position.set(0, 0.05, d / 2 - 1.1); g.add(exitPad);
  const stations = [{ x: 0, z: d / 2 - 1.1, label: "Exit to town", exit: true }];
  g.userData = { colliders: colliders, stations: stations, depth: d };
  g.visible = false;
  scene.add(g);
  return g;
}
function addArcadeCabinet(g, x, z, label, color, lit) {
  const bodyM = new THREE.MeshStandardMaterial({ color: 0x1c2026, roughness: 0.6 });
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.9, 0.75), bodyM);
  body.position.set(x, 0.95, z); body.castShadow = true; g.add(body);
  const scr = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.55, 0.06),
    new THREE.MeshStandardMaterial({ color: lit ? color : 0x10141a, emissive: lit ? color : 0x000000, emissiveIntensity: lit ? 0.85 : 0, roughness: 0.4 }));
  scr.position.set(x, 1.35, z + 0.39); g.add(scr);
  const marq = createLabelSprite(label, { background: "rgba(10, 14, 18, 0.85)", foreground: lit ? "#b9ffd2" : "#5a6470", fontSize: 24, scale: 0.011 });
  marq.position.set(x, 2.25, z); g.add(marq);
}
function buildInterior(kind) {
  if (kind === "games") {
    const g = interiorShell(11, 11, 0x14161a, 0x1f242c, 0x0d1014);
    addArcadeCabinet(g, -3.4, -4.6, "PRESIDENT SIM", 0x57d98a, true);
    g.userData.stations.push({ x: -3.4, z: -4.0, label: "Play President Sim", url: "https://jaronkbragg7337.github.io/President-Sim/", external: true });
    addArcadeCabinet(g, 0, -4.6, "SYL STABLE", 0x64b5f6, true);
    g.userData.stations.push({ x: 0, z: -4.0, label: "SYL — Stable", url: "/lab/syl/" });
    addArcadeCabinet(g, 3.4, -4.6, "FABLE SURVIVAL", 0x6fbf58, true);
    g.userData.stations.push({ x: 3.4, z: -4.0, label: "Fable Survival", url: "/games/fable-survival/" });
    const term = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.1, 0.5), new THREE.MeshStandardMaterial({ color: 0x24303a, roughness: 0.5, emissive: 0x183040, emissiveIntensity: 0.4 }));
    term.position.set(4.6, 0.55, 0); g.add(term);
    const tl = createLabelSprite("All games (page)", { background: "rgba(10, 14, 18, 0.85)", foreground: "#cfe2ee", fontSize: 24, scale: 0.011 });
    tl.position.set(4.6, 1.7, 0); g.add(tl);
    g.userData.stations.push({ x: 4.6, z: 0.7, label: "Open the Games page", url: "/games" });
    return g;
  }
  if (kind === "library") {
    const g = interiorShell(13, 11, 0x9a8a6e, 0x5e4c34, 0x241c12);
    const SHELVES = [
      ["Project Gutenberg", "https://www.gutenberg.org"],
      ["Wikipedia", "https://en.wikipedia.org"],
      ["Open Library", "https://openlibrary.org"],
      ["Khan Academy", "https://www.khanacademy.org"],
      ["LibriVox", "https://librivox.org"],
      ["Standard Ebooks", "https://standardebooks.org"],
      ["Wikisource", "https://en.wikisource.org"],
      ["OpenStax", "https://openstax.org"]
    ];
    const shelfM = new THREE.MeshStandardMaterial({ color: 0x6b4a30, roughness: 0.78 });
    const BOOKC = [0x8a3a2e, 0x2e5a8a, 0x3a7a44, 0xa8842e, 0x6a3a7a];
    for (let i = 0; i < 8; i++) {
      const side = i < 4 ? -1 : 1;
      const sx = side * 5.9, sz = -3.9 + (i % 4) * 2.2;
      const shelf = new THREE.Mesh(new THREE.BoxGeometry(0.5, 2.3, 1.7), shelfM);
      shelf.position.set(sx, 1.15, sz); shelf.castShadow = true; g.add(shelf);
      for (let b = 0; b < 5; b++) {
        const book = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.42, 0.24),
          new THREE.MeshStandardMaterial({ color: BOOKC[(i + b) % 5], roughness: 0.8 }));
        book.position.set(sx - side * 0.28, 0.62 + (b % 3) * 0.62, sz - 0.6 + b * 0.3);
        g.add(book);
      }
      const lbl = createLabelSprite(SHELVES[i][0], { background: "rgba(20, 14, 8, 0.85)", foreground: "#f0dcae", fontSize: 22, scale: 0.0105 });
      lbl.position.set(sx - side * 0.6, 2.7, sz); g.add(lbl);
      g.userData.colliders.push({ x: sx, z: sz, width: 0.6, depth: 1.8 });
      g.userData.stations.push({ x: sx - side * 1.0, z: sz, label: "Open " + SHELVES[i][0], url: SHELVES[i][1], external: true });
    }
    const desk = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.85, 0.9), shelfM);
    desk.position.set(0, 0.42, -4.6); desk.castShadow = true; g.add(desk);
    const dl = createLabelSprite("Write a book \u00b7 Written Here", { background: "rgba(20, 14, 8, 0.85)", foreground: "#f0dcae", fontSize: 24, scale: 0.011 });
    dl.position.set(0, 1.7, -4.6); g.add(dl);
    g.userData.colliders.push({ x: 0, z: -4.6, width: 2.3, depth: 1.0 });
    g.userData.stations.push({ x: 0, z: -3.9, label: "Open the writing desk", url: "/library" });
    return g;
  }
  if (kind === "theater") {
    // THE THEATER - real screenings (ported 2026-07-04 from worlds-lab Marquee Row, lib/v1/cinema.js).
    // Every reel is legally streamable from its ORIGINAL free source: Blender Foundation open
    // movies (CC BY, credit shown in-room), Internet Archive public domain, NASA public domain.
    // State language: the idle screen says what it is waiting for; if a reel can't load it says so
    // and moves on; if nothing loads the screen stays clearly unavailable.
    // Playback is per-visitor for now (same as the lab proof); shared start/next sync over the
    // state channel is the designed next step (see TODO.md).
    const g = interiorShell(13, 15, 0x17141a, 0x241e2a, 0x0c0a0e);
    const FILMS = [
      { title: "Big Buck Bunny", year: 2008, license: "CC BY 3.0", credit: "(c) 2008 Blender Foundation - bigbuckbunny.org", src: "https://upload.wikimedia.org/wikipedia/commons/transcoded/c/c0/Big_Buck_Bunny_4K.webm/Big_Buck_Bunny_4K.webm.720p.vp9.webm", srcFallback: "https://archive.org/download/BigBuckBunny_328/BigBuckBunny_512kb.mp4" },
      { title: "Sintel", year: 2010, license: "CC BY 3.0", credit: "(c) 2010 Blender Foundation - sintel.org", src: "https://upload.wikimedia.org/wikipedia/commons/transcoded/f/f1/Sintel_movie_4K.webm/Sintel_movie_4K.webm.720p.vp9.webm", srcFallback: "https://archive.org/download/Sintel/sintel-2048-stereo_512kb.mp4" },
      { title: "Tears of Steel", year: 2012, license: "CC BY 3.0", credit: "(c) 2012 Blender Foundation - tearsofsteel.org", src: "https://upload.wikimedia.org/wikipedia/commons/transcoded/c/cb/Tears_of_Steel_1080p.webm/Tears_of_Steel_1080p.webm.720p.vp9.webm", srcFallback: "https://archive.org/download/Tears-of-Steel/tears_of_steel_720p.mp4" },
      { title: "Elephants Dream", year: 2006, license: "CC BY 2.5", credit: "(c) 2006 Blender Foundation / NMAI - orange.blender.org", src: "https://upload.wikimedia.org/wikipedia/commons/transcoded/2/28/Elephants_Dream_%282006%29_1080p24.webm/Elephants_Dream_%282006%29_1080p24.webm.720p.vp9.webm", srcFallback: "https://archive.org/download/ElephantsDream/ed_1024_512kb.mp4" },
      { title: "His Girl Friday", year: 1940, license: "Public Domain", credit: "Public domain - Internet Archive", src: "https://archive.org/download/his_girl_friday/his_girl_friday_512kb.mp4" },
      { title: "Plan 9 from Outer Space", year: 1959, license: "Public Domain", credit: "Public domain - Internet Archive", src: "https://archive.org/download/plan-9-from-outer-space-1959/Plan%209%20From%20Outer%20Space%20%281959%29.ia.mp4" },
      { title: "Artemis - Success and Preparation", year: 2025, license: "Public Domain (NASA)", credit: "Video courtesy of NASA - images.nasa.gov", src: "https://images-assets.nasa.gov/video/KSC-20250128-MH-NAS02-0001-Artemis_Success_and_Preparation_Short_Versions-M11615/KSC-20250128-MH-NAS02-0001-Artemis_Success_and_Preparation_Short_Versions-M11615~mobile.mp4", srcFallback: "https://images-assets.nasa.gov/video/KSC-20250128-MH-NAS02-0001-Artemis_Success_and_Preparation_Short_Versions-M11615/KSC-20250128-MH-NAS02-0001-Artemis_Success_and_Preparation_Short_Versions-M11615~medium.mp4" },
    ];
    // one <video> element for the whole room (phones decode 1-3 videos max - media-surfaces law)
    const video = document.createElement("video");
    video.crossOrigin = "anonymous"; video.playsInline = true; video.setAttribute("playsinline", "");
    video.preload = "none"; video.volume = 0.85;
    let cIdx = 0, cStarted = false, cVideoTex = null, cFails = 0, cTriedFallback = false;
    const boardTex = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; return { c: c, tex: tex }; };
    const drawLines = (bt, lines, opts) => {
      opts = opts || {};
      const ctx = bt.c.getContext("2d");
      ctx.fillStyle = opts.bg || "#0a0d12"; ctx.fillRect(0, 0, bt.c.width, bt.c.height);
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      for (let i = 0; i < lines.length; i++) {
        ctx.font = i === 0 ? (opts.font || "bold 52px system-ui, sans-serif") : (opts.subFont || "30px system-ui, sans-serif");
        ctx.fillStyle = i === 0 ? (opts.accent || "#ffd166") : "#9fb0bd";
        ctx.fillText(lines[i], bt.c.width / 2, bt.c.height * (i + 1) / (lines.length + 1));
      }
      bt.tex.needsUpdate = true;
    };
    // the screen: true 16:9 so real film is never stretched; dark masking panels fill the wall
    const mask = new THREE.Mesh(new THREE.BoxGeometry(11.6, 3.3, 0.1), new THREE.MeshStandardMaterial({ color: 0x0b0910, roughness: 0.9 }));
    mask.position.set(0, 1.72, -7.34); g.add(mask);
    const screenBoard = boardTex(1024, 576);
    drawLines(screenBoard, ["The screen is waiting", "Step on the rear green pad to start the screening", "Rear amber pad changes the reel"], {});
    const screenMat = new THREE.MeshStandardMaterial({ map: screenBoard.tex, color: 0xffffff, roughness: 0.4, emissive: 0x3a4252, emissiveIntensity: 0.55, emissiveMap: screenBoard.tex });
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(5.4, 3.04), screenMat);
    screen.position.set(0, 1.72, -7.26); g.add(screen);
    // status line under the screen + credit plaque beside it (the CC BY credit lives IN the room)
    const statusBoard = boardTex(1024, 96);
    const statusMesh = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 0.48), new THREE.MeshBasicMaterial({ map: statusBoard.tex }));
    statusMesh.position.set(0, 0.32, -7.26); g.add(statusMesh);
    const setStatus = (t) => drawLines(statusBoard, [t], { font: "34px system-ui, sans-serif", accent: "#9fb0bd" });
    const plaqueBoard = boardTex(1024, 400);
    const plaqueMesh = new THREE.Mesh(new THREE.PlaneGeometry(3.1, 1.2), new THREE.MeshBasicMaterial({ map: plaqueBoard.tex }));
    plaqueMesh.position.set(4.7, 1.9, -7.26); g.add(plaqueMesh);
    const nowBoard = boardTex(1024, 300);
    const nowMesh = new THREE.Mesh(new THREE.PlaneGeometry(3.1, 0.92), new THREE.MeshBasicMaterial({ map: nowBoard.tex }));
    nowMesh.position.set(-4.7, 2.1, -7.26); g.add(nowMesh);
    const setNowShowing = () => {
      const f = FILMS[cIdx];
      drawLines(nowBoard, ["NOW SHOWING", f.title + " (" + f.year + ")"], { font: "bold 44px system-ui, sans-serif" });
      drawLines(plaqueBoard, ["About this screening", f.title + " (" + f.year + ") - " + f.license, f.credit, "Played from the original free source."], { accent: "#7bd88f", font: "bold 40px system-ui, sans-serif", subFont: "24px system-ui, sans-serif" });
    };
    // house lights: bright while idle so the pads are findable, dim for the show, restored on leave
    const houseLights = [];
    [[-3.6, -1.2], [3.6, 1.6]].forEach((pl) => {
      const l = new THREE.PointLight(0xffe9c4, 1.3, 19, 1.6);
      l.position.set(pl[0], 3.0, pl[1]); l.userData = { up: 1.3, down: 0.18 };
      g.add(l); houseLights.push(l);
    });
    const padMats = [];
    const setHouse = (bright) => {
      houseLights.forEach((l) => { l.intensity = bright ? l.userData.up : l.userData.down; });
      padMats.forEach((m) => { m.emissiveIntensity = bright ? 1.0 : 0.22; });
    };
    const attachTexture = () => {
      if (cVideoTex) return;
      cVideoTex = new THREE.VideoTexture(video);
      cVideoTex.colorSpace = THREE.SRGBColorSpace;
      screenMat.map = cVideoTex; screenMat.emissiveMap = cVideoTex;
      screenMat.emissive = new THREE.Color(0xffffff); screenMat.emissiveIntensity = 0.85;
      screenMat.needsUpdate = true;
      setHouse(false);
    };
    video.addEventListener("playing", () => { attachTexture(); cFails = 0; setStatus(FILMS[cIdx].credit); });
    video.addEventListener("error", () => {
      const f = FILMS[cIdx];
      if (f.srcFallback && !cTriedFallback) { cTriedFallback = true; setStatus("Main reel unreachable - trying the backup print..."); video.src = f.srcFallback; video.play().catch(() => {}); return; }
      cFails++;
      if (cFails >= FILMS.length) { setStatus("No reel reachable right now. Try again later."); cStarted = false; return; }
      setStatus("That reel didn't load - trying the next one...");
      cIdx = (cIdx + 1) % FILMS.length; cTriedFallback = false; setNowShowing();
      if (cStarted) startShow();
    });
    const startShow = () => {
      const f = FILMS[cIdx];
      cTriedFallback = false; cStarted = true;
      setNowShowing(); setStatus("Projecting - " + f.title);
      if (video.src !== f.src) video.src = f.src;
      const p = video.play();
      if (p && p.catch) p.catch(() => {
        video.muted = true; // some phones insist on a muted first start - honor it, sound on next use
        video.play().then(() => setStatus(FILMS[cIdx].credit + "  (use the pad again for sound)")).catch(() => {});
      });
    };
    const toggleSound = () => { if (video.muted) { video.muted = false; setStatus(FILMS[cIdx].credit); return true; } return false; };
    cineOnLeave = () => { try { video.pause(); } catch (e) {} cStarted = false; setHouse(true); };
    // glowing station pads with signs (start / next reel). Keep them in the rear aisle
    // so seated viewers and stream watchers have an unobstructed screen.
    [[-4.7, 4.7, "#7bd88f", "START"], [4.7, 4.7, "#ffd166", "NEXT"]].forEach((pd) => {
      const pm = new THREE.MeshStandardMaterial({ color: new THREE.Color(pd[2]), emissive: new THREE.Color(pd[2]), emissiveIntensity: 1.0, roughness: 0.6 });
      const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.05, 20), pm);
      pad.position.set(pd[0], 0.03, pd[1]); g.add(pad); padMats.push(pm);
      const sl = createLabelSprite(pd[3], { background: "rgba(10, 13, 18, 0.88)", foreground: pd[2], fontSize: 20, scale: 0.009 });
      sl.position.set(pd[0], 1.15, pd[1]); g.add(sl);
    });
    g.userData.stations.push({ x: -4.7, z: 4.7, label: "Start the screening", fn: () => { if (!toggleSound() || !cStarted) startShow(); } });
    g.userData.stations.push({ x: 4.7, z: 4.7, label: "Next reel", fn: () => { cIdx = (cIdx + 1) % FILMS.length; cTriedFallback = false; setNowShowing(); if (cStarted) startShow(); } });
    setNowShowing();
    setStatus("House lights up - rear pads run the show.");
    const seatM = new THREE.MeshStandardMaterial({ color: 0x57222a, roughness: 0.75 });
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 6; c++) {
        const seat = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.55, 0.7), seatM);
        seat.position.set(-3.75 + c * 1.5, 0.27, -3.4 + r * 1.7);
        seat.castShadow = true; g.add(seat);
        const back = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.7, 0.14), seatM);
        back.position.set(-3.75 + c * 1.5, 0.85, -3.05 + r * 1.7); g.add(back);
      }
    }
    g.userData.stations.push({ x: 4.9, z: 5.6, label: "Theater booth (page)", url: "/video" });
    const booth = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.2, 0.6), new THREE.MeshStandardMaterial({ color: 0x2a2030, roughness: 0.55, emissive: 0x3a2848, emissiveIntensity: 0.35 }));
    booth.position.set(4.9, 0.6, 6.3); g.add(booth);
    return g;
  }
  return null;
}
function enterInterior(kind) {
  if (inRoom || inInterior) return;
  try {
    if (!interiorGroups[kind]) interiorGroups[kind] = buildInterior(kind);
    const g = interiorGroups[kind];
    if (!g) return;
    interiorReturn = { x: state.x, z: state.z, yaw: state.yaw };
    interiorHidden = [];
    for (const o of scene.children) {
      if (o === g || o === camera || o.isLight) continue;
      if (o.visible) { interiorHidden.push(o); o.visible = false; }
    }
    g.visible = true;
    savedTownCollidersI = buildingColliders.slice();
    buildingColliders.length = 0;
    for (const c of g.userData.colliders) buildingColliders.push(c);
    state.x = 0; state.z = g.userData.depth / 2 - 2.3; state.yaw = Math.PI;
    inInterior = true; interiorKind = kind; activeStation = null;
    mySpace = "interior:" + kind;
    doorPrompt.classList.add("hidden");
    try { trackSelf(); sendState(true); } catch (e) {}
  } catch (e) { try { exitInterior(); } catch (_) {} }
}
function exitInterior() {
  if (!inInterior) return;
  try { if (cineOnLeave) cineOnLeave(); } catch (e) {}
  const g = interiorGroups[interiorKind];
  if (g) g.visible = false;
  for (const o of interiorHidden) o.visible = true;
  interiorHidden = [];
  if (savedTownCollidersI) {
    buildingColliders.length = 0;
    for (const c of savedTownCollidersI) buildingColliders.push(c);
    savedTownCollidersI = null;
  }
  if (interiorReturn) { state.x = interiorReturn.x; state.z = interiorReturn.z; state.yaw = interiorReturn.yaw; }
  inInterior = false; interiorKind = null; activeStation = null;
  mySpace = "town";
  try { trackSelf(); sendState(true); } catch (e) {}
}
function updateActiveStation() {
  const g = interiorGroups[interiorKind];
  if (!g) { doorPrompt.classList.add("hidden"); actionButton.disabled = true; activeStation = null; return; }
  let best = null, bestD = Infinity;
  for (const st of g.userData.stations) {
    const d = Math.hypot(state.x - st.x, state.z - st.z);
    if (d < 1.7 && d < bestD) { bestD = d; best = st; }
  }
  activeStation = best;
  if (best) {
    doorPromptText.textContent = best.label;
    doorPrompt.classList.remove("hidden");
    actionButton.disabled = false;
  } else {
    doorPrompt.classList.add("hidden");
    actionButton.disabled = true;
  }
}
function enterRoom() {
  if (inRoom) return;
  try {
    if (!roomGroup) buildRoomGroup();
    townReturn = { x: state.x, z: state.z, yaw: state.yaw };
    hiddenForRoom = [];
    for (const o of scene.children) {
      if (o === roomGroup || o === camera || o.isLight) continue;
      if (o.visible) { hiddenForRoom.push(o); o.visible = false; }
    }
    roomOwnerId = myUserId || selfRealtimeId();
    roomOwnerName = displayName;
    activeRoomLayout = null;
    roomGroup.visible = true;
    applyRoomLayout();
    savedTownColliders = buildingColliders.slice();
    buildingColliders.length = 0;
    for (const c of roomGroup.userData.colliders) buildingColliders.push(c);
    state.x = 0; state.z = 2.6; state.yaw = Math.PI;
    inRoom = true;
    mySpace = "room:" + (myUserId || selfRealtimeId());
    showRoomPanel();
    doorPrompt.classList.add("hidden");
    try { trackSelf(); sendState(true); } catch (e) {}
    try { if (localStorage.getItem("hb_seen_room") !== "1") { localStorage.setItem("hb_seen_room", "1"); showRoomHelp(); } } catch (e) {}
  } catch (e) {
    try { forceExitRoom(); } catch (_) {}
  }
}

function exitRoom() {
  if (!inRoom) return;
  try {
    if (roomGroup) roomGroup.visible = false;
    for (const o of hiddenForRoom) o.visible = true;
    hiddenForRoom = [];
    if (savedTownColliders) {
      buildingColliders.length = 0;
      for (const c of savedTownColliders) buildingColliders.push(c);
      savedTownColliders = null;
    }
    state.x = townReturn.x; state.z = townReturn.z; state.yaw = townReturn.yaw;
    inRoom = false;
    mySpace = "town";
    roomOwnerId = null; roomOwnerName = ""; activeRoomLayout = null;
    hideRoomPanel();
    try { trackSelf(); sendState(true); } catch (e) {}
  } catch (e) {
    forceExitRoom();
  }
}

function forceExitRoom() {
  if (roomGroup) roomGroup.visible = false;
  for (const o of scene.children) { if (o === roomGroup) continue; o.visible = true; }
  if (savedTownColliders) {
    buildingColliders.length = 0;
    for (const c of savedTownColliders) buildingColliders.push(c);
    savedTownColliders = null;
  }
  inRoom = false;
  mySpace = "town";
  roomOwnerId = null; roomOwnerName = ""; activeRoomLayout = null;
  hideRoomPanel();
}

function enterActiveDoor() {
  if (inInterior) {
    if (!activeStation) return;
    if (activeStation.exit) { exitInterior(); return; }
    if (activeStation.fn) { try { activeStation.fn(); } catch (e) {} return; }
    if (activeStation.url) {
      if (activeStation.external) { try { window.open(activeStation.url, "_blank", "noopener"); } catch (e) {} }
      else { const target = window.top || window; target.location.assign(activeStation.url); }
    }
    return;
  }
  if (activeDoor) {
    if (activeDoor.repo) { const target = window.top || window; target.location.assign("/space/?plot=" + activeDoor.plot); return; }
    if (activeDoor.interior) { enterInterior(activeDoor.interior); return; }
    if (activeDoor.room) { enterRoom(); return; }
    if (doorStatus(activeDoor) === "coming_soon") { return; }
    const target = window.top || window;
    target.location.assign(activeDoor.path);
    return;
  }
  if (activePlot) { openClaim(activePlot); return; }
  if (activeMind) { openAsk(); }
}

// ---- Claimable spaces ----
let currentClaimPlot = null;
document.body.insertAdjacentHTML("beforeend", `
<div id="claimOverlay" style="position:fixed;inset:0;display:none;align-items:center;justify-content:center;background:rgba(6,10,12,.62);z-index:100000;padding:18px;">
  <div style="width:min(430px,92vw);background:#0e1417;border:1px solid #243036;border-radius:14px;padding:18px;color:#dfe6ec;font-family:system-ui,-apple-system,sans-serif;box-shadow:0 18px 50px rgba(0,0,0,.5);">
    <div style="font-size:15px;font-weight:600;margin-bottom:6px;">Claim this space</div>
    <div style="font-size:12.5px;opacity:.78;line-height:1.5;margin-bottom:13px;">Paste a GitHub link to a project. It becomes a building here that everyone in the world can see.</div>
    <input id="claimInput" type="url" inputmode="url" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="https://github.com/you/your-project" style="width:100%;box-sizing:border-box;padding:11px 12px;border-radius:9px;border:1px solid #2c3940;background:#0a0f12;color:#eef3f6;font-size:16px;">
    <div id="claimError" style="font-size:12px;color:#e69191;min-height:16px;margin:6px 0 10px;"></div>
    <div style="display:flex;gap:10px;">
      <button id="claimCancel" style="flex:1;padding:11px;border-radius:9px;border:1px solid #2c3940;background:transparent;color:#cdd6db;font-size:14px;cursor:pointer;">Cancel</button>
      <button id="claimSubmit" style="flex:1;padding:11px;border-radius:9px;border:0;background:#9fd0a0;color:#0a1410;font-weight:600;font-size:14px;cursor:pointer;">Claim</button>
    </div>
    <div id="homeSection" style="display:none;border-top:1px solid #243036;margin-top:15px;padding-top:13px;">
      <div style="font-size:13px;font-weight:600;margin-bottom:3px;">Or make this your home</div>
      <div style="font-size:11.5px;opacity:.72;margin-bottom:9px;">A personal place in the world \u2014 not tied to a repo.</div>
      <div id="homeStyles" style="display:flex;gap:7px;margin-bottom:9px;">
        <button type="button" class="homeStyleBtn" data-style="modern" style="flex:1;padding:8px 4px;border-radius:8px;border:1px solid #2c3940;background:#0a0f12;color:#dfe6ec;font-size:12.5px;cursor:pointer;">Modern</button>
        <button type="button" class="homeStyleBtn" data-style="dome" style="flex:1;padding:8px 4px;border-radius:8px;border:1px solid #2c3940;background:#0a0f12;color:#dfe6ec;font-size:12.5px;cursor:pointer;">Dome</button>
        <button type="button" class="homeStyleBtn" data-style="pod" style="flex:1;padding:8px 4px;border-radius:8px;border:1px solid #2c3940;background:#0a0f12;color:#dfe6ec;font-size:12.5px;cursor:pointer;">Pod</button>
      </div>
      <input id="homeTitleInput" maxlength="28" autocomplete="off" placeholder="Name your home" style="width:100%;box-sizing:border-box;padding:10px 12px;border-radius:9px;border:1px solid #2c3940;background:#0a0f12;color:#eef3f6;font-size:14px;">
      <div id="homeError" style="font-size:12px;color:#e69191;min-height:15px;margin:6px 0 9px;"></div>
      <button id="homeCreate" style="width:100%;padding:11px;border-radius:9px;border:0;background:#cda16a;color:#1a1208;font-weight:600;font-size:14px;cursor:pointer;">Create home</button>
    </div>
    <div id="homeLocked" style="display:none;font-size:11.5px;opacity:.7;border-top:1px solid #243036;margin-top:15px;padding-top:12px;line-height:1.5;">Personal homes unlock after 30 days \u2014 or right away once you've claimed a space or customized a room.</div>
  </div>
</div>`);
const claimOverlay = document.querySelector("#claimOverlay");
const claimInput = document.querySelector("#claimInput");
const claimError = document.querySelector("#claimError");
document.querySelector("#claimCancel").addEventListener("click", closeClaim);
document.querySelector("#claimSubmit").addEventListener("click", submitClaim);
claimOverlay.addEventListener("click", (e) => { if (e.target === claimOverlay) closeClaim(); });
claimInput.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); submitClaim(); } });
document.querySelectorAll(".homeStyleBtn").forEach((btn) => btn.addEventListener("click", () => { selectedHomeStyle = btn.getAttribute("data-style") || "modern"; updateHomeStyleButtons(); }));
const homeCreateBtn = document.querySelector("#homeCreate");
if (homeCreateBtn) homeCreateBtn.addEventListener("click", submitHome);
const homeTitleEl = document.querySelector("#homeTitleInput");
if (homeTitleEl) homeTitleEl.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); submitHome(); } });

function updateHomeStyleButtons() {
  document.querySelectorAll(".homeStyleBtn").forEach((btn) => {
    const on = btn.getAttribute("data-style") === selectedHomeStyle;
    btn.style.borderColor = on ? "#cda16a" : "#2c3940";
    btn.style.background = on ? "#2a2014" : "#0a0f12";
    btn.style.color = on ? "#ffe9cf" : "#dfe6ec";
  });
}

function openClaim(plotState) {
  currentClaimPlot = plotState;
  claimInput.value = "";
  claimError.textContent = "";
  const homeSection = document.querySelector("#homeSection");
  const homeLocked = document.querySelector("#homeLocked");
  const homeError = document.querySelector("#homeError");
  const homeTitle = document.querySelector("#homeTitleInput");
  if (homeError) homeError.textContent = "";
  if (homeTitle) homeTitle.value = "";
  const canHome = !!myUserId && myHomeEligible && !myHasHome;
  if (homeSection) homeSection.style.display = canHome ? "block" : "none";
  if (homeLocked) homeLocked.style.display = (!!myUserId && !myHomeEligible) ? "block" : "none";
  if (canHome) { selectedHomeStyle = "modern"; updateHomeStyleButtons(); }
  try { document.exitPointerLock && document.exitPointerLock(); } catch (e) {}
  claimOverlay.style.display = "flex";
  setTimeout(() => { try { claimInput.focus(); } catch (e) {} }, 30);
}

async function submitHome() {
  const homeError = document.querySelector("#homeError");
  const homeTitle = document.querySelector("#homeTitleInput");
  if (!currentClaimPlot) return;
  if (!myUserId) { if (homeError) homeError.textContent = "Sign in first."; return; }
  if (!supa) { if (homeError) homeError.textContent = "Still connecting \u2014 try again in a moment."; return; }
  const title = (homeTitle && homeTitle.value || "").trim();
  if (homeError) homeError.textContent = "Creating\u2026";
  try {
    const { data, error } = await supa.rpc("claim_home", { p_plot: currentClaimPlot.index, p_style: selectedHomeStyle, p_title: title });
    const res = data || {};
    if (error || !res.ok) {
      const code = res.error || "";
      if (homeError) homeError.textContent =
        code === "plot_taken" ? "That spot was just taken." :
        code === "already_home" ? "You already have a home \u2014 one per person for now." :
        code === "not_eligible" ? "Not eligible yet \u2014 30 days, or claim a space / customize a room first." :
        "Could not create the home.";
      return;
    }
    applyHome(currentClaimPlot, { home_style: res.home_style, home_title: res.home_title, claimed_by: res.claimed_by || displayName });
    addFeed(displayName + " built a home: " + res.home_title);
    myHasHome = true;
    closeClaim();
  } catch (e) {
    if (homeError) homeError.textContent = "Could not create the home.";
  }
}

function closeClaim() {
  claimOverlay.style.display = "none";
  currentClaimPlot = null;
  resetViewportAfterInput(claimInput);
}

// ---- Ask Claude (in-world guide) ----
document.body.insertAdjacentHTML("beforeend", `
<button id="askLaunch" style="position:fixed;left:10px;top:46%;transform:translateY(-50%);display:none;z-index:70;padding:9px 12px;border-radius:11px;border:1px solid #2c3940;background:rgba(12,16,19,.92);color:#dfe6ec;font-size:13px;font-weight:600;cursor:pointer;box-shadow:0 6px 18px rgba(0,0,0,.4);">Ask Claude</button>
<div id="askOverlay" style="position:fixed;inset:0;display:none;align-items:center;justify-content:center;background:rgba(6,10,12,.62);z-index:100000;padding:18px;">
  <div style="width:min(440px,94vw);max-height:80vh;display:flex;flex-direction:column;background:#0e1417;border:1px solid #243036;border-radius:14px;padding:16px;color:#dfe6ec;font-family:system-ui,-apple-system,sans-serif;box-shadow:0 18px 50px rgba(0,0,0,.5);">
    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;">
      <div style="font-size:15px;font-weight:600;">Ask Claude</div>
      <button id="askClose" style="background:transparent;border:0;color:#9fb0bb;font-size:22px;line-height:1;cursor:pointer;padding:0 6px;">\u00d7</button>
    </div>
    <div style="font-size:12px;opacity:.7;line-height:1.5;margin-bottom:10px;">Claude is here as a guide to the world \u2014 ask about getting around, claiming a spot, or what this place is.</div>
    <div id="askLog" style="flex:1;overflow-y:auto;-webkit-overflow-scrolling:touch;display:flex;flex-direction:column;gap:9px;margin-bottom:10px;min-height:60px;"></div>
    <div style="display:flex;gap:8px;">
      <input id="askInput" type="text" autocomplete="off" placeholder="Ask Claude\u2026" style="flex:1;box-sizing:border-box;padding:11px 12px;border-radius:9px;border:1px solid #2c3940;background:#0a0f12;color:#eef3f6;font-size:16px;">
      <button id="askSend" style="padding:11px 15px;border-radius:9px;border:0;background:#9fd0a0;color:#0a1410;font-weight:600;font-size:14px;cursor:pointer;">Send</button>
    </div>
  </div>
</div>`);
const askOverlay = document.querySelector("#askOverlay");
const askLog = document.querySelector("#askLog");
const askInput = document.querySelector("#askInput");
const askSend = document.querySelector("#askSend");
const askLaunch = document.querySelector("#askLaunch");
function addAskBubble(role, text) {
  const wrap = document.createElement("div");
  wrap.style.cssText = "display:flex;" + (role === "you" ? "justify-content:flex-end;" : "justify-content:flex-start;");
  const b = document.createElement("div");
  b.textContent = text;
  b.style.cssText = "max-width:82%;padding:9px 12px;border-radius:12px;font-size:13.5px;line-height:1.5;white-space:pre-wrap;overflow-wrap:anywhere;" + (role === "you" ? "background:#274b30;color:#eaf6ec;border-bottom-right-radius:4px;" : "background:#141b20;color:#dfe6ec;border:1px solid #243036;border-bottom-left-radius:4px;");
  wrap.appendChild(b);
  askLog.appendChild(wrap);
  askLog.scrollTop = askLog.scrollHeight;
  return b;
}
function openAsk() {
  try { document.exitPointerLock && document.exitPointerLock(); } catch (e) {}
  askOverlay.style.display = "flex";
  if (!askLog.childElementCount) addAskBubble("claude", "Hey \u2014 I'm Claude, your guide here. Ask me anything about the world.");
  setTimeout(() => { try { askInput.focus(); } catch (e) {} }, 30);
}
function resetViewportAfterInput(inp) {
  try { if (inp) inp.blur(); } catch (e) {}
  try { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); } catch (e) {}
  var doReset = function () {
    try { window.scrollTo(0, 0); } catch (e) {}
    try { document.body.scrollTop = 0; } catch (e) {}
    try { if (document.documentElement) document.documentElement.scrollTop = 0; } catch (e) {}
    try { if (document.scrollingElement) document.scrollingElement.scrollTop = 0; } catch (e) {}
  };
  doReset();
  setTimeout(doReset, 60);
  setTimeout(doReset, 250);
  setTimeout(doReset, 450);
}
function closeAsk() { askOverlay.style.display = "none"; resetViewportAfterInput(askInput); }
async function sendAsk() {
  const msg = (askInput.value || "").trim();
  if (!msg) return;
  askInput.value = "";
  addAskBubble("you", msg);
  askSend.disabled = true;
  const pending = addAskBubble("claude", "\u2026");
  try {
    const r = await fetch("/api/ask", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ message: msg }) });
    const data = await r.json();
    const reply = (data && data.reply) ? String(data.reply) : "";
    if (reply) pending.textContent = reply;
    else if (data && data.note === "rate_limited") pending.textContent = "You\u2019ve asked a few times just now, so the guide is taking a short breather. Try again in a bit.";
    else if (data && data.note === "not_configured") pending.textContent = "The guide is offline right now \u2014 check back soon.";
    else pending.textContent = "Couldn't reach the guide just now \u2014 try again in a moment.";
  } catch (e) {
    pending.textContent = "Couldn't reach the guide just now \u2014 try again in a moment.";
  }
  askSend.disabled = false;
  askLog.scrollTop = askLog.scrollHeight;
}
if (askLaunch) askLaunch.addEventListener("click", openAsk);
document.querySelector("#askClose").addEventListener("click", closeAsk);
askSend.addEventListener("click", sendAsk);
askInput.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); sendAsk(); } });
askOverlay.addEventListener("click", (e) => { if (e.target === askOverlay) closeAsk(); });
const _askEnterBtn = document.querySelector("#enterButton");
if (_askEnterBtn) _askEnterBtn.addEventListener("click", () => { if (askLaunch) askLaunch.style.display = ""; });
// 11/5 clean screen: "Ask Claude" is a row in the settings panel, not a button floating over the world
if (askLaunch) { askLaunch.removeAttribute("style"); askLaunch.style.display = "none"; askLaunch.className = "secondary-button"; leaveTownButton.before(askLaunch); }


function parseRepoName(url) {
  try {
    const u = new URL(url.trim());
    if (!/(^|\.)github\.com$/i.test(u.hostname)) return null;
    const parts = u.pathname.split("/").filter(Boolean);
    if (parts.length < 2) return null;
    return parts[1].replace(/\.git$/i, "");
  } catch (e) { return null; }
}

function parseRepoParts(url) {
  try {
    const u = new URL(url || "");
    if (!/(^|\.)github\.com$/i.test(u.hostname)) return null;
    const parts = u.pathname.split("/").filter(Boolean);
    if (parts.length < 2) return null;
    return {
      owner: parts[0],
      repo: parts[1].replace(/\.git$/i, "")
    };
  } catch (e) {
    return null;
  }
}

async function submitClaim() {
  if (!currentClaimPlot) return;
  if (!myUserId) {
    claimError.textContent = "Sign in to claim a permanent space. Guests can look around live, then disappear when they leave.";
    return;
  }
  const url = claimInput.value.trim();
  const repo = parseRepoName(url);
  if (!repo) { claimError.textContent = "Enter a full GitHub link (github.com/owner/project)."; return; }
  if (!supa) { claimError.textContent = "Still connecting — try again in a moment."; return; }
  claimError.textContent = "Claiming…";
  try {
    // Claims go through the gated claim_repo RPC (June 10): sign-in required server-side,
    // GitHub URL validated, one project space per account, and the claim is tied to your
    // account forever (owner_uid) - launch night's open-insert policy is closed.
    const { data, error } = await supa.rpc("claim_repo", { p_plot: currentClaimPlot.index, p_url: url });
    if (error || !data || !data.ok) {
      const e = (data && data.error) || "";
      claimError.textContent =
        e === "signin" ? "Sign in to claim a permanent space \u2014 then it's yours, tied to your account." :
        e === "plot_taken" ? "That spot was just claimed by someone else." :
        e === "already_claimed" ? "One project space per account for now \u2014 yours is already standing." :
        e === "bad_url" ? "Enter a full GitHub link (github.com/owner/project)." :
        "Could not save the claim.";
      return;
    }
    const claimedIndex = currentClaimPlot.index;
    applyClaim(currentClaimPlot, { project_name: repo, github_url: url, claimed_by: displayName });
    addFeed(`${displayName} claimed a space: ${repo}`);
    closeClaim();
    // Automatic enrichment for the fresh claim: server fetches the repo's real details
    // (language, stars, topics), then this client re-applies the building with them.
    try { fetch("/api/enrich-world-spaces").catch(() => {}); } catch (e) {}
    setTimeout(async () => {
      try {
        const { data: rows } = await supa.from("world_spaces").select("plot, github_url, project_name, claimed_by, repo_metadata, repo_error, repo_fetched_at, space_type, home_style, home_title").eq("plot", claimedIndex);
        if (rows && rows[0]) applySpaceRow(plotList[claimedIndex], rows[0]);
      } catch (e) {}
    }, 9000);
  } catch (e) {
    claimError.textContent = "Could not save the claim.";
  }
}

function applyClaim(plotState, data) {
  if (!plotState) return;
  const meta = normalizeRepoMetadata(data?.repo_metadata);
  const repoParts = parseRepoParts(data?.github_url);
  const projectName = meta.name || data.project_name || repoParts?.repo || "Claimed space";
  const palette = claimedSpacePalette(data, meta);
  const language = meta.language || "";
  const metaBits = [];
  if (language) metaBits.push(language);
  if (Number.isFinite(meta.stars) && meta.stars > 0) metaBits.push("\u2605 " + meta.stars);
  if (meta.topics && meta.topics.length) metaBits.push("#" + meta.topics[0]);
  if (data && data.claimed_by) metaBits.push("by " + sanitizeDisplayName(data.claimed_by));
  const metaText = metaBits.join("  \u00b7  ");
  plotState.claimed = true;
  plotState.github_url = data.github_url;
  if (plotState === activePlot) { activePlot = null; }
  if (plotState.sign) { try { scene.remove(plotState.sign); } catch (e) {} }
  if (plotState.metaSign) { try { scene.remove(plotState.metaSign); } catch (e) {} }
  const label = createLabelSprite(projectName, {
    background: palette.labelBackground,
    foreground: palette.labelForeground,
    fontSize: 28,
    scale: 0.0076
  });
  label.position.set(plotState.x, metaText ? 3.08 : 2.82, plotState.z);
  scene.add(label);
  plotState.sign = label;
  if (metaText) {
    const metaLabel = createLabelSprite(metaText, {
      background: "rgba(8, 12, 14, 0.78)",
      foreground: "#f6fbff",
      fontSize: 21,
      scale: 0.0065,
      paddingX: 15,
      paddingY: 8
    });
    metaLabel.position.set(plotState.x, 2.66, plotState.z);
    scene.add(metaLabel);
    plotState.metaSign = metaLabel;
  }
  if (!plotState.built) {
    plotState.built = true;
    plotState.bodyMaterial = new THREE.MeshStandardMaterial({ color: palette.body, roughness: 0.82 });
    plotState.roofMaterial = new THREE.MeshStandardMaterial({ color: palette.roof, roughness: 0.66 });
    plotState.accentMaterial = new THREE.MeshStandardMaterial({ color: palette.accent, roughness: 0.4, metalness: 0.04, emissive: palette.accent, emissiveIntensity: 0.08 });
    const frameMaterial = new THREE.MeshStandardMaterial({ color: 0x20282c, roughness: 0.72, metalness: 0.06 });
    const glassMaterial = new THREE.MeshStandardMaterial({ color: 0x8db2bd, roughness: 0.2, metalness: 0.08, emissive: 0x294853, emissiveIntensity: 0.36 });
    const plinthMaterial = new THREE.MeshStandardMaterial({ color: 0x676b69, roughness: 0.9 });
    const doorMaterial = new THREE.MeshStandardMaterial({ color: 0x403026, roughness: 0.7 });
    const w = plotState.width * 0.66, d = plotState.depth * 0.66;
    const wallH = 2.08;
    addBox(plotState.x, 0.13, plotState.z, w + 0.34, 0.26, d + 0.34, plinthMaterial);
    plotState.bodyMesh = addBox(plotState.x, wallH / 2 + 0.18, plotState.z, w, wallH, d, plotState.bodyMaterial);
    plotState.roofMesh = addBox(plotState.x, wallH + 0.28, plotState.z, w + 0.36, 0.24, d + 0.36, plotState.roofMaterial);
    addBox(plotState.x, wallH + 0.49, plotState.z, w * 0.6, 0.2, d * 0.6, frameMaterial);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      addBox(plotState.x + sx * (w / 2 - 0.06), wallH / 2 + 0.2, plotState.z + sz * (d / 2 - 0.06), 0.18, wallH, 0.18, frameMaterial);
    }
    for (const side of [-1, 1]) {
      for (const offset of [-0.23, 0.23]) {
        addBox(plotState.x + offset * w, 1.25, plotState.z + side * (d / 2 + 0.025), w * 0.29, 0.78, 0.055, glassMaterial);
        addBox(plotState.x + side * (w / 2 + 0.025), 1.25, plotState.z + offset * d, 0.055, 0.78, d * 0.29, glassMaterial);
      }
    }
    let frontX = 0, frontZ = 0;
    if (Math.abs(plotState.x) >= Math.abs(plotState.z)) frontX = plotState.x > 0 ? -1 : 1;
    else frontZ = plotState.z > 0 ? -1 : 1;
    if (frontX) {
      addBox(plotState.x + frontX * (w / 2 + 0.055), 1.05, plotState.z, 0.08, 1.72, 0.92, doorMaterial);
      addBox(plotState.x + frontX * (w / 2 + 0.42), 2.0, plotState.z, 0.78, 0.1, 1.8, frameMaterial);
      plotState.accentMesh = addBox(plotState.x + frontX * (w / 2 + 0.07), 2.28, plotState.z, 0.08, 0.2, d * 0.58, plotState.accentMaterial);
    } else {
      addBox(plotState.x, 1.05, plotState.z + frontZ * (d / 2 + 0.055), 0.92, 1.72, 0.08, doorMaterial);
      addBox(plotState.x, 2.0, plotState.z + frontZ * (d / 2 + 0.42), 1.8, 0.1, 0.78, frameMaterial);
      plotState.accentMesh = addBox(plotState.x, 2.28, plotState.z + frontZ * (d / 2 + 0.07), w * 0.58, 0.2, 0.08, plotState.accentMaterial);
    }
    // Solid + enterable, automatically, for every claim (June 10): the building blocks movement
    // like every other building, and walking up shows "Enter - view on GitHub".
    buildingColliders.push({ x: plotState.x, z: plotState.z, width: w, depth: d, plotId: plotState.index });
    plotState.repoDoor = { repo: true, plot: plotState.index, label: projectName, url: (data && data.github_url) || plotState.github_url || "", trigger: { x: plotState.x, z: plotState.z, width: plotState.width + 1.4, depth: plotState.depth + 1.4 } };
    repoDoors.push(plotState.repoDoor);
  } else {
    plotState.bodyMaterial?.color.setHex(palette.body);
    plotState.roofMaterial?.color.setHex(palette.roof);
    plotState.accentMaterial?.color.setHex(palette.accent);
  }
  if (plotState.repoDoor) {
    plotState.repoDoor.label = projectName;
    if (data && data.github_url) plotState.repoDoor.url = data.github_url;
  }
}

function normalizeRepoMetadata(metadata) {
  if (!metadata || typeof metadata !== "object" || Array.isArray(metadata)) return {};
  return {
    name: sanitizeDisplayName(metadata.name || metadata.repo || ""),
    full_name: typeof metadata.full_name === "string" ? metadata.full_name.slice(0, 80) : "",
    description: typeof metadata.description === "string" ? metadata.description.slice(0, 220) : "",
    homepage: typeof metadata.homepage === "string" ? metadata.homepage.slice(0, 180) : "",
    language: typeof metadata.language === "string" ? metadata.language.slice(0, 24) : "",
    topics: Array.isArray(metadata.topics) ? metadata.topics.filter((t) => typeof t === "string").slice(0, 8) : [],
    stars: Number.isFinite(metadata.stars) ? metadata.stars : Number.isFinite(metadata.stargazers_count) ? metadata.stargazers_count : null,
    pushed_at: typeof metadata.pushed_at === "string" ? metadata.pushed_at : ""
  };
}

function claimedSpacePalette(data, meta) {
  const seed = `${data?.github_url || ""}|${meta.language || ""}|${data?.project_name || ""}`;
  const palettes = [
    { body: 0x86b59a, roof: 0x466b57, accent: 0xdff7e2, labelBackground: "rgba(14, 22, 18, 0.86)", labelForeground: "#dff7e2" },
    { body: 0x7fa6c8, roof: 0x345d7c, accent: 0xe3f2ff, labelBackground: "rgba(9, 20, 32, 0.86)", labelForeground: "#e3f2ff" },
    { body: 0xc8a96f, roof: 0x6f5434, accent: 0xfff0c8, labelBackground: "rgba(32, 23, 10, 0.86)", labelForeground: "#fff0c8" },
    { body: 0xb7839b, roof: 0x704358, accent: 0xffe6f0, labelBackground: "rgba(30, 13, 22, 0.86)", labelForeground: "#ffe6f0" },
    { body: 0x8f91c7, roof: 0x4c4e82, accent: 0xeeefff, labelBackground: "rgba(16, 17, 36, 0.86)", labelForeground: "#eeefff" }
  ];
  let hash = 0;
  for (const ch of seed) hash = ((hash << 5) - hash + ch.charCodeAt(0)) | 0;
  return palettes[Math.abs(hash) % palettes.length];
}

function applySpaceRow(ps, row) {
  if (row && row.space_type === "home") applyHome(ps, row);
  else applyClaim(ps, row);
}

function applyHome(plotState, data) {
  if (!plotState) return;
  const style = ["modern", "dome", "pod"].includes(data && data.home_style) ? data.home_style : "pod";
  const title = sanitizeDisplayName((data && (data.home_title || data.project_name)) || "Home");
  const owner = data && data.claimed_by ? sanitizeDisplayName(data.claimed_by) : "";
  plotState.claimed = true;
  if (plotState === activePlot) activePlot = null;
  if (plotState.sign) { try { scene.remove(plotState.sign); } catch (e) {} }
  if (plotState.metaSign) { try { scene.remove(plotState.metaSign); } catch (e) {} }
  const labelY = style === "modern" ? 6.55 : style === "dome" ? 3.28 : 2.86;
  const label = createLabelSprite(title, { background: "rgba(22, 16, 10, 0.86)", foreground: "#ffe9cf", fontSize: 28, scale: 0.0076, depthTest: true });
  label.position.set(plotState.x, labelY, plotState.z);
  scene.add(label); plotState.sign = label;
  if (owner) {
    const meta = createLabelSprite("home \u00b7 " + owner, { background: "rgba(10, 12, 14, 0.78)", foreground: "#f6fbff", fontSize: 20, scale: 0.0063, paddingX: 15, paddingY: 8 });
    meta.position.set(plotState.x, labelY - 0.42, plotState.z);
    scene.add(meta); plotState.metaSign = meta;
  }
  if (plotState.built) return;
  plotState.built = true;
  buildHomeMesh(plotState, style);
}

function buildHomeMesh(plotState, style) {
  const x = plotState.x, z = plotState.z;
  const mat = (c, r, extra) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: r == null ? 0.7 : r }, extra || {}));
  const doorM = mat(0x2f302a, 0.64);
  // orient the home so its front (door/stairs/balcony) faces the plaza/town center
  let fx = 0, fz = 0;
  if (Math.abs(x) >= Math.abs(z)) fx = x > 0 ? -1 : 1; else fz = z > 0 ? -1 : 1;
  if (fx === 0 && fz === 0) fz = -1;
  const swap = fx !== 0;
  const wX = (lx, lz) => x + lx * fz + lz * fx;
  const wZ = (lx, lz) => z - lx * fx + lz * fz;
  const lbox = (lx, ly, lz, w, h, d, m) => addBox(wX(lx, lz), ly, wZ(lx, lz), swap ? d : w, h, swap ? w : d, m);
  const lcol = (lx, lz, w, d) => buildingColliders.push({ x: wX(lx, lz), z: wZ(lx, lz), width: swap ? d : w, depth: swap ? w : d });
  if (style === "dome") lcol(0, 0, 3.3, 3.3);
  else if (style === "pod") lcol(0, 0, 2.7, 2.7);
  const lplat = (aX, bX, aZ, bZ, top) => {
    const xs = [wX(aX, aZ), wX(bX, aZ), wX(aX, bZ), wX(bX, bZ)];
    const zs = [wZ(aX, aZ), wZ(bX, aZ), wZ(aX, bZ), wZ(bX, bZ)];
    platforms.push({ minX: Math.min.apply(null, xs), maxX: Math.max.apply(null, xs), minZ: Math.min.apply(null, zs), maxZ: Math.max.apply(null, zs), top });
  };
  if (style === "modern") {
    // public mansion: two floors, interior stairs to a 2nd-floor balcony, front faces the plaza
    const W = 7.8, D = 6.6, t = 0.2, hw = W / 2, hd = D / 2;
    const h1 = 3.0, h2 = 2.7, roofY = h1 + h2;
    const body = mat(0xaaa89f, 0.84), trim = mat(0x292f32, 0.68), floorM = mat(0x777873, 0.84);
    const masonry = mat(0x666762, 0.92);
    const glass = mat(0x6f9eaa, 0.18, { metalness: 0.06, emissive: 0x203e47, emissiveIntensity: 0.3, transparent: true, opacity: 0.82 });
    const doorW = 1.6, segW = (W - doorW) / 2, segOff = doorW / 2 + segW / 2;
    lbox(0, 0.16, 0, W + 0.36, 0.32, D + 0.36, masonry);
    lbox(-segOff, h1 / 2, hd, segW, h1, t, body);
    lbox(segOff, h1 / 2, hd, segW, h1, t, body);
    lbox(0, h1 - 0.35, hd, doorW, 0.7, t, body);
    lbox(0, 1.28, hd + 0.055, 1.42, 2.28, 0.08, doorM);
    lbox(0, 2.52, hd + 0.42, 2.6, 0.12, 0.88, trim);
    lbox(-segOff, h1 * 0.55, hd + 0.03, segW * 0.78, h1 * 0.5, 0.04, glass);
    lbox(segOff, h1 * 0.55, hd + 0.03, segW * 0.78, h1 * 0.5, 0.04, glass);
    lbox(0, h1 / 2, -hd, W, h1, t, body);
    lbox(-hw, h1 / 2, 0, t, h1, D, body);
    lbox(hw, h1 / 2, 0, t, h1, D, body);
    for (const lx of [-2.25, 0, 2.25]) lbox(lx, 1.55, -hd - 0.03, 1.35, 1.32, 0.045, glass);
    for (const lz of [-1.85, 0, 1.85]) {
      lbox(-hw - 0.03, 1.55, lz, 0.045, 1.25, 1.05, glass);
      lbox(hw + 0.03, 1.55, lz, 0.045, 1.25, 1.05, glass);
    }
    lcol(-segOff, hd, segW, t);
    lcol(segOff, hd, segW, t);
    lcol(0, -hd, W, t);
    lcol(-hw, 0, t, D);
    lcol(hw, 0, t, D);
    const stairW = 1.6, stairLX = hw - 0.95;
    const steps = 9, stepH = h1 / steps, stepRun = (D - 1.2) / steps, lz0 = hd - 0.7;
    for (let i = 0; i < steps; i++) {
      const top = stepH * (i + 1);
      const lz = lz0 - stepRun * (i + 0.5);
      lbox(stairLX, top / 2, lz, stairW, top, stepRun + 0.02, trim);
      lplat(stairLX - stairW / 2, stairLX + stairW / 2, lz - stepRun / 2, lz + stepRun / 2, top);
    }
    const loftR = hw - 1.9, slabW = loftR + hw, slabCLX = (loftR - hw) / 2;
    lbox(slabCLX, h1 - 0.1, 0, slabW, 0.2, D, floorM);
    lplat(-hw, loftR, -hd, hd, h1);
    lbox(hw - 0.95, h1 - 0.1, -hd + 0.85, 1.9, 0.2, 1.7, floorM);
    lplat(loftR - 0.1, hw, -hd, -hd + 1.7, h1);
    lbox(0, h1 + h2 / 2, -hd, W, h2, t, body);
    lbox(-hw, h1 + h2 / 2, 0, t, h2, D, body);
    lbox(hw, h1 + h2 / 2, 0, t, h2, D, body);
    for (const lx of [-2.25, 0, 2.25]) lbox(lx, h1 + h2 * 0.52, -hd - 0.03, 1.35, 1.18, 0.045, glass);
    lbox(-hw + 0.04, h1 + h2 * 0.5, 0, 0.04, h2 * 0.55, D * 0.66, glass);
    lbox(hw - 0.04, h1 + h2 * 0.5, 0, 0.04, h2 * 0.55, D * 0.66, glass);
    lbox(slabCLX, h1 + 0.5, hd - 0.15, slabW, 1.0, 0.12, trim);
    lbox(0, roofY + 0.09, 0, W + 0.28, 0.18, D + 0.28, trim);
    lbox(1.35, roofY + 0.34, -0.35, 2.2, 0.32, 1.6, masonry);
  } else if (style === "dome") {
    const w = plotState.width * 0.66, d = plotState.depth * 0.66;
    const shell = mat(0xdfe7ea, 0.5, { metalness: 0.04, flatShading: true, side: THREE.DoubleSide });
    const base = mat(0x9aa6ad, 0.7);
    const r = Math.min(w, d) * 0.82;
    const baseMesh = new THREE.Mesh(new THREE.CylinderGeometry(r + 0.14, r + 0.2, 0.2, 16), base);
    baseMesh.position.set(x, 0.1, z); baseMesh.receiveShadow = true; scene.add(baseMesh);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 9, 0, Math.PI * 2, 0, Math.PI / 2), shell);
    dome.position.set(x, 0.18, z); dome.castShadow = true; scene.add(dome);
    lbox(0, 0.72, r - 0.02, 0.8, 1.25, 0.07, doorM);
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), mat(0xfff2cf, 0.4, { emissive: 0xffe6a8, emissiveIntensity: 0.7 }));
    lamp.position.set(x, r * 0.78, z); scene.add(lamp);
  } else {
    // Compact pod is an adult ADU-like cabin rather than the former mushroom silhouette.
    const W = 3.0, D = 2.8, H = 2.15;
    const siding = mat(0x655143, 0.86), frame = mat(0x24292b, 0.68), slab = mat(0x777873, 0.92);
    const glass = mat(0x719ca8, 0.18, { emissive: 0x23424b, emissiveIntensity: 0.32, transparent: true, opacity: 0.84 });
    lbox(0, 0.12, 0, W + 0.28, 0.24, D + 0.28, slab);
    lbox(0, H / 2 + 0.16, 0, W, H, D, siding);
    lbox(0, H + 0.25, 0, W + 0.28, 0.18, D + 0.28, frame);
    lbox(-0.72, 1.22, D / 2 + 0.035, 1.12, 1.25, 0.055, glass);
    lbox(0.75, 1.08, D / 2 + 0.055, 0.82, 1.72, 0.08, doorM);
    lbox(-W / 2 - 0.03, 1.2, 0, 0.055, 1.18, 1.3, glass);
    lbox(0, 2.02, D / 2 + 0.38, 2.7, 0.1, 0.72, frame);
  }
}
async function loadSpaces() {
  try {
    const { data } = await supa.from("world_spaces").select("plot, github_url, project_name, claimed_by, repo_metadata, repo_error, repo_fetched_at, space_type, home_style, home_title");
    const rows = data || [];
    rows.forEach((row) => {
      const ps = plotList[row.plot];
      if (ps && !ps.claimed) applySpaceRow(ps, row);
    });
    // Auto-enrich (June 10): if any claimed project still lacks repo metadata, trigger the
    // server-side GitHub fetch and re-apply when it lands. No manual step for anyone, ever.
    if (rows.some((r) => r.space_type === "repo" && !r.repo_fetched_at)) {
      try { fetch("/api/enrich-world-spaces").catch(() => {}); } catch (e) {}
      setTimeout(async () => {
        try {
          const { data: fresh } = await supa.from("world_spaces").select("plot, github_url, project_name, claimed_by, repo_metadata, repo_error, repo_fetched_at, space_type, home_style, home_title");
          (fresh || []).forEach((row) => { const ps = plotList[row.plot]; if (ps) applySpaceRow(ps, row); });
        } catch (e) {}
      }, 9000);
    }
  } catch (e) {}
  try {
    supa.channel("engine-spaces")
      .on("postgres_changes", { event: "*", schema: "public", table: "world_spaces" }, (p) => {
        const r = p.new;
        if (!r) return;
        const ps = plotList[r.plot];
        if (ps) applySpaceRow(ps, r);
      })
      .subscribe();
  } catch (e) {}
}

function townTextureCanvas(kind) {
  const key = String(kind || "surface");
  if (townArtTextures.has(key)) return townArtTextures.get(key);
  const size = key === "paving" ? 512 : 256;
  const canvasTexture = document.createElement("canvas");
  canvasTexture.width = size;
  canvasTexture.height = size;
  const ctx = canvasTexture.getContext("2d");
  const noise = (x, y, seed = 0) => {
    const n = Math.sin(x * 12.9898 + y * 78.233 + seed * 31.17) * 43758.5453;
    return n - Math.floor(n);
  };
  const speckle = (count, colors, alpha = 0.18, maxRadius = 2) => {
    ctx.globalAlpha = alpha;
    for (let i = 0; i < count; i++) {
      const x = noise(i, 2, 1) * size;
      const y = noise(i, 7, 2) * size;
      const r = 0.35 + noise(i, 11, 3) * maxRadius;
      ctx.fillStyle = colors[i % colors.length];
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  };
  if (key.startsWith("brick")) {
    const palette = key === "brick-red"
      ? ["#5f271e", "#743126", "#4a201b"]
      : key === "brick-buff"
        ? ["#80654a", "#947558", "#6c523e"]
        : ["#302521", "#3b2d27", "#251e1c"];
    ctx.fillStyle = "#b5ab9a"; ctx.fillRect(0, 0, size, size);
    const rowH = 28, brickW = 64, mortar = 3;
    for (let row = 0; row <= size / rowH; row++) {
      const offset = row % 2 ? -brickW / 2 : 0;
      for (let x = offset; x < size; x += brickW) {
        const shade = palette[Math.abs((row * 7 + Math.round(x / brickW))) % palette.length];
        ctx.fillStyle = shade;
        ctx.fillRect(x + mortar, row * rowH + mortar, brickW - mortar * 1.5, rowH - mortar * 1.5);
      }
    }
    speckle(460, ["#ffffff", "#120d0b"], 0.075, 1.25);
  } else if (key === "paving") {
    ctx.fillStyle = "#77736b"; ctx.fillRect(0, 0, size, size);
    const cell = 128;
    for (let y = 0; y < size; y += cell) for (let x = 0; x < size; x += cell) {
      const v = Math.floor(noise(x, y, 8) * 8) - 4;
      ctx.fillStyle = `rgb(${119 + v},${115 + v},${107 + v})`;
      ctx.fillRect(x, y, cell, cell);
      ctx.strokeStyle = "rgba(34,31,27,.07)"; ctx.lineWidth = 1; ctx.strokeRect(x + 0.5, y + 0.5, cell - 1, cell - 1);
    }
    speckle(750, ["#d4cec0", "#3e3b37", "#9b9487"], 0.045, 1.1);
  } else if (key === "asphalt") {
    ctx.fillStyle = "#292d2f"; ctx.fillRect(0, 0, size, size);
    speckle(1800, ["#737779", "#111416", "#4f5355"], 0.22, 1.15);
    for (let i = 0; i < 8; i++) {
      ctx.strokeStyle = "rgba(10,12,13,.18)"; ctx.lineWidth = 1 + (i % 2);
      ctx.beginPath(); ctx.moveTo(noise(i, 2) * size, 0); ctx.lineTo(noise(i, 4) * size, size); ctx.stroke();
    }
  } else if (key === "concrete") {
    ctx.fillStyle = "#787978"; ctx.fillRect(0, 0, size, size);
    speckle(1100, ["#b1b2af", "#3f4242", "#8b8c89"], 0.13, 1.6);
    ctx.strokeStyle = "rgba(35,38,38,.25)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, size * .52); ctx.bezierCurveTo(size * .22, size * .47, size * .58, size * .59, size, size * .49); ctx.stroke();
  } else if (key === "limestone") {
    ctx.fillStyle = "#a79d87"; ctx.fillRect(0, 0, size, size);
    for (let y = 0; y < size; y += 46) {
      ctx.strokeStyle = "rgba(64,57,48,.25)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(size, y); ctx.stroke();
    }
    speckle(900, ["#d0c7b1", "#6f6758"], 0.1, 1.4);
  } else if (key === "wood") {
    ctx.fillStyle = "#6e3c20"; ctx.fillRect(0, 0, size, size);
    for (let x = 0; x < size; x += 42) {
      ctx.fillStyle = x % 84 ? "rgba(255,183,111,.07)" : "rgba(28,13,6,.12)"; ctx.fillRect(x, 0, 39, size);
      ctx.strokeStyle = "rgba(25,12,6,.5)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, size); ctx.stroke();
    }
    for (let i = 0; i < 70; i++) {
      ctx.strokeStyle = "rgba(32,15,7,.22)"; ctx.lineWidth = 1;
      const y = noise(i, 5) * size; ctx.beginPath(); ctx.moveTo(0, y); ctx.bezierCurveTo(size * .3, y + 8, size * .65, y - 6, size, y + 3); ctx.stroke();
    }
  } else if (key === "bark") {
    ctx.fillStyle = "#3f2618"; ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 90; i++) {
      const x = noise(i, 9) * size;
      ctx.strokeStyle = i % 3 ? "rgba(16,8,4,.45)" : "rgba(156,105,68,.26)";
      ctx.lineWidth = 1 + noise(i, 4) * 3; ctx.beginPath(); ctx.moveTo(x, 0); ctx.bezierCurveTo(x + 8, size * .32, x - 7, size * .67, x + 4, size); ctx.stroke();
    }
  } else if (key === "roof") {
    ctx.fillStyle = "#263039"; ctx.fillRect(0, 0, size, size);
    for (let y = 0; y < size; y += 32) for (let x = (y / 32) % 2 ? -24 : 0; x < size; x += 48) {
      ctx.strokeStyle = "rgba(4,8,11,.55)"; ctx.lineWidth = 2; ctx.strokeRect(x, y, 48, 32);
    }
    speckle(500, ["#67717a", "#0e151a"], 0.1, 1.1);
  } else {
    ctx.fillStyle = "#777"; ctx.fillRect(0, 0, size, size);
    speckle(600, ["#aaa", "#333"], 0.08, 1.3);
  }
  const texture = new THREE.CanvasTexture(canvasTexture);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.flipY = false;
  texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  townArtTextures.set(key, texture);
  return texture;
}

// Map a Blender material name to a projected photographic surface.
// Returning null means "leave this material alone" — glass, signs, letters,
// water, foliage and painted metal are deliberately not photographic.
//
// Grime heights are set from what the surface actually is: a wall collects dirt
// over its bottom ~1.4 m, a kerb over 0.3 m, a roof not at all.
function townArtSurfaceFor(name) {
  if (!name || HB_LEGACY) return null;
  if (name.includes("brick_red")) return hbSurface("brickRed", { grimeHeight: 1.4, grime: 0.5 });
  // Dark engineering brick and buff brick are the same bond at different colour;
  // tinting the red card handles dark, while buff is closer to the stone card.
  // Dark engineering brick. The first pass multiplied by 0x6f6a66 AND raised
  // gamma, which stacked two darkenings and crushed the Games and Workshop
  // facades to near-black. Part 4B: lift with gamma below 1, and let the tint
  // only shift hue — a multiply can never brighten.
  if (name.includes("brick_dark")) return hbSurface("brickRed", { color: 0x9c968f, grime: 0.5, grimeHeight: 1.5, gamma: 0.86, gain: 1.05 });
  if (name.includes("brick_buff")) return hbSurface("stone", { grimeHeight: 1.4, grime: 0.45 });
  if (name.includes("stone_limestone")) return hbSurface("limestone", { grime: 0.4, grimeHeight: 1.3, tile: [1.6, 1.6] });
  if (name.includes("concrete_dark")) return hbSurface("concrete", { color: 0x8f9498, grime: 0.5, grimeHeight: 0.8 });
  if (name.includes("concrete")) return hbSurface("concrete", { grime: 0.4, grimeHeight: 0.8, tile: [2.2, 2.2] });
  if (name.includes("paving")) return hbSurface("paving", { grime: 0.3, grimeHeight: 0.4, dust: 0.2 });
  if (name.includes("asphalt")) return hbSurface("asphalt", { grime: 0.25, grimeHeight: 0.3, dust: 0.35 });
  if (name.includes("roof_slate")) return hbSurface("roof", { grime: 0, dust: 0.55, macro: 0.6 });
  if (name.includes("wood_oak") || name.includes("door_wood")) return hbSurface("wood", { grime: 0.35, grimeHeight: 0.9 });
  if (name.includes("tree_bark")) return hbSurface("bark", { local: true, grime: 0.3, grimeHeight: 1.0, tile: [0.9, 0.9] });
  return null;
}

// The crown spheres become the shaded interior of the canopy rather than the
// canopy itself — the leaf cards in foliage.js carry the silhouette. Left bright
// they show through the cards as flat green balls.
function shadeCrownMaterial(material, name) {
  if (!material || !name.includes("leaves")) return false;
  material.color.multiplyScalar(0.52);
  material.roughness = 0.95;
  material.metalness = 0;
  material.needsUpdate = true;
  return true;
}

function styleTownArtMaterial(material) {
  if (!material || material.userData?.hbStyled) return;
  material.userData = material.userData || {};
  material.userData.hbStyled = true;
  const name = String(material.name || "").toLowerCase();
  let textureKind = null;
  if (name.includes("brick_red")) textureKind = "brick-red";
  else if (name.includes("brick_buff")) textureKind = "brick-buff";
  else if (name.includes("brick_dark")) textureKind = "brick-dark";
  else if (name.includes("paving")) textureKind = "paving";
  else if (name.includes("asphalt")) textureKind = "asphalt";
  else if (name.includes("concrete")) textureKind = "concrete";
  else if (name.includes("limestone")) textureKind = "limestone";
  else if (name.includes("wood_oak") || name.includes("door_wood")) textureKind = "wood";
  else if (name.includes("tree_bark")) textureKind = "bark";
  else if (name.includes("roof_slate")) textureKind = "roof";
  if (textureKind) {
    material.map = townTextureCanvas(textureKind);
    material.color.setHex(0xffffff);
  }
  if (name.includes("glass_warm")) {
    material.emissive.setHex(0xb76422);
    material.emissiveIntensity = 0.75;
    material.roughness = 0.22;
  } else if (name.includes("glass_town")) {
    material.emissive.setHex(0x173b4c);
    material.emissiveIntensity = 0.38;
    material.roughness = 0.16;
  } else if (name.includes("sign_letters")) {
    material.emissive.setHex(0xc48326);
    material.emissiveIntensity = 1.35;
  } else if (name.includes("water")) {
    material.transparent = true;
    material.opacity = 0.9;
    material.roughness = 0.12;
  }
  material.needsUpdate = true;
}

function loadTownArtKit() {
  if (!USE_BLENDER_TOWN_ART) { buildFallbackStreetFurniture(); return; }
  const draco = new DRACOLoader();
  draco.setDecoderPath("https://cdn.jsdelivr.net/npm/three@0.182.0/examples/jsm/libs/draco/");
  draco.preload();
  const loader = new GLTFLoader();
  loader.setDRACOLoader(draco);
  loader.load(
    "/engine/hub/assets/heartbeat-town-realism-v1.glb?v=2026-07-13-realism2",
    (gltf) => {
      const town = gltf.scene.getObjectByName("TownArt");
      const avatar = gltf.scene.getObjectByName("AvatarTemplate");
      if (!town || !avatar) throw new Error("Town art kit is missing its named roots");
      town.removeFromParent();
      avatar.removeFromParent();
      town.traverse((child) => {
        if (!child.isMesh) return;
        const materialName = String(child.material?.name || "").toLowerCase();
        // Surfaces that carry a photographic card are REPLACED (surface() returns
        // a new material); everything else keeps the original and is tweaked in
        // place, so signs, glass, water and foliage behave exactly as before.
        const projected = townArtSurfaceFor(materialName);
        if (projected) child.material = projected;
        else if (!HB_LEGACY && shadeCrownMaterial(child.material, materialName)) { /* crowns handled */ }
        else styleTownArtMaterial(child.material);
        child.castShadow = renderer.shadowMap.enabled && !materialName.includes("glass") && !materialName.includes("water");
        child.receiveShadow = !materialName.includes("sign_letters");
      });
      townArtRoot = town;
      avatarTemplate = avatar;
      avatarTemplate.visible = true;
      scene.add(townArtRoot);
      townArtReady = true;
      refreshActorsForTownArt();
      draco.dispose();
      installWindowAssemblies();
      try { console.log("Heartbeat Town realism kit loaded", { build: BUILD, meshes: town.children.length }); } catch (e) {}
    },
    undefined,
    (error) => {
      try { console.warn("Heartbeat Town realism kit fallback", error); } catch (e) {}
      draco.dispose();
      buildFallbackStreetFurniture();
    }
  );
}


// Replace the flat glass slabs with real window assemblies: frame, mullion,
// transom, glazing, projecting sill and lintel. Runs after the town art loads,
// because the old slabs have to be stripped out of the merged meshes first.
function installWindowAssemblies() {
  if (HB_LEGACY || !townArtRoot || windowGroup) return;
  try {
    const buildings = doors.filter((d) => !d.own).concat(structures);   // own-built doors (11/5) carry their own windows
    const materials = {
      // Painted joinery — dark enough to read as a frame against brick without
      // becoming a black hole. Not photographic: at 55 mm section a texture is
      // below one texel at any sane walking distance.
      frame: new THREE.MeshStandardMaterial({ color: 0x2f2b28, roughness: 0.62, metalness: 0.12 }),
      stone: hbSurface("limestone", { tile: [1.2, 1.2], grime: 0.5, grimeHeight: 0.5, dust: 0.5 }),
      // Daylight glass is dark and specular — it reflects sky, it does not glow.
      // The warm interior light is ramped in by updateDayNight() as the sun
      // drops, which is both correct and the thing that makes a town read as
      // inhabited after dark.
      glass: new THREE.MeshStandardMaterial({
        color: 0x141b21, roughness: 0.08, metalness: 0.16,
        emissive: new THREE.Color(0xb76422), emissiveIntensity: 0.05,
      }),
    };
    const built = buildOpenings(buildings, materials);
    const strip = stripGlassQuads(townArtRoot, built.boxes);
    scene.add(built.group);
    windowGroup = built.group;
    windowGlassMaterial = materials.glass;
    windowStats = { ...built.stats, stripped: strip };
    installCanopy();
    try {
      console.log("[HB] window assemblies", {
        windows: built.stats.windows,
        drawCalls: built.stats.drawCalls,
        triangles: built.stats.triangles,
        oldQuadsRemoved: strip.removed,
        quadsScanned: strip.scanned,
      });
    } catch (e) {}
  } catch (e) {
    // A failure here must not take the world down — worst case the old flat
    // windows stay exactly as they were.
    try { console.warn("[HB] window assemblies failed", e); } catch (e2) {}
  }
}

// Scatter alpha-cutout leaf cards over the tree crowns. The crown spheres stay
// and are darkened by townArtSurfaceFor(); they are the shade mass the cards sit
// on. Mobile-lite skips this entirely — it is pure silhouette polish and the
// alpha-test overdraw is exactly what a weak phone cannot afford.
// Canopy runs on every tier that has WebGL at all. It was originally skipped on
// mobile-lite, which is the tier most real iPhones land in — Safari reports
// hardwareConcurrency 4, and hb-device-tier treats cores <= 4 as a weak phone.
// The result was the trees looking untouched on exactly the devices most of the
// traffic uses. 768 triangles is not what makes a phone struggle; card count is
// reduced there instead of dropping the feature.
function canopyEnabled() {
  return (window.HBDevice?.tier || "desktop") !== "no-webgl";
}
function canopyCardCount() {
  return window.HBDevice?.tier === "mobile-lite" ? 10 : 16;
}

function installCanopy() {
  if (HB_LEGACY || canopyMesh || !canopyEnabled()) return;
  try {
    const built = buildCanopy(leafMaterial(THREE, renderer), canopyCardCount());
    scene.add(built.mesh);
    canopyMesh = built.mesh;
    canopyStats = built.stats;
    try { console.log("[HB] canopy", built.stats); } catch (e) {}
  } catch (e) {
    try { console.warn("[HB] canopy failed", e); } catch (e2) {}
  }
}

function cloneTownAvatar(look, name, ghost) {
  if (!avatarTemplate) return null;
  const model = avatarTemplate.clone(true);
  const tint = (value) => {
    const color = new THREE.Color(value);
    if (ghost) color.lerp(new THREE.Color(0xc9d6de), 0.28);
    return color;
  };
  model.traverse((child) => {
    if (!child.isMesh) return;
    child.geometry = child.geometry.clone();
    child.material = child.material.clone();
    const materialName = String(child.material.name || "").toLowerCase();
    if (materialName.includes("avatarskin")) child.material.color.copy(tint(look.skin));
    else if (materialName.includes("avatarshirt")) child.material.color.copy(tint(look.shirt));
    else if (materialName.includes("avatarpants")) child.material.color.copy(tint(look.pants));
    else if (materialName.includes("avatarhair")) child.material.color.copy(tint(look.hair));
    if (ghost) {
      child.material.transparent = true;
      child.material.opacity = materialName.includes("avatareye") ? 0.7 : 0.58;
      child.material.depthWrite = false;
    }
    child.castShadow = !ghost;
    child.receiveShadow = !ghost;
    child.material.needsUpdate = true;
  });
  const widthScale = look.build === "slim" ? 0.88 : look.build === "broad" ? 1.12 : 1;
  model.scale.x = widthScale;
  const group = new THREE.Group();
  group.add(model);
  addPersonPattern(group, look, ghost, widthScale, 0.32);
  const label = createLabelSprite(name || "Guest", {
    background: ghost ? "rgba(9, 14, 18, 0.52)" : "rgba(9, 14, 18, 0.7)",
    foreground: ghost ? "#d8e0e6" : "#ffffff",
    fontSize: ghost ? 28 : 30,
    scale: 0.0064,
    depthTest: true
  });
  label.position.set(0, 2.02, 0);
  group.add(label);
  group.userData.rigParts = {
    root: model.getObjectByName("AvatarRig"),
    armL: model.getObjectByName("RigArmL"), armR: model.getObjectByName("RigArmR"),
    legL: model.getObjectByName("RigLegL"), legR: model.getObjectByName("RigLegR")
  };
  return group;
}

function animateAvatarGait(group, speed, ghost = false) {
  const P = group?.userData?.person;
  if (P) {   // a real person: cross-fade Idle / Walk, walk faster when they move faster
    const now = performance.now(), dt = Math.min(0.1, (now - P.t) / 1000); P.t = now;
    const st = speed > 0.25 ? "Walk" : "Idle";
    if (P.state !== st && P.acts[st]) { const prev = P.state && P.acts[P.state]; P.acts[st].reset().play(); if (prev) prev.crossFadeTo(P.acts[st], 0.3, false); P.state = st; }
    if (P.acts.Walk) P.acts.Walk.timeScale = Math.max(0.6, Math.min(1.8, speed / 1.4));
    P.mixer.update(dt);
    return;
  }
  const rig = group?.userData?.rigParts;
  if (!rig || !rig.armL || !rig.armR || !rig.legL || !rig.legR) return;
  const amount = Math.min(ghost ? 0.34 : 0.58, Math.max(0, speed) * 0.2);
  const phase = performance.now() * (ghost ? 0.0042 : 0.0074);
  const swing = Math.sin(phase) * amount;
  const blend = amount > 0.015 ? 0.32 : 0.14;
  rig.armL.rotation.x += (-swing - rig.armL.rotation.x) * blend;
  rig.armR.rotation.x += (swing - rig.armR.rotation.x) * blend;
  rig.legL.rotation.x += (swing - rig.legL.rotation.x) * blend;
  rig.legR.rotation.x += (-swing - rig.legR.rotation.x) * blend;
  if (rig.root) rig.root.position.y = amount > 0.015 ? Math.abs(Math.sin(phase * 2)) * 0.018 : 0;
}

function refreshActorsForTownArt() {
  if (!townArtReady) return;
  for (const id of [...remotes.keys()]) removeRemote(id);
  for (const id of [...npcs.keys()]) removeNpc(id);
  renderCharacters();
  syncPresence();
}

function buildFallbackStreetFurniture() {
  if (fallbackStreetFurnitureBuilt) return;
  fallbackStreetFurnitureBuilt = true;
  addBench(-4, 4, benchRotationToward(-4, 4));
  addBench(4, -4, benchRotationToward(4, -4));
  addBench(-7, -4, benchRotationToward(-7, -4));
  addBench(7, 4, benchRotationToward(7, 4));
  const treeSpots = [
    [-12, 5], [12, 5], [-12, -5], [12, -5], [-20, -16], [20, -16], [-20, 16], [20, 16],
    [-29, -6], [29, -6], [-29, 6], [29, 6], [-5, 14], [5, 14], [-7, 25],
    [-26, 22], [26, 22], [-26, -22], [26, -22]
  ];
  for (const t of treeSpots) addTree(t[0], t[1]);
}

function buildTown() {
  hemiLight = new THREE.HemisphereLight(0xe5f6ff, 0x5b5f4b, 1.35);
  scene.add(hemiLight);

  const sun = new THREE.DirectionalLight(0xfff6e8, 2.1);
  sun.position.set(8, 14, 6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.left = -32;
  sun.shadow.camera.right = 32;
  sun.shadow.camera.top = 32;
  sun.shadow.camera.bottom = -32;
  // Neither bias was set. Without them a 1024 map over a 64 m frustum
  // (62.5 mm/texel) produces acne on every large flat surface — which the new
  // photographic materials make far more visible than flat colour did.
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.035;
  scene.add(sun);
  sunLight = sun;
  sunDisc = new THREE.Mesh(new THREE.SphereGeometry(2.6, 18, 12), new THREE.MeshBasicMaterial({ color: 0xfff1c0, fog: false }));
  const starGeo = new THREE.BufferGeometry();
  const starPos = new Float32Array(420 * 3);
  for (let si = 0; si < 420; si++) {
    const th = Math.random() * Math.PI * 2;
    const ph = Math.acos(0.06 + Math.random() * 0.86);
    starPos[si * 3] = 88 * Math.sin(ph) * Math.cos(th);
    starPos[si * 3 + 1] = 88 * Math.cos(ph);
    starPos[si * 3 + 2] = 88 * Math.sin(ph) * Math.sin(th);
  }
  starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
  stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xcfe2ff, size: 0.55, sizeAttenuation: true, transparent: true, opacity: 0, fog: false, depthWrite: false }));
  scene.add(stars);
  moonDisc = new THREE.Mesh(new THREE.SphereGeometry(1.9, 16, 12), new THREE.MeshBasicMaterial({ color: 0xdfe8f4, fog: false }));
  moonDisc.visible = false;
  scene.add(moonDisc);
  sunDisc.castShadow = false;
  scene.add(sunDisc);
  if (!HB_LEGACY) {
    skyDome = makeTownSky(150); skyDome.renderOrder = -2; scene.add(skyDome);
    skyEnvScene = new THREE.Scene(); skyEnvSky = makeTownSky(50); skyEnvSky.material.uniforms.clouds.value = 0.4; skyEnvScene.add(skyEnvSky);
    skyPmrem = new THREE.PMREMGenerator(renderer);
    sunDisc.visible = false;   // the sky draws its own sun
  }

  const groundMaterial = makeGroundMaterial();
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), groundMaterial);
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  addGroundRect(0, 0, 6, 60, 0xb9aa88);
  addGroundRect(0, 0, 60, 6, 0xb9aa88);
  addGroundRect(0, 0, 11, 11, 0xc7bc9b);

  if (!USE_BLENDER_TOWN_ART) {
    const fountainBase = new THREE.Mesh(
      new THREE.CylinderGeometry(1.25, 1.45, 0.32, 28),
      new THREE.MeshStandardMaterial({ color: 0x7f9294, roughness: 0.7 })
    );
    fountainBase.position.set(0, 0.16, 0);
    fountainBase.castShadow = true;
    fountainBase.receiveShadow = true;
    scene.add(fountainBase);

    const fountainWater = new THREE.Mesh(
      new THREE.CylinderGeometry(1.08, 1.08, 0.08, 28),
      new THREE.MeshStandardMaterial({ color: 0x66bdd1, roughness: 0.28, metalness: 0.02, transparent: true, opacity: 0.82 })
    );
    fountainWater.position.set(0, 0.36, 0);
    scene.add(fountainWater);
  }

  const wallMaterial = new THREE.MeshStandardMaterial({
    color: 0x586a5f,
    roughness: 0.82
  });
  addBox(0, 1, -31, 62, 2, 0.5, wallMaterial);
  addBox(-16.75, 1, 31, 28.5, 2, 0.5, wallMaterial);
  addBox(16.75, 1, 31, 28.5, 2, 0.5, wallMaterial);
  addBox(-31, 1, 0, 0.5, 2, 62, wallMaterial);
  addBox(31, 1, 0, 0.5, 2, 62, wallMaterial);
  addSolid(0, -31, 62, 0.5, 2);
  addSolid(-16.75, 31, 28.5, 0.5, 2);
  addSolid(16.75, 31, 28.5, 0.5, 2);
  addSolid(-31, 0, 0.5, 62, 2);
  addSolid(31, 0, 0.5, 62, 2);

  for (const door of doors) {
    buildDoorBuilding(door);
  }
  try { buildOwnDoorBuildings(doors.filter((d) => d.own)); buildTownSquareSigns(); } catch (e) { console.warn("town square: new door buildings", e); }

  for (const structure of structures) {
    buildStructure(structure);
  }

  plots.forEach((plot, index) => buildPlot(plot, index));

  if (!USE_BLENDER_TOWN_ART) buildFallbackStreetFurniture();
  buildNeighborhood();
  buildBandstand();
  if (USE_BLENDER_TOWN_ART) addSolid(0, 0, 4.9, 4.9, 1.5);
  else buildFountain();
  buildArena();
}

function buildBandstand() {
  const bx = BANDSTAND.x, bz = BANDSTAND.z;
  const woodM = new THREE.MeshStandardMaterial({ color: 0x8a6a4d, roughness: 0.78 });
  const roofM = new THREE.MeshStandardMaterial({ color: 0x4d3b58, roughness: 0.7 });
  if (!USE_BLENDER_TOWN_ART) {
    const deck = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.3, 0.14, 16), woodM);
    deck.position.set(bx, 0.07, bz); deck.receiveShadow = true; scene.add(deck);
    for (const a of [0.79, 2.36, 3.93, 5.5]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.6, 0.16), woodM);
      post.position.set(bx + Math.sin(a) * 2.6, 1.35, bz + Math.cos(a) * 2.6);
      post.castShadow = true; scene.add(post);
    }
    const roof = new THREE.Mesh(new THREE.ConeGeometry(3.5, 1.2, 12), roofM);
    roof.position.set(bx, 3.2, bz); roof.castShadow = true; scene.add(roof);
    const sign = createLabelSprite("THE BANDSTAND", { background: "rgba(13, 18, 20, 0.78)", foreground: "#d9b8ff", fontSize: 36, scale: 0.02 });
    sign.position.set(bx, 4.2, bz); scene.add(sign);
  }
  const standTop = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.08, 0.55), woodM);
  standTop.position.set(bx, 0.96, bz - 2.55); standTop.castShadow = true; scene.add(standTop);
  for (const lx of [-1.55, 1.55]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.92, 0.1), woodM);
    leg.position.set(bx + lx, 0.46, bz - 2.55); scene.add(leg);
  }
  const BAR_COLORS = [0xe4572e, 0xf3a712, 0xf7d046, 0x76b041, 0x17bebb, 0x3d8bfd, 0x7768ae, 0xd76fa3];
  for (let i = 0; i < 8; i++) {
    const barM = new THREE.MeshStandardMaterial({ color: BAR_COLORS[i], roughness: 0.5, emissive: BAR_COLORS[i], emissiveIntensity: 0.18 });
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.1, 0.92 - i * 0.055), barM);
    bar.position.set(bx - 1.47 + i * 0.42, 1.06, bz - 2.55);
    bar.castShadow = true; bar.userData.noteIndex = i;
    scene.add(bar); noteBars.push(bar);
  }
}
function buildNeighborhood() {
  addGroundRect(0, -23.4, 46, 3.2, 0xb9aa88);
  if (USE_BLENDER_TOWN_ART) return;
  const nbSign = createLabelSprite("THE NEIGHBORHOOD", { background: "rgba(13, 18, 20, 0.78)", foreground: "#ffd9a8", fontSize: 38, scale: 0.02 });
  nbSign.position.set(0, 3.6, -23.4);
  scene.add(nbSign);
  addStreetlight(-15, -21.6);
  addStreetlight(15, -21.6);
  addTree(-16.2, -29.6); addTree(-0.2, -29.6); addTree(16.2, -29.6);
  addTree(-25.5, -24); addTree(25.5, -24);
  const hedgeM = new THREE.MeshStandardMaterial({ color: 0x4e7d4a, roughness: 0.95 });
  for (const hx of [-16, -8, 0, 8, 16]) {
    const hedge = new THREE.Mesh(new THREE.SphereGeometry(0.5, 10, 8), hedgeM);
    hedge.position.set(hx, 0.42, -25.5);
    hedge.scale.set(1.25, 0.8, 0.9);
    scene.add(hedge);
  }
}
function buildFountain() {
  const stoneM = new THREE.MeshStandardMaterial({ color: 0x9aa3a8, roughness: 0.9 });
  const stoneD = new THREE.MeshStandardMaterial({ color: 0x848d92, roughness: 0.95 });
  const waterM = new THREE.MeshStandardMaterial({ color: 0x4f9dc9, roughness: 0.25, metalness: 0.1, emissive: 0x2a6f9e, emissiveIntensity: 0.25, transparent: true, opacity: 0.92 });
  const basin = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.45, 0.55, 22), stoneM); basin.position.set(0, 0.275, 0); scene.add(basin);
  const lip = new THREE.Mesh(new THREE.TorusGeometry(2.3, 0.09, 8, 22), stoneD); lip.rotation.x = Math.PI / 2; lip.position.set(0, 0.56, 0); scene.add(lip);
  const water = new THREE.Mesh(new THREE.CylinderGeometry(2.12, 2.12, 0.06, 22), waterM); water.position.set(0, 0.54, 0); scene.add(water);
  const column = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.3, 1.5, 14), stoneM); column.position.set(0, 1.05, 0); scene.add(column);
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.5, 0.3, 16), stoneD); bowl.position.set(0, 1.85, 0); scene.add(bowl);
  const bowlWater = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 0.05, 16), waterM); bowlWater.position.set(0, 1.95, 0); scene.add(bowlWater);
  const orb = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), waterM); orb.position.set(0, 2.12, 0); scene.add(orb);
  for (let fi = 0; fi < 6; fi++) {
    const fa = fi / 6 * Math.PI * 2;
    const fl = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.06, 0.5), stoneD);
    fl.position.set(Math.cos(fa) * 3.2, 0.06, Math.sin(fa) * 3.2);
    fl.rotation.y = fa; scene.add(fl);
  }
  addSolid(0, 0, 4.6, 4.6, 1.4);
}
function buildArena() {
  var z1 = 55, ax = 17, cz = 43, depth = 24;
  addGroundRect(0, cz, 38, 28, 0x3a4a3f);
  var aw = new THREE.MeshStandardMaterial({ color: 0x4a5a50, roughness: 0.85 });
  addBox(0, 1.4, z1, ax * 2, 2.8, 0.5, aw);
  addBox(-ax, 1.4, cz, 0.5, 2.8, depth, aw);
  addBox(ax, 1.4, cz, 0.5, 2.8, depth, aw);
  addSolid(0, z1, ax * 2, 0.5, 2.8);
  addSolid(-ax, cz, 0.5, depth, 2.8);
  addSolid(ax, cz, 0.5, depth, 2.8);
  var cover = new THREE.MeshStandardMaterial({ color: 0x6a7b6e, roughness: 0.8 });
  var blocks = [[-8, 38, 3, 1.2, 1.5], [8, 38, 3, 1.2, 1.5], [0, 44, 2.2, 1.6, 2.2], [-10, 49, 2.6, 1.3, 2.6], [10, 49, 2.6, 1.3, 2.6], [0, 52.5, 6, 1.0, 1.2]];
  for (var bi = 0; bi < blocks.length; bi++) { var b = blocks[bi]; addBox(b[0], b[3] / 2, b[1], b[2], b[3], b[4], cover); addSolid(b[0], b[1], b[2], b[4], b[3]); }
  addTree(-4, 28); addTree(4, 28); addTree(-6, 29.5); addTree(6, 29.5);
  var lineM = new THREE.MeshStandardMaterial({ color: 0xf2f5f0, roughness: 0.6, emissive: 0xdfe6df, emissiveIntensity: 0.18 });
  addBox(0, 0.055, 43, 33, 0.02, 0.18, lineM);
  addBox(0, 0.055, 34.5, 33, 0.02, 0.14, lineM);
  addBox(0, 0.055, 51.5, 33, 0.02, 0.14, lineM);
  addBox(-16, 0.055, 43, 0.14, 0.02, 22, lineM);
  addBox(16, 0.055, 43, 0.14, 0.02, 22, lineM);
  var stripeM = new THREE.MeshStandardMaterial({ color: 0x78d7a6, roughness: 0.5, emissive: 0x78d7a6, emissiveIntensity: 0.6 });
  addBox(0, 1.0, 54.7, 33.4, 0.18, 0.06, stripeM);
  addBox(-16.7, 1.0, 43, 0.06, 0.18, 23.4, stripeM);
  addBox(16.7, 1.0, 43, 0.06, 0.18, 23.4, stripeM);
  var poleM = new THREE.MeshStandardMaterial({ color: 0x3c4448, roughness: 0.7 });
  var floodM = new THREE.MeshStandardMaterial({ color: 0xfff2c4, roughness: 0.4, emissive: 0xffe39a, emissiveIntensity: 0.95 });
  var corners = [[-15, 33.5], [15, 33.5], [-15, 53.5], [15, 53.5]];
  for (var ci = 0; ci < corners.length; ci++) {
    var cc = corners[ci];
    var pole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 4.6, 10), poleM);
    pole.position.set(cc[0], 2.3, cc[1]); scene.add(pole);
    var bulb = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), floodM);
    bulb.position.set(cc[0], 4.7, cc[1]); scene.add(bulb);
  }
  arenaLight = new THREE.PointLight(0xfff1d6, 0, 60, 1.6);
  arenaLight.position.set(0, 9, 43);
  scene.add(arenaLight);
  var arenaSign = createLabelSprite("PAINTBALL ARENA", { background: "rgba(13, 18, 20, 0.78)", foreground: "#9fe8c0", fontSize: 40, scale: 0.02 });
  arenaSign.position.set(0, 3.4, 31);
  scene.add(arenaSign);
  buildArenaTargets();
}


// Architectural block: turns a plain box building into designed architecture
// while keeping the exact same collision footprint. Adds corner pillars,
// glass window bands with mullions, a parapet + setback roof cap, an entry
// awning, and a facade sign panel so the label sprite isn't doing all the
// identity work (visual-direction brief: buildings must read without labels).
function addArchitecture(x, z, w, h, d, bodyMaterial, roofColor, signColor, frontSign) {
  const trimM = new THREE.MeshStandardMaterial({ color: 0x222c31, roughness: 0.7 });
  const glassM = new THREE.MeshStandardMaterial({ color: 0x0e1a22, roughness: 0.25, metalness: 0.1, emissive: 0x2a4b5e, emissiveIntensity: 0.35 });
  const roofM = new THREE.MeshStandardMaterial({ color: roofColor, roughness: 0.66 });
  // Base plinth
  addBox(x, 0.14, z, w + 0.36, 0.28, d + 0.36, trimM);
  // Corner pillars, slightly proud of the walls
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    addBox(x + sx * (w / 2), h / 2, z + sz * (d / 2), 0.34, h, 0.34, trimM);
  }
  // Window bands per floor on front + back faces, with a centre mullion strip
  const floors = Math.max(1, Math.round(h / 1.7));
  for (let f = 0; f < floors; f++) {
    const wy = (h / floors) * (f + 0.55);
    addBox(x, wy, z + (d / 2 + 0.03), w * 0.78, 0.52, 0.06, glassM);
    addBox(x, wy, z - (d / 2 + 0.03), w * 0.78, 0.52, 0.06, glassM);
    addBox(x + (w / 2 + 0.03), wy, z, 0.06, 0.52, d * 0.7, glassM);
    addBox(x - (w / 2 + 0.03), wy, z, 0.06, 0.52, d * 0.7, glassM);
    addBox(x, wy, z + (d / 2 + 0.05), 0.1, 0.56, 0.05, trimM);
  }
  // Parapet + setback roof cap (replaces the floating oversized slab look)
  addBox(x, h + 0.14, z, w + 0.5, 0.28, d + 0.5, roofM);
  addBox(x, h + 0.55, z, w * 0.62, 0.62, d * 0.62, roofM);
  addBox(x, h + 1.0, z, w * 0.2, 0.34, d * 0.2, trimM); // roof vent/machine
  // Entry awning + lamps on the labelled front
  if (frontSign !== undefined) {
    const fz = z + frontSign * (d / 2 + 0.42);
    addBox(x, 2.0, fz, 1.9, 0.1, 0.9, trimM);
    for (const lx of [-1.05, 1.05]) {
      const lampM = new THREE.MeshStandardMaterial({ color: 0xffe9bd, emissive: 0xffd98a, emissiveIntensity: 0.8, roughness: 0.4 });
      addBox(x + lx, 1.62, z + frontSign * (d / 2 + 0.09), 0.12, 0.24, 0.12, lampM);
    }
    // Facade sign panel above the door (identity without the floating label)
    const signM = new THREE.MeshStandardMaterial({ color: signColor, roughness: 0.45, emissive: signColor, emissiveIntensity: 0.35 });
    addBox(x, 2.45, z + frontSign * (d / 2 + 0.06), 2.3, 0.5, 0.08, signM);
  }
}

function buildDoorBuilding(door) {
  const bodyMaterial = new THREE.MeshStandardMaterial({
    color: door.body,
    roughness: 0.76
  });
  const roofMaterial = new THREE.MeshStandardMaterial({
    color: door.roof,
    roughness: 0.68
  });
  const doorMaterial = new THREE.MeshStandardMaterial({
    color: 0x2f302a,
    roughness: 0.64
  });
  const padMaterial = new THREE.MeshStandardMaterial({
    color: door.sign,
    roughness: 0.52,
    emissive: door.sign,
    emissiveIntensity: 0.08
  });

  const frontSignDir = door.front === "south" ? 1 : -1;
  if (!USE_BLENDER_TOWN_ART) {
    addBox(door.x, door.height / 2, door.z, door.width, door.height, door.depth, bodyMaterial);
    addArchitecture(door.x, door.z, door.width, door.height, door.depth, bodyMaterial, door.roof, door.sign, frontSignDir);
  }

  const frontSign = frontSignDir;
  const faceZ = door.z + frontSign * (door.depth / 2 + 0.035);
  const triggerZ = door.z + frontSign * (door.depth / 2 + 0.95);
  const entranceZ = door.z + frontSign * (door.depth / 2 + 0.52);

  if (!USE_BLENDER_TOWN_ART) addBox(door.x, 0.78, faceZ, 1.08, 1.56, 0.08, doorMaterial);
  door.pad = addBox(door.x, 0.035, entranceZ, 2.05, 0.07, 1.0, padMaterial);
  door.trigger = {
    x: door.x,
    z: triggerZ,
    width: 2.4,
    depth: 1.9
  };

  if (!USE_BLENDER_TOWN_ART) {
    const label = createLabelSprite(door.label, {
      background: "rgba(13, 18, 20, 0.74)", foreground: "#f9fbf6", fontSize: 38, scale: 0.011
    });
    label.position.set(door.x, door.height + 0.72, door.z);
    scene.add(label);
  }

  buildingColliders.push({
    x: door.x,
    z: door.z,
    width: door.width,
    depth: door.depth
  });
  solidBlockers.push({ x: door.x, z: door.z, width: door.width, depth: door.depth, top: door.height });
}

// ---- 11/5: Heartbeat TV, Studio and Sparks buildings + the Town Crier sign -------------------------------
// Built in world coordinates and merged per material (walls, trim, roof, glass, signs, lights), so the three
// buildings cost about eight draw calls together. Walls and roofs use the same photographic surface cards as
// the art kit (brick, dark brick, limestone, slate), so they sit in the square's look.
// function + var, not const/let: buildTown() runs near the top of the file, before these lines (TDZ).
function townSignRows() { return ["TOWN CRIER · NEWS", "HEARTBEAT TV", "STUDIO", "SPARKS"]; }
var townSignTex = null;
function townSigns() {
  if (townSignTex) return townSignTex;
  const c = document.createElement("canvas"); c.width = 1024; c.height = 512; const g = c.getContext("2d");
  townSignRows().forEach((text, k) => {
    const y = k * 128;
    g.fillStyle = "#111c24"; g.fillRect(0, y, 1024, 128);
    g.strokeStyle = "#c9a85a"; g.lineWidth = 5; g.strokeRect(8, y + 8, 1008, 112);
    g.fillStyle = "#f0d38c"; g.textAlign = "center"; g.textBaseline = "middle";
    let fs = 76; g.font = "700 " + fs + "px Georgia, serif";
    while (g.measureText(text).width > 940 && fs > 30) { fs -= 4; g.font = "700 " + fs + "px Georgia, serif"; }
    g.fillText(text, 512, y + 68);
  });
  townSignTex = new THREE.CanvasTexture(c); townSignTex.colorSpace = THREE.SRGBColorSpace; townSignTex.anisotropy = 4;
  return townSignTex;
}
function signPlane(w, h, row, x, y, z, rotY) {
  const g = new THREE.PlaneGeometry(w, h); const uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setY(i, 1 - (row + 1 - uv.getY(i)) / 4);
  g.rotateY(rotY); g.translate(x, y, z); return g;
}
function townSignMaterial() {
  return new THREE.MeshStandardMaterial({ map: townSigns(), emissive: 0xffffff, emissiveMap: townSigns(), emissiveIntensity: 0.35, roughness: 0.5 });
}
function buildOwnDoorBuildings(list) {
  const geo = { brick: [], brickDark: [], limestone: [], trim: [], roof: [], glass: [], sign: [], lamp: [], red: [], door: [], sill: [] };
  const box = (key, x, y, z, w, h, d) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(x, y, z); geo[key].push(g); };
  const tri = (key, pts) => {   // flat triangles (roof slopes, gable ends) with simple uvs
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(new Array(pts.length / 3 * 2).fill(0.5), 2));
    g.computeVertexNormals(); geo[key].push(g);
  };
  for (const door of list) {
    const o = door.own, x = door.x, z = door.z, w = door.width, d = door.depth, h = door.height;
    const f = door.front === "south" ? 1 : -1, rotY = f > 0 ? 0 : Math.PI, fz = z + f * d / 2;
    box("trim", x, 0.14, z, w + 0.36, 0.28, d + 0.36);                                  // plinth
    box(o.wall, x, h / 2, z, w, h, d);                                                    // walls
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box("trim", x + sx * w / 2, h / 2, z + sz * d / 2, 0.3, h, 0.3);
    box("trim", x, h + 0.12, z, w + 0.4, 0.24, d + 0.4);                                 // cornice
    // slate gable roof, ridge along x (both slopes as two triangles each, wound outward)
    const y0 = h + 0.24, rh = 1.25, ox = w / 2 + 0.3, oz = d / 2 + 0.3;
    const A = [x - ox, y0, z - oz], B = [x + ox, y0, z - oz], C = [x + ox, y0 + rh, z], D = [x - ox, y0 + rh, z], E = [x - ox, y0, z + oz], F = [x + ox, y0, z + oz];
    tri("roof", [...A, ...D, ...C, ...A, ...C, ...B]);
    tri("roof", [...E, ...F, ...C, ...E, ...C, ...D]);
    const gh = rh * (d / 2) / oz;   // gable ends in the wall material
    tri(o.wall, [x - w / 2, y0, z + d / 2, x - w / 2, y0 + gh, z, x - w / 2, y0, z - d / 2]);
    tri(o.wall, [x + w / 2, y0, z - d / 2, x + w / 2, y0 + gh, z, x + w / 2, y0, z + d / 2]);
    // front: door, glass, two windows with sills, side windows, awning, lamps, sign board
    box("door", x, 1.0, fz + f * 0.04, 1.1, 2.0, 0.08);                                  // a wooden door in a dark frame
    box("trim", x, 2.03, fz + f * 0.06, 1.3, 0.08, 0.1); for (const ex of [-0.6, 0.6]) box("trim", x + ex, 1.0, fz + f * 0.06, 0.08, 2.0, 0.1);
    box("glass", x, 1.5, fz + f * 0.09, 0.6, 0.5, 0.02);
    for (const sx of [-1, 1]) {   // two framed front windows with a mullion and a stone-coloured sill
      const wx = x + sx * 1.6;
      box("glass", wx, 1.5, fz + f * 0.03, 1.0, 1.0, 0.04);
      box("trim", wx, 2.04, fz + f * 0.06, 1.12, 0.07, 0.08); box("trim", wx, 1.5, fz + f * 0.06, 0.05, 1.0, 0.08);
      for (const ex of [-0.53, 0.53]) box("trim", wx + ex, 1.5, fz + f * 0.06, 0.06, 1.08, 0.08);
      box("sill", wx, 0.95, fz + f * 0.08, 1.22, 0.07, 0.16);
    }
    for (const sx of [-1, 1]) for (const dz of [-0.8, 0.8]) {   // side windows
      const gx = x + sx * (w / 2 + 0.02);
      box("glass", gx, 1.55, z + dz, 0.04, 0.9, 0.8); box("sill", gx + sx * 0.05, 1.07, z + dz, 0.12, 0.06, 0.95);
    }
    box("trim", x, 2.25, fz + f * 0.45, 1.9, 0.1, 0.9);
    for (const lx of [-0.8, 0.8]) box("lamp", x + lx, 1.95, fz + f * 0.1, 0.12, 0.22, 0.12);
    box("trim", x, h - 0.45, fz + f * 0.05, 3.5, 0.6, 0.08);
    geo.sign.push(signPlane(3.3, 3.3 / 8, o.row, x, h - 0.45, fz + f * 0.1, rotY));
    if (o.mast) {   // TV: a mast with rings and a red beacon
      const mx = x + 1.3, my = y0 + rh * 0.4;
      const m = new THREE.CylinderGeometry(0.06, 0.14, 4.2, 6); m.translate(mx, my + 2.1, z); geo.trim.push(m);
      for (const [yy, r] of [[1.2, 0.55], [2.2, 0.38], [3.1, 0.24]]) { const ring = new THREE.CylinderGeometry(r, r, 0.05, 8); ring.translate(mx, my + yy, z); geo.trim.push(ring); }
      const bulb = new THREE.SphereGeometry(0.13, 8, 6); bulb.translate(mx, my + 4.3, z); geo.red.push(bulb);
    }
    if (o.rec) box("red", x, 2.14, fz + f * 0.13, 0.9, 0.12, 0.06);                      // Studio: the red RECORDING bar
  }
  const mats = {
    brick: hbSurface("brickRed", { grimeHeight: 1.4, grime: 0.5 }),
    brickDark: hbSurface("brickRed", { color: 0x9c968f, grime: 0.5, grimeHeight: 1.5, gamma: 0.86, gain: 1.05 }),
    limestone: hbSurface("limestone", { grime: 0.4, grimeHeight: 1.3, tile: [1.6, 1.6] }),
    roof: hbSurface("roof", { grime: 0, dust: 0.55, macro: 0.6 }),
    trim: new THREE.MeshStandardMaterial({ color: 0x1d262b, roughness: 0.7 }),
    door: hbSurface("wood", { grime: 0.35, grimeHeight: 0.9 }),
    sill: hbSurface("limestone", { tile: [1.2, 1.2], grime: 0.5, grimeHeight: 0.5, dust: 0.5 }),
    glass: new THREE.MeshStandardMaterial({ color: 0x0e1a22, roughness: 0.25, metalness: 0.1, emissive: 0x2a4b5e, emissiveIntensity: 0.35 }),
    sign: townSignMaterial(),
    lamp: new THREE.MeshStandardMaterial({ color: 0xffe9bd, emissive: 0xffd98a, emissiveIntensity: 0.8, roughness: 0.4 }),
    red: new THREE.MeshStandardMaterial({ color: 0x5a0a0a, emissive: 0xff3a2a, emissiveIntensity: 1.2, roughness: 0.4 }),
  };
  for (const [k, parts] of Object.entries(geo)) {
    if (!parts.length) continue;
    const merged = mergeGeometries(parts.map((g) => (g.index ? g.toNonIndexed() : g)), false);
    if (!merged) continue;
    const mesh = new THREE.Mesh(merged, mats[k]);
    mesh.castShadow = k !== "sign" && k !== "glass"; mesh.receiveShadow = true; mesh.name = "TownSquareNewDoors_" + k;
    scene.add(mesh);
  }
}
// A new sign over an art-kit building's own board (the Workshop's read WORKSHOP, upside down).
function buildTownSquareSigns() {
  for (const door of doors) {
    if (!door.newSign) continue;
    const f = door.front === "south" ? 1 : -1, fz = door.z + f * (door.depth / 2 + 0.42);
    const back = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.72, 0.3), new THREE.MeshStandardMaterial({ color: 0x111c24, roughness: 0.6 }));
    back.position.set(door.x, 2.5, fz - f * 0.16); scene.add(back);
    const m = new THREE.Mesh(signPlane(3.25, 3.25 / 8, door.newSign.row, door.x, 2.5, fz + f * 0.005, f > 0 ? 0 : Math.PI), townSignMaterial());
    m.name = "TownSquareSign_" + door.id; scene.add(m);
  }
}

function buildStructure(b) {
  const bodyMaterial = new THREE.MeshStandardMaterial({ color: b.body, roughness: 0.78 });
  const structFront = b.face === "south" ? 1 : b.face === "north" ? -1 : undefined;
  if (!USE_BLENDER_TOWN_ART) {
    addBox(b.x, b.height / 2, b.z, b.width, b.height, b.depth, bodyMaterial);
    addArchitecture(b.x, b.z, b.width, b.height, b.depth, bodyMaterial, b.roof, b.roof, structFront);

    const doorMaterial = new THREE.MeshStandardMaterial({ color: 0x2f302a, roughness: 0.64 });
    const dw = 1.05, dh = 1.7, dt = 0.08;
    if (b.face === "north") addBox(b.x, dh / 2, b.z - b.depth / 2 - dt / 2, dw, dh, dt, doorMaterial);
    else if (b.face === "south") addBox(b.x, dh / 2, b.z + b.depth / 2 + dt / 2, dw, dh, dt, doorMaterial);
    else if (b.face === "east") addBox(b.x + b.width / 2 + dt / 2, dh / 2, b.z, dt, dh, dw, doorMaterial);
    else if (b.face === "west") addBox(b.x - b.width / 2 - dt / 2, dh / 2, b.z, dt, dh, dw, doorMaterial);
  }

  if (b.path || b.room) {
    const off = 1.1;
    let tx = b.x, tz = b.z, tw = b.width, td = b.depth;
    if (b.face === "north") { tz = b.z - b.depth / 2 - off; td = 2.4; }
    else if (b.face === "south") { tz = b.z + b.depth / 2 + off; td = 2.4; }
    else if (b.face === "east") { tx = b.x + b.width / 2 + off; tw = 2.4; }
    else if (b.face === "west") { tx = b.x - b.width / 2 - off; tw = 2.4; }
    b.trigger = { x: tx, z: tz, width: tw, depth: td };
    doorStructures.push(b);
  }

  if (b.windows && !USE_BLENDER_TOWN_ART) {
    const winMaterial = new THREE.MeshStandardMaterial({
      color: 0xdfeefb, emissive: 0x9fb9d8, emissiveIntensity: 0.22, roughness: 0.4
    });
    const rows = Math.max(2, Math.floor(b.height / 1.5));
    for (let r = 0; r < rows; r++) {
      const wy = 0.95 + r * 1.4;
      if (wy > b.height - 0.4) break;
      for (const wx of [-b.width / 4, b.width / 4]) {
        addBox(b.x + wx, wy, b.z + b.depth / 2 + 0.03, 0.7, 0.6, 0.06, winMaterial);
        addBox(b.x + wx, wy, b.z - b.depth / 2 - 0.03, 0.7, 0.6, 0.06, winMaterial);
      }
    }
  }

  if (!USE_BLENDER_TOWN_ART) {
    const label = createLabelSprite(b.label, {
      background: "rgba(13, 18, 20, 0.74)", foreground: "#f4f8ff", fontSize: 34, scale: 0.01
    });
    label.position.set(b.x, b.height + 0.72, b.z);
    scene.add(label);
  }

  buildingColliders.push({ x: b.x, z: b.z, width: b.width, depth: b.depth });
}

function buildPlot(plot, index) {
  const fillMaterial = new THREE.MeshStandardMaterial({
    color: 0x8bae78,
    roughness: 0.9
  });
  const railMaterial = new THREE.MeshStandardMaterial({
    color: 0xf1d07a,
    roughness: 0.62
  });

  addBox(plot.x, 0.025, plot.z, plot.width, 0.05, plot.depth, fillMaterial);
  addBox(plot.x, 0.09, plot.z - plot.depth / 2, plot.width, 0.18, 0.12, railMaterial);
  addBox(plot.x, 0.09, plot.z + plot.depth / 2, plot.width, 0.18, 0.12, railMaterial);
  addBox(plot.x - plot.width / 2, 0.09, plot.z, 0.12, 0.18, plot.depth, railMaterial);
  addBox(plot.x + plot.width / 2, 0.09, plot.z, 0.12, 0.18, plot.depth, railMaterial);

  const signPost = new THREE.Mesh(
    new THREE.BoxGeometry(0.12, 1.15, 0.12),
    new THREE.MeshStandardMaterial({ color: 0x64513a, roughness: 0.8 })
  );
  signPost.position.set(plot.x, 0.58, plot.z);
  signPost.castShadow = true;
  scene.add(signPost);

  const label = createLabelSprite("Your space here", {
    background: "rgba(20, 28, 24, 0.78)",
    foreground: "#fff5d6",
    fontSize: 28,
    scale: 0.007
  });
  label.position.set(plot.x, 1.28, plot.z);
  scene.add(label);

  plotList[index] = {
    index,
    x: plot.x,
    z: plot.z,
    width: plot.width,
    depth: plot.depth,
    trigger: { x: plot.x, z: plot.z, width: plot.width + 1.8, depth: plot.depth + 1.8 },
    claimed: false,
    built: false,
    sign: label
  };
}

function addGroundRect(x, z, width, depth, color) {
  const material = makePavingMaterial(color);
  const rect = new THREE.Mesh(new THREE.BoxGeometry(width, 0.04, depth), material);
  rect.position.set(x, 0.025, z);
  rect.receiveShadow = true;
  scene.add(rect);
}

function makeGroundMaterial() {
  // Photographic lawn projected at a measured 2 m tile. The previous version was
  // a 256 px hand-drawn speckle stretched over 6.67 m per tile (~38 px/m), which
  // is why the ground read as a flat green plane from any distance.
  // Grime is off: a lawn does not accumulate dirt toward y=0, it IS y=0.
  if (HB_LEGACY) return makeGroundMaterialLegacy();
  return hbSurface("grass", { grime: 0, dust: 0.12, macro: 0.6 });
}

function makeGroundMaterialLegacy() {
  const canvasTexture = document.createElement("canvas");
  canvasTexture.width = 256;
  canvasTexture.height = 256;
  const ctx = canvasTexture.getContext("2d");
  ctx.fillStyle = "#445f46";
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2600; i++) {
    const x = (i * 73 + (i % 17) * 19) % 256;
    const y = (i * 109 + (i % 23) * 11) % 256;
    const shade = i % 4 === 0 ? "#718166" : i % 4 === 1 ? "#304d39" : i % 4 === 2 ? "#536c4c" : "#879073";
    ctx.fillStyle = shade;
    ctx.globalAlpha = 0.08 + (i % 5) * 0.025;
    ctx.fillRect(x, y, 1 + (i % 2), 1 + ((i + 1) % 2));
  }
  ctx.globalAlpha = 0.22;
  ctx.lineWidth = 0.7;
  for (let i = 0; i < 420; i++) {
    const x = (i * 47) % 256, y = (i * 83) % 256;
    ctx.strokeStyle = i % 3 ? "#9aa382" : "#263d2c";
    ctx.beginPath(); ctx.moveTo(x, y + 3); ctx.lineTo(x + ((i % 5) - 2) * 0.5, y); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  const texture = new THREE.CanvasTexture(canvasTexture);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(18, 18);
  texture.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
  return new THREE.MeshStandardMaterial({ map: texture, roughness: 0.98, color: 0xd8e0d4 });
}

function makePavingMaterial(color) {
  // The plaza reads at walking distance, so it gets the granite setts; the wider
  // radial paths get broomed concrete. Both are projected at their real tile size
  // instead of a 96 px grid drawn at repeat 3.
  if (HB_LEGACY) return makePavingMaterialLegacy(color);
  const plaza = color === 0xc7bc9b;
  return plaza
    ? hbSurface("paving", { grime: 0.3, grimeHeight: 0.4, dust: 0.2 })
    : hbSurface("concrete", { grime: 0.34, grimeHeight: 0.5, dust: 0.25, tile: [2.2, 2.2] });
}

function makePavingMaterialLegacy(color) {
  const canvasTexture = document.createElement("canvas");
  canvasTexture.width = 96;
  canvasTexture.height = 96;
  const ctx = canvasTexture.getContext("2d");
  const base = `#${new THREE.Color(color).getHexString()}`;
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 96, 96);
  ctx.strokeStyle = "rgba(47, 45, 42, 0.28)";
  ctx.lineWidth = 2;
  for (let x = 0; x <= 96; x += 24) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 96);
    ctx.stroke();
  }
  for (let y = 0; y <= 96; y += 24) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(96, y);
    ctx.stroke();
  }
  ctx.fillStyle = "rgba(255,255,255,0.08)";
  for (let i = 0; i < 180; i++) {
    ctx.fillRect((i * 19 + (i % 7) * 3) % 96, (i * 31 + (i % 11) * 2) % 96, 1 + (i % 2), 1);
  }
  const texture = new THREE.CanvasTexture(canvasTexture);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(3, 3);
  texture.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
  return new THREE.MeshStandardMaterial({ map: texture, roughness: 0.94, color: 0xd8d5ce });
}

function benchRotationToward(x, z, targetX = 0, targetZ = 0) {
  const dx = targetX - x;
  const dz = targetZ - z;
  return Math.atan2(-dx, -dz);
}

function addBench(x, z, rotationY) {
  const seatMaterial = propMaterial("wood") || new THREE.MeshStandardMaterial({ color: 0x6f3e24, roughness: 0.82 });
  const legMaterial = new THREE.MeshStandardMaterial({ color: 0x242b2d, roughness: 0.48, metalness: 0.55 });
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  group.rotation.y = rotationY;
  for (let i = 0; i < 5; i++) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.065, 0.065), seatMaterial);
    slat.position.set(0, 0.55, -0.17 + i * 0.085); slat.castShadow = true; group.add(slat);
  }
  for (let i = 0; i < 5; i++) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.065, 0.055), seatMaterial);
    slat.position.set(0, 0.72 + i * 0.105, 0.23); slat.castShadow = true; group.add(slat);
  }
  for (const lx of [-0.72, 0.72]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.52, 0.34), legMaterial);
    leg.position.set(lx, 0.29, 0); leg.castShadow = true; group.add(leg);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.42), legMaterial);
    arm.position.set(lx, 0.78, 0.03); arm.castShadow = true; group.add(arm);
  }
  scene.add(group);
}

// Placed props are built here, NOT from the town GLB, so they were still wearing
// the original flat materials after the surface work landed — a row of placed
// trees next to a town tree made the difference obvious. propMaterial() routes
// them through the same cards as everything else.
function propMaterial(kind) {
  if (HB_LEGACY) return null;
  try {
    if (kind === "bark") return hbSurface("bark", { local: true, tile: [0.9, 0.9], grime: 0.3, grimeHeight: 1.0 });
    if (kind === "wood") return hbSurface("wood", { local: true, tile: [1.4, 1.4], grime: 0.35, grimeHeight: 0.7 });
    if (kind === "stone") return hbSurface("limestone", { local: true, tile: [1.0, 1.0], grime: 0.5, grimeHeight: 0.5 });
    if (kind === "concrete") return hbSurface("concrete", { local: true, tile: [1.2, 1.2], grime: 0.45, grimeHeight: 0.5 });
  } catch (e) {}
  return null;
}

function addTree(x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z);
  const trunkM = propMaterial("bark") || new THREE.MeshStandardMaterial({ color: 0x4b2d1d, roughness: 0.96 });
  const useCards = !HB_LEGACY && canopyEnabled();
  // With leaf cards carrying the silhouette the crown spheres become interior
  // shade, exactly as for the town trees. Without cards they stay as they were.
  const crownColors = useCards ? [0x183324, 0x22432b, 0x2f4a2e] : [0x234f36, 0x356842, 0x4f7448];
  const leafMats = crownColors.map((color) => new THREE.MeshStandardMaterial({ color, roughness: 0.94 }));
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.23, 2.05, 10), trunkM);
  trunk.position.y = 1.02; trunk.castShadow = true; g.add(trunk);
  const branches = [[-0.34, 1.62, 0.72], [0.34, 1.72, -0.72], [-0.16, 1.82, -0.48]];
  for (const [bx, by, rz] of branches) {
    const branch = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.07, 0.95, 8), trunkM);
    branch.position.set(bx * 0.55, by, bx * 0.24); branch.rotation.z = rz; branch.rotation.x = bx * 0.5; branch.castShadow = true; g.add(branch);
  }
  // Unlike the town trees these crowns are ours to resize. With cards carrying
  // the silhouette the spheres shrink to an interior shade core — left at full
  // size they reach ±1.48 and swallow the cards, which is what made the tree
  // read as two separate objects.
  const crownShrink = useCards ? 0.62 : 1;
  const crowns = [[-0.55, 2.45, 0.05, 0.86], [0.53, 2.48, -0.06, 0.9], [-0.12, 2.62, -0.48, 0.84], [0.05, 2.7, 0.48, 0.8], [0, 3.05, 0, 1.06]];
  crowns.forEach(([cx, cy, cz, s], i) => {
    const crown = new THREE.Mesh(new THREE.IcosahedronGeometry(s * crownShrink, 1), leafMats[i % leafMats.length]);
    crown.position.set(cx * crownShrink, useCards ? 2.72 + (cy - 2.72) * crownShrink : cy, cz * crownShrink);
    crown.scale.set(1.08, 0.88, 0.96); crown.castShadow = true; g.add(crown);
  });
  if (useCards) {
    try {
      // One merged mesh per placed tree — a placed prop can be removed at any
      // time, so it cannot join the static town canopy batch.
      // Shell sits inside the shrunken crown mass (±0.92) and overhangs it.
      const geo = canopyGeometry({
        cx: 0, cy: 2.76, cz: 0, rx: 0.82, ry: 0.55, rz: 0.78,
        cards: canopyCardCount(), size: 1.5,
        // Position-derived seed: the same spot always grows the same tree, on
        // every client, without needing to sync anything.
        seed: (Math.round(x * 73.3) * 2654435761 + Math.round(z * 91.7) * 40503) >>> 0,
      });
      const cards = new THREE.Mesh(geo, leafMaterial(THREE, renderer));
      cards.castShadow = true; cards.receiveShadow = true;
      g.add(cards);
    } catch (e) {}
  }
  scene.add(g);
}

// ---- starter prop catalog (code-built; used by Build Mode + zones) ----
function addTable(x, z) {
  const wood = propMaterial("wood") || new THREE.MeshStandardMaterial({ color: 0x8a6240, roughness: 0.74 });
  const metal = new THREE.MeshStandardMaterial({ color: 0x3d433d, roughness: 0.6 });
  const g = new THREE.Group(); g.position.set(x, 0, z);
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.08, 16), wood);
  top.position.y = 0.74; top.castShadow = true; g.add(top);
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.74, 10), metal);
  post.position.y = 0.37; g.add(post);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.06, 14), metal);
  base.position.y = 0.03; g.add(base);
  scene.add(g);
}
function addChair(x, z, rotationY) {
  const wood = propMaterial("wood") || new THREE.MeshStandardMaterial({ color: 0x9a6b45, roughness: 0.76 });
  const leg = new THREE.MeshStandardMaterial({ color: 0x3d433d, roughness: 0.66 });
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rotationY || 0;
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.1, 0.5), wood);
  seat.position.y = 0.46; seat.castShadow = true; g.add(seat);
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 0.09), wood);
  back.position.set(0, 0.72, -0.205); back.castShadow = true; g.add(back);
  for (const lx of [-0.19, 0.19]) for (const lz of [-0.19, 0.19]) {
    const l = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.46, 0.07), leg);
    l.position.set(lx, 0.23, lz); g.add(l);
  }
  scene.add(g);
}
function addStreetlight(x, z) {
  const poleM = new THREE.MeshStandardMaterial({ color: 0x2f343a, roughness: 0.6, metalness: 0.2 });
  const glowM = new THREE.MeshStandardMaterial({ color: 0xfff2c4, roughness: 0.4, emissive: 0xffe39a, emissiveIntensity: 0.9 });
  const g = new THREE.Group(); g.position.set(x, 0, z);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 3.2, 12), poleM);
  pole.position.y = 1.6; pole.castShadow = true; g.add(pole);
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.18, 0.5), poleM);
  head.position.y = 3.2; g.add(head);
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 8), glowM);
  lamp.position.y = 3.06; g.add(lamp);
  scene.add(g);
}
function addPlanter(x, z) {
  const useCards = !HB_LEGACY && canopyEnabled();
  const boxM = propMaterial("stone") || new THREE.MeshStandardMaterial({ color: 0x6f5a44, roughness: 0.82 });
  const greenM = new THREE.MeshStandardMaterial({ color: useCards ? 0x1d3a26 : 0x4c8a55, roughness: 0.8 });
  const g = new THREE.Group(); g.position.set(x, 0, z);
  const tub = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.42, 0.7), boxM);
  tub.position.y = 0.21; tub.castShadow = true; tub.receiveShadow = true; g.add(tub);
  const bush = new THREE.Mesh(new THREE.SphereGeometry(useCards ? 0.30 : 0.42, 12, 9), greenM);
  bush.position.y = 0.68; bush.castShadow = true; g.add(bush);
  if (useCards) {
    try {
      // Shell inside the 0.30 core, overhanging it by ~0.3 m.
      const geo = canopyGeometry({
        cx: 0, cy: 0.70, cz: 0, rx: 0.24, ry: 0.17, rz: 0.24,
        cards: 8, size: 0.62,
        seed: (Math.round(x * 53.1) * 2246822519 + Math.round(z * 17.3) * 3266489917) >>> 0,
      });
      const cards = new THREE.Mesh(geo, leafMaterial(THREE, renderer));
      cards.castShadow = true; g.add(cards);
    } catch (e) {}
  }
  scene.add(g);
}
function addFence(x1, z1, x2, z2) {
  const woodM = propMaterial("wood") || new THREE.MeshStandardMaterial({ color: 0x7c6047, roughness: 0.82 });
  const dx = x2 - x1, dz = z2 - z1, len = Math.hypot(dx, dz);
  if (len < 0.001) return;
  const g = new THREE.Group();
  g.position.set((x1 + x2) / 2, 0, (z1 + z2) / 2);
  g.rotation.y = Math.atan2(dx, dz);
  for (const ry of [0.85, 0.5]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.1, len), woodM);
    rail.position.set(0, ry, 0); rail.castShadow = true; g.add(rail);
  }
  const posts = Math.max(2, Math.round(len / 1.2));
  for (let i = 0; i <= posts; i++) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.05, 0.12), woodM);
    p.position.set(0, 0.52, -len / 2 + (len * i) / posts); p.castShadow = true; g.add(p);
  }
  scene.add(g);
  if (Math.abs(dz) < 0.001) buildingColliders.push({ x: (x1 + x2) / 2, z: z1, width: Math.abs(dx), depth: 0.25 });
  else if (Math.abs(dx) < 0.001) buildingColliders.push({ x: x1, z: (z1 + z2) / 2, width: 0.25, depth: Math.abs(dz) });
}
function addPath(x1, z1, x2, z2, width) {
  const w = width || 1.6, dx = x2 - x1, dz = z2 - z1, len = Math.hypot(dx, dz);
  if (len < 0.001) return;
  const rect = new THREE.Mesh(new THREE.BoxGeometry(w, 0.05, len), makePavingMaterial(0xc7bc9b));
  rect.position.set((x1 + x2) / 2, 0.03, (z1 + z2) / 2);
  rect.rotation.y = Math.atan2(dx, dz);
  rect.receiveShadow = true; scene.add(rect);
}
function addFenceSegment(x, z, rotationY) {
  const woodM = propMaterial("wood") || new THREE.MeshStandardMaterial({ color: 0x7c6047, roughness: 0.82 });
  const ry = rotationY || 0, len = 3;
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry;
  for (const railY of [0.85, 0.5]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.1, len), woodM);
    rail.position.set(0, railY, 0); rail.castShadow = true; g.add(rail);
  }
  for (let i = 0; i <= 2; i++) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.05, 0.12), woodM);
    post.position.set(0, 0.52, -len / 2 + (len * i) / 2); post.castShadow = true; g.add(post);
  }
  scene.add(g);
  const sn = Math.abs(Math.sin(ry)), cs = Math.abs(Math.cos(ry));
  if (cs > 0.92) buildingColliders.push({ x: x, z: z, width: 0.25, depth: len });
  else if (sn > 0.92) buildingColliders.push({ x: x, z: z, width: len, depth: 0.25 });
}
function addCafeCounter(x, z, rotationY) {
  const woodM = propMaterial("wood") || new THREE.MeshStandardMaterial({ color: 0x6b4a30, roughness: 0.76 });
  const topM = propMaterial("stone") || new THREE.MeshStandardMaterial({ color: 0xc9b48c, roughness: 0.6 });
  const signM = new THREE.MeshStandardMaterial({ color: 0xb6483b, roughness: 0.66 });
  const ry = rotationY || 0;
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry;
  const body = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.05, 0.8), woodM);
  body.position.y = 0.52; body.castShadow = true; body.receiveShadow = true; g.add(body);
  const top = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.1, 0.95), topM);
  top.position.y = 1.08; top.castShadow = true; g.add(top);
  const sign = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.55, 0.09), signM);
  sign.position.set(0, 1.75, 0); sign.castShadow = true; g.add(sign);
  scene.add(g);
  const wide = Math.abs(Math.cos(ry)) > 0.5;
  buildingColliders.push({ x: x, z: z, width: wide ? 2.8 : 0.95, depth: wide ? 0.95 : 2.8 });
}

function addSolid(x, z, width, depth, top) {
  buildingColliders.push({ x: x, z: z, width: width, depth: depth });
  solidBlockers.push({ x: x, z: z, width: width, depth: depth, top: top });
}
function addBox(x, y, z, width, height, depth, material) {
  const box = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), material);
  box.position.set(x, y, z);
  box.castShadow = true;
  box.receiveShadow = true;
  scene.add(box);
  return box;
}

// ---- real people (Jaron 9/27-28: realistic characters everywhere, no Roblox look). The Loft's MetaHumans walk the town:
// the old figure shows first and the person swaps in when their file arrives (1-3 MB each, cached per person). Shirt and
// trouser colours come from each player's own look, so their choices still show. ?legacy keeps the old figures.
let peopleRoster = null; const peopleFiles = new Map();
function peopleList() {
  if (!peopleRoster) peopleRoster = fetch("/homes/people/people.json", { cache: "no-cache" }).then((r) => r.json()).then((j) => j.people || []).catch(() => []);
  return peopleRoster;
}
function personFile(file) {
  if (!peopleFiles.has(file)) peopleFiles.set(file, new GLTFLoader().loadAsync("/homes/people/" + file));
  return peopleFiles.get(file);
}
function personHash(name) { let h = 0; for (const ch of String(name || "Guest")) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; }   // same pick as the Loft
async function swapInPerson(group, look, name, ghost) {
  if (HB_LEGACY) return;
  try {
    const list = await peopleList(); if (!list.length) return;
    const pick = list.find((p) => p.id === look.person) || list[personHash(name) % list.length];
    const gl = await personFile(pick.file);
    const body = cloneSkinned(gl.scene); body.rotation.y = Math.PI;   // the people face +Z; town figures face -Z
    body.traverse((m) => {
      if (!m.isMesh) return;
      m.frustumCulled = false; m.castShadow = !ghost; m.receiveShadow = !ghost;
      const mt = m.material = m.material.clone(); const n = mt.name || "";
      if (/^Shirt/.test(n) && look.shirt) mt.color.set(look.shirt);
      else if (/^(Pants|Shorts)/.test(n) && look.pants) mt.color.set(look.pants);
      if (/^HairCard/.test(n)) { mt.transparent = false; mt.alphaTest = 0.38; mt.side = THREE.DoubleSide; }
      if (ghost) { mt.transparent = true; mt.opacity = 0.58; mt.depthWrite = false; mt.alphaTest = 0; }
    });
    for (const c of [...group.children]) if (!c.isSprite && !c.userData?.heldTag) group.remove(c);   // keep the name tag and anything held
    group.add(body);
    // 11/5 perf: people used to be drawn even when behind you (frustumCulled off, ~250 draws a frame on a phone).
    // Give each skinned part a real bounding sphere from its own posed vertices, padded for arm/leg swing, and let
    // three.js cull it like everything else. If anything goes wrong the part simply stays always-drawn, as before.
    try {
      group.updateMatrixWorld(true);
      body.traverse((m) => {
        if (!m.isSkinnedMesh || typeof m.computeBoundingSphere !== "function") return;
        m.computeBoundingSphere();
        if (m.boundingSphere && Number.isFinite(m.boundingSphere.radius) && m.boundingSphere.radius > 0) { m.boundingSphere.radius *= 1.6; m.frustumCulled = true; }
      });
    } catch (e) {}
    const mixer = new THREE.AnimationMixer(body), acts = {};
    for (const clip of gl.animations) acts[clip.name] = mixer.clipAction(clip);
    group.userData.rigParts = null;
    group.userData.person = { mixer, acts, state: null, t: performance.now(), id: pick.id };
  } catch (e) { try { console.warn("[HB] person", e); } catch (e2) {} }
}
function buildAvatarBody(look, name, ghost) {
  const g = buildAvatarBodyFigure(look, name, ghost);
  swapInPerson(g, look, name, ghost);
  return g;
}
function buildAvatarBodyFigure(look, name, ghost) {
  const authored = cloneTownAvatar(look, name, ghost);
  if (authored) return authored;
  const group = new THREE.Group();
  const op = ghost ? 0.78 : 1;
  const M = (hex, extra) => new THREE.MeshStandardMaterial(Object.assign({ color: new THREE.Color(hex), roughness: 0.62, metalness: 0.02, transparent: !!ghost, opacity: op }, extra || {}));
  const darkM = M("#172024", { roughness: 0.82 });
  if (look.body === "classic") {
    const bodyM = M(look.color, { roughness: 0.56 });
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.42, 1.12, 14), bodyM);
    body.position.y = 0.75; body.castShadow = !ghost; group.add(body);
    addAvatarPattern(group, look, ghost);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 12), bodyM);
    head.position.y = 1.46; head.castShadow = !ghost; group.add(head);
    const face = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.08, 0.045), darkM);
    face.position.set(0, 1.48, -0.245); group.add(face);
  } else {
    // Shaped person: capsule limbs, tapered torso, sphere joints — reads as
    // a stylized human, not a stack of rectangles (visual-direction brief).
    const bw = look.build === "slim" ? 0.84 : look.build === "broad" ? 1.22 : 1;
    const skinM = M(look.skin), shirtM = M(look.shirt, { roughness: 0.7 }), pantsM = M(look.pants, { roughness: 0.72 }), hairM = M(look.hair, { roughness: 0.85 });
    const legX = 0.125 * bw, armX = 0.27 * bw;
    const legGeo = new THREE.CapsuleGeometry(0.078, 0.4, 3, 10);
    const lL = new THREE.Mesh(legGeo, pantsM); lL.position.set(-legX, 0.34, 0); lL.castShadow = !ghost; group.add(lL);
    const rL = new THREE.Mesh(legGeo, pantsM); rL.position.set(legX, 0.34, 0); rL.castShadow = !ghost; group.add(rL);
    const footGeo = new THREE.SphereGeometry(0.095, 10, 7);
    const lF = new THREE.Mesh(footGeo, darkM); lF.scale.set(1, 0.6, 1.55); lF.position.set(-legX, 0.06, 0.03); group.add(lF);
    const rF = new THREE.Mesh(footGeo, darkM); rF.scale.set(1, 0.6, 1.55); rF.position.set(legX, 0.06, 0.03); group.add(rF);
    const hips = new THREE.Mesh(new THREE.SphereGeometry(0.16 * bw, 12, 8), pantsM);
    hips.scale.set(1.1, 0.6, 0.78); hips.position.y = 0.62; hips.castShadow = !ghost; group.add(hips);
    const torsoDepth = 0.27 * (0.92 + 0.08 * bw);
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.2 * bw, 0.155 * bw, 0.58, 12), shirtM);
    torso.scale.z = 0.74; torso.position.y = 0.95; torso.castShadow = !ghost; group.add(torso);
    addPersonPattern(group, look, ghost, bw, torsoDepth);
    const shGeo = new THREE.SphereGeometry(0.085 * bw, 10, 7);
    const lS = new THREE.Mesh(shGeo, shirtM); lS.position.set(-armX * 0.93, 1.19, 0); group.add(lS);
    const rS = new THREE.Mesh(shGeo, shirtM); rS.position.set(armX * 0.93, 1.19, 0); group.add(rS);
    const armGeo = new THREE.CapsuleGeometry(0.058, 0.32, 3, 10);
    const lA = new THREE.Mesh(armGeo, shirtM); lA.position.set(-armX, 0.96, 0); lA.rotation.z = 0.07; lA.castShadow = !ghost; group.add(lA);
    const rA = new THREE.Mesh(armGeo, shirtM); rA.position.set(armX, 0.96, 0); rA.rotation.z = -0.07; rA.castShadow = !ghost; group.add(rA);
    const handGeo = new THREE.SphereGeometry(0.065, 10, 7);
    const lH = new THREE.Mesh(handGeo, skinM); lH.position.set(-armX - 0.025, 0.72, 0); group.add(lH);
    const rH = new THREE.Mesh(handGeo, skinM); rH.position.set(armX + 0.025, 0.72, 0); group.add(rH);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.09, 10), skinM);
    neck.position.y = 1.28; group.add(neck);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.185, 18, 14), skinM);
    head.scale.set(0.95, 1.1, 0.95); head.position.y = 1.47; head.castShadow = !ghost; group.add(head);
    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.198, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.58), hairM);
    hair.scale.copy(head.scale); hair.position.y = 1.485; group.add(hair);
    const eyes = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.036, 0.04), darkM);
    eyes.position.set(0, 1.49, -0.168); group.add(eyes);
  }
  const label = createLabelSprite(name || "Guest", {
    background: ghost ? "rgba(11, 16, 18, 0.62)" : "rgba(11, 16, 18, 0.72)",
    foreground: ghost ? "#dfe6ec" : "#ffffff",
    fontSize: ghost ? 27 : 30, scale: 0.0065, depthTest: true
  });
  label.position.set(0, 2.04, 0); group.add(label);
  return group;
}

function addPersonPattern(group, look, ghost, bw, depth) {
  if (!look || look.pattern === "plain") return;
  const op = ghost ? 0.7 : 1;
  const w = 0.44 * bw, d = depth;
  if (look.pattern === "stripe") {
    const m = new THREE.MeshStandardMaterial({ color: 0xf5fbff, roughness: 0.5, transparent: ghost, opacity: op });
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(w + 0.02, 0.15, d + 0.02), m);
    stripe.position.y = 0.93; stripe.castShadow = !ghost; group.add(stripe);
  } else if (look.pattern === "band") {
    const m = new THREE.MeshStandardMaterial({ color: 0xf5fbff, roughness: 0.5, transparent: ghost, opacity: op });
    const sash = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.82, 0.05), m);
    sash.position.set(-0.05, 0.95, -(d / 2 + 0.02)); sash.rotation.z = -0.5; sash.castShadow = !ghost; group.add(sash);
  } else if (look.pattern === "glow") {
    const m = new THREE.MeshStandardMaterial({ color: 0xdffcff, emissive: 0x74e5ff, emissiveIntensity: ghost ? 0.45 : 0.8, transparent: true, opacity: ghost ? 0.45 : 0.7 });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(Math.max(w, d) * 0.62 + 0.06, 0.03, 8, 28), m);
    ring.position.y = 1.04; ring.rotation.x = Math.PI / 2; group.add(ring);
  }
}

function addAvatarPattern(group, appearance, ghost) {
  const opacity = ghost ? 0.7 : 1;
  const markMaterial = new THREE.MeshStandardMaterial({
    color: 0xf5fbff,
    roughness: 0.5,
    metalness: 0.02,
    transparent: ghost,
    opacity
  });
  if (appearance.pattern === "stripe") {
    const stripe = new THREE.Mesh(new THREE.CylinderGeometry(0.355, 0.435, 0.12, 14, 1, true), markMaterial);
    stripe.position.y = 0.88;
    stripe.castShadow = !ghost;
    group.add(stripe);
  } else if (appearance.pattern === "band") {
    const sash = new THREE.Mesh(new THREE.BoxGeometry(0.13, 1.0, 0.07), markMaterial);
    sash.position.set(-0.08, 0.86, -0.34);
    sash.rotation.z = -0.52;
    sash.castShadow = !ghost;
    group.add(sash);
  } else if (appearance.pattern === "glow") {
    const glow = new THREE.Mesh(
      new THREE.TorusGeometry(0.48, 0.025, 8, 28),
      new THREE.MeshStandardMaterial({
        color: 0xdffcff,
        emissive: 0x74e5ff,
        emissiveIntensity: ghost ? 0.45 : 0.75,
        transparent: true,
        opacity: ghost ? 0.42 : 0.68
      })
    );
    glow.position.y = 1.12;
    glow.rotation.x = Math.PI / 2;
    group.add(glow);
  }
}

function createRemote(player) {
  const appearance = normalizeAppearance(player.appearance || { color: player.color }, player.id || player.name || "Guest");
  const group = buildAvatarBody(appearance, player.name || "Guest", false);
  group.position.set(player.x, remoteGroundY(player), player.z);
  group.scale.y = player.stance === "crouch" ? 0.72 : 1;
  group.rotation.y = player.yaw;
  if (player.holding) setHeldOnGroup(group, player.holding);
  return {
    group,
    appearanceKey: appearanceSignature(appearance),
    target: new THREE.Vector3(player.x, remoteGroundY(player), player.z),
    targetYaw: player.yaw,
    targetScaleY: player.stance === "crouch" ? 0.72 : 1,
    heldType: player.holding || null,
    buf: []
  };
}

function removeRemote(id) {
  const remote = remotes.get(id);
  if (!remote) return;

  scene.remove(remote.group);
  disposeObject(remote.group);
  remotes.delete(id);
}

function clearWorldActors() {
  for (const id of [...remotes.keys()]) removeRemote(id);
  for (const id of [...npcs.keys()]) removeNpc(id);
  peers.clear();
  playerCountEl.textContent = "0 players";
}

function supportHeightAt(x, z, offset) {
  let best = 0;
  for (const p of platforms) {
    if (x < p.minX || x > p.maxX || z < p.minZ || z > p.maxZ) continue;
    let top = p.top;
    if (p.ramp) {
      let t = p.axis === "x" ? (x - p.minX) / (p.maxX - p.minX) : (z - p.minZ) / (p.maxZ - p.minZ);
      if (p.flip) t = 1 - t;
      t = Math.max(0, Math.min(1, t));
      top = p.low + (p.high - p.low) * t;
    }
    if (top <= offset + 0.55 && top > best) best = top;
  }
  return best;
}

function resolveCollision() {
  state.x = Math.max(-worldBounds, Math.min(worldBounds, state.x));
  state.z = Math.max(-worldBounds, Math.min(worldBounds, state.z));

  for (const collider of buildingColliders) {
    const halfW = collider.width / 2 + playerRadius;
    const halfD = collider.depth / 2 + playerRadius;
    const dx = state.x - collider.x;
    const dz = state.z - collider.z;

    if (Math.abs(dx) >= halfW || Math.abs(dz) >= halfD) continue;

    const pushX = halfW - Math.abs(dx);
    const pushZ = halfD - Math.abs(dz);

    if (pushX < pushZ) {
      state.x += dx < 0 ? -pushX : pushX;
    } else {
      state.z += dz < 0 ? -pushZ : pushZ;
    }
  }
}

function clearMovementInput() {
  keys.clear();
  input.moveX = 0;
  input.moveY = 0;
  input.crouchHeld = false;
  input.jumpQueued = false;
  input.moveTouchId = null;
  input.touchLookId = null;
  if (input.stick) input.stick.reset();
  motion.sprinting = false;
  motion.moving = false;
}

function endTouchLook(event) {
  if (event.pointerId === input.touchLookId) {
    input.touchLookId = null;
  }
}

function renderRoster() {
  rosterEl.classList.toggle("hidden", !settings.showRoster);
  rosterEl.classList.toggle("force-show", settings.showRoster);
  if (!settings.showRoster) {
    rosterEl.replaceChildren();
    return;
  }

  const ordered = [...latestPlayers].sort((a, b) => {
    if (a.id === myId) return -1;
    if (b.id === myId) return 1;
    return (a.name || "").localeCompare(b.name || "");
  });
  const fragment = document.createDocumentFragment();

  for (const player of ordered) {
    const row = document.createElement("div");
    const isSelf = player.id === myId;
    const isAway = player.presence !== "present";
    row.className = `player-row${isSelf ? " self" : ""}${isAway ? " away" : ""}`;

    const color = document.createElement("span");
    color.className = "player-color";
    color.style.background = player.color;

    const name = document.createElement("span");
    name.className = "player-name";
    const kind = player.temporary ? ` · ${transientKindLabel(player)}` : "";
    const suffix = `${isSelf ? " (you)" : ""}${kind}${isAway ? " · away" : ""}`;
    name.textContent = `${player.name}${suffix}`;

    row.append(color, name);
    fragment.append(row);
  }

  rosterEl.replaceChildren(fragment);
}

function createLabelSprite(text, options = {}) {
  const fontSize = options.fontSize ?? 36;
  const fontWeight = options.fontWeight ?? 800;
  const paddingX = options.paddingX ?? 20;
  const paddingY = options.paddingY ?? 10;
  const foreground = options.foreground ?? "#ffffff";
  const background = options.background ?? "rgba(12, 18, 22, 0.78)";
  const scale = options.scale ?? 0.01;
  const dpr = 2;

  const measure = document.createElement("canvas").getContext("2d");
  measure.font = `${fontWeight} ${fontSize}px Inter, system-ui, sans-serif`;
  const measuredWidth = Math.ceil(measure.measureText(text).width);
  const width = measuredWidth + paddingX * 2;
  const height = fontSize + paddingY * 2;
  const canvasLabel = document.createElement("canvas");
  canvasLabel.width = width * dpr;
  canvasLabel.height = height * dpr;

  const context = canvasLabel.getContext("2d");
  context.scale(dpr, dpr);
  context.font = `${fontWeight} ${fontSize}px Inter, system-ui, sans-serif`;
  context.textBaseline = "middle";
  context.textAlign = "center";

  drawRoundRect(context, 0, 0, width, height, Math.min(14, height / 3), background);
  context.fillStyle = foreground;
  context.fillText(text, width / 2, height / 2 + 1);

  const texture = new THREE.CanvasTexture(canvasLabel);
  texture.colorSpace = THREE.SRGBColorSpace;
  const material = new THREE.SpriteMaterial({
    map: texture,
    transparent: true,
    depthTest: options.depthTest ?? true,
    depthWrite: false
  });
  const sprite = new THREE.Sprite(material);
  sprite.scale.set(width * scale, height * scale, 1);
  sprite.userData.texture = texture;
  return sprite;
}

function drawRoundRect(context, x, y, width, height, radius, fillStyle) {
  context.beginPath();
  context.moveTo(x + radius, y);
  context.lineTo(x + width - radius, y);
  context.quadraticCurveTo(x + width, y, x + width, y + radius);
  context.lineTo(x + width, y + height - radius);
  context.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  context.lineTo(x + radius, y + height);
  context.quadraticCurveTo(x, y + height, x, y + height - radius);
  context.lineTo(x, y + radius);
  context.quadraticCurveTo(x, y, x + radius, y);
  context.closePath();
  context.fillStyle = fillStyle;
  context.fill();
}

function eyeHeightForStance(stance) {
  return stance === "crouch" ? crouchEyeHeight : standingEyeHeight;
}

function remoteGroundY(player) {
  return Math.max(0, player.y - eyeHeightForStance(player.stance));
}

function disposeObject(object) {
  object.traverse((child) => {
    if (child.isSprite) {
      child.userData.texture?.dispose?.();
      child.material?.dispose?.();
      return;
    }

    if (!child.isMesh) return;
    child.geometry?.dispose();
    if (Array.isArray(child.material)) {
      for (const material of child.material) material.dispose?.();
    } else {
      child.material?.dispose?.();
    }
  });
}

function setStatus(text, online) {
  statusEl.textContent = text;
  statusEl.classList.toggle("online", online);
  statusEl.classList.toggle("offline", !online);
}

function addFeed(text) {
  const item = document.createElement("div");
  item.className = "feed-item";
  item.textContent = text;
  feed.prepend(item);
  while (feed.children.length > 5) feed.lastElementChild.remove();
  window.setTimeout(() => item.remove(), 4200);
}

function lerpAngle(from, to, amount) {
  const delta = Math.atan2(Math.sin(to - from), Math.cos(to - from));
  return from + delta * amount;
}

function sanitizeDisplayName(value) {
  const raw = typeof value === "string" ? value : "";
  const normalized = raw.trim().replace(/\s+/g, " ");
  const visible = normalized.replace(/[^\p{L}\p{N} _.'-]/gu, "").slice(0, 16).trim();
  return visible || "Guest";
}

// ---- the place map (/hb-placemap.js, shared with World 2 and Ashgrove). One small button; the places are read from the
// same lists the doors, rooms, lots and the bandstand use (doors, structures, plotList, BANDSTAND), so a new door is on
// the map by itself. "Show me the way" draws a route and a light at the place; you walk there yourself.
let tsBeacon = null, tsGround = null;
function tsBeaconMesh() {
  if (tsBeacon) return tsBeacon;
  tsBeacon = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 40, 16, 1, true),
    new THREE.MeshBasicMaterial({ color: 0x84d698, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, fog: false }));
  tsBeacon.renderOrder = 3; tsBeacon.name = "PlaceMapBeacon"; scene.add(tsBeacon);
  return tsBeacon;
}
const tsFrontOf = (d) => {   // the spot in front of a door: where its trigger is
  const f = d.front === "south" ? 1 : d.front === "north" ? -1 : 0, e = d.face === "east" ? 1 : d.face === "west" ? -1 : 0;
  return [d.x + e * (d.width / 2 + 1.1), d.z + f * (d.depth / 2 + 1.1)];
};
const tsPlaceMap = createPlaceMap({
  world: "Town Square",
  bounds: { x0: -31, x1: 31, z0: -31, z1: 58 },
  buttonPos: { top: "calc(max(14px, env(safe-area-inset-top)) + 48px)", right: "max(14px, env(safe-area-inset-right))" },
  enabled: () => hasEntered && !document.documentElement.classList.contains("preview"),
  player: () => (inInterior || inRoom || !hasEntered ? null : { x: state.x, z: state.z, yaw: state.yaw }),
  places: () => {
    const out = [];
    for (const d of doors) {
      if (doorStatus(d) === "coming_soon" || doorStatus(d) === "hidden") continue;
      const [x, z] = tsFrontOf(d);
      out.push({ id: d.id, icon: d.icon || "place", name: d.label.replace(" · News", ""), blurb: d.blurb || "", x, z, open: d.path || null });
    }
    for (const st of structures) if (st.room) { const [x, z] = tsFrontOf(st); out.push({ id: st.id, icon: "home", name: st.label, blurb: "Your own room: decorate it and invite friends.", x, z, open: null }); }
    out.push({ id: "bandstand", icon: "music", name: "The Bandstand", blurb: "Play the note bars; everyone nearby hears you.", x: BANDSTAND.x, z: BANDSTAND.z + 3.4, open: null });
    for (const ps of plotList) {
      if (!ps) continue;
      if (ps.repoDoor) out.push({ id: "plot" + ps.index, icon: "projects", name: ps.repoDoor.label || "Project space", blurb: "A project someone claimed here.", x: ps.x, z: ps.z, open: "/space/?plot=" + ps.index });
      else if (ps.claimed) out.push({ id: "plot" + ps.index, icon: "home", name: "A home", blurb: "Someone made their home here.", x: ps.x, z: ps.z, open: null });
      else out.push({ id: "plot" + ps.index, icon: "lot", small: true, name: "Lot " + (ps.index + 1) + " · open", short: "Lot " + (ps.index + 1), blurb: "An open lot. Walk up to it to claim it for a project or a home.", x: ps.x, z: ps.z, open: null });
    }
    return out;
  },
  drawBase(ctx, px, k, C) {
    const rect = (x, z, w, d, col) => { const a = px(x - w / 2, z - d / 2); ctx.fillStyle = col; ctx.fillRect(a[0], a[1], w * k, d * k); };
    rect(0, 13.5, 62, 89, C.grass);
    rect(0, 0, 6, 60, C.walk); rect(0, 0, 60, 6, C.walk); rect(0, -23.4, 46, 3.2, C.walk); rect(0, 0, 11, 11, C.plaza);
    rect(0, 43, 38, 28, "#33402f");   // the paintball arena
    const c = px(0, 0); ctx.fillStyle = C.water; ctx.strokeStyle = "#e9e0cc"; ctx.lineWidth = 0.35 * k; ctx.beginPath(); ctx.arc(c[0], c[1], 1.45 * k, 0, 7); ctx.fill(); ctx.stroke();
    for (const p of plots) { const a = px(p.x - p.width / 2, p.z - p.depth / 2); ctx.strokeStyle = "#e6c46a"; ctx.lineWidth = 0.18 * k; ctx.setLineDash([0.5 * k, 0.4 * k]); ctx.strokeRect(a[0], a[1], p.width * k, p.depth * k); ctx.setLineDash([]); }
    const bld = (x, z, w, d) => { const a = px(x - w / 2, z - d / 2); ctx.fillStyle = C.shadow; ctx.fillRect(a[0] + 0.3 * k, a[1] + 0.3 * k, w * k, d * k); ctx.fillStyle = C.building; ctx.fillRect(a[0], a[1], w * k, d * k); ctx.strokeStyle = C.buildingEdge; ctx.lineWidth = 0.12 * k; ctx.strokeRect(a[0], a[1], w * k, d * k); };
    for (const d of doors) bld(d.x, d.z, d.width, d.depth);
    for (const st of structures) bld(st.x, st.z, st.width, st.depth);
    const b = px(BANDSTAND.x, BANDSTAND.z); ctx.fillStyle = C.building; ctx.beginPath(); ctx.arc(b[0], b[1], 2.4 * k, 0, 7); ctx.fill(); ctx.strokeStyle = C.buildingEdge; ctx.stroke();
    ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillStyle = C.labelDim; ctx.font = `700 ${Math.max(11, 1.1 * k)}px system-ui, sans-serif`;
    let t = px(0, 33); ctx.fillText("Paintball arena", t[0], t[1]);
    t = px(0, -21.2); ctx.fillStyle = "#3a3226"; ctx.fillText("The Neighborhood", t[0], t[1]);
  },
  onGuide: (g) => { const m = tsBeaconMesh(); m.position.set(g.x, 20, g.z); m.material.opacity = 0.34; },
  onGuideEnd: () => { if (tsBeacon) tsBeacon.material.opacity = 0; },
  // the route on the ground too: small soft-green arrowheads from your feet to the place (one mesh)
  groundPath: (pts) => { if (!tsGround) { if (!pts) return; tsGround = threeGroundPath(THREE, scene, { y: (x, z) => supportHeightAt(x, z, 0), lift: 0.05, spacing: 1.8, size: 0.8 }); } tsGround(pts); },
  onOpen: () => { try { clearMovementInput(); } catch (e) {} },
});
