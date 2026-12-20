// stamp-shared.mjs - every page gets the site-wide pieces, automatically (2026-09-26, Claude Code).
//
// Jaron: things that belong on every page kept missing from new pages (the phone, the editor), because whoever built the page
// had to remember. Now nobody has to: Vercel runs this before every deploy (vercel.json "buildCommand"), and it adds whatever a
// page is missing. Run it locally too: `node tools/stamp-shared.mjs` (add --check to only report).
//
// Stamped into every .html page unless the page opts out with a marker comment:
//   clerk      - developer notes, except Kingdom                 opt out: <!-- hb:no-clerk -->
//   analytics  - Vercel Web Analytics                         opt out: <!-- hb:no-analytics -->
//   editor     - /hb-editor.js (admin Edit button + phone fixes) opt out: <!-- hb:no-editor -->
//   phone      - /bubble.js (the messages phone)               opt out: <!-- hb:no-phone -->  (pages with their own phone,
//                e.g. Ashgrove's shell phone, are skipped automatically)
//   homescreen - manifest + iPhone home-screen app metas + opaque apple-touch-icon (brand/apple-touch-icon.png)  opt out: <!-- hb:no-homescreen -->
//   icon       - the H-heartbeat tab icon (/brand)            opt out: <!-- hb:no-icon -->  (pages with their own icon keep it)
import { readdirSync, readFileSync, writeFileSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(fileURLToPath(import.meta.url), "..", "..");
const CHECK = process.argv.includes("--check");
const SKIP_DIRS = new Set(["node_modules", ".git", ".vercel", "tests", "supabase", "docs", "tools", "api"]);

// Keep the one-day invitation out of history, analytics and route logs.
// Normal visitors don't load the clerk module or the screenshot library.
function startClerk() {
  const l=location,P=URLSearchParams;
  if(window!==window.top||new P(l.search).get("dev")!=="1")return;
  const q=new P(l.hash.slice(1)),grant=q.get("clerk");
  if(grant!==null){
    q.delete("clerk");
    history.replaceState(history.state,"",l.pathname+l.search+(q+""?"#"+q:""));
  }
  import("/hb-clerk/site.mjs").then(m => m.start(grant)).catch(() => {});
}
const clerkTag = '<script data-hb-clerk>(' + startClerk.toString().replace(" startClerk","").replace(/\n\s*/g,"") + ')();</script>\n';
function clerkPosition(html) {
  // Avoid script-like strings in comments, fallback text and templates.
  const source=html.replace(/<!--[\s\S]*?-->|<(template|textarea|noscript|style|title|xmp)\b[^>]*>[\s\S]*?<\/\1\s*>/gi,s=>" ".repeat(s.length));
  const charset=source.match(/<meta\b[^>]*\bcharset\s*=[^>]*>/i);
  const script=source.search(/<script\b/i);
  if(charset&&(script<0||charset.index<script))return charset.index+charset[0].length;
  const head=source.match(/<head\b[^>]*>/i);
  if(head)return head.index+head[0].length;
  const doc=source.match(/<(?:html\b[^>]*|!doctype\s+html[^>]*)>/i);
  return doc?doc.index+doc[0].length:Math.max(0,script);
}

const PIECES = [
  { id: "clerk", has: /<script\b[^>]*\bdata-hb-clerk\b/i, optOut: "hb:no-clerk", where: "early", tag: clerkTag },
  { id: "analytics", has: /_vercel\/insights\/script\.js/, optOut: "hb:no-analytics", where: "head",
    tag: '<script>window.va=window.va||function(){(window.vaq=window.vaq||[]).push(arguments)};try{if(localStorage.getItem("hb-internal")==="1")window.va("beforeSend",function(){return null})}catch(e){}</script>\n<script defer src="/_vercel/insights/script.js"></script>\n' },
  { id: "editor", has: /\/hb-editor\.js/, optOut: "hb:no-editor", where: "body", tag: '<script defer src="/hb-editor.js"></script>\n' },
  { id: "icon", has: /rel=["'](?:shortcut )?icon/i, optOut: "hb:no-icon", where: "head",
    tag: '<link rel="icon" type="image/svg+xml" href="/brand/h-heartbeat.svg">\n<link rel="icon" type="image/png" href="/brand/h-heartbeat.png">\n' },
  { id: "homescreen", has: /rel=["']manifest["']/, optOut: "hb:no-homescreen", where: "head",
    tag: '<link rel="manifest" href="/manifest.webmanifest">\n<meta name="apple-mobile-web-app-capable" content="yes">\n<meta name="mobile-web-app-capable" content="yes">\n<meta name="apple-mobile-web-app-status-bar-style" content="black">\n<meta name="apple-mobile-web-app-title" content="Heartbeat">\n' },
  { id: "apple-icon", has: /rel=["']apple-touch-icon/i, optOut: "hb:no-homescreen", where: "head",
    tag: '<link rel="apple-touch-icon" href="/brand/apple-touch-icon.png">\n' },
  { id: "phone", has: /\/bubble\.js/, optOut: "hb:no-phone", where: "body", tag: '<script defer src="/bubble.js"></script>\n' },
];

function* pages(dir) {
  for (const name of readdirSync(dir)) {
    if (SKIP_DIRS.has(name)) continue;
    const p = join(dir, name);
    const st = statSync(p);
    if (st.isDirectory()) {
      // built game bundles (assets/, dist/, vendor/) are someone else's output - leave them alone
      if (["assets", "dist", "vendor", "lib"].includes(name)) continue;
      yield* pages(p);
    } else if (name.endsWith(".html")) yield p;
  }
}

let changed = 0, missing = [];
for (const file of pages(root)) {
  let html = readFileSync(file, "utf8");
  const full=/<\/body>/i.test(html)&&/<\/head>/i.test(html);
  if(!full&&!/^\s*<!doctype\s+html\b/i.test(html))continue;  // allow standalone documents with optional end tags
  const before = html;
  for (const piece of PIECES) {
    if (piece.id === "clerk" && /^lab\/kingdom(?:\/|$)/i.test(relative(root, file).split(sep).join("/"))) continue;
    if(!full&&piece.id!=="clerk")continue;
    const searchable=piece.id==="clerk"?html.replace(/<!--[\s\S]*?-->/g,""):html;
    if (piece.has.test(searchable) || (piece.optOut && html.includes(piece.optOut))) continue;
    missing.push(`${relative(root, file).split(sep).join("/")}: ${piece.id}`);
    if (piece.where === "early") {
      // Retain the charset in the first 1024 bytes, ahead of other scripts.
      const at=clerkPosition(html);
      html=html.slice(0,at)+piece.tag+html.slice(at);
    } else if (piece.where === "head") html = html.replace(/<\/head>/i, piece.tag + "</head>");
    else { const i = html.search(/<\/body>(?![\s\S]*<\/body>)/i); html = html.slice(0, i) + piece.tag + html.slice(i); }
  }
  if (html !== before && !CHECK) { writeFileSync(file, html); changed++; }
}
console.log(`${CHECK ? "missing" : "stamped"}: ${missing.length} piece(s)${CHECK ? "" : ` across ${changed} page(s)`}`);
for (const m of missing) console.log("  " + m);
if (CHECK && missing.length) process.exitCode = 1;
