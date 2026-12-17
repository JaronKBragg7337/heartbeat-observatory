// The people of the first hearing: the king, the Chancellor (Claude), the Marshal (Astra), a clerk with the receipt and the miller.
// Each is a real human figure (MakeHuman base, our own clothes) with a skeleton and a few poses baked as one animation;
// here the poses are blended, breathing and small head movements are added, and the miller walks in from the doors.

// Sun through the west windows: 1 where a point in the hall is in a shaft, 0 in shade. Shared by people, dust and shadow.
export const SUN_GLSL = `uniform vec3 uSunDir;
float sunMask(vec3 p){
  float t = (p.x - XW) / uSunDir.x; vec3 q = p - uSunDir * t;
  float yb = -q.z; float k = floor(yb / 4.0); if (k < 0.0 || k > 6.0) return 0.0;
  float a = abs(yb - (k * 4.0 + 2.0)); float h = q.y;
  float top = WSPRING + sqrt(max(WO * WO - (a + WO * 0.5) * (a + WO * 0.5), 0.0));
  float m = smoothstep(WO * 0.5, WO * 0.5 - 0.07, a) * smoothstep(WSILL - 0.02, WSILL + 0.07, h) * smoothstep(top, top - 0.07, h);
  m *= mix(1.0, smoothstep(0.05, 0.10, a), step(h, WSPRING + 0.2));
  return m; }`.replace(/XW/g, '6.5').replace(/WSPRING/g, '6.6').replace(/WSILL/g, '3.4').replace(/WO/g, '1.8');

const BROWS = { king: 'eyebrow006', chancellor: 'eyebrow003', marshal: 'eyebrow001', clerk: 'eyebrow002', miller: 'eyebrow001' };
const HAIR_TINT = { king: [0.62, 0.5, 0.42], clerk: [1, 1, 1], miller: [0.75, 0.74, 0.74] };

export async function makePeople(ctx) {
  const { THREE, groups, U, DIR, tex, glb, A, Q } = ctx;
  const place = await (await fetch(A + 'people/people.json')).json();
  const sunCol = { value: new THREE.Color().setRGB(5.2, 3.6, 2.1) };
  const sunUniforms = { uSunDir: { value: DIR }, uSunCol: sunCol };
  const nor = (f) => { const t = tex(f, { srgb: false }); return t; };
  function lit(m, { rim = 0.0 } = {}) {
    m.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, sunUniforms);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWpos;').replace('#include <project_vertex>', '#include <project_vertex>\nvWpos = (modelMatrix * vec4(transformed, 1.0)).xyz;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWpos; uniform vec3 uSunCol;\n' + SUN_GLSL)
        .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
          { float sm = sunMask(vWpos); vec3 Lv = normalize((viewMatrix * vec4(-uSunDir, 0.0)).xyz);
            float nl = dot(normal, Lv); float wrap = clamp((nl + 0.25) / 1.25, 0.0, 1.0);
            reflectedLight.directDiffuse += sm * uSunCol * wrap * material.diffuseColor * RECIPROCAL_PI; }`);
    };
    return m;
  }
  const S = (o) => lit(new THREE.MeshStandardMaterial(o));
  const cloth = (file, norFile, rough, rep = 1) => S({ map: tex(file), normalMap: norFile ? nor(norFile) : null, roughness: rough, metalness: 0, vertexColors: true, envMapIntensity: 1.0 });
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
  const skinMat = {}, hairMat = {};
  function matFor(name, who) {
    const n = name.split('.')[0];
    if (n.startsWith('skin_')) return (skinMat[n] = skinMat[n] || S({ map: tex('people/' + n + '.webp', { repeat: false }), roughness: 0.6, metalness: 0, envMapIntensity: 1.0, vertexColors: true }));
    if (n === 'brows') return S({ map: tex('people/brows_' + BROWS[who] + '.webp', { repeat: false }), transparent: true, alphaTest: 0.08, depthWrite: false, roughness: 0.8 });
    if (n.startsWith('hair_')) { const m = S({ map: tex('people/' + n + (who === 'chancellor' ? '_grey' : '') + '.webp', { repeat: false }), alphaTest: 0.32, side: THREE.DoubleSide, roughness: 0.72, metalness: 0, vertexColors: true }); const t = HAIR_TINT[who] || [1, 1, 1]; m.color.setRGB(t[0], t[1], t[2]); return m; }
    return M[n] || M.wool;
  }

  const figs = {}, holder = new THREE.Group(); groups.hall.add(holder);
  // the hall's main light on the people: the glow of the west windows (the baked rooms do not use it)
  const key = new THREE.DirectionalLight(0xffe2bd, 1.5); key.position.set(6, 5.5, -2.5); holder.add(key); holder.add(key.target); key.target.position.set(0, 1.2, -6);
  const fill = new THREE.DirectionalLight(0x9fb4d8, 0.35); fill.position.set(-6, 4, 2); holder.add(fill); holder.add(fill.target); fill.target.position.set(0, 1.2, -6);
  const v3 = (x, y, z = 0) => new THREE.Vector3(x, z, -y);       // Blender hall metres -> three.js
  async function load(who) {
    const g = await glb('people/' + who + '.glb'); const root = new THREE.Group(); root.add(g.scene); holder.add(root);
    const bones = {}, meshes = []; let feet = 0;
    g.scene.traverse((o) => {
      if (o.isBone) bones[o.name] = o;
      if (o.userData && o.userData.feet !== undefined) feet = o.userData.feet;
      if (o.isSkinnedMesh) { o.material = matFor(o.material.name, who); o.frustumCulled = false; meshes.push(o); if (o.material.transparent) o.renderOrder = 2; }
    });
    // poses: one per frame of the 'poses' clip
    const clip = g.animations[0], poses = [], names = [];
    let poseNames = null; g.scene.traverse((o) => { if (o.userData && o.userData.poses) poseNames = o.userData.poses.split(','); });
    const n = poseNames ? poseNames.length : 1;
    for (let f = 0; f < n; f++) poses.push({});
    for (const tr of clip.tracks) {
      const dot = tr.name.lastIndexOf('.'), bn = tr.name.slice(0, dot), prop = tr.name.slice(dot + 1), sz = prop === 'quaternion' ? 4 : 3; if (!bones[bn] || prop === 'scale') continue;
      for (let f = 0; f < n; f++) { const k = Math.min(f, tr.times.length - 1); (poses[f][bn] = poses[f][bn] || {})[prop] = Array.from(tr.values.slice(k * sz, k * sz + sz)); }
    }
    const fig = { who, root, bones, meshes, poses, names: poseNames || ['stand'], feet, w: new Float32Array(n), t0: Math.random() * 50, look: 0, nod: 0 };
    fig.w[0] = 1; figs[who] = fig; return fig;
  }
  await Promise.all(Object.keys(BROWS).map(load));

  // ---- placing ----
  function stand(fig, pos, look) {
    fig.root.position.copy(v3(pos[0], pos[1], pos[2] || 0)); fig.root.position.y -= fig.feet;
    const fx = look[0] - pos[0], fy = look[1] - pos[1]; fig.root.rotation.y = Math.atan2(fx, -fy);
  }
  for (const who of ['king', 'chancellor', 'marshal', 'clerk']) stand(figs[who], place[who].pos, place[who].look);

  // ---- pose blending ----
  const qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), qw = new THREE.Quaternion(), qd = new THREE.Quaternion(), va = new THREE.Vector3(), AX = { x: new THREE.Vector3(1, 0, 0), y: new THREE.Vector3(0, 1, 0), z: new THREE.Vector3(0, 0, 1) };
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
  function worldTwist(bone, axis, ang) {        // turn a bone about a world axis, keeping its place in the chain
    if (Math.abs(ang) < 1e-5) return; bone.getWorldQuaternion(qw); qd.setFromAxisAngle(axis, ang);
    bone.quaternion.multiply(qb.copy(qw).invert().multiply(qd).multiply(qw));
  }
  const noise = (t, s) => Math.sin(t * 0.31 + s) * 0.5 + Math.sin(t * 0.173 + s * 2.3) * 0.33 + Math.sin(t * 0.071 + s * 5.1) * 0.17;
  function alive(fig, t, amt = 1) {
    const b = fig.bones, tt = t + fig.t0; fig.root.updateMatrixWorld(true);
    const right = va.set(1, 0, 0).applyQuaternion(fig.root.quaternion).clone();
    const br = Math.sin(tt * 1.35) * 0.012 * amt;       // breath
    worldTwist(b.spine_02, right, -br); worldTwist(b.spine_03, right, -br * 0.8); worldTwist(b.neck_01, right, br * 1.2);
    if (b.clavicle_l) { worldTwist(b.clavicle_l, AX.y, 0); }
    worldTwist(b.spine_01, AX.y, noise(tt, 1.7) * 0.02 * amt);
    const fwd = right.clone().cross(AX.y).negate();
    worldTwist(b.spine_01, fwd, noise(tt * 0.8, 4.1) * 0.012 * amt);
    worldTwist(b.head, AX.y, fig.look + noise(tt, 0.4) * 0.07 * amt); worldTwist(b.head, right, fig.nod + noise(tt * 1.3, 2.9) * 0.03 * amt);
  }

  // ---- the miller's walk ----
  const mil = figs.miller, P = place.miller.path.map((p) => new THREE.Vector3(p[0], 0, -p[1]));
  const curve = new THREE.CatmullRomCurve3(P, false, 'centripetal'); const pathLen = curve.getLength();
  const idx = (n) => mil.names.indexOf(n);
  const walk = { s: 0, state: 'wait', t: 0, phase: 0, speed: 0, blend: 0 };
  const STRIDE = 1.19, SPEED = 0.98;
  function setMiller(s) {
    const u = Math.min(s / pathLen, 1), p = curve.getPointAt(u), tan = curve.getTangentAt(Math.min(u, 0.999));
    mil.root.position.set(p.x, -mil.feet, p.z);
    let yaw = Math.atan2(tan.x, tan.z); const endYaw = Math.atan2(0 - p.x, -1.4 - p.z); const k = THREE.MathUtils.smoothstep(s, pathLen - 1.6, pathLen);
    let d = endYaw - yaw; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; mil.root.rotation.y = yaw + d * k;
  }
  function millerPose(dt, t) {
    const w = mil.w; w.fill(0);
    if (walk.state === 'wait') { walk.t += dt; setMiller(0); w[idx('stand')] = 1; if (walk.t > 1.2) { walk.state = 'walk'; walk.t = 0; } }
    else if (walk.state === 'walk') {
      const left = pathLen - walk.s; const target = SPEED * THREE.MathUtils.clamp(left / 0.9, 0.0, 1) * THREE.MathUtils.clamp(walk.t / 0.6 + 0.15, 0, 1);
      walk.speed += (target - walk.speed) * Math.min(1, dt * 6); walk.t += dt; walk.s = Math.min(pathLen, walk.s + walk.speed * dt); walk.phase = (walk.phase + walk.speed * dt / STRIDE) % 1;
      setMiller(walk.s);
      const keys = [idx('walk_a'), idx('pass_a'), idx('walk_b'), idx('pass_b')]; const f = walk.phase * 4, i0 = Math.floor(f) % 4, k = f - Math.floor(f);
      const go = THREE.MathUtils.clamp(walk.speed / (SPEED * 0.55), 0, 1);
      w[keys[i0]] += (1 - k) * go; w[keys[(i0 + 1) % 4]] += k * go; w[idx('stand')] += 1 - go;
      if (left < 0.02 && walk.speed < 0.05) { walk.state = 'bow'; walk.t = 0; }
    } else if (walk.state === 'bow') {
      walk.t += dt; setMiller(pathLen); const a = THREE.MathUtils.smoothstep(walk.t, 0.5, 1.5) * (1 - THREE.MathUtils.smoothstep(walk.t, 2.6, 3.8));
      w[idx('bow')] = a; w[idx('stand')] = 1 - a; if (walk.t > 4) { walk.state = 'idle'; walk.t = 0; }
    } else { setMiller(pathLen); w[idx('stand')] = 1; walk.t += dt; }
  }
  function replay(at) { walk.s = 0; walk.t = 0; walk.phase = 0; walk.speed = 0; walk.state = 'wait';
    if (at !== undefined) { walk.s = at * pathLen; walk.state = at >= 1 ? 'idle' : 'walk'; walk.t = 1; walk.speed = SPEED; walk.phase = (walk.s / STRIDE) % 1; } }

  // ---- the miller's shadow on the sunlit floor (flattened along the sun; drawn once per pixel) ----
  const shadowMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uSunDir: { value: DIR } },
    stencilWrite: true, stencilFunc: THREE.NotEqualStencilFunc, stencilRef: 1, stencilZPass: THREE.ReplaceStencilOp, stencilFail: THREE.KeepStencilOp, stencilZFail: THREE.KeepStencilOp,
    polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
    vertexShader: `#include <common>
      #include <skinning_pars_vertex>
      uniform vec3 uSunDir; varying vec3 vP;
      void main(){
        #include <skinbase_vertex>
        #include <begin_vertex>
        #include <skinning_vertex>
        vec4 w = modelMatrix * vec4(transformed, 1.0); float t = (w.y - 0.012) / -uSunDir.y; w.xyz += uSunDir * t; vP = w.xyz;
        gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `varying vec3 vP; ${SUN_GLSL}
      void main(){ float m = sunMask(vP + vec3(0.0, 0.02, 0.0)); if (m < 0.02) discard; gl_FragColor = vec4(0.03, 0.02, 0.015, 0.78 * m); }` });
  for (const m of mil.meshes) {
    if (m.material.transparent) continue;
    const s = new THREE.SkinnedMesh(m.geometry, shadowMat); s.bind(m.skeleton, m.bindMatrix); s.frustumCulled = false; s.renderOrder = 1; m.parent.add(s);
  }
  // soft contact shade under his feet for when he is out of the sun
  const blob = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.8).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: tex('tex/blob.png', { repeat: false }), transparent: true, depthWrite: false, opacity: 0.5, color: 0x000000 }));
  blob.renderOrder = 1; holder.add(blob);

  // ---- per-frame ----
  const head = figs.king.bones.head, eye = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1), tiny = new THREE.Vector3(0.001, 0.001, 0.001);
  let first = true, hideHead = true;
  figs.chancellor.look = 0.0; figs.marshal.look = 0.0; figs.clerk.nod = 0.0;
  if (Q.has('miller')) replay(parseFloat(Q.get('miller')));
  function update(dt, t, camera) {
    if (!holder.parent.visible && !first) return; first = false;
    millerPose(dt, t);
    for (const who in figs) { const f = figs[who]; applyPose(f); alive(f, t, who === 'miller' && walk.state === 'walk' ? 0.4 : 1); }
    // the court watches the petitioner come up the hall
    const mp = mil.root.position;
    for (const who of ['chancellor', 'marshal']) { const f = figs[who]; const dx = mp.x - f.root.position.x, dz = mp.z - f.root.position.z; let a = Math.atan2(dx, dz) - f.root.rotation.y; while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; f.look += (THREE.MathUtils.clamp(a, -0.7, 0.7) * 0.75 - f.look) * Math.min(1, dt * 1.2); }
    figs.clerk.nod = 0.1 * Math.max(0, Math.sin(t * 0.21));
    head.scale.copy(hideHead ? tiny : one);
    blob.position.set(mp.x, 0.015, mp.z);
  }
  function setView(room, mode) { hideHead = room === 'hall' && mode === 'seat'; sunCol.value.setRGB(5.2, 3.6, 2.1); }
  function kingEye() { const f = figs.king; applyPose(f); f.root.updateMatrixWorld(true); head.getWorldPosition(eye); eye.y += 0.105; eye.z -= 0.10; return eye.clone(); }
  return { update, setView, replay, kingEye, figs, walk };
}
