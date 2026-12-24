# Use the quality ladder in a page
```js
import { quality, panel } from './quality.js';
const q = quality({
  key: 'hb.mypage',                 // where it remembers, one per page
  uses: ['dpr', 'shadow'],          // what your page can change: dpr shadow crowd far extra gpu
  set: now => { R.setPixelRatio(now.dpr); shadows(now.shadow); },   // called at the start and on every change
  onnote: n => showNote(n.text, n.acts),   // n.acts = [[button words, what it does], ...]
  place: () => 'courtroom',         // optional: where they were, kept with a crash
});
function frame(ms) { q.begin(); draw(); q.end(R.getContext()); q.tick((ms - last) / 1000); last = ms; }
canvas.addEventListener('webglcontextlost', () => q.lost());
menu.append(panel(q));              // the settings. Colours: --q-ink --q-soft --q-on --q-onink
```
**Three.js page? Keep the canvas one size.** In Safari's engine on our test machine, the screen goes blank for good when a canvas changes size mid-visit
(12/22 the mall, 12/24 The Defender; not seen on a real iPhone, not ruled out either). So:
```js
import { quality, steady } from './quality.js';
const pic = steady(R, (w, h) => { cam.aspect = w / h; cam.updateProjectionMatrix(); });   // it also listens for the window changing size
quality({ still: true, set: q => pic.set(q.dpr), ... });
```
Lighter happens at once, drawn in a corner and stretched. Sharper than the page opened with waits for the next visit and is tested then. Picking a sharper one
in the menu changes everything except the sharpness at once, and a note (kind `reopen`) offers to open the page again for the rest (12/24, 5 PM: it used to grow the canvas,
which blanked the screen in Safari's engine). To check a page: take real screenshots in WebKit, not copies of the canvas (`defender/build/frozen.mjs`).

Before something big loads: `q.hush(3)`. Grow it: add a rung to the end of `LADDER`, or a line to `KNOBS`. After any change: `node try.mjs`.

On the site: `https://heartbeatobservatory.com/lib/quality/1/quality.js`. Folder `1` only ever gets fixes that can't break a page already using it.
Anything bigger goes in a new folder `2`, and pages move over one at a time.

**`most: 3`** (12/24): the highest step Automatic may climb to by itself. A person can still pick any step. For pages that have run phones out of memory (the mall).
