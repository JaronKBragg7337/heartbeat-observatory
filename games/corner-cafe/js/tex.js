// Textures and materials. Real CC0 photo textures (Poly Haven) + a few generated in code (brushed steel, grime, shadows, signs).
import * as THREE from 'three';

const loader = new THREE.TextureLoader(); const cache = {};
let maxAniso = 4; export function setAniso(n) { maxAniso = n; }
const SRGB = THREE.SRGBColorSpace;
export function tex(path, srgb, rx = 1, ry = 1, rot = 0) {
  const key = path + '|' + rx + '|' + ry + '|' + rot; if (cache[key]) return cache[key];
  const t = loader.load(path); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.colorSpace = srgb ? SRGB : THREE.NoColorSpace; t.anisotropy = maxAniso; if (rot) { t.center.set(0.5, 0.5); t.rotation = rot; }
  cache[key] = t; return t;
}
// Anti-tiling: two samples at different scale/rotation blended by low-frequency noise, plus slow macro colour variation.
const AT_COMMON = `
float atH(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float atN(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(atH(i),atH(i+vec2(1,0)),f.x),mix(atH(i+vec2(0,1)),atH(i+vec2(1,1)),f.x),f.y); }
const mat2 AR = mat2(0.8,0.6,-0.6,0.8);
vec2 atUv(vec2 uv){ return AR*uv*0.613 + vec2(0.31,0.17); }
float atM(vec2 uv){ return smoothstep(0.3,0.7,atN(uv*0.31)); }
`;
export function antiTile(mat, macro = 0.22, lift = 0.0) {
  mat.onBeforeCompile = (sh) => {
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + AT_COMMON);
    sh.fragmentShader = sh.fragmentShader.replace('texture2D( map, vMapUv )', 'mix(texture2D(map, vMapUv), texture2D(map, atUv(vMapUv)), atM(vMapUv))');
    sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n diffuseColor.rgb *= (1.0 - ' + macro.toFixed(2) + ' * 0.5 + ' + macro.toFixed(2) + ' * atN(vMapUv * 0.09)); diffuseColor.rgb *= (0.965 + 0.07 * atN(vMapUv * 1.7));');
    if (lift > 0) sh.fragmentShader = sh.fragmentShader.replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor = clamp(roughnessFactor * ' + (1 - lift).toFixed(2) + ' + ' + lift.toFixed(2) + ', 0.0, 1.0);');
    sh.fragmentShader = sh.fragmentShader.replace('texture2D( roughnessMap, vRoughnessMapUv )', 'mix(texture2D(roughnessMap, vRoughnessMapUv), texture2D(roughnessMap, atUv(vRoughnessMapUv)), atM(vRoughnessMapUv))');
    sh.fragmentShader = sh.fragmentShader.replace('vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;', 'vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0; { vec3 n2 = texture2D( normalMap, atUv(vNormalMapUv) ).xyz * 2.0 - 1.0; n2.xy = n2.xy * AR; mapN = normalize(mix(mapN, n2, atM(vNormalMapUv))); }');
  };
  mat.customProgramCacheKey = () => 'antitile' + macro + 'l' + lift;
  return mat;
}
// PBR material from a photo-texture set in tex/<name>_{diff,nor_gl,rough}.jpg. size = metres per texture tile.
export function pbr(name, o = {}) {
  const sx = o.sx || 1, sy = o.sy || sx; const rx = 1 / sx, ry = 1 / sy;
  const m = new THREE.MeshStandardMaterial({ map: tex(`tex/${name}_diff.jpg`, true, rx, ry, o.rot), normalMap: tex(`tex/${name}_nor_gl.jpg`, false, rx, ry, o.rot), roughnessMap: tex(`tex/${name}_rough.jpg`, false, rx, ry, o.rot), roughness: o.roughness ?? 1, metalness: o.metalness ?? 0, color: o.color ? new THREE.Color(o.color) : 0xffffff, side: o.side || THREE.FrontSide });
  m.normalScale.set(o.normal ?? 1, o.normal ?? 1);
  if (o.anti) antiTile(m, o.macro ?? 0.22, o.lift ?? 0); else if (o.lift) antiTile(m, 0, o.lift);
  return m;
}
// ---- canvas helpers ----
export function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function hash(n) { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); }
function noiseGrid(w, h, cells, seed) { const g = new Float32Array(cells * cells); for (let i = 0; i < g.length; i++) g[i] = hash(i + seed * 99.7); return (x, y) => { const fx = (x / w) * cells, fy = (y / h) * cells; const x0 = Math.floor(fx), y0 = Math.floor(fy); const tx = fx - x0, ty = fy - y0; const sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty); const a = g[(y0 % cells) * cells + (x0 % cells)], b = g[(y0 % cells) * cells + ((x0 + 1) % cells)], c = g[((y0 + 1) % cells) * cells + (x0 % cells)], d = g[((y0 + 1) % cells) * cells + ((x0 + 1) % cells)]; return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy; }; }
// Brushed stainless steel: colour, normal and roughness maps from one height field (anisotropic streaks + scuffs)
let steelSet = null;
export function steelMaps() {
  if (steelSet) return steelSet; const S = 256; const cH = canvas(S, S), cC = canvas(S, S), cN = canvas(S, S), cR = canvas(S, S);
  const n1 = noiseGrid(S, S, 4, 1), n2 = noiseGrid(S, S, 32, 2), n3 = noiseGrid(S, S, 128, 3); const H = new Float32Array(S * S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const streak = n3(x * 0.04, y * 1) * 0.6 + n2(x * 0.1, y * 1) * 0.4; H[y * S + x] = 0.5 * streak + 0.3 * n1(x, y) + 0.2 * Math.random() * 0.3; }
  const iC = cC.getContext('2d').createImageData(S, S), iN = cN.getContext('2d').createImageData(S, S), iR = cR.getContext('2d').createImageData(S, S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const i = y * S + x; const h = H[i]; const l = H[y * S + (x + S - 1) % S], r = H[y * S + (x + 1) % S], u = H[((y + S - 1) % S) * S + x], d = H[((y + 1) % S) * S + x];
    let nx = (l - r) * 0.55, ny = (d - u) * 0.55, nz = 1; const ln = Math.hypot(nx, ny, nz); nx /= ln; ny /= ln; nz /= ln;
    const v = 208 + 14 * (h - 0.5) + 8 * (n1(x, y) - 0.5); iC.data.set([v, v, v + 1, 255], i * 4); iN.data.set([Math.round(255 * (nx + 1) / 2), Math.round(255 * (ny + 1) / 2), Math.round(255 * (nz + 1) / 2), 255], i * 4);
    const rg = 0.3 + 0.14 * h + 0.12 * (n1(x, y) - 0.5); const rv = Math.round(255 * Math.min(1, Math.max(0, rg))); iR.data.set([rv, rv, rv, 255], i * 4); }
  cC.getContext('2d').putImageData(iC, 0, 0); cN.getContext('2d').putImageData(iN, 0, 0); cR.getContext('2d').putImageData(iR, 0, 0);
  const mk = (c, srgb) => { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = srgb ? SRGB : THREE.NoColorSpace; t.anisotropy = maxAniso; return t; };
  steelSet = { map: mk(cC, true), normalMap: mk(cN, false), roughnessMap: mk(cR, false) }; return steelSet;
}
export function steel(o = {}) { const s = steelMaps(); const m = new THREE.MeshStandardMaterial({ map: s.map.clone(), normalMap: s.normalMap.clone(), roughnessMap: s.roughnessMap.clone(), metalness: 1, roughness: 1, color: o.color || 0xdcdedf }); for (const k of ['map', 'normalMap', 'roughnessMap']) { m[k].repeat.set(o.rx || 1, o.ry || 1); m[k].needsUpdate = true; } m.envMapIntensity = o.env ?? 1; return m; }
// painted / enamel / plastic generic with subtle noise roughness
let noiseTex = null;
export function noiseRough() {
  if (noiseTex) return noiseTex; const S = 128; const c = canvas(S, S); const x = c.getContext('2d'); const id = x.createImageData(S, S); const a = noiseGrid(S, S, 8, 7), b = noiseGrid(S, S, 64, 8);
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const v = 150 + 70 * (a(i, j) - 0.5) + 40 * (b(i, j) - 0.5); id.data.set([v, v, v, 255], (j * S + i) * 4); } x.putImageData(id, 0, 0);
  noiseTex = new THREE.CanvasTexture(c); noiseTex.wrapS = noiseTex.wrapT = THREE.RepeatWrapping; noiseTex.colorSpace = THREE.NoColorSpace; return noiseTex;
}
const _paintTex = {};
export function paint(color, o = {}) { const rep = o.rep || 2; let t = _paintTex[rep]; if (!t) { t = _paintTex[rep] = noiseRough().clone(); t.repeat.set(rep, rep); t.needsUpdate = true; } return new THREE.MeshStandardMaterial({ color, roughness: o.rough ?? 0.5, roughnessMap: t, metalness: o.metal ?? 0, envMapIntensity: o.env ?? 1 }); }
// Soft contact shadow blob
let blob = null;
export function blobTex() { if (blob) return blob; const c = canvas(128, 128); const x = c.getContext('2d'); const g = x.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, 'rgba(0,0,0,0.75)'); g.addColorStop(0.5, 'rgba(0,0,0,0.38)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); blob = new THREE.CanvasTexture(c); blob.colorSpace = SRGB; return blob; }
export function contactShadow(w, d, opacity = 0.7) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map: blobTex(), transparent: true, opacity, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2 })); m.rotation.x = -Math.PI / 2; m.position.y = 0.012; m.renderOrder = 1; m.userData.noShadow = true; return m; }
// Ambient-occlusion edge strip (dark gradient along a wall base)
let edge = null;
export function edgeTex() { if (edge) return edge; const c = canvas(4, 64); const x = c.getContext('2d'); const g = x.createLinearGradient(0, 0, 0, 64); g.addColorStop(0, 'rgba(0,0,0,0.55)'); g.addColorStop(0.35, 'rgba(0,0,0,0.18)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 4, 64); edge = new THREE.CanvasTexture(c); edge.colorSpace = SRGB; return edge; }
export function aoStrip(len, width, opacity = 1) { const m = new THREE.Mesh(new THREE.PlaneGeometry(len, width), new THREE.MeshBasicMaterial({ map: edgeTex(), transparent: true, opacity, depthWrite: false, toneMapped: false })); m.rotation.x = -Math.PI / 2; m.position.y = 0.014; m.renderOrder = 1; return m; }
// Grime / stain decal texture for floors (irregular dark soft blotches)
const _stain = {};
export function stainTex(seed = 1, tint = '40,30,20') { seed = Math.round(seed) % 9; const key = seed + tint; if (_stain[key]) return _stain[key]; return (_stain[key] = _stainTex(seed, tint)); }
function _stainTex(seed, tint) { const S = 256; const c = canvas(S, S); const x = c.getContext('2d'); const id = x.createImageData(S, S); const a = noiseGrid(S, S, 5, seed), b = noiseGrid(S, S, 24, seed + 3);
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const v = Math.max(0, a(i, j) * 1.1 + b(i, j) * 0.4 - 0.78); const al = Math.min(1, v * 2.2) * 0.5; id.data.set([...tint.split(',').map(Number), Math.round(al * 255)], (j * S + i) * 4); } x.putImageData(id, 0, 0);
  const t = new THREE.CanvasTexture(c); t.colorSpace = SRGB; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; }
// text sign texture
export function signTex(w, h, draw) { const c = canvas(w, h); const x = c.getContext('2d'); draw(x, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = SRGB; t.anisotropy = maxAniso; return t; }
// soft round sprite for steam/smoke
let puff = null;
export function puffTex() { if (puff) return puff; const c = canvas(64, 64); const x = c.getContext('2d'); const g = x.createRadialGradient(32, 32, 2, 32, 32, 31); g.addColorStop(0, 'rgba(255,255,255,0.9)'); g.addColorStop(0.5, 'rgba(255,255,255,0.35)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); puff = new THREE.CanvasTexture(c); puff.colorSpace = SRGB; return puff; }

// Re-map a box-like geometry's UVs to metres (dominant-axis projection) so textures keep a true physical scale.
export function worldUV(geo, offX = 0, offY = 0) {
  const pos = geo.attributes.position, nor = geo.attributes.normal; const uv = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) { const nx = Math.abs(nor.getX(i)), ny = Math.abs(nor.getY(i)), nz = Math.abs(nor.getZ(i)); const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    if (ny >= nx && ny >= nz) { uv[i * 2] = x + offX; uv[i * 2 + 1] = z + offY; } else if (nx >= nz) { uv[i * 2] = z + offX; uv[i * 2 + 1] = y + offY; } else { uv[i * 2] = x + offX; uv[i * 2 + 1] = y + offY; } }
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); return geo;
}

// PlaneGeometry UVs in metres (so a texture's physical size is respected on any plane)
export function metreUV(geo) { const pos = geo.attributes.position; const uv = new Float32Array(pos.count * 2); for (let i = 0; i < pos.count; i++) { uv[i * 2] = pos.getX(i); uv[i * 2 + 1] = pos.getY(i); } geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); return geo; }
