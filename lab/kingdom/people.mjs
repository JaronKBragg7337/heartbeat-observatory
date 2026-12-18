// The people: the king (you), the Chancellor (Claude), the Marshal (Astra), a clerk with the receipt, the miller, and a goodwife
// in the cottage down the lane. Each is a real human figure (MakeHuman base, our own clothes) with a skeleton and a few poses baked
// as one animation; here the poses are blended, breathing and small head movements are added, and they notice the king.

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

const BROWS = { king: 'eyebrow006', chancellor: 'eyebrow003', marshal: 'eyebrow001', clerk: 'eyebrow002', miller: 'eyebrow001', goodwife: 'eyebrow002', labourer: 'eyebrow001' };
const HAIR_TINT = { king: [0.62, 0.5, 0.42], clerk: [1, 1, 1], miller: [0.75, 0.74, 0.74] };
const STRIDE = 1.19;

export async function makePeople(ctx) {
  const { THREE, groups, U, DIR, tex, glbOnce, A, Q, env } = ctx;
  const place = await (await fetch(A + 'people/people.json')).json();
  const sunCol = { value: new THREE.Color().setRGB(5.2, 3.6, 2.1) };
  const sunUniforms = { uSunDir: { value: DIR }, uSunCol: sunCol };
  const nor = (f) => tex(f, { srgb: false });
  function lit(m, sunOn) {
    m.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, sunUniforms, { uSunOn: sunOn });
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWpos;').replace('#include <project_vertex>', '#include <project_vertex>\nvWpos = (modelMatrix * vec4(transformed, 1.0)).xyz;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWpos; uniform vec3 uSunCol; uniform float uSunOn;\n' + SUN_GLSL)
        .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
          { float sm = sunMask(vWpos) * uSunOn; vec3 Lv = normalize((viewMatrix * vec4(-uSunDir, 0.0)).xyz);
            float nl = dot(normal, Lv); float wrap = clamp((nl + 0.25) / 1.25, 0.0, 1.0);
            reflectedLight.directDiffuse += sm * uSunCol * wrap * material.diffuseColor * RECIPROCAL_PI; }`);
    };
    return m;
  }
  // one set of materials per group of people that share a place (so each can carry that place's reflections)
  function matSet(sun = 1) {
    const sunOn = { value: sun }; const all = [], S = (o) => { const m = lit(new THREE.MeshStandardMaterial(o), sunOn); all.push(m); return m; };
    const cloth = (file, norFile, rough) => S({ map: tex(file), normalMap: norFile ? nor(norFile) : null, roughness: rough, metalness: 0, vertexColors: true, envMapIntensity: 1.0 });
    const M = {
      wool: cloth('tex/rough_linen.webp', 'tex/rough_linen_nor.webp', 0.96), linen: cloth('tex/rough_linen.webp', 'tex/rough_linen_nor.webp', 0.9),
      velvet: cloth('tex/velour_velvet.webp', 'tex/velour_velvet_nor.webp', 0.82), fur: cloth('tex/curly_teddy_natural.webp', 'tex/curly_teddy_natural_nor.webp', 1.0),
      leather: cloth('tex/brown_leather.webp', 'tex/brown_leather_nor.webp', 0.58),
      mail: S({ map: tex('tex/mail_diff.jpg'), normalMap: nor('tex/mail_nor.jpg'), roughness: 0.42, metalness: 0.9, vertexColors: true, envMapIntensity: 1.6 }),
      gold: S({ roughness: 0.3, metalness: 1.0, vertexColors: true, envMapIntensity: 2.2 }), steel: S({ roughness: 0.3, metalness: 1.0, vertexColors: true, envMapIntensity: 1.8 }),
      parchment: S({ roughness: 0.9, metalness: 0, vertexColors: true, side: THREE.DoubleSide }), wax: S({ roughness: 0.5, metalness: 0, vertexColors: true }),
      eyes: S({ map: tex('people/eyes.webp', { repeat: false }), roughness: 0.12, metalness: 0, envMapIntensity: 1.4 }),
    };
    M.leather.normalScale = new THREE.Vector2(0.6, 0.6); M.wool.normalScale = new THREE.Vector2(0.8, 0.8);
    const skin = {};
    const get = (name, who) => {
      const n = name.split('.')[0];
      if (n.startsWith('skin_')) return (skin[n] = skin[n] || S({ map: tex('people/' + n + '.webp', { repeat: false }), roughness: 0.6, metalness: 0, envMapIntensity: 1.0, vertexColors: true }));
      if (n === 'brows') return S({ map: tex('people/brows_' + BROWS[who] + '.webp', { repeat: false }), transparent: true, alphaTest: 0.08, depthWrite: false, roughness: 0.8 });
      if (n.startsWith('hair_')) { const m = S({ map: tex('people/' + n + (who === 'chancellor' ? '_grey' : '') + '.webp', { repeat: false }), alphaTest: 0.32, side: THREE.DoubleSide, roughness: 0.72, metalness: 0, vertexColors: true }); const t = HAIR_TINT[who] || [1, 1, 1]; m.color.setRGB(t[0], t[1], t[2]); return m; }
      return M[n] || M.wool;
    };
    return { get, M, sunOn, setEnv: (e) => { for (const m of all) if (m.envMap !== e) { m.envMap = e; m.needsUpdate = true; } } };
  }
  const sets = { court: matSet(), king: matSet(), cot: matSet() };

  const figs = {}, holder = new THREE.Group(); groups.world.add(holder);
  const key = new THREE.DirectionalLight(0xffe2bd, 1.5); key.position.set(6, 5.5, -2.5); holder.add(key); holder.add(key.target); key.target.position.set(0, 1.2, -6);
  const fill = new THREE.DirectionalLight(0x9fb4d8, 0.35); fill.position.set(-6, 4, 2); holder.add(fill); holder.add(fill.target); fill.target.position.set(0, 1.2, -6);
  const v3 = (x, y, z = 0) => new THREE.Vector3(x, z, -y);       // Blender metres -> three.js
  async function load(who, set, key = who) {
    const g = await glbOnce('people/' + who + '.glb'); const root = new THREE.Group(); root.add(g.scene); holder.add(root);
    const bones = {}, meshes = []; let feet = 0, poseNames = null;
    g.scene.traverse((o) => {
      if (o.isBone) bones[o.name] = o;
      if (o.userData && o.userData.feet !== undefined) feet = o.userData.feet;
      if (o.userData && o.userData.poses) poseNames = o.userData.poses.split(',');
      if (o.isSkinnedMesh) { o.material = set.get(o.material.name, who); o.frustumCulled = false; meshes.push(o); if (o.material.transparent) o.renderOrder = 2; }
    });
    const clip = g.animations[0], poses = [], n = poseNames ? poseNames.length : 1;
    for (let f = 0; f < n; f++) poses.push({});
    for (const tr of clip.tracks) {
      const dot = tr.name.lastIndexOf('.'), bn = tr.name.slice(0, dot), prop = tr.name.slice(dot + 1), sz = prop === 'quaternion' ? 4 : 3; if (!bones[bn] || prop === 'scale') continue;
      for (let f = 0; f < n; f++) { const k = Math.min(f, tr.times.length - 1); (poses[f][bn] = poses[f][bn] || {})[prop] = Array.from(tr.values.slice(k * sz, k * sz + sz)); }
    }
    const fig = { who, root, bones, meshes, poses, names: poseNames || ['stand'], feet, w: new Float32Array(n), t0: Math.random() * 50, look: 0, nod: 0, yaw0: 0, turn: 0, bow: 0, bowT: 9, near: false };
    fig.i = (name) => fig.names.indexOf(name); fig.w[0] = 1; fig.key = key; figs[key] = fig; addShadow(fig); return fig;
  }
  function stand(fig, pos, look) {
    fig.root.position.copy(v3(pos[0], pos[1], pos[2] || 0)); fig.root.position.y -= fig.feet;
    fig.yaw0 = Math.atan2(look[0] - pos[0], -(look[1] - pos[1])); fig.root.rotation.y = fig.yaw0;
  }

  // ---- pose blending ----
  const qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), qw = new THREE.Quaternion(), qd = new THREE.Quaternion(), va = new THREE.Vector3(), AX = { y: new THREE.Vector3(0, 1, 0) };
  function applyPose(fig) {
    const w = fig.w; let first = -1, total = 0;
    for (let i = 0; i < w.length; i++) if (w[i] > 1e-4) { total += w[i]; if (first < 0) first = i; }
    for (const bn in fig.poses[first]) {
      const b = fig.bones[bn]; let acc = 0; qa.set(0, 0, 0, 1); va.set(0, 0, 0);
      for (let i = 0; i < w.length; i++) {
        if (w[i] <= 1e-4) continue; const p = fig.poses[i][bn]; if (!p) continue; const k = w[i] / total;
        if (p.quaternion) { qb.fromArray(p.quaternion); if (acc === 0) qa.copy(qb); else qa.slerp(qb, k / (acc + k)); }
        if (p.position) va.x += p.position[0] * k, va.y += p.position[1] * k, va.z += p.position[2] * k;
        acc += k;
      }
      b.quaternion.copy(qa); if (fig.poses[first][bn].position) b.position.copy(va);
    }
  }
  function worldTwist(bone, axis, ang) {
    if (!bone || Math.abs(ang) < 1e-5) return; bone.getWorldQuaternion(qw); qd.setFromAxisAngle(axis, ang);
    bone.quaternion.multiply(qb.copy(qw).invert().multiply(qd).multiply(qw));
  }
  const noise = (t, s) => Math.sin(t * 0.31 + s) * 0.5 + Math.sin(t * 0.173 + s * 2.3) * 0.33 + Math.sin(t * 0.071 + s * 5.1) * 0.17;
  function alive(fig, t, amt = 1, lean = 0) {
    const b = fig.bones, tt = t + fig.t0; fig.root.updateMatrixWorld(true);
    const right = va.set(1, 0, 0).applyQuaternion(fig.root.quaternion).clone();
    const br = Math.sin(tt * 1.35) * 0.012 * amt;
    worldTwist(b.spine_02, right, -br + lean); worldTwist(b.spine_03, right, -br * 0.8); worldTwist(b.neck_01, right, br * 1.2 - lean * 0.6);
    worldTwist(b.spine_01, AX.y, noise(tt, 1.7) * 0.02 * amt);
    const fwd = right.clone().cross(AX.y).negate();
    worldTwist(b.spine_01, fwd, noise(tt * 0.8, 4.1) * 0.012 * amt);
    worldTwist(b.head, AX.y, fig.look + noise(tt, 0.4) * 0.07 * amt); worldTwist(b.head, right, fig.nod + noise(tt * 1.3, 2.9) * 0.03 * amt);
  }
  const wrap = (a) => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };
  function walkWeights(fig, phase, go, names = ['walk_a', 'pass_a', 'walk_b', 'pass_b']) {
    const w = fig.w, keys = names.map((n) => fig.i(n)), f = phase * 4, i0 = Math.floor(f) % 4, k = f - Math.floor(f);
    w[keys[i0]] += (1 - k) * go; w[keys[(i0 + 1) % 4]] += k * go;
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
    if (fig.key !== 'king' && fig.key !== 'miller' && fig.who !== 'labourer') return;       // the others stand still: their shadows are baked into the floor
    for (const m of fig.meshes) { if (m.material.transparent) continue; const s = new THREE.SkinnedMesh(m.geometry, mat); s.bind(m.skeleton, m.bindMatrix); s.frustumCulled = false; s.renderOrder = 1; m.parent.add(s); fig.shadows.push(s); }
    fig.blob = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.8).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, opacity: 0.5, color: 0x000000 }));
    fig.blob.renderOrder = 1; holder.add(fig.blob);
  }

  await Promise.all(['king', 'chancellor', 'marshal', 'clerk', 'miller'].map((w) => load(w, w === 'king' ? sets.king : sets.court)));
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
    const w = mil.w; w.fill(0);
    if (walk.state === 'wait') { walk.t += dt; setMiller(0); w[mil.i('stand')] = 1; if (walk.t > 1.2) { walk.state = 'walk'; walk.t = 0; } }
    else if (walk.state === 'walk') {
      const left = pathLen - walk.s, target = SPEED * THREE.MathUtils.clamp(left / 0.9, 0.0, 1) * THREE.MathUtils.clamp(walk.t / 0.6 + 0.15, 0, 1);
      walk.speed += (target - walk.speed) * Math.min(1, dt * 6); walk.t += dt; walk.s = Math.min(pathLen, walk.s + walk.speed * dt); walk.phase = (walk.phase + walk.speed * dt / STRIDE) % 1;
      setMiller(walk.s); const go = THREE.MathUtils.clamp(walk.speed / (SPEED * 0.55), 0, 1);
      walkWeights(mil, walk.phase, go); w[mil.i('stand')] += 1 - go;
      if (left < 0.02 && walk.speed < 0.05) { walk.state = 'idle'; walk.t = 0; }
    } else { w[mil.i('bow')] = mil.bow; w[mil.i('stand')] = 1 - mil.bow; }
  }
  function replay(at) { walk.s = 0; walk.t = 0; walk.phase = 0; walk.speed = 0; walk.state = 'wait';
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
    // the king: K = { pos (three), yaw, sit 0..1, speed, phase, hideHead, zone, floor }
    const w = kf.w; w.fill(0); const go = THREE.MathUtils.clamp(K.speed / 0.8, 0, 1) * (1 - K.sit);
    w[kf.i('sit')] = K.sit; w[kf.i('stand')] = (1 - K.sit) * (1 - go); walkWeights(kf, K.phase, go);
    kf.root.position.set(K.pos.x, K.pos.y - kf.feet, K.pos.z); kf.root.rotation.y = K.yaw; kf.look = 0;
    applyPose(kf); alive(kf, t, go > 0.3 ? 0.3 : 1, K.speed > 2 ? 0.13 : 0); head.scale.copy(K.hideHead ? tiny : one);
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
    for (const who of ['chancellor', 'marshal', 'clerk', 'miller']) { const f = figs[who]; if (who !== 'miller') { f.w.fill(0); f.w[0] = 1; } applyPose(f); alive(f, t, who === 'miller' && walk.state === 'walk' ? 0.4 : 1); }
    mil.blob.position.set(mil.root.position.x, 0.015, mil.root.position.z);
    const gw = figs.goodwife;
    if (gw) { notice(gw, K, dt, { turn: 3.5, see: 7, max: 2.6, bow: 2.6 }); gw.w.fill(0); gw.w[gw.i('bow')] = gw.bow; gw.w[gw.i('stand')] = 1 - gw.bow; applyPose(gw); stir(gw, t); alive(gw, t, 1); }
    for (const f of extras) { if (!f.root.visible) continue; const near = Math.abs(K.pos.y - f.level) < 1.5;
      if (f.drive) { f.w.fill(0); f.drive(f, dt, t, walkWeights); applyPose(f); alive(f, t, 0.4, (f.lean || 0) * 0.55); if (f.blob) { f.blob.visible = true; f.blob.position.set(f.root.position.x, 0.02, f.root.position.z); } if (f.shadowU) f.shadowU.uFloor.value = 0; continue; }
      if (f.job === 'bow') { if (near) notice(f, K, dt, { turn: 3.0, see: 7, max: 2.4, bow: 2.4 }); f.w.fill(0); f.w[f.i('bow')] = f.bow; f.w[f.i('stand')] = 1 - f.bow; }
      else { if (near) notice(f, K, dt, { turn: f.job === 'work' ? 0 : 2.8, see: 6, max: 2.0, rest: 0 }); f.w.fill(0); f.w[Math.max(0, f.i(f.pose))] = 1; }
      applyPose(f); if (f.key === 'cook') stir(f, t + 1.3); alive(f, t, f.job === 'work' ? 0.6 : 1); if (f.blob) f.blob.visible = false; if (f.shadowU) f.shadowU.uFloor.value = f.level; }
  }
  function kingEye() { kf.root.updateMatrixWorld(true); head.getWorldPosition(eye); eye.y += 0.105; return eye; }
  async function addGoodwife() { const f = await load('goodwife', sets.cot); stand(f, place.goodwife.pos, place.goodwife.look); sets.cot.setEnv(env.cot); sets.cot.M.wool.color.setScalar(2.3); }       // her woad-blue kirtle is dark; lifted so it reads by firelight
  // stirring the pot: the ladle hand goes round, the body gives a little with it
  function stir(f, t) { if (f.bow > 0.2) return; f.root.updateMatrixWorld(true); const right = new THREE.Vector3(1, 0, 0).applyQuaternion(f.root.quaternion), k = 1 - f.bow * 5;
    worldTwist(f.bones.upperarm_r, AX.y, 0.16 * Math.sin(t * 2.1) * k); worldTwist(f.bones.upperarm_r, right, 0.1 * Math.cos(t * 2.1) * k); worldTwist(f.bones.lowerarm_r, right, 0.14 * Math.sin(t * 2.1 + 0.8) * k); worldTwist(f.bones.spine_02, AX.y, 0.03 * Math.sin(t * 2.1) * k); }
  const circles = () => Object.keys(figs).filter((w) => w !== 'king').map((w) => [figs[w].root.position.x, -figs[w].root.position.z, 0.34, figs[w].root.position.y + figs[w].feet]);
  // the household at its work (ring 1.5). They share the bodies of people you have met: a cook at the kitchen hearth, a man-at-arms in the
  // king's colours in the guard room, the chaplain at his lectern. On the farm, two labourers: one at the plough, one at the cart.
  const extras = [];
  async function extra(who, key, set, pos, look, job, pose, envName) { const f = await load(who, set, key); stand(f, pos, look); f.job = job; f.pose = pose; f.level = pos[2] || 0; set.setEnv(env[envName] || env.hall); extras.push(f); return f; }
  async function addHousehold() {
    const a = matSet(0), b = matSet(0), c = matSet(0);
    await Promise.all([extra('goodwife', 'cook', a, [11.9, 31.3, 0], [11.9, 29.8], 'bow', 'stand', 'kitchen'), extra('marshal', 'guard', b, [-5.9, 43.55, 0], [-4.45, 41.5], 'stand', 'stand', 'guard'), extra('clerk', 'chaplain', c, [-13.72, 31.0, 0], [-17, 31.0], 'stand', 'stand', 'chapel')]);
    a.M.wool.color.setRGB(1.9, 1.5, 1.2); b.M.wool.color.setScalar(1.15); c.M.wool.color.setRGB(0.95, 0.95, 1.05);
  }
  async function addFarm() {
    const P = ctx.W.farm.people, a = matSet(1), b = matSet(1);
    await Promise.all([extra('labourer', 'ploughman', a, P.ploughman.pos, P.ploughman.look, 'work', 'plough', 'out'), extra('labourer', 'farmhand', b, P.farmhand.pos, P.farmhand.look, 'work', 'carry', 'out')]);
    b.M.wool.color.setRGB(0.8, 1.05, 0.8); for (const k of ['ploughman', 'farmhand']) figs[k].land = true;
  }
  function show(indoor, land) { for (const k in figs) { const f = figs[k]; if (k === 'king') continue; f.root.visible = f.land || k === 'goodwife' ? land : indoor; } }
  return { update, replay, kingEye, figs, walk, seat, addGoodwife, addHousehold, addFarm, show, circles, STRIDE };
}
