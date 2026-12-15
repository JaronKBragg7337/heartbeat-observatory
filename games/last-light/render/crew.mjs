// The moving pit crew (Fable, turn 12). One real human figure with a skeleton (assets/props/crew_rig.glb, blender/build_crew_rig.py).
// Astra's game places the feet and hands us the role from service.mjs (CONTRACT.md "Pit crew clock and hand targets");
// everything here is a pure function of that role, so a late join, a pause or a replacement driver lands on the same pose.
// Body = blend of key poses from the file. Hands = two-bone arm IK onto the contact point or the tool. Tools and wheels are real objects.
export async function loadCrew({ THREE, gltf, base, figureMat, cars }) {
  const g = await gltf.loadAsync(base + 'props/crew_rig.glb');
  const rigNode = g.scene.getObjectByName('crew_rig');
  const feet = rigNode?.userData.feet ?? 0;
  const poseNames = String(rigNode?.userData.poses || 'stand,walk_a,walk_b,kneel,kneel_back,fuel,bend').split(',');
  const PI = Object.fromEntries(poseNames.map((n, i) => [n, i]));
  const names = []; g.scene.traverse(n => { if (n.isBone) names.push(n.name); });
  const NB = names.length, rest = g.scene, clip = g.animations[0];
  // every pose as plain arrays (bone order = names)
  const poses = poseNames.map(() => ({ q: new Float32Array(NB * 4), p: new Float32Array(NB * 3) }));
  names.forEach((n, i) => { const b = rest.getObjectByName(n); for (const P of poses) { b.quaternion.toArray(P.q, i * 4); b.position.toArray(P.p, i * 3); } });
  for (const tr of clip?.tracks || []) {
    const dot = tr.name.lastIndexOf('.'), i = names.indexOf(tr.name.slice(0, dot)), kind = tr.name.slice(dot + 1);
    if (i < 0 || (kind !== 'quaternion' && kind !== 'position')) continue;
    const it = tr.createInterpolant();
    poses.forEach((P, k) => { const v = it.evaluate(Math.min(k / 30, tr.times[tr.times.length - 1])); if (kind === 'quaternion') P.q.set(v, i * 4); else P.p.set(v, i * 3); });
  }
  const protoGun = g.scene.getObjectByName('prop_gun'), protoCan = g.scene.getObjectByName('prop_can');
  for (const p of [protoGun, protoCan]) p?.removeFromParent();
  const dressProp = (src, tint) => { const o = src.clone(); o.traverse(m => { if (m.isMesh) { m.material = figureMat(0xffffff); m.castShadow = true; } }); return o; };

  function make(far, tint, tint2) {
    const o = new THREE.Group(), turn = new THREE.Group(); turn.rotation.y = Math.PI; turn.position.y = -feet; o.add(turn);
    const body = rest.clone(true); turn.add(body);
    const drop = body.getObjectByName(far ? 'crew_skin' : 'crew_skin_far'); drop?.removeFromParent();
    const bones = {}; body.traverse(n => { if (n.isBone) bones[n.name] = n; });
    body.traverse(m => {
      if (!m.isSkinnedMesh) return;
      const sk = m.skeleton; m.bind(new THREE.Skeleton(sk.bones.map(b => bones[b.name]), sk.boneInverses), m.bindMatrix);
      const n = m.material.name; m.material = figureMat(n === 'tint' ? tint : n === 'tint2' ? tint2 : 0xffffff);
      m.castShadow = !far; m.receiveShadow = true; m.frustumCulled = false;
    });
    o.userData.crew = { list: names.map(n => bones[n]), b: bones, Q: new Float32Array(NB * 4), P: new Float32Array(NB * 3), props: {}, far };
    setPose(o.userData.crew, PI.stand); write(o.userData.crew);
    return o;
  }

  // ---------- pose blending ----------
  const qa = new THREE.Quaternion(), qb = new THREE.Quaternion();
  function setPose(f, i) { f.Q.set(poses[i].q); f.P.set(poses[i].p); }
  function mix(f, i, w) {
    if (w <= 0.001) return; const S = poses[i]; if (w > 0.999) { f.Q.set(S.q); f.P.set(S.p); return; }
    for (let k = 0; k < NB; k++) { qa.fromArray(f.Q, k * 4); qb.fromArray(S.q, k * 4); qa.slerp(qb, w).toArray(f.Q, k * 4); }
    for (let k = 0; k < NB * 3; k++) f.P[k] += (S.p[k] - f.P[k]) * w;
  }
  function write(f) { f.list.forEach((b, k) => { b.quaternion.fromArray(f.Q, k * 4); b.position.fromArray(f.P, k * 3); }); }

  // ---------- arm IK (world space, analytic two-bone) ----------
  const A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(), T = new THREE.Vector3(), v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), v3 = new THREE.Vector3(), ax0 = new THREE.Vector3(), ax1 = new THREE.Vector3();
  const qw = new THREE.Quaternion(), qp = new THREE.Quaternion(), dq = new THREE.Quaternion();
  const ang = (a, b) => Math.acos(Math.min(1, Math.max(-1, a.dot(b))));
  function turnWorld(bone, axis, angle) {
    if (Math.abs(angle) < 1e-5) return;
    bone.getWorldQuaternion(qw); bone.parent.getWorldQuaternion(qp); dq.setFromAxisAngle(axis, angle);
    bone.quaternion.copy(qp.invert()).multiply(dq).multiply(qw); bone.updateWorldMatrix(false, true);
  }
  function reach(f, side, target, w) {      // target: world position for the wrist
    if (w <= 0.001) return;
    const U = f.b['upperarm_' + side], L = f.b['lowerarm_' + side], Hd = f.b['hand_' + side];
    U.getWorldPosition(A); L.getWorldPosition(B); Hd.getWorldPosition(C);
    T.copy(C).lerp(target, Math.min(1, w));
    const lab = A.distanceTo(B), lcb = B.distanceTo(C), lat = Math.min(Math.max(A.distanceTo(T), 0.05), (lab + lcb) * 0.995);
    v1.subVectors(C, A).normalize(); v2.subVectors(B, A).normalize();
    const acab0 = ang(v1, v2);
    v3.subVectors(A, B).normalize(); const babc0 = ang(v3, v2.subVectors(C, B).normalize());
    const acab1 = Math.acos(Math.min(1, Math.max(-1, (lcb * lcb - lab * lab - lat * lat) / (-2 * lab * lat))));
    const babc1 = Math.acos(Math.min(1, Math.max(-1, (lat * lat - lab * lab - lcb * lcb) / (-2 * lab * lcb))));
    v2.subVectors(B, A); ax0.crossVectors(v1, v2);
    if (ax0.lengthSq() < 1e-8) ax0.set(side === 'l' ? -1 : 1, 0, 0); ax0.normalize();
    turnWorld(U, ax0, acab1 - acab0); turnWorld(L, ax0, babc1 - babc0);
    v3.subVectors(T, A).normalize(); ax1.crossVectors(v1, v3);
    if (ax1.lengthSq() > 1e-10) turnWorld(U, ax1.normalize(), ang(v1, v3));
  }

  // ---------- helpers ----------
  const sm = (a, b, x) => { x = (x - a) / (b - a); x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); };
  const V = () => new THREE.Vector3();
  const H = V(), Hc = V(), pN = V(), pO = V(), pG = V(), tL = V(), tR = V(), w0 = V(), w1 = V(), hf = V(), carry = V(), gl = V(), gr = V(), tmp = V();
  const qHub = new THREE.Quaternion(), qCarry = new THREE.Quaternion(), qI = new THREE.Quaternion(), qGun = new THREE.Quaternion(), qT = new THREE.Quaternion(), qo = new THREE.Quaternion();
  const QY90 = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI / 2);
  const E = new THREE.Euler();
  const hidden = new Map(); let frame = 0;
  function hideWheel(car, name) {
    for (const top of [car.full, car.far]) {
      const n = top?.getObjectByName(name); if (!n) continue;
      const h = hidden.get(n); if (h) { h.frame = frame; continue; }
      if (n.visible) { n.visible = false; hidden.set(n, { frame }); }
    }
  }
  function endFrame() {      // look.render() calls this: a wheel we took off comes back by itself the moment its mechanic stops asking
    for (const [n, h] of hidden) if (h.frame !== frame) { n.visible = true; hidden.delete(n); }
    frame++;
  }
  function nearestCar(o) {
    let best = null, bd = 25; o.getWorldPosition(tmp);
    for (const c of cars) { if (!c.root.visible) continue; const d = c.root.position.distanceToSquared(tmp); if (d < bd) { bd = d; best = c; } }
    return best;
  }
  function prop(o, f, key, makeIt) {
    let p = f.props[key];
    if (!p) { p = makeIt(); if (!p) return null; o.add(p); f.props[key] = p; }
    p.visible = true; return p;
  }
  const toWorld = (o, v, out) => out.copy(v).applyMatrix4(o.matrixWorld);
  function wheelProp(o, f, key, car, corner) {
    return prop(o, f, key, () => {
      const src = car?.full.getObjectByName('wheel_' + corner + '_spin'); if (!src) return null;
      const c = src.clone(true); c.visible = true; c.rotation.set(0, 0, 0); c.position.set(0, 0, 0); c.traverse(m => { m.visible = true; if (m.isMesh) m.layers.enable(0); });
      const holder = new THREE.Group(); holder.add(c); return holder;
    });
  }

  function animate(o, role) {
    const f = o.userData.crew; if (!f) return;
    for (const p of Object.values(f.props)) p.visible = false;
    o.updateMatrixWorld(true);
    const th = role.yaw, dx = role.target.x - role.x, ds = role.target.s - role.s;
    H.set(dx * Math.cos(th) + ds * Math.sin(th), role.target.y, -(-dx * Math.sin(th) + ds * Math.cos(th)));      // the contact point in the figure's own space (x right, y up, -z ahead)
    const t = role.clock - role.start, W = role.end - role.start, walking = role.phase !== 'work';
    // body: walk cycle on the way in and out, standing otherwise
    setPose(f, PI.stand);
    let bob = 0;
    if (walking) { const c = Math.sin(role.actionTime * 11.9 + (role.phase === 'walkOut' ? 2 : 0)); mix(f, c > 0 ? PI.walk_a : PI.walk_b, Math.abs(c) * 0.95); bob = 0.025 * Math.abs(c); }
    const wheelJob = role.job === 'tire' || (role.job === 'repair' && role.target.y < 0.47);
    if (wheelJob) tire(o, f, role, t, W, bob);
    else if (role.job === 'fuel') fuel(o, f, role, t, W, bob);
    else fix(o, f, role, t, W);
  }

  function tire(o, f, role, t, W, bob) {
    const std = role.job === 'tire', R = role.target.y;
    const K = std ? { loosen: .45, remove: 1.0, fit: 1.55, tighten: 2.05, rise: 2.45 } : { loosen: Math.min(.45, W * .25), remove: 1e9, fit: 1e9, tighten: 1e9, rise: Math.max(W * .85, W - .45) };
    const down = sm(0, .36, t) * (1 - sm(K.rise, K.rise + .4, t));
    mix(f, PI.kneel, down);
    if (std) mix(f, PI.kneel_back, (sm(1.0, 1.2, t) * (1 - sm(1.4, 1.62, t)) + sm(1.55, 1.68, t) * (1 - sm(1.8, 1.98, t)) * .6) * .85 * down);
    write(f); o.updateMatrixWorld(true);
    // which wheel, where its hub is
    const car = nearestCar(o);
    let corner = std ? role.id : null, hub = null;
    if (car) {
      toWorld(o, H, w0);
      if (!corner) { let bd = 1e9; for (const c of ['fl', 'fr', 'rl', 'rr']) { const n = car.full.getObjectByName('wheel_' + c); if (!n) continue; const d = n.getWorldPosition(w1).distanceToSquared(w0); if (d < bd) { bd = d; corner = c; } } }
      hub = car.full.getObjectByName('wheel_' + corner);
    }
    if (hub) { hub.getWorldPosition(w1); Hc.copy(w1); o.worldToLocal(Hc); o.getWorldQuaternion(qo); hub.getWorldQuaternion(qHub).premultiply(qo.invert()); }
    else { Hc.copy(H).z -= 0.14; qHub.identity(); }
    qCarry.copy(QY90).multiply(qHub);
    carry.set(-0.37, 0.99 + bob, -0.04); gl.set(-0.5, R, -0.36); gr.set(0.52, R, -0.3);
    f.b.hand_r.getWorldPosition(w0); hf.copy(w0); o.worldToLocal(hf);      // where the pose alone leaves the right hand
    let wL = 0, wR = 0; tL.set(0, 0, 0); tR.set(0, 0, 0);
    const addL = (p, w) => { tL.addScaledVector(p, w); wL += w; }, addR = (p, w) => { tR.addScaledVector(p, w); wR += w; };
    if (std) {
      // the fresh wheel: under the left arm on the way in, stood beside him, then onto the hub
      if (t < K.tighten) {
        const N = wheelProp(o, f, 'fresh', car, corner);
        const a = sm(.04, .4, t), b = sm(1.64, 1.99, t);
        pN.copy(carry).lerp(gl, a).lerp(Hc, b); pN.y += 0.1 * Math.sin(Math.PI * b) + 0.05 * Math.sin(Math.PI * a);
        if (N) { N.position.copy(pN); N.quaternion.copy(qCarry).slerp(qHub, sm(.04, .34, t)); }
        const hold = 1 - sm(.3, .45, t);
        addL(tmp.copy(pN).add(w1.set(0.02, -0.2 + 0.2 * a + R * 0.8 * a, -0.14 + 0.16 * a)), hold * .95);
        const grab = sm(1.52, 1.64, t);
        addL(tmp.copy(pN).add(w1.set(-0.27 * sm(1.6, 1.75, t) - 0.02, R * 0.85 * (1 - sm(1.6, 1.75, t)) + 0.14, 0.11)), grab);
        addR(tmp.copy(pN).add(w1.set(0.27, 0.14, 0.11)), grab);
      }
      // the old wheel: off the hub, set down on his right, carried away
      if (t >= K.remove) {
        const O = wheelProp(o, f, 'old', car, corner);
        const a = sm(1.0, 1.2, t), b = sm(1.18, 1.5, t), c = sm(K.rise, K.rise + .42, t);
        pO.copy(Hc); pO.z += 0.26 * a; pO.lerp(gr, b).lerp(carry, c); pO.y += 0.06 * Math.sin(Math.PI * b) + 0.12 * Math.sin(Math.PI * c);
        if (O) { O.position.copy(pO); O.quaternion.copy(qHub).slerp(qCarry, c); }
        const on = 1 - sm(1.46, 1.56, t);
        addL(tmp.copy(pO).add(w1.set(-0.27, 0.14, 0.11)), on); addR(tmp.copy(pO).add(w1.set(0.27, 0.14, 0.11)), on);
        addL(tmp.copy(pO).add(w1.set(0.03, -0.2 * c + R * 0.8 * (1 - c), -0.12 * c)), sm(K.rise - .12, K.rise + .05, t) * .95);
      }
      if (car && t >= K.remove && t < K.tighten) hideWheel(car, 'wheel_' + corner + '_spin');
      // left hand steadies the tyre while the gun runs
      addL(tmp.copy(H).add(w1.set(-0.2, R * 0.72, 0.04)), sm(.36, .5, t) * (1 - sm(.95, 1.02, t)) + sm(2.05, 2.15, t) * (1 - sm(K.rise - .08, K.rise + .05, t)));
    } else {
      // a repair at a corner: a missing wheel is carried in and held on the hub; then the gun
      if (hub && !hub.visible) {
        const N = wheelProp(o, f, 'fresh', car, corner), a = sm(.04, .4, t), b = sm(K.loosen - .2, K.loosen + .15, t);
        pN.copy(carry).lerp(gl, a).lerp(Hc, b); pN.y += 0.1 * Math.sin(Math.PI * b);
        if (N) { N.position.copy(pN); N.quaternion.copy(qCarry).slerp(qHub, sm(.04, .34, t)); }
      }
      addL(tmp.copy(H).add(w1.set(-0.2, R * 0.72, 0.04)), sm(.3, .5, t) * (1 - sm(K.rise - .05, K.rise + .1, t)));
    }
    // the wheel gun: in the right hand, on the nut (rattling), or lying by his knee while both hands carry rubber
    const gHub = std ? sm(.08, .4, t) * (1 - sm(.98, 1.1, t)) + sm(2.1, 2.24, t) * (1 - sm(K.rise - .04, K.rise + .14, t)) : sm(.1, .45, t) * (1 - sm(K.rise - .04, K.rise + .14, t));
    const gGround = std ? sm(1.0, 1.14, t) * (1 - sm(2.06, 2.2, t)) : 0, gHand = Math.max(0, 1 - gHub - gGround);
    const running = std ? (t > K.loosen && t < K.remove - .04) || (t > K.tighten + .16 && t < K.rise) : (t > K.loosen && t < K.rise);
    const gun = prop(o, f, 'gun', () => dressProp(protoGun));
    qT.setFromEuler(E.set(0, 0, -1.75)); qGun.setFromEuler(E.set(-0.75, 0, -0.3)).slerp(qT, gHub);
    qT.setFromEuler(E.set(0, 0.5, -1.57)); qGun.slerp(qT, gGround);
    pG.set(0, 0, 0).addScaledVector(H, gHub).addScaledVector(w1.set(0.36, 0.05, -0.38), gGround);
    w1.set(0.02, -0.11, 0.2).applyQuaternion(qGun);                                                  // grip, measured from the socket tip
    pG.addScaledVector(tmp.copy(hf).sub(w1), gHand);
    if (running) { pG.x += 0.004 * Math.sin(role.clock * 190); pG.y += 0.004 * Math.sin(role.clock * 233 + 1); }
    if (gun) { gun.position.copy(pG); gun.quaternion.copy(qGun); }
    addR(tmp.copy(pG).add(w1).add(w0.set(0.03, 0.0, 0.05)), gHub);
    if (wL > 0.001) reach(f, 'l', toWorld(o, tL.multiplyScalar(1 / wL), w0), Math.min(1, wL));
    if (wR > 0.001) reach(f, 'r', toWorld(o, tR.multiplyScalar(1 / wR), w0), Math.min(1, wR));
  }

  function fuel(o, f, role, t, W, bob) {
    const up = sm(-.3, .22, t) * (1 - sm(W - .12, W + .3, t));
    mix(f, PI.fuel, 0.35 + 0.65 * up); write(f); o.updateMatrixWorld(true);
    const can = prop(o, f, 'can', () => dressProp(protoCan));
    const fill = sm(.25, .9, t) * (1 - sm(W - .3, W - .05, t));
    pG.set(0, 1.0 + bob, -0.53).lerp(H, up); qGun.setFromEuler(E.set(0.5 - 0.5 * up - 0.3 * fill + 0.012 * Math.sin(role.clock * 5) * fill, 0, 0));
    if (can) { can.position.copy(pG); can.quaternion.copy(qGun); }
    reach(f, 'l', toWorld(o, tmp.set(-0.185, 0.215, 0.46).applyQuaternion(qGun).add(pG), w0), 1);
    reach(f, 'r', toWorld(o, tmp.set(0.185, 0.215, 0.46).applyQuaternion(qGun).add(pG), w0), 1);
  }

  function fix(o, f, role, t, W) {
    const k = sm(-.25, .25, t) * (1 - sm(W - .1, W + .3, t));
    mix(f, PI.bend, k); write(f); o.updateMatrixWorld(true);
    const busy = role.action === 'repair' ? 1 : 0, a = role.clock * 7;
    reach(f, 'l', toWorld(o, tmp.copy(H).add(w1.set(-0.17 + 0.03 * Math.sin(a) * busy, 0.03 * Math.cos(a) * busy, 0.07)), w0), k);
    reach(f, 'r', toWorld(o, tmp.copy(H).add(w1.set(0.17 + 0.04 * Math.sin(a * 1.3 + 1) * busy, 0.03 * Math.sin(a * 0.9) * busy, 0.07)), w0), k);
  }

  return { make, animate, endFrame, stats: { bones: NB, poses: poseNames } };
}
