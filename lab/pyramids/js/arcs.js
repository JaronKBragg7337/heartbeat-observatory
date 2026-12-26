// Glowing lines over the Earth. One small strip is drawn once per line, and the graphics chip bends it along the ground.
import * as THREE from 'three';
import { R } from './geo.js';
const strip = n => { const g = new THREE.InstancedBufferGeometry(), P = [], I = []; for (let i = 0; i <= n; i++) { P.push(i / n, -1, 0, i / n, 1, 0); if (i < n) { const a = i * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } } g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); return g; };
const VS = `attribute vec3 A,B;attribute vec4 C;attribute vec2 W;uniform float grow,lift,ratio,px,clock,seg;varying vec4 vC;varying float vT,vS,vW;
vec3 at(float t,float w,float s){vec3 d=w<1e-4?normalize(mix(A,B,t)):(A*sin((1.-t)*w)+B*sin(t*w))/s;return d*(${R.toFixed(1)}*(1.0006+lift*sin(3.14159*t)*min(w,1.4)));}
void main(){float w=acos(clamp(dot(A,B),-1.,1.)),s=max(1e-6,sin(w));float e=clamp((grow-W.x)*1.6,0.,1.);float t=position.x*e;vec4 p=projectionMatrix*modelViewMatrix*vec4(at(t,w,s),1.),q=projectionMatrix*modelViewMatrix*vec4(at(t+.004,w,s),1.);vec2 d=(q.xy/q.w-p.xy/p.w)*vec2(ratio,1.);d=length(d)>1e-7?normalize(d):vec2(1.,0.);vec2 n=vec2(-d.y,d.x)/vec2(ratio,1.);p.xy+=n*position.y*W.y*1.7*px*p.w;gl_Position=p;vC=C;vT=position.x;vS=position.y;vW=w;}`;
const FS = `precision highp float;uniform float clock,pulse,fade;varying vec4 vC;varying float vT,vS,vW;void main(){float e=1.-abs(vS),core=smoothstep(.36,.58,e),a=mix(smoothstep(0.,.4,e)*.45,1.,core);float k=fract(vT-clock*.35/max(vW,.15)*.3);float g=pulse*smoothstep(.86,1.,k);gl_FragColor=vec4(mix(vec3(.004,.008,.03),mix(vC.rgb,vec3(1.),g*.8),core),min(1.,vC.a*a*fade*(1.+g)));
#include <colorspace_fragment>
}`;
export class Arcs {
  constructor(root) { this.root = root; this.sets = []; this.clock = 0; }
  // list: { a, b (unit vectors), c [r,g,b], o opacity, w width in dots, t when it starts drawing 0..1 }
  add(list, { seg = 40, lift = .06, pulse = 0, time = 1.6, tag = '' } = {}) { const n = list.length, g = strip(seg), A = new Float32Array(n * 3), B = new Float32Array(n * 3), C = new Float32Array(n * 4), W = new Float32Array(n * 2); list.forEach((l, i) => { A.set(l.a, i * 3); B.set(l.b, i * 3); C.set([...l.c, l.o ?? .8], i * 4); W.set([l.t || 0, l.w || 1.4], i * 2); }); g.setAttribute('A', new THREE.InstancedBufferAttribute(A, 3)); g.setAttribute('B', new THREE.InstancedBufferAttribute(B, 3)); g.setAttribute('C', new THREE.InstancedBufferAttribute(C, 4)); g.setAttribute('W', new THREE.InstancedBufferAttribute(W, 2)); g.instanceCount = n;
    const m = new THREE.ShaderMaterial({ uniforms: { grow: { value: 0 }, lift: { value: lift }, ratio: { value: 1 }, px: { value: .002 }, clock: { value: 0 }, pulse: { value: pulse }, fade: { value: 1 }, seg: { value: seg } }, vertexShader: VS, fragmentShader: FS, transparent: true, depthWrite: false, side: THREE.DoubleSide }); const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 5; this.root.add(o); const s = { o, m, g, time, tag, age: 0, off: false }; this.sets.push(s); return s; }
  clear(tag) { for (const s of this.sets) if (!tag || s.tag === tag) s.off = true; }
  tick(dt, ratio, h) { this.clock += dt; for (const s of [...this.sets]) { s.age += dt; const u = s.m.uniforms; u.grow.value = Math.min(2, s.age / s.time); u.ratio.value = ratio; u.px.value = 2 / h; u.clock.value = this.clock; if (s.off) { u.fade.value -= dt * 4; if (u.fade.value <= 0) { this.root.remove(s.o); s.g.dispose(); s.m.dispose(); this.sets.splice(this.sets.indexOf(s), 1); } } } }
}
