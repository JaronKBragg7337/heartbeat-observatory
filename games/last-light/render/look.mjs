// Renderer for the racing game (Fable owns this file). See CONTRACT.md for the API Astra's game code calls.
// Three.js is pinned in ONE place: the import map in the html page.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';
import { packedTrack } from '../packed.mjs';
import { createRoad } from '../road.mjs';
import { createGround } from './ground.mjs';
import { createWeather } from './weather.mjs';

const TEX = {
  asphalt: { set: 'asphalt_track', color: 0xffffff, rough: 1.0, norm: 0.9, marks: 3.0 },
  asphalt_pit: { set: 'asphalt_pit_lane', color: 0xd0d0d0, rough: 1.0, norm: 0.8, marks: 2.3 },
  apron: { set: 'brushed_concrete', color: 0xc9c9c4, rough: 1.0, norm: 0.7 },
  slab: { set: 'brushed_concrete', color: 0xbdbdb8, rough: 1.0, norm: 0.7 },
    block: { set: 'concrete_block_wall', color: 0xffffff, tint: [2.6, 2.5, 2.4], rough: 1.0, norm: 1.2, repeat: 2 },
  corrugated: { set: 'corrugated_iron', color: 0xd0d4d6, rough: 0.9, norm: 1.0, metal: 0.55 },
  concrete: { set: 'bridge_concrete', color: 0xffffff, tint: [1.55, 1.53, 1.48], rough: 1.0, norm: 0.9 },      // bridge structure (figure-8), tile = 4.8 m
};

const WET = { value: 0 };      // 1 on a rainy night: the asphalt shader darkens, goes glossy and shows puddles (weather.mjs sets it)

export async function createLook(canvas, opts = {}) {
  const base = opts.assets || './assets/';
  const quality = opts.quality || 'high';
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(opts.pixelRatio || window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.72;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 2, 0.15, 3000);
  const texLoader = new THREE.TextureLoader();
  const gltf = new GLTFLoader();
  const maxAniso = renderer.capabilities.getMaxAnisotropy();
  const texCache = {};
  function tex(file, srgb, repeat = true) {
    const key = file + srgb;
    if (texCache[key]) return texCache[key];
    const t = texLoader.load(base + 'tex/' + file);
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = Math.min(8, maxAniso);
    return (texCache[key] = t);
  }

  // ---------- sky: one photographed panorama lights the scene and is the backdrop ----------
  const sky = await (await fetch(base + 'sky/sky.json')).json();
  const skyYaw = opts.skyYaw ?? -1.69;
  const [hdr, back] = await Promise.all([
    new RGBELoader().loadAsync(base + 'sky/' + sky.file + '_env.hdr'),
    texLoader.loadAsync(base + 'sky/' + sky.file + '_4k.jpg'),
  ]);
  hdr.mapping = THREE.EquirectangularReflectionMapping;
  back.mapping = THREE.EquirectangularReflectionMapping; back.colorSpace = THREE.SRGBColorSpace;
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromEquirectangular(hdr).texture; hdr.dispose(); pm.dispose();
  scene.background = back;
  scene.environmentRotation.set(0, skyYaw, 0); scene.backgroundRotation.set(0, skyYaw, 0);
  scene.environmentIntensity = 1.15;
  const az = (sky.sunU - 0.5) * 2 * Math.PI, el = (sky.sunV - 0.5) * Math.PI;
  const sunDir = new THREE.Vector3(Math.cos(az) * Math.cos(el), Math.sin(el), Math.sin(az) * Math.cos(el))
    .applyEuler(new THREE.Euler(0, skyYaw, 0));
  const sun = new THREE.DirectionalLight(0xfff1dc, 4.2);
  sun.castShadow = true;
  // The static world's sun shadows are baked into one map (ground.mjs), so this real-time map only has to cover the cars near the player.
  const SH = quality === 'low' ? 2048 : 4096, SR = quality === 'low' ? 26 : 34;
  sun.shadow.mapSize.set(SH, SH);
  Object.assign(sun.shadow.camera, { left: -SR, right: SR, top: SR, bottom: -SR, near: 1, far: 400 });
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03; sun.shadow.radius = 2.5;
  scene.add(sun, sun.target);
  scene.fog = new THREE.FogExp2(0xa9c3dc, 0.00085);
  function aimSun(p) {
    const step = (2 * SR) / SH * 4;
    const x = Math.round(p.x / step) * step, z = Math.round(p.z / step) * step;
    sun.target.position.set(x, 0, z);
    sun.position.set(x, 0, z).addScaledVector(sunDir, 200);
  }

  // ---------- materials by name (names are fixed in CONTRACT.md) ----------
  const ground = createGround({ THREE, tex, texLoader, base, quality });
  const SUNLIT = ['asphalt', 'asphalt_pit', 'apron', 'lines', 'concrete_ground'];      // flat things on the ground take the baked sun shadows
  function worldMaterial(name) {
    if (name === 'grass') return ground.material();
    const m = worldMaterial0(name);
    if (SUNLIT.includes(name)) return ground.addSun(m);
    if (m.vertexColors && !m.onBeforeCompile.patched) {      // upright things carry their own baked sun in the vertex colour's alpha (1 where a GLB has none)
      const prev = m.onBeforeCompile, key = m.customProgramCacheKey();
      m.onBeforeCompile = (sh, r) => {
        prev.call(m, sh, r);
        sh.fragmentShader = sh.fragmentShader.replace('#include <lights_fragment_begin>', THREE.ShaderChunk.lights_fragment_begin.replace('getDirectionalLightInfo( directionalLight, directLight );',
          'getDirectionalLightInfo( directionalLight, directLight );\n#ifdef USE_COLOR_ALPHA\n directLight.color *= vColor.a;\n#endif'));
      };
      m.onBeforeCompile.patched = true; m.customProgramCacheKey = () => 'vsun' + key + name;
    }
    return m;
  }
  function worldMaterial0(name) {
    name = name.replace(/_up$/, '').replace(/_ground$/, '');      // '_up' = the same surface on a bridge deck (no baked ground shadows up there); 'concrete_ground' = bridge concrete lying on the ground (takes them)
    const d = TEX[name];
    if (d) {
      const arm = tex(d.set + '_arm.jpg', false);
      if (d.repeat) for (const k of ['_arm.jpg', '_diff.jpg', '_nor_gl.jpg']) tex(d.set + k, k === '_diff.jpg').repeat.set(d.repeat, d.repeat);
      const m = new THREE.MeshStandardMaterial({
        map: tex(d.set + '_diff.jpg', true), normalMap: tex(d.set + '_nor_gl.jpg', false),
        normalScale: new THREE.Vector2(d.norm, d.norm), roughnessMap: arm, aoMap: arm,
        roughness: d.rough, metalness: d.metal || 0, color: d.color, vertexColors: true,
      });
      if (d.tint) m.color.setRGB(...d.tint);
      if (d.marks) {   // seams, rubber and tar lines, laid across the whole road width
        const marks = tex('road_marks.jpg', false);
        m.onBeforeCompile = sh => {
          sh.uniforms.marks = { value: marks }; sh.uniforms.uWet = WET;
          sh.fragmentShader = sh.fragmentShader.replace('void main() {', `uniform sampler2D marks; uniform float uWet;
            float wetHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
            float wetNoise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(wetHash(i), wetHash(i + vec2(1.0, 0.0)), f.x), mix(wetHash(i + vec2(0.0, 1.0)), wetHash(i + vec2(1.0, 1.0)), f.x), f.y); }
            void main() {`)
            .replace('#include <map_fragment>', '#include <map_fragment>\n diffuseColor.rgb *= texture2D(marks, vMapUv * vec2(1.0/3.0, 1.0/12.0) + vec2(0.5, 0.0)).r * ' + d.marks.toFixed(2) + `;
              float puddle = uWet > 0.0 ? smoothstep(0.46, 0.74, wetNoise(vMapUv * 0.6) * 0.62 + wetNoise(vMapUv * 0.17 + 7.0) * 0.52) : 0.0;
              diffuseColor.rgb *= mix(1.0, mix(0.62, 0.4, puddle), uWet);`)
            .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor = mix(roughnessFactor, mix(0.36, 0.1, puddle), uWet);')
            .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n normal = normalize(mix(normal, nonPerturbedNormal, puddle * 0.85 * uWet));');
        };
      }
      return m;
    }
    switch (name) {
      case 'wall': return new THREE.MeshStandardMaterial({ map: tex('wall_paint.jpg', true), roughness: 0.78, vertexColors: true });
      case 'fence': return new THREE.MeshStandardMaterial({ map: tex('chainlink.png', true), transparent: true, alphaTest: 0.08, side: THREE.DoubleSide, metalness: 0.7, roughness: 0.5, depthWrite: false });
      case 'lines': return new THREE.MeshStandardMaterial({ map: tex('paint_wear.png', true), transparent: true, vertexColors: true, roughness: 0.7, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, depthWrite: false });
      case 'steel': return new THREE.MeshStandardMaterial({ color: 0x2b2e31, metalness: 0.6, roughness: 0.55, vertexColors: true });
      case 'galv': return new THREE.MeshStandardMaterial({ color: 0x9a9fa3, metalness: 0.85, roughness: 0.45, vertexColors: true });
      case 'alu': return new THREE.MeshStandardMaterial({ color: 0xb9bcbf, metalness: 0.9, roughness: 0.42, vertexColors: true, roughnessMap: tex('brushed_concrete_arm.jpg', false) });
      case 'dark': return new THREE.MeshStandardMaterial({ color: 0x060606, roughness: 0.95 });
      case 'glassb': return new THREE.MeshStandardMaterial({ color: 0x0c1216, roughness: 0.04, metalness: 0.9 });
      case 'lamp': return new THREE.MeshStandardMaterial({ color: 0xdddddd, roughness: 0.3, emissive: 0x111111 });
    }
    return new THREE.MeshStandardMaterial({ color: 0x777777, vertexColors: true });
  }
  const paintCache = {};
  function carMaterial(name, paint, hasAO) {
    switch (name) {
      case 'paint': return new THREE.MeshPhysicalMaterial({ vertexColors: hasAO, color: paint, metalness: 0.55, roughness: 0.36, clearcoat: 1, clearcoatRoughness: 0.035, envMapIntensity: 1.15 });
      case 'glass': return new THREE.MeshPhysicalMaterial({ color: 0x05090b, metalness: 0, roughness: 0.02, transparent: true, opacity: 0.62, envMapIntensity: 1.6, clearcoat: 1, clearcoatRoughness: 0, depthWrite: false });
      case 'trim': return new THREE.MeshStandardMaterial({ color: 0x0b0b0c, roughness: 0.5 });
      case 'pillar': return new THREE.MeshPhysicalMaterial({ color: 0x030303, roughness: 0.08, clearcoat: 1 });
      case 'grille': return new THREE.MeshStandardMaterial({ color: 0x030303, roughness: 0.85 });
      case 'gap': return new THREE.MeshBasicMaterial({ color: 0x020202 });
      case 'lamp_lens': return new THREE.MeshPhysicalMaterial({ color: 0x0a0b0d, roughness: 0.04, metalness: 0.3, clearcoat: 1 });
      case 'lamp_head': return new THREE.MeshStandardMaterial({ color: 0xdfe6ee, roughness: 0.2, emissive: 0xfff4e0, emissiveIntensity: 0.25 });
      case 'lamp_tail': return new THREE.MeshStandardMaterial({ color: 0x4a0000, roughness: 0.18, emissive: 0xff1010, emissiveIntensity: 0.35 });
      case 'lamp_brake': return new THREE.MeshPhysicalMaterial({ color: 0x300204, roughness: 0.08, clearcoat: 1, emissive: 0xff0808, emissiveIntensity: 0.0 });
      case 'rubber': return new THREE.MeshStandardMaterial({ color: 0x0c0c0c, roughness: 0.86 });
      case 'rim': return new THREE.MeshStandardMaterial({ color: 0x8d9094, metalness: 0.95, roughness: 0.3 });
      case 'barrel': return new THREE.MeshStandardMaterial({ color: 0x1a1a1b, metalness: 0.8, roughness: 0.5, side: THREE.DoubleSide });
      case 'disc': return new THREE.MeshStandardMaterial({ color: 0x3c3d3f, metalness: 1, roughness: 0.55 });
      case 'caliper': return new THREE.MeshStandardMaterial({ color: 0x9a1010, roughness: 0.4, metalness: 0.2 });
      case 'liner': return new THREE.MeshStandardMaterial({ color: 0x040404, roughness: 1, side: THREE.DoubleSide });
      case 'interior': return new THREE.MeshStandardMaterial({ color: 0x0b0b0c, roughness: 0.8, side: THREE.DoubleSide });
      case 'seat': return new THREE.MeshStandardMaterial({ color: 0x1c1512, roughness: 0.6 });
      case 'exhaust': return new THREE.MeshStandardMaterial({ color: 0x8a8a8c, metalness: 1, roughness: 0.25 });
      case 'plate': return new THREE.MeshStandardMaterial({ color: 0xd8d8d2, roughness: 0.5, vertexColors: hasAO });
      case 'lamp_cover': return new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.02, metalness: 0, transparent: true, opacity: 0.16, envMapIntensity: 1.8, clearcoat: 1, clearcoatRoughness: 0, depthWrite: false });
      case 'driver': return new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.32, vertexColors: true });
      case 'glass_lod': return new THREE.MeshStandardMaterial({ color: 0x0c1216, roughness: 0.05, metalness: 0.9 });
    }
    return new THREE.MeshStandardMaterial({ color: 0xff00ff });
  }

  // ---------- track ----------
  let road = null, world = null, worldMats = {}, focus = null;
  const unlit = [];      // materials that ignore the lights (tree cards): the night dims them
  async function loadTrack(id) {
    const [data, g] = await Promise.all([
      fetch(new URL('../tracks/' + id + '.json', import.meta.url)).then(r => r.json()),
      id === 'eight' ? packedTrack(gltf, base + 'tracks/') : gltf.loadAsync(base + 'tracks/' + id + '.glb'),
    ]);
    road = createRoad(data);
    world = g.scene;
    await ground.load(id);
    const mats = {};
    world.traverse(o => {
      if (!o.isMesh) return;
      const n = o.material.name;
      o.material = mats[n] || (mats[n] = worldMaterial(n));
      const flat = ['road', 'lines', 'ground', 'ground_in'].includes(o.name) || o.parent?.name === 'road' || o.parent?.name === 'lines' || /^(road|lines|ground)/.test(o.name);
      o.receiveShadow = true;
      o.castShadow = (!flat && n !== 'fence' && !ground.hasSun) || /^(bridge$|deck$)/.test(o.name) || /^(bridge|deck)$/.test(o.parent?.name || '');   // a bridge shades the cars under it live
      if (n === 'fence' || n === 'lines' || n === 'lines_up') o.renderOrder = 2;
    });
    worldMats = mats;
    scene.add(world);
    if (opts.grass !== false) await ground.addGrass(scene, road).catch(e => console.warn('no grass clumps', e.message));
    if (opts.trees !== false) await addTrees().catch(e => console.warn('no tree cards yet', e.message));
    // crowd, pit crew and trackside equipment live in their own module (people.mjs)
    if (opts.people !== false) await import('./people.mjs').then(m => m.addPeople({ THREE, scene, road, gltf, texLoader, base, quality, id, cars, camera })).catch(e => console.warn('no people yet', e.message));
    return road;
  }

  // far trees: two crossed photo cards per tree, rendered in Blender from a CC0 scanned tree with this track's sun
  async function addTrees() {
    const meta = await (await fetch(base + 'props/tree_cards.json')).json();
    const [ta, tb] = await Promise.all(['a', 'b'].map(k => texLoader.loadAsync(base + 'props/tree_card_' + k + '.webp')));
    let seed = 5; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const spots = [], cl = [];
    for (let s = 0; s < road.length; s += 12) { const c = road.sample(s, 0); cl.push(c.x, c.z); }
    const nearTrack = (x, z, d) => { for (let i = 0; i < cl.length; i += 2) if ((cl[i] - x) ** 2 + (cl[i + 1] - z) ** 2 < d * d) return true; return false; };
    for (let s = 0; s < road.length; s += 9) {
      const u = road.phase(s);
      const l = (130 + rnd() * 140) * (road.data.bridge && rnd() < 0.55 ? -1 : 1);      // a figure-8 has an outside on both hands
      const p = road.sample(s + rnd() * 6, l);
      if (rnd() < 0.3) continue;
      if (nearTrack(p.x, p.z, 75)) continue;      // matters on the figure-8, where far outside one part of the lap can be another part
      for (let k = 0, n = 5 + Math.floor(rnd() * 6); k < n; k++) spots.push([p.x + (rnd() - 0.5) * 22, p.z + (rnd() - 0.5) * 22, meta.height * (2.2 + rnd() * rnd() * 2.6), rnd() < 0.5 ? -1 : 1]);
    }
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    [[ta, Math.PI / 2], [tb, 0]].forEach(([t, yaw]) => {
      t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
      const geo = new THREE.PlaneGeometry(1, 1); geo.translate(0, 0.5, 0);
      const mat = new THREE.MeshBasicMaterial({ map: t, alphaTest: 0.45, side: THREE.DoubleSide });
      mat.color.setRGB(1.25, 1.12, 0.62); unlit.push(mat);
      const im = new THREE.InstancedMesh(geo, mat, spots.length);
      spots.forEach(([x, z, h, flip], i) => { q.setFromEuler(e.set(0, yaw, 0)); m4.compose(new THREE.Vector3(x, -0.4, z), q, new THREE.Vector3(h * meta.aspect * flip, h, 1)); im.setMatrixAt(i, m4); });
      scene.add(im);
    });
  }

  // ---------- cars ----------
  // Turn 7: a full car used to be about 50 draws (every part x every material). The GLB keeps every named part (CONTRACT section 4),
  // but what is DRAWN is merged here: the whole chassis becomes six meshes (paint, three lamps, clear = glass + lamp covers, and
  // misc = every small fixed-colour piece with its colour, roughness and metalness stored per vertex), each wheel two (rubber, misc)
  // plus its caliper. The named part nodes stay in the tree, undrawn (layer 0 off), so visibility, parts(name) and clone() still work:
  // hide a part and the merged meshes are rebuilt without it (cached per set of missing parts and shared by every car of that file).
  const AO_NAMES = ['trim', 'pillar', 'grille', 'lamp_lens', 'liner', 'interior', 'seat', 'plate', 'driver'];
  const CLEAR = { glass: [0x05090b, 0.62], lamp_cover: [0xffffff, 0.16] }, OWN = ['paint', 'lamp_head', 'lamp_tail', 'lamp_brake'];
  const miscSpec = {}, slimCache = {};
  let miscMat = null, clearMat = null;
  function slimMaterials() {
    if (miscMat) return;
    miscMat = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide });
    miscMat.onBeforeCompile = sh => {
      sh.vertexShader = 'attribute vec2 aRM;\nvarying vec2 vRM;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vRM = aRM;');
      sh.fragmentShader = 'varying vec2 vRM;\n' + sh.fragmentShader.replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vRM.x;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vRM.y;');
    };
    clearMat = new THREE.MeshPhysicalMaterial({ vertexColors: true, color: 0xffffff, metalness: 0, roughness: 0.02, transparent: true, envMapIntensity: 1.6, clearcoat: 1, clearcoatRoughness: 0, depthWrite: false });
  }
  function slimKind(name) {
    if (OWN.includes(name)) return name;
    if (CLEAR[name]) return 'clear';
    if (name === 'rubber') return null;                      // tyres stay their own mesh and material (turf.mjs tints them per wheel)
    if (!miscSpec[name]) { const m = carMaterial(name, 0xffffff, false); miscSpec[name] = { c: m.color.clone(), r: m.roughness ?? 1, m: m.metalness ?? 0 }; if (name === 'gap') miscSpec[name].c.set(0); m.dispose(); }
    return 'misc';
  }
  // meshes: [{ geo, name, matrix }] -> { kind: BufferGeometry }
  function slimMerge(meshes) {
    const acc = {}, v = new THREE.Vector3(), n3 = new THREE.Matrix3(), tc = new THREE.Color();
    for (const { geo, name, matrix } of meshes) {
      const kind = slimKind(name); if (!kind) continue;
      const a = acc[kind] || (acc[kind] = { pos: [], nor: [], col: [], rm: [], idx: [], n: 0 });
      const P = geo.attributes.position, N = geo.attributes.normal, C = geo.attributes.color, sp = miscSpec[name], cl = CLEAR[name];
      n3.getNormalMatrix(matrix);
      const useAO = C && (kind === 'paint' || AO_NAMES.includes(name));
      if (cl) tc.set(cl[0]);
      for (let i = 0; i < P.count; i++) {
        v.fromBufferAttribute(P, i).applyMatrix4(matrix); a.pos.push(v.x, v.y, v.z);
        v.fromBufferAttribute(N, i).applyMatrix3(n3).normalize(); a.nor.push(v.x, v.y, v.z);
        const r = useAO ? C.getX(i) : 1, g = useAO ? C.getY(i) : 1, b = useAO ? C.getZ(i) : 1;
        if (kind === 'misc') { a.col.push(r * sp.c.r, g * sp.c.g, b * sp.c.b); a.rm.push(sp.r, sp.m); }
        else if (kind === 'clear') a.col.push(tc.r, tc.g, tc.b, cl[1]);
        else if (kind === 'paint') a.col.push(r, g, b);
      }
      if (geo.index) for (let i = 0; i < geo.index.count; i++) a.idx.push(geo.index.getX(i) + a.n);
      else for (let i = 0; i < P.count; i++) a.idx.push(i + a.n);
      a.n += P.count;
    }
    const out = {};
    for (const [kind, a] of Object.entries(acc)) {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(a.pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(a.nor, 3));
      if (a.col.length) g.setAttribute('color', new THREE.Float32BufferAttribute(a.col, kind === 'clear' ? 4 : 3));
      if (a.rm.length) g.setAttribute('aRM', new THREE.Float32BufferAttribute(a.rm, 2));
      g.setIndex(a.n > 65535 ? new THREE.Uint32BufferAttribute(a.idx, 1) : new THREE.Uint16BufferAttribute(a.idx, 1));
      out[kind] = g;
    }
    return out;
  }
  const meshesOf = (top, rel) => { const list = []; top.traverse(m => { if (m.isMesh && !m.userData.slim) list.push({ geo: m.geometry, name: m.userData.matName, matrix: new THREE.Matrix4().multiplyMatrices(rel, m.matrixWorld) }); }); return list; };
  function slimCar(file, full, chassis, mats) {
    slimMaterials();
    full.updateMatrixWorld(true);
    const matFor = k => k === 'misc' ? miscMat : k === 'clear' ? clearMat : mats[k];
    const setup = (m, k) => { m.userData.slim = true; m.castShadow = k === 'paint'; m.receiveShadow = k !== 'clear'; if (k === 'clear') m.renderOrder = 3; };
    // wheels: rim + barrel + disc become one mesh inside each spin node; the caliper takes the shared misc material
    for (const t of ['fl', 'fr', 'rl', 'rr']) {
      for (const nm of ['wheel_' + t + '_spin', 'caliper_' + t]) {
        const top = full.getObjectByName(nm); if (!top) continue;
        const key = file + '|' + nm;
        const list = meshesOf(top, new THREE.Matrix4().copy(top.matrixWorld).invert()).filter(x => slimKind(x.name) === 'misc');
        if (!list.length) continue;
        const geo = slimCache[key] || (slimCache[key] = slimMerge(list).misc);
        const old = []; top.traverse(m => { if (m.isMesh && slimKind(m.userData.matName) === 'misc') old.push(m); });
        if (top.isMesh) { top.geometry = geo; top.material = miscMat; top.castShadow = false; }
        else { for (const m of old) m.parent.remove(m); const mm = new THREE.Mesh(geo, miscMat); mm.name = nm + '_metal'; mm.receiveShadow = true; mm.userData.matName = 'misc_done'; top.add(mm); }
      }
    }
    // chassis: the named parts stay as undrawn nodes; a clone of one (loose debris) is drawable again
    const parts = chassis.children.slice(), holder = new THREE.Group(); holder.name = 'merged'; chassis.add(holder);
    const inv = new THREE.Matrix4().copy(chassis.matrixWorld).invert();
    const lists = new Map();        // each part's meshes with their place in the chassis, taken once here while the car still sits at the origin
    for (const p of parts) {
      lists.set(p, meshesOf(p, inv));
      p.traverse(m => { if (m.isMesh) m.layers.disable(0); });
      p.clone = function (rec = true) { const c = new this.constructor().copy(this, rec); c.traverse(m => m.layers.enable(0)); return c; };
    }
    let sig = null;
    return function sync() {
      let now = ''; for (const p of parts) if (!p.visible) now += p.name + ',';
      if (now === sig) return; sig = now;
      const key = file + '|chassis|' + now;
      const geos = slimCache[key] || (slimCache[key] = slimMerge(parts.filter(p => p.visible).flatMap(p => lists.get(p))));
      holder.clear();
      for (const [k, g] of Object.entries(geos)) { const m = new THREE.Mesh(g, matFor(k)); m.name = 'merged_' + k; setup(m, k); holder.add(m); }
    };
  }
  const carFiles = {}, cars = [], LOD_AT = quality === 'low' ? 30 : 48;
  async function addCar(id, o = {}) {
    const file = o.lod ? id + '_lod' : id;      // { lod: true } loads the cheap far-rival model, same node names
    const g = carFiles[file] || (carFiles[file] = await gltf.loadAsync(base + 'cars/' + file + '.glb'));
    const root = new THREE.Group(), full = g.scene.clone(true); root.add(full);
    const mats = {};
    const paint = new THREE.Color(o.color ?? 0x8a0f12);
    const dress = m => {
      if (!m.isMesh) return;
      const n = m.userData.matName || m.material.name; m.userData.matName = n;
      m.material = mats[n] || (mats[n] = carMaterial(n, paint, !!m.geometry.attributes.color));
      if (m.geometry.attributes.color && !['paint'].includes(n) && 'vertexColors' in m.material && ['trim', 'pillar', 'grille', 'lamp_lens', 'liner', 'interior', 'seat'].includes(n)) { m.material.vertexColors = true; }
      m.castShadow = ['paint', 'trim', 'rubber'].includes(n);      // the rest sits inside these silhouettes: fewer shadow-pass draws
      m.receiveShadow = !['glass', 'lamp_cover', 'interior', 'seat', 'gap'].includes(n);
      if (n === 'glass' || n === 'lamp_cover') m.renderOrder = 3;
    };
    full.traverse(dress);
    const node = n => full.getObjectByName(n);
    // Far cars swap to the cheap model on their own (about 6k triangles and 15 draws instead of 45k and 51).
    // Same node names, same materials object, so pose, lights and paint calls reach both. Pass { lod: false } to switch this off.
    let far = null;
    if (!o.lod && o.lod !== false) {
      const fg = await (carFiles[id + '_lod'] || (carFiles[id + '_lod'] = gltf.loadAsync(base + 'cars/' + id + '_lod.glb').catch(() => null)));
      if (fg) {
        far = fg.scene.clone(true); far.traverse(dress); far.visible = false; root.add(far);
        far.userData.chassis = far.getObjectByName('chassis');
        far.userData.wheels = ['fl', 'fr', 'rl', 'rr'].map(t => ({ hub: far.getObjectByName('wheel_' + t), spin: far.getObjectByName('wheel_' + t + '_spin') }));
      }
    }
    const chassis = node('chassis');
    const wheels = ['fl', 'fr', 'rl', 'rr'].map(t => ({ hub: node('wheel_' + t), spin: node('wheel_' + t + '_spin'), rest: node('wheel_' + t).position.clone() }));
    const sync = o.lod || o.slim === false ? null : slimCar(file, full, chassis, mats);   // { slim: false } draws every part separately, as before turn 7
    if (sync) sync();
    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(2.75, 5.5), new THREE.MeshBasicMaterial({ map: tex('contact_shadow.png', true, false), transparent: true, opacity: 0.82, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }));
    shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.02; shadow.renderOrder = 1; root.add(shadow);
    scene.add(root);
    const R = new THREE.Vector3(), F = new THREE.Vector3(), U = new THREE.Vector3(), M = new THREE.Matrix4();
    const view = {
      root, chassis, parts: n => node(n), materials: mats,
      // world position of the point on the ground midway between the axles, plus road frame
      placeOnRoad(s, l, yawOffset = 0) {
        const p = road.sample(s, l);
        R.set(p.rx, Math.tan(p.bank), p.rz).normalize(); F.set(p.rz, p.grade, -p.rx).normalize();
        U.crossVectors(R, F).normalize(); R.crossVectors(F, U);
        M.makeBasis(R, U, F.clone().negate()); root.quaternion.setFromRotationMatrix(M);
        if (yawOffset) root.rotateY(yawOffset);
        root.position.set(p.x, p.y, p.z);
      },
      setPose(pos, quat) { root.position.copy(pos); root.quaternion.copy(quat); },
      // body lean in radians (pitch + = nose down under braking, roll + = leans right), heave in metres
      setBody(pitch = 0, roll = 0, heave = 0) {
        chassis.rotation.set(-pitch, 0, -roll); chassis.position.y = heave;
        if (far?.userData.chassis) { far.userData.chassis.rotation.set(-pitch, 0, -roll); far.userData.chassis.position.y = heave; }
      },
      // steer in radians (+ = right), spin = wheel rotation angle per wheel [fl,fr,rl,rr], travel = suspension travel per wheel in metres (+ = compressed)
      setWheels(steer = 0, spin = [0, 0, 0, 0], travel = [0, 0, 0, 0]) {
        wheels.forEach((w, i) => { w.hub.rotation.y = i < 2 ? -steer : 0; w.spin.rotation.x = -spin[i]; w.hub.position.y = w.rest.y + travel[i]; });
        if (far) far.userData.wheels.forEach((w, i) => { if (!w.hub) return; w.hub.rotation.y = i < 2 ? -steer : 0; if (w.spin) w.spin.rotation.x = -spin[i]; w.hub.position.y = wheels[i].rest.y + travel[i]; });
      },
      setLights({ head = 0.25, tail = 0.9, brake = 0.12 } = {}) {
        if (mats.lamp_head) mats.lamp_head.emissiveIntensity = head;
        if (mats.lamp_tail) mats.lamp_tail.emissiveIntensity = tail;
        if (mats.lamp_brake) mats.lamp_brake.emissiveIntensity = brake;
      },
      setPaint(c) { mats.paint.color.set(c); },
      setPartVisible(name, on) {
        const n = node(name), f = far?.getObjectByName(name);
        if (n) n.visible = on;
        if (f) f.visible = on;
      },
      dispose() { scene.remove(root); cars.splice(cars.indexOf(view), 1); },
      full, far, detailDistance: LOD_AT, sync,
    };
    cars.push(view);
    return view;
  }

  // ---------- cameras ----------
  const tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3();
  const CAMS = {
    chase: { back: 6.4, up: 2.05, look: [0, 0.75, -3.5], fov: 38 },
    bumper: { back: -2.5, up: 0.5, look: [0, 0.45, -30], fov: 52 },
    hood: { back: -0.5, up: 1.02, look: [0, 0.8, -30], fov: 50 },
    low: { back: 5.2, up: 0.55, side: 1.6, look: [0, 0.55, 0], fov: 32 },
    close: { back: -3.6, up: 1.25, side: -3.6, look: [0, 0.55, 0.1], fov: 34 },
    wheel: { back: -1.9, up: 0.5, side: -2.6, look: [-0.8, 0.36, -1.39], fov: 28 },
    rear34: { back: 4.3, up: 1.35, side: 3.2, look: [0, 0.55, 0], fov: 34 },
    side: { back: 0, up: 1.0, side: -7.5, look: [0, 0.6, 0], fov: 30 },
  };
  function setCamera(mode, car) {
    const c = CAMS[mode] || CAMS.chase;
    camera.fov = c.fov; camera.updateProjectionMatrix();
    tmp.set(c.side || 0, c.up, c.back); car.root.localToWorld(tmp);
    camera.position.copy(tmp);
    tmp2.set(...c.look); car.root.localToWorld(tmp2);
    camera.up.set(0, 1, 0); camera.lookAt(tmp2);
    aimSun(car.root.position); focus = car;
  }
  // Rainy night (turn 12, weather.mjs). Astra's game calls setWeather(frame) every picture; a dry frame costs nothing.
  const weather = createWeather({ THREE, scene, camera, renderer, sun, cars, WET, quality, getRoad: () => road, getMats: () => worldMats, unlit, getPeople: () => scene.getObjectByName('people'), getFocus: () => focus });
  function setWeather(frame) { weather.set(frame); }
  function resize(w, h) { renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
  function render() {
    for (const c of cars) if (c.sync && c.root.visible) c.sync();      // a part was hidden or shown: rebuild that car's merged meshes
    for (const c of cars) if (c.far) { const isFar = camera.position.distanceTo(c.root.position) > c.detailDistance; c.far.visible = isFar; c.full.visible = !isFar; }
    weather.draw();
    renderer.render(scene, camera);
    (people ||= scene.getObjectByName('people'))?.userData.endFrame?.();      // crew.mjs: a wheel taken off in a stop comes back when its mechanic stops asking
  }
  let people = null;
  return { THREE, renderer, scene, camera, ground, cars, loadTrack, addCar, setCamera, setWeather, resize, render, aimSun, sunDir, get road() { return road; }, info: () => renderer.info };
}
