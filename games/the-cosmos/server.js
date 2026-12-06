// ============================================================================
// server.js — static file server for local development only.
//
// This serves the client so a browser can load ES modules over http:// (they
// do not load from file://). It is not, and will never be, the authoritative
// game server — it has no state, no validation, and no idea what the game is.
//
// Run: node server.js   ->  http://localhost:8378/
// ============================================================================

import { createServer } from 'http';
import { readFile, stat } from 'fs/promises';
import { readFileSync } from 'fs';
import { join, extname, normalize } from 'path';
import { fileURLToPath } from 'url';

const ROOT = fileURLToPath(new URL('.', import.meta.url));
const PORT = process.env.PORT || 8378;
const BUILD_ID = () => { try { return JSON.parse(readFileSync(join(ROOT, 'build.json'), 'utf8')).id; } catch { return 'unknown'; } };

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.webp': 'image/webp', '.svg': 'image/svg+xml',
  '.ktx2': 'image/ktx2', '.glb': 'model/gltf-binary', '.mp3': 'audio/mpeg',
};

createServer(async (req, res) => {
  try {
    let rel = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (rel.endsWith('/')) rel += 'index.html';
    // The authority's private code and local storage must never be downloadable.
    if (rel.startsWith('/server/') || rel.split('/').some(p=>p.startsWith('.'))) {
      res.writeHead(404).end('not found'); return;
    }

    // The Loft people live at /homes/people/ on the live site, two folders up in the repo. Dev route for them (read-only).
    let base = ROOT;
    if (rel.startsWith('/homes/people/')) base = normalize(join(ROOT, '..', '..'));

    // Never serve outside the project directory (or the people folder above).
    const full = normalize(join(base, rel));
    if (!full.startsWith(normalize(base)) || (base !== ROOT && !full.startsWith(normalize(join(base, 'homes', 'people'))))) {
      res.writeHead(403).end('forbidden');
      return;
    }

    const info = await stat(full).catch(() => null);
    if (!info || !info.isFile()) {
      res.writeHead(404, { 'content-type': 'text/plain' }).end('not found');
      return;
    }

    const buf = await readFile(full);
    res.writeHead(200, {
      'content-type': TYPES[extname(full).toLowerCase()] || 'application/octet-stream',
      'cache-control': 'no-cache',
      'x-cosmos-build': BUILD_ID(),
    }).end(buf);
  } catch (err) {
    res.writeHead(500, { 'content-type': 'text/plain' }).end(String(err));
  }
// 12/5/2026: this machine only (127.0.0.1), not every network the PC is on. HOST=0.0.0.0 opens it up on purpose.
}).listen(PORT, process.env.HOST || '127.0.0.1', () => {
  console.log(`The Cosmos — dev server on http://localhost:${PORT}/`);
});
