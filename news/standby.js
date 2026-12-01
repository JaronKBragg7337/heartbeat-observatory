// Heartbeat News - the stand-by card (PREVIEW, not live yet).
// Only on a break day (the same onBreak test the Heads up note uses, in show.js updateNotice): when the page opens, a card
// covers the player. HBN logo, PLEASE STAND BY, one plain line, and the heartbeat line running flat with a soft pulse
// every ~2 s. Joe and Vex say one line each as captions; with Sound on, their real voices play too (two short clips made
// by the show's own voice pipeline: news/voices/standby-joe.mp3, standby-vex.mp3). "Watch the last show" takes the card
// away and the last show plays exactly as it does today. The show keeps running quietly behind the card the whole time.
//
// Not an alert: no red bars, no tones, no crawl. Warm navy + amber, the site's own colours.

const LINES = [
  { name: "Joe", text: "Technical difficulties, folks.", src: "/news/voices/standby-joe.mp3", read: 2.1 },
  { name: "Vex", text: "We'll be right back.", src: "/news/voices/standby-vex.mp3", read: 1.9 },
];
const SILENT_AT = [0.6, 2.9];   // seconds after the card opens, when there is no sound: Joe, then Vex
const EMBED_HOLD_S = 9;         // the TV page / Loft wall may not get taps: an embedded card steps aside by itself

export function createStandby({ voice, embed = false, onSound = () => {}, onDismiss = () => {} } = {}) {
  const el = document.getElementById("standby");
  const screen = document.getElementById("screen");
  let up = false, decided = false, soundWanted = false;
  let timers = [], sources = [], buffers = null, bytes = null, seq = 0;
  const api = { get up() { return up; }, get soundOn() { return soundWanted; }, update() {}, sound() {}, dismiss() {} };
  if (!el || !screen) return api;

  const cc = el.querySelector(".sb-cc"), ccText = el.querySelector(".sb-cc span");
  const pulse = makePulse(el.querySelector(".sb-pulse"));
  const later = (fn, s) => timers.push(setTimeout(fn, s * 1000));
  const clearTimers = () => { timers.forEach(clearTimeout); timers = []; };
  const caption = (line) => {
    if (!line) { cc.classList.remove("on"); return; }
    ccText.innerHTML = `<b>${line.name}</b>${line.text}`;
    cc.classList.add("on");
  };
  // plan = [{ line, at, dur }] in seconds from now
  const runCaptions = (plan) => {
    clearTimers(); caption(null);
    plan.forEach((p, i) => {
      later(() => caption(p.line), p.at);
      const next = plan[i + 1];
      if (!next || next.at > p.at + p.dur + 0.05) later(() => caption(null), p.at + p.dur);
    });
  };
  const silentPlan = () => LINES.map((line, i) => ({ line, at: SILENT_AT[i], dur: line.read }));
  const stopAudio = () => { sources.forEach((s) => { try { s.stop(); } catch (e) {} }); sources = []; };

  function show() {
    up = true; el.hidden = false; screen.classList.add("standby-up");
    // the clips are tiny (~45 KB together); fetched now so Sound on can play them at once
    bytes = Promise.all(LINES.map((l) => fetch(l.src).then((r) => (r.ok ? r.arrayBuffer() : null)).catch(() => null)));
    pulse.start();
    runCaptions(silentPlan());
    if (embed) later(() => dismiss({ sound: false }), EMBED_HOLD_S);
  }

  function dismiss({ sound } = {}) {
    if (!up) return;
    const want = sound == null ? soundWanted : sound;
    up = false; soundWanted = false; seq++;
    clearTimers(); stopAudio(); pulse.stop(); caption(null);
    el.hidden = true; screen.classList.remove("standby-up");
    onDismiss(want);
  }

  // Must run inside the tap (phones only open audio from a user gesture) - voice.unlock() is the show's own Sound on.
  async function sound(on) {
    if (!up) return;
    const run = ++seq;
    stopAudio();
    soundWanted = !!on; onSound(soundWanted);
    if (!on) { clearTimers(); caption(null); return; }
    try { voice.unlock(); } catch (e) {}
    const ctx = voice.ctx;
    if (!ctx) { runCaptions(silentPlan()); return; }   // no audio engine: captions only
    if (!buffers) buffers = await Promise.all(((await bytes) || []).map((ab) => decode(ctx, ab)));
    if (run !== seq || !up || !soundWanted) return;
    const out = voice.out || ctx.destination;   // after the compressor, so the TV remote's volume applies
    const start = ctx.currentTime + 0.15, plan = [];
    let t = start;
    LINES.forEach((line, i) => {
      const b = buffers[i];
      if (b) { const s = ctx.createBufferSource(); s.buffer = b; s.connect(out); s.start(t); sources.push(s); }
      const len = b ? b.duration : line.read;
      plan.push({ line, at: 0.15 + (t - start), dur: Math.max(len, line.read) });
      t += len + 0.3;
    });
    runCaptions(plan);
  }

  el.querySelector(".sb-watch").addEventListener("click", () => dismiss());
  document.addEventListener("visibilitychange", () => { if (!up) return; if (document.hidden) { pulse.stop(); stopAudio(); } else pulse.start(); });

  // Called from updateNotice() each time it runs. The first answer decides: a break when the page opens shows the card.
  // A break that starts later in the visit never pops it up; if the break ends while the card is up, it steps aside.
  api.update = (onBreak) => {
    if (!decided) { decided = true; if (onBreak) show(); return; }
    if (!onBreak && up) dismiss({ sound: false });
  };
  api.sound = sound;
  api.dismiss = dismiss;
  return api;
}

function decode(ctx, ab) {
  if (!ab) return Promise.resolve(null);
  return new Promise((res) => {
    try { const p = ctx.decodeAudioData(ab.slice(0), res, () => res(null)); if (p && p.then) p.then(res, () => res(null)); } catch (e) { res(null); }
  });
}

// ---- the heartbeat line -----------------------------------------------------------------------------------------------
// A strip that runs right to left: flat, then one soft beat every PERIOD seconds, drawn up to a glowing write head.
// Reduced motion: one still frame with a single beat in it, no animation.
const PERIOD = 2.0, WINDOW = 3.2, HEAD = 0.72, FIRST = 0.7;
const g = (x, s) => Math.exp(-0.5 * (x / s) * (x / s));
const shape = (p) => 0.08 * g(p, 0.04) + g(p - 0.13, 0.03) - 0.26 * g(p - 0.205, 0.032) + 0.14 * g(p - 0.45, 0.075);
function beat(t) { const p = (((t - FIRST) % PERIOD) + PERIOD) % PERIOD; return shape(p) + shape(p - PERIOD); }

function makePulse(canvas) {
  const noop = { start() {}, stop() {} };
  const c = canvas && canvas.getContext && canvas.getContext("2d");
  if (!c) return noop;
  const reduce = window.matchMedia ? matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };
  let raf = 0, t0 = 0, w = 0, h = 0, dpr = 1, on = false;

  const size = () => {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(3, window.devicePixelRatio || 1); w = r.width; h = r.height;
    canvas.width = Math.max(1, Math.round(w * dpr)); canvas.height = Math.max(1, Math.round(h * dpr));
  };
  const draw = (t, still) => {
    if (!w || !h) return;
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, w, h);
    const base = h * 0.64, amp = h * 0.46, xh = w * HEAD, spp = WINDOW / w, lw = Math.max(2, h * 0.032);
    // the flat line still to come, faint and dotted
    const ahead = c.createLinearGradient(xh, 0, w, 0);
    ahead.addColorStop(0, "rgba(242,180,60,0.32)"); ahead.addColorStop(1, "rgba(242,180,60,0)");
    c.setLineDash([2, 7]); c.lineWidth = 1.5; c.strokeStyle = ahead;
    c.beginPath(); c.moveTo(xh + lw * 3, base); c.lineTo(w, base); c.stroke(); c.setLineDash([]);
    // the trace so far
    const path = new Path2D();
    for (let x = 0; ; x += 1.5) {
      const xx = Math.min(x, xh), y = base - amp * beat(t - (xh - xx) * spp);
      if (x === 0) path.moveTo(xx, y); else path.lineTo(xx, y);
      if (xx >= xh) break;
    }
    const glow = c.createLinearGradient(0, 0, xh, 0);
    glow.addColorStop(0, "rgba(242,180,60,0)"); glow.addColorStop(0.45, "rgba(242,180,60,0.12)"); glow.addColorStop(1, "rgba(242,180,60,0.3)");
    const line = c.createLinearGradient(0, 0, xh, 0);
    line.addColorStop(0, "rgba(242,180,60,0)"); line.addColorStop(0.35, "rgba(242,180,60,0.6)"); line.addColorStop(1, "rgba(255,221,160,1)");
    c.lineJoin = "round"; c.lineCap = "round";
    c.strokeStyle = glow; c.lineWidth = lw * 3.4; c.stroke(path);
    c.strokeStyle = line; c.lineWidth = lw; c.stroke(path);
    // the write head: a warm dot that blooms as the beat passes through it
    const yh = base - amp * beat(t), b = still ? 0 : Math.max(0, beat(t));
    const r = lw * (3.2 + 6 * b);
    const halo = c.createRadialGradient(xh, yh, 0, xh, yh, r * 2.2);
    halo.addColorStop(0, `rgba(255,213,138,${0.55 + 0.35 * b})`); halo.addColorStop(1, "rgba(255,213,138,0)");
    c.fillStyle = halo; c.beginPath(); c.arc(xh, yh, r * 2.2, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#fff3d6"; c.beginPath(); c.arc(xh, yh, lw * 1.15, 0, Math.PI * 2); c.fill();
  };
  // a still frame: one beat sitting a little left of the middle of the trace
  const drawStill = () => draw(FIRST + 0.13 + 0.5 * w * HEAD * (WINDOW / Math.max(1, w)), true);
  const loop = () => { raf = requestAnimationFrame(loop); draw((performance.now() - t0) / 1000, false); };
  const run = () => {
    cancelAnimationFrame(raf); raf = 0;
    if (!on) return;
    size();
    if (reduce.matches) drawStill(); else raf = requestAnimationFrame(loop);
  };
  if (window.ResizeObserver) new ResizeObserver(() => { if (!on) return; size(); if (reduce.matches) drawStill(); }).observe(canvas);
  try { reduce.addEventListener("change", run); } catch (e) {}
  return {
    start() { if (!t0) t0 = performance.now(); on = true; run(); },
    stop() { on = false; cancelAnimationFrame(raf); raf = 0; },
  };
}
