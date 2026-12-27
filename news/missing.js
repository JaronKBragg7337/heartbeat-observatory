// Which of the AIs behind the show did NOT report that day (Jaron 12/27/2026: "the news needs labeled right if an AI was missing").
// Pure functions only, so they can be tested without a browser. show.js puts the answer on the page.
//
// Seven desks are expected every morning. A desk counts as missing when ANY of these says so:
//   1. the MSI's own check at 3:45 AM: sources-<date>.json, "desks": { "grok": "missing", "kimi": "standin", ... }
//      (and its older "level" field, which is only about Kimi)
//   2. the writer: the episode's "missing_desks": ["grok"]
//   3. when neither exists: the desk is not in the episode's sources AND its file is not in the public watch repo.
//      Not being listed is not enough by itself: on 12/15, 12/16, 12/18 and 12/21 the writer left out desks that had filed.
export const CREW = {
  claude: { name: "Claude", made: "Claude", lost: "" },
  codex: { name: "Codex", made: "Codex", lost: "" },
  deepseek: { name: "DeepSeek", made: "DeepSeek", lost: "its cross-check of the other reports" },
  kimi: { name: "Kimi", made: "Kimi's First Light desk", area: "Asia, the Middle East, Russia, Africa and Oceania" },
  grok: { name: "Grok", made: "Grok's Meridian desk", area: "Europe, Latin America, the Caribbean and Africa" },
  msi: { name: "the MSI's feed reader", made: "the MSI's wire feeds", lost: "its own list of feeds" },
  perplexity: { name: "Perplexity", made: "a Perplexity scout with its own sources", lost: "its separate set of sources" },
};
const IDS = Object.keys(CREW);
export const list = (a) => a.length < 2 ? a.join("") : a.length === 2 ? a.join(" and ") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1];

// the desks an episode's source list names (a "-gaps" file is Grok's blind-spot check, not its report)
export function cited(ep) {
  const s = (ep.sources || []).map((x) => `${x.name || ""} ${x.url || ""}`);
  return IDS.filter((k) => s.some((t) => new RegExp(`(^|/)${k}/\\d{4}-\\d\\d-\\d\\d(?!-)`).test(t)));
}
// exists(id) -> true: the file is there, false: it is not, null: couldn't look
export async function whoIsMissing(ep, note, exists) {
  const out = new Map(), n = note && note.date === ep.date ? note : null;
  const desks = n && n.desks && typeof n.desks === "object" ? n.desks : null;
  if (desks) IDS.forEach((k) => { if (desks[k] === "missing" || desks[k] === "standin") out.set(k, desks[k]); });
  const said = Array.isArray(ep.missing_desks) ? ep.missing_desks.map((x) => String(x).toLowerCase().trim()).filter((k) => CREW[k]) : null;
  if (said) said.forEach((k) => { if (!out.has(k)) out.set(k, "missing"); });
  if (!desks && !said && Array.isArray(ep.sources) && ep.sources.length) {
    const have = cited(ep), rest = IDS.filter((k) => !have.includes(k));
    const there = await Promise.all(rest.map((k) => exists(k).catch(() => null)));
    rest.forEach((k, i) => { if (there[i] === false) out.set(k, "missing"); else if (there[i] === null) out.set(k, "unlisted"); });
  }
  if (n && n.level === "standin") out.set("kimi", "standin");
  else if (n && n.level === "out") out.set("kimi", "out");
  // nobody reported first, then the one somebody else covered
  return IDS.filter((k) => out.has(k)).map((id) => ({ id, how: out.get(id), ...CREW[id] })).sort((a, b) => (a.how === "standin") - (b.how === "standin"));
}
// the words: one sentence for each missing AI
export function why(m) {
  if (m.id === "kimi" && m.how === "standin") return `Kimi is out. DeepSeek filled in on ${m.area}, and a script checked its links, but it isn't Kimi's own view.`;
  if (m.id === "kimi" && m.how === "out") return `Kimi is out, and no stand-in passed our checks, so this show may miss news from ${m.area}.`;
  const N = m.name[0].toUpperCase() + m.name.slice(1);
  if (m.how === "unlisted") return `No report from ${m.name} is listed in this show's sources.`;
  return `${N} didn't file a report in time, so this show ${m.area ? `may have less from ${m.area}` : m.lost ? `doesn't have ${m.lost}` : "doesn't have what it would have found"}.`;
}
// "How this show is made" must not claim a desk that didn't report
export function madeFrom(miss) {
  const gone = new Set(miss.map((m) => m.id)), order = ["codex", "deepseek", "claude", "kimi", "grok", "msi", "perplexity"], kimi = miss.find((m) => m.id === "kimi");
  const here = order.filter((k) => !gone.has(k)).map((k) => k === "deepseek" && kimi && kimi.how === "standin" ? "DeepSeek (also standing in for Kimi's First Light desk)" : CREW[k].made);
  return { here: list(here), gone: list(order.filter((k) => gone.has(k)).map((k) => CREW[k].made)) };
}
