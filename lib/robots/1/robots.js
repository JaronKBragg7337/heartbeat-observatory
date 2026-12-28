// Heartbeat Observatory robots, steady address: https://heartbeatobservatory.com/lib/robots/1/robots.js
// Folder 1 only ever gets fixes that can't break a game already using it. Anything bigger goes in a new folder 2. How to use: README.md, example.html
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'; import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
globalThis.HBV ??= "89d4603b"; const HERE = new URL('.', import.meta.url).href, FILES = new URL('/lab/robo-dino-look/assets/', import.meta.url).href;
import { Mech } from './mech.js'; import { person, Person } from './person.js';
export { Mech } from './mech.js'; export { Pad } from './pad.js'; export { Fx } from './fx.js'; export { Worlds } from './world.js'; export { Contact, Mirror } from './ground.js'; export { Sound } from './sound.js'; export { U, wire, TOUGH } from './bot.js'; export { Person } from './person.js';
/** one loader for everything */
let L = null; export const loader = () => L ??= new GLTFLoader().setDRACOLoader(new DRACOLoader().setDecoderPath(HERE + 'three_/draco/'));
export const WHO = { rex: 'Rex', flyer: 'Flyer', trike: 'Trike', guest: 'Claude chat\u2019s T. rex' }, WORLDS = FILES + 'worlds/';
/** a robot, ready to drive: await robot('rex', scene). big = the sharp version, for computers */
export const robot = (who, scene, { big = Math.min(innerWidth, innerHeight) > 700 } = {}) => Mech.load(who, { gltf: loader(), scene, base: FILES + 'dinos/', url: FILES + 'tries/chatrex.glb?v=' + HBV, name: WHO[who], big });
/** somebody to climb in: await rider(scene). Also pilot, guide, guest1, guest2, guest3 */
export async function rider(scene, n = 'rider') { const p = new Person(await person(FILES + 'people/', n, loader())); scene.add(p.o); return p; }
