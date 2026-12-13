// People: CC0 MakeHuman body/clothes/hair meshes, skinned at load time to a simple skeleton.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/RoundedBoxGeometry.js';


const JM = { // male joints (metres, model space, feet at y=-0.82), left = +x
  pelvis: [0, -0.05, 0.02], spine: [0, 0.15, 0.03], chest: [0, 0.38, 0.03], neck: [0, 0.62, 0.02], head: [0, 0.67, 0.04],
  shoulder: [0.21, 0.52, 0.0], elbow: [0.40, 0.27, 0.0], wrist: [0.545, 0.07, 0.03], hand: [0.57, 0.0, 0.05],
  hip: [0.11, -0.12, 0.02], knee: [0.17, -0.45, 0.04], ankle: [0.20, -0.76, 0.0], toe: [0.20, -0.80, 0.14],
  tw: [[-0.1, .2], [0.0, .2], [0.1, .165], [0.2, .15], [0.3, .145], [0.4, .165], [0.5, .2]], aw: 0.26, tent: 0.19,
};
const JF = {
  pelvis: [0, -0.05, 0.02], spine: [0, 0.12, 0.03], chest: [0, 0.31, 0.03], neck: [0, 0.54, 0.02], head: [0, 0.58, 0.04],
  shoulder: [0.16, 0.43, 0.0], elbow: [0.34, 0.20, 0.0], wrist: [0.47, -0.01, 0.03], hand: [0.49, -0.09, 0.05],
  hip: [0.09, -0.12, 0.02], knee: [0.13, -0.46, 0.04], ankle: [0.17, -0.76, 0.0], toe: [0.17, -0.80, 0.14],
  tw: [[-0.1, .2], [0.0, .19], [0.1, .165], [0.2, .145], [0.3, .14], [0.4, .15], [0.45, .17]], aw: 0.2, tent: 0.15,
};
const JS = { m: JM, f: JF };
const BONES = [ // name, parent, joint
  ['pelvis', null, 'pelvis'], ['spine', 'pelvis', 'spine'], ['chest', 'spine', 'chest'], ['neck', 'chest', 'neck'], ['head', 'neck', 'head'],
  ['shL', 'chest', 'shoulder', 1], ['elL', 'shL', 'elbow', 1], ['wrL', 'elL', 'wrist', 1], ['hndL', 'wrL', 'hand', 1],
  ['shR', 'chest', 'shoulder', -1], ['elR', 'shR', 'elbow', -1], ['wrR', 'elR', 'wrist', -1], ['hndR', 'wrR', 'hand', -1],
  ['hipL', 'pelvis', 'hip', 1], ['knL', 'hipL', 'knee', 1], ['anL', 'knL', 'ankle', 1], ['toL', 'anL', 'toe', 1],
  ['hipR', 'pelvis', 'hip', -1], ['knR', 'hipR', 'knee', -1], ['anR', 'knR', 'ankle', -1], ['toR', 'anR', 'toe', -1],
];
const boneIndex = {}; BONES.forEach((b, i) => boneIndex[b[0]] = i);
const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
function twAt(tab, y) { if (y <= tab[0][0]) return tab[0][1]; for (let i = 1; i < tab.length; i++) if (y <= tab[i][0]) { const [y0, w0] = tab[i - 1], [y1, w1] = tab[i]; return w0 + (w1 - w0) * (y - y0) / (y1 - y0); } return tab[tab.length - 1][1]; }

function computeWeights(pos, sex, noArms = false) {
  const J = JS[sex]; const n = pos.length / 3; const si = new Uint16Array(n * 4), sw = new Float32Array(n * 4);
  const ys = k => J[k][1];
  for (let v = 0; v < n; v++) {
    const x = pos[v * 3], y = pos[v * 3 + 1]; const side = x >= 0 ? 'L' : 'R'; const ax = Math.abs(x);
    const w = {};
    const add = (b, k) => { if (k > 0.001) w[b] = (w[b] || 0) + k; };
    // torso partition by height
    const tY = [['pelvis', ys('pelvis')], ['spine', ys('spine')], ['chest', ys('chest')], ['neck', ys('neck')], ['head', ys('head')]];
    const tor = {};
    if (y <= tY[0][1]) tor.pelvis = 1; else if (y >= tY[4][1]) tor.head = 1;
    else for (let i = 0; i < 4; i++) if (y <= tY[i + 1][1]) { const t = (y - tY[i][1]) / (tY[i + 1][1] - tY[i][1]); const s = t * t * (3 - 2 * t); tor[tY[i][0]] = 1 - s; tor[tY[i + 1][0]] = s; break; }
    // legs
    const legT = sm(ys('hip') + 0.05, ys('hip') - 0.07, y) * sm(0.005, 0.06, ax);
    const k = sm(ys('knee') + 0.06, ys('knee') - 0.06, y), a = sm(ys('ankle') + 0.05, ys('ankle') - 0.04, y);
    // arms
    let aW = 0;
    const sy = ys('shoulder');
    if (!noArms && y > ys('wrist') - 0.1) {
      aW = sm(twAt(J.tw, y) + 0.005, twAt(J.tw, y) + 0.05, ax);
      if (y > sy - 0.02) aW = Math.min(aW, sm(J.tent, J.aw + 0.02, ax)) * (1 - sm(sy + 0.04, sy + 0.14, y));
      if (y < 0.0 && ax < twAt(J.tw, y) + 0.05) aW = 0;
    }
    const torsoShare = (1 - aW) * (1 - legT);
    for (const [bn, kk] of Object.entries(tor)) add(bn, kk * torsoShare);
    add('pelvis', (1 - aW) * (1 - tor.pelvis ? 0 : 0));
    // leg bones
    const lg = 1 - 0; const ls = (1 - aW) * legT;
    add('hip' + side, ls * (1 - k)); add('kn' + side, ls * k * (1 - a)); add('an' + side, ls * k * a);
    // arm bones (by height along arm)
    const ey = ys('elbow'), wy = ys('wrist');
    const e = sm(ey + 0.05, ey - 0.05, y), wr = sm(wy + 0.05, wy - 0.05, y);
    add('sh' + side, aW * (1 - e)); add('el' + side, aW * e * (1 - wr)); add('wr' + side, aW * e * wr);
    const arr = Object.entries(w).sort((p, q) => q[1] - p[1]).slice(0, 4); const sum = arr.reduce((p, c) => p + c[1], 0) || 1;
    for (let i = 0; i < 4; i++) { si[v * 4 + i] = arr[i] ? boneIndex[arr[i][0]] : 0; sw[v * 4 + i] = arr[i] ? arr[i][1] / sum : 0; }
  }
  return { si, sw };
}

let DATA = null; const texCache = {}; const geoCache = {};
const tl = new THREE.TextureLoader();
function tex(name, srgb = true) {
  if (!texCache[name]) { const t = tl.load('people/' + name); t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = 4; texCache[name] = t; }
  return texCache[name];
}
export async function loadPeopleData() {
  const [meta, bin] = await Promise.all([fetch('people/people.json').then(r => r.json()), fetch('people/people.bin').then(r => r.arrayBuffer())]);
  DATA = { meta, bin };
}
function geoFor(name, sex, weights = true, headOnly = false) {
  const key = name + sex + weights + headOnly; if (geoCache[key]) return geoCache[key];
  const e = DATA.meta[name]; const g = new THREE.BufferGeometry();
  const pos = new Float32Array(DATA.bin.slice(e.pos[0], e.pos[0] + e.pos[1]));
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(DATA.bin.slice(e.nrm[0], e.nrm[0] + e.nrm[1])), 3));
  g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(DATA.bin.slice(e.uv[0], e.uv[0] + e.uv[1])), 2));
  g.setIndex(new THREE.BufferAttribute(new Uint32Array(DATA.bin.slice(e.idx[0], e.idx[0] + e.idx[1])), 1));
  if (headOnly) { const n = pos.length / 3; g.setAttribute('skinIndex', new THREE.BufferAttribute(new Uint16Array(n * 4).map((_, i) => i % 4 === 0 ? boneIndex.head : 0), 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(new Float32Array(n * 4).map((_, i) => i % 4 === 0 ? 1 : 0), 4)); }
  else { const { si, sw } = computeWeights(pos, sex); g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4)); }
  if (name === 'eyes') { g.translate(0, -0.728, -0.13); g.scale(0.85, 0.85, 0.85); g.translate(0, 0.728 + (sex === 'm' ? 0.085 : -0.062), 0.13 + (sex === 'm' ? 0.012 : 0.0)); }
  g.computeBoundingSphere(); g.boundingSphere.radius = 3; g.boundingBox = new THREE.Box3(new THREE.Vector3(-1, -1, -1), new THREE.Vector3(1, 1, 1));
  g.userData.keep = true; geoCache[key] = g; return g;
}

const SKINS = ['young_caucasian_male', 'young_caucasian_female', 'young_african_male', 'young_african_female', 'young_asian_male', 'young_asian_female', 'middleage_caucasian_male', 'middleage_caucasian_female', 'old_caucasian_male', 'old_caucasian_female'];
export const PEOPLE_OPTS = {
  skins: { m: SKINS.filter(s => s.endsWith('_male')), f: SKINS.filter(s => s.endsWith('_female')) },
  tops: { m: ['male_casualsuit01', 'male_casualsuit03', 'male_elegantsuit01'], f: ['female_elegantsuit01', 'female_sportsuit01'] },
  hair: { m: ['short02', 'short04', 'afro01'], f: ['long01', 'ponytail01', 'bob02', 'braid01', 'short04'] },
};
const HAIRTINT = { black: 0x2a211c, brown: 0x6b4a32, blonde: 0xc9a56a, red: 0x9b4a2a, grey: 0xb9b6b0, dark: 0x3b2a22 };
const FIXY = { male_worksuit01: -0.78 };

// opts: {sex:'m'|'f', skin, top, hair, hairTint, shoes, height, apron, topTint, eye}
export function makePerson(opts) {
  const sex = opts.sex || 'm'; const root = new THREE.Group();
  // skeleton
  const bones = BONES.map(b => { const bn = new THREE.Bone(); bn.name = b[0]; return bn; });
  BONES.forEach((b, i) => {
    const JJ = JS[sex]; const j = new THREE.Vector3(JJ[b[2]][0], JJ[b[2]][1], JJ[b[2]][2]); if (b[3] === -1) j.x = -j.x;
    const pj = b[1] ? bones[boneIndex[b[1]]].userData.world : new THREE.Vector3();
    bones[i].userData.world = j.clone();
    bones[i].position.copy(j).sub(pj);
    if (b[1]) bones[boneIndex[b[1]]].add(bones[i]);
  });
  bones[0].updateMatrixWorld(true);
  const skel = new THREE.Skeleton(bones); skel.calculateInverses();
  const mk = (g, mat) => { const m = new THREE.SkinnedMesh(g, mat); m.frustumCulled = false; m.castShadow = true; m.receiveShadow = true; m.bind(skel, new THREE.Matrix4()); return m; };
  const skinName = opts.skin || SKINS.find(s => s.endsWith(sex === 'm' ? '_male' : '_female'));
  const body = mk(geoFor(sex === 'm' ? 'body_m' : 'body_f', sex), new THREE.MeshStandardMaterial({ map: tex('skin_' + skinName + '.jpg'), roughness: 0.62, metalness: 0 }));
  const parts = [body];
  const topName = opts.top || PEOPLE_OPTS.tops[sex][0];
  const topMat = new THREE.MeshStandardMaterial({ map: tex(topName + '.jpg'), roughness: 0.88, metalness: 0, color: opts.topTint ? new THREE.Color(opts.topTint) : 0xffffff });
  const top = mk(geoFor(topName, sex), topMat); parts.push(top);
  if (opts.hair !== 'none') {
    const hn = opts.hair || PEOPLE_OPTS.hair[sex][0];
    const hm = new THREE.MeshStandardMaterial({ map: tex(hn + '.webp'), alphaTest: 0.35, side: THREE.DoubleSide, roughness: 0.55, color: new THREE.Color(HAIRTINT[opts.hairTint || 'brown']).lerp(new THREE.Color(0xffffff), 0.55) });
    parts.push(mk(geoFor(hn, sex, false, true), hm));
  }
  const shoes = mk(geoFor(opts.shoes || 'shoes03', sex), new THREE.MeshStandardMaterial({ map: tex('shoes03.jpg'), roughness: 0.6, color: opts.shoeTint ? new THREE.Color(opts.shoeTint) : 0xffffff })); parts.push(shoes);
  parts.push(mk(geoFor('eyes', sex, false, true), new THREE.MeshStandardMaterial({ map: tex(opts.eye || 'eye_brown.jpg'), roughness: 0.2 })));
  // brows omitted (texture reads as pale patches at game distance)
  const inner = new THREE.Group(); inner.add(bones[0]); parts.forEach(p => inner.add(p));
  inner.position.y = 0.82; // feet to y=0
  const H = (opts.height || (sex === 'm' ? 1.78 : 1.66)) / (sex === 'm' ? 1.75 : 1.61); inner.scale.setScalar(H);
  root.add(inner);
  root.userData = { bones: Object.fromEntries(BONES.map((b, i) => [b[0], bones[i]])), inner, H, phase: Math.random() * 6 };
  root.userData.restSh = 0;
  root.userData.leftHand = new THREE.Object3D(); bones[boneIndex.hndL].add(root.userData.leftHand);
  root.userData.rightHand = new THREE.Object3D(); bones[boneIndex.hndR].add(root.userData.rightHand);
  root.userData.leftHand.position.set(0.02, -0.02, 0.04); root.userData.rightHand.position.set(-0.02, -0.02, 0.04);
  root.userData.headTop = new THREE.Object3D(); bones[boneIndex.head].add(root.userData.headTop);
  if (opts.apron) { // one-piece cloth apron, skinned to the same skeleton so it follows hips and chest
    const m = sex === 'm'; const zf = m ? 0.215 : 0.185; const sh = new THREE.Shape(); const top = m ? 0.5 : 0.43; const hw = m ? 0.17 : 0.145;
    sh.moveTo(-0.07, top); sh.lineTo(0.07, top); sh.lineTo(0.1, top - 0.1); sh.lineTo(hw, top - 0.18); sh.lineTo(hw + 0.01, -0.28); sh.lineTo(-hw - 0.01, -0.28); sh.lineTo(-hw, top - 0.18); sh.lineTo(-0.1, top - 0.1); sh.closePath();
    const ag = new THREE.ExtrudeGeometry(sh, { depth: 0.012, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.006, bevelSegments: 1, curveSegments: 1 }); ag.translate(0, 0, zf);
    const ap = ag.attributes.position; const arr = new Float32Array(ap.array); const { si, sw } = computeWeights(arr, sex, true);
    // bend: push the lower skirt out a little so it clears thighs
    for (let i = 0; i < arr.length; i += 3) if (arr[i + 1] < 0.0) arr[i + 2] += (0.0 - arr[i + 1]) * 0.12; ag.setAttribute('position', new THREE.BufferAttribute(arr, 3));
    ag.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); ag.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4)); ag.computeVertexNormals(); ag.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 3); ag.boundingBox = new THREE.Box3(new THREE.Vector3(-1, -1, -1), new THREE.Vector3(1, 1, 1));
    const am = new THREE.MeshStandardMaterial({ color: opts.apron, roughness: 0.92, side: THREE.DoubleSide }); const apron = mk(ag, am); inner.add(apron);
    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.012, 0.012), new THREE.MeshStandardMaterial({ color: 0x2a2a2a, roughness: 0.9 })); strap.position.set(0, 0.5 - J2s(sex).neck[1] + 0.02, -0.02); bones[boneIndex.neck].add(strap);
  }
  return root;
}

const J2s = (sex) => JS[sex];
const R = (b, x, y, z) => { b.rotation.set(x, y, z); };
// pose: {walk(0..1 speed phase), carry, work, sit, t}
export function animatePerson(p, st, dt) {
  const u = p.userData; const b = u.bones;
  const sp = st.speed || 0; u.phase += dt * (2.0 + sp * 5.5) * (sp > 0.05 ? 1 : 0.0);
  const ph = u.phase; const w = Math.min(1, sp / 1.2);
  const s = Math.sin(ph), c = Math.cos(ph);
  const t = st.t || 0;
  // legs
  if (st.sit) {
    R(b.hipL, -1.45, 0.08, 0); R(b.hipR, -1.45, -0.08, 0); R(b.knL, 1.5, 0, 0); R(b.knR, 1.5, 0, 0); R(b.anL, -0.1, 0, 0); R(b.anR, -0.1, 0, 0);
    b.pelvis.position.y = u.pelvisY0 === undefined ? (u.pelvisY0 = b.pelvis.position.y) : u.pelvisY0; b.pelvis.position.y = u.pelvisY0 - 0.28;
  } else {
    if (u.pelvisY0 !== undefined) b.pelvis.position.y = u.pelvisY0;
    R(b.hipL, s * 0.55 * w, 0, 0); R(b.hipR, -s * 0.55 * w, 0, 0);
    R(b.knL, Math.max(0, -c) * 0.9 * w, 0, 0); R(b.knR, Math.max(0, c) * 0.9 * w, 0, 0);
    R(b.anL, -0.15 * s * w, 0, 0); R(b.anR, 0.15 * s * w, 0, 0);
    if (u.pelvisY0 === undefined) u.pelvisY0 = b.pelvis.position.y;
    b.pelvis.position.y = u.pelvisY0 + Math.abs(s) * 0.025 * w - 0.015 * w;
  }
  R(b.spine, 0.04 * w, -s * 0.07 * w, 0); R(b.chest, 0, s * 0.1 * w, 0);
  // arms: A-pose rest has arms out ~ 30deg; bring them down
  const down = 0.78;
  let aL = [0, 0, -down], aR = [0, 0, down], eL = [0, 0, 0], eR = [0, 0, 0];
  aL = [-s * 0.5 * w, 0, -down + 0.05]; aR = [s * 0.5 * w, 0, down - 0.05];
  eL = [-0.25 - Math.max(0, s) * 0.3 * w, 0, 0]; eR = [-0.25 - Math.max(0, -s) * 0.3 * w, 0, 0];
  if (st.carry) { aL = [-0.4, -0.6, -0.5]; aR = [-0.4, 0.6, 0.5]; eL = [-1.35, 0, 0]; eR = [-1.35, 0, 0]; }
  if (st.work) { const k = Math.sin(t * 9) * 0.25; aL = [-0.45 + k * 0.4, -0.6, -0.5]; aR = [-0.5 - k * 0.4, 0.6, 0.5]; eL = [-1.2 + k, 0, 0]; eR = [-1.2 - k, 0, 0]; }
  if (st.wipe) { const k = Math.sin(t * 12) * 0.35; aR = [-0.8, 0.5 + k, 0.4]; eR = [-1.0, 0, 0]; aL = [-0.4, -0.5, -0.4]; eL = [-1.2, 0, 0]; }
  if (st.sit) { aL = [-0.3, -0.45, -0.45]; aR = [-0.3, 0.45, 0.45]; eL = [-1.25 + (st.eat ? Math.sin(t * 3) * 0.35 : 0), 0, 0]; eR = [-1.25, 0, 0]; }
  if (st.wave) { aR = [0, 0, 2.5 + Math.sin(t * 8) * 0.2]; eR = [-0.4, 0, 0]; }
  R(b.shL, ...aL); R(b.shR, ...aR); R(b.elL, ...eL); R(b.elR, ...eR);
  R(b.wrL, 0, 0, 0); R(b.wrR, 0, 0, 0);
  R(b.head, st.look ? st.look : 0, 0, 0); R(b.neck, 0, 0, 0);
}
