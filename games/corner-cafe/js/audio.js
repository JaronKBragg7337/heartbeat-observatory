// All sound is synthesised with WebAudio (no files). Every important cue also has a visible signal.
export class Audio {
  constructor(sim) { this.sim = sim; this.ctx = null; this.master = null; this.amb = null; this.on = true; this.last = {}; this.t = 0; this.musicT = 0; }
  unlock() { if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; } try { const C = window.AudioContext || window.webkitAudioContext; this.ctx = new C(); this.master = this.ctx.createGain(); this.master.gain.value = this.sim.settings.sound ? 0.8 : 0; this.master.connect(this.ctx.destination); this.noise = this.makeNoise(); this.startAmbient(); } catch (e) { this.ctx = null; } }
  suspend() { if (this.ctx && this.ctx.state === 'running') this.ctx.suspend(); } resume() { if (this.ctx && this.ctx.state === 'suspended' && this.sim.settings.sound) this.ctx.resume(); }
  setEnabled(v) { this.sim.settings.sound = v; if (this.master) this.master.gain.setTargetAtTime(v ? 0.8 : 0, this.ctx.currentTime, 0.05); }
  makeNoise() { const c = this.ctx; const b = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b; }
  startAmbient() { const c = this.ctx; const src = c.createBufferSource(); src.buffer = this.noise; src.loop = true; const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 520; bp.Q.value = 0.6; const g = c.createGain(); g.gain.value = 0.0; src.connect(bp); bp.connect(g); g.connect(this.master); src.start(); this.amb = { g, bp };
    const rs = c.createBufferSource(); rs.buffer = this.noise; rs.loop = true; const hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 2500; const rg = c.createGain(); rg.gain.value = 0; rs.connect(hp); hp.connect(rg); rg.connect(this.master); rs.start(); this.rainG = rg; }
  tone(f, dur, type = 'sine', vol = 0.2, when = 0, slide = 0, pan = 0) { const c = this.ctx; if (!c) return; const o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, c.currentTime + when); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f + slide), c.currentTime + when + dur); g.gain.setValueAtTime(0.0001, c.currentTime + when); g.gain.exponentialRampToValueAtTime(vol, c.currentTime + when + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + when + dur); let n = g; if (pan && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = pan; g.connect(p); n = p; } o.connect(g); n.connect(this.master); o.start(c.currentTime + when); o.stop(c.currentTime + when + dur + 0.05); }
  hiss(dur, freq = 3000, q = 1, vol = 0.15, type = 'bandpass', when = 0, pan = 0) { const c = this.ctx; if (!c) return; const s = c.createBufferSource(); s.buffer = this.noise; const f = c.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q; const g = c.createGain(); g.gain.setValueAtTime(0.0001, c.currentTime + when); g.gain.exponentialRampToValueAtTime(vol, c.currentTime + when + Math.min(0.05, dur / 3)); g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + when + dur); s.connect(f); f.connect(g); let n = g; if (pan && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = pan; g.connect(p); n = p; } n.connect(this.master); s.start(c.currentTime + when, Math.random()); s.stop(c.currentTime + when + dur + 0.05); }
  play(n, x, z, camx = 0) {
    if (!this.ctx || !this.sim.settings.sound || this.ctx.state !== 'running') return; const now = this.ctx.currentTime; if (this.last[n] && now - this.last[n] < 0.06) return; this.last[n] = now;
    const p = this.sim.player; let vol = 1, pan = 0; if (x !== undefined) { const d = Math.hypot(p.x - x, p.z - (z || 0)); vol = Math.max(0.25, 1 - d / 16); pan = Math.max(-0.8, Math.min(0.8, (x - p.x) / 8)); }
    const v = vol;
    switch (n) {
      case 'coin': this.tone(988, 0.12, 'sine', 0.16 * v); this.tone(1480, 0.22, 'sine', 0.14 * v, 0.07); break;
      case 'ding': this.tone(1568, 0.5, 'sine', 0.14 * v, 0, 0, pan); this.tone(2349, 0.35, 'sine', 0.06 * v, 0, 0, pan); break;
      case 'bell': this.tone(1318, 0.3, 'sine', 0.13); this.tone(1046, 0.5, 'sine', 0.11, 0.12); break;
      case 'fryer': this.hiss(0.9, 5200, 0.8, 0.12 * v, 'bandpass', 0, pan); break;
      case 'grill': this.hiss(0.8, 3200, 0.7, 0.13 * v, 'bandpass', 0, pan); break;
      case 'stove': this.hiss(0.5, 1800, 0.7, 0.08 * v, 'bandpass', 0, pan); break;
      case 'oven': this.tone(180, 0.2, 'square', 0.05 * v, 0, -80, pan); break;
      case 'coffee': this.hiss(0.9, 1600, 2, 0.1 * v, 'bandpass', 0, pan); break;
      case 'blender': this.tone(220, 0.7, 'sawtooth', 0.07 * v, 0, 120, pan); this.hiss(0.7, 900, 1, 0.08 * v, 'bandpass', 0, pan); break;
      case 'burn': case 'alarm': for (let i = 0; i < 3; i++) this.tone(n === 'alarm' ? 880 : 520, 0.16, 'square', 0.1, i * 0.22); break;
      case 'plate': this.tone(2200, 0.06, 'triangle', 0.1 * v, 0, 0, pan); this.hiss(0.05, 6000, 1, 0.1 * v, 'highpass', 0, pan); break;
      case 'dishes': this.tone(1800, 0.05, 'triangle', 0.08 * v); this.tone(2400, 0.06, 'triangle', 0.07 * v, 0.05); this.hiss(0.1, 5000, 1, 0.08 * v, 'highpass'); break;
      case 'wipe': this.hiss(0.35, 1400, 0.5, 0.07 * v, 'bandpass', 0, pan); break;
      case 'wash': this.hiss(0.9, 2400, 0.6, 0.09 * v, 'highpass', 0, pan); break;
      case 'trash': case 'bag': this.hiss(0.18, 400, 0.6, 0.12 * v, 'lowpass'); this.tone(110, 0.15, 'sine', 0.1 * v); break;
      case 'dumpster': this.tone(90, 0.3, 'square', 0.1, 0, -30); this.hiss(0.3, 300, 0.5, 0.15, 'lowpass'); break;
      case 'pick': this.tone(520, 0.05, 'triangle', 0.07 * v, 0, 100, pan); break;
      case 'bad': this.tone(180, 0.25, 'sawtooth', 0.09, 0, -50); break;
      case 'good': [523, 659, 784].forEach((f, i) => this.tone(f, 0.25, 'triangle', 0.1, i * 0.09)); break;
      case 'cancel': this.tone(300, 0.1, 'sine', 0.06); break;
      case 'chop': this.tone(900, 0.03, 'square', 0.05 * v, 0, 0, pan); this.tone(900, 0.03, 'square', 0.05 * v, 0.1, 0, pan); break;
      case 'scrub': this.hiss(0.6, 2000, 0.5, 0.08 * v, 'bandpass', 0, pan); break;
      case 'fix': this.tone(240, 0.1, 'square', 0.08); this.tone(320, 0.1, 'square', 0.08, 0.12); break;
      case 'foam': this.hiss(1.2, 1500, 0.4, 0.16, 'highpass'); break;
      case 'box': case 'shelf': this.tone(140, 0.12, 'sine', 0.1 * v); this.hiss(0.1, 600, 1, 0.08 * v, 'lowpass'); break;
      case 'truck': this.tone(70, 1.2, 'sawtooth', 0.06, 0, 15); break;
      case 'build': for (let i = 0; i < 4; i++) { this.tone(200, 0.08, 'square', 0.08, i * 0.12); this.hiss(0.06, 1200, 1, 0.1, 'bandpass', i * 0.12); } this.tone(784, 0.4, 'triangle', 0.1, 0.55); break;
      case 'broke': this.tone(150, 0.4, 'sawtooth', 0.1, 0, -100); break;
      case 'hello': this.tone(660, 0.1, 'sine', 0.05 * v, 0, 0, pan); this.tone(880, 0.12, 'sine', 0.05 * v, 0.08, 0, pan); break;
      case 'click': this.tone(700, 0.04, 'triangle', 0.08); break;
    }
  }
  update(dt, sim, view) {
    if (!this.ctx) return; this.t += dt; const c = this.ctx;
    if (this.amb && sim.settings.sound) { const n = sim.customers.length; const target = 0.015 + Math.min(0.06, n * 0.005); this.amb.g.gain.setTargetAtTime(target, c.currentTime, 0.4); this.rainG.gain.setTargetAtTime(sim.weather === 'rain' ? 0.045 : 0, c.currentTime, 0.6); }
    if (sim.settings.music && sim.settings.sound && c.state === 'running') { this.musicT -= dt; if (this.musicT <= 0) { this.musicT = 1.6 + Math.random() * 1.6; const sc = [0, 2, 4, 7, 9, 12, 14]; const base = 261.6; const deg = sc[Math.floor(Math.random() * sc.length)]; const f = base * Math.pow(2, deg / 12); this.tone(f, 2.6, 'sine', 0.025, 0); if (Math.random() < 0.5) this.tone(f * 1.5, 2.2, 'sine', 0.015, 0.2); } }
  }
}
