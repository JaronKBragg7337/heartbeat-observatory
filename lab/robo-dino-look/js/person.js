// People, for size and for climbing in. Poses are read as plain numbers and blended, so nobody snaps.
import * as THREE from 'three'; import { clone } from 'three/addons/utils/SkeletonUtils.js'; import { wire } from './bot.js'; import { again } from './again.js';
const lib = {}; const PACE = 1.16;
export function person(base, n, gltf) {
  return lib[n] ??= (async () => {
    const v = '?v=' + (globalThis.HBV || 1), g = await again(() => gltf.loadAsync(base + n + '.glb' + v)), t = await again(() => new THREE.TextureLoader().loadAsync(base + n + '.webp' + v)); t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; let rig = null; const m = wire(new THREE.MeshStandardMaterial({ map: t, alphaTest: .4, roughness: .78, side: THREE.DoubleSide }));
    g.scene.traverse(o => { if (o.userData.clips) rig = o; if (o.isMesh) { o.material = m; o.castShadow = o.receiveShadow = true; o.frustumCulled = false; } }); const cl = {}; for (const [c, s, k, secs, loop] of JSON.parse(rig.userData.clips)) cl[c] = { s, n: k, secs, loop }; const N = Math.max(...Object.values(cl).map(c => c.s + c.n)), tracks = [];
    for (const tr of g.animations[0].tracks) { const i = tr.name.lastIndexOf('.'), b = tr.name.slice(0, i), prop = tr.name.slice(i + 1); if (prop === 'scale') continue; const sz = prop === 'quaternion' ? 4 : 3, I = tr.createInterpolant(), d = new Float32Array(N * sz); for (let f = 0; f < N; f++) { const r = I.evaluate(Math.min(f / 30, tr.times[tr.times.length - 1])); for (let k = 0; k < sz; k++) d[f * sz + k] = r[k]; } tracks.push({ b, q: sz === 4, d }); }
    return { scene: g.scene, cl, tracks };
  })();
}
const qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), va = new THREE.Vector3(), vb = new THREE.Vector3();
export class Person {
  constructor(L) { this.L = L; this.o = clone(L.scene); this.o.matrixAutoUpdate = true; const m = {}; this.o.traverse(o => { if (o.isBone) m[o.name] = o; o.layers.enable(1); }); this.bones = m; this.b = L.tracks.map(t => m[t.b]); this.t = Math.random() * 5; this.d = 0; this.clip = 'stand'; this.fresh = true; }
  has(c) { return !!this.L.cl[c]; }
  pose(clip, dt, dist, ph) {
    const C = this.L.cl[clip] || this.L.cl.stand; this.t += dt; if (dist) this.d += dist; const p = ph !== undefined ? ph : clip === 'walk' ? this.d / PACE : this.t / C.secs, k = this.fresh ? 1 : 1 - Math.exp(-dt * 9); this.fresh = false; let a, b, f; if (C.loop) { const q = ((p % 1) + 1) % 1 * C.n; a = Math.floor(q) % C.n; b = (a + 1) % C.n; f = q - Math.floor(q); } else { const q = Math.min(1, Math.max(0, p)) * (C.n - 1); a = Math.floor(q); b = Math.min(C.n - 1, a + 1); f = q - a; } a += C.s; b += C.s;
    for (let i = 0; i < this.L.tracks.length; i++) { const t = this.L.tracks[i], B = this.b[i]; if (!B) continue; if (t.q) { qa.fromArray(t.d, a * 4); qb.fromArray(t.d, b * 4); qa.slerp(qb, f); B.quaternion.slerp(qa, k); } else { va.fromArray(t.d, a * 3); vb.fromArray(t.d, b * 3); va.lerp(vb, f); B.position.lerp(va, k); } } this.clip = clip;
  }
}
