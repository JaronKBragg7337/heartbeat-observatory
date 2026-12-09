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
const CASES = [
  ['normal', '', null, 'blender'],
  ['?roofs=code', 'roofs=code', null, 'code'],
  ['glb missing', '', (r) => /ashgrove_roofs\.glb/.test(r.request().url()) ? r.fulfill({ status: 404, body: 'no' }) : r.continue(), 'code'],
  ['glb garbage', '', (r) => /ashgrove_roofs\.glb/.test(r.request().url()) ? r.fulfill({ status: 200, body: 'this is not a roof' }) : r.continue(), 'code'],
  ['picture missing', '', (r) => /roof_shingle\.jpg/.test(r.request().url()) ? r.fulfill({ status: 404, body: 'no' }) : r.continue(), 'code'],
  ['glb never answers', '', (r) => /ashgrove_roofs\.glb/.test(r.request().url()) ? new Promise(() => {}) : r.continue(), 'code'],
];
let bad = 0;
for (const [name, query, route, want] of CASES) {
  const context = await browser.newContext({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e).slice(0, 200)));
  if (route) await page.route('**/roofs/**', route);
  const t0 = Date.now();
  await page.goto(`${base}/world3/?${query}`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  let got = 'town did not come up';
  try {
    await page.waitForFunction(() => window.TOWN && TOWN.Town && TOWN.Town.chunks && TOWN.Town.chunks.get('eastside') && TOWN.EastSide.roofs, null, { timeout: 120000 });
    got = await page.evaluate(() => TOWN.EastSide.roofs + ' (' + TOWN.EastSide.tris + ' tris, loader: ' + TOWN.AshRoofs.state + ')');
  } catch (e) { errors.push(String(e).split('\n')[0]); }
  const ok = got.startsWith(want) && !errors.length;
  if (!ok) bad++;
  console.log((ok ? 'ok   ' : 'FAIL ') + name.padEnd(20) + got + '  ' + ((Date.now() - t0) / 1000).toFixed(1) + ' s' + (errors.length ? '  page errors: ' + JSON.stringify(errors) : ''));
  await context.close();
}
await browser.close();
process.exit(bad ? 1 : 0);
