// The continents, cut out of today's Earth and slid back along the paths scientists have worked out (Mueller and others 2019, CC BY).
// Each two-degree square of land knows which piece it belongs to. The graphics chip turns every piece on its own.
import * as THREE from 'three';
import { R, D, vec } from './geo.js';
const VS = `attribute vec3 cell;uniform sampler2D turns;uniform float n;varying vec2 vU;varying vec3 vN,vP;varying float vI;
void main(){float lo=(cell.x+position.x)*2.-180.,la=90.-(cell.y+position.y)*2.;vU=vec2((lo+180.)/360.,(la+90.)/180.);vI=cell.z;float a=radians(la),o=radians(lo);vec3 p=vec3(cos(a)*cos(o),sin(a),-cos(a)*sin(o));vec4 q=texture2D(turns,vec2((cell.z-.5)/n,.5));p+=2.*cross(q.xyz,cross(q.xyz,p)+q.w*p);float ok=step(.5,length(q));vN=p;vec4 m=modelViewMatrix*vec4(p*${R.toFixed(1)}*(1.0012+cell.z*2e-6),1.);vP=m.xyz;gl_Position=ok*projectionMatrix*m;}`;
const FS = `precision highp float;uniform sampler2D ids,earth;uniform vec3 day,eye;uniform float night;varying vec2 vU;varying vec3 vN,vP;varying float vI;vec3 lin(vec3 c){return mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(.04045,c));}
void main(){float id=floor(texture2D(ids,vU).r*255.+.5);if(abs(id-floor(vI+.5))>.5)discard;vec3 c=lin(pow(texture2D(earth,vU).rgb,vec3(.8))*1.06);c*=mix(1.,mix(.05,1.,smoothstep(-.12,.30,dot(normalize(vN),day))),night);gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}`;
export class Drift {
  constructor(root, globe) { this.root = root; this.globe = globe; this.t = 0; this.ready = null; this.on = false; }
  async load(extra) { return this.ready ||= (async () => { const [cells, ids] = await Promise.all([fetch('img/cells.bin').then(r => r.arrayBuffer()), new THREE.TextureLoader().loadAsync('img/pieces.png')]); this.T = extra.T; this.M = extra.move; const n = this.n = this.M.length; ids.colorSpace = THREE.NoColorSpace; ids.minFilter = ids.magFilter = THREE.NearestFilter; ids.generateMipmaps = false; ids.wrapS = THREE.RepeatWrapping; this.q = new Float32Array(n * 4); this.tex = new THREE.DataTexture(this.q, n, 1, THREE.RGBAFormat, THREE.FloatType); this.tex.minFilter = this.tex.magFilter = THREE.NearestFilter;
      const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 0, 1, 0, 1, 0, 0, 1, 1, 0], 3)); g.setIndex([0, 1, 2, 2, 1, 3]); const C = new Uint8Array(cells); g.setAttribute('cell', new THREE.InstancedBufferAttribute(new Float32Array(C), 3)); g.instanceCount = C.length / 3;
      const u = this.globe.uni; this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { turns: { value: this.tex }, n: { value: n }, ids: { value: ids }, earth: { value: this.globe.base }, day: u.day, night: u.night }, vertexShader: VS, fragmentShader: FS })); this.mesh.frustumCulled = false;
      this.sea = new THREE.Mesh(new THREE.SphereGeometry(R, 128, 64), new THREE.ShaderMaterial({ uniforms: { day: u.day, night: u.night }, vertexShader: 'varying vec3 n;void main(){n=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `precision highp float;varying vec3 n;uniform vec3 day;uniform float night;void main(){vec3 c=vec3(.008,.032,.095);c*=mix(1.,mix(.05,1.,smoothstep(-.12,.30,dot(normalize(n),day))),night);gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}` })); this.root.add(this.sea, this.mesh); this.sea.visible = this.mesh.visible = false; this.set(0); })(); }
  show(v) { this.on = v; if (!this.mesh) return; this.sea.visible = this.mesh.visible = v; this.globe.group.visible = !v; }
  // t in millions of years ago
  turn(g, t, out) { const [age, Q] = this.M[g - 1], x = Math.min(this.T.length - 1.0001, t / 10), k = x | 0, f = x - k; let l = 0; for (let i = 0; i < 4; i++) { out[i] = Q[k * 4 + i] * (1 - f) + Q[k * 4 + 4 + i] * f; l += out[i] * out[i]; } l = Math.sqrt(l); for (let i = 0; i < 4; i++) out[i] /= l; return t <= Math.max(age, 3); }
  set(t) { this.t = t; if (!this.mesh) return; const o = [0, 0, 0, 0]; for (let g = 1; g <= this.n; g++) { const ok = this.turn(g, t, o); this.q.set(ok ? o : [0, 0, 0, 0], (g - 1) * 4); } this.tex.needsUpdate = true; }
  // where a spot of today's Earth was then. Null when its ground wasn't there yet
  at(p, t = this.t) { if (!this.M) return p.v0; const e = p.ex; if (!e || !e[0]) return t < 3 ? p.v0 : null; const q = [0, 0, 0, 0]; if (!this.turn(e[0], t, q)) return null; const v = p.v0, [x, y, z, w] = q, c = [y * v[2] - z * v[1] + w * v[0], z * v[0] - x * v[2] + w * v[1], x * v[1] - y * v[0] + w * v[2]]; return [v[0] + 2 * (y * c[2] - z * c[1]), v[1] + 2 * (z * c[0] - x * c[2]), v[2] + 2 * (x * c[1] - y * c[0])]; }
}
