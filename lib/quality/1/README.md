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
Before something big loads: `q.hush(3)`. Grow it: add a rung to the end of `LADDER`, or a line to `KNOBS`. After any change: `node try.mjs`.

On the site: `https://heartbeatobservatory.com/lib/quality/1/quality.js`. Folder `1` only ever gets fixes that can't break a page already using it.
Anything bigger goes in a new folder `2`, and pages move over one at a time.
