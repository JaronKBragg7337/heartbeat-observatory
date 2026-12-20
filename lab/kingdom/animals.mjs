// The working animals (milestone 0): a cart horse in harness hauling a loaded two-wheeled cart round the hay meadow, and the yoked
// oxen at the plough with the ploughman's hands on the stilts. The animals have real skeletons (blender/build_rig.py): the walk is one
// baked cycle driven by DISTANCE TRAVELLED (one cycle per stride length), so a planted hoof stays where it was set down; on top of
// that each planted hoof is pinned to its spot on the ground (the leg is swung from its top joint to keep it there), which is what
// keeps the feet still through turns, starts and stops. They are lit like the people (standard material, the place's reflections, our
// sun term), keep their painted coats and hair cards, and throw real shadows along the sun.
// All positions in this file are Blender metres (x, y) unless a name says "world": three.js is (x, height, -y).
import { SUN_GLSL } from './people.mjs';
import { createPloughRoute } from './plough-route.mjs';
import { makeSoil } from './soil.mjs';
import { makeSowing } from './sowing.mjs';
import { makeHugh } from './living-hugh.mjs';

// The demo grazes two ewes on strip 3. Every strip is worked in the live
// rotation, so keep them on grass in the paddock, including eyes, animated
// neck and tail pivots, and the exact two circular walk obstacles.
function graze({THREE,ROOMS,W}) {
  const life=ROOMS.farm_life;
  const ewes=W.farm.animals.filter(a=>a.kind==='ewe');
  const ids=new Set(ewes.map(a=>a.n)), pivots=new Map(), parts=[];
  const blocks=ewes.map(a=>W.walk.blocks.find(b=>b[0]==='c' && b[1]===a.at[0] && b[2]===a.at[1]));
  let active=false;
  return on=>{
    if(!life || on===active)return;
    if(!parts.length) {
      life.updateMatrixWorld(true);
      life.traverse(o=>{
        if(!o.isMesh || !o.geometry.attributes.uv3)return;
        const {position,uv3}=o.geometry.attributes;
        const p=new THREE.Vector3(), inverse=o.matrixWorld.clone().invert();
        const xyz=new Float32Array(position.count*3);
        let used=false;
        for(let i=0;i<position.count;i++) {
          p.fromBufferAttribute(position,i);
          if(ids.has(Math.round(uv3.getX(i)))) {
            p.applyMatrix4(o.matrixWorld); p.z+=10.5; p.applyMatrix4(inverse);
            used=true;
          }
          p.toArray(xyz,i*3);
        }
        if(!used)return;
        parts.push({g:o.geometry,position,moved:new THREE.BufferAttribute(xyz,3)});
        for(const k of ['uNeck','uTail'])for(const id of ids) {
          const pivot=o.material.uniforms[k].value[id];
          pivots.set(pivot,pivot.z);
        }
      });
    }
    active=on;
    for(const {g,position,moved} of parts)g.setAttribute('position',on?moved:position);
    for(const [pivot,z] of pivots)pivot.z=z+(on?10.5:0);
    blocks.forEach((block,i)=>{if(block)block[2]=ewes[i].at[1]-(on?10.5:0);});
  };
}

export async function makeAnimals(ctx) {
  const { THREE, groups, W, DIR, tex, glbOnce, env, ROOMS, WORK, people, Q } = ctx;
  const V3 = THREE.Vector3, Qn = THREE.Quaternion, M4 = THREE.Matrix4;
  // Build off-scene. A failed gear or rig load must not leave a half-built
  // team at the world origin when the next attempt succeeds.
  const holder = new THREE.Group();
  const api = { rigs: {}, manual: false, pending: 0, lock: true, speed: 1, stats: {}, links: null };

  // ---------- light: the same recipe as the people (people.mjs lit()) ----------
  const sunU = { uSunDir: { value: DIR }, uSunCol: { value: new THREE.Color().setRGB(5.2, 3.6, 2.1) }, uSunOn: { value: 1 } };
  function lit(m) {
    m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, sunU);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWpos;').replace('#include <project_vertex>', '#include <project_vertex>\nvWpos = (modelMatrix * vec4(transformed, 1.0)).xyz;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWpos; uniform vec3 uSunCol; uniform float uSunOn;\n' + SUN_GLSL)
        .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
          { float sm = sunMask(vWpos) * uSunOn; vec3 Lv = normalize((viewMatrix * vec4(-uSunDir, 0.0)).xyz);
            float nl = dot(normal, Lv); float wrap = clamp((nl + 0.25) / 1.25, 0.0, 1.0);
            reflectedLight.directDiffuse += sm * uSunCol * wrap * material.diffuseColor * RECIPROCAL_PI; }`); };
    m.envMap = env.out; return m;
  }
  const GAIN = Q.has('again') ? parseFloat(Q.get('again')) : 1.0;
  const tint = (n, k = 1.5 * GAIN) => { const t = (W.mats[n] || [null, [1, 1, 1]])[1]; return new THREE.Color().setRGB(t[0] * k, t[1] * k, t[2] * k); };
  const MATS = {
    hide: (n) => { const m = lit(new THREE.MeshStandardMaterial({ map: tex('tex/hide.jpg'), vertexColors: true, roughness: 0.82, metalness: 0, envMapIntensity: 0.9 })); m.color.copy(tint(n)); return m; },
    hair: () => { const m = lit(new THREE.MeshStandardMaterial({ map: tex('tex/hair.png'), alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.7, metalness: 0, envMapIntensity: 0.8 })); m.color.copy(tint('hair', GAIN)); return m; },
    leather: () => { const m = lit(new THREE.MeshStandardMaterial({ map: tex('tex/brown_leather.webp'), normalMap: tex('tex/brown_leather_nor.webp', { srgb: false }), vertexColors: true, roughness: 0.6, metalness: 0, envMapIntensity: 1.0, side: THREE.DoubleSide })); m.color.setScalar(0.5 * GAIN); return m; },
    wood: () => { const m = lit(new THREE.MeshStandardMaterial({ map: tex('tex/rough_wood.webp'), vertexColors: true, roughness: 0.9, metalness: 0, envMapIntensity: 0.9 })); m.color.copy(tint('beam', 0.62 * GAIN)); return m; },
    sack: () => { const m = lit(new THREE.MeshStandardMaterial({ map: tex('tex/hessian_230.webp'), normalMap: tex('tex/hessian_230_nor.webp', { srgb: false }), roughness: 0.95, metalness: 0 })); m.color.setRGB(0.9, 0.84, 0.74); return m; },
  };
  // shadows: the body flattened along the sun onto the ground (the same trick as the people's; the stencil stops shadows adding up)
  const shadowMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uSunDir: { value: DIR }, uFloor: { value: 0 } },
    stencilWrite: true, stencilFunc: THREE.NotEqualStencilFunc, stencilRef: 1, stencilZPass: THREE.ReplaceStencilOp, stencilFail: THREE.KeepStencilOp, stencilZFail: THREE.KeepStencilOp,
    polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
    vertexShader: `#include <common>
      #include <skinning_pars_vertex>
      uniform vec3 uSunDir; uniform float uFloor;
      void main(){
        #include <skinbase_vertex>
        #include <begin_vertex>
        #include <skinning_vertex>
        vec4 w = modelMatrix * vec4(transformed, 1.0); float t = max(w.y - uFloor - 0.012, 0.0) / -uSunDir.y; w.xyz += uSunDir * t;
        gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `void main(){ gl_FragColor = vec4(0.03, 0.02, 0.015, 0.74); }` });
  function castShadow(m) { let s; if (m.isSkinnedMesh) { s = new THREE.SkinnedMesh(m.geometry, shadowMat); s.bind(m.skeleton, m.bindMatrix); } else s = new THREE.Mesh(m.geometry, shadowMat); s.frustumCulled = false; s.renderOrder = 1; m.parent.add(s); s.position.copy(m.position); s.quaternion.copy(m.quaternion); s.scale.copy(m.scale); return s; }

  // ---------- a rigged animal ----------
  const qa = new Qn(), qb = new Qn(), qc = new Qn(), va = new V3(), vb = new V3(), vc = new V3(), vd = new V3(), UP = new V3(0, 1, 0);
  async function loadRig(file, name, hideMat) {
    const g = await glbOnce('world/' + file); const root = new THREE.Group(); root.add(g.scene); holder.add(root);
    const bones = {}, meshes = []; let info = null;
    g.scene.traverse((o) => { if (o.isBone) bones[o.name] = o; if (o.userData && o.userData.info) info = JSON.parse(o.userData.info);
      if (o.isSkinnedMesh) { const mn = o.material.name.split('.')[0]; o.material = mn === 'hair' ? MATS.hair() : mn === 'leather' ? MATS.leather() : MATS.hide(hideMat); o.frustumCulled = false; meshes.push(o); } });
    const tris = meshes.map((m) => (m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count) / 3);
    for (const m of meshes.slice()) if (!m.material.alphaTest) castShadow(m);
    // the baked frames, per bone
    const clip = g.animations[0], names = Object.keys(bones).filter((n) => n !== 'root'), nF = info.clips.walk[1] + info.clips.idle[1], frames = {};
    for (const n of names) frames[n] = { p: new Float32Array(nF * 3), q: new Float32Array(nF * 4), b: bones[n] };
    for (const tr of clip.tracks) { const dot = tr.name.lastIndexOf('.'), bn = tr.name.slice(0, dot), prop = tr.name.slice(dot + 1), F = frames[bn]; if (!F || prop === 'scale') continue; const sz = prop === 'quaternion' ? 4 : 3, dst = prop === 'quaternion' ? F.q : F.p;
      for (let f = 0; f < nF; f++) { const k = Math.min(f, tr.times.length - 1); for (let c = 0; c < sz; c++) dst[f * sz + c] = tr.values[k * sz + c]; } }
    const legs = Object.keys(info.legs).map((k) => { const L = info.legs[k]; return { key: k, phase: L.phase, hoofLen: L.hoof, b: L.bones.map((n) => bones[n]), locked: false, lock: new V3(), off: new V3(), slide: 0, fix: 0, stretch: 0, down: false, tip: new V3(), raw: new V3(), mark: null, rawSlide: 0 }; });
    const rig = { name, root, bones, meshes, info, frames, names, legs, tris, stride: info.stride, duty: info.duty, phase: 0, go: 1, idleT: Math.random() * 8, t0: Math.random() * 30, lean: 0, look: 0, draws: meshes.length };
    api.rigs[name] = rig; return rig;
  }
  const P1 = new Float32Array(3), Q1 = new Float32Array(4), P2 = new Float32Array(3), Q2 = new Float32Array(4);
  function sampleInto(F, start, n, u, P, Qo) { const f = ((u % 1) + 1) % 1 * n, i0 = Math.floor(f) % n, i1 = (i0 + 1) % n, k = f - Math.floor(f), a = (start + i0), b = (start + i1);
    for (let c = 0; c < 3; c++) P[c] = F.p[a * 3 + c] * (1 - k) + F.p[b * 3 + c] * k; Qn.slerpFlat(Qo, 0, F.q, a * 4, F.q, b * 4, k); }
  function poseRig(rig) {
    const cw = rig.info.clips.walk, ci = rig.info.clips.idle, go = rig.go;
    for (const n of rig.names) { const F = rig.frames[n];
      if (go > 0.999) { sampleInto(F, cw[0], cw[1], rig.phase, P1, Q1); F.b.position.fromArray(P1); F.b.quaternion.fromArray(Q1); }
      else if (go < 0.001) { sampleInto(F, ci[0], ci[1], rig.idleT / rig.info.idleSeconds, P1, Q1); F.b.position.fromArray(P1); F.b.quaternion.fromArray(Q1); }
      else { sampleInto(F, cw[0], cw[1], rig.phase, P1, Q1); sampleInto(F, ci[0], ci[1], rig.idleT / rig.info.idleSeconds, P2, Q2); F.b.position.set(P2[0] + (P1[0] - P2[0]) * go, P2[1] + (P1[1] - P2[1]) * go, P2[2] + (P1[2] - P2[2]) * go); qa.fromArray(Q2); qb.fromArray(Q1); F.b.quaternion.copy(qa).slerp(qb, go); } }
  }
  function twist(bone, axis, ang) { if (!bone || Math.abs(ang) < 1e-5) return; bone.getWorldQuaternion(qa); qb.setFromAxisAngle(axis, ang); bone.quaternion.multiply(qc.copy(qa).invert().multiply(qb).multiply(qa)); }
  const right = new V3(), fwd = new V3();
  // small life on top of the clips: ears, tail, head; and the lean into the collar
  function alive(rig, t) { const b = rig.bones, tt = t + rig.t0; rig.root.updateMatrixWorld(true); right.set(0, 0, 1).applyQuaternion(rig.root.quaternion); fwd.set(1, 0, 0).applyQuaternion(rig.root.quaternion);
    const fl = (s) => Math.max(0, Math.sin(tt * 0.9 + s) - 0.8) * 5 * Math.sin(tt * 17 + s);
    twist(b.ear_l, fwd, 0.25 * fl(0.3)); twist(b.ear_r, fwd, -0.25 * fl(2.1));
    const sw = Math.max(0, Math.sin(tt * 0.37 + 1.0) - 0.55) * 2.2 * Math.sin(tt * 5.0); twist(b.tail1, fwd, 0.3 * sw); twist(b.tail2, fwd, 0.35 * sw); twist(b.tail3, fwd, 0.3 * sw);
    twist(b.neck1, UP, rig.look * 0.5 + 0.04 * Math.sin(tt * 0.31)); twist(b.head, UP, rig.look * 0.5);
    if (rig.lean) { twist(b.neck1, right, 0.22 * rig.lean); twist(b.head, right, -0.1 * rig.lean); } }
  // pin each planted hoof to its spot: swing the whole leg from its top joint so the hoof points at the spot, then take up the last
  // few millimetres of length at the knee or hock. Off the ground the hoof is eased back to the clip.
  function pinFeet(rig, dt, on) {
    rig.root.updateMatrixWorld(true);
    for (const L of rig.legs) {
      const [up, lo, cn, pa] = L.b; const q = (((rig.phase - L.phase) % 1) + 1) % 1, stance = rig.go < 0.5 || q < rig.duty;
      va.set(0, L.hoofLen, 0).applyMatrix4(pa.matrixWorld); L.raw.copy(va);       // where the clip puts the hoof
      const h = vb.copy(va); rig.root.worldToLocal(vc.copy(va)); const hy = Math.max(vc.y, 0);
      if (stance) { if (!L.locked) { L.locked = true; L.lock.set(va.x + L.off.x, 0, va.z + L.off.z); L.mark = null; } L.off.set(L.lock.x - va.x, 0, L.lock.z - va.z); if (L.off.length() > 0.7) { L.lock.set(va.x, 0, va.z); L.off.set(0, 0, 0); } }
      else { if (L.locked) L.locked = false; L.off.multiplyScalar(Math.exp(-dt * 9)); }
      L.down = stance;
      if (!stance) { L.mark = null; } else { if (!L.mark) { L.mark = new V3(va.x, 0, va.z); L.rawSlide = 0; } L.rawSlide = Math.max(L.rawSlide, Math.hypot(va.x - L.mark.x, va.z - L.mark.z)); }
      if (!on) { L.tip.copy(va); continue; }
      const target = vd.set(va.x + L.off.x, hy, va.z + L.off.z); L.fix = Math.hypot(L.off.x, L.off.z);
      if (L.fix > 1e-5 || Math.abs(hy - va.y) > 1e-5) {
        const J = vc.setFromMatrixPosition(up.matrixWorld), a = h.sub(J), b = va.copy(target).sub(J); qb.setFromUnitVectors(a.normalize(), b.clone().normalize());
        up.getWorldQuaternion(qa); up.parent.getWorldQuaternion(qc); up.quaternion.copy(qc.invert().multiply(qb).multiply(qa)); up.updateMatrixWorld(true);
        va.set(0, L.hoofLen, 0).applyMatrix4(pa.matrixWorld); const r = vb.copy(target).sub(va); const rl = r.length(); L.stretch = rl; if (rl > 0.08) r.multiplyScalar(0.08 / rl);
        cn.parent.getWorldQuaternion(qc); cn.position.add(r.applyQuaternion(qc.invert())); cn.updateMatrixWorld(true);
        va.set(0, L.hoofLen, 0).applyMatrix4(pa.matrixWorld);
      } else L.stretch = 0;
      L.tip.copy(va); if (stance) L.slide = Math.hypot(va.x - L.lock.x, va.z - L.lock.z);
    }
  }
  function place(rig, x, y, yaw, h = 0) { rig.root.position.set(x, h, -y); rig.root.rotation.y = yaw; }
  const pointW = (rig, name, out) => { const p = rig.info.points[name], b = rig.bones[p[0]], i = rig.meshes[0].skeleton.bones.indexOf(b); return out.set(p[1], p[3], -p[2]).applyMatrix4(rig.meshes[0].skeleton.boneInverses[i]).applyMatrix4(b.matrixWorld); };

  // ---------- paths: a turtle draws lines and arcs; the result is a closed loop sampled every 5 cm ----------
  function makePath(x, y, heading, steps, ds = 0.05) { const pts = []; let th = heading;
    for (const st of steps) { if (st[0] === 'f') { const n = Math.max(1, Math.round(st[1] / ds)); for (let i = 0; i < n; i++) { pts.push([x, y]); x += Math.cos(th) * st[1] / n; y += Math.sin(th) * st[1] / n; } }
      else { const R = st[1], a = st[2] * Math.PI / 180, n = Math.max(1, Math.round(Math.abs(a) * R / ds)), sg = Math.sign(a), cx = x - Math.sin(th) * R * sg, cy = y + Math.cos(th) * R * sg;
        for (let i = 0; i < n; i++) { const b = th + a * i / n; pts.push([cx + Math.sin(b) * R * sg, cy - Math.cos(b) * R * sg]); } th += a; x = cx + Math.sin(th) * R * sg; y = cy - Math.cos(th) * R * sg; } }
    const gap = Math.hypot(x - pts[0][0], y - pts[0][1]); const n = pts.length, cum = [0]; for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n]; cum.push(cum[i] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
    const len = cum[n], at = (s, out) => { s = ((s % len) + len) % len; let lo = 0, hi = n; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (cum[m] <= s) lo = m; else hi = m; } const a = pts[lo], b = pts[(lo + 1) % n], k = (s - cum[lo]) / Math.max(cum[lo + 1] - cum[lo], 1e-9); out[0] = a[0] + (b[0] - a[0]) * k; out[1] = a[1] + (b[1] - a[1]) * k; return out; };
    return { len, at, gap, pts }; }
  const pa_ = [0, 0], pb_ = [0, 0];
  const frame = (path, s, back, ahead, out) => { path.at(s - back, pa_); path.at(s + ahead, pb_); path.at(s, out); out[2] = Math.atan2(pb_[1] - pa_[1], pb_[0] - pa_[0]); return out; };       // a body lies along the chord of its path: both ends on the line
  const wrap = (a) => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };

  // ---------- thin straps and chains between two moving things (one piece, rebuilt each frame) ----------
  const NL = 5, linkGeo = new THREE.BufferGeometry(), linkPos = new Float32Array(NL * 8 * 3), linkIdx = [];
  for (let i = 0; i < NL; i++) { const o = i * 8; for (let k = 0; k < 4; k++) { const a = o + k, b = o + (k + 1) % 4; linkIdx.push(a, b, a + 4, b, b + 4, a + 4); } }
  linkGeo.setAttribute('position', new THREE.BufferAttribute(linkPos, 3)); linkGeo.setIndex(linkIdx);
  const linkMesh = new THREE.Mesh(linkGeo, lit(new THREE.MeshStandardMaterial({ color: 0x1c1612, roughness: 0.6, metalness: 0.3, side: THREE.DoubleSide }))); linkMesh.frustumCulled = false; holder.add(linkMesh); api.links = linkMesh;
  const ls = new V3(), lu = new V3(), ld = new V3();
  function link(i, a, b, w) { ld.copy(b).sub(a).normalize(); ls.crossVectors(ld, UP).normalize().multiplyScalar(w); lu.crossVectors(ls, ld).normalize().multiplyScalar(w);
    for (let e = 0; e < 2; e++) { const p = e ? b : a; for (let k = 0; k < 4; k++) { const sx = (k === 0 || k === 3) ? -1 : 1, sy = k < 2 ? -1 : 1, o = (i * 8 + e * 4 + k) * 3; linkPos[o] = p.x + ls.x * sx + lu.x * sy; linkPos[o + 1] = p.y + ls.y * sx + lu.y * sy; linkPos[o + 2] = p.z + ls.z * sx + lu.z * sy; } } }

  // ---------- load ----------
  const [horse, ox1, ox2, gear] = await Promise.all([loadRig('rig_horse.glb', 'horse', 'hide_horse'), loadRig('rig_ox.glb', 'ox1', 'hide_ox'), loadRig('rig_ox.glb', 'ox2', 'hide_ox'), ctx.glb('world/farm_gear.glb')]);
  ox2.meshes[0].material.color.multiply(new THREE.Color().setRGB(0.8, 0.74, 0.7));       // the off ox is the darker one, as before
  const wood = MATS.wood(), piece = {}; gear.scene.traverse((o) => { if (o.isMesh) piece[o.name.split('.')[0]] = o; });
  const part = (n, parent) => { const g = new THREE.Group(), m = new THREE.Mesh(piece[n].geometry, wood); m.frustumCulled = false; g.add(m); castShadow(m); parent.add(g); return g; };
  // the horse that now works the cart leaves the paddock picture (the baked animals are one mesh: its triangles are dropped by animal number)
  const gone = new Set(W.farm.animals.filter((a) => a.id === 'horse1').map((a) => a.n));
  if (ROOMS.farm_life) ROOMS.farm_life.traverse((o) => { if (!o.isMesh || !o.geometry.attributes.uv3) return; const g = o.geometry, id = g.attributes.uv3, ix = g.index.array, keep = []; for (let i = 0; i < ix.length; i += 3) if (!gone.has(Math.round(id.getX(ix[i])))) keep.push(ix[i], ix[i + 1], ix[i + 2]); g.setIndex(keep); });

  // ---------- the cart ----------
  const HX = 2.35, HITCH = HX + 0.25, RW = 0.62, TRACK = 0.68, SHAFT_Z = 0.74;       // horse origin ahead of the axle; the shaft loops; wheel radius; half the track; shaft height on the level cart
  const cart = new THREE.Group(), tip = new THREE.Group(); holder.add(cart); cart.add(tip); tip.position.y = RW; const body = part('cart', tip); body.position.y = -RW;
  const wheels = [1, -1].map((sg) => { const g = part('wheel', cart); g.position.set(0, RW, -sg * TRACK); return { sg, g, roll: 0, last: null }; });
  // Walter owns the four physical sacks. The axle and tip carry them
  // through each turn. There is no permanent cargo on the wagon.
  api.tip=tip;
  // the haul: north up the east side of the hay meadow past the ox shed and the paddock, round on the headland, down the far side, back along the hedge
  const XE = -23.2, YS = 75.6, YN = 105.6, RN = 8, RS = 6, XW = XE - 2 * RN;
  const haul = makePath(XE, YS + RS, Math.PI / 2, [['f', YN - RN - YS - RS], ['a', RN, 90], ['a', RN, 90], ['f', YN - RN - YS - RS], ['a', RS, 90], ['f', XE - XW - 2 * RS], ['a', RS, 90]]);
  const HV = 1.12, STOP = 9.5; api.wait = 7;       // walking pace under load; where it halts (beside the ox shed) and for how long
  const H = { s: Q.has('cart') ? parseFloat(Q.get('cart')) : haul.len - 14, v: HV, wait: 0, ax: 0, ay: 0, yawC: Math.PI / 2, init: false, f: [0, 0, 0], lastS: 0 };
  const tl = new V3(), tr = new V3(), t2 = new V3(), t3 = new V3();
  let previousPath=haul;
  function stepHaul(dt) {
    const path=api.journey?.path??haul;
    let d,want;
    if(api.journey) {
      const q=api.journey;
      if(path!==previousPath || Math.abs(q.s-H.s)>.4) {
        H.init=false;
        for(const w of wheels)w.last=null;
        for(const l of horse.legs){l.locked=false;l.off.set(0,0,0);l.mark=null;}
        H.s=q.s;
      }
      d=q.s-H.s; H.v=want=q.v;H.wait=q.v>0?0:1;
    } else {
    const toStop = ((STOP - H.s) % haul.len + haul.len) % haul.len;
    want = HV; if (toStop > 3) H.done = false; if (H.wait > 0) { H.wait -= dt; want = 0; if (H.wait <= 0) H.done = true; } else if (toStop < 1.6 && !H.done) { want = Math.max(0.06, HV * toStop / 1.6); if (toStop < 0.03) { H.wait = api.wait; want = 0; } }
    const acc = want > H.v ? 0.55 : 2.2; H.v += Math.max(-acc * dt, Math.min(acc * dt, want - H.v)); if (want === 0 && H.v < 0.05) H.v = 0;
    d=H.v*dt;
    }
    H.s += d; horse.phase = (horse.phase + d / horse.stride) % 1; horse.idleT = (horse.idleT + dt) % horse.info.idleSeconds;
    const goWant = H.v > 0.02 ? 1 : 0; horse.go += Math.max(-dt * 2.2, Math.min(dt * 3.0, goWant - horse.go));
    const pulling = H.wait <= 0 && H.v < HV * 0.8 && want > H.v; horse.lean += ((pulling ? 1 : H.v > 0.1 ? 0.22 : 0) - horse.lean) * Math.min(1, dt * 3.5);
    previousPath=path;
    const f = frame(path, H.s, 0.55, 0.65, H.f), hx = f[0] + Math.cos(f[2]) * 0.25, hy = f[1] + Math.sin(f[2]) * 0.25;       // the hitch: the loops on the back pad
    if (!H.init) { H.init = true; H.ax = hx - Math.cos(f[2]) * HITCH; H.ay = hy - Math.sin(f[2]) * HITCH; }
    let yc = Math.atan2(hy - H.ay, hx - H.ax); const rel = wrap(f[2] - yc), MAXA = 0.19; if (Math.abs(rel) > MAXA) yc = f[2] - Math.sign(rel) * MAXA;       // the shafts let the horse turn only so far before the cart must come round
    const nax = hx - Math.cos(yc) * HITCH, nay = hy - Math.sin(yc) * HITCH;
    for (const w of wheels) { const wx = nax - Math.sin(yc) * w.sg * TRACK, wy = nay + Math.cos(yc) * w.sg * TRACK; if (w.last) w.roll += ((wx - w.last[0]) * Math.cos(yc) + (wy - w.last[1]) * Math.sin(yc)) / RW; w.last = [wx, wy]; }
    H.ax = nax; H.ay = nay; H.yawC = yc; H.rel = rel;
  }
  function poseHaul(dt, t) {
    const f = H.f; place(horse, f[0], f[1], f[2]); poseRig(horse);
    if (horse.lean) { horse.root.position.x += Math.cos(f[2]) * 0.05 * horse.lean; horse.root.position.z -= Math.sin(f[2]) * 0.05 * horse.lean; horse.root.position.y = -0.03 * horse.lean; }
    alive(horse, t); pinFeet(horse, dt, api.lock); horse.root.updateMatrixWorld(true);
    pointW(horse, 'tug_l', tl); pointW(horse, 'tug_r', tr); const zl = (tl.y + tr.y) / 2;
    cart.position.set(H.ax, 0, -H.ay); cart.rotation.y = H.yawC; tip.rotation.z = Math.asin(Math.max(-0.3, Math.min(0.3, (zl - RW - (SHAFT_Z - RW)) / HITCH)));
    for (const w of wheels) w.g.rotation.z = -w.roll;
    cart.updateMatrixWorld(true);
    for (const [i, sg, nm] of [[0, 1, 'hame_l'], [1, -1, 'hame_r']]) { pointW(horse, nm, t2); t3.set(3.1, SHAFT_Z - RW, -sg * 0.42).applyMatrix4(tip.matrixWorld); link(i, t2, t3, 0.012); }
    for (const [i, sg, nm] of [[2, 1, 'breech_l'], [3, -1, 'breech_r']]) { pointW(horse, nm, t2); t3.set(1.95, SHAFT_Z - RW, -sg * 0.45).applyMatrix4(tip.matrixWorld); link(i, t2, t3, 0.014); }
  }

  // ---------- the plough team ----------
  const plot=W.farm.strips.find(p=>p.field==='fallow' && p.acre===1);
  const land=createPloughRoute(plot);
  const project=makeHugh(W.farm.strips,land);
  const pasture=graze(ctx);
  let live=null,demo=null;
  const OXV = 200/360, OXLAT = 0.47, YOKE_X = 0.9, YOKE_Z = 1.455, MAN = 2.0, HANDLE = [-1.64, 0.265, 1.035];
  const at = Q.has('team') ? Number(Q.get('team')) : land.defaultS;
  const yoke = part('yoke', holder), plough = new THREE.Group(); holder.add(plough); part('plough', plough);
  const TM = { s: Number.isFinite(at) ? Math.min(land.length,Math.max(0,at)) : land.defaultS, px: 0, py: 0, yawP: -Math.PI / 2, init: false, f: [0, 0, 0], manPhase: 0, lastMan: null, v: OXV, hands: [new V3(), new V3()], handErr: [0, 0], kappa: 0 };
  ox2.phase = 0.37;
  const soil=makeSoil(ctx,holder,plot,land);
  api.TM=TM;
  const sowing=makeSowing(ctx,holder,lit,land,plot,soil,api,reach);
  function stepTeam(dt) {
    const old=TM.init?TM.f[2]:land.sample(TM.s).yaw;
    // Keep the straight speed in metres per second. Ease off as the
    // headland approaches, lift, steer the oxen and lower on the next line.
    const row=land.lanes[TM.lane??0];
    const v=TM.s>row.endS-1 || TM.s<row.startS+1 ? .40 : OXV;
    TM.v+=(v-TM.v)*Math.min(1,dt*1.8);
    const d=Math.min(land.length-TM.s,TM.v*dt);
    TM.s+=d;
    applyTeam(land.sample(TM.s),d,old);
  }
  function applyTeam(p,d,old) {
    TM.init=true; TM.lane=p.lane; TM.cut=p.cut; TM.lift=p.lift; TM.done=p.done;
    TM.f[0]=p.x; TM.f[1]=p.y; TM.f[2]=p.yaw;
    TM.kappa=d>1e-6?wrap(p.yaw-old)/d:0;
    for (const [i,o] of [ox1,ox2].entries()) {
      const own=d*(1-TM.kappa*(i?1:-1)*OXLAT);
      o.phase=(o.phase+(d+own)/2/o.stride)%1;
    }
    TM.yx=p.x+Math.cos(p.yaw)*YOKE_X; TM.yy=p.y+Math.sin(p.yaw)*YOKE_X;
    TM.px=p.px; TM.py=p.py; TM.yawP=p.yawP;
    const mx=p.px-Math.cos(p.yawP)*MAN, my=p.py-Math.sin(p.yawP)*MAN;
    if (TM.lastMan) TM.manPhase=(TM.manPhase+Math.hypot(mx-TM.lastMan[0],my-TM.lastMan[1])/people.STRIDE)%1;
    TM.lastMan=[mx,my];
  }
  function follow(view,kingX) {
    if(!live)demo={s:TM.s,v:TM.v,lane:TM.lane,manPhase:TM.manPhase};
    const previous=live;
    api.liveTeam=live=project(view,kingX);
    // Rest at the paddock when the ledger has no pass in progress.
    const p=live.pose??{s:0,x:-13.6,y:101.7,yaw:-Math.PI/2,px:-13.6,py:101.7,
      yawP:-Math.PI/2,lift:0,lane:null,cut:false,done:true};
    const jump=!previous || previous.plotId!==live.plotId || Math.abs(p.s-TM.s)>.65 || p.s<TM.s;
    if(jump) {
      TM.lastMan=null;
      for(const o of [ox1,ox2])for(const l of o.legs){l.locked=false;l.off.set(0,0,0);l.mark=null;}
    }
    TM.s=p.s; TM.v=p.done?0:p.cut?188/360:live.detail.lanes[p.lane].turn/50;
    applyTeam(p,0,p.yaw);
    // Use absolute distance for the walk cycle even after a reload or skip.
    ox1.phase=(p.s/ox1.stride)%1;
    ox2.phase=(.37+p.s/ox2.stride)%1;
  }
  function poseTeam(dt, t, man, walkW) {
    const f = TM.f, c = Math.cos(f[2]), s = Math.sin(f[2]);
    [ox1, ox2].forEach((o, i) => { const sg = i ? 1 : -1; place(o, f[0] - s * sg * OXLAT, f[1] + c * sg * OXLAT, f[2]); o.go = TM.done ? Math.max(0,o.go-3*dt) : 1; o.idleT=(o.idleT+dt)%o.info.idleSeconds; poseRig(o); alive(o, t); pinFeet(o, dt, api.lock); });
    if(live && !live.pose) {
      if(man) {
        man.root.position.set(-11.9,.03-man.feet,-101.1);
        man.root.rotation.y=-Math.PI/2;
        man.w[man.i('stand')]=1;
      }
      return;
    }
    yoke.position.set(TM.yx, YOKE_Z, -TM.yy); yoke.rotation.y = f[2] + Math.PI;
    const yp = TM.yawP; plough.position.set(TM.px, .004 + TM.lift, -TM.py); plough.rotation.y = yp; plough.updateMatrixWorld(true);
    t2.set(2.2, 0.66, 0).applyMatrix4(plough.matrixWorld); t3.set(TM.yx, YOKE_Z - 0.09, -TM.yy); link(4, t2, t3, 0.012);
    for (let i = 0; i < 2; i++) TM.hands[i].set(HANDLE[0], HANDLE[2], (i ? 1 : -1) * HANDLE[1]).applyMatrix4(plough.matrixWorld);       // 0 = his left hand (plough +y side)
    if (man) {
      // The distant walk normally skips poses. The handles keep moving,
      // so Hugh needs both grip targets on each frame that shows his rig.
      if (man.level>=0 && man.level<=2) man.force=Math.max(man.force||0,1);
      if(sowing.active)return sowing.pose(man,walkW);
      man.root.position.set(TM.px-Math.cos(yp)*MAN,.03-man.feet,-(TM.py-Math.sin(yp)*MAN));
      man.root.rotation.y=Math.atan2(Math.cos(yp),-Math.sin(yp));
      walkW(man,TM.manPhase,TM.done?0:1,['pw_a','pw_p','pw_b','pw_q']);
    }
  }
  // his hands on the stilts: a two-bone reach for each arm, after his pose is set
  const sh = new V3(), el = new V3(), wr = new V3(), pole = new V3(), tg = new V3(), ax = new V3();
  function reach(fig, side, target) {
    const U = fig.bones['upperarm_' + side], Lw = fig.bones['lowerarm_' + side], Hd = fig.bones['hand_' + side]; if (!U || !Lw || !Hd) return 9;
    fig.root.updateMatrixWorld(true); const GR = 0.085; sh.setFromMatrixPosition(U.matrixWorld); el.setFromMatrixPosition(Lw.matrixWorld); wr.set(0, GR, 0).applyMatrix4(Hd.matrixWorld);
    const l1 = sh.distanceTo(el), l2 = el.distanceTo(wr); tg.copy(target).sub(sh); const d = Math.min(tg.length(), (l1 + l2) * 0.999); tg.normalize();
    const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d), hgt = Math.sqrt(Math.max(l1 * l1 - a * a, 0));
    fwd.set(0, 0, 1).applyQuaternion(fig.root.quaternion); right.set(1, 0, 0).applyQuaternion(fig.root.quaternion); pole.copy(fwd).multiplyScalar(-0.8).addScaledVector(right, side === 'l' ? 0.5 : -0.5).addScaledVector(UP, -0.35);
    pole.addScaledVector(tg, -pole.dot(tg)).normalize(); const want = va.copy(sh).addScaledVector(tg, a).addScaledVector(pole, hgt);
    qb.setFromUnitVectors(vb.copy(el).sub(sh).normalize(), vc.copy(want).sub(sh).normalize()); U.getWorldQuaternion(qa); U.parent.getWorldQuaternion(qc); U.quaternion.copy(qc.invert().multiply(qb).multiply(qa)); U.updateMatrixWorld(true);
    el.setFromMatrixPosition(Lw.matrixWorld); wr.set(0, GR, 0).applyMatrix4(Hd.matrixWorld);
    qb.setFromUnitVectors(vb.copy(wr).sub(el).normalize(), vc.copy(target).sub(el).normalize()); Lw.getWorldQuaternion(qa); Lw.parent.getWorldQuaternion(qc); Lw.quaternion.copy(qc.invert().multiply(qb).multiply(qa)); Lw.updateMatrixWorld(true);
    return wr.set(0, GR, 0).applyMatrix4(Hd.matrixWorld).distanceTo(target);
  }

  // ---------- each frame (called from the ploughman's turn in people.update, so his pose and his hands follow in the same frame) ----------
  const SUB = 1 / 90; let fps = { n: 0, t: 0 };
  function drive(man, dt, t, walkW) {
    let adv = api.manual ? api.pending : dt * api.speed; if (api.manual) api.pending = 0;
    const view=ctx.living?.view, king=people.figs.king.root.position;
    pasture(!!view);
    if(view)follow(view,king.x);
    else if(live) {
      live=api.liveTeam=null;
      Object.assign(TM,demo,{init:false,lastMan:null});
    }
    const wagon=api.journey?.available!==false;
    const n = Math.max(1, Math.ceil(adv / SUB));
    for(let i=0;i<n;i++){if(wagon)stepHaul(adv/n);if(!live)stepTeam(adv/n);}
    if(!wagon)previousPath=null;
    sowing.step(adv,live);
    if(wagon)poseHaul(adv,t);
    poseTeam(adv,t,man,walkW);
    soil.update(TM.s,-king.z,live);
    linkGeo.attributes.position.needsUpdate = true;
    // The distant castle view skips the camera's field cull entirely.
    // Apply availability here too, before that optional second pass.
    trim(null);
    WORK.circles.length = 0; const f = TM.f, c = Math.cos(f[2]), s = Math.sin(f[2]);
    for (const sg of [1, -1]) WORK.circles.push([f[0] + c * 0.2 - s * sg * OXLAT, f[1] + s * 0.2 + c * sg * OXLAT, 0.85]);
    if(!live || live.pose) WORK.circles.push([TM.px - Math.cos(TM.yawP) * 0.3, TM.py - Math.sin(TM.yawP) * 0.3, 0.6]);
    if(!wagon)return;
    const hf = H.f; WORK.circles.push([hf[0] + Math.cos(hf[2]) * 0.2, hf[1] + Math.sin(hf[2]) * 0.2, 0.95], [hf[0] + Math.cos(hf[2]) * 1.2, hf[1] + Math.sin(hf[2]) * 1.2, 0.5], [H.ax, H.ay, 1.05], [H.ax + Math.cos(H.yawC) * 1.2, H.ay + Math.sin(H.yawC) * 1.2, 0.8]);
  }
  function post(man) { if(live && !live.pose)return; if(sowing.active)return sowing.post(man); for (let i = 0; i < 2; i++) TM.handErr[i] = reach(man, i ? 'r' : 'l', TM.hands[i]); }
  function work(P) { P.drive = drive; P.post = post; if (P.blob) P.blob.scale.setScalar(1); }
  // Keep simulating both teams. Skip only off-camera bodies, equipment
  // and their projected shadows, with a margin beyond either end.
  const sphere=new THREE.Sphere();
  function trim(planes) {
    function seen(x,y,r) {
      if(!planes)return true;
      sphere.center.set(x,.85,-y);sphere.radius=r;
      return planes.intersectsSphere(sphere);
    }
    const team=seen(TM.f[0],TM.f[1],5.8)||seen(TM.px,TM.py,5.5);
    const working=team && (!live || !!live.pose);
    const wagon=api.journey?.available!==false && (seen(H.f[0],H.f[1],5.6)||seen(H.ax,H.ay,5.3));
    ox1.root.visible=ox2.root.visible=team;
    yoke.visible=plough.visible=working;
    horse.root.visible=cart.visible=wagon;
    linkMesh.visible=working||wagon;
    linkGeo.setDrawRange(wagon?0:96,(wagon?96:0)+(working?24:0));
  }
  Object.assign(api, { reach, lit, trim, H, TM, haul, land, soil, sowing, work, drive, horse, ox1, ox2, cart, plough, wheels, holder,
    count: () => { let tris = 0, draws = 0; holder.traverse((o) => { if (o.isMesh && o.visible) { draws++; tris += Math.min(o.geometry.drawRange.count,o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3 * (o.isInstancedMesh ? o.count : 1); } }); return { tris, draws }; } });
  // for the proof pictures only: a camera held where a test puts it (api.view = { p: [x, height, y], l: [x, height, y], fov }), and pegs in the ground to judge sliding against
  ctx.scene.onBeforeRender = (r, sc, cam) => { const v = api.view; if (!v || !cam.isPerspectiveCamera) return; cam.position.set(v.p[0], v.p[1], -v.p[2]); cam.lookAt(v.l[0], v.l[1], -v.l[2]); if (v.fov && cam.fov !== v.fov) { cam.fov = v.fov; cam.updateProjectionMatrix(); } cam.updateMatrixWorld(); cam.matrixWorldInverse.copy(cam.matrixWorld).invert(); };
  api.mark = (x, y, h = 0.25) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, h, 6), new THREE.MeshBasicMaterial({ color: 0xfff6d0 })); m.position.set(x, h / 2, -y); holder.add(m); return m; };
  api.reset = () => { for (const r of [horse, ox1, ox2]) for (const L of r.legs) { L.locked = false; L.off.set(0, 0, 0); L.mark = null; L.rawSlide = 0; } H.init = false; TM.init = false; TM.lastMan = null; for (const w of wheels) w.last = null; };
  groups.world.add(holder);
  ROOMS.animals = holder;
  if (window.KINGDOM) window.KINGDOM.animals = api;
  return api;
}
