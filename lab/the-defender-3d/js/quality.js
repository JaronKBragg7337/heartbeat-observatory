// How rich the picture is, from what this device really does (measured, never guessed from its name).
// Small on purpose: the first piece of the shared one for all our 3D pages. Add a rung to LADDER and everything else follows.
export const LADDER = [{ id: 'light', dpr: 1 }, { id: 'fair', dpr: 1.3 }, { id: 'good', dpr: 1.7 }, { id: 'sharp', dpr: 2.2 }, { id: 'best', dpr: 3 }];
export function quality({ key, set, ladder = LADDER, slow = 1 / 38, quick = 1 / 57 }) {
  const get = k => { try { return JSON.parse(localStorage.getItem(key + k)); } catch { return null; } }, put = (k, v) => { try { v === null ? localStorage.removeItem(key + k) : localStorage.setItem(key + k, JSON.stringify(v)); } catch {} };
  const real = devicePixelRatio || 1; let top = 0; while (top < ladder.length - 1 && ladder[top].dpr < real - .05) top++; // no more dots than the screen has
  let pick = get('.pick'), at = pick ?? get('.at') ?? Math.min(top, 3), cap = top, ema = .017, n = 0, crashed = false; if (get('.open') && Date.now() - get('.open') < 9e5) { crashed = true; at = Math.max(0, at - 1); cap = pick === null ? at : top; } at = Math.min(at, top); // it closed on its own last time: start one rung lower
  put('.open', Date.now()); addEventListener('pagehide', () => put('.open', null)); addEventListener('visibilitychange', () => put('.open', document.hidden ? null : Date.now())); const use = i => { at = i; n = 0; set({ ...ladder[at], dpr: Math.min(real, ladder[at].dpr) }); }; use(at);
  return { get level() { return ladder[at].id; }, get auto() { return pick === null; }, crashed, top, ladder, lost() { put('.at', Math.max(0, at - 1)); put('.pick', null); }, get speed() { return Math.round(1 / ema); },
    choose(i) { pick = i; put('.pick', i); if (i !== null) use(Math.min(i, top)); else { cap = top; n = 0; } },
    tick(dt) { if (dt > .4) return; ema += (dt - ema) * .03; if (++n < 100 || pick !== null) return; if (ema > slow && at > 0) { cap = at - 1; use(at - 1); put('.at', at); } else if (ema < quick && at < cap && n > 900) { use(at + 1); put('.at', at); } } };
}
