// Ashgrove roofs: phone-size pictures and numbers with no browser window (Playwright WebKit, 393 x 852).
//   node world3/roofs/build/shots.mjs <base url> <label> [out dir]
//   e.g. node world3/roofs/build/shots.mjs http://localhost:8772 after
// Opens /world3/ once, then puts the town's own orbit camera at each spot, saves a PNG and reads
// draw calls, triangles and the frame time (median of 90 frames) at that spot.
import { createRequire } from 'node:module';
import { join } from 'node:path';
import fs from 'node:fs';

const base = process.argv[2] || 'http://localhost:8772';
const label = process.argv[3] || 'after';
const OUT = process.argv[4] || 'C:/Users/lilli/Projects/ashgrove-roofs-work/shots';
const QUERY = process.env.ROOF_QUERY || '';
fs.mkdirSync(OUT, { recursive: true });

// name: [eye], [look-at]
const EAST = {
  street: [[275.0, 1.7, 113.5], [292, 5.0, 131]],        // on the avenue, looking up the row
  front: [[276.5, 1.7, 129.5], [291, 4.6, 129.5]],       // in front of the Gazette, phone at eye height
  threequarter: [[278.5, 6.5, 117.5], [295, 4.6, 130.5]],// three-quarter view of the Gazette
  high: [[268, 27, 137], [297, 3.5, 137]],               // looking down on the roofs
  eave: [[286.5, 3.4, 121.6], [293, 5.2, 126.5]],        // close on an eave / gutter corner
  studio: [[277, 5.5, 172], [295, 5, 160]],              // the Studio from the north-west
  arcade: [[277, 7, 103], [296, 5, 114]],                // the Arcade from the south-west
  sparks: [[277, 7, 201], [295, 5, 189]],                // Sparks Hall from the north-west
  projects: [[277, 6, 26], [295, 5, 36]],                // the Projects office from the south-west
  back: [[313, 9, 152], [296, 5, 140]],                  // from behind the row
  recording: [[281, 2.2, 163.5], [290, 3.1, 160.2]],     // the Studio porch from the footway: sign, porch roof, RECORDING light
};
/* part 2, the 49 town buildings: ROOF_SET=town */
const TOWN_SPOTS = {
  square: [[146.5, 1.7, 101.0], [131, 7.5, 117.5]],      // street level on the main square: the town hall
  civic: [[150.0, 1.7, 178.5], [133, 5.5, 158.5]],       // street level, the square's south side: library, fire station, chapel beyond
  houses: [[187.0, 1.7, 104.0], [207, 6.0, 115.5]],     // street level, a street of houses (both sides)
  hip34: [[170.5, 7.0, 102.5], [184, 4.2, 117.5]],       // three-quarter view of a hip roof (a duplex)
  flat34: [[197.5, 9.5, 173.0], [184, 4.0, 157.5]],      // three-quarter view of a flat roof (the General Store)
  high: [[168, 78, 196], [165, 0, 104]],                 // high over the town
  eave: [[97.0, 2.2, 61.5], [102.5, 3.3, 68.5]],         // close on a cottage eave and gutter
  chapel: [[122.5, 5.0, 181.5], [103, 7.5, 152]],        // the chapel: steep gable, spire
  capecod: [[152.5, 5.5, 136.0], [168.5, 6.0, 148.5]],   // Cape Cod: dormers
  farm: [[25.5, 5.0, 22.5], [38.5, 6.0, 40.5]],          // farmhouse: standing-seam metal, porch roof
  barn: [[249.5, 5.5, 23.5], [265, 5.5, 42]],            // the barn: gambrel
  aframe: [[238.0, 3.5, 100.5], [248.5, 5.5, 117.5]],    // an A-frame: steep roof turned from the sun
  modern: [[150.5, 13.0, 99.5], [137.5, 5.0, 83]],       // a Modern house: flat roof seen from above
  split: [[120.5, 6.0, 101.5], [119.5, 4.0, 82]],        // split levels: shed roofs
  diner: [[180.5, 6.5, 100.5], [167, 3.5, 83]],          // the diner: low metal shed roof
  bungalow: [[45.5, 3.2, 98.5], [56.5, 3.6, 86]],        // a bungalow: the porch roof running up into the main roof
  join: [[251.0, 21.0, 164.0], [292, 3.0, 136]],         // where the town meets the east-side row (part 1): one place?
  growth: [[156.0, 8.0, 52.0], [168, 5.5, 62]],          // a house the town grew after it was founded (B50)
  back: [[214.0, 14.0, 140.0], [188, 3.0, 122]],         // back yards: hips and gables from behind
};
const SET = process.env.ROOF_SET === 'town' ? 'town' : 'east';
export const SPOTS = SET === 'town' ? TOWN_SPOTS : EAST;
const only = (process.env.ROOF_SPOTS || '').split(',').filter(Boolean);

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
const context = await browser.newContext({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true,
  userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1' });
const page = await context.newPage();
const errors = [], failed = [];
page.on('pageerror', (e) => errors.push('pageerror: ' + String(e).slice(0, 300)));
page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text().slice(0, 300)); });
page.on('requestfailed', (r) => failed.push(r.url()));
page.on('response', (r) => { if (r.status() >= 400) failed.push(r.status() + ' ' + r.url()); });
await page.goto(`${base}/world3/?${QUERY}`, { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForFunction(() => window.TOWN && TOWN.Town && TOWN.Town.chunks && TOWN.Town.chunks.get('eastside') && TOWN.Player && TOWN.Player.pos, null, { timeout: 180000 });
await page.waitForTimeout(+(process.env.ROOF_SETTLE || 5000));
const info = await page.evaluate(() => ({ roofs: (TOWN.EastSide && TOWN.EastSide.roofs) || 'code', eastTris: TOWN.EastSide && TOWN.EastSide.tris, mobile: TOWN.mobile,
  town: (TOWN.AshRoofs && TOWN.AshRoofs.town) ? { state: TOWN.AshRoofs.town.state, made: TOWN.AshRoofs.town.made, tris: TOWN.AshRoofs.town.tris, bytes: TOWN.AshRoofs.town.bytes } : 'code',
  staticTris: TOWN.Town.staticTris, buildings: TOWN.Town.buildings.length }));
// hide the page furniture so the picture is the world
await page.addStyleTag({ content: '#load,.hud,#touch,#labels,[class*="hb-"],[id^="hb"],#bMenu{display:none!important}' }).catch(() => {});
const results = {};
for (const [name, [eye, at]] of Object.entries(SPOTS)) {
  if (only.length && !only.includes(name)) continue;
  const r = await page.evaluate(async ({ eye, at }) => {
    const C = TOWN.Cam, dx = eye[0] - at[0], dy = eye[1] - at[1], dz = eye[2] - at[2], dist = Math.hypot(dx, dy, dz);
    C.mode = 'orbit'; C.spin = 0; C.subject = null; C.xray = false;
    C.target = at.slice(); C.dist = dist; C.oPitch = Math.asin(dy / dist); C.oYaw = Math.atan2(dx, dz);
    document.body.classList.add('orbiting');
    const frame = () => new Promise((res) => requestAnimationFrame(res));
    for (let i = 0; i < 40; i++) await frame();
    const ts = []; let t0 = await frame();
    for (let i = 0; i < 90; i++) { const t = await frame(); ts.push(t - t0); t0 = t; }
    ts.sort((a, b) => a - b);
    // the cost of the drawing itself: finish the GPU work of one frame and time it
    const gl = TOWN.GL.gl; const g = [], px = new Uint8Array(4);
    for (let i = 0; i < 30; i++) { await frame(); const a = performance.now(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); g.push(performance.now() - a); }
    g.sort((a, b) => a - b);
    return { drawMs: +g[15].toFixed(2), frameMs: +ts[45].toFixed(2), p90Ms: +ts[81].toFixed(2), draws: TOWN.GL.drawCalls, tris: Math.round(TOWN.GL.tris), eye: Array.from(C.eye).map((v) => +v.toFixed(2)) };
  }, { eye, at });
  await page.screenshot({ path: join(OUT, `${label}_${name}.png`) });
  results[name] = r;
  console.log(name, JSON.stringify(r));
}
const outJson = { base, label, when: new Date().toISOString(), info, results, errors, failed };
fs.writeFileSync(join(OUT, `${label}_stats.json`), JSON.stringify(outJson, null, 1));
console.log('info', JSON.stringify(info));
console.log('console errors:', errors.length ? JSON.stringify(errors, null, 1) : 'none');
console.log('failed requests:', failed.length ? JSON.stringify([...new Set(failed)], null, 1) : 'none');
await browser.close();
