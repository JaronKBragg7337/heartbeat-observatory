// The treasury you can see. One number (pence) decides everything here:
//   on the counting table: the odd pence as loose pennies and stacks of ten (up to 19s 11d),
//   in the great chest: the first 40 pounds as a rising heap of silver,
//   on the floor: one sack for every further 10 pounds (36 sacks, so the room shows up to 400 pounds).
// Later the living world sets this number; for now main.mjs sets it (?treasury=40 is the first hearing's 40d).
export function money(p) {
  const L = Math.floor(p / 240), s = Math.floor((p % 240) / 12), d = p % 12;
  return (L ? '&pound;' + L.toLocaleString('en-GB') + ' ' : '') + (L || s ? s + 's ' : '') + d + 'd';
}
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

export async function makeTreasury(ctx) {
  const { THREE, groups, W, tex, U, merge, env } = ctx; const V = W.vault, g = new THREE.Group(); groups.world.add(g);
  g.position.set(V.xf.pos[0], V.xf.pos[1], V.xf.pos[2]); g.rotation.y = V.xf.rotY; g.updateMatrixWorld(true);       // the vault was built about its own axis, then set at the foot of the stair
  // The contents can sleep behind closed walls. Keep the lights in their
  // original parent so crossing the field gate never recompiles lit shaders.
  const contents=new THREE.Group();
  g.add(contents);
  const R = 0.0155, T = 0.0024;       // a little larger than a real penny so it reads on a phone
  // ---- coin ----
  const cg = new THREE.CylinderGeometry(R, R, T, 14, 1); { const uv = cg.attributes.uv, n = cg.attributes.normal;
    for (let i = 0; i < uv.count; i++) { if (n.getY(i) > 0.5) uv.setXY(i, uv.getX(i) * 0.5, uv.getY(i)); else if (n.getY(i) < -0.5) uv.setXY(i, 0.5 + uv.getX(i) * 0.5, uv.getY(i)); else uv.setXY(i, 0.25, 0.92); } }
  const silver = new THREE.MeshStandardMaterial({ map: tex('tex/coin.jpg', { repeat: false }), normalMap: tex('tex/coin_nor.jpg', { srgb: false, repeat: false }), metalness: 1.0, roughness: 0.38, envMapIntensity: 3.0 });
  silver.color.setRGB(0.95, 0.95, 0.93);
  const MAXC = 900, coins = new THREE.InstancedMesh(cg, silver, MAXC); coins.frustumCulled = false; contents.add(coins);
  // ---- heap in the chest ----
  const ch = V.chest, hw = ch.w / 2 - 0.02, hd = ch.d / 2 - 0.02, NX = 18, NZ = 10;
  const heapGeo = new THREE.PlaneGeometry(hw * 2, hd * 2, NX, NZ).rotateX(-Math.PI / 2);
  { const uv = heapGeo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 6.0, uv.getY(i) * 2.6); }
  const heapMat = new THREE.MeshStandardMaterial({ map: tex('tex/pile.jpg'), normalMap: tex('tex/pile_nor.jpg', { srgb: false }), metalness: 1.0, roughness: 0.45, envMapIntensity: 2.4 }); heapMat.color.setRGB(0.9, 0.9, 0.88);
  const heap = new THREE.Mesh(heapGeo, heapMat); heap.position.set(ch.p[0], ch.p[1], ch.p[2]); contents.add(heap);
  const bump = (x, z, s) => 0.5 * Math.sin(x * 9.1 + s) * Math.cos(z * 12.3 + s * 2.0) + 0.35 * Math.sin(x * 21.0 + z * 17.0 + s);
  let level = 0;
  const heapY = (x, z) => { const ex = 1 - (x / hw) ** 2, ez = 1 - (z / hd) ** 2; return 0.05 + level * (ch.h - 0.13) + level * 0.14 * Math.max(ex, 0) * Math.max(ez, 0) + 0.012 * bump(x, z, 1.3) * level; };
  // ---- sacks ----
  const prof = [[0, 0], [0.13, 0.004], [0.19, 0.05], [0.2, 0.11], [0.17, 0.18], [0.10, 0.235], [0.046, 0.262], [0.04, 0.285], [0.066, 0.31], [0.06, 0.326], [0.0, 0.318]].map((p) => new THREE.Vector2(p[0], p[1]));
  let sg = new THREE.LatheGeometry(prof, 18); { const p = sg.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), th = Math.atan2(z, x);
      const k = y > 0.2 ? 1 + 0.2 * Math.sin(9 * th) * Math.min(1, (y - 0.2) / 0.05) : 1 + 0.07 * Math.sin(3 * th + 1) + 0.05 * Math.sin(5 * th + 2) * (y / 0.2);
      p.setXYZ(i, x * k, y - 0.012 * Math.sin(2 * th) * (y / 0.3), z * k); }
    sg.computeVertexNormals(); const uv = sg.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 2.5, uv.getY(i) * 1.1);
    const col = new Float32Array(p.count * 3).fill(1); sg.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const cord = new THREE.TorusGeometry(0.047, 0.009, 6, 14).rotateX(Math.PI / 2).translate(0, 0.272, 0); const cc = new Float32Array(cord.attributes.position.count * 3); for (let i = 0; i < cc.length; i += 3) { cc[i] = 0.3; cc[i + 1] = 0.2; cc[i + 2] = 0.12; }
    cord.setAttribute('color', new THREE.BufferAttribute(cc, 3)); sg = merge([sg, cord]); }
  const sackMat = new THREE.MeshStandardMaterial({ map: tex('tex/hessian_230.webp'), normalMap: tex('tex/hessian_230_nor.webp', { srgb: false }), roughness: 1.0, metalness: 0, envMapIntensity: 1.6, vertexColors: true }); sackMat.color.setRGB(0.66, 0.63, 0.56); sackMat.normalScale.set(2.2, 2.2);
  const MAXS = 36, sacks = new THREE.InstancedMesh(sg, sackMat, MAXS); sacks.frustumCulled = false; contents.add(sacks);
  const shade = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.62, 0.62).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: tex('tex/blob.png', { repeat: false }), transparent: true, depthWrite: false, opacity: 0.7, color: 0x000000 }), MAXS);
  shade.frustumCulled = false; shade.renderOrder = 1; contents.add(shade);
  // slots for the sacks: on the floor in front of the chest step, nearest first, then a second and third layer
  const b = V.bags, slots = [], bx0 = b.x0 + 1.55, bx1 = b.x1 + 0.1, by = -(b.y1 + 0.02);
  const r0 = rng(77);
  // Six columns at all three heights give 18 + 12 + 6 places. Narrowing
  // each successive layer used to leave the last four sacks without a slot.
  for (let layer = 0; layer < 3; layer++) for (let row = 0; row < 3 - layer; row++) { const n = 6; for (let i = 0; i < n; i++) {
    const x = bx0 + (bx1 - bx0) * ((i + 0.5) / n) + (r0() - 0.5) * 0.06, z = by + row * 0.3 + layer * 0.15 + (r0() - 0.5) * 0.05;
    slots.push([x, layer * 0.24, z, r0() * 6.28, 0.9 + r0() * 0.22, layer, 0.9 + r0() * 0.25]); } }
  // lights for the silver: the torches and the candle (the baked room does not use them)
  const lamps = [];
  for (const f of W.flames) if (f.w === 'vault') { const l = new THREE.PointLight(0xffc48a, f.s > 1 ? 6 : 2.2, 8, 1.4); l.position.set(f.p[0], f.p[1] + 0.1, f.p[2]); l.userData.base = l.intensity; l.userData.ph = Math.random() * 9; groups.world.add(l); lamps.push(l); }
  const cool = new THREE.PointLight(0xa9c8ff, 26, 7, 1.3); cool.position.set(V.loop[0], V.loop[1] - 0.35, V.loop[2] + 2.0); g.add(cool);

  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s3 = new THREE.Vector3(1, 1, 1), p3 = new THREE.Vector3();
  let pence = -1;
  function set(p) {
    if (p === pence) return; pence = p; const rnd = rng(1300); let n = 0;
    const put = (x, y, z, rx, ry, rz) => { if (n >= MAXC) return; e.set(rx, ry, rz); q.setFromEuler(e); p3.set(x, y, z); m4.compose(p3, q, s3); coins.setMatrixAt(n++, m4); };
    const pounds = Math.floor(p / 240), rem = p % 240, stacks = Math.floor(rem / 10), loose = rem % 10;
    // the table: stacks of ten on the squares of the cloth, nearest the viewer first
    const t = V.table, sq = 0.125;
    for (let i = 0; i < stacks; i++) { const col = i % 6, row = Math.floor(i / 6); const cx = t.p[0] + 0.3125 - col * sq + (rnd() - 0.5) * 0.02, cz = t.p[2] + 0.69 - row * sq + (rnd() - 0.5) * 0.02;
      for (let k = 0; k < 10; k++) put(cx + (rnd() - 0.5) * 0.004, t.p[1] + T * (k + 0.5), cz + (rnd() - 0.5) * 0.004, 0, rnd() * 6.28, 0); }
    for (let i = 0; i < loose; i++) put(t.p[0] - 0.02 + (rnd() - 0.5) * 0.3, t.p[1] + T * 0.5 + (i % 3 === 2 ? T : 0), t.p[2] + 0.2 + (rnd() - 0.5) * 0.22, 0, rnd() * 6.28, 0);
    // the chest
    level = Math.min(1, pounds / 40); heap.visible = level > 0;
    if (level > 0) { const hp = heapGeo.attributes.position; for (let i = 0; i < hp.count; i++) hp.setY(i, heapY(hp.getX(i), hp.getZ(i))); hp.needsUpdate = true; heapGeo.computeVertexNormals();
      const cnt = Math.round(220 + 420 * level);
      for (let i = 0; i < cnt; i++) { const x = (rnd() * 2 - 1) * (hw - 0.015), z = (rnd() * 2 - 1) * (hd - 0.015); put(ch.p[0] + x, ch.p[1] + heapY(x, z) + 0.002 + rnd() * 0.006, ch.p[2] + z, (rnd() - 0.5) * 0.9, rnd() * 6.28, (rnd() - 0.5) * 0.9); } }
    coins.count = n; coins.instanceMatrix.needsUpdate = true;
    // the sacks
    const ns = Math.min(MAXS, Math.max(0, Math.ceil((pounds - 40) / 10)));
    for (let i = 0; i < ns; i++) { const sl = slots[i]; e.set((sl[5] ? 0.12 : 0.03) * Math.sin(sl[3] * 3), sl[3], 0.04 * Math.cos(sl[3] * 5)); q.setFromEuler(e); p3.set(sl[0], sl[1], sl[2]); s3.set(sl[4] * sl[6], sl[4] * (2 - sl[6]) * 0.84, sl[4] * (0.9 + 0.2 * Math.sin(sl[3] * 7))); m4.compose(p3, q, s3); sacks.setMatrixAt(i, m4);
      e.set(0, 0, 0); q.setFromEuler(e); p3.set(sl[0], 0.012 + i * 0.0004, sl[2]); s3.setScalar(sl[5] ? 0.001 : 1); m4.compose(p3, q, s3); shade.setMatrixAt(i, m4); s3.set(1, 1, 1); }
    sacks.count = ns; shade.count = ns; sacks.instanceMatrix.needsUpdate = true; shade.instanceMatrix.needsUpdate = true;
  }
  function update(dt, t) { for (const l of lamps) { const f = t * 7 + l.userData.ph * 3; l.intensity = l.userData.base * (0.86 + 0.1 * Math.sin(f * 1.3) + 0.06 * Math.sin(f * 2.9 + 1)); } }
  const chestWorld = g.localToWorld(new THREE.Vector3(ch.p[0], ch.p[1], ch.p[2]));
  for (const m of [silver, heapMat, sackMat]) m.envMap = env.vault;
  return { group: contents, set, update, chestWorld, shown: () => ({ coins: coins.count, sacks: sacks.count, level }) };
}
