// The yard includes the hall's roof and south gable. When the interior is
// culled, finish the other three faces in one draw using the same textures.
export function installShell({ THREE, W, ROOMS, groups, U, tex }) {
  seatWindows(THREE, W, ROOMS.north, tex('tex/rock_tile_floor.webp'));
  const { hw, depth } = W.dims, half = hw + depth, front = W.hall.swin.y;
  const p = new THREE.Vector3();
  let ridge = null, eave = null;
  ROOMS.yard.updateWorldMatrix(true, true);
  ROOMS.yard.traverse(o => {
    if (!o.isMesh) return;
    const pos = o.geometry.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      p.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld);
      if (Math.abs(p.z - depth) > .005) continue;
      if (Math.abs(p.x) < .005 && (!ridge || ridge.y < p.y)) ridge = p.clone();
      if (p.x > half && p.x < half + 1 && (!eave || eave.y < p.y)) eave = p.clone();
    }
  });
  // A future replacement GLB may have different roof geometry.
  if (!ridge || !eave) {
    console.warn('Hall roof profile missing in yard');
    return () => {};
  }
  const top = ridge.y + (eave.y - ridge.y) * half / eave.x;
  const xyz = [], uv = [], light = [];
  const pane = [.10, .12, .13];
  const shade = [.52, .51, .53], sun = [1.65, 1.24, .87];
  // One planar polygon in (run, height) metres. The same arch boundary is
  // used for both the masonry cut and the pane, without coplanar overlays.
  function face(at, points, tint, holes = []) {
    const vectors = ring => ring.map(([x, y]) => new THREE.Vector2(x, y));
    const tris = THREE.ShapeUtils.triangulateShape(vectors(points), holes.map(vectors));
    const all = points.concat(...holes);
    for (const tri of tris) for (const i of tri) {
      const [x, y] = all[i];
      xyz.push(...at(x, y));
      uv.push(x / 3, -y / 3);
      light.push(...tint, tint === pane ? 1 : 0);
    }
  }
  function arch({ w, sill, spring, k = 1 }, center) {
    const points = [[center - w / 2, sill]];
    for (let i = 0; i <= 14; i++) {
      const x = -w / 2 * Math.cos(Math.PI * i / 14);
      const q = Math.abs(x) + k * w - w / 2;
      points.push([center + x, spring + Math.sqrt(Math.max(0, (k * w) ** 2 - q * q))]);
    }
    points.push([center + w / 2, sill]);
    return points;
  }
  for (const side of [-1, 1]) {
    const at = (x, y) => [side * half, y, -x];
    const holes = W.windows.filter(w => w.side === side).map(w => arch(w, w.y));
    face(at, [[-ridge.z, 0], [front, 0], [front, top], [-ridge.z, top]], side > 0 ? sun : shade, holes);
    for (const hole of holes) face(at, hole, pane);
  }
  face((x, y) => [x, y, ridge.z], [[-half, 0], [half, 0], [half, top], [0, ridge.y], [-half, top]], shade);
  face((x, y) => [x, y, -front + .02], arch(W.hall.swin, 0), pane);

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(xyz, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geometry.setAttribute('light', new THREE.Float32BufferAttribute(light, 4));
  const material = new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: { exposure: U.exposure, stone: { value: tex('tex/medieval_blocks_03.webp') }, glass: { value: tex('tex/glass.jpg') } },
    vertexShader: `attribute vec4 light; varying vec4 vLight; varying vec2 vUv;
      void main(){ vLight = light; vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `uniform sampler2D stone, glass; uniform float exposure; varying vec4 vLight; varying vec2 vUv;
      void main(){
        vec3 a = mix(texture2D(stone, vUv).rgb, texture2D(glass, vUv).rgb, vLight.w);
        gl_FragColor = vec4(a * vLight.rgb * exposure, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  const exterior = new THREE.Mesh(geometry, material);
  exterior.name = 'Hall exterior';
  groups.world.add(exterior);
  const update = () => { exterior.visible = !ROOMS.hall_walls.visible; };
  update();
  return update;
}

// build_castle.py splays the reveals to 80 cm, but the tracery ends at
// 75 cm. Seat the outside edge of each reveal 4 cm into the stone frame.
// Keep its inside edge, glass, bars and baked light coordinates intact.
function seatWindows(THREE, W, north, stone) {
  const [west, y, sill, crown, width] = W.north.sunwin;
  const windows = [
    { axis: 'x', run: 'z', plane: west + .8, center: -y, sill, spring: crown - width, width },
    ...[-2.7, .3].map(center => ({ axis: 'z', run: 'x', plane: 9.6, center,
      sill: W.north.zu + 1.2, spring: W.north.zu + 1.9, width: .91 }))
  ];
  const p = new THREE.Vector3();
  north.updateWorldMatrix(true, true);
  north.traverse(o => {
    if (!o.isMesh || o.material.uniforms.map.value !== stone) return;
    const pos = o.geometry.attributes.position, local = o.matrixWorld.clone().invert();
    for (let i = 0; i < pos.count; i++) {
      p.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld);
      for (const w of windows) {
        if (Math.abs(p[w.axis] - w.plane) > .002) continue;
        const x = p[w.run] - w.center, half = w.width / 2;
        if (Math.abs(x) > half + .002) continue;
        const bottom = Math.abs(p.y - w.sill) < .002;
        if (!bottom && Math.abs(Math.hypot(Math.abs(x) + half, p.y - w.spring) - w.width) > .002) continue;
        p[w.run] -= x * .04 / half;
        p.y += bottom ? .04 : -(p.y - w.spring) * .04 / half;
        p.applyMatrix4(local);
        if (!pos.normalized && pos.array instanceof Uint16Array) p.round();
        pos.setXYZ(i, p.x, p.y, p.z);
        pos.needsUpdate = true;
        break;
      }
    }
  });
}
