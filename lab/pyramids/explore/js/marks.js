// The little pyramids and dots on the globe, and the names beside them.
import * as THREE from 'three';
import { R, vec, dot } from './geo.js';
const VS = `attribute vec3 col;attribute vec3 look;uniform vec3 eye;uniform float dpr,big,clock;varying vec3 vC;varying vec2 vL;varying float vA;void main(){vec3 n=normalize(position+vec3(1e-6));float c=dot(n,normalize(eye)),h=${R.toFixed(1)}/length(eye);float s=smoothstep(h-.004,h+.02,c);vA=s*step(.01,look.z)*step(1.,length(position));vC=col;vL=look.xy;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;float k=look.y>.5?1.7+.25*sin(clock*4.):1.;gl_PointSize=vA>0.?look.x*dpr*big*k:0.;}`;
const FS = `precision highp float;varying vec3 vC;varying vec2 vL;varying float vA;void main(){if(vA<.02)discard;vec2 p=gl_PointCoord*2.-1.;float t=fract(vL.x+.004)*10.;vec3 c=vC;float a;
 if(t<.5){vec2 q=vec2(abs(p.x),p.y);float e=.62-q.y-q.x*1.75+.0;e=(.70+q.y)*.52-q.x;float in1=min(e*1.6,.70-q.y);a=smoothstep(0.,.10,in1);float rim=1.-smoothstep(.10,.24,in1);c*=p.x+(.0)<(.70+p.y)*.14?1.12:.66;c=mix(c,vec3(.02,.03,.07),rim*.9);}
 else if(t<1.5){float r=length(p);a=smoothstep(.72,.60,r);c=mix(c,vec3(.02,.03,.07),smoothstep(.40,.50,r)*.9);c=mix(vec3(.02,.03,.07),c,smoothstep(.10,.18,r)*.0+1.);}
 else{vec2 q=vec2(abs(p.x),p.y);float e=(.70+q.y)*.52-q.x;float i=min(e*1.6,.70-q.y);a=smoothstep(0.,.08,i)*(1.-smoothstep(.20,.30,i)*.85);}
 gl_FragColor=vec4(c,a*vA);
#include <colorspace_fragment>
}`;
export class Marks {
  constructor(root, list, groups) { this.list = list; const n = list.length, P = new Float32Array(n * 3), C = new Float32Array(n * 3), L = new Float32Array(n * 3), c = new THREE.Color(); list.forEach((p, i) => { p.i = i; p.v = vec(p.la, p.lo); p.v0 = p.v; P.set(p.v.map(v => v * (R + 400)), i * 3); c.set(groups[p.g][1]); C.set([c.r, c.g, c.b], i * 3); const kind = p.g === 'NT' ? 2 : p.g === 'OLD' ? 1 : 0; L.set([(p.z === 3 ? 26 : p.z === 2 ? 22 : p.z === 1 ? 17 : 13) - (p.g === 'OLD' ? 1 : 0) + kind / 10, 0, 1], i * 3); });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('col', new THREE.BufferAttribute(C, 3)); this.look = new THREE.BufferAttribute(L, 3); g.setAttribute('look', this.look); this.uni = { eye: { value: new THREE.Vector3() }, dpr: { value: 1 }, big: { value: 1 }, clock: { value: 0 } }; const m = new THREE.ShaderMaterial({ uniforms: this.uni, vertexShader: VS, fragmentShader: FS, transparent: true, depthTest: false, depthWrite: false }); this.o = new THREE.Points(g, m); this.o.frustumCulled = false; this.o.renderOrder = 7; root.add(this.o); }
  // put every dot somewhere else (the drifting continents). Null hides it
  move(f) { const a = this.o.geometry.attributes.position; this.list.forEach((p, i) => { const v = f(p); p.gone = !v; p.v = v || p.v0; const r = v ? R + (v === p.v0 ? 400 : 12000) : 0; a.setXYZ(i, p.v[0] * r, p.v[1] * r, p.v[2] * r); }); a.needsUpdate = true; }
  show(f, hot) { this.list.forEach((p, i) => { p.on = f(p); this.look.setY(i, hot && hot.has(p) ? 1 : 0); this.look.setZ(i, p.on ? 1 : 0); }); this.look.needsUpdate = true; }
}
// names: real buttons, so a thumb or a screen reader can use them. The most important go first and nothing overlaps.
export class Names {
  constructor(box, onpick) { this.box = box; this.pool = []; this.live = new Map(); this.onpick = onpick; this.t = 0; }
  // want: [{ key, text, v (unit), h (metres up), cls, pri, p }], proj(v,h) -> [x, y] or null
  run(dt, want, proj, W, H, block, most) { this.t -= dt; if (this.t <= 0) { this.t = .16; const R0 = block.slice(), keep = new Map(); want.sort((a, b) => b.pri - a.pri); for (const w of want) { if (keep.size >= most) break; const q = proj(w.v, w.h); if (!q) continue; const wd = w.text.length * (w.cls === 'area' ? 8.6 : 7.4) + 16, hh = 26, x = q[0] + (w.cls === 'area' ? -wd / 2 : 10), y = q[1] - (w.cls === 'area' ? 34 : 13); if (x < 4 || x + wd > W - 4 || y < 50 || y + hh > H - 70) continue; if (R0.some(r => x < r[2] && x + wd > r[0] && y < r[3] && y + hh > r[1])) continue; R0.push([x - 3, y - 2, x + wd + 3, y + hh + 2]); keep.set(w.key, w); } for (const [k, e] of this.live) if (!keep.has(k)) { e.el.style.display = 'none'; this.pool.push(e.el); this.live.delete(k); } for (const [k, w] of keep) { let e = this.live.get(k); if (!e) { const el = this.pool.pop() || this.box.appendChild(document.createElement('button')); e = { el }; el.style.display = ''; this.live.set(k, e); } e.w = w; if (e.el.textContent !== w.text) e.el.textContent = w.text; if (e.el.className !== (w.cls || '')) e.el.className = w.cls || ''; e.el.onclick = ev => { ev.stopPropagation(); this.onpick(w); }; } }
    for (const e of this.live.values()) { const q = proj(e.w.v, e.w.h); if (!q) { e.el.style.opacity = 0; continue; } e.el.style.opacity = 1; const area = e.w.cls === 'area'; e.el.style.transform = `translate(${(q[0] + (area ? 0 : 10)).toFixed(1)}px,${(q[1] - (area ? 34 : 13)).toFixed(1)}px)${area ? ' translateX(-50%)' : ''}`; } }
  hide() { for (const e of this.live.values()) { e.el.style.display = 'none'; this.pool.push(e.el); } this.live.clear(); this.t = 0; }
}
