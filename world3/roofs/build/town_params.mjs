// Ashgrove roofs, part 2, step 1: run the real town generator with no browser (the building inspector's
// own boot) and write down, for each of the 49 town buildings, what its roof has to be built from:
// footprint, where it stands and which way it faces, wall-top height, roof kind and pitch, colours,
// and what else carries a small roof (porch, door hood, dormers, portico, spire). See params_of.mjs.
//   node world3/roofs/build/town_params.mjs [--list]      -> world3/roofs/town.params.json
// (The houses the town grows later come from growth_params.mjs -> town.growth.json.)
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { paramsOf } from './params_of.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);
const { boot } = require(join(here, '..', '..', '..', 'tools', 'inspector', 'ashgrove.js'));
const { T } = boot({ noRoofs: true });           // the coded town: the roofs are made FROM it
const buildings = T.Town.buildings.map((b) => paramsOf(b, T.CODE.eaveOver));
const out = { note: 'Made by world3/roofs/build/town_params.mjs from the town generator (seed 20260804). Do not edit by hand.', seed: 20260804, buildings };
fs.writeFileSync(join(here, '..', 'town.params.json'), JSON.stringify(out, null, 1) + '\n');
const by = {};
for (const b of buildings) by[b.roof + ' ' + b.kind] = (by[b.roof + ' ' + b.kind] || 0) + 1;
console.log('wrote town.params.json:', buildings.length, 'buildings;', Object.entries(by).map(([k, n]) => n + ' ' + k).join(', '));
if (process.argv.includes('--list')) for (const b of buildings) console.log(b.id, b.label.padEnd(14), b.roof.padEnd(8), b.kind.padEnd(9), 'at', b.wx, b.wz, 'c,s', b.c, b.s, 'top', b.wallTop, b.w + 'x' + b.d);
