import { freeHands } from './free-hands.mjs';
// The people. Every person is a real human figure (MakeHuman base, our own clothes) on ONE shared skeleton (53 bones), moved by
// ONE shared motion library (assets/people/motions.glb: walk, carry, jog, step, bow, sit, give, take) that is re-aimed onto each
// body when it is first needed. A person file holds only that person's own poses (how he stands and what he holds).
// Each person exists at four levels of detail, picked by distance from the camera and by a head count:
//   near   (about 12,000 triangles, 3 drawing pieces: skin, everything worn or held, hair and brows; all 53 bones)
//   middle (about 4,000 triangles, 1 piece, colours painted on the points, hands shut on what they hold; 21 bones)
//   far    (about 1,000 triangles, 1 piece, 21 bones, posed every 4th frame)
//   crowd  (one instanced drawing for everybody that far away: a 150-triangle figure in the person's own colours, no skeleton)
// Built by blender/build_people.py and blender/build_motion.py. Tests: blender/tools/people_test.mjs.

// Direct sun: 1 where a point is in sunlight, 0 in shade. In the hall it follows the west windows; outdoors the walls and houses.
export const SUN_GLSL = `uniform vec3 uSunDir;
float sunMask(vec3 p){
  float yb = -p.z; float m = 0.0;
  if (yb > 29.0) {
    if (abs(p.x) > 7.0 && yb < 42.6) m = 1.0;
    else if (yb < 41.0) m = smoothstep(0.0, 0.3, (7.0 - p.x) * 0.625 - (4.2 - p.y));
    else if (yb < 45.5) m = abs(p.x) < 3.0 ? 0.0 : 1.0;
    else if (p.x < -3.4 && p.x > -8.4 && yb > 52.0 && yb < 61.0) m = 0.0;
    else if ((yb > 45.0 && yb < 51.8) || (yb > 61.2 && yb < 68.6)) m = 1.0 - smoothstep(0.0, 0.3, (4.6 - p.y) - (6.1 - p.x) * 0.625) * step(p.x, 6.1);
    else m = 1.0;
  } else if (p.x > -5.6 && yb > 0.0) {
    float t = (p.x - XW) / uSunDir.x; vec3 q = p - uSunDir * t; yb = -q.z;
    float k = floor(yb / 4.0);
    float a = abs(yb - (k * 4.0 + 2.0)); float h = q.y;
    float top = WSPRING + sqrt(max(WO * WO - (a + WO * 0.5) * (a + WO * 0.5), 0.0));
    m = smoothstep(WO * 0.5, WO * 0.5 - 0.07, a) * smoothstep(WSILL - 0.02, WSILL + 0.07, h) * smoothstep(top, top - 0.07, h);
    m *= mix(1.0, smoothstep(0.05, 0.10, a), step(h, WSPRING + 0.2));
    m *= step(0.0, k) * step(k, 6.0);
  }
  return m; }`.replace(/XW/g, '6.5').replace(/WSPRING/g, '6.6').replace(/WSILL/g, '3.4').replace(/WO/g, '1.8');

const STRIDE = 1.2;
// the budget (see the report of milestone 0): distances in metres on a phone held sideways; they stretch on a taller screen
const LOD = { near: 6.5, mid: 25, far: 80, maxNear: 5, maxMid: 12, maxFar: 16, fade: 0.3 };
// what is worn or held, in the one "kit" drawing piece: [picture layer, roughness, metal, takes the person's wool dye]
const KIT = { wool: [0, 0.96, 0, 1], linen: [0, 0.9, 0, 0], velvet: [1, 0.82, 0, 0], fur: [2, 1, 0, 0], leather: [3, 0.58, 0, 0], mail: [4, 0.42, 0.9, 0],
  gold: [5, 0.3, 1, 0], steel: [5, 0.3, 1, 0], parchment: [5, 0.9, 0, 0], wax: [5, 0.5, 0, 0], eyes: [6, 0.12, 0, 0] };
const KIT_PICS = [['tex/rough_linen.webp', 'tex/rough_linen_nor.webp', 0.9], ['tex/velour_velvet.webp', 'tex/velour_velvet_nor.webp', 1], ['tex/curly_teddy_natural.webp', 'tex/curly_teddy_natural_nor.webp', 1],
  ['tex/brown_leather.webp', 'tex/brown_leather_nor.webp', 0.6], ['tex/mail_diff.jpg', 'tex/mail_nor.jpg', 1], [null, null, 1], ['people/eyes.webp', null, 1]];
const FINGER = /^(index|middle|ring|pinky|thumb)_/, SMALL = /^(index|middle|ring|pinky|thumb|ball)_/;
const GROUPS = { legs: /^(Root|pelvis|thigh|calf|foot|ball)/, spine: /^(spine|neck|head)/, armL: /^(clavicle|upperarm|lowerarm|hand|index|middle|ring|pinky|thumb)_.*l$/, armR: /^(clavicle|upperarm|lowerarm|hand|index|middle|ring|pinky|thumb)_.*r$/ };

export async function makePeople(ctx) {
  const { THREE, groups, U, DIR, tex, glb, glbOnce, A, Q, env, scene, merge, renderer } = ctx;
  const place = await ctx.readJSON('people/people.json');
  // ---- light: the sun term lives here and only here (uSunCol, uSunDir); another hand may drive these through the day ----
  const sunCol = { value: new THREE.Color().setRGB(5.2, 3.6, 2.1) };
  const sunUniforms = { uSunDir: { value: DIR }, uSunCol: sunCol };
  const nor = (f) => tex(f, { srgb: false });
  const FADE = `if (uFade < 1.0) { float n = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))); if (uFade >= 0.0 ? n >= uFade : n < -uFade) discard; }`;
  function lit(m, sunOn, more, tag = '') {
    m.customProgramCacheKey = () => 'people-' + tag;        // each kind of piece is its own drawing program, whatever else looks alike
    m.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, sunUniforms, { uSunOn: sunOn, uFade: { value: 1 } }); m.userData.sh = sh;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWpos;').replace('#include <project_vertex>', '#include <project_vertex>\nvWpos = (modelMatrix * vec4(transformed, 1.0)).xyz;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWpos; uniform vec3 uSunCol; uniform float uSunOn; uniform float uFade;\n' + SUN_GLSL)
        .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n' + FADE)
        .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
          { float sm = sunMask(vWpos) * uSunOn; vec3 Lv = normalize((viewMatrix * vec4(-uSunDir, 0.0)).xyz);
            float nl = dot(normal, Lv); float wrap = clamp((nl + 0.25) / 1.25, 0.0, 1.0);
            reflectedLight.directDiffuse += sm * uSunCol * wrap * material.diffuseColor * RECIPROCAL_PI; }`);
      if (more) more(sh);
    };
    return m;
  }
  // a mesh fades in or out through a fine dot pattern (two levels of one person swap without a pop)
  function fader(mesh) { mesh.userData.fade = 1; mesh.onBeforeRender = () => { const sh = mesh.material.userData.sh; if (sh && sh.uniforms.uFade.value !== mesh.userData.fade) { sh.uniforms.uFade.value = mesh.userData.fade; mesh.material.uniformsNeedUpdate = true; } }; return mesh; }

  // ---- the kit pictures: every cloth, the plain layer for metal and parchment, and the eyes, as layers of one picture stack ----
  const image = f => ctx.retryAsset(f, ({signal}) => new Promise((ok, no) => {
    const i = new Image();
    const failed = () => no(new Error('picture ' + f));
    signal.addEventListener('abort', failed, {once:true});
    i.onload = () => ok(i);
    i.onerror = failed;
    i.src = A + f;
  }));
  const KS = 256, cv = document.createElement('canvas'); cv.width = cv.height = KS; const c2 = cv.getContext('2d', { willReadFrequently: true });
  async function stack(which, srgb) {
    const n = KIT_PICS.length, data = new Uint8Array(KS * KS * 4 * n);
    for (let i = 0; i < n; i++) { const f = KIT_PICS[i][which], o = i * KS * KS * 4;
      if (!f) { for (let p = 0; p < KS * KS * 4; p += 4) { data[o + p] = which ? 128 : 255; data[o + p + 1] = which ? 128 : 255; data[o + p + 2] = 255; data[o + p + 3] = 255; } continue; }
      c2.clearRect(0, 0, KS, KS); c2.drawImage(await image(f), 0, 0, KS, KS); const px = c2.getImageData(0, 0, KS, KS).data; data.set(px, o);
      if (which) { const k = KIT_PICS[i][2]; for (let p = 0; p < KS * KS * 4; p += 4) { data[o + p] = 128 + (px[p] - 128) * k; data[o + p + 1] = 128 + (px[p + 1] - 128) * k; } }
      for (let p = 3; p < KS * KS * 4; p += 4) data[o + p] = 255; }
    const t = new THREE.DataArrayTexture(data, KS, KS, n); t.format = THREE.RGBAFormat; t.type = THREE.UnsignedByteType; t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
  }
  const kitMap = await stack(0, true), kitNor = await stack(1, false);
  const dummy = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); dummy.needsUpdate = true;
  // hair and brows of one head share one picture (hair above, brows below), so they are one drawing piece
  const HW = 512, HH = 784, BY = 528;
  async function hairPicture(B) {
    if (!B.hair) return tex('people/brows_' + B.brows + '.webp', { repeat: false });
    const c = document.createElement('canvas'); c.width = HW; c.height = HH; const x = c.getContext('2d', { willReadFrequently: true });
    x.drawImage(await image('people/' + B.hair + '.webp'), 0, 0, HW, 512); const T = B.hairTint;
    if (T[0] !== 1 || T[1] !== 1 || T[2] !== 1) { const d = x.getImageData(0, 0, HW, 512), p = d.data; for (let i = 0; i < p.length; i += 4) { p[i] = Math.min(255, p[i] * T[0]); p[i + 1] = Math.min(255, p[i + 1] * T[1]); p[i + 2] = Math.min(255, p[i + 2] * T[2]); } x.putImageData(d, 0, 0); }
    x.drawImage(await image('people/brows_' + B.brows + '.webp'), 0, BY, 256, 256);
    { const d = x.getImageData(0, BY, 256, 256), p = d.data; for (let i = 3; i < p.length; i += 4) p[i] = Math.min(255, p[i] * 1.7); x.putImageData(d, 0, BY); }
    const t = new THREE.CanvasTexture(c); t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
  }

  // one set of materials per group of people that share a place (so each can carry that place's reflections and its own wool dye)
  function matSet(sun = 1) {
    const sunOn = { value: sun }; const all = [], S = (o, more, tag) => { const m = lit(new THREE.MeshStandardMaterial(o), sunOn, more, tag); all.push(m); return m; };
    const wool = new THREE.Color(1, 1, 1), uWool = { value: wool };
    const kit = S({ map: dummy, normalMap: dummy, roughness: 1, metalness: 1, vertexColors: true, envMapIntensity: 1.0 }, (sh) => {
      Object.assign(sh.uniforms, { uKit: { value: kitMap }, uKitN: { value: kitNor }, uWool });
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 kit; varying vec4 vKit;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvKit = kit;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nprecision highp sampler2DArray; uniform sampler2DArray uKit; uniform sampler2DArray uKitN; uniform vec3 uWool; varying vec4 vKit;')
        .replace('#include <map_fragment>', 'diffuseColor *= texture(uKit, vec3(vMapUv, floor(vKit.x + 0.5))); diffuseColor.rgb *= mix(vec3(1.0), uWool, vKit.w) * (1.0 + 0.9 * vKit.z);')
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor *= vKit.y;').replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor *= vKit.z;')
        .replace('#include <normal_fragment_maps>', THREE.ShaderChunk.normal_fragment_maps.replaceAll('texture2D( normalMap, vNormalMapUv )', 'texture( uKitN, vec3( vNormalMapUv, floor( vKit.x + 0.5 ) ) )'));
    }, 'kit');
    const flat = S({ roughness: 0.86, metalness: 0, vertexColors: true, envMapIntensity: 1.0 }, (sh) => { sh.uniforms.uWool = uWool;
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uWool;').replace('#include <color_fragment>', '#include <color_fragment>\n#ifdef USE_COLOR_ALPHA\ndiffuseColor.rgb *= mix(vec3(1.0), uWool, vColor.a); diffuseColor.a = 1.0;\n#endif'); }, 'flat');
    const skins = {}, hairs = {};
    const skin = (n) => (skins[n] = skins[n] || S({ map: tex('people/' + n + '.webp', { repeat: false }), roughness: 0.6, metalness: 0, envMapIntensity: 1.0, vertexColors: true }));
    const hair = (B) => (hairs[B.who] = hairs[B.who] || S({ map: B.hairTex, alphaTest: 0.3, alphaToCoverage: true, side: THREE.DoubleSide, roughness: 0.74, metalness: 0, vertexColors: true }));
    return { skin, hair, kit, flat, M: { wool: { color: wool } }, sunOn, setEnv: (e) => { for (const m of all) if (m.envMap !== e) { m.envMap = e; m.needsUpdate = true; } } };
  }
  const sets = { court: matSet(), king: matSet(), cot: matSet() };

  // ---- the shared motion library ----
  const MO = await (async () => {
    const g = await glb('people/motions.glb'); let rig = null; g.scene.traverse((o) => { if (o.userData && o.userData.clips) rig = o; });
    const meta = JSON.parse(rig.userData.clips), ref = JSON.parse(rig.userData.ref), rest = {}, len = {}; g.scene.traverse((o) => { if (o.isBone) { rest[o.name] = o.quaternion.clone(); len[o.name] = o.position.length(); rest[o.name].p = o.position.clone(); } });
    const tracks = {}; for (const tr of g.animations[0].tracks) { const d = tr.name.lastIndexOf('.'); tracks[tr.name.slice(0, d) + (tr.name.slice(d + 1) === 'quaternion' ? '' : '.p')] = tr; }
    const clips = {}; for (const m of meta) clips[m.name] = m;
    return { clips, ref, rest, tracks, leg: len.calf_l + len.foot_l };
  })();
  const _q = new THREE.Quaternion(), _r = new THREE.Quaternion();
  // In the shared walk and jog the knuckle normal points out of the back
  // of the hand but was aimed as a palm. Roll about the hand's long axis
  // before the king blends into either gait. Keep his swing and finger curl.
  function fitKingHands(B, frames, q, jog) {
    const roll = new THREE.Quaternion(0, 1, 0, 0);
    // Ease the finger spread at the base knuckles. The raised jogging hand
    // closes a little further, progressively from the index to the pinky.
    const relax = { index: [.48, .56], middle: [.12, .64], ring: [-.07, .70], pinky: [-.34, .76], thumb: [.10, .08] };
    for (const s of ['l', 'r']) {
      const base = finger => B.index[finger + '_01_' + s];
      const point = finger => new THREE.Vector3().fromArray(B.restP, base(finger) * 3);
      const normal = point('index').cross(point('pinky')).normalize();
      const across = point('pinky').sub(point('index')).normalize().multiplyScalar(s === 'l' ? 1 : -1);
      const corrections = Object.entries(relax).map(([finger, [turn, curl]]) => {
        const q = new THREE.Quaternion().setFromAxisAngle(normal, turn);
        if (jog) q.premultiply(new THREE.Quaternion().setFromAxisAngle(across, curl));
        return [base(finger), q];
      });
      for (let f = 0; f < frames; f++) {
        const offset = f * B.names.length;
        const hand = 4 * (offset + B.index['hand_' + s]);
        _q.fromArray(q, hand).multiply(roll).toArray(q, hand);
        for (const [b, turn] of corrections) {
          const k = 4 * (offset + b);
          _q.fromArray(q, k).premultiply(turn).toArray(q, k);
        }
      }
    }
  }
  // a clip re-aimed onto one body: each bone turns from its own rest pose by what the reference bone turned from its rest pose
  function clipFor(B, name) {
    if (B.clips[name]) return B.clips[name];
    const m = MO.clips[name], nb = B.names.length, q = new Float32Array(m.n * nb * 4), pel = new Float32Array(m.n * 3), pi = B.index.pelvis;
    for (let b = 0; b < nb; b++) { const bn = B.names[b], tr = MO.tracks[bn], rr = MO.rest[bn];
      for (let f = 0; f < m.n; f++) { const o = (f * nb + b) * 4;
        if (!tr || !rr) { q[o] = B.restQ[b * 4]; q[o + 1] = B.restQ[b * 4 + 1]; q[o + 2] = B.restQ[b * 4 + 2]; q[o + 3] = B.restQ[b * 4 + 3]; continue; }
        const k = Math.min(m.start + f, tr.times.length - 1) * 4; _q.fromArray(tr.values, k); _r.copy(rr).invert().multiply(_q); _q.fromArray(B.restQ, b * 4).multiply(_r); _q.toArray(q, o); } }
    if (B.who === 'king' && (name === 'walk' || name === 'jog')) fitKingHands(B, m.n, q, name === 'jog');
    const tp = MO.tracks['pelvis.p'], rp = MO.rest.pelvis.p;
    for (let f = 0; f < m.n; f++) { const k = Math.min(m.start + f, tp.times.length - 1) * 3; for (let a = 0; a < 3; a++) pel[f * 3 + a] = B.restP[pi * 3 + a] + (tp.values[k + a] - rp.getComponent(a)) * B.s; }
    return (B.clips[name] = { n: m.n, q, pel, loop: m.loop, secs: m.secs, stride: m.stride * B.s });
  }

  // ---- bodies: one download and one set of geometry per body, however many people wear it ----
  const bodies = {}, body = (who) => (bodies[who] = bodies[who] || loadBody(who));
  function parts(g) { let rig = null; const prims = []; g.scene.traverse((o) => { if (o.userData && o.userData.feet !== undefined) rig = o; if (o.isSkinnedMesh) prims.push(o); }); return { rig, prims }; }
  async function loadBody(who) {
    const g = await glbOnce('people/' + who + '.glb'), { rig, prims } = parts(g), sk = prims[0].skeleton, nb = sk.bones.length, ud = rig.userData;
    const B = { who, scene: g.scene, src: prims[0], names: sk.bones.map((b) => b.name), index: {}, inv: sk.boneInverses, feet: ud.feet, poseNames: (ud.poses || 'stand').split(','), brows: ud.brows, hair: ud.hair && !/None$/.test(ud.hair) && prims.some((p) => p.material.name.startsWith('hair_')) ? ud.hair : null, hairTint: ud.hair_tint || [1, 1, 1],
      restQ: new Float32Array(nb * 4), restP: new Float32Array(nb * 3), clips: {}, lod: [], palette: null };
    sk.bones.forEach((b, i) => { B.index[b.name] = i; b.quaternion.toArray(B.restQ, i * 4); b.position.toArray(B.restP, i * 3); });
    B.core = B.names.map((n) => (SMALL.test(n) ? 0 : 1)); B.mask = {}; for (const k in GROUPS) B.mask[k] = B.names.map((n) => (GROUPS[k].test(n) ? 1 : 0));
    B.s = (sk.bones[B.index.calf_l].position.length() + sk.bones[B.index.foot_l].position.length()) / MO.leg;
    // own poses: one frame each
    const n = B.poseNames.length; B.poses = []; for (let f = 0; f < n; f++) B.poses.push({ q: B.restQ.slice(), p: B.restP.slice() });
    for (const tr of (g.animations[0] ? g.animations[0].tracks : [])) { const d = tr.name.lastIndexOf('.'), bi = B.index[tr.name.slice(0, d)], prop = tr.name.slice(d + 1), sz = prop === 'quaternion' ? 4 : 3; if (bi === undefined || prop === 'scale') continue;
      for (let f = 0; f < n; f++) { const k = Math.min(f, tr.times.length - 1) * sz; for (let a = 0; a < sz; a++) (prop === 'quaternion' ? B.poses[f].q : B.poses[f].p)[bi * sz + a] = tr.values[k + a]; } }
    // near geometry in three pieces
    const bk = { skin: [], kit: [], hair: [] };
    for (const m of prims) { const name = m.material.name.split('.')[0]; let geo = m.geometry;
      if (name.startsWith('skin_')) { B.skin = name; bk.skin.push(geo); }
      else if (name === 'brows' || name.startsWith('hair_')) { if (B.hair) { geo = geo.clone(); const uv = geo.attributes.uv.clone(), br = name === 'brows'; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (br ? 0.5 : 1), br ? (BY + uv.getY(i) * 256) / HH : uv.getY(i) * 512 / HH); geo.setAttribute('uv', uv); } bk.hair.push(geo); }
      else { const k = KIT[name] || KIT.wool, a = new Float32Array(geo.attributes.position.count * 4); for (let i = 0; i < a.length; i += 4) a.set(k, i); geo.setAttribute('kit', new THREE.BufferAttribute(a, 4)); bk.kit.push(geo); } }
    const join = (list, kit) => { if (!list.length) return null; for (const g of list) if (!kit && g.attributes.kit) g.deleteAttribute('kit'); return list.length === 1 ? list[0] : merge(list, false); };
    B.geo = { skin: join(bk.skin), kit: join(bk.kit, true), hair: join(bk.hair) }; B.hairTex = await hairPicture(B);
    return B;
  }
  async function loadLevel(B, L) {        // L = 1 (middle) or 2 (far)
    if (B.lod[L]) return B.lod[L];
    return (B.lod[L] = glbOnce('people/' + B.who + '.l' + L + '.glb').then((g) => { const m = parts(g).prims[0], sk = m.skeleton;
      if (L === 2) { const c = m.geometry.attributes.color, p = m.geometry.attributes.position, acc = [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]]; let lo = 1e9, hi = -1e9; for (let i = 0; i < p.count; i++) { lo = Math.min(lo, p.getY(i)); hi = Math.max(hi, p.getY(i)); }
        for (let i = 0; i < c.count; i++) { const h = (p.getY(i) - lo) / (hi - lo), k = h < 0.4 ? 0 : h < 0.82 ? 1 : h > 0.93 ? 2 : -1; if (k < 0) continue; acc[k][0] += c.getX(i); acc[k][1] += c.getY(i); acc[k][2] += c.getZ(i); acc[k][3]++; }
        B.palette = acc.map((a) => [a[0] / a[3], a[1] / a[3], a[2] / a[3]]); }
      return { geo: m.geometry, names: sk.bones.map((b) => b.name), inv: sk.boneInverses, bind: m.bindMatrix }; }));
  }

  const figs = {}, all = [], holder = new THREE.Group(); groups.world.add(holder);
  const key = new THREE.DirectionalLight(0xffe2bd, 1.5); key.position.set(6, 5.5, -2.5); holder.add(key); holder.add(key.target); key.target.position.set(0, 1.2, -6);
  const fill = new THREE.DirectionalLight(0x9fb4d8, 0.35); fill.position.set(-6, 4, 2); holder.add(fill); holder.add(fill.target); fill.target.position.set(0, 1.2, -6);
  const v3 = (x, y, z = 0) => new THREE.Vector3(x, z, -y);       // Blender metres -> three.js
  const protoWorld = THREE.Object3D.prototype.updateMatrixWorld, protoSkel = THREE.Skeleton.prototype.update;
  let nextId = 0;
  // opt: lod (false = always near), shadow (flattened sun shadow), armsOwn (arms keep the person's own pose while walking or bowing)
  async function load(who, set, key = who, opt = {}) {
    const B = await body(who);
    let lod = opt.lod !== false;
    if (lod) {
      try { await Promise.all([loadLevel(B, 1), loadLevel(B, 2)]); }
      catch { lod = false; window.kingWatch?.note(who + ' near only'); }
    }
    const root = new THREE.Group(), bones = {}, slot = new Map(); holder.add(root);
    const rec = (o) => { const c = o.isBone ? new THREE.Bone() : new THREE.Group(); if (o.isBone) bones[o.name] = c; c.name = o.name; c.position.copy(o.position); c.quaternion.copy(o.quaternion); c.scale.copy(o.scale); slot.set(o, c); for (const ch of o.children) c.add(rec(ch)); return c; };
    root.add(rec(B.scene)); const at = slot.get(B.src.parent && B.src.parent.isGroup && !B.src.parent.isScene && B.src.parent.children.every((c) => c.isSkinnedMesh) ? B.src.parent : B.src) || root;
    const list = B.names.map((n) => bones[n]), nb = list.length;
    const fig = { who, key, id: nextId++, body: B, set, root, bones, list, poses: B.poses, names: B.poseNames, feet: B.feet, w: new Float32Array(B.poseNames.length), t0: Math.random() * 50, look: 0, nod: 0, yaw0: 0, turn: 0, bow: 0, bowT: 9, near: false,
      level: 0, prev: -1, fade: 1, lv: [], layers: [], gait: null, cyc: Math.random(), spd: 0, goS: 0, lastGait: null, at: new THREE.Vector3(), lastX: NaN, lastZ: 0, lastYaw: 0, turnW: 0, dirty: true, force: 3, armsOwn: !!opt.armsOwn, lod, dist: 0, slotC: -1, shadowOn: !!opt.shadow, lift: 0, liftW: 0 };
    const mk = (geo, mat, names, inv, bind) => { const m = fader(new THREE.SkinnedMesh(geo, mat)); const sk = new THREE.Skeleton(names.map((n) => bones[n]), inv); sk.update = function () { if (fig.dirty) protoSkel.call(this); }; m.bind(sk, bind); m.frustumCulled = false; at.add(m); return m; };
    const near = []; if (B.geo.skin) near.push(mk(B.geo.skin, set.skin(B.skin), B.names, B.inv, B.src.bindMatrix)); if (B.geo.kit) near.push(mk(B.geo.kit, set.kit, B.names, B.inv, B.src.bindMatrix)); if (B.geo.hair) { const h = mk(B.geo.hair, set.hair(B), B.names, B.inv, B.src.bindMatrix); h.renderOrder = 2; near.push(h); }
    fig.lv[0] = { meshes: near, act: B.names.map(() => 1) };
    if (lod) for (const L of [1, 2]) { const d = await B.lod[L]; fig.lv[L] = { meshes: [mk(d.geo, set.flat, d.names, d.inv, d.bind)], act: B.core }; fig.lv[L].meshes[0].visible = false; }
    fig.small = list.filter((b) => SMALL.test(b.name) && !SMALL.test(b.parent.name)).map((b) => [b, b.parent]);
    root.updateMatrixWorld = function (force) { if (fig.dirty) protoWorld.call(this, force); };
    fig.meshes = near; fig.act = fig.lv[0].act; fig.i = (name) => fig.names.indexOf(name); fig.w[0] = 1; figs[key] = fig; all.push(fig); addShadow(fig);
    if (B.lift === undefined) calibrate(fig);
    return fig;
  }
  // how far the shared clips leave this body's flat foot off its own ground (bone lengths differ a little): measured once, taken out at the hips
  function calibrate(fig) {
    const B = fig.body, c = clipFor(B, 'idle'), nb = B.names.length; fig.root.position.set(0, 0, 0); fig.root.rotation.set(0, 0, 0);
    for (let b = 0; b < nb; b++) { fig.list[b].quaternion.fromArray(B.restQ, b * 4); fig.list[b].position.fromArray(B.restP, b * 3); } protoWorld.call(fig.root, true);
    const y0 = fig.bones.foot_l.getWorldPosition(va).y, h0 = fig.bones.thigh_l.getWorldPosition(va).y; B.hip = h0 - B.feet;
    for (let b = 0; b < nb; b++) fig.list[b].quaternion.fromArray(c.q, b * 4); fig.bones.pelvis.position.fromArray(c.pel, 0); protoWorld.call(fig.root, true);
    B.lift = y0 - (fig.bones.foot_l.getWorldPosition(va).y + fig.bones.foot_r.getWorldPosition(vb).y) / 2;
    // Sample the middle of each support interval on THIS skeleton. Leg scale
    // alone misses sideways drift from the different rest angles of the hips.
    B.plants = {};
    for (const name of ['walk', 'carry', 'jog']) {
      const clip = clipFor(B, name), feet = [];
      for (const side of ['l', 'r']) {
        const key = Math.round(clip.n * ((name === 'jog' ? 1 / 6 : 1 / 3) + (side === 'r' ? .5 : 0)));
        for (let b = 0; b < nb; b++) fig.list[b].quaternion.fromArray(clip.q, (key * nb + b) * 4);
        fig.bones.pelvis.position.fromArray(clip.pel, key * 3);
        feet.push(fig.bones['ball_' + side].getWorldPosition(new THREE.Vector3()));
      }
      B.plants[name] = feet;
    }
    for (let b = 0; b < nb; b++) fig.list[b].quaternion.fromArray(c.q, b * 4);
    fig.bones.pelvis.position.fromArray(c.pel, 0);
    protoWorld.call(fig.root, true);
  }
  function stand(fig, pos, look) {
    fig.root.position.copy(v3(pos[0], pos[1], pos[2] || 0)); fig.root.position.y -= fig.feet;
    fig.yaw0 = Math.atan2(look[0] - pos[0], -(look[1] - pos[1])); fig.root.rotation.y = fig.yaw0;
  }

  // ---- posing: the person's own poses blended (as before), then the shared clips laid over the bones each clip is asked to move ----
  const qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), qw = new THREE.Quaternion(), qd = new THREE.Quaternion(), va = new THREE.Vector3(), vb = new THREE.Vector3(), AX = { y: new THREE.Vector3(0, 1, 0) };
  const Qs = new Float32Array(64 * 4), Ss = new Float32Array(64 * 4), SW = new Float32Array(64), stats = { bones: 0, posed: 0, levels: [0, 0, 0, 0], culled: 0 };
  const maskCache = {};
  function maskOf(B, spec) { const k = B.who + ':' + spec; if (maskCache[k]) return maskCache[k]; const m = B.names.map(() => 0); for (const g of spec.split('+')) for (let i = 0; i < m.length; i++) if (g === 'all' || B.mask[g][i]) m[i] = 1; return (maskCache[k] = m); }
  // ask for a clip this frame: u = 0..1 through it, w = how strongly, mask = which bones ('all', 'legs', 'spine', 'armL', 'armR', joined by +)
  function play(fig, name, u, w, mask = 'all') { if (w > 1e-3) fig.layers.push({ c: clipFor(fig.body, name), u, w, m: maskOf(fig.body, mask) }); }
  function applyPose(fig) {
    const B = fig.body, nb = B.names.length, act = fig.act, w = fig.w, P = B.poses; let first = -1, total = 0;
    for (let i = 0; i < w.length; i++) if (w[i] > 1e-4) { total += w[i]; if (first < 0) first = i; }
    if (first < 0) { first = 0; total = 1; }
    const one = total - (w[first] || 1) < 1e-4, F = P[first].q;
    for (let b = 0; b < nb; b++) { if (!act[b]) continue; const o = b * 4;
      if (one) { Qs[o] = F[o]; Qs[o + 1] = F[o + 1]; Qs[o + 2] = F[o + 2]; Qs[o + 3] = F[o + 3]; continue; }
      let x = 0, y = 0, z = 0, ww = 0;
      for (let i = first; i < w.length; i++) { if (w[i] <= 1e-4) continue; const q = P[i].q, k = (F[o] * q[o] + F[o + 1] * q[o + 1] + F[o + 2] * q[o + 2] + F[o + 3] * q[o + 3] < 0 ? -1 : 1) * w[i]; x += q[o] * k; y += q[o + 1] * k; z += q[o + 2] * k; ww += q[o + 3] * k; }
      const l = 1 / Math.hypot(x, y, z, ww); Qs[o] = x * l; Qs[o + 1] = y * l; Qs[o + 2] = z * l; Qs[o + 3] = ww * l; }
    SW.fill(0, 0, nb); let pw = 0, px = 0, py = 0, pz = 0; const pi = B.index.pelvis, ri = B.index.Root;
    for (const L of fig.layers) { const c = L.c, f = c.loop ? (L.u - Math.floor(L.u)) * c.n : Math.min(Math.max(L.u, 0), 1) * (c.n - 1), i0 = Math.min(Math.floor(f), c.n - 1), i1 = c.loop ? (i0 + 1) % c.n : Math.min(i0 + 1, c.n - 1), a = f - i0, q = c.q, o0 = i0 * nb * 4, o1 = i1 * nb * 4;
      for (let b = 0; b < nb; b++) { if (!act[b] || !L.m[b]) continue; const o = b * 4, A0 = o0 + o, A1 = o1 + o;
        let d = q[A0] * q[A1] + q[A0 + 1] * q[A1 + 1] + q[A0 + 2] * q[A1 + 2] + q[A0 + 3] * q[A1 + 3]; const s1 = d < 0 ? -a : a, s0 = 1 - a;
        let x = q[A0] * s0 + q[A1] * s1, y = q[A0 + 1] * s0 + q[A1 + 1] * s1, z = q[A0 + 2] * s0 + q[A1 + 2] * s1, ww = q[A0 + 3] * s0 + q[A1 + 3] * s1;
        if (SW[b] > 0) { d = Ss[o] * x + Ss[o + 1] * y + Ss[o + 2] * z + Ss[o + 3] * ww; const k = d < 0 ? -L.w : L.w; Ss[o] += x * k; Ss[o + 1] += y * k; Ss[o + 2] += z * k; Ss[o + 3] += ww * k; }
        else { Ss[o] = x * L.w; Ss[o + 1] = y * L.w; Ss[o + 2] = z * L.w; Ss[o + 3] = ww * L.w; }
        SW[b] += L.w; }
      if (L.m[pi]) { const p = c.pel; px += (p[i0 * 3] * (1 - a) + p[i1 * 3] * a) * L.w; py += (p[i0 * 3 + 1] * (1 - a) + p[i1 * 3 + 1] * a) * L.w; pz += (p[i0 * 3 + 2] * (1 - a) + p[i1 * 3 + 2] * a) * L.w; pw += L.w; } }
    for (let b = 0; b < nb; b++) { if (!act[b]) continue; const o = b * 4; let x = Qs[o], y = Qs[o + 1], z = Qs[o + 2], ww = Qs[o + 3];
      if (SW[b] > 0) { const k = Math.min(1, SW[b]); let d = x * Ss[o] + y * Ss[o + 1] + z * Ss[o + 2] + ww * Ss[o + 3]; const l = 1 / Math.hypot(Ss[o], Ss[o + 1], Ss[o + 2], Ss[o + 3]), s = (d < 0 ? -k : k) * l;
        x = x * (1 - k) + Ss[o] * s; y = y * (1 - k) + Ss[o + 1] * s; z = z * (1 - k) + Ss[o + 2] * s; ww = ww * (1 - k) + Ss[o + 3] * s; const n = 1 / Math.hypot(x, y, z, ww); x *= n; y *= n; z *= n; ww *= n; }
      fig.list[b].quaternion.set(x, y, z, ww); }
    // the hips' place and the grounding shift of the own pose
    for (const bi of [ri, pi]) { let x = 0, y = 0, z = 0; for (let i = first; i < w.length; i++) { if (i > first && w[i] <= 1e-4) continue; const k = (i === first && w[i] <= 1e-4 ? 1 : w[i]) / total, p = P[i].p; x += p[bi * 3] * k; y += p[bi * 3 + 1] * k; z += p[bi * 3 + 2] * k; }
      const k = Math.min(1, pw), r = B.restP; if (pw > 0) { const tx = bi === pi ? px / pw : r[bi * 3], ty = bi === pi ? py / pw : r[bi * 3 + 1], tz = bi === pi ? pz / pw : r[bi * 3 + 2]; x += (tx - x) * k; y += (ty - y) * k; z += (tz - z) * k; }
      fig.list[bi].position.set(x, y, z); }
    fig.liftW = Math.min(1, pw); fig.layers.length = 0;
  }
  function worldTwist(bone, axis, ang) {
    if (!bone || Math.abs(ang) < 1e-5) return; bone.getWorldQuaternion(qw); qd.setFromAxisAngle(axis, ang);
    bone.quaternion.multiply(qb.copy(qw).invert().multiply(qd).multiply(qw));
  }
  // turn a bone by a rotation given in the world (w = how much of it)
  const qi = new THREE.Quaternion(), q1 = new THREE.Quaternion(), v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), v4 = new THREE.Vector3(), v5 = new THREE.Vector3(), v6 = new THREE.Vector3();
  function worldTurn(bone, q, w = 1) { bone.getWorldQuaternion(qw); if (w < 1) q = q1.identity().slerp(q, w); bone.quaternion.multiply(qb.copy(qw).invert().multiply(q).multiply(qw)); bone.updateWorldMatrix(false, true); }
  // Put a hand where it must be (a plough stilt, a thing being handed over): the upper arm and forearm are solved so that the point `grip`
  // (given in the hand bone's own space) lands on `target` (world); `axis`, if given, is the world direction the hand's `gripAxis` should lie along.
  function reach(fig, side, target, w = 1, grip = null, axis = null, gripAxis = null) {
    if (w <= 0.001) return; const U = fig.bones['upperarm_' + side], F = fig.bones['lowerarm_' + side], H = fig.bones['hand_' + side]; protoWorld.call(fig.root, true);
    for (let it = 0; it < 5; it++) {
      if (axis && gripAxis) { v1.copy(gripAxis).transformDirection(H.matrixWorld); if (v1.dot(axis) < 0) v1.negate(); worldTurn(H, qi.setFromUnitVectors(v1, axis), w); }
      const S = v1.setFromMatrixPosition(U.matrixWorld), E = v2.setFromMatrixPosition(F.matrixWorld), Wr = v4.setFromMatrixPosition(H.matrixWorld);
      const T = v5.copy(target); if (grip) T.sub(v6.copy(grip).applyMatrix4(H.matrixWorld).sub(Wr));
      const l1 = S.distanceTo(E), l2 = E.distanceTo(Wr), ax = T.sub(S), d = Math.min(ax.length(), (l1 + l2) * 0.999); ax.normalize();
      const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(l1 * l1 - a * a, 0)), pole = v6.copy(E).sub(S); pole.addScaledVector(ax, -pole.dot(ax)).normalize();
      const E2 = pole.multiplyScalar(h).addScaledVector(ax, a);            // new elbow, from the shoulder
      worldTurn(U, qi.setFromUnitVectors(E.sub(S).normalize(), va.copy(E2).normalize()), w);
      const E3 = v2.setFromMatrixPosition(F.matrixWorld), W3 = v4.setFromMatrixPosition(H.matrixWorld), want = ax.multiplyScalar(d).add(S).sub(E3).normalize();
      worldTurn(F, qi.setFromUnitVectors(W3.sub(E3).normalize(), want), w);
    }
  }
  const noise = (t, s) => Math.sin(t * 0.31 + s) * 0.5 + Math.sin(t * 0.173 + s * 2.3) * 0.33 + Math.sin(t * 0.071 + s * 5.1) * 0.17;
  // Turn the thigh and shin about the knee's existing bend plane. Keep the
  // ankle's world orientation so the motion library still controls toe roll.
  const soleQ = new THREE.Quaternion();
  function fitLeg(thigh, knee, ankle, offset) {
    ankle.getWorldQuaternion(soleQ);
    const h = v1.setFromMatrixPosition(thigh.matrixWorld);
    const k = v2.setFromMatrixPosition(knee.matrixWorld).sub(h);
    const a = v4.setFromMatrixPosition(ankle.matrixWorld).sub(h);
    const l1 = k.length(), l2 = k.distanceTo(a);
    const oldAxis = v6.copy(a).normalize();
    const goal = a.add(offset);
    // Ease into extension instead of snapping the knee straight at max reach.
    const slack = l1 + l2 - goal.length();
    const reach = l1 + l2 - .0003 - .5 * (slack + Math.hypot(slack, Math.min(.010, offset.length() * .24)));
    goal.y = Math.max(goal.y, -Math.sqrt(Math.max(0, reach * reach - goal.x * goal.x - goal.z * goal.z)));
    const d = goal.length(), axis = va.copy(goal).normalize();
    const along = (l1*l1 - l2*l2 + d*d) / (2*d);
    const bend = Math.sqrt(Math.max(0, l1*l1 - along*along));
    const pivot = vb.copy(k).addScaledVector(oldAxis, -k.dot(oldAxis)).normalize()
      .applyQuaternion(qi.setFromUnitVectors(oldAxis, axis))
      .multiplyScalar(bend).addScaledVector(axis, along);
    worldTurn(thigh, qi.setFromUnitVectors(k.normalize(), pivot.normalize()));
    k.setFromMatrixPosition(knee.matrixWorld);
    axis.setFromMatrixPosition(ankle.matrixWorld).sub(k).normalize();
    worldTurn(knee, qi.setFromUnitVectors(axis, goal.add(h).sub(k).normalize()));
    ankle.quaternion.copy(knee.getWorldQuaternion(qw).invert().multiply(soleQ));
    ankle.updateWorldMatrix(false, true);
  }
  // Capture a fitted footprint once, in world space. A bending path, a turn
  // of the torso or a change of speed cannot rotate it about the walker.
  function plantFoot(fig, i, thigh, ball) {
    const { slow, jog, stride } = fig.contact;
    const phase = fig.cyc - .5 * i - (1 / 3 - jog / 6);
    const delta = phase - Math.round(phase), plants = fig.body.plants;
    const target = v1.copy(plants.walk[i]).multiplyScalar(1 - slow - jog)
      .addScaledVector(plants.carry[i], slow).addScaledVector(plants.jog[i], jog);
    target.z -= delta * stride;
    target.y += fig.body.lift;
    target.applyMatrix4(fig.root.matrixWorld);
    const actual = v2.setFromMatrixPosition(ball.matrixWorld);
    const height = actual.y - target.y;
    const locks = fig.footprints || (fig.footprints = [null, null]);
    const foot = locks[i] || (locks[i] = { point: new THREE.Vector3(), down: false, release: 0 });
    const ground = target.y - .003;
    const offset = v5.set(0, 0, 0);
    if (!foot.down && !foot.release && height < .035 && fig.goS > .015) {
      const settle = sst(fig.goS, .85, 1) * (1 - sst(height, .013, .035));
      offset.copy(target).sub(actual).clampLength(0, .04).multiplyScalar(settle);
      if (height < .013) {
        foot.point.copy(actual).add(offset);
        foot.down = true;
      }
    }
    if (foot.down || foot.release) {
      offset.copy(foot.point);
      if (foot.down || foot.lift) offset.sub(actual);
      const gap = Math.hypot(offset.x, offset.z);
      if (gap > 1) { locks[i] = null; return; } // teleport
      if (foot.down && (height > .013 || gap > .13)) {
        foot.down = false;
        foot.lift = height <= .013;
        foot.release = foot.lift ? .26 : .11;
        if (!foot.lift) foot.point.copy(offset);
        foot.duration = foot.release;
      }
      if (foot.release) {
        const u = 1 - foot.release / foot.duration;
        if (foot.lift) {
          if (u > .78 && height < .013 && !foot.landed) {
            foot.point.copy(actual);
            offset.set(0, 0, 0);
            foot.landed = true;
          }
          if (!foot.landed) offset.multiplyScalar(1 - sst(u, .19, .78));
          offset.y = Math.max(0, ground + .044 * Math.sin(Math.PI * u) ** 2 - actual.y);
        } else {
          offset.multiplyScalar(1 - sst(u, 0, 1));
          offset.y = 0;
        }
        foot.release = Math.max(0, foot.release - fig.contact.dt);
        if (!foot.release && foot.landed) { foot.down = true; foot.landed = false; }
      } else offset.y = Math.max(0, ground - actual.y);
    } else offset.y = 0;
    if (offset.lengthSq() > 1e-12) fitLeg(thigh, ball.parent.parent, ball.parent, offset);
  }
  function alive(fig, t, amt = 1, lean = 0) {
    const b = fig.bones, tt = t + fig.t0; protoWorld.call(fig.root, true);
    if (fig.contact && (fig.level === 0 || fig.prev === 0)) {
      plantFoot(fig, 0, b.thigh_l, b.ball_l);
      plantFoot(fig, 1, b.thigh_r, b.ball_r);
    } else fig.footprints = null;
    const right = va.set(1, 0, 0).applyQuaternion(fig.root.quaternion).clone();
    if (fig.level > 0 && fig.prev < 1) { if (lean) worldTwist(b.spine_02, right, lean); worldTwist(b.head, AX.y, fig.look); return; }        // middle and far: only what shows
    const br = Math.sin(tt * 1.35) * 0.012 * amt;
    worldTwist(b.spine_02, right, -br + lean); worldTwist(b.spine_03, right, -br * 0.8); worldTwist(b.neck_01, right, br * 1.2 - lean * 0.6);
    worldTwist(b.spine_01, AX.y, noise(tt, 1.7) * 0.02 * amt);
    const fwd = right.clone().cross(AX.y).negate();
    worldTwist(b.spine_01, fwd, noise(tt * 0.8, 4.1) * 0.012 * amt);
    worldTwist(b.head, AX.y, fig.look + noise(tt, 0.4) * 0.07 * amt); worldTwist(b.head, right, fig.nod + noise(tt * 1.3, 2.9) * 0.03 * amt);
  }
  const wrap = (a) => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };
  const sst = THREE.MathUtils.smoothstep, clamp = THREE.MathUtils.clamp;
  // Walking. The old call is kept (phase is ignored: each person now counts his own steps from the ground he really covers, so feet do not slide
  // whatever speed the caller uses). names: ['pw_a', ...] = legs walk while the body keeps the own 'plough' pose; ['carry'] = the loaded walk.
  function walkWeights(fig, phase, go, names) { fig.gait = { live: true, go, own: names && names[0] === 'pw_a' ? 'plough' : null, carry: !!(names && names[0] === 'carry') }; if (fig.gait.own) fig.w[fig.i(fig.gait.own)] += go; }
  function locomote(fig, dt) {
    fig.contact = null;
    const p = fig.root.position, yaw = fig.root.rotation.y; let dist = 0, dyaw = 0;
    if (!Number.isNaN(fig.lastX)) { const dx = p.x - fig.lastX, dz = p.z - fig.lastZ; dist = Math.hypot(dx, dz); if (dist > 1.5) dist = 0; else if (dx * Math.sin(yaw) + dz * Math.cos(yaw) < 0) dist = -dist; dyaw = wrap(yaw - fig.lastYaw); }
    fig.lastX = p.x; fig.lastZ = p.z; fig.lastYaw = yaw; if (dt <= 0) return;
    fig.spd += (Math.abs(dist) / dt - fig.spd) * Math.min(1, dt * 8);
    let g = fig.gait; fig.gait = null; const live = !!g; if (g) fig.lastGait = g; else g = fig.lastGait;        // a walk that stops fades out over a quarter second instead of snapping
    fig.goS += ((live ? g.go : 0) - fig.goS) * Math.min(1, dt * 9); const go = fig.goS < 0.004 ? 0 : fig.goS, B = fig.body, s = B.s;
    const jog = sst(fig.spd, 1.75 * s, 2.35 * s), slow = (1 - sst(fig.spd, 0.72 * s, 1.0 * s)) * (1 - jog), wk = 1 - jog - slow;
    const turnW = (1 - sst(fig.spd, 0.08, 0.3)) * sst(Math.abs(dyaw) / dt, 0.5, 1.4); fig.turnW += (turnW - fig.turnW) * Math.min(1, dt * 7);
    const stride = g && g.carry ? MO.clips.carry.stride * s : (MO.clips.walk.stride * wk + MO.clips.carry.stride * slow + MO.clips.jog.stride * jog) * s;
    fig.cyc = (fig.cyc + dist / stride + Math.abs(dyaw) / 1.7 * fig.turnW + 4) % 1;
    if (go > 1e-3) {
      fig.contact = { dt, stride, slow: g.carry ? 1 : slow, jog: g.carry ? 0 : jog };
      if (g.carry) play(fig, 'carry', fig.cyc, go, 'all');
      else { const up = g.own ? null : fig.armsOwn ? 'spine' : 'spine+armL+armR';
        if (up) { play(fig, 'walk', fig.cyc, go * (1 - jog), up); play(fig, 'jog', fig.cyc, go * jog, up); }
        play(fig, 'walk', fig.cyc, go * wk, 'legs'); play(fig, 'carry', fig.cyc, go * slow, 'legs'); play(fig, 'jog', fig.cyc, go * jog, 'legs'); } }
    if (fig.turnW > 0.02 && go < 0.98) play(fig, 'step', fig.cyc, fig.turnW * (1 - go), 'legs');
  }
  const BOW = 2.6;
  function bowing(fig) { if (fig.bowT < BOW) play(fig, 'bow', fig.bowT / BOW, sst(fig.bowT, 0, 0.25) * (1 - sst(fig.bowT, BOW - 0.3, BOW)), fig.armsOwn ? 'legs+spine' : 'all'); }
  // pose one person this frame (or leave him as he is, if he is far and it is not his turn, or out of sight)
  let frame = 0;
  function pose(fig, dt, t, amt = 1, lean = 0) {
    locomote(fig, dt);
    const every = fig.level === 2 ? 4 : fig.level === 1 && fig.dist > 14 ? 2 : 1;
    if (fig.level < 0 || fig.level > 2 || (!fig.force && (frame + fig.id) % every)) { fig.layers.length = 0; fig.dirty = false; return; }
    if (fig.force) fig.force--; fig.dirty = true;
    applyPose(fig); fig.at.copy(fig.root.position); const rg = fig.root.children[0]; rg.position.y = fig.body.lift * fig.liftW;
    alive(fig, t, amt, lean); if (fig.post) fig.post(fig, dt, t);
    stats.posed++; stats.bones += fig.level === 0 || fig.prev === 0 ? fig.list.length : fig.lv[1].meshes[0].skeleton.bones.length;
  }

  // ---- shadows: flattened along the sun onto the floor each stands on (only shows where that floor is sunlit); soft blob for shade ----
  const blobTex = tex('tex/blob.png', { repeat: false });
  function addShadow(fig) {
    const u = { uSunDir: { value: DIR }, uFloor: { value: 0 }, uSunOn: fig.key === 'king' ? sets.king.sunOn : { value: 1 } };
    const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: u,
      stencilWrite: true, stencilFunc: THREE.NotEqualStencilFunc, stencilRef: 1, stencilZPass: THREE.ReplaceStencilOp, stencilFail: THREE.KeepStencilOp, stencilZFail: THREE.KeepStencilOp,
      polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
      vertexShader: `#include <common>
        #include <skinning_pars_vertex>
        uniform vec3 uSunDir; uniform float uFloor; varying vec3 vP;
        void main(){
          #include <skinbase_vertex>
          #include <begin_vertex>
          #include <skinning_vertex>
          vec4 w = modelMatrix * vec4(transformed, 1.0); float t = max(w.y - uFloor - 0.012, 0.0) / -uSunDir.y; w.xyz += uSunDir * t; vP = w.xyz;
          gl_Position = projectionMatrix * viewMatrix * w; }`,
      fragmentShader: `varying vec3 vP; uniform float uSunOn; ${SUN_GLSL}
        void main(){ float m = sunMask(vP + vec3(0.0, 0.02, 0.0)) * uSunOn; if (m < 0.02) discard; gl_FragColor = vec4(0.03, 0.02, 0.015, 0.78 * m); }` });
    fig.shadowU = u; fig.shadows = [];
    if (!fig.shadowOn) return;       // the others stand still: their shadows are baked into the floor
    // near: the body and what is worn (the hair is left out); middle: the one piece; far: the soft blob only
    for (const L of [0, 1]) { if (!fig.lv[L]) continue; for (const m of fig.lv[L].meshes) { if (m.material.alphaTest) continue; const s = new THREE.SkinnedMesh(m.geometry, mat); s.bind(m.skeleton, m.bindMatrix); s.frustumCulled = false; s.renderOrder = 1; s.userData.level = L; s.visible = L === 0; m.parent.add(s); fig.shadows.push(s); } }
    fig.blob = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.8).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, opacity: 0.5, color: 0x000000 }));
    fig.blob.renderOrder = 1; holder.add(fig.blob);
  }

  // ---- the crowd stand-in: one instanced drawing for everybody beyond the far distance. A 150-triangle figure whose tunic, legs and
  // head carry each person's own colours; arms and legs swing in the drawing program, no skeleton. ----
  const crowd = (() => {
    const pos = [], nrm = [], part = [], idx = [], MAXC = 256;
    const ring = (n, cx, cy, cz, rx, rz) => { const r = []; for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * Math.PI * 2; r.push([cx + Math.cos(a) * rx, cy, cz + Math.sin(a) * rz]); } return r; };
    const tube = (rings, p, sw, capTop = true, capBot = false) => { const base = pos.length / 3, n = rings[0].length;
      rings.forEach((r) => r.forEach((v) => { pos.push(v[0], v[1], v[2]); const c = r.reduce((a, q) => [a[0] + q[0] / n, a[1], a[2] + q[2] / n], [0, 0, 0]); const l = Math.hypot(v[0] - c[0], v[2] - c[2]) || 1; nrm.push((v[0] - c[0]) / l, 0.1, (v[2] - c[2]) / l); part.push(p, sw, v[1], 0); }));
      for (let k = 0; k < rings.length - 1; k++) for (let i = 0; i < n; i++) { const a = base + k * n + i, b = base + k * n + (i + 1) % n, c = a + n, d = b + n; idx.push(a, c, b, b, c, d); }
      if (capTop) for (let i = 1; i < n - 1; i++) idx.push(base + (rings.length - 1) * n, base + (rings.length - 1) * n + i + 1, base + (rings.length - 1) * n + i);
      if (capBot) for (let i = 1; i < n - 1; i++) idx.push(base, base + i, base + i + 1); };
    for (const s of [-1, 1]) { tube([ring(4, s * 0.09, 0.07, 0, 0.05, 0.06), ring(4, s * 0.095, 0.5, 0.01, 0.06, 0.065), ring(4, s * 0.1, 0.9, 0, 0.075, 0.08)], 0, s, false);            // legs
      tube([ring(4, s * 0.09, 0, 0.04, 0.05, 0.12), ring(4, s * 0.09, 0.08, 0.03, 0.045, 0.1)], 3, s, true, false);                                                                    // shoes
      tube([ring(4, s * 0.215, 1.43, 0, 0.05, 0.055), ring(4, s * 0.25, 1.14, -0.01, 0.042, 0.045), ring(4, s * 0.245, 0.86, 0.05, 0.036, 0.04)], 1, -s * 2, false, true); }           // arms
    tube([ring(6, 0, 0.52, 0, 0.215, 0.17), ring(6, 0, 0.98, 0, 0.165, 0.125), ring(6, 0, 1.3, 0, 0.19, 0.125), ring(6, 0, 1.47, 0, 0.165, 0.1)], 1, 0, true, true);                 // skirt and body
    tube([ring(6, 0, 1.47, 0.01, 0.05, 0.05), ring(6, 0, 1.55, 0.015, 0.075, 0.085), ring(6, 0, 1.66, 0.015, 0.085, 0.1)], 4, 0, false);                                              // neck and face
    tube([ring(6, 0, 1.66, 0.015, 0.088, 0.103), ring(6, 0, 1.75, 0.01, 0.06, 0.075)], 2, 0, true);                                                                                  // hair or cap
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3)); g.setAttribute('part', new THREE.Float32BufferAttribute(part, 4)); g.setIndex(idx); g.computeVertexNormals();
    const ia = (n) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(MAXC * n), n); a.setUsage(THREE.DynamicDrawUsage); return a; };
    const cA = ia(3), cB = ia(3), cC = ia(3), ph = ia(2); g.setAttribute('iTunic', cA); g.setAttribute('iLegs', cB); g.setAttribute('iHead', cC); g.setAttribute('iWalk', ph);
    const sunOn = { value: 1 }, mat = lit(new THREE.MeshStandardMaterial({ roughness: 0.9, metalness: 0 }), sunOn, (sh) => {
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 part; attribute vec3 iTunic; attribute vec3 iLegs; attribute vec3 iHead; attribute vec2 iWalk; varying vec3 vTint;')
        .replace('#include <begin_vertex>', `#include <begin_vertex>
          vTint = part.x < 0.5 ? iLegs : part.x < 1.5 ? iTunic : part.x < 2.5 ? iHead : part.x < 3.5 ? vec3(0.16, 0.11, 0.08) : vec3(0.62, 0.45, 0.36);
          if (part.y != 0.0) { float piv = abs(part.y) > 1.5 ? 1.42 : 0.92, a = sin(iWalk.x * 6.2832) * iWalk.y * (abs(part.y) > 1.5 ? 0.35 : 0.5) * sign(part.y); float dy = transformed.y - piv, dz = transformed.z;
            transformed.y = piv + dy * cos(a) - dz * sin(a); transformed.z = dy * sin(a) + dz * cos(a); }`);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vTint;').replace('#include <color_fragment>', 'diffuseColor.rgb *= vTint;'); }, 'crowd');
    const mesh = new THREE.InstancedMesh(g, mat, MAXC); mesh.count = 0; mesh.frustumCulled = false; holder.add(mesh);
    const M = new THREE.Matrix4(), q = new THREE.Quaternion(), one = new THREE.Vector3(1, 1, 1), p = new THREE.Vector3();
    return { mesh, tris: idx.length / 3, begin() { mesh.count = 0; }, end() { mesh.instanceMatrix.needsUpdate = true; cA.needsUpdate = cB.needsUpdate = cC.needsUpdate = ph.needsUpdate = true; mesh.visible = mesh.count > 0; },
      add(x, y, z, yaw, pal, phase, go, scale = 1) { const i = mesh.count; if (i >= MAXC) return; q.setFromAxisAngle(AX.y, yaw); M.compose(p.set(x, y, z), q, one.set(scale, scale, scale)); mesh.setMatrixAt(i, M); one.set(1, 1, 1);
        cB.setXYZ(i, pal[0][0], pal[0][1], pal[0][2]); cA.setXYZ(i, pal[1][0], pal[1][1], pal[1][2]); cC.setXYZ(i, pal[2][0], pal[2][1], pal[2][2]); ph.setXY(i, phase, go); mesh.count = i + 1; } };
  })();

  // ---- which level each person shows: by distance, then by head count (the nearest few get the best), out of sight = nothing ----
  let camera = null; const camPos = new THREE.Vector3(0, 1.6, 0), frustum = new THREE.Frustum(), pm = new THREE.Matrix4(), sphere = new THREE.Sphere(new THREE.Vector3(), 2.2), order = [];
  // where the camera is: read as the frame is drawn, through one unseen triangle of our own (the scene's own hook belongs to others)
  { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 0, 0, 0, 0, 0, 0], 3)); const probe = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, depthTest: false }));
    probe.frustumCulled = false; probe.onBeforeRender = (r, s, cam) => { if (cam.isPerspectiveCamera) { camera = cam; camPos.setFromMatrixPosition(cam.matrixWorld); } }; holder.add(probe); }
  const test = { force: -1, freeze: false };        // tests may pin every person to one level
  function setLevel(fig, L, dt) {
    if (L !== fig.level && fig.fade >= 1) { fig.prev = fig.level; fig.level = L; fig.fade = (fig.prev >= 0 && fig.prev <= 2 && L >= 0 && L <= 2) ? 0 : 1; fig.force = 3;
      const fingers = L === 0 || fig.prev === 0 && fig.fade < 1; for (const [b, par] of fig.small) { if (fingers && b.parent !== par) par.add(b); else if (!fingers && b.parent === par) par.remove(b); } }
    if (fig.fade < 1) { fig.fade = Math.min(1, fig.fade + dt / LOD.fade); if (fig.fade >= 1) { if (fig.level !== 0) for (const [b, par] of fig.small) if (b.parent === par) par.remove(b); fig.prev = -1; fig.force = 2; } }
    const fingersOn = fig.level === 0 || (fig.prev === 0 && fig.fade < 1); fig.act = fingersOn ? fig.lv[0].act : fig.lv[1] ? fig.lv[1].act : fig.lv[0].act;
    for (let i = 0; i < fig.lv.length; i++) { const lv = fig.lv[i]; if (!lv) continue; const on = i === fig.level || (i === fig.prev && fig.fade < 1), f = i === fig.level ? fig.fade : -fig.fade;
      for (const m of lv.meshes) { m.visible = on && !fig.hidden; m.userData.fade = fig.fade >= 1 ? 1 : (i === fig.level ? Math.max(f, 0.001) : Math.min(f, -0.001)); } }
    const sl = fig.fade < 0.5 && fig.prev >= 0 ? fig.prev : fig.level; for (const s of fig.shadows) s.visible = s.userData.level === sl && !fig.hidden;
  }
  function chooseLevels(dt) {
    const tall = renderer.domElement.height / 780, k = clamp(tall, 0.85, 1.7), kf = figs.king; order.length = 0;
    if (camera) { pm.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); frustum.setFromProjectionMatrix(pm); }
    for (const f of all) { if (f === kf) continue; if (!f.root.visible) { f.want = -1; continue; }
      const p = f.root.position; f.dist = Math.hypot(p.x - camPos.x, p.y + 1 - camPos.y, p.z - camPos.z); sphere.center.set(p.x, p.y + 1, p.z);
      if (camera && !frustum.intersectsSphere(sphere)) { f.want = -1; continue; }
      if (!f.lod) { f.want = 0; continue; } order.push(f); }
    order.sort((a, b) => a.dist - b.dist); let n0 = 0, n1 = 0, n2 = 0;
    for (const f of order) { const h = f.level, d = f.dist / k; let L = d < LOD.near * (h <= 0 ? 1.12 : 0.94) ? 0 : d < LOD.mid * (h <= 1 ? 1.1 : 0.95) ? 1 : d < LOD.far * (h <= 2 ? 1.06 : 0.96) ? 2 : 3;
      if (test.force >= 0) L = test.force;
      else { if (L === 0 && n0 >= LOD.maxNear) L = 1; if (L === 1 && n1 >= LOD.maxMid) L = 2; if (L === 2 && n2 >= LOD.maxFar) L = 3; }
      if (L === 0) n0++; else if (L === 1) n1++; else if (L === 2) n2++; f.want = L; }
    if (!crowd.mesh.material.envMap && env.out) { crowd.mesh.material.envMap = env.out; crowd.mesh.material.needsUpdate = true; }
    crowd.begin(); stats.levels[0] = 1; stats.levels[1] = stats.levels[2] = stats.levels[3] = 0; stats.culled = 0;
    for (const f of all) { if (f === kf) continue; if (f.want < 0) { if (f.level !== -1) { f.level = -1; f.prev = -1; f.fade = 1; for (const lv of f.lv) if (lv) for (const m of lv.meshes) m.visible = false; for (const s of f.shadows) s.visible = false; } stats.culled++; continue; }
      setLevel(f, f.want, dt); stats.levels[f.level]++;
      if (f.level === 3 && f.body.palette) { const p = f.root.position; crowd.add(p.x, p.y + f.feet, p.z, f.root.rotation.y, f.palette || f.body.palette, f.cyc, clamp(f.spd, 0, 1), f.body.hip / 0.92); } }
    for (const s of standins) { s.step(dt); crowd.add(s.x, s.h, s.z, s.yaw, s.pal, s.ph, s.go, s.scale); stats.levels[3]++; }
    crowd.end();
  }
  const standins = [];

  await Promise.all([load('king', sets.king, 'king', { lod: false, shadow: true }), load('chancellor', sets.court, 'chancellor', { armsOwn: true }), load('marshal', sets.court, 'marshal', { armsOwn: true }), load('clerk', sets.court, 'clerk', { armsOwn: true }), load('miller', sets.court, 'miller', { armsOwn: true, shadow: true })]);
  sets.court.setEnv(env.hall);
  for (const who of ['chancellor', 'marshal', 'clerk']) stand(figs[who], place[who].pos, place[who].look);
  const seat = { x: place.king.pos[0], y: place.king.pos[1], h: place.king.pos[2] };

  // ---- the miller: walks in from the doors and waits by the hearth ----
  const mil = figs.miller, P = place.miller.path.map((p) => new THREE.Vector3(p[0], 0, -p[1]));
  const curve = new THREE.CatmullRomCurve3(P, false, 'centripetal'), pathLen = curve.getLength();
  const walk = { s: 0, state: 'wait', t: 0, phase: 0, speed: 0 }, SPEED = 0.98;
  function setMiller(s) {
    const u = Math.min(s / pathLen, 1), p = curve.getPointAt(u), tan = curve.getTangentAt(Math.min(u, 0.999));
    mil.root.position.set(p.x, -mil.feet, p.z);
    const yaw = Math.atan2(tan.x, tan.z), endYaw = Math.atan2(0 - p.x, -1.4 - p.z), k = THREE.MathUtils.smoothstep(s, pathLen - 1.6, pathLen);
    mil.yaw0 = yaw + wrap(endYaw - yaw) * k; if (walk.state !== 'idle') mil.root.rotation.y = mil.yaw0;
  }
  function millerPose(dt) {
    const w = mil.w; w.fill(0); w[mil.i('stand')] = 1;
    if (walk.state === 'wait') { walk.t += dt; setMiller(0); if (walk.t > 1.2) { walk.state = 'walk'; walk.t = 0; } }
    else if (walk.state === 'walk') {
      const left = pathLen - walk.s, target = SPEED * THREE.MathUtils.clamp(left / 0.9, 0.0, 1) * THREE.MathUtils.clamp(walk.t / 0.6 + 0.15, 0, 1);
      walk.speed += (target - walk.speed) * Math.min(1, dt * 6); walk.t += dt; walk.s = Math.min(pathLen, walk.s + walk.speed * dt); walk.phase = (walk.phase + walk.speed * dt / STRIDE) % 1;
      setMiller(walk.s); const go = THREE.MathUtils.clamp(walk.speed / (SPEED * 0.55), 0, 1);
      walkWeights(mil, walk.phase, go);
      if (left < 0.02 && walk.speed < 0.05) { walk.state = 'idle'; walk.t = 0; }
    } else bowing(mil);
  }
  function replay(at) { walk.s = 0; walk.t = 0; walk.phase = 0; walk.speed = 0; walk.state = 'wait'; mil.lastX = NaN;
    if (at !== undefined) { walk.s = at * pathLen; walk.state = at >= 1 ? 'idle' : 'walk'; walk.t = 1; walk.speed = SPEED; walk.phase = (walk.s / STRIDE) % 1; setMiller(walk.s); mil.root.rotation.y = mil.yaw0; } }
  if (Q.has('miller')) replay(parseFloat(Q.get('miller')));

  // ---- noticing the king: heads follow him; close by, they turn to face him; the miller and the goodwife bow once as he comes up ----
  function notice(fig, K, dt, opt) {
    const T = opt.court && K.sit > 0.5 ? mil.root.position : K.pos;       // while the king sits, the court watches the petitioner
    const dx = T.x - fig.root.position.x, dz = T.z - fig.root.position.z, d = T === K.pos ? Math.hypot(dx, dz) : 99, to = Math.atan2(dx, dz);
    const wantTurn = d < opt.turn ? wrap(to - fig.yaw0) : 0; fig.turn += (THREE.MathUtils.clamp(wantTurn, -opt.max, opt.max) - fig.turn) * Math.min(1, dt * 2.2);
    fig.root.rotation.y = fig.yaw0 + fig.turn;
    const a = (d < opt.see || d === 99) ? wrap(to - fig.root.rotation.y) : (opt.rest || 0); fig.look += (THREE.MathUtils.clamp(a, -0.8, 0.8) * 0.8 - fig.look) * Math.min(1, dt * 2.0);
    if (opt.bow) { const near = d < opt.bow; if (near && !fig.near) fig.bowT = 0; fig.near = near && d < opt.bow + 1.5 ? true : d < opt.bow + 1.5 && fig.near; fig.bowT += dt;
      fig.bow = THREE.MathUtils.smoothstep(fig.bowT, 0.3, 1.2) * (1 - THREE.MathUtils.smoothstep(fig.bowT, 2.2, 3.3)); }
    return d;
  }

  // ---- per-frame ----
  const head = figs.king.bones.head, eye = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1), tiny = new THREE.Vector3(0.001, 0.001, 0.001);
  const kf = figs.king; let lastZone = '';
  const LIGHT = { hall: [1.5, 0.35], stair: [0.5, 0.12], vault: [0.0, 0.0], out: [0.55, 0.9], cot: [0.12, 0.25], solar: [0.25, 0.3], kitchen: [0.3, 0.3], chapel: [0.1, 0.45], guest: [0.15, 0.3], guard: [0.2, 0.25], marshal: [0.2, 0.3], cell: [0.0, 0.1], farm: [0.55, 0.9], barn: [0.15, 0.4] };
  const ENVOF = { stair: 'vault', cell: 'vault', guest: 'solar', marshal: 'guard', farm: 'out', barn: 'cot' }, SUNLIT = new Set(['hall', 'out', 'farm']);
  function update(dt, t, K) {
    frame++; stats.bones = 0; stats.posed = 0; if (!test.freeze) chooseLevels(dt);
    // the king: K = { pos (three), yaw, sit 0..1, speed, phase, hideHead, zone, floor }. He is always near.
    const w = kf.w; w.fill(0); const go = THREE.MathUtils.clamp(K.speed / 0.8, 0, 1) * (1 - K.sit);
    w[kf.i('sit')] = K.sit; w[kf.i('stand')] = 1 - K.sit; walkWeights(kf, K.phase, go);
    kf.root.position.set(K.pos.x, K.pos.y - kf.feet, K.pos.z); kf.root.rotation.y = K.yaw; kf.look = 0; kf.level = 0;
    pose(kf, dt, t, go > 0.3 ? 0.3 : 1, 0); head.scale.copy(K.hideHead ? tiny : one);
    kf.shadowU.uFloor.value = K.floor; for (const s of kf.shadows) s.visible = !K.hideBody; for (const m of kf.meshes) m.visible = !K.hideBody;
    kf.blob.position.set(K.pos.x, K.floor + 0.02, K.pos.z); kf.blob.visible = K.sit < 0.5;
    if (K.zone !== lastZone) { lastZone = K.zone; sets.king.setEnv(env[ENVOF[K.zone] || K.zone] || env.hall); }
    sets.king.sunOn.value += ((SUNLIT.has(K.zone) ? 1 : 0) - sets.king.sunOn.value) * Math.min(1, dt * 4);
    const L = LIGHT[K.zone] || LIGHT.hall, kk = Math.min(1, dt * 2.5); key.intensity += (L[0] - key.intensity) * kk; fill.intensity += (L[1] - fill.intensity) * kk;
    // the court
    millerPose(dt);
    notice(figs.chancellor, K, dt, { turn: 3.2, see: 30, max: 2.4, court: true }); notice(figs.marshal, K, dt, { turn: 3.2, see: 30, max: 2.4, court: true }); notice(figs.clerk, K, dt, { turn: 2.6, see: 9, max: 2.0 });
    if (walk.state === 'idle') notice(mil, K, dt, { turn: 4.5, see: 30, max: 3.0, bow: 3.0 });
    else { const dx = K.pos.x - mil.root.position.x, dz = K.pos.z - mil.root.position.z; mil.look += (THREE.MathUtils.clamp(wrap(Math.atan2(dx, dz) - mil.root.rotation.y), -0.6, 0.6) * 0.5 - mil.look) * Math.min(1, dt * 2); }
    figs.clerk.nod = 0.1 * Math.max(0, Math.sin(t * 0.21));
    for (const who of ['chancellor', 'marshal', 'clerk', 'miller']) { const f = figs[who]; if (!f.root.visible) continue; if (who !== 'miller') { f.w.fill(0); f.w[0] = 1; } pose(f, dt, t, who === 'miller' && walk.state === 'walk' ? 0.4 : 1); }
    if (mil.blob) { mil.blob.position.set(mil.root.position.x, 0.015, mil.root.position.z); mil.blob.visible = mil.root.visible && mil.level >= 0; }
    const gw = figs.goodwife;
    if (gw?.root.visible && gw.outdoors) {
      gw.w.fill(0);gw.w[gw.i('stand')]=1;
      if(gw.walking)walkWeights(gw,0,1);
      gw.post=gw.outdoors;pose(gw,dt,t,.5);
    } else if (gw && gw.root.visible) { notice(gw, K, dt, { turn: 3.5, see: 7, max: 2.6, bow: 2.6 }); gw.w.fill(0); gw.w[gw.i('stand')] = 1; bowing(gw); gw.post = stirPost; pose(gw, dt, t, 1); }
    if(gw?.blob){
      gw.blob.visible=!!gw.outdoors&&gw.root.visible&&gw.level>=0&&gw.level<3;
      if(gw.blob.visible)gw.blob.position.set(gw.root.position.x,.02,gw.root.position.z);
      if(!gw.outdoors)for(const s of gw.shadows)s.visible=false;
    }
    for (const f of extras) { if (!f.root.visible) continue; const near = Math.abs(K.pos.y - f.level0) < 1.5;
      if (f.drive) {
        // A bad animal frame must not stop the other worker or the whole scene.
        if (f.fault && t < f.retryAt) continue;
        try {
          f.w.fill(0);
          f.drive(f, dt, t, walkWeights);
          pose(f, dt, t, 0.4, (f.lean || 0) * 0.55);
          if (f.blob) { f.blob.visible = f.level >= 0 && f.level < 3; f.blob.position.set(f.root.position.x, 0.02, f.root.position.z); }
          if (f.shadowU) f.shadowU.uFloor.value = 0;
          f.fault = null;
        } catch (error) {
          if (!f.fault) {
            console.error('Worker update failed', f.key, error);
            window.kingWatch?.note(f.key + ' update failed');
          }
          f.fault = 'retry';
          f.retryAt = t + 1;
        }
        continue;
      }
      if (f.job === 'bow') { if (near) notice(f, K, dt, { turn: 3.0, see: 7, max: 2.4, bow: 2.4 }); f.w.fill(0); f.w[f.i('stand')] = 1; bowing(f); }
      else { if (near) notice(f, K, dt, { turn: f.job === 'work' ? 0 : 2.8, see: 6, max: 2.0, rest: 0 }); f.w.fill(0); f.w[Math.max(0, f.i(f.pose))] = 1; }
      if (f.key === 'cook' && !f.post) f.post = stirPost; pose(f, dt, t, f.job === 'work' ? 0.6 : 1); if (f.blob) f.blob.visible = false; if (f.shadowU) f.shadowU.uFloor.value = f.level0; }
    for (const h of hooks) h(dt, t, K);
  }
  const hooks = [];
  function kingEye() { protoWorld.call(kf.root, true); head.getWorldPosition(eye); eye.y += 0.105; return eye; }
  async function addGoodwife() { const f = await load('goodwife', sets.cot, 'goodwife', { armsOwn: true, shadow: true }); stand(f, place.goodwife.pos, place.goodwife.look); sets.cot.setEnv(env.cot); sets.cot.M.wool.color.setScalar(2.3); }       // her woad-blue kirtle is dark; lifted so it reads by firelight
  // stirring the pot: the ladle hand goes round, the body gives a little with it
  function stirPost(f, dt, t) { if (f.level > 1) return; if (f.key === 'cook') t += 1.3; stir(f, t); }
  function stir(f, t) { if (f.bow > 0.2) return; protoWorld.call(f.root, true); const right = new THREE.Vector3(1, 0, 0).applyQuaternion(f.root.quaternion), k = 1 - f.bow * 5;
    worldTwist(f.bones.upperarm_r, AX.y, 0.16 * Math.sin(t * 2.1) * k); worldTwist(f.bones.upperarm_r, right, 0.1 * Math.cos(t * 2.1) * k); worldTwist(f.bones.lowerarm_r, right, 0.14 * Math.sin(t * 2.1 + 0.8) * k); worldTwist(f.bones.spine_02, AX.y, 0.03 * Math.sin(t * 2.1) * k); }
  const circles = () => all.filter((f) => f !== kf && !f.ghost && !f.waitForGear).map((f) => [f.root.position.x, -f.root.position.z, 0.34, f.root.position.y + f.feet]);
  // the household at its work (ring 1.5). They share the bodies of people you have met: a cook at the kitchen hearth, a man-at-arms in the
  // king's colours in the guard room, the chaplain at his lectern. On the farm, two labourers: one at the plough, one at the cart.
  const extras = [];
  async function extra(who, key, set, pos, look, job, pose, envName, opt) { const f = await load(who, set, key, opt); stand(f, pos, look); f.job = job; f.pose = pose; f.level0 = pos[2] || 0; set.setEnv(env[envName] || env.hall); extras.push(f); return f; }
  async function addHousehold() {
    const a = matSet(0), b = matSet(0), c = matSet(0);
    await Promise.all([extra('goodwife', 'cook', a, [11.9, 31.3, 0], [11.9, 29.8], 'bow', 'stand', 'kitchen', { armsOwn: true }), extra('marshal', 'guard', b, [-5.9, 43.55, 0], [-4.45, 41.5], 'stand', 'stand', 'guard', { armsOwn: true }), extra('clerk', 'chaplain', c, [-13.72, 31.0, 0], [-17, 31.0], 'stand', 'stand', 'chapel', { armsOwn: true })]);
    a.M.wool.color.setRGB(1.9, 1.5, 1.2); b.M.wool.color.setScalar(1.15); c.M.wool.color.setRGB(0.95, 0.95, 1.05);
  }
  async function addFarm() {
    const P = ctx.W.farm.people, a = matSet(1), b = matSet(1);
    await Promise.all([extra('labourer', 'ploughman', a, P.ploughman.pos, P.ploughman.look, 'work', 'plough', 'out', { shadow: true }), extra('labourer', 'farmhand', b, P.farmhand.pos, P.farmhand.look, 'work', 'carry', 'out', { shadow: true })]);
    const kit=matSet(1);
    const alice=await extra('goodwife','alice',kit,[3.25,95.5,0],[3.25,96.5],'work','stand','out',{shadow:true,armsOwn:true});
    freeHands(THREE,alice);
    alice.land=true;alice.waitForGear=true;
    kit.M.wool.color.setRGB(1.58,1.24,1.05);
    b.M.wool.color.setRGB(0.8, 1.05, 0.8); for (const k of ['ploughman', 'farmhand']) figs[k].land = true;
    if (figs.farmhand.body.palette) figs.farmhand.palette = figs.farmhand.body.palette.map((c, i) => (i === 1 ? [c[0] * 0.8, c[1] * 1.05, c[2] * 0.8] : c));
    // where a thing carried in both arms sits: on the two hands (main.mjs puts the sack here)
    figs.farmhand.hold = (out) => { const f = figs.farmhand; protoWorld.call(f.root, true); f.bones.hand_l.getWorldPosition(va); f.bones.hand_r.getWorldPosition(vb); return out.copy(va).add(vb).multiplyScalar(0.5).add(vb.set(Math.sin(f.root.rotation.y) * 0.1, -0.035, Math.cos(f.root.rotation.y) * 0.1)); };
  }
  function show(indoor, land) { for (const f of all) { if (f === kf || f.ghost) continue; f.root.visible = !f.waitForGear && (f.land || f.key === 'goodwife' ? land : indoor); } }
  const api = { update, replay, kingEye, figs, walk, seat, addGoodwife, addHousehold, addFarm, show, circles, STRIDE, stats, test, LOD, crowd, standins, all, play, load, matSet, stand, walkWeights, sets, hooks, bodies, MO, sunUniforms, bowing, v3, worldTwist, worldTurn, reach, fitLeg, holder, protoWorld, pose, lit, extras };
  if (Q.has('ptest') || Q.has('crowd')) { const m = await import('./people_test.mjs'); await m.setup(api, ctx); }
  return api;
}
