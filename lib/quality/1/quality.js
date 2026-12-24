// The quality ladder: how rich the picture is, from what this device really does. Measured, never guessed from its name.
// One file for every 3D page of ours. No other files needed. How to use it: README.md beside this file.
//   const q = quality({ set: now => { ...use now.dpr, now.shadow, now.crowd... }, uses: ['dpr', 'shadow'] });
//   every picture: q.begin(); ...draw...; q.end(gl); q.tick(seconds since the last picture);
// To grow it: add a rung to the end of LADDER, or a line to KNOBS. Nothing else has to change.
export const LADDER = [
  { id: 'light', name: 'Lightest', dpr: 1, shadow: 0, crowd: 0, far: 0, extra: 0, gpu: 0 },
  { id: 'fair', name: 'Light', dpr: 1.3, shadow: 1, crowd: 1, far: 1, extra: 0, gpu: 0 },
  { id: 'good', name: 'Good', dpr: 1.7, shadow: 1, crowd: 1, far: 1, extra: 1, gpu: 0 },
  { id: 'sharp', name: 'Sharp', dpr: 2.2, shadow: 2, crowd: 2, far: 2, extra: 1, gpu: 0 },
  { id: 'best', name: 'Sharpest', dpr: 3, shadow: 2, crowd: 2, far: 2, extra: 2, gpu: 0 },
  { id: 'show', name: 'Showpiece', dpr: 3, shadow: 3, crowd: 3, far: 3, extra: 3, gpu: 1 },
];
export const KNOBS = {
  dpr: { name: 'Sharpness', say: ['Soft', 'Clear', 'Sharp', 'Finest'], at: [1, 1.5, 2.2, 3] },
  shadow: { name: 'Shadows', say: ['Off', 'Simple', 'Soft', 'Finest'] },
  crowd: { name: 'People', say: ['Simple', 'Normal', 'Detailed', 'Finest'] },
  far: { name: 'Distance', say: ['Near', 'Normal', 'Far', 'Farthest'] },
  extra: { name: 'Dust, glow and shine', say: ['Off', 'A little', 'More', 'All of it'] },
  gpu: { name: 'Newest effects', say: ['Off', 'On'] },
};
const mc = typeof MessageChannel === 'function' && typeof document !== 'undefined' && document.createElement ? new MessageChannel() : null, wait = []; if (mc) mc.port1.onmessage = () => wait.shift()?.();
const later = f => { if (mc) { wait.push(f); mc.port2.postMessage(0); } else setTimeout(f, 1); }; // a timer waits at least 4 ms, this doesn't
const SLOW = 1 / 38, QUICK = 1 / 57, BLOCK = 1.4, DAY = 864e5;

export function quality({ key = 'hb.quality', set, uses = ['dpr'], ladder = LADDER, start = 3, onnote = null, place = () => '', now = () => Date.now(), hasGpu = false, still = false, most = 99 }) {
  const get = k => { try { return JSON.parse(localStorage.getItem(key + k)); } catch { return null; } }, put = (k, v) => { try { v == null ? localStorage.removeItem(key + k) : localStorage.setItem(key + k, JSON.stringify(v)); } catch {} };
  // what a rung comes to on this device: no more dots than the screen has, and only the things this page can change
  const real = globalThis.devicePixelRatio || 1; let own = get('.own') || {};
  const bare = i => { const o = { id: ladder[i].id, name: ladder[i].name }; for (const u of uses) o[u] = u === 'dpr' ? Math.min(real, ladder[i].dpr) : u === 'gpu' && !hasGpu ? 0 : ladder[i][u]; return o; }, same = (a, b) => uses.every(u => a[u] === b[u]);
  const full = i => { const o = bare(i); for (const u of uses) if (own[u] != null) o[u] = u === 'dpr' ? Math.min(real, KNOBS.dpr.at[own.dpr]) : own[u]; return o; };
  let top = ladder.length - 1; while (top > 0 && same(bare(top), bare(top - 1))) top--; const high = Math.min(top, most); // most = the highest rung Automatic may climb to by itself; a person can still pick any
  const fit = i => Math.max(0, Math.min(top, i));

  let pick = get('.pick'); if (pick != null) pick = fit(pick); let at = pick ?? Math.min(high, fit(get('.at') ?? start)), cap = high, capT = 0;
  const lid = get('.lid'); if (lid && now() < lid.till) cap = Math.max(at, Math.min(high, fit(lid.at))); // a rung that stuttered here lately: don't try it again yet
  // It closed by itself last time (phones do that when a page takes too much memory, and they say nothing): start lower and say so
  const was = get('.open'); let falls = (get('.falls') || []).filter(f => now() - f.t < DAY * 7), crashed = false;
  if (was && now() - (was.t || was) < DAY) { crashed = true; falls = [...falls, { t: now(), at: fit(was.at ?? at), place: was.place || '' }].slice(-6); put('.falls', falls); const again = falls.filter(f => now() - f.t < 36e5).length > 1; at = Math.max(0, Math.min(at, falls.at(-1).at) - (again ? 2 : 1)); cap = at; if (pick == null) put('.at', at); }
  const open = () => put('.open', { t: now(), at, place: place() }), shut = () => put('.open', null); open();
  addEventListener('pagehide', shut); addEventListener('pageshow', open); addEventListener('visibilitychange', () => document.hidden ? shut() : (open(), fresh(1.2)));

  // measuring: frames are added up in blocks of about a second and a half
  let sum = 0, n = 0, list = [], skip = 4, bad = 0, good = 0, avg = 1 / 60, held = 0, test = null, beat = 0, cpu = 0, gpu = 0, t0 = 0, turn = 0, asked = 0, clock = 0, told = false, down = 0; const ran = {}; const fresh = (s = .6) => { sum = n = 0; list = []; skip = Math.max(skip, s); };
  // still = the canvas keeps the size it opened with (see steady() below). Going lighter is fine at any time. Going sharper than it opened with
  // waits for the next visit, even when the person picks it (everything else about their pick happens now, and a note offers to open the page again).
  // The first visit on that rung is its test.
  let room = 0; const wide = i => still && full(i).dpr > room + .01, trial = get('.trial'); put('.trial', null);
  const seen = () => { const o = full(at); if (still && room && o.dpr > room) o.dpr = room; return o; }, use = i => { at = fit(i); if (!still || !room) room = Math.max(room, full(at).dpr || 0); fresh(); set(seen()); if (wide(at)) again(); else asked1 = false; }; let asked1 = false;
  const again = () => { if (!asked1) { asked1 = true; note('reopen', 'The sharper picture starts when you open this page again.', [['Open it again now', () => location.reload()], ['Later', () => {}]]); } };
  if (trial && trial.at === at && pick == null && !crashed && at > 0) { test = { up: true, a: trial.a, from: at - 1, n: -1, first: true }; skip = 8; } // first = the page is still loading things, so long hitches don't count against it
  const note = (kind, text, acts) => onnote && setTimeout(() => onnote({ kind, text, acts }), 0); use(at);
  const settle = () => { if (pick == null) { put('.at', at); put('.trial', null); } };

  const q = {
    crashed, top, ladder, uses, get falls() { return falls; }, get level() { return ladder[at].id; }, get name() { return ladder[at].name; }, get at() { return at; }, get auto() { return pick == null; }, get now() { return seen(); }, get own() { return own; },
    get speed() { return Math.round(1 / avg); }, get work() { return { cpu, gpu }; }, get held() { return held > 0; }, get trying() { return !!test; },
    begin() { t0 = performance.now(); },
    // how long the page itself worked on this picture, and (now and then) how long the graphics chip did, at most: waiting in line counts too,
    // so a small number proves the chip is idle and a big one proves nothing
    end(gl) { const t = performance.now(); cpu += (t - t0 - cpu) * .05; if (!gl?.fenceSync || asked || ++turn % 20) return; const f = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); if (!f) return; gl.flush(); asked = 1; const look = () => { if (gl.isContextLost()) { asked = 0; return; } const s = gl.getSyncParameter(f, gl.SYNC_STATUS), d = performance.now() - t; if (s === gl.SIGNALED || d > 250) { gl.deleteSync(f); gpu = !gpu || d < gpu ? d : gpu + (d - gpu) * .08; asked = 0; } else later(look); }; later(look); },
    /** for a page with a better clock of its own (milliseconds) */
    feed(c, g) { cpu = c; gpu = g; },
    /** your own rung, or null for automatic */
    choose(i) { pick = i == null ? null : fit(i); put('.pick', pick); put('.trial', null); own = {}; put('.own', null); told = false; bad = good = held = 0; test = null; if (pick != null) use(pick); else { cap = high; put('.lid', null); use(Math.min(at, high)); } },
    /** one thing at a time: q.set('shadow', 0). null puts it back to the rung's own */
    set(u, v) { if (v == null) delete own[u]; else own[u] = v; put('.own', Object.keys(own).length ? own : null); told = false; held = 0; test = null; use(at); },
    lower() { const i = Math.max(0, at - 1); if (pick != null) { pick = i; put('.pick', i); } cap = i; use(i); settle(); },
    /** something big is loading: don't judge the picture for this many seconds */
    hush(s = 3) { fresh(s); },
    lost() { put('.trial', null); falls = [...falls, { t: now(), at, place: place() }].slice(-6); put('.falls', falls); shut(); const i = Math.max(0, at - 1); if (pick != null) put('.pick', i); else put('.at', i); },
    tick(dt) {
      if (!(dt > 0) || dt > .5) { fresh(.3); return; } clock += dt; if ((beat += dt) > 5) { beat = 0; open(); }
      if (skip > 0) { skip -= dt; return; } sum += dt; n++; list.push(dt); if (sum < BLOCK || n < 8) return; avg = sum / n; list.sort((x, y) => x - y); const keep = Math.max(1, Math.floor(n * .8)); let a = 0; for (let i = 0; i < keep; i++) a += list[i] / keep; sum = n = 0; list = []; // a few long hitches (something loading) are not a slow phone: the slowest fifth doesn't count
      if (test) { // did the change help?
        // (a rung that ran fine before is only too hot now; one that never did isn't tried again for a few days)
        if (test.up) { if ((test.first ? a : avg) > Math.max(test.a * 1.06, QUICK)) { if (++test.n < 2) return; cap = test.from; if (ran[at]) { capT = clock; down++; } else put('.lid', { at: cap, till: now() + DAY * 3 }); use(cap); } test = null; settle(); return; }
        if (a < test.a * .92) { test = null; cap = at; capT = clock; down++; bad = a > SLOW ? 1 : 0; settle(); return; }
        if (test.n < 2 && at > 0) { test.n++; use(at - 1); return; }
        held = test.a; at = test.from; test = null; bad = 0; use(at); settle(); return; } // it changed nothing, so the picture was never the reason (a phone saving its battery draws 30 a second on purpose): put it back
      if (held && a < held * .8) held = 0; const known = cpu > 0 && gpu > 0, work = Math.max(cpu, gpu) / 1000;
      if (!held && a > SLOW && known && work < a * .4 && Math.abs(a * 30 - 1) < .06) held = a; // the page is done early and still waits its turn: held at 30 by the phone
      if (a > SLOW && !(held && a < held * 1.2)) { good = 0; if (++bad < (a > 1 / 20 ? 1 : 2)) return; bad = 0;
        if (pick != null || Object.keys(own).length) { if (!told) { told = true; note('slow', 'The picture is running slow on this device.', [['Lower it', () => q.lower()], ['Leave it', () => {}]]); } if (pick != null) return; }
        if (at > 0) { test = { a, from: at, n: 1 }; use(at - 1); } return; }
      bad = 0; ran[at] = 1; if (pick != null) return; if (cap < high && capT && clock - capT > (clock < 90 || down < 2 ? 25 : 180)) { const l = get('.lid'); cap = l && now() < l.till ? Math.min(high, fit(l.at)) : high; capT = 0; } // it may only have been hot
      const grow = at < top ? (bare(at + 1).dpr || 1) ** 2 / (bare(at).dpr || 1) ** 2 : 1; if (at >= cap || !(a < QUICK || (held && known && Math.max(cpu, gpu * grow) / 1000 < held * .5))) { good = 0; return; }
      if (++good * BLOCK > 12) { good = 0; if (wide(at + 1)) { put('.at', at + 1); put('.trial', { at: at + 1, a }); cap = at; return; } test = { up: true, a, from: at, n: 0 }; use(at + 1); }
    },
  };
  if (crashed) note('crash', pick == null ? 'This page closed by itself last time, so the picture is a step simpler now.' : 'This page closed by itself last time. Your picture setting may be too much for this device, so it starts lower.', [['Keep it simpler', () => { if (pick != null) { pick = at; put('.pick', at); } }], ['Put it back', () => { if (pick != null) use(pick); else { cap = high; use(Math.min(high, falls.at(-1).at)); settle(); } }]]);
  return q;
}

/** For three.js pages: the canvas keeps its size for the whole visit, and a lighter picture is drawn in one corner of it and stretched.
 *  Why: in Safari's engine on our test machine the screen went blank for good after a canvas changed size mid-visit (12/22 mall, 12/24 Defender).
 *  const pic = steady(R, (w, h) => { cam.aspect = w / h; cam.updateProjectionMatrix(); }); quality({ still: true, set: q => pic.set(q.dpr) }) */
export function steady(R, onsize) {
  let room = 0, dpr = 1, W = 0, H = 0, made = 0; const cv = R.domElement;
  const fit = () => { const k = dpr / room; R.setViewport(0, 0, W * k, H * k); cv.style.transformOrigin = '0 100%'; cv.style.transform = k < .999 ? `scale(${1 / k})` : ''; };
  const size = () => { if (!room) return; const w = innerWidth, h = innerHeight; if (w !== W || h !== H || made !== room) { W = w; H = h; if (made !== room) R.setPixelRatio(made = room); R.setSize(w, h, false); onsize?.(w, h); } fit(); };
  addEventListener('resize', size);
  return { size, set(d) { if (!room) room = d; dpr = Math.min(d, room); size(); }, get dpr() { return dpr; }, get room() { return room; } };
}

/** The settings, ready to drop into any menu: el.append(panel(q)). Colours come from the page: --q-ink, --q-soft, --q-on, --q-onink. */
export function panel(q) {
  if (!document.getElementById('qcss')) { const s = document.createElement('style'); s.id = 'qcss'; s.textContent = `.qp{color:var(--q-ink,inherit);font-size:17px;line-height:1.35}.qp p{margin:0 0 12px}.qp h3{font-size:17px;margin:18px 0 8px}.qp .qr{display:flex;flex-wrap:wrap;gap:8px}.qp button{font:inherit;color:inherit;min-height:46px;padding:9px 15px;border-radius:12px;border:1.5px solid var(--q-soft,#0003);background:none;cursor:pointer}.qp button[aria-pressed=true]{background:var(--q-on,#6b4226);border-color:var(--q-on,#6b4226);color:var(--q-onink,#fff);font-weight:700}`; document.head.append(s); }
  const box = document.createElement('div'); box.className = 'qp'; const mk = (t, c, p = box) => { const e = document.createElement(t); if (c) e.textContent = c; p.append(e); return e; };
  const draw = () => { box.textContent = ''; const now = mk('p'); const say = () => { now.textContent = `Now: ${q.name}, about ${q.speed} pictures a second.${q.held && Math.abs(q.speed - 30) < 2 ? ' This device is holding it at 30, often to save battery.' : ''}`; }; say(); clearInterval(box._t); box._t = setInterval(() => box.isConnected ? say() : clearInterval(box._t), 1000);
    const row = (list, on, go) => { const r = mk('div'); r.className = 'qr'; list.forEach(([l, v]) => { const b = mk('button', l, r); b.type = 'button'; b.setAttribute('aria-pressed', String(on === v)); b.onclick = () => { go(v); draw(); }; }); };
    row([['Automatic', null], ...q.ladder.slice(0, q.top + 1).map((l, i) => [l.name, i])], q.auto ? null : q.at, v => q.choose(v));
    const more = q.uses.filter(u => KNOBS[u] && (u !== 'gpu' || q.top === q.ladder.length - 1)); if (more.length > 1) more.forEach(u => { mk('h3', KNOBS[u].name); row([['Automatic', null], ...KNOBS[u].say.map((s, i) => [s, i])], q.own[u] ?? null, v => q.set(u, v)); });
    mk('p', 'If it stutters, gets hot or closes by itself, pick a lower one.').style.marginTop = '14px'; };
  draw(); return box;
}
