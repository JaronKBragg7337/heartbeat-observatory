// Other tries: any .glb from any AI, or a video to compare with. Kept on this device only.
import * as THREE from 'three'; import { wire } from './bot.js';

const DB = () => new Promise((ok, no) => { const q = indexedDB.open('robo-dino-tries', 1); q.onupgradeneeded = () => q.result.createObjectStore('t', { keyPath: 'id' }); q.onsuccess = () => ok(q.result); q.onerror = no; });
const run = async (mode, f) => { const d = await DB(); return new Promise((ok, no) => { const t = d.transaction('t', mode), r = f(t.objectStore('t')); t.oncomplete = () => ok(r?.result); t.onerror = no; }); };
export const keep = x => run('readwrite', s => s.put(x)).catch(() => 0), forget = id => run('readwrite', s => s.delete(id)).catch(() => 0), kept = () => run('readonly', s => s.getAll()).catch(() => []);
const WORDS = { stand: ['stand', 'idle', 'breath', 'rest'], walk: ['walk'], run: ['run', 'gallop', 'trot', 'sprint'], open: ['open', 'hatch', 'split', 'board', 'door'], roar: ['roar', 'bellow'], fire: ['fire', 'shoot', 'gun', 'attack'], flap: ['flap', 'fly'], glide: ['glide', 'soar'], takeoff: ['takeoff', 'take_off', 'launch'], land: ['land'] };
/** a model somebody else made, stood on the ground at a fair size and given the same light, haze and camera */
export class Guest {
  constructor(g, name, length = 12) {
    this.who = name; this.guest = true; this.root = new THREE.Group(); this.inner = new THREE.Group(); this.root.add(this.inner); this.inner.add(g.scene); this.pos = new THREE.Vector3(); this.head = 0; this.groups = {}; this.pieces = {}; this.loose = []; this.level = {}; this.bones = {}; const o = g.scene; this.tris = 0; const lights = [];
    o.traverse(m => { if (m.isLight || m.isCamera) lights.push(m); if (m.isMesh) { m.castShadow = m.receiveShadow = true; m.frustumCulled = false; const q = m.geometry; this.tris += (q.index ? q.index.count : q.attributes.position.count) / 3; const w = Array.isArray(m.material) ? m.material : [m.material]; for (const x of w) if (x.isMeshStandardMaterial && !x.userData.w) { wire(x); x.userData.w = 1; x.needsUpdate = true; } } }); lights.forEach(l => l.removeFromParent());
    this.clips = g.animations || []; this.map = {}; for (const k in WORDS) this.map[k] = this.clips.find(c => WORDS[k].some(w => c.name.toLowerCase().includes(w))); this.info = { name, length, clips: {} }; for (const k in this.map) if (this.map[k]) this.info.clips[k] = { dur: this.map[k].duration, loop: !['open', 'takeoff', 'land', 'roar'].includes(k), speed: k === 'walk' ? 2 : k === 'run' ? 5 : 0 };
    this.mix = new THREE.AnimationMixer(o); this.acts = {}; for (const k in this.map) if (this.map[k]) { const a = this.acts[k] = this.mix.clipAction(this.map[k]); if (!this.info.clips[k].loop) { a.setLoop(THREE.LoopOnce); a.clampWhenFinished = true; } } this.turnY = 0; this.fit(length); this.play('stand', 0) || (this.clips[0] && this.mix.clipAction(this.clips[0]).play()); this.mix.update(0);
  }
  fit(len) { this.inner.scale.setScalar(1); this.inner.position.set(0, 0, 0); this.inner.rotation.y = this.turnY; this.inner.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(this.inner, true), s = b.getSize(new THREE.Vector3()), k = len / Math.max(s.x, s.z, s.y, 1e-3); this.inner.scale.setScalar(k); const c = b.getCenter(new THREE.Vector3()); this.inner.position.set(-c.x * k, -b.min.y * k, -c.z * k); this.len = len; this.info.length = len; this.info.height = s.y * k; this.mid = s.y * k * .55; }
  spin() { this.turnY += Math.PI / 2; this.fit(this.len); }
  play(n, fade = .3, back) { const a = this.acts[n]; if (!a) return false; a.reset(); a.timeScale = back ? -1 : 1; if (back) a.time = this.info.clips[n].dur; a.play(); if (this.act && this.act !== a) this.act.crossFadeTo(a, fade, false); this.act = a; this.now = n; this.back = back; return true; }
  left() { const c = this.info.clips[this.now]; return !c || c.loop ? 1e9 : this.back ? this.act.time : c.dur - this.act.time; }
  tick(dt) { this.mix.update(dt); } fall() {} mend() {} chest(v) { return v.copy(this.root.position).setY(this.mid); } under() { return null; } setLevel() {} show() {}
}
