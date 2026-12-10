// Ashgrove roofs: does the town still come up, with the right roofs, in every case? Phone-size WebKit.
//   node world3/roofs/build/fallback_check.mjs [base url]
//   1. normal                       -> the Blender roofs
//   2. ?roofs=code                  -> the old coded roofs, on request
//   3. the .glb is missing (404)    -> the old coded roofs
//   4. the .glb is garbage          -> the old coded roofs
//   5. a roof picture is missing    -> the old coded roofs
//   6. the .glb never answers       -> the old coded roofs after the 6 s wait
import { createRequire } from 'node:module';
import { join } from 'node:path';
import fs from 'node:fs';
const base = process.argv[2] || 'http://localhost:8772';
let pw = null;
for (const root of [import.meta.url, 'C:/Users/lilli/.codex/runtime/unfinished-island/node_modules/', 'C:/Users/lilli/AI-Shared/tools/site-reel/node_modules/']) {
  for (const name of ['playwright', 'playwright-core']) { try { pw = createRequire(root)(name); break; } catch { /* next */ } }
  if (pw) break;
}
if (!pw) { console.log('NOT RUN: Playwright was not found on this machine'); process.exit(2); }
const browsers = join(process.env.LOCALAPPDATA || '', 'ms-playwright');
const kits = fs.existsSync(browsers) ? fs.readdirSync(browsers).filter((d) => /^webkit-\d+$/.test(d)).sort() : [];
let browser = null;
for (const kit of [null, ...kits.slice().reverse()]) {
  try { browser = await pw.webkit.launch(kit ? { headless: true, executablePath: join(browsers, kit, 'Playwright.exe') } : { headless: true }); break; } catch { /* next */ }
}
if (!browser) { console.log('NOT RUN: no WebKit build started'); process.exit(2); }
/* last column, part 2: do the town's buildings get their Blender roofs ('all'), their coded ones ('none'), or [Blender, coded] of the 49?
   Every case also checks that each roof file is asked for once and no more. */
const CASES = [
  ['normal', '', null, 'blender', 'all'],
  ['?roofs=code', 'roofs=code', null, 'code', 'none'],
  ['town glb missing', '', (r) => /ashgrove_town_roofs\.glb/.test(r.request().url()) ? r.fulfill({ status: 404, body: 'no' }) : r.continue(), 'blender', 'none'],
  ['town glb garbage', '', (r) => /ashgrove_town_roofs\.glb/.test(r.request().url()) ? r.fulfill({ status: 200, body: 'this is not a roof' }) : r.continue(), 'blender', 'none'],
  ['town glb cut short', '', async (r) => { if (!/ashgrove_town_roofs\.glb/.test(r.request().url())) return r.continue(); const f = await r.fetch(); r.fulfill({ status: 200, body: (await f.body()).subarray(0, 300000) }); }, 'blender', 'none'],
  ['membrane picture missing', '', (r) => /roof_membrane\.jpg/.test(r.request().url()) ? r.fulfill({ status: 404, body: 'no' }) : r.continue(), 'blender', [44, 5]],   // only the 5 flat roofs go back to code
  ['town glb never answers', '', (r) => /ashgrove_town_roofs\.glb/.test(r.request().url()) ? new Promise(() => {}) : r.continue(), 'blender', 'none'],
  ['glb missing', '', (r) => /ashgrove_roofs\.glb/.test(r.request().url()) ? r.fulfill({ status: 404, body: 'no' }) : r.continue(), 'code', 'all'],
  ['glb garbage', '', (r) => /ashgrove_roofs\.glb/.test(r.request().url()) ? r.fulfill({ status: 200, body: 'this is not a roof' }) : r.continue(), 'code', 'all'],
  ['picture missing', '', (r) => /roof_shingle\.jpg/.test(r.request().url()) ? r.fulfill({ status: 404, body: 'no' }) : r.continue(), 'code', [10, 39]],      // the shingle picture: the town's metal and flat roofs stay
  ['glb never answers', '', (r) => /ashgrove_roofs\.glb/.test(r.request().url()) ? new Promise(() => {}) : r.continue(), 'code', 'all'],
];
let bad = 0;
for (const [name, query, route, want, wantTown] of CASES) {
  const context = await browser.newContext({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e).slice(0, 200)));
  const asked = {};
  page.on('request', (r) => { const m = /(ashgrove_(?:town_)?roofs\.glb)/.exec(r.url()); if (m) asked[m[1]] = (asked[m[1]] || 0) + 1; });
  if (route) await page.route('**/roofs/**', route);
  const t0 = Date.now();
  await page.goto(`${base}/world3/?${query}`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  let got = 'town did not come up';
  try {
    await page.waitForFunction(() => window.TOWN && TOWN.Town && TOWN.Town.chunks && TOWN.Town.chunks.get('eastside') && TOWN.EastSide.roofs, null, { timeout: 120000 });
    got = await page.evaluate(() => TOWN.EastSide.roofs + ' (' + TOWN.EastSide.tris + ' tris, loader: ' + TOWN.AshRoofs.state + ')');
  } catch (e) { errors.push(String(e).split('\n')[0]); }
  let town = { made: -1, coded: -1, state: '?' };
  try { town = await page.evaluate(() => ({ made: TOWN.AshRoofs.town.made, coded: TOWN.AshRoofs.town.coded, state: TOWN.AshRoofs.town.state })); } catch { /* shows as -1 */ }
  const grown = town.made + town.coded - 49;          // houses the town has grown since it was founded
  const townOk = wantTown === 'all' ? town.made >= 49 && town.coded === 0 : wantTown === 'none' ? town.made === 0 && town.coded >= 49
    : town.made >= wantTown[0] && town.made <= wantTown[0] + grown && town.coded >= wantTown[1] && town.coded <= wantTown[1] + grown;
  const twice = Object.entries(asked).filter(([, n]) => n > 1).map(([f, n]) => `${f} asked for ${n} times`);
  if (twice.length) errors.push(...twice);
  got += `; town ${town.made} Blender, ${town.coded} coded (${town.state})`;
  const ok = got.startsWith(want) && townOk && !errors.length;
  if (!ok) bad++;
  console.log((ok ? 'ok   ' : 'FAIL ') + name.padEnd(26) + got + '  ' + ((Date.now() - t0) / 1000).toFixed(1) + ' s' + (errors.length ? '  page errors: ' + JSON.stringify(errors) : ''));
  await context.close();
}
await browser.close();
process.exit(bad ? 1 : 0);
