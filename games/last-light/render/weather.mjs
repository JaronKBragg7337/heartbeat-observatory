// Rainy night (Fable, turn 12). look.setWeather(frame) lands here; the frame comes from Astra's game/weather.mjs (CONTRACT.md, turn 8).
// The game owns grip, bridge cover, lamp levels and where spray starts. This file owns what you see:
//   night sky and floodlights, wet asphalt (shader switch in look.mjs), falling rain, wheel spray, lamp glow and the lamps' streaks on the wet road.
// Cost on a phone: one extra light (the driver's headlamps), one mesh of rain, one mesh for every glow / streak / spray puff. Dry races never run any of it.
export function createWeather({ THREE, scene, camera, renderer, sun, cars, WET, quality, getRoad, getMats, unlit, getPeople, getFocus }) {
  let ready = false, rain, fx, spot, lastTime = null, masts = [];
  const low = quality === 'low', lastCam = new THREE.Vector3(), camVel = new THREE.Vector3();
  const QMAX = 150;
  const fogColor = new THREE.Color(0x0b1119);

  function begin() {
    ready = true;
    const road = getRoad(), side = road.data.pit.side, oval = road.data.id === 'oval';
    // ---- sky and light: overcast night, the venue's floodlights do the work ----
    scene.background = fogColor.clone().multiplyScalar(0.75);
    scene.fog = new THREE.FogExp2(fogColor.getHex(), 0.006);
    const es = new THREE.Scene();
    es.add(new THREE.Mesh(new THREE.SphereGeometry(60, 24, 12), new THREE.MeshBasicMaterial({ color: 0x0c121c, side: THREE.BackSide })));
    const bank = new THREE.MeshBasicMaterial({ color: new THREE.Color(9, 8.6, 7.8) }), warm = new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 2.3, 1.3) });
    for (let k = 0; k < 16; k++) {       // floodlight banks low round the horizon (they are what the wet road and the paint mirror)
      const a = k / 16 * Math.PI * 2 + 0.3, b = new THREE.Mesh(new THREE.BoxGeometry(3.0, 1.1, 0.4), k % 4 === 3 ? warm : bank);
      b.position.set(Math.cos(a) * 50, 9 + (k % 3) * 5, Math.sin(a) * 50); b.lookAt(0, 0, 0); es.add(b);
    }
    const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(es, 0.035).texture; pm.dispose();
    scene.environmentIntensity = 0.85;
    sun.color.set(0xd6e4ff); sun.intensity = 1.8;
    renderer.toneMappingExposure = 1.0;
    WET.value = 1;
    const mats = getMats();
    for (const [n, m] of Object.entries(mats)) {
      if (/^(apron|slab|concrete)/.test(n)) { m.roughness = 0.55; m.color.multiplyScalar(0.62); }
      if (n === 'lamp') { m.emissive.set(0xfff6e4); m.emissiveIntensity = 6; }
      if (n === 'glassb') { m.emissive.set(0xffd9a0); m.emissiveIntensity = 0.55; }
      if (n === 'wall') m.color.multiplyScalar(0.8);
    }
    for (const m of unlit) m.color.multiplyScalar(0.085);
    getPeople()?.userData.setNight?.(0.34);
    // ---- the driver's headlamps: the one real extra light ----
    // set high and narrow so the road right under the nose is outside the beam (a low, physically placed lamp only grazes the road)
    spot = new THREE.SpotLight(0xfff0d8, 780, 110, 0.25, 1, 1); scene.add(spot, spot.target);
    // ---- where the floodlight masts are (same numbers as blender/build_oval.py and build_eight.py) ----
    const at = (l, s, h) => { if (oval) return new THREE.Vector3(104 + l, h, -s); const p = road.sample(s, -side * l); return new THREE.Vector3(p.x, p.y + h, p.z); };
    for (const s of [-150, -75, 0, 75, 150]) masts.push(at(31.0, s, 26.4));
    for (const s of oval ? [-110, 0, 110] : [-30, 55, 135]) masts.push(at(-39.5, s, 24.4));

    // ---- rain: streaks in a box that travels with the camera (the drops themselves stay put in the world) ----
    const N = low ? 1100 : 2200, pos = new Float32Array(N * 12), cor = new Float32Array(N * 8), idx = new Uint16Array(N * 6);
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < N; i++) {
      const x = rnd(), y = rnd(), z = rnd();
      for (let k = 0; k < 4; k++) { pos.set([x, y, z], i * 12 + k * 3); cor.set([k % 2 ? 1 : -1, k < 2 ? 0 : 1], i * 8 + k * 2); }
      idx.set([i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 2, i * 4 + 1, i * 4 + 3], i * 6);
    }
    const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); rg.setAttribute('aCorner', new THREE.BufferAttribute(cor, 2)); rg.setIndex(new THREE.BufferAttribute(idx, 1));
    rain = new THREE.Mesh(rg, new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 }, uCam: { value: new THREE.Vector3() }, uBox: { value: new THREE.Vector3(26, 15, 26) }, uVel: { value: new THREE.Vector3(-2.2, -17.5, 1.1) }, uRel: { value: new THREE.Vector3() }, uOpacity: { value: 0.5 } },
      vertexShader: `uniform float uTime; uniform vec3 uCam, uBox, uVel, uRel; attribute vec2 aCorner; varying float vA;
        void main() {
          vec3 w = position * uBox + uVel * uTime;
          vec3 r = mod(w - uCam + uBox * 0.5, uBox) - uBox * 0.5;
          vec4 p0 = viewMatrix * vec4(uCam + r, 1.0);
          vec3 d = (viewMatrix * vec4(uRel, 0.0)).xyz * 0.03;                       // one 1/33 s exposure of the drop as the camera sees it move
          vec3 sd = normalize(cross(d, p0.xyz) + vec3(1e-5));
          vec3 p = p0.xyz - d * aCorner.y + sd * aCorner.x * 0.0065;
          float dist = length(p0.xyz);
          vA = smoothstep(13.0, 8.0, dist) * smoothstep(0.5, 1.6, dist) * (1.0 - 0.6 * aCorner.y);
          gl_Position = projectionMatrix * vec4(p, 1.0);
        }`,
      fragmentShader: `uniform float uOpacity; varying float vA; void main() { gl_FragColor = vec4(vec3(0.72, 0.8, 0.95) * vA * uOpacity, 1.0); }`,
      blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide,
    }));
    rain.frustumCulled = false; rain.renderOrder = 6; rain.name = 'rain'; scene.add(rain);

    // ---- one mesh for every glow, streak and puff ----
    const can = document.createElement('canvas'); can.width = 128; can.height = 64; const ctx = can.getContext('2d');
    let g = ctx.createRadialGradient(32, 32, 0, 32, 32, 31); g.addColorStop(0, '#ffffffff'); g.addColorStop(0.35, '#ffffff70'); g.addColorStop(1, '#ffffff00'); ctx.fillStyle = g; ctx.fillRect(0, 0, 64, 64);
    const id = ctx.getImageData(64, 0, 64, 64);      // streak: bright at v = 0 (under the lamp), fading along and to the sides
    for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) { const u = Math.abs(x - 31.5) / 31.5, v = y / 63, a = Math.pow(1 - v, 1.7) * Math.pow(Math.max(0, 1 - u * u), 2) * Math.min(1, v * 7); id.data.set([255, 255, 255, 255 * a], (y * 64 + x) * 4); }
    ctx.putImageData(id, 64, 0);
    const tex = new THREE.CanvasTexture(can); tex.colorSpace = THREE.SRGBColorSpace; tex.flipY = false;
    const fg = new THREE.BufferGeometry();
    fg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(QMAX * 12), 3).setUsage(THREE.DynamicDrawUsage));
    fg.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(QMAX * 8), 2).setUsage(THREE.DynamicDrawUsage));
    fg.setAttribute('color', new THREE.BufferAttribute(new Float32Array(QMAX * 12), 3).setUsage(THREE.DynamicDrawUsage));
    const fi = new Uint16Array(QMAX * 6); for (let i = 0; i < QMAX; i++) fi.set([i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 2, i * 4 + 1, i * 4 + 3], i * 6);
    fg.setIndex(new THREE.BufferAttribute(fi, 1));
    fx = new THREE.Mesh(fg, new THREE.MeshBasicMaterial({ map: tex, vertexColors: true, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }));
    fx.frustumCulled = false; fx.renderOrder = 5; fx.name = 'night_fx'; scene.add(fx);
  }

  // ---- filling the glow mesh ----
  let q = 0;
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), d = new THREE.Vector3(), right = new THREE.Vector3(), up = new THREE.Vector3(), v = new THREE.Vector3(), cl = new THREE.Vector3(), dir = new THREE.Vector3(), per = new THREE.Vector3();
  function quad(p0, p1, p2, p3, cell, r, g, bl) {      // p0,p1 = near edge (v 0), p2,p3 = far edge (v 1)
    if (q >= QMAX) return;
    const P = fx.geometry.attributes.position.array, U = fx.geometry.attributes.uv.array, C = fx.geometry.attributes.color.array, u0 = cell * 0.5, u1 = u0 + 0.5;
    P.set([p0.x, p0.y, p0.z, p1.x, p1.y, p1.z, p2.x, p2.y, p2.z, p3.x, p3.y, p3.z], q * 12);
    U.set([u0, 0, u1, 0, u0, 1, u1, 1], q * 8);
    for (let k = 0; k < 4; k++) C.set([r, g, bl], q * 12 + k * 3);
    q++;
  }
  function glow(p, size, r, g, bl) {      // a soft disc facing the camera
    a.copy(p).addScaledVector(right, -size).addScaledVector(up, -size); b.copy(p).addScaledVector(right, size).addScaledVector(up, -size);
    c.copy(p).addScaledVector(right, -size).addScaledVector(up, size); d.copy(p).addScaledVector(right, size).addScaledVector(up, size);
    quad(a, b, c, d, 0, r, g, bl);
  }
  function onRoad(root, x0, z0, dx, dz, len, w0, w1, cell, r, g, bl) {      // a quad lying on the road in the car's own plane
    per.set(-dz, 0, dx);
    a.set(x0 - per.x * w0, 0.035, z0 - per.z * w0); b.set(x0 + per.x * w0, 0.035, z0 + per.z * w0);
    c.set(x0 + dx * len - per.x * w1, 0.035, z0 + dz * len - per.z * w1); d.set(x0 + dx * len + per.x * w1, 0.035, z0 + dz * len + per.z * w1);
    for (const p of [a, b, c, d]) root.localToWorld(p);
    quad(a, b, c, d, cell, r, g, bl);
  }

  let frame = null;
  // set() keeps the newest frame; draw() runs inside look.render(), after the game has placed the cars and the camera for this picture
  return { set(f) { frame = f && (f.wet || f.night) ? f : null; if (frame && !ready) begin(); }, draw };
  function draw() {
    if (!frame) return;
    const t = frame.time || 0, dt = lastTime === null ? 0 : t - lastTime; lastTime = t;
    camera.updateMatrixWorld();
    camVel.copy(camera.position).sub(lastCam); lastCam.copy(camera.position);
    if (dt > 1e-4 && dt < 0.2 && camVel.lengthSq() < 64) camVel.multiplyScalar(1 / dt); else camVel.set(0, 0, 0);
    const haze = 1.55 / Math.max(40, frame.visibility);
    scene.fog.density = haze;
    // rain
    const U = rain.material.uniforms; U.uTime.value = t; U.uCam.value.copy(camera.position); U.uRel.value.copy(U.uVel.value).sub(camVel);
    U.uOpacity.value = 0.62 * (frame.cameraRain ?? frame.rain ?? 0.8); rain.visible = U.uOpacity.value > 0.01;
    // driver's headlamps
    const me = getFocus();
    if (me) { spot.position.set(0, 1.3, -1.7); me.root.localToWorld(spot.position); spot.target.position.set(0, 0, -40); me.root.localToWorld(spot.target.position); spot.intensity = 270 * (frame.head ?? 3); }
    // glows, streaks, spray
    q = 0;
    right.setFromMatrixColumn(camera.matrixWorld, 0); up.setFromMatrixColumn(camera.matrixWorld, 1);
    const see = p => { const dd = camera.position.distanceTo(p) * haze; return Math.exp(-dd * dd * 0.55); };
    for (const m of masts) { const k = 0.35 + 0.65 * see(m); glow(m, 6.5, 1.0 * k, 0.96 * k, 0.86 * k); glow(m, 1.6, 1.4 * k, 1.35 * k, 1.25 * k); }
    const head = (frame.head ?? 3) / 3, tail = (frame.tail ?? 1.5) / 1.5;
    cars.forEach((car, i) => {
      if (!car.root.visible) return;
      const dist = camera.position.distanceTo(car.root.position); if (dist > 220) return;
      const k = see(car.root.position); if (k < 0.02) return;
      cl.copy(camera.position); car.root.worldToLocal(cl);                       // the camera in the car's own space (-z = nose)
      const braking = (car.materials.lamp_brake?.emissiveIntensity || 0) > 1 ? 1 : 0;
      // tail lamps: red streak on the wet road toward the viewer, small halo
      dir.set(cl.x, 0, cl.z - 2.2); let L = dir.length(); dir.multiplyScalar(1 / (L || 1));
      let f = Math.max(0, Math.min(1, dir.z * 1.6 + 0.2)) * k * tail * (1 + 1.3 * braking);
      if (f > 0.02) {
        onRoad(car.root, 0, 2.3, dir.x, dir.z, Math.min(11, 1.8 + L * 0.42), 0.95, 0.75, 1, 0.9 * f, 0.05 * f, 0.02 * f);
        v.set(0, 0.74, 2.3); car.root.localToWorld(v); glow(v, 0.8 + 0.25 * braking, 0.3 * f, 0.018 * f, 0.009 * f);
      }
      // headlamps: white streak toward a viewer ahead, halo, and the pool they throw on the road
      dir.set(cl.x, 0, cl.z + 2.2); L = dir.length(); dir.multiplyScalar(1 / (L || 1));
      f = Math.max(0, Math.min(1, -dir.z * 1.6 + 0.1)) * k * head;
      if (f > 0.02) {
        onRoad(car.root, 0, -2.25, dir.x, dir.z, Math.min(14, 2.2 + L * 0.5), 0.8, 0.55, 1, 0.5 * f, 0.47 * f, 0.42 * f);
        v.set(0, 0.66, -2.25); car.root.localToWorld(v); glow(v, 1.7, 0.85 * f, 0.82 * f, 0.72 * f);
      }
      if (dist < 120) onRoad(car.root, 0, -2.0, 0, -1, 19, 1.9, 4.6, 1, 0.3 * k * head, 0.285 * k * head, 0.24 * k * head);
    });
    // spray: soft puffs strung out behind the rear wheels, lit by whatever is around (kept faint: it is night)
    for (const s of frame.spray || []) {
      const car = cars[s.owner]; if (!car || !car.root.visible) continue;
      const dist = camera.position.distanceTo(car.root.position); if (dist > 150) continue;
      const k = see(car.root.position) * s.strength, n = dist < 60 ? 7 : 3;
      for (let j = 0; j < n; j++) {
        const age = (t * 1.9 + j / n + s.owner * 0.37) % 1, wob = Math.sin(j * 12.9898 + s.owner * 4.1) * 0.5;
        v.set((j % 2 ? 0.7 : -0.7) + wob * (0.3 + age), 0.22 + age * (0.55 + s.strength * 0.75), 1.6 + age * (2.2 + s.speed * 0.13)); car.root.localToWorld(v);
        const near = Math.min(1, Math.max(0, (camera.position.distanceTo(v) - 2.5) / 9));      // a puff right in front of the lens would be a white disc: let it thin out
        const e = 0.07 * k * (1 - age) * Math.min(1, age * 6 + 0.15) * near * near;
        if (e > 0.002) glow(v, 0.55 + age * (1.3 + s.strength * 0.8), e * 0.82, e * 0.9, e);
      }
    }
    const pos = fx.geometry.attributes.position; pos.needsUpdate = true; fx.geometry.attributes.uv.needsUpdate = true; fx.geometry.attributes.color.needsUpdate = true;
    fx.geometry.setDrawRange(0, q * 6);
  }
}
