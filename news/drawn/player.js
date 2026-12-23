// The day's show, drawn in the browser, behaving like a <video>: currentTime, duration, paused, ended, muted, volume, loop,
// play(), pause(), readyState and the usual events. The page around it doesn't need to know there is no video file.
//   const v = drawnPlayer("https://.../2026-12-22/")   ->  an element to put where the <video> went
// The folder holds day.json, voices.m4a and walls/NN.webp (made each morning by AI-Shared/projects/news-show/pipeline/drawn/day.py).
// Sound: one voice file. With sound on, that file is the clock. Muted, a plain clock runs and nothing big is downloaded.
// Picture: js/room.js (next to this file) draws the studio, Vex and Joe. Until it is ready (and if it ever can't draw) the
// still picture of the studio shows, never black.
const ROOM = new URL('js/room.js', import.meta.url).href, ASSETS = new URL('assets/', import.meta.url).href, CUT = .125;      // Unreal cuts 3 frames before a line starts
const A62 = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ', now = () => performance.now() / 1000;
export function drawnPlayer(folder, src = {}) {
  const el = document.createElement('div'), still = src.still, low = Math.min(screen.width, screen.height) < 500, touch = matchMedia('(pointer:coarse)').matches;
  el.style.cssText = 'position:absolute;inset:0;overflow:hidden;z-index:0;background:#10141f'; const pic0 = new Image(); pic0.alt = ''; pic0.src = new URL('studio.webp', import.meta.url); pic0.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:cover'; el.append(pic0);
  const say = n => el.dispatchEvent(new Event(n)), au = new Audio(); au.preload = 'none'; au.src = folder + 'voices.m4a'; let auAt = 0;      // auAt: where the voice file has been told to be
  let day = null, T = 0, going = false, ended = false, muted = true, seeking = false, base = 0, wall0 = 0, sound = false, hold = false, ready = 0;
  // ---- the clock. The sound card's clock moves in steps, so it is smoothed; while the voices are loading it stands still.
  const len = () => day ? day.length : NaN, mark = t => { T = base = t; wall0 = now(); };
  // days with "mouth" in them: the newest thing the sound card said in the last second is the closest to what is heard, and nothing is believed until it has moved once
  let reads = [], lastA = -1, lastN = 0; const fresh = () => { reads = []; lastA = au.currentTime; lastN = now(); };
  function heard(n, t) { const a = au.currentTime; if (!day || !day.mouth) return a; if (a !== lastA) { lastA = a; lastN = n; if (!reads.length) { base = a; wall0 = n; } reads.push(a - n, n); while (reads[1] < n - 1) reads.splice(0, 2); } else if (n - lastN > .35) { reads = []; return a; } if (!reads.length) return t; let b = -1e9; for (let i = 0; i < reads.length; i += 2) if (reads[i] > b) b = reads[i]; return b + n; }
  function time() {
    if (!going || hold) return T; const n = now(); let t = base + n - wall0;
    if (sound) { if (au.seeking) return T; const a = heard(n, t); if (Math.abs(t - a) > .12) { base = a; wall0 = n; t = a; } else base += (a - t) * .02; }
    if (day && t >= day.length - .02) return end(); return T = t;
  }
  function end() { if (el.loop) { say('seeking'); mark(0); if (sound) voices(0); say('seeked'); return 0; } T = day.length; going = false; ended = true; au.pause(); say('timeupdate'); say('pause'); say('ended'); return T; }
  // ---- the voices. An iPhone lets sound start only inside a tap, so play() is called first and the jump to the right moment second.
  function put(t) { auAt = t; if (au.readyState > 0) { if (Math.abs(au.currentTime - t) > .02) au.currentTime = t; } }
  au.addEventListener('loadedmetadata', () => put(auAt));
  const flowing = () => { if (!hold || !sound || au.seeking || au.paused || au.readyState < 3 || Math.abs(au.currentTime - auAt) > 1.5) return; hold = false; mark(au.currentTime); fresh(); say('playing'); };
  for (const n of ['playing', 'seeked', 'canplay', 'timeupdate']) au.addEventListener(n, flowing);
  au.addEventListener('waiting', () => { if (sound && going && !hold && !au.seeking) { T = time(); hold = true; auAt = T; say('waiting'); } });
  au.addEventListener('pause', () => { if (sound && going && !hold && au.paused && !au.ended && !document.hidden) { T = au.currentTime; going = false; say('pause'); } });      // the lock screen's or headphones' pause button
  au.addEventListener('ended', () => { if (sound && going) end(); });
  function voices(t) { sound = true; hold = true; T = t; auAt = t; const p = au.play(); put(t); return p; }
  async function play() {
    if (ended) { ended = false; mark(0); } const was = going; if (!was) { going = true; mark(T); say('play'); }
    if (muted) { if (!was) say('playing'); return; }
    if (sound && !au.paused) return; const t = was ? time() : T;
    try { await voices(t); } catch (e) { if (e.name === 'AbortError') return; sound = false; hold = false; muted = true; mark(T); say('volumechange'); throw e; }      // no sound allowed: the picture carries on, muted
  }
  function pause() { if (!going) return; T = time(); going = false; hold = false; au.pause(); say('timeupdate'); say('pause'); }
  function seek(t) { t = Math.max(0, Math.min(+t || 0, (day ? day.length : 1e9) - .05)); seeking = true; ended = false; say('seeking'); mark(t); if (sound) { if (going) { hold = true; if (au.paused) voices(t).catch(() => 0); else put(t); } else put(t); } want(t); setTimeout(() => { seeking = false; say('timeupdate'); say('seeked'); }); }
  function mute(m) { m = !!m; if (m === muted) return; const t = time(); muted = m; if (m) { sound = false; hold = false; au.pause(); mark(t); } else if (going) play().catch(() => 0); say('volumechange'); }
  const prop = (n, get, set) => Object.defineProperty(el, n, { get, set, configurable: true, enumerable: true });
  prop('currentTime', time, seek); prop('duration', len); prop('paused', () => !going); prop('ended', () => ended); prop('seeking', () => seeking); prop('muted', () => muted, mute); prop('volume', () => au.volume, v => { au.volume = v; say('volumechange'); }); prop('readyState', () => !day ? 0 : hold ? 2 : 4); prop('currentSrc', () => au.src); prop('videoWidth', () => 1920); prop('videoHeight', () => 1080);
  prop('buffered', () => au.buffered); prop('playbackRate', () => 1, () => 0); prop('drawn', () => ready); el.loop = false; el.play = play; el.pause = pause; el.load = () => 0;
  setInterval(() => { if (going && !hold) { time(); say('timeupdate'); } }, 250);
  // ---- what is on screen at a moment
  const find = (list, t, key) => { let lo = 0, hi = list.length - 1, k = -1; while (lo <= hi) { const m = (lo + hi) >> 1; if (list[m][key] - CUT <= t) { k = m; lo = m + 1; } else hi = m - 1; } return k; };
  const lineAt = t => day.lines[find(day.lines, t, 'start')] || null, wallAt = t => Math.max(0, find(day.walls, t, 'at')), shotAt = l => l ? l.camera : 'wide';
  const keys = l => l.keys || (l.keys = (() => { let s = 0; return l.lips ? [...l.lips[0]].map((k, i) => [(s += l.lips[1][i]) / 1000, k]) : []; })());
  const loud = (l, t) => { if (!l || !l.loud) return 0; const f = (t - l.start) * day.fps, i = Math.floor(f), a = A62.indexOf(l.loud[i] || '0') / 61, b = A62.indexOf(l.loud[i + 1] || '0') / 61; return a + (b - a) * (f - i); };
  // ---- the pictures on the studio wall: the one on now, the next one a little early, and the rest let go
  let st = null, cv = null, building = false, tries = 0; const hung = new Map(); let gen = 0;
  function want(t) { if (!day || !st) return; const k = wallAt(t), need = [k]; const nx = (k + 1) % day.walls.length; if (((day.walls[nx].at - t) + day.length) % day.length < 25) need.push(nx);
    for (const n of need) if (!hung.has(n)) { const w = { tex: null, key: n + '#' + ++gen }, me = st; hung.set(n, w); hang(me, w, folder + 'walls/' + day.walls[n].pic + '.webp').then(x => { w.tex = x; if (hung.get(n) !== w || me !== st) drop(w); }, () => 0); }
    for (const [n, w] of hung) if (!need.includes(n) && w.tex && w !== shown) { hung.delete(n); drop(w); } }
  const gone = new Map(); async function hang(me, w, url) {      // a picture that won't load is tried once more; after that the wall is plain blue for a while, so the show goes on
    for (let i = 0; i < 2 && !(now() - gone.get(url) < 60); i++) try { return await me.wall(w.key, H > W ? await tallWall(url) : url); } catch (e) { if (i) gone.set(url, now()); else await new Promise(f => setTimeout(f, 700)); }
    const c = document.createElement('canvas'), x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 72); c.width = 168; c.height = 72; g.addColorStop(0, '#0c2560'); g.addColorStop(1, '#020818'); x.fillStyle = g; x.fillRect(0, 0, 168, 72); return me.wall(w.key, c.toDataURL());
  }
  async function tallWall(url) {      // held upright only the middle of the wall is in view, so the whole picture is hung there, smaller, on a wall in its own colours
    const i = new Image(); i.crossOrigin = 'anonymous'; i.src = url; await i.decode(); const c = document.createElement('canvas'), x = c.getContext('2d'), w = 1680, h = 720, k = .47; c.width = w; c.height = h;
    const t = document.createElement('canvas'); t.width = 24; t.height = 10; t.getContext('2d').drawImage(i, 0, 0, 24, 10); x.imageSmoothingQuality = 'high'; x.drawImage(t, 0, 0, w, h); x.fillStyle = 'rgba(2,5,14,.62)'; x.fillRect(0, 0, w, h);
    const a = w * k, b = h * k, X = (w - a) / 2, Y = h * .13; x.drawImage(i, X, Y, a, b); x.strokeStyle = 'rgba(190,215,255,.55)'; x.lineWidth = 3; x.strokeRect(X, Y, a, b); return URL.createObjectURL(await new Promise(f => c.toBlob(f, 'image/webp', .9)));
  }
  let shown = null; function drop(w) { if (!w.tex) return; w.tex.dispose(); const u = w.tex.image && w.tex.image.src; if (u && u.startsWith('blob:')) URL.revokeObjectURL(u); if (u) w.tex.image.src = 'data:,'; w.tex.source.data = null; w.tex = null; }
  // ---- drawing. The size of the drawing is picked once and the page stretches it, like a video. On phones it is never resized
  // (one WebKit we test with shows nothing after a resize): a new shape gets a new canvas, and the old picture stays up until then.
  let W = 0, H = 0, soft = 0, slow = 0, frames = 0, mark0 = 0, lastWant = -9, last = ''; el.fps = [];
  function shape() {
    if (src.size) return src.size; const w = el.clientWidth || 640, h = el.clientHeight || 360; let L = touch ? (low ? 1120 : 1920) : w * (devicePixelRatio || 1) > 1400 ? 1920 : 1280; if (soft) L = Math.min(L, 854);
    if (h <= w) return [L, Math.round(L * .5625 / 2) * 2]; const k = [.46, .5, .5625, .66, .75].reduce((a, b) => Math.abs(b - w / h) < Math.abs(a - w / h) ? b : a); return [Math.round(L * k / 2) * 2, L];      // a few fixed shapes, so a browser bar sliding away doesn't start a new one
  }
  function draw(t) {
    if (!st || !day) return false; const l = lineAt(t), shot = shotAt(l), talking = l && t >= l.start - .02 && t < l.start + l.dur ? l : null;
    const w = hung.get(wallAt(t)); if (w && w.tex && w !== shown) { const o = shown; st.show(w.key); shown = w; if (o && ![...hung.values()].includes(o)) drop(o); } if (Math.abs(t - lastWant) > .5) { lastWant = t; want(t); }
    st.frame(t, talking ? { who: l.who, start: l.start, dur: l.dur, lips: keys(l) } : null, shot, loud(talking, t));
    if (el.shot !== shot) { el.shot = shot; if (el.parentElement) el.parentElement.dataset.shot = shot; }      // the page moves the subtitles under the chin in one-person shots
    return !!shown && w === shown;
  }
  // held upright the cameras stand elsewhere: both anchors and the story's picture above them, or one anchor with room for the words below
  const TALL = { wide: [28, [0, 1.5, 5.2], [0, 1.5, -1.5]], two: [23.5, [-.42, 1.42, 3.6], [-.08, 1.38, -1.4]], vex: [54, [-.9, 1.2, 2.4], [-.62, 1.04, -.55]], joe: [54, [.9, 1.2, 2.4], [.62, 1.06, -.6]] }; let WIDE = null;
  function resize(a, b) { const turned = W && (H > W) !== (b > a); W = a; H = b; WIDE = WIDE || { ...st.SHOT }; Object.assign(st.SHOT, WIDE); if (b > a) for (const n in TALL) st.SHOT[n] = [TALL[n][0] * (n === 'two' || n === 'wide' ? a / b / .5625 : 1), TALL[n][1], TALL[n][2]]; st.size(a, b, 1); if (turned) { for (const w of hung.values()) if (w !== shown) drop(w); hung.clear(); } }
  let seen = true; if (window.IntersectionObserver) new IntersectionObserver(e => { seen = e[e.length - 1].isIntersecting; }).observe(el);      // scrolled away (reading the rundown): the voices go on, the drawing rests
  function loop() {
    requestAnimationFrame(loop); if (!st || !day || still) return; if (!seen || document.hidden) { mark0 = 0; return; } const [a, b] = shape(); if (a !== W || b !== H) { if (touch) { if (!building) build(); if (!st) return; } else resize(a, b); }
    { const n = now(); if (going && lastF) beat += (Math.min(.12, n - lastF) - beat) * .05; lastF = n; st.lead = Math.min(.09, .034 + beat / 2); }      // a picture reaches the eye a moment after it is drawn, so the mouth is drawn that much ahead
    const t = time(), was = t + ' ' + W + ' ' + H; if (!going && was === last) return; if (!draw(t)) { if (!up) return; } else last = was;      // paused: one picture is enough
    if (!up) { up = true; ready = 2; cv.style.opacity = 1; for (const x of old.splice(0)) x(); au.preload = 'metadata'; say('drawn'); }
    const n = performance.now(); if (!mark0) { mark0 = n; frames = 0; } frames++; if (n - mark0 > 1000) { const f = frames * 1000 / (n - mark0); mark0 = n; frames = 0; el.fps.push(Math.round(f)); if (el.fps.length > 120) el.fps.shift(); slow = f < 22 && going ? slow + 1 : 0; if (slow >= 4 && !soft && !src.size) { soft = 1; slow = 0; } }      // a tired phone gets a softer picture instead of a jerky one
  }
  let lastF = 0, beat = .033; let up = false; const old = [];      // up: this studio has put a picture on the screen
  async function build() {
    if (building) return; building = true; const c = document.createElement('canvas'), [a, b] = shape(); c.style.cssText = 'opacity:0;object-fit:cover'; c.setAttribute('aria-label', 'The Heartbeat News studio, drawn live');
    try {
      const { room } = await import(ROOM); await dayP; el.append(c); const s = await room(c, ASSETS, { who: src.who || 'alien', low, day });
      if (st) { const s0 = st, c0 = cv; old.push(() => { c0.remove(); s0.R.dispose(); s0.R.forceContextLoss(); }); }
      cv = c; hung.clear(); shown = null; st = el.st = s; resize(a, b); up = false; last = ''; lastWant = -9; mark0 = 0; want(time());
      c.addEventListener('webglcontextlost', e => { e.preventDefault(); if (cv !== c) return; st = el.st = null; ready = 1; up = false; c.remove(); try { s.R.dispose(); } catch (x) {} setTimeout(build, document.hidden ? 1500 : 200); });      // phones take the 3D away when the app is in the back: put the studio up again
      building = false; tries = 0;
    } catch (e) { console.warn('drawn news', e); c.remove(); building = false; if (++tries < 3) setTimeout(build, 1500 * tries); else say('error'); }
  }
  const dayP = fetch(folder + 'day.json').then(r => { if (!r.ok) throw new Error('day ' + r.status); return r.json(); }).then(d => { day = d; ready = Math.max(ready, 1); say('durationchange'); say('loadedmetadata'); say('loadeddata'); say('canplay'); say('canplaythrough'); if (T >= d.length) mark(0); return d; });
  dayP.catch(() => say('error')); build(); loop(); el.dayReady = dayP; el.shoot = async t => { while (!st || !day) await new Promise(f => setTimeout(f, 50)); st.lead = .02; mark(t); want(t); while (!draw(t)) { await new Promise(f => setTimeout(f, 20)); want(t); } cv.style.opacity = 1; return cv; }; el.drawAt = draw; el.look = () => ({ pic: shown ? +shown.key.split('#')[0] : -1, shot: el.shot, held: [...hung.keys()], size: W + 'x' + H, sound, hold, voice: +au.currentTime.toFixed(2), drawn: ready }); Object.defineProperty(el, 'day', { get: () => day });
  document.addEventListener('visibilitychange', () => { if (document.hidden && touch && sound && going) { T = au.currentTime; au.pause(); } else if (!document.hidden && sound && going && au.paused) setTimeout(() => { if (sound && going && au.paused) voices(T).catch(() => 0); }, 50); });      // a phone put away goes quiet, like a video does
  return el;
}
