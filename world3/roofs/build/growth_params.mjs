// Ashgrove roofs, part 2: the houses the town will GROW. The town's world is the same for everyone (one
// seed, one start day), so the houses it adds as it ages (B50, B51, ...) are known ahead of time. This
// opens the real page with the clock set years ahead, lets the town catch up, and writes down each grown
// house the same way town_params.mjs writes down the founding 49, so Blender can roof them too.
//   node world3/roofs/build/growth_params.mjs <base url> [years ahead, default 6]   -> world3/roofs/town.growth.json
// The page is cut off from everything but the local server while it runs: nothing with a made-up date leaves this machine.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { phone } from './webkit.mjs';
import { paramsOf } from './params_of.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const base = process.argv[2] || 'http://127.0.0.1:8772';
const years = +(process.argv[3] || 6);
const { browser, context } = await phone();
const ctx = await context();
const host = new URL(base).host;
await ctx.route('**/*', (r) => new URL(r.request().url()).host === host ? r.continue() : r.abort());
await ctx.addInitScript((ms) => { const now = Date.now.bind(Date); Date.now = () => now() + ms; }, years * 365 * 864e5);
const page = await ctx.newPage();
const ready = () => page.waitForFunction(() => window.TOWN && TOWN.Town && TOWN.Town.chunks && TOWN.Town.chunks.get('eastside') && TOWN.Player && TOWN.Player.pos, null, { timeout: 300000 });
const read = () => page.evaluate(`(() => { ${paramsOf.toString()}
  const doc = JSON.parse(localStorage.getItem('ashgrove-world-v1') || '{}');
  return { day: window.ASH && ASH.worldDayAt ? ASH.worldDayAt(doc.genesisMs, Date.now()) : -1, records: (doc.records || []).length,
    grown: TOWN.Town.buildings.filter((b) => b.growth).map((b) => paramsOf(b, TOWN.CODE.eaveOver)) }; })()`);
let grown = [];
/* each load catches the town up by at most 400 days: load again until the clock is reached */
for (let i = 0; i < Math.ceil(years * 365 / 400) + 3; i++) {
  await (i ? page.reload({ waitUntil: 'domcontentloaded', timeout: 60000 }) : page.goto(`${base}/world3/?roofs=code`, { waitUntil: 'domcontentloaded', timeout: 60000 }));
  await ready();
  await page.waitForTimeout(1500);
  const r = await read();
  grown = r.grown;
  console.log(`  load ${i + 1}: world day ${r.day}, ${r.records} records, grown houses standing: ${grown.map((b) => b.id + ' ' + b.key).join(', ') || 'none'}`);
}
await browser.close();
const out = { note: `Made by world3/roofs/build/growth_params.mjs: the houses the town grows in its first ${years} years, read out of the page. Do not edit by hand.`, years, buildings: grown };
fs.writeFileSync(join(here, '..', 'town.growth.json'), JSON.stringify(out, null, 1) + '\n');
console.log('wrote town.growth.json:', grown.map((b) => `${b.id} ${b.label} at ${b.wx},${b.wz}`).join('; ') || 'none');
