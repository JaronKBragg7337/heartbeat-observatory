// Loads the CC0 glTF props (Poly Haven), normalises size/pivot, and hands out clones.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/GLTFLoader.js';

// name: [folder, {h: target height m | w: target width m | d: target depth}, yLift]
const SPEC = {
  chairB: ['dining_chair_02', { h: 0.92 }], tableRound: ['round_wooden_table_01', { h: 0.76 }],
  register: ['CashRegister_01', { w: 0.42 }], plant: ['potted_plant_04', { h: 1.2 }],
  board: ['standing_chalkboard_01', { h: 1.25 }], clock: ['wall_clock', { w: 0.5 }], lamp: ['hanging_industrial_lamp', { w: 0.62 }], lounge: ['mid_century_lounge_chair', { h: 0.85 }], sofa: ['sofa_03', { w: 1.9 }],
  box: ['cardboard_box_01', { w: 0.52 }], streetlamp: ['street_lamp_01', { h: 4.6 }], pot: ['pot_enamel_01', { w: 0.34 }], cutting: ['wooden_cutting_board', { w: 0.42 }],
  trashbag: ['trashbag', { h: 0.5 }], cake: ['strawberry_chocolate_cake', { w: 0.24 }],
};
const A = {};
export async function loadAssets(onProgress) {
  const L = new GLTFLoader(); const names = Object.keys(SPEC); let done = 0;
  await Promise.all(names.map(async n => {
    const [folder, fit] = SPEC[n];
    try {
      const g = await L.loadAsync(`models/${folder}/${folder}.gltf`); const root = g.scene;
      root.traverse(o => { if (o.geometry) o.geometry.userData.keep = true; if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; if (o.material) { o.material.envMapIntensity = 1; if (o.material.map) o.material.map.anisotropy = 4; } } });
      const box = new THREE.Box3().setFromObject(root); const size = box.getSize(new THREE.Vector3());
      const s = fit.h ? fit.h / size.y : fit.w ? fit.w / Math.max(size.x, size.z) : 1; root.scale.multiplyScalar(s);
      const b2 = new THREE.Box3().setFromObject(root); const c = b2.getCenter(new THREE.Vector3());
      const wrap = new THREE.Group(); root.position.set(-c.x, -b2.min.y, -c.z); wrap.add(root); wrap.userData.size = b2.getSize(new THREE.Vector3()); A[n] = wrap;
    } catch (e) { console.warn('asset failed', n, e); }
    onProgress && onProgress(++done / names.length);
  }));
}
export function has(n) { return !!A[n]; }
export function get(n) { if (!A[n]) { const g = new THREE.Group(); g.userData.size = new THREE.Vector3(0.5, 0.5, 0.5); return g; } const c = A[n].clone(true); c.userData.size = A[n].userData.size; return c; }
