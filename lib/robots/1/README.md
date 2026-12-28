# Put a robot in any game
Start from `example.html` in this folder: https://heartbeatobservatory.com/lib/robots/1/example.html (add `?robot=flyer`, `trike` or `guest`). It is the shortest page with a robot you can drive.

The page needs this in its head, so everything shares one three.js (r170):
```html
<script type="importmap">{"imports":{"three":"/lib/robots/1/three_/three/build/three.module.min.js","three/addons/":"/lib/robots/1/three_/three/jsm/"}}</script>
```
```js
import { robot, rider, Pad, Fx, Sound } from '/lib/robots/1/robots.js';
const m = await robot('rex', scene);                      // rex, flyer, trike, guest (Claude chat's T. rex)
m.put(x, z, facing);
m.tick(dt, { x, z, run, aim, fire, turn, up }, place);    // every frame. x, z = which way to go in the world, length 0 to 1. aim = a point. turn and up steer the flyer in the air
m.act(); m.roar(); m.sweep(); m.takeoff(); m.land();      // bite, peck or ram; roar; tail swing; fly
m.hurt(null, point, .25); m.armor; m.mend();              // damage. armor goes from 1 down to 0
m.b.setLevel(null, 1); m.b.show('guns', false);           // armor 1 scrap, 2 field, 3 heavy. Parts on and off: guns lamps fins horns club blade saddle carriage cargo
m.on.step / shot / roar / bite / swipe / crash = (m, ...) => {}   // the game decides what each one does
```
- `place` is anything with `bump(m, dt)` (walls), and for the flyer `over(m)`, `turnback(m, dt)` and `room(m)`. Leave it out for an open field. The Robot Yard's own is `/lab/robo-dino-look/drive/js/range.js`.
- The page needs a sun with shadows and a `scene.environment` (metal is black without something to reflect). `Worlds` gives you one of ours.
- Getting in and out: `m.way(person)` gives the steps; `/lab/robo-dino-look/drive/js/play.js` shows how (`boarding`).
- A game without guns: `m.b.show('guns', false)`. Where there are guns, they stay a glowing game look.
- Size on a phone: about 3 MB a robot plus 1.5 MB of pictures. Draw at most two or three close up.

Folder `1` only ever gets fixes that can't break a game already using it. Anything bigger goes in a new folder `2`.
Made by Heartbeat Observatory (Jaron's idea, robots by Dello; the guest by Claude chat). Free to use, CC0. three.js is MIT.
