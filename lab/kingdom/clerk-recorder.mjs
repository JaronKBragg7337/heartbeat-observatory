// Ephemeral trail for the development clerk. Copy only known game coordinates,
// counters and enums. Never serialize the scene, a DOM node, inputs or a save.
const HZ = 5, WINDOW_MS = 30000, MAX_EVENTS = 128;
const choices = words => {
  const allowed = new Set(words.split(' '));
  return value => allowed.has(value) ? value : null;
};
const region = choices('hall sdoor yard gate lane cdoor cot stair vault ddoor lobby nstairm nstair nland ndoor1 cdoor2 chanc great kdoor2 kings kdoor kitchen pantryd pantry butteryd buttery larderd larder chdoor chapel sanct gudoor guest gdoor ghead guard gfoot gup gdown gpass glob celld cell marshal mland barnd barn track fyard fyard2 fgap headland fallow fallow2 roam');
const mode = choices('sit rising sitting free');
const harvest = choices('cut dry thresh sort full fill packed');
const haul = choices('lift short load drive carry set back step join out approach take toHoist hang hoist pour lower leave return done');
const order = choices('advance reserve cancel depart handover farm');
const wheat = new Set(['stages', -267, -255, -100, -30, -9, 0]);
const actions = new Map([
  ['actBtn','act'], ['mapBtn','map'], ['bagBtn','bag'], ['menuBtn','menu'],
  ['setView','camera'], ['setQuality','quality'], ['sowBtn','sow'],
  ['reapBtn','harvest'], ['wheatBtn','wheat'], ['closeCredits','back']
]);
const panels = ['menu','settings','credits','map','bag'];
const number = v => Number.isFinite(v) && Math.abs(v) < 1e8 ? Math.round(v * 1000) / 1000 : 0;
const counter = v => Number.isSafeInteger(v) && v >= 0 ? v : null;
const monotonic = () => performance.now();

function pose(out, p) {
  out.x = number(p?.x);
  out.y = number(p?.y);
  out.h = number(p?.h);
  out.yaw = number(p?.yaw);
}

export function makeRecorder(ctx, clock = monotonic) {
  const doc = globalThis.document;
  const started = clock(), samples = [], events = [], world = {};
  let elapsed = 0, bucket = -1, closed = false;
  // A background tab can stop receiving frames. Real elapsed time still expires
  // old observations. Explicit dt also supports deterministic offline playback.
  const nowMs = () => Math.round(Math.max(elapsed, clock() - started));
  function expire(list, ms) {
    while (list.length && list[0].t * 1000 < ms - WINDOW_MS - 0.001) list.shift();
  }
  function event(ms, type, value) {
    expire(events, ms);
    if (events.length >= MAX_EVENTS) events.shift();
    events.push({ t: ms / 1000, type, value });
  }
  function change(ms, type, value) {
    if (world[type] === value) return;
    if (Object.hasOwn(world, type)) event(ms, type, value);
    world[type] = value;
  }

  // A tap can open and close a preview between two frames. Record only the
  // action, without reading button labels, input values, keys or pointer data.
  function click(e) {
    const button = e.target?.closest?.('button');
    if (closed || !button) return;
    let action = actions.get(button.id);
    if (!action && button.closest('#wheatBook,#reapBook')) action = 'preview';
    if (!action && button.closest('.panel')) {
      if (button.hasAttribute('data-close')) action = 'close';
      if (button.hasAttribute('data-open')) action = 'open';
    }
    if (action) event(nowMs(), 'action', action);
  }
  doc?.addEventListener?.('click', click, true);

  function sample(dt, clerk) {
    if (closed) return;
    if (Number.isFinite(dt) && dt > 0) elapsed += Math.min(dt, 86400) * 1000;
    const ms = nowMs(), game = globalThis.window?.KINGDOM ?? ctx;
    const { K, cam } = ctx;
    const next = Math.floor(ms / (1000 / HZ));
    // Retain the latest observed pose in each bucket, with no synthetic frames.
    // Allocate one record per 200 ms, even on a high refresh rate display.
    if (next !== bucket) {
      expire(samples, ms);
      samples.push({ king:{}, clerk:{eye:[0,0,0]}, cam:{} });
      bucket = next;
      if (doc?.getElementById) change(ms, 'panel', panels.find(id => doc.getElementById(id)?.hidden === false) ?? null);
    }
    const row = samples.at(-1);
    row.t = ms / 1000;
    row.time = number(ctx.U?.time?.value);
    pose(row.king, K);
    pose(row.clerk, clerk);
    row.clerk.pitch = number(clerk?.pitch);
    for (let i = 0; i < 3; i++) row.clerk.eye[i] = number(clerk?.eye?.[i]);
    row.cam.yaw = number(cam.yaw);
    row.cam.pitch = number(cam.pitch);
    row.cam.first = cam.first === true;
    row.king.mode = mode(K.mode);
    row.king.region = region(K.region);

    // Observe transitions every frame. A state change is distinct from an
    // attempted interaction (for example a gate opening without a tap).
    change(ms, 'region', row.king.region);
    change(ms, 'mode', row.king.mode);
    change(ms, 'first', row.cam.first);
    change(ms, 'moving', Number.isFinite(K.speed) && K.speed > 0.05);
    change(ms, 'pence', counter(game.pence));
    const gate = game.gate;
    change(ms, 'gate', !gate ? null : gate.k >= .99 ? 'open' : gate.want ? 'opening' : 'closed');
    change(ms, 'ready', game.ready3 ? 3 : game.ready2 ? 2 : 1);
    const animals = game.animals ?? ctx.animals;
    change(ms, 'sowPreview', animals?.sowing?.previewing === true);
    change(ms, 'sowing', animals?.sowing?.active === true);
    change(ms, 'furrow', counter(animals?.TM?.lane));
    change(ms, 'ploughDown', animals?.TM?.cut === true);
    const crop = game.crops?.mode;
    change(ms, 'wheat', wheat.has(crop) ? crop : null);
    change(ms, 'harvestPreview', harvest(game.harvest?.mode));
    change(ms, 'harvest', harvest(game.harvest?.state?.phase));
    change(ms, 'cartPreview', haul(game.walter?.mode));
    const job = game.walter?.state ?? ctx.WORK?.job;
    change(ms, 'haul', haul(job?.phase));
    change(ms, 'sack', counter(job?.i));
    // Static map W is not a save. If the simulation is connected, observe its
    // head only, without walking the chronicle or copying any order payload.
    const sim = game.world ?? game.sim?.world ?? ctx.world;
    change(ms, 'revision', counter(sim?.revision));
    change(ms, 'order', order(Array.isArray(sim?.chronicle) ? sim.chronicle.at(-1)?.order?.kind : null));
    if (sim) row.tickMs = counter(sim.state?.tickMs);
  }

  function snapshot() {
    const ms = nowMs();
    expire(samples, ms);
    expire(events, ms);
    // All retained values are small JSON primitives or private plain objects.
    return JSON.parse(JSON.stringify({version:1, hz:HZ, windowSeconds:30,
      now:ms / 1000, samples, events, world:samples.length ? world : {}}));
  }
  function dispose() {
    closed = true;
    doc?.removeEventListener?.('click', click, true);
    samples.length = events.length = 0;
    for (const k of Object.keys(world)) delete world[k];
  }
  return {sample, snapshot, dispose};
}
