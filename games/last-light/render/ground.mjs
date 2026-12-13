// Ground of a track (Fable owns this file): varied grass with real soil under it, the baked sun-shadow map,
// and the grass clumps that stand on it. Used by look.mjs.
//
// How the ground gets its variety: four real materials (closed turf and thin turf over soil, both rendered from a grass scan,
// plus photographed dry straw and bare compact soil; all CC0, see assets/CREDITS.md) are mixed per pixel in WORLD space by three
// noise fields from tex/ground_noise.png. The same noise file is read here in JS to place the clumps, so a
// clump never stands on a bare patch and is tinted like the ground under it.
// Each ground vertex carries uv = (wear, l): wear 0..1 is high where grass meets paving or a wall foot,
// l is the signed distance from the centreline in metres (used for mowing stripes and the infield service track).

const GLSL_COMMON = /* glsl */`
uniform sampler2D gNoise; uniform sampler2D gThin; uniform sampler2D gDry; uniform sampler2D gSoil;
uniform sampler2D gSun; uniform vec4 gSunBox; uniform float gSunOn;
varying vec3 gW; varying vec2 gUv2;
float gLum(vec3 c) { return dot(c, vec3(0.3, 0.55, 0.15)); }
// zones.x = thin grass over soil, zones.y = dry straw, zones.z = bare soil, zones.w = clump health 0..1
vec4 gZones(vec2 wp, float wear, float l) {
  vec4 nA = texture2D(gNoise, wp / 173.0);
  vec4 nB = texture2D(gNoise, wp / 41.0 + vec2(0.31, 0.67));
  vec4 nC = texture2D(gNoise, wp / 9.0 + vec2(0.13, 0.41));
  float nE = texture2D(gNoise, wp.yx / 37.0 + vec2(0.53, 0.19)).g;
  float meadow = smoothstep(30.0, 60.0, l);                               // outside the mown area
  float thin = smoothstep(0.44, 0.72, nB.b * 0.55 + nC.r * 0.45 + wear * 0.55 + meadow * 0.08);
  float dry = smoothstep(0.55, 0.78, nA.g * 0.6 + nB.r * 0.4 + meadow * 0.12);
  float bare = smoothstep(0.77, 0.88, nE * 0.45 + nC.g * 0.30 + nA.b * 0.25 + wear * 0.42);
  float path = abs(l + 44.0);                                             // two-rut service track round the infield
  float rut = smoothstep(1.25, 1.0, path) * smoothstep(0.30, 0.55, path);
  bare = max(bare, rut * (0.55 + 0.45 * nC.b));
  thin = max(thin, smoothstep(2.6, 1.2, path) * 0.85);
  return vec4(thin, dry, bare, nA.r * 0.55 + nB.g * 0.45);
}
`;

const GLSL_GROUND_COLOR = /* glsl */`
{
  vec2 wp = gW.xz; float wear = gUv2.x, l = gUv2.y;
  float dist = length(vViewPosition);
  vec4 z = gZones(wp, wear, l);
  vec4 nD = texture2D(gNoise, wp / 3.1 + vec2(0.7, 0.2));
  float farK = smoothstep(8.0, 70.0, dist);
  vec3 lushN = texture2D(map, wp / 4.0).rgb, lushF = texture2D(map, wp.yx / 17.3 + 0.37).rgb;
  vec3 lush = mix(lushN, lushF, 0.25 + 0.6 * farK);
  vec3 thinT = mix(texture2D(gThin, wp / 3.6).rgb, texture2D(gThin, wp.yx / 13.1 + 0.6).rgb, 0.6 * farK);
  vec3 dryT = texture2D(gDry, wp / 3.7).rgb;
  vec3 soilT = mix(texture2D(gSoil, wp / 2.1).rgb, texture2D(gSoil, wp / 8.3 + 0.21).rgb, 0.5 * farK);
  vec3 cLush = lush * mix(vec3(1.55, 2.70, 1.25), vec3(2.55, 4.05, 1.75), z.w) * (0.84 + 0.34 * nD.r);
  cLush = mix(cLush, cLush * vec3(1.32, 1.06, 0.72), smoothstep(0.55, 0.95, nD.b) * 0.55);      // yellower in places
  vec3 cThin = thinT * vec3(1.75, 1.72, 1.25) * (0.9 + 0.3 * z.w);
  vec3 cDry = dryT * vec3(0.50, 0.45, 0.25);
  vec3 cSoil = soilT * vec3(1.75, 1.32, 0.95) * (0.8 + 0.4 * nD.g);
  float lum = gLum(lushN) * 12.0;                                       // about 0.3..0.7: tall blades resist wear
  float thin = smoothstep(0.15, 0.85, z.x + (0.5 - lum) * 0.5);
  float bare = smoothstep(0.35, 0.65, z.z + (0.5 - lum) * 0.5 + (nD.b - 0.5) * 0.25);
  vec3 c = mix(cLush, cThin, thin);
  c = mix(c, mix(cDry, c * vec3(1.5, 1.15, 0.7), 0.45), z.y * (0.6 + 0.4 * nD.g));
  float mown = (1.0 - smoothstep(30.0, 48.0, l)) * (1.0 - bare);
  c *= 1.0 + mown * 0.085 * (step(0.5, fract(l / 4.4)) * 2.0 - 1.0);    // mowing stripes run with the track
  c = mix(c, cSoil, bare);
  diffuseColor.rgb *= c;
  gBare = max(bare, thin * 0.5);
}
`;

export function createGround({ THREE, tex, texLoader, base, quality }) {
  const U = {
    gNoise: { value: null }, gThin: { value: null }, gDry: { value: null }, gSoil: { value: null },
    gSun: { value: null }, gSunBox: { value: new THREE.Vector4(0, 0, 1, 1) }, gSunOn: { value: 0 },
  };
  let noisePx = null, hasSun = false;
  const white = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); white.needsUpdate = true;
  U.gSun.value = white;

  async function load(id) {
    const n = tex('ground_noise.png', false); n.minFilter = THREE.LinearFilter; n.generateMipmaps = false; U.gNoise.value = n;
    U.gThin.value = tex('lawn_thin.jpg', true); U.gDry.value = tex('withered_grass_diff.jpg', true); U.gSoil.value = tex('brown_mud_02_diff.jpg', true);
    // the same noise, readable in JS
    const img = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = base + 'tex/ground_noise.png'; });
    const cv = document.createElement('canvas'); cv.width = img.width; cv.height = img.height;
    const cx = cv.getContext('2d', { willReadFrequently: true }); cx.drawImage(img, 0, 0);
    noisePx = { w: img.width, h: img.height, d: cx.getImageData(0, 0, img.width, img.height).data };
    // baked sun shadows for the whole track (blender/bake_sun.py). Optional: without it the real-time map does the job near the car.
    try {
      const box = await (await fetch(base + 'tracks/' + id + '_sun.json')).json();
      const t = await texLoader.loadAsync(base + 'tracks/' + id + '_sun.png');
      t.flipY = false; t.colorSpace = THREE.NoColorSpace; t.format = THREE.RedFormat; t.anisotropy = 4;
      t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.needsUpdate = true;
      U.gSun.value = t; U.gSunBox.value.set(box.x0, box.z0, 1 / box.w, 1 / box.h); U.gSunOn.value = 1; hasSun = true;
    } catch (e) { console.warn('no baked sun map for', id, e.message); }
    return { hasSun };
  }

  // GLSL: v flips with the canvas, so read the noise like the shader does (flipY true => v = 1 - row/h)
  function noise(u, v) {
    const { w, h, d } = noisePx;
    let x = (u - Math.floor(u)) * w - 0.5, y = (1 - (v - Math.floor(v))) * h - 0.5;
    const x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0, out = [0, 0, 0, 0];
    for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) {
      const k = 4 * ((((y0 + j) % h) + h) % h * w + (((x0 + i) % w) + w) % w), wt = (i ? fx : 1 - fx) * (j ? fy : 1 - fy);
      for (let c = 0; c < 4; c++) out[c] += d[k + c] / 255 * wt;
    }
    return out;
  }
  const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  function zones(x, z, wear, l) {      // mirror of gZones above
    const nA = noise(x / 173, z / 173), nB = noise(x / 41 + 0.31, z / 41 + 0.67), nC = noise(x / 9 + 0.13, z / 9 + 0.41), nE = noise(z / 37 + 0.53, x / 37 + 0.19)[1];
    const meadow = ss(30, 60, l);
    let thin = ss(0.44, 0.72, nB[2] * 0.55 + nC[0] * 0.45 + wear * 0.55 + meadow * 0.08);
    const dry = ss(0.55, 0.78, nA[1] * 0.6 + nB[0] * 0.4 + meadow * 0.12);
    let bare = ss(0.77, 0.88, nE * 0.45 + nC[1] * 0.30 + nA[2] * 0.25 + wear * 0.42);
    const path = Math.abs(l + 44), rut = ss(1.25, 1.0, path) * ss(0.30, 0.55, path);
    bare = Math.max(bare, rut * (0.55 + 0.45 * nC[2])); thin = Math.max(thin, ss(2.6, 1.2, path) * 0.85);
    return { thin, dry, bare, health: nA[0] * 0.55 + nB[1] * 0.45 };
  }

  // adds world position + (wear, l) varyings and the baked sun term to any lit material that lies on the ground
  function patch(shader, { ground = false, clump = false } = {}) {
    Object.assign(shader.uniforms, U);
    shader.vertexShader = shader.vertexShader
      .replace('void main() {', 'varying vec3 gW; varying vec2 gUv2;' + (clump ? ' attribute vec3 aClump; varying float gTip;' : '') + '\nvoid main() {')
      .replace('#include <begin_vertex>', clump ? /* glsl */`#include <begin_vertex>
        vec3 gRoot = (modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
        transformed.y *= 1.0 - smoothstep(aClump.z * 0.6, aClump.z, distance(cameraPosition, gRoot));   // far clumps sink into the ground
        gW = gRoot; gUv2 = vec2(aClump.y, 999.0); gTip = uv.y;` : '#include <begin_vertex>')
      .replace('#include <worldpos_vertex>', clump ? '#include <worldpos_vertex>' : '#include <worldpos_vertex>\n gW = (modelMatrix * vec4(transformed, 1.0)).xyz; gUv2 = vec2(uv.x, 1.0 - uv.y);   // the GLB stores v flipped');
    if (clump) shader.vertexShader = shader.vertexShader
      .replace('#include <uv_vertex>', '#include <uv_vertex>\n vMapUv = vec2((uv.x + aClump.x) * 0.25, uv.y);')
      .replace('#include <beginnormal_vertex>', 'vec3 objectNormal = vec3(0.0, 1.0, 0.0);');
    if (ground) shader.vertexShader = shader.vertexShader
      .replace('#include <uv_vertex>', '#include <uv_vertex>\n vNormalMapUv = (modelMatrix * vec4(position, 1.0)).xz / 2.6;');
    let f = shader.fragmentShader.replace('void main() {', GLSL_COMMON + (clump ? 'varying float gTip;\n' : '') + 'void main() {\n float gBare = 0.0;');
    if (ground) f = f.replace('#include <map_fragment>', GLSL_GROUND_COLOR)
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n normal = normalize(mix(nonPerturbedNormal, normal, 0.35 + 0.65 * gBare));');
    if (clump) f = f.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>' + ' normal = normalize(vNormal);').replace('#include <map_fragment>', /* glsl */`
      vec4 card = texture2D(map, vMapUv); diffuseColor.a *= card.a;
      { vec4 z = gZones(gW.xz, gUv2.x, 999.0);
        vec3 t = mix(vec3(1.55, 2.70, 1.25), vec3(2.55, 4.05, 1.75), z.w) * 0.36;
        t = mix(t, t * vec3(1.7, 1.2, 0.7), z.y * 0.7);
        diffuseColor.rgb *= card.rgb * t * mix(0.6, 1.2, smoothstep(0.02, 0.45, gTip)); }`);
    f = f.replace('#include <lights_fragment_begin>', 'float gSunK = mix(1.0, texture2D(gSun, (gW.xz - gSunBox.xy) * gSunBox.zw).r, gSunOn);\n' +
      THREE.ShaderChunk.lights_fragment_begin.replace('getDirectionalLightInfo( directionalLight, directLight );', 'getDirectionalLightInfo( directionalLight, directLight ); directLight.color *= gSunK;'));
    shader.fragmentShader = f;
  }

  function material() {
    const m = new THREE.MeshStandardMaterial({
      map: tex('lawn_lush.jpg', true), normalMap: tex('brown_mud_02_nor_gl.jpg', false),
      normalScale: new THREE.Vector2(0.7, 0.7), roughness: 1, metalness: 0, vertexColors: true,
    });
    m.onBeforeCompile = sh => patch(sh, { ground: true });
    m.customProgramCacheKey = () => 'ground';
    return m;
  }
  // road, pit lane, aprons and painted lines: keep their own look, add the baked sun shadows
  function addSun(m) {
    const prev = m.onBeforeCompile;
    m.onBeforeCompile = (sh, r) => { if (prev) prev(sh, r); patch(sh); };
    const key = m.customProgramCacheKey ? m.customProgramCacheKey() : '';
    m.customProgramCacheKey = () => 'sun' + key + (m.name || m.uuid);
    return m;
  }

  // ---------- grass clumps: two crossed photo cards of a scanned tuft, in sectors so most of the lap is culled ----------
  async function addGrass(scene, road) {
    const map = await texLoader.loadAsync(base + 'props/grass_cards.webp');
    map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4;
    const mat = new THREE.MeshStandardMaterial({ map, alphaTest: 0.42, side: THREE.DoubleSide, roughness: 1, metalness: 0 });
    mat.onBeforeCompile = sh => patch(sh, { clump: true });
    mat.customProgramCacheKey = () => 'clump';
    const quad = new THREE.PlaneGeometry(1, 1); quad.translate(0, 0.5, 0);
    const q2 = quad.clone().rotateY(Math.PI / 2);
    const pos = [], uv = [], idx = [];
    [quad, q2].forEach((g, k) => { pos.push(...g.attributes.position.array); uv.push(...g.attributes.uv.array); idx.push(...Array.from(g.index.array, i => i + 4 * k)); });
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(new Array(24).fill(0).map((_, i) => (i % 3 === 1 ? 1 : 0)), 3)); geo.setIndex(idx);
    let seed = 4711; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const dens = quality === 'low' ? 0.5 : 1, far = quality === 'low' ? 70 : 110;
    const data = road.data, CE = data.surface.curbEnd, WO = data.walls.offset, INF = -0.75;
    const SECT = 24, L = road.length, sl = L / SECT;
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), v = new THREE.Vector3(), sc = new THREE.Vector3();
    const inPit = s => { const u = road.phase(s); return u >= data.surface.pitApron[0] && u <= data.surface.pitApron[1]; };
    // Turn 7: the same rules work on any track. PITS = the pit side (-1 on the oval, where every number below was first written),
    // OUT = the other side. On a bridge track nothing grows on the deck, and the shoulders of the ramps and the ground under the
    // bridge are left to the terrain (their height is not a simple function of s and l).
    const PITS = data.pit.side, OUT = -PITS, BR = data.bridge, oval = !BR;
    const onDeck = s => BR && Math.abs(road.phase(s) - BR.upper) <= BR.halfSpan + 15;
    const offGround = s => BR && (road.sample(s, 0).y > 0.05 || Math.abs(road.phase(s) - BR.lower) < 80);
    let total = 0;
    for (let k = 0; k < SECT; k++) {
      const items = [];
      const put = (s, l, y, wear, big) => {
        const p = road.sample(s, l), z = zones(p.x, p.z, wear, l);
        if (z.bare > 0.3 || (z.thin > 0.6 && rnd() < 0.55)) return;
        const size = (big ? 0.55 + rnd() * 0.65 : 0.26 + rnd() * rnd() * 0.5) * (1 - 0.35 * z.dry);
        items.push([p.x, y ?? p.y, p.z, size, size * (0.75 + rnd() * 0.5), rnd() * 6.283, Math.floor(rnd() * 4), wear]);
      };
      const n = Math.round(sl * dens);
      for (let i = 0; i < n * 11; i++) {                    // outside verge, track edge to the wall (a car can be here)
        const s = (k + rnd()) * sl, t = rnd(), l = OUT * (CE + 0.12 + t * (WO - CE - 0.2)), edge = Math.min(t, 1 - t) * 2;
        if (onDeck(s)) continue;
        put(s, l, null, edge < 0.25 ? 0.5 - edge : 0.1, t > 0.82 && rnd() < 0.5);
      }
      for (let i = 0; i < n * 11; i++) {                    // inside verge, where there is no pit paving
        const s = (k + rnd()) * sl; if (inPit(s) || onDeck(s)) continue;
        const t = rnd(), l = PITS * (CE + 0.12 + t * (WO - CE - 0.2)), edge = Math.min(t, 1 - t) * 2;
        put(s, l, null, edge < 0.25 ? 0.5 - edge : 0.1, t > 0.82 && rnd() < 0.5);
      }
      for (let i = 0; i < n * 5; i++) {                    // behind the outside wall
        const s = (k + rnd()) * sl, l = WO + 0.38 + rnd() * rnd() * 5.5, b = Math.tan(road.sample(s, 0).bank);
        if (Math.abs(road.phase(s)) < 116 && l > WO + 2.7) continue;        // the stands start there
        if (offGround(s)) continue;
        const f = 1 - ss(13, 34, l);
        put(s, OUT * l, OUT * (WO + 0.3) * b * f, l < WO + 0.9 ? 0.5 : 0.1, rnd() < 0.3);
      }
      for (let i = 0; i < n * 6; i++) {                    // behind the inside wall, the first metres of the infield
        const s = (k + rnd()) * sl, bd = road.bounds(s), lw = (PITS < 0 ? bd.left : bd.right) + PITS * 0.3, d = 0.1 + rnd() * rnd() * 9, l = lw + PITS * d;
        if (Math.abs(road.phase(s)) < 74 && Math.abs(lw) > 17) continue;    // pit slab and building
        if (offGround(s)) continue;
        if (!oval) {                                                        // flat at the wall foot, like the outside
          const flat = Math.abs(lw) > WO + 0.31 ? 0 : PITS * (WO + 0.3) * Math.tan(road.sample(s, 0).bank);
          if (d < 7.5) put(s, l, flat, d < 0.8 ? 0.5 : 0.08, rnd() < 0.25);
          continue;
        }
        const rows = [0, 0.7, 2.5, 6.0, Math.max(6.01, lw + 30)], tt = [0, 0.25, 0.5, 0.75, 1];
        let j = 0; while (j < 3 && d > rows[j + 1]) j++;
        const a = Math.min(1, (d - rows[j]) / (rows[j + 1] - rows[j])), t = tt[j] + (tt[j + 1] - tt[j]) * a;
        const y = l * Math.tan(road.sample(s, 0).bank) * (1 - t) + INF * t;
        put(s, l, y, d < 0.8 ? 0.5 : 0.08, rnd() < 0.25);
      }
      if (!items.length) continue;
      const g = geo.clone(), clump = new Float32Array(items.length * 3);
      const im = new THREE.InstancedMesh(g, mat, items.length);
      items.forEach((it, i) => {
        q.setFromAxisAngle(up, it[5]); m4.compose(v.set(it[0], it[1] - 0.015, it[2]), q, sc.set(it[3], it[4], it[3])); im.setMatrixAt(i, m4);
        clump[3 * i] = it[6]; clump[3 * i + 1] = it[7]; clump[3 * i + 2] = far * (0.75 + 0.25 * ((i * 7) % 10) / 10);
      });
      g.setAttribute('aClump', new THREE.InstancedBufferAttribute(clump, 3));
      im.userData.vergeTufts = true;                       // Astra's turf.mjs flattens these under a tyre (CONTRACT section 5)
      im.receiveShadow = true; im.castShadow = false; im.computeBoundingSphere();
      scene.add(im); total += items.length;
    }
    return total;
  }

  return { load, material, addSun, addGrass, zones, get hasSun() { return hasSun; } };
}
