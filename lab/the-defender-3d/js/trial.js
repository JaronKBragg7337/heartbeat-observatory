// The rules of the trial. No pictures in here, and no dice: the same choices always give the same verdict.
import * as C from './case1.js';
const { FACTS: F, JURORS: J, LINKS } = C, clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const TUNE = { state: .56, def: .5, cut: .74, mem: .62, need: .82, social: .5, base: 1.7, cap: 3.2, notice: .38 };
// nobody hears everything the same way: how much juror j happened to notice fact f (fixed, so the same trial always ends the same)
const notice = (j, f) => { let h = 7; for (const c of j + f) h = (h * 131 + c.charCodeAt(0)) % 100003; return 1 + TUNE.notice * (2 * h / 100003 - 1); };
// the three jurors who would care most about a fact; their voices are recorded for it
export const CARE = {}; for (const f in F) { if (!C.SAYS[f]) continue; CARE[f] = Object.keys(J).sort((a, b) => (J[b].m[F[f].tag] || 1) * J[b].talk * notice(b, f) - (J[a].m[F[f].tag] || 1) * J[a].talk * notice(a, f)).slice(0, 4); for (const j in J) if (C.SPECIAL[j]?.[f] && !CARE[f].includes(j)) CARE[f].push(j); }
export class Trial {
  constructor(o = {}) { Object.assign(this, { know: {}, rec: {}, heard: {}, seq: 0, like: {}, trust: 1, asked: {}, panel: Object.keys(J), jury: [], gone: [], shown: {}, theme: null, promise: 'none', commit: {}, count: {}, objections: { won: 0, lost: 0 }, testified: false, called: [], okoro: [], lateFair: false }, o); for (const j in J) this.like[j] ??= 0; }
  learn(k) { if (!k || this.know[k]) return false; this.know[k] = 1; return true; }
  mood(d, only) { for (const j in J) if (!only || only.includes(j)) this.like[j] = clamp(this.like[j] + d, -5, 4); }
  // ---- what goes into the record.  clar = how clearly it was said
  add(list, clar = 1, by) { const fresh = []; for (const f of list || []) { if (!F[f]) throw new Error('no fact ' + f); const old = this.rec[f]; if (!old) fresh.push(f); this.rec[f] = { clar: Math.max(old?.clar || 0, clar), n: old?.n ?? ++this.seq, by: old?.by ?? by }; } return fresh; }
  strike(list) { for (const f of list || []) { const r = this.rec[f]; if (r) { delete this.rec[f]; this.heard[f] = .35; } } }
  // ---- picking the jury
  askPanel(id) { const p = C.PANEL.find(x => x.id === id); this.asked['panel:' + id] = 1; Object.assign(this.shown, p.show); return p; }
  canCause() { return this.asked['panel:silent'] && this.panel.includes('j16'); }
  send(j) { this.panel = this.panel.filter(x => x !== j); this.gone.push(j); }
  // the State sends home the people it worries about most
  stateSends(n) { const out = this.panel.slice().sort((a, b) => (J[a].base - J[a].need * .3) - (J[b].base - J[b].need * .3)).slice(0, n); out.forEach(j => this.send(j)); return out; }
  seat() { this.jury = this.panel.slice(0, 12); return this.jury; }
  // ---- the State asks, you may object.  late = the answer had started
  object(step, ground, late = false) {
    const R = C.RULE; if (!step.o) { this.objections.lost++; this.mood(-.35); if (this.objections.lost > 3) this.mood(-.35); return { ok: false, say: step.trap && ground === 'hearsay' ? R.trap : this.objections.lost > 3 ? R.many : R.no }; }
    if (!step.o.includes(ground)) { this.objections.lost++; this.mood(-.15); return { ok: false, say: R.ground }; }
    this.objections.won++; this.mood(.12); if (late) { this.strike(step.f); return { ok: true, late: true, say: R.late }; }
    return { ok: true, say: step.disregard ? R.lawyer : R[ground] || R.yes };
  }
  answer(step, w) { return this.add(step.f, 1, w); }
  // ---- you ask
  questions(w, mine = false) { const L = mine ? C.MINE[w].ask : C.WIT[w].cross; return L.filter(q => !this.asked[w + ':' + q.id] && (q.need || []).every(k => this.know[k]) && !(q.unless || []).some(k => this.know[k]) && !(q.after && !this.asked[w + ':' + q.after]) && !(q.needNot && this.rec[q.needNot])); }
  ask(w, id, mine = false) {
    const q = (mine ? C.MINE[w].ask : C.WIT[w].cross).find(x => x.id === id), n = this.count[w] = (this.count[w] || 0) + 1; this.asked[w + ':' + id] = 1; if (mine && w === 'client') this.testified = true;
    const o = q.oIf ? q.oIf(this) : q.o; if (o) { this.mood(-.15 + (q.like || 0) * .5); return { q, objected: o, ruling: C.RULE.you, facts: [] }; }
    if (q.oIf && this.rec.g_told) { /* it was their own question */ }
    if (q.commit) this.commit[w + ':' + q.commit] = 1; if (q.k) this.learn(q.k); if (q.like) this.mood(q.like * .5);
    const clar = (q.strong ? (this.commit[w + ':' + q.strong] ? 1.15 : .85) : 1) * (n > 9 ? .8 : n > 7 ? .9 : 1), strongLost = !!q.strong && !this.commit[w + ':' + q.strong];
    if (n > 9) this.mood(-.15); return { q, facts: this.add(q.f, clar, w), clar, strongLost };
  }
  // ---- how sure one juror is that it was Eli
  mem(j, f) { return (this.memo?.[j]?.[f]) ?? (this.picks?.includes(f) ? 1.15 : clamp(TUNE.mem * notice(j, f) * (1 + ((J[j].m[F[f].tag] || 1) - 1) * .6), .3, 1.1)); }
  m(j, f) { return J[j].m[F[f].tag] || 1; }
  parts(j) {
    const all = { ...this.rec }; for (const f in this.heard) if (!all[f]) all[f] = { clar: this.heard[f] };
    const resp = clamp(1 + this.like[j] * .07, .55, 1.18), out = {}, cut = {}; for (const f in all) { const x = F[f]; if (!x.cuts) continue; const k = all[f].clar * this.mem(j, f) * resp * (1 + (this.m(j, f) - 1) * .5) * TUNE.cut * (this.themeTags?.includes(x.tag) ? 1.1 : 1); for (const g in x.cuts) { const c = clamp(x.cuts[g] * k, 0, .97); cut[g] = 1 - (1 - (cut[g] || 0)) * (1 - c); } }
    for (const f in all) { const x = F[f], a = all[f].clar; if (x.w >= 0 && f[0] === 'g') out[f] = x.w * a * (1 + (this.m(j, f) - 1) * .6) * (1 - (cut[f] || 0)) * TUNE.state * (1 + (notice(j, f) - 1) * .5); else out[f] = x.w * a * this.m(j, f) * this.mem(j, f) * resp * TUNE.def * (this.themeTags?.includes(x.tag) ? 1.1 : 1); }
    out.links = (this.linked || []).reduce((s, l) => s + l.w * TUNE.def * resp, 0); return { out, cut };
  }
  sure(j) { const { out } = this.parts(j); let g = J[j].base * TUNE.base, d = 0; for (const f in out) if (out[f] < 0) d -= out[f]; else g += out[f]; g -= TUNE.cap * (1 - Math.exp(-d / TUNE.cap)); const p = C.OPENING.promises.find(x => x.id === this.promise); if (p?.keep) g += p.keep.some(f => this.rec[f]) ? -.25 : .7; if (!this.testified) g += j === 'j16' ? 1 : this.theme === 'proof' ? 0 : .12; return g + (this.push?.[j] || 0); }
  need(j) { return J[j].need * TUNE.need; }
  value() { let v = this.rec.g_value ? 3 : 0; for (const f in this.rec) if (F[f].v < 0) v += F[f].v * Math.min(1, this.rec[f].clar + .1); return v; }
  // ---- "the State rests": ask the judge to end it
  motion() { return ['f_code', 'f_gave', 'f_first', 'f_lamp'].every(f => this.rec[f]) && (this.rec.f_glasses || this.rec.f_thought) && this.rec.f_two && this.rec.f_nopatch && !this.rec.g_told; }
  openWith(theme, promise) { this.theme = theme; this.promise = promise; const t = C.OPENING.themes.find(x => x.id === theme); this.themeTags = t.tags; this.mood(t.like * .3); }
  close(picks, ask) { this.picks = picks.slice(0, 5); this.linked = LINKS.filter(l => picks.includes(l.a) && picks.includes(l.b)); const a = C.CLOSE.asks.find(x => x.id === ask); if (a?.wants && !this.rec[a.wants]) this.mood(-1); if (a?.like) this.mood(a.like * .3); this.ask_ = ask; }
  // ---- the jury room
  deliberate() {
    this.memo = {}; this.push = {}; const jury = this.jury, script = [], said = {}, votes = [], used = {}; for (const j of jury) { this.memo[j] = {}; for (const f in this.rec) this.memo[j][f] = this.mem(j, f); this.push[j] = 0; }
    const vote = j => this.sure(j) > this.need(j), tally = () => { const g = jury.filter(vote); votes.push({ g, n: jury.filter(j => !g.includes(j)), at: script.length }); return g.length; };
    const head = jury.slice().sort((a, b) => J[b].talk - J[a].talk)[0], put = (j, t, kind, x = {}) => script.push({ j, t, kind, ...x }); const lines = {}; const once = (k, L) => L[(lines[k] = (lines[k] ?? -1) + 1) % L.length];
    put(head, C.ROOM.start[0], 'lead'); let g = tally(), ballot = 0; const first = votes[0];
    // the lines you closed with are the first thing on the table: whoever cares most about each one brings it up
    { const took = {}; for (const f of (this.picks || []).filter(f => this.rec[f] && CARE[f]?.some(j => jury.includes(j))).sort((a, b) => F[a].w - F[b].w).slice(0, 2)) { const j = jury.filter(k => CARE[f].includes(k) && !took[k]).sort((a, b) => (this.sure(a) - this.need(a)) - (this.sure(b) - this.need(b)))[0]; if (!j) continue; took[j] = 1; const L = C.SAYS[f] || [F[f].t], sp = SP(j, f); put(j, sp || L[0], 'point', { f, guilty: false, yours: true }); said[f] = 1; said[f + j] = 1; for (const k of jury) if (k !== j) this.memo[k][f] = Math.min(1.25, (this.memo[k][f] || .7) + .08); } }
    // nearly everybody agrees already: the least sure one says out loud what still bothers them, and somebody who heard the answer gives it
    if (first.g.length <= 2) for (const q of Object.keys(this.rec).filter(f => f[0] === 'g' && C.SAYS[f]).sort((a, b) => F[b].w - F[a].w)) {
      const k = jury.filter(j => CARE[q].includes(j)).sort((a, b) => (this.need(a) - this.sure(a)) - (this.need(b) - this.sure(b)))[0], A = Object.keys(this.rec).filter(f => (F[f].cuts?.[q] || 0) >= .35 && !said[f]).sort((a, b) => F[b].cuts[q] - F[a].cuts[q]).map(f => [f, jury.find(j => j !== k && CARE[f].includes(j))]).find(p => p[1]);
      if (!k || !A) continue; const [f, j] = A; put(k, C.SAYS[q][0], 'point', { f: q, guilty: true, doubt: true }); put(j, SP(j, f) || C.SAYS[f][0], 'point', { f, guilty: false }); put(k, once('turn', C.ROOM.turn), 'turn', { moved: [k], to: false }); said[q] = said[f] = said[f + j] = 1; used[k] = used[j] = 1; break; }
    for (; ballot < 4; ballot++) {
      const spoke = {}, n = ballot ? 4 : 6; let side = g >= 6; for (let i = 0; i < n; i++) {
        const G = jury.filter(vote), pool = (side ? G : jury.filter(j => !G.includes(j))).filter(j => !spoke[j]), any = pool.length ? pool : jury.filter(j => !spoke[j]); side = !side; if (!any.length) break;
        let best = null; for (const j of any) { const guilty = vote(j), { out } = this.parts(j); for (const f in this.rec) { if (said[f] >= (SP(j, f) ? 2 : 1) || (guilty ? f[0] !== 'g' : f[0] !== 'f')) continue; let v = Math.abs(out[f] || 0) * (CARE[f]?.includes(j) ? 1 : .25); if (!guilty && F[f].cuts) for (const k in F[f].cuts) if (this.rec[k]) v += F[k].w * F[f].cuts[k] * .5; v *= (used[j] ? .35 : 1) * J[j].talk * (SP(j, f) ? 1.6 : 1); if (!best || v > best.v) best = { j, f, v, guilty }; } }
        if (!best) continue; const { j, f, guilty } = best; spoke[j] = used[j] = 1; const L = C.SAYS[f] || [F[f].t], sp = SP(j, f); put(j, sp && !said[f + j] ? sp : L[(said[f] || 0) % L.length], 'point', { f, guilty }); said[f] = (said[f] || 0) + 1; said[f + j] = 1;
        const str = clamp(best.v / J[j].talk / 1.2, .3, 1.4), was = {}; for (const k of jury) was[k] = vote(k); for (const k of jury) { if (k === j) continue; this.memo[k][f] = Math.min(1.25, (this.memo[k][f] || .7) + .3 * (1 - J[k].stub * .6)); this.push[k] += (guilty ? 1 : -1) * TUNE.social * .5 * J[j].talk * (1 - J[k].stub) * str; }
        const moved = jury.filter(k => vote(k) !== was[k]); if (moved.length) put(moved[0], vote(moved[0]) ? once('turnG', C.ROOM.turnG) : once('turn', C.ROOM.turn), 'turn', { moved, to: vote(moved[0]) }); }
      put(head, ballot || g === 0 || g === 12 ? C.ROOM.vote : C.ROOM.vote, 'vote'); g = tally(); if (g === 0 || g === 12) break;
      const few = g <= 6 ? jury.filter(vote) : jury.filter(j => !vote(j)); if (ballot >= 2 && few.length <= 2 && few.every(j => J[j].stub < .7)) { for (const j of few) { this.push[j] += (g <= 6 ? -1 : 1) * 9; put(j, once(g <= 6 ? 'turn' : 'turnG', g <= 6 ? C.ROOM.turn : C.ROOM.turnG), 'turn', { moved: [j], to: g > 6 }); } g = tally(); break; }
      if (ballot < 3) put(head, C.ROOM.split, 'lead'); }
    let v = g === 0 ? 'ng' : g === 12 ? 'g' : 'hung'; if (v === 'g' && this.value() < 1) { v = 'lesser'; put(jury.find(j => ['j11', 'j3', 'j10'].includes(j)) || head, C.ROOM.value, 'value'); }
    if (v === 'hung') { const G = jury.filter(vote), few = G.length <= 6 ? G : jury.filter(j => !G.includes(j)); put(few.slice().sort((a, b) => J[b].stub - J[a].stub)[0], C.ROOM.hold, 'hold'); put(head, C.ROOM.hung, 'end'); } else put(head, C.ROOM.done, 'end');
    return { verdict: v, script, votes, first, last: votes[votes.length - 1], head };
    function SP(j, f) { return C.SPECIAL[j]?.[f]; }
  }
}
export function score(t, r) { return { won: r.verdict === 'ng', facts: Object.keys(t.rec).filter(f => f[0] === 'f').length, of: Object.keys(F).filter(f => f[0] === 'f').length, obj: t.objections }; }
