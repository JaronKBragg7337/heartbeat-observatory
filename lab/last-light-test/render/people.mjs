// People and life around the oval (Fable). Called by look.mjs at the end of loadTrack; switch off with { people: false }.
// Crowd = one mesh of photo cards of real seated people (turn 7). Crew, equipment, starter's stand = ONE merged mesh built here
// from the prototypes in assets/props/people.glb (blender/build_people.py); the figures are real human shapes sharing one picture. Signs = one mesh from assets/props/signs.jpg.
// Nothing here stands on a surface a car can reach: crew are behind the pit wall, the rest is outside the outer wall.
export async function addPeople({ THREE, scene, road, gltf, texLoader, base, quality, id }) {
  const low = quality === 'low';
  let seed = 20261212; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const pick = a => a[Math.floor(rnd() * a.length)];
  const X0 = 104;                                    // front straight: x = 104 + l, z = -s
  const P = (s, l, h) => new THREE.Vector3(X0 + l, h, -s);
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
    const src = g.scene.getObjectByName(pose); if (!src) return null;
    const o = src.clone();
    o.traverse(m => { if (!m.isMesh) return; const n = m.material.name; m.material = figureMat(n === 'tint' ? tint : n === 'tint2' ? tint2 : 0xffffff); m.castShadow = true; m.receiveShadow = true; });
    return o;
  };
  if (id !== 'oval') return; // Keep the moving crew available without oval scenery.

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
    const cm = new THREE.MeshBasicMaterial({ map: sheet, alphaTest: 0.5, side: THREE.DoubleSide });
    cm.onBeforeCompile = sh => {
      sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
        attribute vec3 iPos; attribute vec4 iInfo; attribute vec3 iTint; varying vec3 vTint;`)
        .replace('#include <uv_vertex>', `#include <uv_vertex>
        vec3 toCam = cameraPosition - iPos; float phi = atan(toCam.z, -toCam.x) - iInfo.z;        // 0 = camera straight in front of the seat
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
  const face = (dx, dz) => Math.atan2(-dx, -dz);       // yaw that turns a prototype's front (-Z) toward (dx, dz)
  const TRACK = face(1, 0), AWAY = face(-1, 0);
  const SLAB = -18 * Math.tan(2 * Math.PI / 180) - 0.02 + 0.03;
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
  for (const sg of [-1, 1]) for (let k = 0; k < (low ? 2 : 4); k++) {
    const s = sg * (33 + rnd() * 17); const rail = rnd() < 0.6;
    place(rail ? 'person_rail' : 'person_stand', P(s, rail ? -22.34 : -23.2 - rnd() * 1.5, DECK), TRACK + (rnd() - 0.5) * (rail ? 0.2 : 1.6), pick(WEAR), 0xffffff, 0.93 + rnd() * 0.12);
  }
  for (const [a, b] of blocks) for (let k = 0; k < (low ? 2 : 3); k++) {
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

  // ---------------- signs: bay numbers, venue name, rail banners (all names invented) ----------------
  const R = await (await fetch(base + 'props/signs.json')).json();
  const st = texLoader.load(base + 'props/signs.jpg'); st.colorSpace = THREE.SRGBColorSpace; st.anisotropy = 4;
  const sp = [], su = [], sn = [];
  function sign(name, s, l, h, w, hh, toward) {      // centre (s, l, h); toward = +1 faces +l (seen from the track on the pit side), -1 faces -l
    const [u0, v0, u1, v1] = R[name]; const d = toward > 0 ? 1 : -1;      // text runs toward +s on the pit side, toward -s on the stand side
    const a = P(s - d * w / 2, l, h - hh / 2), b = P(s + d * w / 2, l, h - hh / 2), c2 = P(s + d * w / 2, l, h + hh / 2), dd = P(s - d * w / 2, l, h + hh / 2);
    for (const [p, uu, vv] of [[a, u0, v0], [b, u1, v0], [c2, u1, v1], [a, u0, v0], [c2, u1, v1], [dd, u0, v1]]) { sp.push(p.x, p.y, p.z); su.push(uu, vv); sn.push(toward, 0, 0); }
  }
  const TOP = SLAB - 0.03 + 4.3;
  boxes.forEach((s0, i) => sign('bay' + (i + 1), s0, -22.92, TOP - 0.26, 1.15, 0.36, 1));
  sign('venue', 0, -25.93, TOP + 2.92, 9.2, 0.52, 1);
  let ad = 0;
  for (const [a, b] of blocks) for (let s = a + 5.5; s + 6.4 < b; s += 13.2) {
    if (blocks[0][0] === a ? Math.abs(s + 76) < 3 : false) continue;
    sign('ad' + (ad++ % 6), s + 3.2, 13.385, HF + 0.6, 6.4, 0.8, -1);
  }
  const sg = new THREE.BufferGeometry();
  sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3)); sg.setAttribute('uv', new THREE.Float32BufferAttribute(su, 2)); sg.setAttribute('normal', new THREE.Float32BufferAttribute(sn, 3));
  const signs = new THREE.Mesh(sg, new THREE.MeshStandardMaterial({ map: st, roughness: 0.6 }));
  signs.name = 'signs'; signs.receiveShadow = true; group.add(signs);
  group.userData.stats = { crowd: seats.length, crowdTris: seats.length * 2, staticTris: out.pos.length / 9, signTris: sp.length / 9 };
  return group;
}
