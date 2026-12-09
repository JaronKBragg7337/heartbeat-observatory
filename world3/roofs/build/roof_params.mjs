// Ashgrove roofs, step 1: read the east-side building list straight out of world3/eastside.js and
// write roofs.params.json (the one set of numbers both Blender and the checks use).
//   node world3/roofs/build/roof_params.mjs
import fs from 'node:fs';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const src = fs.readFileSync(join(here, '..', '..', 'eastside.js'), 'utf8');
const grab = (name) => {
  const at = src.indexOf('const ' + name + ' = [');
  const end = at < 0 ? -1 : src.search(/\n\];/g) < 0 ? -1 : src.indexOf('\n];', at);
  const m = at >= 0 && end >= 0 ? [0, src.slice(src.indexOf('[', at), end + 2)] : null;
  if (!m) throw new Error('eastside.js: ' + name + ' not found');
  return m[1];
};
const num = (name) => { const m = src.match(new RegExp('const ' + name + ' = ([0-9.]+)')); if (!m) throw new Error(name); return +m[1]; };
const box = { GAMES: [] };
vm.runInNewContext('GAMES = ' + grab('GAMES') + '; SHOPS = ' + grab('SHOPS') + ';', box);
const FX = num('FX');
const PITCH = +(src.match(/gableRoof\(X0, H, Z0, s\.d, w, ([0-9.]+)/) || [0, 0.62])[1];

/* What each roof is and what stands on it. The building list in eastside.js stays the owner of
   footprints, heights, colours and the roofing (roofKind); this table only adds what stands on the roof. */
const ROOF = {
  'ASH-ARCADE':   { chimney: { side: 1, along: 0.70, off: 1.7 } },
  'ASH-GAZETTE':  { chimney: { side: -1, along: 0.64, off: 1.5 } },
  'ASH-TV':       {},                                                    // has the broadcast mast
  'ASH-STUDIO':   { flue: { side: 1, along: 0.72, off: 1.3 } },
  'ASH-SPARKS':   { chimney: { side: -1, along: 0.72, off: 1.6 } },
  'ASH-PROJECTS': { flue: { side: -1, along: 0.66, off: 1.4 } },
};
const out = {
  note: 'Made by world3/roofs/build/roof_params.mjs from world3/eastside.js. Do not edit by hand.',
  frontX: FX, pitch: PITCH,
  porch: { out: 2.4, half: 2.4, postX: 2.3, postHalf: 2.2, postTop: 2.92 },
  buildings: box.SHOPS.map((s) => Object.assign({
    id: s.id, x0: FX, d: s.d, z0: s.z0, z1: s.z1, h: s.h,
    wall: s.wall, wallMat: s.mat, trim: s.trim, roof: s.roof, mast: !!s.mast,
    kind: s.roofKind === 'metal' ? 'metal' : 'shingle',     // eastside.js owns what the roof is made of (roofKind)
  }, ROOF[s.id] || {})),
};
fs.writeFileSync(join(here, '..', 'roofs.params.json'), JSON.stringify(out, null, 1) + '\n');
console.log('wrote roofs.params.json:', out.buildings.map((b) => b.id + ' ' + b.kind).join(', '));
