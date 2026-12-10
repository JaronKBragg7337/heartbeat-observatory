// Ashgrove roofs: a finer cost comparison than shots.mjs gives. WebKit's clock ticks in whole milliseconds,
// so a median of readbacks can only say 10 or 12; this takes the MEAN of many, at the same camera spots,
// on two servers in turn (A B A B), phone-size WebKit.
//   node world3/roofs/build/perf.mjs <url A> <url B> [spots, comma separated] [rounds]
//   e.g. node world3/roofs/build/perf.mjs http://127.0.0.1:8771 http://127.0.0.1:8772 hip34,farm,high 2
//        node world3/roofs/build/perf.mjs "http://127.0.0.1:8772|roofs=code" http://127.0.0.1:8772        (coded roofs against Blender roofs, same files)
import { phone } from './webkit.mjs';
process.env.ROOF_SET = 'town';
const urls = [process.argv[2], process.argv[3]];
const want = (process.argv[4] || 'square,houses,hip34,flat34,high,farm,diner').split(',');
const rounds = +(process.argv[5] || 2);
const SPOTS = { square: [[146.5, 1.7, 101.0], [131, 7.5, 117.5]], houses: [[189.0, 1.7, 98.0], [216, 5.0, 108.5]], hip34: [[170.5, 7.0, 102.5], [184, 4.2, 117.5]],
  flat34: [[197.5, 9.5, 173.0], [184, 4.0, 157.5]], high: [[168, 78, 196], [165, 0, 104]], farm: [[25.5, 5.0, 22.5], [38.5, 6.0, 40.5]],
  diner: [[180.5, 6.5, 100.5], [167, 3.5, 83]], barn: [[249.5, 5.5, 23.5], [265, 5.5, 42]], chapel: [[122.5, 5.0, 181.5], [103, 7.5, 152]], back: [[214.0, 14.0, 140.0], [188, 3.0, 122]] };
const { browser, context } = await phone();
const sum = {};
for (let r = 0; r < rounds; r++) for (const [k, base] of urls.entries()) {
  const ctx = await context(); const page = await ctx.newPage();
  const [origin, query] = base.split('|');          // "http://host|roofs=code" adds a query for that side
  await page.goto(`${origin}/world3/?${query || process.env.ROOF_QUERY || ''}`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForFunction(() => window.TOWN && TOWN.Town && TOWN.Town.chunks && TOWN.Town.chunks.get('eastside') && TOWN.Player && TOWN.Player.pos, null, { timeout: 180000 });
  await page.waitForTimeout(5000);
  for (const name of want) {
    const [eye, at] = SPOTS[name];
    const m = await page.evaluate(async ({ eye, at }) => {
      const C = TOWN.Cam, dx = eye[0] - at[0], dy = eye[1] - at[1], dz = eye[2] - at[2], dist = Math.hypot(dx, dy, dz);
      C.mode = 'orbit'; C.spin = 0; C.subject = null; C.xray = false;
      C.target = at.slice(); C.dist = dist; C.oPitch = Math.asin(dy / dist); C.oYaw = Math.atan2(dx, dz);
      const frame = () => new Promise((res) => requestAnimationFrame(res));
      for (let i = 0; i < 40; i++) await frame();
      const gl = TOWN.GL.gl, px = new Uint8Array(4); let g = 0, n = 200;
      const t0 = performance.now();
      for (let i = 0; i < n; i++) { await frame(); const a = performance.now(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); g += performance.now() - a; }
      return { draw: g / n, frame: (performance.now() - t0) / n, draws: TOWN.GL.drawCalls, tris: Math.round(TOWN.GL.tris) };
    }, { eye, at });
    const s = (sum[name] = sum[name] || [[], []]); s[k].push(m);
  }
  await ctx.close();
}
await browser.close();
const avg = (a, f) => (a.reduce((x, y) => x + y[f], 0) / a.length);
console.log('spot       draw ms (mean readback)  A -> B        frame ms  A -> B      draw calls A -> B     triangles A -> B');
for (const name of want) {
  const [a, b] = sum[name];
  console.log(name.padEnd(10), a.map((x) => x.draw.toFixed(2)).join('/').padEnd(12), '->', b.map((x) => x.draw.toFixed(2)).join('/').padEnd(14),
    avg(a, 'frame').toFixed(1).padStart(6), '->', avg(b, 'frame').toFixed(1).padEnd(8), String(a[0].draws).padStart(6), '->', String(b[0].draws).padEnd(8), String(a[0].tris).padStart(8), '->', b[0].tris);
}
