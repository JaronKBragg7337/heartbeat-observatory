// People and life around the oval (Fable). Called by look.mjs at the end of loadTrack; switch off with { people: false }.
// Crowd = one mesh of photo cards of real seated people (turn 7). Crew, equipment, starter's stand = ONE merged mesh built here
// from the prototypes in assets/props/people.glb (blender/build_people.py); the figures are real human shapes sharing one picture. Signs = one mesh from assets/props/signs.jpg.
// Nothing here stands on a surface a car can reach: crew are behind the pit wall, the rest is outside the outer wall.
export async function addPeople({ THREE, scene, road, gltf, texLoader, base, quality, id, cars = [], camera = null }) {
  const low = quality === 'low';
  let seed = 20261212; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const pick = a => a[Math.floor(rnd() * a.length)];
  const X0 = 104;                                    // front straight: x = 104 + l, z = -s
  // Turn 12: the Highline Eight carries the same stand, pit building and slab, laid on its own pit straight and mirrored (pits on the right).
  // P takes the oval's frame (s along the straight, l toward the stand, h up); toWorld turns a direction in that frame into a world one.
  const oval = id === 'oval', SIDE = road.data.pit.side, MIR = oval ? 1 : -SIDE, f0 = road.sample(0, 0);
  const P = oval ? (s, l, h) => new THREE.Vector3(X0 + l, h, -s) : (s, l, h) => { const p = road.sample(s, -SIDE * l); return new THREE.Vector3(p.x, p.y + h, p.z); };
  const toWorld = oval ? (dx, dz) => [dx, dz] : (dx, dz) => [dx * -SIDE * f0.rx - dz * f0.rz, dx * -SIDE * f0.rz + dz * f0.rx];
  const group = new THREE.Group(); group.name = 'people'; scene.add(group);

  const g = await gltf.loadAsync(base + 'props/people.glb');
  // The moving service and safety crews reuse these same loaded figures.
  group.userData.figures = g.scene;
  // Turn 7: the figures are real human shapes that share ONE picture (skin, cloth, hair). Suit cloth is light grey in the picture and
  // dyed by the vertex colour (static crew) or the material colour (the moving crew in race-view.mjs).
  const atlas = await texLoader.loadAsync(base + 'props/people_atlas.webp');
  atlas.colorSpace = THREE.SRGBColorSpace; atlas.flipY = false; atlas.anisotropy = 4;
  const WHITE_UV = [0.0, 0.0]; { const j = await (await fetch(base + 'props/people_atlas.json')).json(); const c = j.white.cell; WHITE_UV[0] = (c[0] + c[2]) / 2; WHITE_UV[1] = 1 - (c[1] + c[3]) / 2; }
  const figureMat = (color = 0xffffff) => new THREE.MeshStandardMaterial({ map: atlas, vertexColors: true, color, roughness: 0.82, metalness: 0, alphaTest: 0.5, side: THREE.DoubleSide });
  // A ready-to-place copy of one figure for the race view: makeFigure('crew_kneel', 0x2262a6, 0xffe5b0). One object, three small meshes.
  group.userData.makeFigure = (pose, tint = 0xffffff, tint2 = 0xffffff) => {
    let src = g.scene.getObjectByName(pose); if (!src) return null;
    if (!src.isMesh && !src.children.length) src = g.scene.getObjectByName(pose + '_far') || src;      // turn 12: the close static crew poses left people.glb (glb_strip.py); crew.mjs draws them
    const o = src.clone();
    o.traverse(m => { if (!m.isMesh) return; const n = m.material.name; m.material = figureMat(n === 'tint' ? tint : n === 'tint2' ? tint2 : 0xffffff); m.castShadow = true; m.receiveShadow = true; });
    return o;
  };
  // Turn 12: the moving crew is one figure with a skeleton (crew.mjs). The three old poses stay in people.glb as the fallback.
  let rigCrew = null;
  try { rigCrew = await (await import('./crew.mjs')).loadCrew({ THREE, gltf, base, figureMat, cars }); } catch (e) { console.warn('no moving crew', e.message); }
  if (rigCrew) { const crew = rigCrew;
    const still = group.userData.makeFigure;
    group.userData.makeFigure = (pose, tint, tint2) => /^crew_(stand|kneel|fuel)(_far)?$/.test(pose) ? crew.make(pose.endsWith('_far'), tint, tint2) : still(pose, tint, tint2);
    group.userData.animateFigure = crew.animate; group.userData.endFrame = crew.endFrame;
  }
  const unlit = [];      // materials that ignore the lights (photo cards): setNight dims them
  group.userData.setNight = k => { for (const m of unlit) m.color.setScalar(k); };

  // ---------------- crowd ----------------
  const ROWS = 16, RUN = 0.78, RISE = 0.40, LF = 15.2, HF = 2.1;
  // mostly quiet clothes (white, grey, navy, black, denim, khaki), a few strong colours
  const SHIRTS = [0xd8d5cc, 0xd8d5cc, 0xcfc9ba, 0xb9bcc0, 0x8d9197, 0x5f646b, 0x2b2d32, 0x1e2024, 0x1e2024, 0x2a3550, 0x2a3550, 0x3d4f6e, 0x55657c, 0x6f7f8f,
    0x7b7460, 0x9a8f73, 0x4f5a45, 0x5d4037, 0x7a2e2a, 0x8f3b2e, 0x2f5d62, 0xb08a2e, 0xa85f32, 0x4b3d5c];
  const seats = [];
  const blocks = [[-112, -40, 0.74], [-36, 36, 1.0], [40, 112, 0.7]];
  const want = low ? 550 : 1300;
  // 1-D group noise along each row: runs of friends, runs of empty seats
  for (const [a, b, fill] of blocks) {
    const aisles = [a + (b - a) / 3, a + 2 * (b - a) / 3];
    for (let r = 0; r < ROWS; r++) {
      const rowLove = Math.exp(-Math.pow((r - 5.5) / 5.2, 2)) * 0.85 + 0.15;      // fuller low-middle
      if (rnd() < 0.07) continue;                                                 // a whole empty row now and then
      let s = a + 0.5, run = 0, on = false;
      while (s < b - 0.4) {
        if (run <= 0) { on = rnd() < 0.62 * fill * rowLove + 0.06; run = on ? 1 + Math.floor(rnd() * rnd() * 9) : 1 + Math.floor(rnd() * 7); }
        run--;
        const edge = Math.min(1, (112 - Math.abs(s)) / 30 + 0.25);               // thin toward the far ends
        const l = LF + 0.64 + r * RUN;
        const stairs = aisles.some(x => Math.abs(s - x) < 0.95);
        const press = l > 24.0 && Math.abs(s) < 15;
        if (on && !stairs && !press && rnd() < edge) seats.push([s + (rnd() - 0.5) * 0.12, l, HF + r * RISE + RISE + 0.03]);
        s += 0.5 + rnd() * 0.08;
      }
    }
  }
  for (let i = seats.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [seats[i], seats[j]] = [seats[j], seats[i]]; }
  seats.length = Math.min(seats.length, want);
  // Turn 7: every spectator is a picture of a real seated person (eight people, three sides each, rendered in Blender under this
  // track's sun: blender/render_crowd_cards.py). One mesh, one draw call. Each card stands upright, turns toward the camera and
  // shows the side of the person the camera would really see.
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), c = new THREE.Color(), v = new THREE.Vector3(), sc = new THREE.Vector3();
  {
    const CM = await (await fetch(base + 'props/crowd_cards.json')).json();
    const sheet = await texLoader.loadAsync(base + 'props/crowd_cards.webp'); sheet.colorSpace = THREE.SRGBColorSpace; sheet.anisotropy = 2;
    const cg = new THREE.InstancedBufferGeometry();
    cg.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, 0.5, 1, 0, -0.5, 0, 0, 0.5, 1, 0, -0.5, 1, 0], 3));
    cg.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1], 2));
    const ip = new Float32Array(seats.length * 3), ii = new Float32Array(seats.length * 4), it = new Float32Array(seats.length * 3);
    const DYES = [[1, 1, 1], [1, 1, 1], [1, 0.93, 0.86], [0.86, 0.93, 1], [0.92, 1, 0.9], [1, 0.86, 0.86], [0.8, 0.8, 0.84], [1, 0.97, 0.8]];
    seats.forEach(([s, l, h], i) => {
      const p = P(s, l, h); ip.set([p.x, p.y, p.z], i * 3);
      const k = 0.94 + rnd() * 0.12, d = pick(DYES), br = 0.82 + rnd() * 0.3;
      ii.set([Math.floor(rnd() * CM.cols), k, (rnd() - 0.5) * 0.5, 0], i * 4);       // which person, size, how far they are turned in their seat
      it.set([d[0] * br, d[1] * br, d[2] * br], i * 3);
    });
    cg.setAttribute('iPos', new THREE.InstancedBufferAttribute(ip, 3)); cg.setAttribute('iInfo', new THREE.InstancedBufferAttribute(ii, 4));
    cg.setAttribute('iTint', new THREE.InstancedBufferAttribute(it, 3)); cg.instanceCount = seats.length;
    const cm = new THREE.MeshBasicMaterial({ map: sheet, alphaTest: 0.5, side: THREE.DoubleSide }); unlit.push(cm);
    const FACE = toWorld(-1, 0);      // the way the seats face (the oval's stand looks along -x)
    cm.onBeforeCompile = sh => {
      sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
        attribute vec3 iPos; attribute vec4 iInfo; attribute vec3 iTint; varying vec3 vTint;`)
        .replace('#include <uv_vertex>', `#include <uv_vertex>
        vec3 toCam = cameraPosition - iPos; float phi = atan(${MIR.toFixed(1)} * (toCam.x * ${FACE[1].toFixed(5)} - toCam.z * ${FACE[0].toFixed(5)}), toCam.x * ${FACE[0].toFixed(5)} + toCam.z * ${FACE[1].toFixed(5)}) - iInfo.z;        // 0 = camera straight in front of the seat
        float row = phi < -0.44 ? 0.0 : (phi > 0.44 ? 2.0 : 1.0);
        vMapUv = vec2((iInfo.x + uv.x) / ${CM.cols.toFixed(1)}, 1.0 - (row + 1.0 - uv.y) / 3.0); vTint = iTint;`)
        .replace('#include <project_vertex>', `vec2 dir = normalize(toCam.xz);
        vec3 wp = iPos + vec3(dir.y, 0.0, -dir.x) * (position.x * ${CM.width.toFixed(3)} * iInfo.y) + vec3(0.0, (position.y * ${CM.height.toFixed(4)} - ${CM.feet.toFixed(3)}) * iInfo.y, 0.0);
        vec4 mvPosition = viewMatrix * vec4(wp, 1.0); gl_Position = projectionMatrix * mvPosition;`);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vTint;')
        .replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.rgb *= vTint * 1.12;');
    };
    const crowd = new THREE.Mesh(cg, cm); crowd.name = 'crowd'; crowd.frustumCulled = false; crowd.castShadow = false; group.add(crowd);
  }

  // ---------------- crew, equipment, standing people: one merged mesh ----------------
  const protos = {};
  g.scene.updateMatrixWorld(true);
  g.scene.traverse(o => {
    if (!o.isMesh) return;
    let top = o; while (top.parent && top.parent !== g.scene) top = top.parent;
    const geo = o.geometry.clone().applyMatrix4(o.matrixWorld);
    (protos[top.name] ||= []).push({ geo: geo.index ? geo.toNonIndexed() : geo, kind: o.material.name });
  });
  const out = { pos: [], nor: [], col: [], uv: [] };
  const n3 = new THREE.Matrix3(), t1 = new THREE.Color(), t2 = new THREE.Color(), t3 = new THREE.Color();
  function place(name, p, yaw = 0, tint = 0xffffff, tint2 = 0xffffff, scale = 1, tilt = 0, fixed = 0xffffff) {
    const parts = protos[name + '_far'] || protos[name]; if (!parts) { console.warn('people: no prototype', name); return; }
    m4.compose(p, q.setFromEuler(e.set(tilt, yaw, 0, 'YXZ')), sc.set(scale, scale, scale)); n3.getNormalMatrix(m4);
    t1.set(tint); t2.set(tint2); t3.set(fixed);
    for (const { geo, kind } of parts) {
      const a = geo.attributes, k = kind === 'tint' ? t1 : kind === 'tint2' ? t2 : t3;
      for (let i = 0; i < a.position.count; i++) {
        v.fromBufferAttribute(a.position, i).applyMatrix4(m4); out.pos.push(v.x, v.y, v.z);
        v.fromBufferAttribute(a.normal, i).applyMatrix3(n3).normalize(); out.nor.push(v.x, v.y, v.z);
        const r = a.color ? a.color.getX(i) : 1, gg = a.color ? a.color.getY(i) : 1, b = a.color ? a.color.getZ(i) : 1;
        out.col.push(r * k.r, gg * k.g, b * k.b);
        if (a.uv) out.uv.push(a.uv.getX(i), a.uv.getY(i)); else out.uv.push(WHITE_UV[0], WHITE_UV[1]);
      }
    }
  }
  const WEAR = [0xffffff, 0xffffff, 0xf0e2d0, 0xcfdcf0, 0xe6cfc6, 0xb9c4d6, 0xd9e6cf, 0x9aa0aa];      // soft dyes over the clothes' own colours
  const face = (dx, dz) => { const [wx, wz] = toWorld(dx, dz); return Math.atan2(-wx, -wz); };       // yaw that turns a prototype's front (-Z) toward (dx, dz), given in the oval's frame
  const TRACK = face(1, 0), AWAY = face(-1, 0);
  const SLAB = oval ? -18 * Math.tan(2 * Math.PI / 180) - 0.02 + 0.03 : 0.01;      // the Highline pit straight is flat
  const TEAMS = [[0x8f241e, 0xd8d5cc], [0x1c3566, 0xc9a227], [0xcfccc2, 0x1e2024], [0x1f4f33, 0xcfccc2], [0xb5622a, 0x1e2024], [0x1c1d20, 0x8f241e], [0xa8882a, 0x1c3566], [0x4d2247, 0xcfccc2]];
  const boxes = road.data.pit.boxes.map(b => b[0]);
  const CREW = [3, 2, 3, 3, 2, 3, 3, 1];
  boxes.forEach((s0, i) => {
    const [ca, cb] = TEAMS[i % TEAMS.length], f = i % 2 ? -1 : 1, j = () => (rnd() - 0.5) * 0.3;
    place('pit_cart', P(s0 - 3.1 * f, -21.0, SLAB), TRACK + j() * 0.3, ca, cb);
    place('tyre_stack4', P(s0 + 1.3 * f, -19.0, SLAB), rnd() * 6, ca, cb);
    place('tyre_stack4', P(s0 + 2.1 * f + j(), -19.05, SLAB), rnd() * 6, ca, cb);
    place('tyre_stack2', P(s0 + 1.7 * f, -19.8 + j(), SLAB), rnd() * 6, ca, cb);
    if (i % 3 !== 1) place('tyre_stack4', P(s0 + 4.2 * f, -18.95, SLAB), rnd() * 6, ca, cb);
    place('air_cart', P(s0 - 0.7 * f, -19.2, SLAB), TRACK + j(), ca, cb);
    place('jack', P(s0 + 0.3 * f, -19.9, SLAB), rnd() * 6, ca, cb);
    place('fuel_can', P(s0 - 1.7 * f, -18.75, SLAB), rnd() * 6, ca, cb); place('fuel_can', P(s0 - 2.05 * f, -18.85, SLAB), rnd() * 6, ca, cb);
    const n = CREW[i], k = () => 0.94 + rnd() * 0.1;
    place('crew_lean', P(s0 - 0.1 * f + j(), -18.76, SLAB), TRACK + j() * 0.4, ca, cb, 0.96);
    if (n > 1) place(i % 2 ? 'crew_crossed' : 'crew_stand', P(s0 - 2.0 * f, -20.2 + j(), SLAB), TRACK + j() * 2, ca, cb, k());
    if (n > 2) (i % 4 === 0 ? place('crew_fuel', P(s0 - 1.3 * f, -19.5, SLAB), TRACK + j(), ca, cb, k()) : place('crew_kneel', P(s0 + 1.7 * f, -20.75, SLAB), face(0.95 * 1, 0) + j(), ca, cb, k()));
    if (i === 2 || i === 5) place('crew_crossed', P(s0 + 3.2 * f, -19.6, SLAB), TRACK + 0.5 * f, ca, cb, k());
  });
  // people on the pit roof deck and at the bleacher front rail
  const DECK = SLAB - 0.03 + 4.3 + 0.28;
  const standers = [];      // Highline: standing people are photo cards (stand_cards), not meshes: [position, facing in the oval frame]
  if (!oval) {
    for (const sg of [-1, 1]) for (let k = 0; k < 9; k++) { const s = sg * (32 + rnd() * 19), rail = rnd() < 0.7; standers.push([P(s, rail ? -22.3 : -23.3 - rnd() * 1.6, DECK), rail ? [1, 0] : [rnd() - 0.3, rnd() - 0.5]]); }
    for (const [a, b] of blocks) for (let k = 0; k < 12; k++) { const s = a + 2 + rnd() * (b - a - 4), rail = rnd() < 0.75; standers.push([P(s, rail ? 13.8 : 14.3 + rnd() * 0.6, HF), rail ? [-1, 0] : [rnd() - 0.5, rnd() < 0.5 ? 1 : -1]]); }
  }
  if (oval) for (const sg of [-1, 1]) for (let k = 0; k < (low ? 2 : 4); k++) {
    const s = sg * (33 + rnd() * 17); const rail = rnd() < 0.6;
    place(rail ? 'person_rail' : 'person_stand', P(s, rail ? -22.34 : -23.2 - rnd() * 1.5, DECK), TRACK + (rnd() - 0.5) * (rail ? 0.2 : 1.6), pick(WEAR), 0xffffff, 0.93 + rnd() * 0.12);
  }
  if (oval) for (const [a, b] of blocks) for (let k = 0; k < (low ? 2 : 3); k++) {
    const s = a + 3 + rnd() * (b - a - 6); const rail = rnd() < 0.65;
    place(rail ? 'person_rail' : 'person_stand', P(s, rail ? 13.86 : 14.3 + rnd() * 0.5, HF), (rail ? AWAY : pick([AWAY, 0, Math.PI])) + (rnd() - 0.5) * 0.3, pick(WEAR), 0xffffff, 0.93 + rnd() * 0.12);
  }
  // starter's stand at the line, outside the outer wall, with the flag marshal
  const gy = road.sample(0, 10.8).y;
  place('starter_stand', P(0, 12.1, gy), AWAY, 0xe8e6e0, 0xb3261e);
  place('person_rail', P(0.1, 12.52, gy + 2.6), AWAY, 0xf2f0ea, 0x1d1f24, 0.97);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(out.pos, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(out.nor, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(out.col, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(out.uv, 2));
  const crew = new THREE.Mesh(geo, figureMat());
  crew.name = 'crew'; crew.castShadow = false;   // behind the pit wall: their shadows are not worth a second pass
  crew.receiveShadow = true; group.add(crew);
  if (!oval && camera) {      // Highline: the pit lane's standing crew and kit are not worth their triangles from the far side of the lap
    const centre = P(0, -20, 0), far = group.userData.endFrame;
    group.userData.endFrame = () => { far?.(); crew.visible = camera.position.distanceToSquared(centre) < 165 * 165; };
  }

  // ---------------- signs: bay numbers, venue name, rail banners (all names invented) ----------------
  const R = await (await fetch(base + 'props/signs.json')).json();
  const st = texLoader.load(base + 'props/signs.jpg'); st.colorSpace = THREE.SRGBColorSpace; st.anisotropy = 4;
  const sp = [], su = [], sn = [];
  function sign(name, s, l, h, w, hh, toward) {      // centre (s, l, h); toward = +1 faces +l (seen from the track on the pit side), -1 faces -l
    const [u0, v0, u1, v1] = R[name]; const d = (toward > 0 ? 1 : -1) * MIR, [nx, nz] = toWorld(toward, 0);      // text runs toward +s on the pit side, toward -s on the stand side
    const a = P(s - d * w / 2, l, h - hh / 2), b = P(s + d * w / 2, l, h - hh / 2), c2 = P(s + d * w / 2, l, h + hh / 2), dd = P(s - d * w / 2, l, h + hh / 2);
    for (const [p, uu, vv] of [[a, u0, v0], [b, u1, v0], [c2, u1, v1], [a, u0, v0], [c2, u1, v1], [dd, u0, v1]]) { sp.push(p.x, p.y, p.z); su.push(uu, vv); sn.push(nx, 0, nz); }
  }
  const TOP = SLAB - 0.03 + 4.3;
  boxes.forEach((s0, i) => sign('bay' + (i + 1), s0, -22.92, TOP - 0.26, 1.15, 0.36, 1));
  if (oval) sign('venue', 0, -25.93, TOP + 2.92, 9.2, 0.52, 1);
  let ad = 0;
  for (const [a, b] of blocks) for (let s = a + 5.5; s + 6.4 < b; s += 13.2) {
    if (blocks[0][0] === a ? Math.abs(s + 76) < 3 : false) continue;
    sign('ad' + (ad++ % 6), s + 3.2, 13.385, HF + 0.6, 6.4, 0.8, -1);
  }
  const sg = new THREE.BufferGeometry();
  sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3)); sg.setAttribute('uv', new THREE.Float32BufferAttribute(su, 2)); sg.setAttribute('normal', new THREE.Float32BufferAttribute(sn, 3));
  const signs = new THREE.Mesh(sg, new THREE.MeshStandardMaterial({ map: st, roughness: 0.6 }));
  signs.name = 'signs'; signs.receiveShadow = true; group.add(signs);
  if (!oval) await highline();

  group.userData.stats = { crowd: seats.length, standing: standers.length, crowdTris: (seats.length + standers.length) * 2, staticTris: out.pos.length / 9, signTris: sp.length / 9 };
  return group;

  // ---------------- Highline Eight only (turn 12): venue name, the spectator galleries on the bridge, everyone on their feet ----------------
  async function highline() {
    // the venue name over race control, painted here (no extra download)
    const can = document.createElement('canvas'); can.width = 1024; can.height = 64; const ctx = can.getContext('2d');
    ctx.fillStyle = '#10161a'; ctx.fillRect(0, 0, 1024, 64); ctx.fillStyle = '#f2efe6'; ctx.font = 'italic 900 46px Arial'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('H I G H L I N E   E I G H T', 512, 34); ctx.fillStyle = '#ffd441'; ctx.fillRect(0, 58, 1024, 6);
    const vt = new THREE.CanvasTexture(can); vt.colorSpace = THREE.SRGBColorSpace; vt.anisotropy = 4;
    { const d = MIR, s = 0, l = -25.93, h = TOP + 2.92, w = 9.6, hh = 0.6, [nx, nz] = toWorld(1, 0);
      const a = P(s - d * w / 2, l, h - hh / 2), b = P(s + d * w / 2, l, h - hh / 2), c2 = P(s + d * w / 2, l, h + hh / 2), dd = P(s - d * w / 2, l, h + hh / 2);
      const vg = new THREE.BufferGeometry(); vg.setAttribute('position', new THREE.Float32BufferAttribute([a, b, c2, a, c2, dd].flatMap(p => [p.x, p.y, p.z]), 3));
      vg.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1], 2)); vg.setAttribute('normal', new THREE.Float32BufferAttribute(Array(6).fill([nx, 0, nz]).flat(), 3));
      const vm = new THREE.Mesh(vg, new THREE.MeshStandardMaterial({ map: vt, roughness: 0.6, side: THREE.DoubleSide })); vm.name = 'venue'; group.add(vm); }
    // Spectator galleries: steel walkways hung OUTSIDE both parapets of the bridge deck (the parapet and its guard rail stay between
    // people and cars; nothing is added to any surface a car can reach). Skewed like the deck: CONTRACT "Figure-8".
    const B = [], bn = [];
    const box = (c, ax, ay, az, hx, hy, hz) => {      // centre, three unit axes, half sizes
      const k = [[-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1], [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]].map(([i, j, m]) => c.clone().addScaledVector(ax, i * hx).addScaledVector(ay, j * hy).addScaledVector(az, m * hz));
      for (const [q, n, sgn] of [[[0, 3, 2, 1], az, -1], [[4, 5, 6, 7], az, 1], [[0, 1, 5, 4], ay, -1], [[3, 7, 6, 2], ay, 1], [[0, 4, 7, 3], ax, -1], [[1, 2, 6, 5], ax, 1]])
        for (const i of [0, 1, 2, 0, 2, 3]) { const p = k[q[i]]; B.push(p.x, p.y, p.z); bn.push(n.x * sgn, n.y * sgn, n.z * sgn); }
    };
    const UP = new THREE.Vector3(0, 1, 0);
    for (const [sg, s0, s1] of [[-1, 930, 1017], [1, 901.5, 988.5]]) {
      const fr = s => { const p = road.sample(s, 0); return { o: new THREE.Vector3(p.x, p.y, p.z), r: new THREE.Vector3(p.rx, 0, p.rz).normalize(), f: new THREE.Vector3(p.rz, 0, -p.rx).normalize() }; };
      const at = (F, l, h) => F.o.clone().addScaledVector(F.r, l).addScaledVector(UP, h + 0.45);      // the walkway stands 0.45 m above the road so people see over the parapet
      for (let s = s0; s < s1 - 0.01; s += 2.9) {
        const F = fr(s + 1.45), len = Math.min(2.9, s1 - s) / 2;
        box(at(F, sg * 12.3, -0.06), F.f, UP, F.r, len, 0.05, 1.42);                           // deck plate
        box(at(F, sg * 13.68, 0.07), F.f, UP, F.r, len, 0.08, 0.02);                           // toe board
        for (const h of [0.58, 1.12]) box(at(F, sg * 13.68, h), F.f, UP, F.r, len, 0.025, 0.025);   // rails
        const G = fr(s); box(at(G, sg * 13.68, 0.56), G.f, UP, G.r, 0.03, 0.58, 0.03);        // post
        box(at(G, sg * 12.3, -0.22), G.f, UP, G.r, 0.05, 0.11, 1.42);                          // cantilever beam under the plate
      }
      const n = low ? 40 : 72;
      for (let k = 0; k < n; k++) {
        const s = s0 + 1 + (s1 - s0 - 2) * (k + rnd() * 0.8) / n, out = rnd() < 0.62, F = fr(s), d = out ? F.r.clone().multiplyScalar(sg) : F.r.clone().multiplyScalar(-sg);
        if (rnd() < 0.14) continue;
        standers.push([at(F, sg * (out ? 13.3 - rnd() * 0.15 : 11.35 + rnd() * 0.5), 0), null, [d.x + (rnd() - 0.5) * 0.5, d.z + (rnd() - 0.5) * 0.5]]);
      }
    }
    const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute(B, 3)); gg.setAttribute('normal', new THREE.Float32BufferAttribute(bn, 3));
    const gallery = new THREE.Mesh(gg, new THREE.MeshStandardMaterial({ color: 0x6f757a, metalness: 0.55, roughness: 0.55 })); gallery.name = 'gallery'; gallery.castShadow = true; gallery.receiveShadow = true; group.add(gallery);
    // everyone standing: one mesh of photo cards, four sides each (the fourth is the back), turned toward the camera
    const CM = await (await fetch(base + 'props/stand_cards.json')).json();
    const sheet = await texLoader.loadAsync(base + 'props/stand_cards.webp'); sheet.colorSpace = THREE.SRGBColorSpace; sheet.anisotropy = 2;
    const list = low ? standers.filter((_, i) => i % 3 !== 2) : standers, N = list.length;
    const cg = new THREE.InstancedBufferGeometry();
    cg.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, 0.5, 1, 0, -0.5, 0, 0, 0.5, 1, 0, -0.5, 1, 0], 3));
    cg.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1], 2));
    const ip = new Float32Array(N * 3), ii = new Float32Array(N * 4), it = new Float32Array(N * 3), fa = new Float32Array(N * 2);
    const DYES = [[1, 1, 1], [1, 1, 1], [1, 0.93, 0.86], [0.86, 0.93, 1], [0.92, 1, 0.9], [1, 0.86, 0.86], [0.8, 0.8, 0.84], [1, 0.97, 0.8]];
    list.forEach(([p, inFrame, world], i) => {
      ip.set([p.x, p.y, p.z], i * 3);
      const w = world || toWorld(inFrame[0], inFrame[1]), n = Math.hypot(w[0], w[1]) || 1; fa.set([w[0] / n, w[1] / n], i * 2);
      const d = pick(DYES), br = 0.82 + rnd() * 0.3;
      ii.set([Math.floor(rnd() * CM.cols), 0.9 + rnd() * 0.14, 0, 0], i * 4); it.set([d[0] * br, d[1] * br, d[2] * br], i * 3);
    });
    cg.setAttribute('iPos', new THREE.InstancedBufferAttribute(ip, 3)); cg.setAttribute('iInfo', new THREE.InstancedBufferAttribute(ii, 4));
    cg.setAttribute('iTint', new THREE.InstancedBufferAttribute(it, 3)); cg.setAttribute('iFace', new THREE.InstancedBufferAttribute(fa, 2)); cg.instanceCount = N;
    const sm = new THREE.MeshBasicMaterial({ map: sheet, alphaTest: 0.5, side: THREE.DoubleSide }); unlit.push(sm);
    sm.onBeforeCompile = sh => {
      sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
        attribute vec3 iPos; attribute vec4 iInfo; attribute vec3 iTint; attribute vec2 iFace; varying vec3 vTint;`)
        .replace('#include <uv_vertex>', `#include <uv_vertex>
        vec3 toCam = cameraPosition - iPos; float phi = atan(${MIR.toFixed(1)} * (toCam.x * iFace.y - toCam.z * iFace.x), toCam.x * iFace.x + toCam.z * iFace.y);
        float row = abs(phi) > 2.0 ? 3.0 : (phi < -0.44 ? 0.0 : (phi > 0.44 ? 2.0 : 1.0));
        vMapUv = vec2((iInfo.x + uv.x) / ${CM.cols.toFixed(1)}, 1.0 - (row + 1.0 - uv.y) / ${CM.rows.toFixed(1)}); vTint = iTint;`)
        .replace('#include <project_vertex>', `vec2 dir = normalize(toCam.xz);
        vec3 wp = iPos + vec3(dir.y, 0.0, -dir.x) * (position.x * ${CM.width.toFixed(3)} * iInfo.y) + vec3(0.0, (position.y * ${CM.height.toFixed(4)} - ${CM.feet.toFixed(3)}) * iInfo.y, 0.0);
        vec4 mvPosition = viewMatrix * vec4(wp, 1.0); gl_Position = projectionMatrix * mvPosition;`);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vTint;')
        .replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.rgb *= vTint * 1.12;');
    };
    const standing = new THREE.Mesh(cg, sm); standing.name = 'standing'; standing.frustumCulled = false; group.add(standing);
  }
}
