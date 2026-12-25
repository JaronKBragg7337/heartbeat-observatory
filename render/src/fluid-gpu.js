// hb-render: GPU driver for the WebGPU fluid (src/fluid-gpu.wgsl). Fills particles on the CPU
// (same lattice as the JS solver), steps on the GPU, reads positions + wetness back into a plain
// Fluid object so surfacing / pool level / wetness export work unchanged.

import { Fluid, profileSDF } from './fluid.js';
import { m4 } from './mesh.js';

// One-shot run (stills): create a session, step to `steps`, read back, free the GPU buffers.
export async function runGPUFluid(device, opts) {
  const sess = await createGPUFluid(device, opts);
  await sess.advanceTo(opts.steps);
  const r = await sess.snapshot();
  sess.destroy();
  return r;
}

// A persistent session (clips): the particles and the wetness map stay on the GPU between calls, so
// advanceTo(step) continues the same simulation instead of restarting it. snapshot() copies the
// particle positions and wetness back into the CPU Fluid object (for surfacing / wetness upload).
export async function createGPUFluid(device, opts) {
  const { cpu, dt, container, groundFn, log, baseUrl } = opts;
  const src = await (await fetch(baseUrl + 'src/fluid-gpu.wgsl')).text();
  const mod = device.createShaderModule({ code: src });
  const ci = await mod.getCompilationInfo();
  for (const m of ci.messages) if (m.type === 'error') throw new Error(`fluid-gpu.wgsl:${m.lineNum}:${m.linePos} ${m.message}`);
  const names = ['predict', 'clearHeads', 'insert', 'lambdaPass', 'deltaPass', 'applyPass', 'velocityPass', 'finalizePass', 'soakFold', 'soakSpread', 'soakCopy', 'spawnPass', 'spawnReset', 'ctlPass', 'filmSpread', 'filmCopy'];
  // one explicit layout for every pass (auto layouts drop the bindings an entry point does not touch)
  const C = GPUShaderStage.COMPUTE;
  const bgl = device.createBindGroupLayout({ entries: [
    { binding: 0, visibility: C, buffer: { type: 'uniform' } },
    ...[1, 2, 3, 4, 5, 6, 7, 10, 11, 12, 13, 14].map((b) => ({ binding: b, visibility: C, buffer: { type: 'storage' } })),
    { binding: 8, visibility: C, buffer: { type: 'read-only-storage' } },
    { binding: 9, visibility: C, buffer: { type: 'read-only-storage' } },
  ] });
  const layout = device.createPipelineLayout({ bindGroupLayouts: [bgl] });
  const pipes = {};
  for (const n of names) pipes[n] = device.createComputePipeline({ layout, compute: { module: mod, entryPoint: n } });

  const n0 = cpu.n;                                    // real particles
  const spl = opts.splash || null;                     // splash droplets: spare dead slots after the real particles
  const extra = spl ? Math.min(spl.extra ?? 30000, cpu.cap - n0) : 0;
  const n = n0 + extra;                                // every kernel runs over all slots; spare ones start dead
  const cap = n;
  const mk = (size, usage, label) => device.createBuffer({ size: Math.max(16, Math.ceil(size / 16) * 16), usage, label });
  const ST = GPUBufferUsage.STORAGE, CD = GPUBufferUsage.COPY_DST, CS = GPUBufferUsage.COPY_SRC;
  const posData = new Float32Array(cap * 4), velData = new Float32Array(cap * 4);
  for (let i = 0; i < n0; i++) { posData.set([cpu.x[i * 3], cpu.x[i * 3 + 1], cpu.x[i * 3 + 2], 1], i * 4); velData.set([cpu.v[i * 3], cpu.v[i * 3 + 1], cpu.v[i * 3 + 2], 0], i * 4); }
  const posBuf = mk(cap * 16, ST | CD | CS, 'fpos'); device.queue.writeBuffer(posBuf, 0, posData);
  const velBuf = mk(cap * 16, ST | CD | CS, 'fvel'); device.queue.writeBuffer(velBuf, 0, velData);
  const predBuf = mk(cap * 16, ST, 'fpred');
  const lamBuf = mk(cap * 4, ST, 'flam');
  const dpBuf = mk(cap * 16, ST | CS, 'fdp');
  const tableBits = 21, tableSize = 1 << tableBits;
  const headBuf = mk(tableSize * 4, ST, 'fhead');
  const nxtBuf = mk(cap * 4, ST, 'fnxt');

  // ground height grid over the fluid domain
  const G = opts.groundRect || { x0: -0.3, z0: -0.5, size: 0.6, res: 512 };
  const gData = new Float32Array(G.res * G.res);
  for (let j = 0; j < G.res; j++) for (let i = 0; i < G.res; i++) gData[i + G.res * j] = groundFn(G.x0 + i / (G.res - 1) * G.size, G.z0 + j / (G.res - 1) * G.size);
  const groundBuf = mk(gData.byteLength, ST | CD, 'fground'); device.queue.writeBuffer(groundBuf, 0, gData);

  // bottle shell SDF grid (2D r,y)
  const prof = container.profile;
  const rMax = Math.max(...prof.map((p) => p[0])) + 0.01, ys = prof.map((p) => p[1]);
  const sdf = profileSDF(prof, rMax, Math.min(...ys) - 0.01, Math.max(...ys) + 0.01, 0.0003);
  // The shell is thinner than a fluid particle. A second signed field closes
  // the cavity for unreleased particles, preventing fast moving walls tunnelling
  // through them; the neck gate opens it per particle when water exits.
  const cavity = profileSDF(container.profileInner.concat([[0,container.height]]),rMax,sdf.yMin,sdf.yMax,sdf.cell);
  const sdfData=new Float32Array(sdf.d.length+cavity.d.length);sdfData.set(sdf.d);sdfData.set(cavity.d,sdf.d.length);
  const sdfBuf = mk(sdfData.byteLength, ST | CD, 'fsdf'); device.queue.writeBuffer(sdfBuf, 0, sdfData);

  // wetness
  const w = cpu.wet;
  const wres = w.res;
  // wetAdd: film additions, drop dents, and signed x/z momentum additions.
  // wetA: pore water, surface film, bottle-deformed bed height, film momentum x/z.
  const NW = wres * wres;
  const wetAdd = mk(NW * 16, ST | CD | CS, 'fwetAdd'); device.queue.writeBuffer(wetAdd, 0, new Uint32Array(NW * 4));
  const wetA = mk(NW * 20, ST | CD | CS, 'fwetA'); device.queue.writeBuffer(wetA, 0, new Float32Array(NW * 5));
  const wetB = mk(NW * 20, ST, 'fwetB');
  const counters = mk(64, ST | CD | CS, 'fcount'); device.queue.writeBuffer(counters, 0, new Uint32Array(16));
  const paramBuf = mk(512, GPUBufferUsage.UNIFORM | CD, 'fparams');
  // event history (src/history.js): GPU-side event log + per-particle contact state; tiny dummies when off
  const hist = opts.history || null;
  const evCap = hist ? (hist.capacity ?? 400000) : 1;
  const spawnBase = n, evBase = n + 1024;             // aux layout (vec4u units): n particle states | 512 splash requests x 2 | events x 3 | flow controller state (4) + log (3 per step)
  const fo = opts.flow || null;
  const ctlBase = evBase + evCap * 3, ctlCap = fo ? (fo.logSteps ?? 16000) : 1;
  const auxBuf = mk((ctlBase + 4 + ctlCap * 3) * 16, ST | CD | CS, 'faux');
  const auxInit = new Uint32Array(n * 4);
  if (fo) for (let i = 0; i < n0; i++) {            // water already past the gate when the clip starts (the neck above it) is released from the start
    const ly = container.inv[1] * cpu.x[i * 3] + container.inv[5] * cpu.x[i * 3 + 1] + container.inv[9] * cpu.x[i * 3 + 2] + container.inv[13];
    if (ly >= fo.gateY - 0.0005) auxInit[i * 4 + 3] = 0x80000000;
  }
  for (let i = n0; i < n; i++) auxInit[i * 4 + 3] = 0x80000000;   // splash slots
  device.queue.writeBuffer(auxBuf, 0, auxInit);

  const aTotal = w.diffusion * dt / (w.cell * w.cell);
  const passes = Math.max(1, Math.ceil(aTotal / 0.2));
  const sd = opts.sandCfg || {};
  const params = (step) => {
    const f = new Float32Array(128); const u = new Uint32Array(f.buffer);
    const T=container.matrix, inv=m4.invertRigid(T);
    f.set([dt, cpu.h, cpu.rho0, cpu.s], 0);
    u.set([n, cpu.iters, tableSize - 1, step], 4);
    f.set([cpu.gravity[0], cpu.gravity[1], cpu.gravity[2], cpu.viscosity], 8);
    f.set([cpu.maxSpeed, cpu.friction, cpu.domain, cpu.scorrK], 12);
    f.set([G.x0, G.z0, G.size, G.res], 16);
    f.set([sdf.cell, sdf.yMin, sdf.nr, sdf.ny], 20);
    f.set([w.origin[0], w.origin[1], w.size, wres], 24);
    f.set([w.absorbRate, w.deposit, w.saturation, w.trail], 28);
    f.set([aTotal / passes, passes, cpu.scorrW, opts.cohesion ?? 0], 32);
    f.set([inv[0], inv[4], inv[8], 0], 36); f.set([inv[1], inv[5], inv[9], 0], 40); f.set([inv[2], inv[6], inv[10], 0], 44); f.set([inv[12], inv[13], inv[14], 0], 48);
    f.set([T[0], T[1], T[2], 0], 52); f.set([T[4], T[5], T[6], 0], 56); f.set([T[8], T[9], T[10], 0], 60);
    f.set([hist ? hist.exitY : 0, hist ? 1 : 0, evCap, opts.soakSaturation ?? 0], 64);
    f.set([spl ? spl.minSpeed ?? 0.2 : 0, spl ? spl.probability ?? 0.25 : 0, spl ? spl.up ?? 1.3 : 0, spl ? spl.sideways ?? 0.9 : 0], 68);
    f.set([n0, extra, spawnBase, evBase], 72);
    if (fo) {
      if (opts.motion) {
        fo.gc=m4.xformPoint(T,[0,fo.gateY,0]); fo.ax=[T[4],T[5],T[6]];
        const lip=m4.xformPoint(T,[0,container.height,0]);
        fo.fall=Math.max(0.005,lip[1]-groundFn(lip[0]+fo.ax[0]*0.04,lip[2]+fo.ax[2]*0.04));
      }
      f.set([fo.gateY, fo.rn, fo.cd, 1], 76);
      f.set([fo.gc[0], fo.gc[1], fo.gc[2], fo.vp], 80);
      f.set([fo.ax[0], fo.ax[1], fo.ax[2], fo.kg], 84);
      f.set([fo.dpBubble, fo.dpReset, ctlBase, ctlCap], 88);
      f.set([fo.qDrip, fo.dropN, fo.a0, fo.airPath], 92);
      f.set([fo.fall, fo.sigmaRho, Math.sqrt(1.0 + 2 * 9.81 * (fo.fall + 0.02)) + (opts.motion ? Math.hypot(...opts.motion.velocity) : 0), fo.hold], 96);
      f.set([fo.rho, fo.holdFlow, container.radius, container.height], 112);
    }
    f.set([sd.repellency ?? 0, sd.beadMax ?? 0.9, sd.dryThr ?? 0.08, sd.afterBead ?? 3], 100);
    f.set([sd.permAmp ?? 0, sd.permScale ?? 120, sd.drift ?? 0, sd.dimple ?? 0], 104);
    f.set([sd.infilTau ?? 0.35, sd.capacity ?? w.saturation, w.size / wres, sd.pinning ?? 0], 108);
    if (opts.motion) {
      f.set([...opts.motion.velocity,1],116); f.set([...opts.motion.omega,0],120); f.set([...opts.motion.position,0],124);
    }
    f[123]=sd.impactSpread ?? 0.18;
    return f;
  };
  const bgAll = device.createBindGroup({ layout: bgl, entries: [
    { binding: 0, resource: { buffer: paramBuf } }, { binding: 1, resource: { buffer: posBuf } }, { binding: 2, resource: { buffer: velBuf } },
    { binding: 3, resource: { buffer: predBuf } }, { binding: 4, resource: { buffer: lamBuf } }, { binding: 5, resource: { buffer: dpBuf } },
    { binding: 6, resource: { buffer: headBuf } }, { binding: 7, resource: { buffer: nxtBuf } }, { binding: 8, resource: { buffer: groundBuf } },
    { binding: 9, resource: { buffer: sdfBuf } }, { binding: 10, resource: { buffer: wetAdd } }, { binding: 11, resource: { buffer: wetA } },
    { binding: 12, resource: { buffer: wetB } }, { binding: 13, resource: { buffer: counters } },
    { binding: 14, resource: { buffer: auxBuf } }] });
  const bg = Object.fromEntries(names.map((nm) => [nm, bgAll]));

  const wgP = Math.ceil(n / 256), wgT = Math.ceil(tableSize / 256), wgW = Math.ceil(wres * wres / 256);
  const t0 = performance.now();
  let stepsDone = 0;
  const read = async (buf, bytes, off = 0) => { const rb = mk(bytes, GPUBufferUsage.MAP_READ | CD, 'rb'); const e = device.createCommandEncoder(); e.copyBufferToBuffer(buf, off, rb, 0, bytes); device.queue.submit([e.finish()]); await rb.mapAsync(GPUMapMode.READ); const a = rb.getMappedRange().slice(0); rb.unmap(); rb.destroy(); return a; };
  let eventsRead = 0;
  // decoded GPU events since the last call: [{index, kind, step, p, v}]
  const drainEvents = async () => {
    if (!hist) return [];
    await device.queue.onSubmittedWorkDone();
    const total = new Uint32Array(await read(counters, 16))[1];
    const upto = Math.min(total, evCap);
    if (upto <= eventsRead) return [];
    const raw = await read(auxBuf, (upto - eventsRead) * 48, (evBase + eventsRead * 3) * 16); const u = new Uint32Array(raw), f = new Float32Array(raw), out = [];
    for (let k = eventsRead; k < upto; k++) { const o = (k - eventsRead) * 12; out.push({ index: u[o], kind: u[o + 1], step: u[o + 2] + 1, parent: u[o + 3] ? u[o + 3] - 1 : -1, p: [f[o + 4], f[o + 5], f[o + 6]], v: [f[o + 8], f[o + 9], f[o + 10]] }); }
    eventsRead = upto;
    return out;
  };
  // flow controller log since the last call: one row per solver step
  let flowRead = 0;
  const drainFlow = async () => {
    if (!fo) return [];
    await device.queue.onSubmittedWorkDone();
    const upto = Math.min(stepsDone, ctlCap);
    if (upto <= flowRead) return [];
    const raw = await read(auxBuf, (upto - flowRead) * 48, (ctlBase + 4 + flowRead * 3) * 16);
    const u = new Uint32Array(raw), f = new Float32Array(raw), out = [];
    for (let k = 0; k < upto - flowRead; k++) { const o = k * 12; out.push({ step: u[o], q: f[o + 1], hbar: f[o + 2], dp: f[o + 3], inside: u[o + 4], level: f[o + 5], regime: u[o + 6] & 255, glug: (u[o + 6] >> 8) & 1, amp: f[o + 7], released: u[o + 8], vOut: f[o + 9], rj: f[o + 10], depth: f[o + 11] }); }
    flowRead = upto;
    return out;
  };
  const readParticles = async () => ({ pos: new Float32Array(await read(posBuf, cap * 16)), vel: new Float32Array(await read(velBuf, cap * 16)) });
  const advanceTo = async (steps) => {
  let bedRevision = opts.bed ? opts.bed.revision : 0;
  for (let s = stepsDone; s < steps; s++) {
    if (globalThis.hbGpuSafety && s % 4 === 0) { await device.queue.onSubmittedWorkDone(); await globalThis.hbGpuSafety(); }
    if (opts.motion) {
      opts.motion.step(dt);
      container.matrix=opts.motion.matrix(); container.inv=m4.invertRigid(container.matrix);
      if (opts.bed.revision !== bedRevision) { device.queue.writeBuffer(wetA,NW*8,opts.bed.height); bedRevision=opts.bed.revision; }
      if (opts.historyObject && (s+1)%25===0) {
        const b=opts.motion; opts.historyObject.addSample('BOTTLE','low',(s+1)*dt,b.position,b.velocity);
        opts.historyObject.addEvent({t:(s+1)*dt,id:'BOTTLE',e:'rigid_state',p:b.position.slice(),v:b.velocity.slice(),rotation:b.q.slice(),spin:b.omega.slice()});
      }
    }
    device.queue.writeBuffer(paramBuf, 0, params(s));
    const enc = device.createCommandEncoder();
    const cp = enc.beginComputePass();
    const run = (nm, wg) => { cp.setPipeline(pipes[nm]); cp.setBindGroup(0, bg[nm]); cp.dispatchWorkgroups(wg); };
    if (fo) run('ctlPass', 1);
    run('predict', wgP); run('clearHeads', wgT); run('insert', wgP);
    for (let it = 0; it < cpu.iters; it++) { run('lambdaPass', wgP); run('deltaPass', wgP); run('applyPass', wgP); }
    run('velocityPass', wgP); run('finalizePass', wgP);
    if (extra) { run('spawnPass', 8); run('spawnReset', 1); }
    run('soakFold', wgW);
    for (let k = 0; k < passes; k++) { run('soakSpread', wgW); run('soakCopy', wgW); }
    run('filmSpread', wgW); run('filmCopy', wgW);
    cp.end();
    device.queue.submit([enc.finish()]);
    if (hist && hist.onSample && (s + 1) % (hist.stride ?? 5) === 0) { await device.queue.onSubmittedWorkDone(); const pv = await readParticles(); hist.onSample(s + 1, pv.pos, pv.vel); }
    if (s % 120 === 0) { await device.queue.onSubmittedWorkDone(); log(`gpu fluid step ${s}/${steps} t=${(s * dt).toFixed(3)}s (${((performance.now() - t0) / 1000).toFixed(1)}s)`); }
  }
  stepsDone = Math.max(stepsDone, steps);
  await device.queue.onSubmittedWorkDone();
  };
  const snapshot = async () => {
  const steps = stepsDone;
  // read back
  const pf = new Float32Array(await read(posBuf, cap * 16));
  const wf = new Float32Array(await read(wetA, NW * 8));
  const dentRaw = new Uint32Array(await read(wetAdd, NW * 4, NW * 4));
  const auxState = new Uint32Array(await read(auxBuf, n * 16));
  const cnt = new Uint32Array(await read(counters, 16));
  const vf = new Float32Array(await read(velBuf, cap * 16)), df = new Float32Array(await read(dpBuf, cap * 16));
  if (!cpu.dens || cpu.dens.length < cap) { cpu.dens = new Float32Array(cap); cpu.id = new Uint32Array(cap); cpu.bead = new Uint8Array(cap); }
  let alive = 0;
  for (let i = 0; i < n; i++) if (pf[i * 4 + 3] > 0.5) {
    cpu.x[alive * 3] = pf[i * 4]; cpu.x[alive * 3 + 1] = pf[i * 4 + 1]; cpu.x[alive * 3 + 2] = pf[i * 4 + 2];
    cpu.v[alive * 3] = vf[i * 4]; cpu.v[alive * 3 + 1] = vf[i * 4 + 1]; cpu.v[alive * 3 + 2] = vf[i * 4 + 2];
    cpu.dens[alive] = df[i * 4 + 3]; cpu.bead[alive] = (auxState[i * 4 + 3] & 0x40000000) ? 1 : 0; cpu.id[alive] = i;   // id = the particle's original index: a stable per-drop seed for size
    alive++;
  }
  cpu.n = alive;
  cpu.wet.data.set(wf.subarray(0, NW));
  if (!cpu.wet.film) cpu.wet.film = new Float32Array(NW);
  cpu.wet.film.set(wf.subarray(NW, NW * 2));
  if (!cpu.wet.dent) cpu.wet.dent = new Float32Array(NW);
  for (let k = 0; k < NW; k++) cpu.wet.dent[k] = dentRaw[k] * 1e-8;
  cpu.absorbed = cnt[0];
  cpu.time = steps * dt;
  return { seconds: (performance.now() - t0) / 1000, particles: alive, initial: n, absorbed: cnt[0] };
  };
  const destroy = () => { for (const b of [posBuf, velBuf, predBuf, lamBuf, dpBuf, headBuf, nxtBuf, groundBuf, sdfBuf, wetAdd, wetA, wetB, counters, paramBuf, auxBuf]) b.destroy(); };
  return { advanceTo, snapshot, destroy, drainEvents, drainFlow, get steps() { return stepsDone; } };
}
