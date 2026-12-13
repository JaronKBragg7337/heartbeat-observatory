// World validation (dev tool, also reachable from the debug panel): duplicate IDs, missing assets, floating/sunk or overlapping objects,
// unreachable stations, bad spawn points, door placement, wall tunnelling at speed. Returns a report object.
import * as THREE from 'three';
import { LAYOUT, EQUIP } from './data.js';
import { has as hasAsset } from './assets.js';

export function validate(sim, world) {
  const problems = []; const P = (m) => problems.push(m);
  // 1. duplicate ids across placed things
  const ids = new Map(); const reg = (id) => { if (ids.has(id)) P('duplicate id ' + id); ids.set(id, 1); };
  for (const a of sim.apps) reg(a.id); for (const t of sim.tables) reg(t.id); for (const c of sim.cans) reg(c.id); for (const d of sim.decor) reg(d.id);
  // 2. every type used exists in the catalog; every asset needed is loaded
  for (const a of sim.apps) if (a.type && !EQUIP[a.type]) P('unknown appliance ' + a.type); for (const n of ['chairB', 'tableRound', 'register', 'plant', 'board', 'clock', 'lamp', 'lounge', 'sofa', 'box', 'streetlamp', 'pot', 'cutting', 'trashbag', 'cake']) if (!hasAsset(n)) P('missing asset ' + n);
  // 3. floating / sunk / overlapping (world AABBs of placed nodes)
  const boxes = []; const grab = (store, kind) => { const parts = []; for (const id of Object.keys(store)) { const o = store[id]; if (!o || !o.visible) continue; if (kind === 'table') o.children.forEach((c, i) => { if (c.isGroup || c.isMesh) parts.push([id + (i === 0 ? '' : '.chair' + i), c]); }); else parts.push([id, o]); } for (const [id, o] of parts) { const b = new THREE.Box3(); o.traverse(m => { if (m.isMesh && !m.userData.noShadow && m.geometry && m.visible) { m.geometry.computeBoundingBox(); const bb = m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld); b.union(bb); } }); if (b.isEmpty()) continue; boxes.push({ id, kind, b }); if (kind !== 'decorHung' && (b.min.y < -0.06 || b.min.y > 0.08)) { if (!(kind === 'decor' && b.min.y > 1)) P(`${id} (${kind}) floats/sinks: minY=${b.min.y.toFixed(2)}`); } } };
  world.placed.updateMatrixWorld(true); grab(world.nodes.apps, 'appliance'); grab(world.nodes.tables, 'table'); grab(world.nodes.cans, 'bin');
  for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) { const a = boxes[i], c = boxes[j]; if (a.kind === 'table' && c.kind === 'table' && a.id.split('.')[0] !== c.id.split('.')[0] && (a.id.includes('chair') || c.id.includes('chair'))) continue; if (a.kind === 'table' && c.kind === 'table' && a.id.split('.')[0] === c.id.split('.')[0]) continue; const x = Math.min(a.b.max.x, c.b.max.x) - Math.max(a.b.min.x, c.b.min.x), z = Math.min(a.b.max.z, c.b.max.z) - Math.max(a.b.min.z, c.b.min.z); if (x > 0.12 && z > 0.12) P(`overlap ${a.id} / ${c.id} by ${x.toFixed(2)} x ${z.toFixed(2)}`); }
  // 4. reachability from the front door to every station / seat / bin / window
  const door = { x: LAYOUT.doorX, z: 4.6 }; const reach = (n, x, z) => { if (!sim.nav.path(door.x, door.z, x, z)) P('unreachable: ' + n); };
  for (const a of sim.apps) if (a.type && a.minLot <= sim.lot) reach(a.id, a.x, -3.5); reach('sink', LAYOUT.sinkX, -3.5); reach('pantry', LAYOUT.pantryX, -3.5); reach('register', LAYOUT.regX, LAYOUT.counterZ - 0.85); reach('dumpster', -sim.halfW - 0.7, -3.3); if (sim.lot >= 3) reach('drive window', sim.halfW - 0.9, -3.3);
  for (const t of sim.activeTables()) for (const s of t.seats) reach(t.id + ' seat', s.x, s.z); for (const c of sim.activeCans()) reach(c.id, c.x + (c.x > 0 ? -0.7 : 0.7), c.z + (c.z > 0 ? -0.6 : 0.5));
  // 5. spawn points
  if (sim.nav.collides(sim.player.x, sim.player.z, 0.24)) P('player spawn is inside a solid');
  if (sim.nav.isBlocked(LAYOUT.doorX, 4.9)) P('customer entry point blocked'); if (sim.nav.isBlocked(LAYOUT.doorX, 3.5)) P('door cell blocked'); if (sim.nav.isBlocked(LAYOUT.doorX + 0.15, 2.7)) P('greeting spot blocked');
  // 6. wall tunnelling: drive the player at the walls at speed from many starts
  const keep = { x: sim.player.x, z: sim.player.z, input: sim.input }; let tunnel = 0;
  for (let k = 0; k < 40; k++) { sim.player.x = -sim.halfW + 1 + (k * 0.37) % (2 * sim.halfW - 2); sim.player.z = -4 + (k * 0.71) % 7; if (sim.nav.collides(sim.player.x, sim.player.z, 0.24)) continue; const ang = k * 0.9; sim.input = { x: Math.cos(ang), z: Math.sin(ang) }; for (let i = 0; i < 90; i++) { sim.tickActor(sim.player, 1 / 30); if (sim.nav.collides(sim.player.x, sim.player.z, 0.2)) { tunnel++; break; } } }
  sim.player.x = keep.x; sim.player.z = keep.z; sim.input = keep.input; if (tunnel) P('player entered a solid ' + tunnel + ' times');
  // 7. impossible values
  for (const k of Object.keys(sim.stock)) if (!(sim.stock[k] >= 0) || !isFinite(sim.stock[k])) P('bad stock ' + k); if (!isFinite(sim.moneyV)) P('money not finite'); if (!(sim.stars >= 1 && sim.stars <= 5)) P('stars out of range'); for (const a of sim.apps) if (!(a.wear >= 0 && a.wear <= 1)) P('wear out of range ' + a.id);
  return { ok: problems.length === 0, problems, checked: { ids: ids.size, solids: boxes.length } };
}
