// The satellite and height squares stop at 85 degrees, so each pole needs its own round lid once the ocean is drained.
// North: real sea floor (ETOPO1). South: solid ground, so it only has to stay up where it is.
import * as THREE from 'three';
import { R, D } from './geo.js';
const SIDE = 5.6, EDGE = 5.35, RINGS = 44, AROUND = 144;
const HEAD = `precision highp float;uniform float sea,north;uniform sampler2D ht;varying vec2 vU,vT;varying vec3 vN,vP;float hgt(vec2 t){return mix(20.,texture2D(ht,t/${(2 * SIDE).toFixed(2)}+.5).r,north);}`;
const VS = HEAD + `attribute vec3 position;attribute vec2 uv,flat2;uniform mat4 modelViewMatrix,projectionMatrix;void main(){vU=uv;vT=flat2;vN=normalize(position);float c=length(flat2);vec3 q=position+vN*(min(0.,max(hgt(flat2),sea))-smoothstep(4.96,5.3,c)*2500.);vec4 p=modelViewMatrix*vec4(q,1.);vP=p.xyz;gl_Position=projectionMatrix*p;}`;
const FS = (floorC, tone) => HEAD + `uniform sampler2D map;uniform vec3 day,sky;uniform float night,haze,bump;${tone}${floorC}
void main(){vec3 c=pow(texture2D(map,vU).rgb,vec3(.80))*1.06;float h=hgt(vT),e=.03,r=max(length(vT),.001);vec2 g=vec2(hgt(vT+vec2(e,0.))-hgt(vT-vec2(e,0.)),hgt(vT+vec2(0.,e))-hgt(vT-vec2(0.,e)))/(2.*e*111195.),o=vT/r;
 vec3 m=normalize(vec3(-dot(g,vec2(-o.y,o.x))*bump,dot(g,o)*bump,1.));float li=mix(1.,max(0.,dot(m,vec3(-.50,.55,.669)))/.669,.85*smoothstep(0.,.5,r));
 float dry=smoothstep(sea-1.,sea+4.+bump*.6,h)*(1.-smoothstep(-3.,0.,h));vec3 w=mix(vec3(.11,.33,.44),vec3(.025,.075,.17),smoothstep(0.,3500.,sea-h))*mix(1.,li,.35);float under=(1.-smoothstep(sea-1.,sea+4.,h))*smoothstep(-100.,-700.,sea);c=mix(c,w,under);c=mix(c,floorC(h)*li,dry);
 c=lin(c);c*=mix(1.,mix(.05,1.,smoothstep(-.12,.30,dot(vN,day))),night);c=mix(c,sky,1.-exp(-length(vP)*haze));gl_FragColor=vec4(out3(c),1.);}`;
function disc(s) { const P = [], U = [], F = [], I = [], w = AROUND + 1; for (let j = 0; j <= RINGS; j++) for (let i = 0; i <= AROUND; i++) { const c = EDGE * j / RINGS, a = i / AROUND * 2 * Math.PI - Math.PI, q = Math.sin(c * D) * R; P.push(q * Math.cos(a), s * Math.cos(c * D) * R, -q * Math.sin(a)); U.push(i / AROUND, .5 + s * (90 - c) / 180); F.push(c * Math.cos(a), c * Math.sin(a)); if (j < RINGS && i < AROUND) { const p = j * w + i; if (s > 0) I.push(p, p + w, p + w + 1, p, p + w + 1, p + 1); else I.push(p, p + w + 1, p + w, p, p + 1, p + w + 1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('flat2', new THREE.Float32BufferAttribute(F, 2)); g.setIndex(I); return g; }
export class Poles {
  constructor(globe, half, floorC, tone) { this.globe = globe; this.half = half; this.src = [floorC, tone]; this.on = false; this.m = null; }
  show(v) { if (v && !this.m) this.make(); this.on = v; if (this.m) { this.m[0].visible = v && this.ready; this.m[1].visible = v; } }
  make() { const G = this.globe, blank = new THREE.DataTexture(new Uint16Array([0]), 1, 1, THREE.RedFormat, THREE.HalfFloatType); blank.needsUpdate = true; this.ready = false;
    this.m = [1, -1].map(s => { const o = new THREE.Mesh(disc(s), new THREE.RawShaderMaterial({ uniforms: { ...G.uni, map: { value: G.base }, ht: { value: blank }, north: { value: s > 0 ? 1 : 0 } }, vertexShader: VS, fragmentShader: FS(...this.src) })); o.visible = false; o.renderOrder = -1; o.frustumCulled = false; G.group.add(o); return o; });
    const im = new Image(); im.onload = () => { const n = im.width, k = document.createElement('canvas'); k.width = k.height = n; const x = k.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0); const q = x.getImageData(0, 0, n, n).data, b = new Uint16Array(n * n); for (let i = 0; i < n * n; i++) b[i] = this.half(q[i * 4] * 256 + q[i * 4 + 1] - 32768); const t = new THREE.DataTexture(b, n, n, THREE.RedFormat, THREE.HalfFloatType); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; this.m[0].material.uniforms.ht.value = t; this.ready = true; this.show(this.on); }; im.src = 'img/pole.png'; }
}
