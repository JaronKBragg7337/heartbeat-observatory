// A way back to the mall. It shows only when you walked here out of the mall, on a small tab at the edge of the screen.
// /hb-editor.js (on every page) loads it when the page before this one was in the mall.
(() => {
  if (window.top !== window.self || document.getElementById('mall-back')) return;
  const css = document.createElement('style');
  css.textContent = '#mall-back{position:fixed;left:0;z-index:45;display:flex;align-items:center;min-height:48px;padding:0 14px 0 calc(10px + env(safe-area-inset-left));border:1px solid rgba(255,250,235,.28);border-left:0;border-radius:0 14px 14px 0;background:rgba(23,53,43,.92);color:#fff6e3;font:600 15px/1.1 system-ui,-apple-system,"Segoe UI",sans-serif;letter-spacing:0;text-decoration:none;touch-action:manipulation;-webkit-tap-highlight-color:transparent;transition:transform .25s}#mall-back:active{background:#2b5d4c}#mall-back[hidden]{display:none}@media print{#mall-back{display:none}}';
  const a = document.createElement('a'); a.id = 'mall-back'; a.href = '/mall/'; a.textContent = '\u2039 The Mall'; a.setAttribute('aria-label', 'Go back to the Mall'); a.hidden = true;
  a.addEventListener('click', e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); e.stopPropagation();
    if (document.pointerLockElement) document.exitPointerLock();
    // the browser still has the mall just as you left it: go back to that. If this page added steps of its own, open the mall instead
    const here = location.pathname; let left = false; addEventListener('pagehide', () => { left = true; }, { once: true });
    if (history.length > 1) history.back(); setTimeout(() => { if (!left && location.pathname === here) location.href = '/mall/'; }, history.length > 1 ? 900 : 0);
  });
  // a drag that starts on the tab must not turn the camera behind it
  for (const t of ['pointerdown', 'touchstart', 'mousedown']) a.addEventListener(t, e => e.stopPropagation(), { passive: true });
  // pick a height on the left edge where nothing of the page's own sits, and look again while the page is still putting itself together
  const free = y => { const w = a.offsetWidth || 110, h = 52; for (const px of [6, w / 2, w]) for (const py of [y + 2, y + h / 2, y + h]) for (const el of document.elementsFromPoint(px, py)) { if (el === a || el === document.body || el === document.documentElement || el.tagName === 'CANVAS') continue; const r = el.getBoundingClientRect(); if (r.width > innerWidth * .9 && r.height > innerHeight * .6) continue; return false; } return true; };
  const place = () => { a.hidden = false; const H = innerHeight; for (const k of [.30, .38, .22, .46, .15, .54, .62]) { const y = Math.round(H * k); if (free(y)) { a.style.top = y + 'px'; return; } } a.style.top = Math.round(H * .30) + 'px'; };
  const start = () => { document.head.append(css); document.body.append(a); place(); let n = 0; const t = setInterval(() => { place(); if (++n > 12) clearInterval(t); }, 1500); addEventListener('resize', () => setTimeout(place, 250)); };
  document.body ? start() : addEventListener('DOMContentLoaded', start);
})();
