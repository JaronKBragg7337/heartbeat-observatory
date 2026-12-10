// Ashgrove roofs: what one frame really costs, without the browser's frame clock in the way.
// perf.mjs times a readback once per displayed frame; in headless WebKit that number sits on steps about
// 1.8 ms apart, so a small real difference and no difference look the same. This draws the town's own
// frame 40 times in a row with nothing in between, then waits for the graphics card to finish all of it:
// (time for the lot) / 40 = the work of one frame, processor and graphics card together, to about 0.03 ms.
//   node world3/roofs/build/burst.mjs <url A> <url B> [spots, comma separated] [rounds]
//   e.g. node world3/roofs/build/burst.mjs http://127.0.0.1:8771 http://127.0.0.1:8772            (main against this branch)
//        node world3/roofs/build/burst.mjs "http://127.0.0.1:8772|roofs=code" http://127.0.0.1:8772   (coded against Blender roofs, same files)
import { phone } from './webkit.mjs';
const urls = [process.argv[2], process.argv[3]];
const want = (process.argv[4] || 'square,houses,hip34,flat34,high,farm,diner,back').split(',');
const rounds = +(process.argv[5] || 3);
const SPOTS = { square: [[146.5, 1.7, 101.0], [131, 7.5, 117.5]], houses: [[187.0, 1.7, 104.0], [207, 6.0, 115.5]], hip34: [[170.5, 7.0, 102.5], [184, 4.2, 117.5]],
  flat34: [[197.5, 9.5, 173.0], [184, 4.0, 157.5]], high: [[168, 78, 196], [165, 0, 104]], farm: [[25.5, 5.0, 22.5], [38.5, 6.0, 40.5]],
  diner: [[180.5, 6.5, 100.5], [167, 3.5, 83]], barn: [[249.5, 5.5, 23.5], [265, 5.5, 42]], chapel: [[122.5, 5.0, 181.5], [103, 7.5, 152]], back: [[214.0, 14.0, 140.0], [188, 3.0, 122]] };
const { browser, context } = await phone();
const sum = {};
for (let r = 0; r < rounds; r++) for (const [k, base] of urls.entries()) {
  const ctx = await context(); const page = await ctx.newPage();
  const [origin, query] = base.split('|');
  await page.goto(`${origin}/world3/?${query || ''}`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForFunction(() => window.TOWN && TOWN.Town && TOWN.Town.chunks && TOWN.Town.chunks.get('eastside') && TOWN.Player && TOWN.Player.pos && TOWN.renderFrame, null, { timeout: 180000 });
  await page.waitForTimeout(5000);
  for (const name of want) {
    const [eye, at] = SPOTS[name];
    const m = await page.evaluate(async ({ eye, at }) => {
      const C = TOWN.Cam, dx = eye[0] - at[0], dy = eye[1] - at[1], dz = eye[2] - at[2], dist = Math.hypot(dx, dy, dz);
      C.mode = 'orbit'; C.spin = 0; C.subject = null; C.xray = false;
      C.target = at.slice(); C.dist = dist; C.oPitch = Math.asin(dy / dist); C.oYaw = Math.atan2(dx, dz);
      const frame = () => new Promise((res) => requestAnimationFrame(res));
      for (let i = 0; i < 40; i++) await frame();
      const gl = TOWN.GL.gl, px = new Uint8Array(4), N = 40, runs = [];
      for (let b = 0; b < 7; b++) {
        const ts = await frame();
        const raf = window.requestAnimationFrame; window.requestAnimationFrame = () => 0;      // the town's frame asks for the next one itself: not during the burst
        gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);                             // start from an idle graphics card
        const t0 = performance.now();
        try { for (let i = 0; i < N; i++) TOWN.renderFrame(ts); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); }
        finally { window.requestAnimationFrame = raf; }
        runs.push((performance.now() - t0) / N);
      }
      runs.sort((a, b) => a - b);
      return { ms: runs[3], best: runs[0], draws: TOWN.GL.drawCalls, tris: Math.round(TOWN.GL.tris) };
    }, { eye, at });
    (sum[name] = sum[name] || [[], []])[k].push(m);
  }
  await ctx.close();
}
await browser.close();
const mean = (a, f) => a.reduce((x, y) => x + y[f], 0) / a.length;
console.log('spot       ms for one frame (median of 7 bursts of 40), each round   A -> B          mean A -> B  (change)     draw calls      triangles');
for (const name of want) {
  const [a, b] = sum[name], ma = mean(a, 'ms'), mb = mean(b, 'ms');
  console.log(name.padEnd(10), a.map((x) => x.ms.toFixed(2)).join('/').padEnd(18), '->', b.map((x) => x.ms.toFixed(2)).join('/').padEnd(18),
    ma.toFixed(2).padStart(6), '->', mb.toFixed(2), ('(' + (mb - ma >= 0 ? '+' : '') + (mb - ma).toFixed(2) + ')').padEnd(9), String(a[0].draws).padStart(5), '->', String(b[0].draws).padEnd(6), String(a[0].tris).padStart(7), '->', b[0].tris);
}
