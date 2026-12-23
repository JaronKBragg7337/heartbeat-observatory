// Candles burn. One small drawing for every flame in the mall, turned to face you, never two flickers alike.
import {THREE,A} from './stage.js';
const AT={'kingdom-candlestand':[[0,0]]};const V=new THREE.Vector3();
export default function(M){
 const MAX=10,g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3));g.setIndex([0,1,2,0,2,3]);const P=new THREE.InstancedBufferAttribute(new Float32Array(MAX*4),4);P.setUsage(THREE.DynamicDrawUsage);g.setAttribute('at',P);g.instanceCount=0;
 const m=new THREE.ShaderMaterial({uniforms:{t:{value:0}},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
  vertexShader:'attribute vec4 at;varying vec2 u;varying float s;uniform float t;void main(){u=position.xy;s=at.w;vec4 c=viewMatrix*vec4(at.xyz,1.);float f=1.+.05*sin(t*9.+s*7.)+.04*sin(t*17.3+s*3.);c.xy+=position.xy*vec2(.30,.30)*f;c.z+=.03;gl_Position=projectionMatrix*c;}',
  fragmentShader:'varying vec2 u;varying float s;uniform float t;void main(){vec2 p=u/.13;p.x+=(.10*sin(t*5.1+s*9.)+.06*sin(t*11.7+s*5.))*smoothstep(-.4,1.2,p.y);float y=(p.y+.75)/2.;float w=y<0.||y>1.?0.:.42*pow(y,.45)*pow(1.-y,.75)*1.9;float d=w>0.?1.-smoothstep(w*.45,w,abs(p.x)):0.;vec3 c=mix(vec3(1.,.42,.08),vec3(1.,.86,.52),smoothstep(.1,.9,d))*d*1.5;c=mix(c,vec3(.15,.25,.8)*d,smoothstep(.22,.02,y)*.6);float g=exp(-dot(u,u)*5.5)*.17+exp(-dot(u,u)*40.)*.20;g*=1.+.10*sin(t*8.+s*4.);g*=1.-smoothstep(.75,1.,length(u));gl_FragColor=vec4(c+vec3(1.,.55,.20)*g,1.);\n#include <colorspace_fragment>\n}'});
 const o=new THREE.Mesh(g,m);o.frustumCulled=false;o.renderOrder=9;o.layers.set(1);o.visible=false;M.st.s.add(o);
 return{frame(){let n=0;for(const e of M.all_){const L=AT[e.id];if(!L||!e.v||e.d>26||e.fall)continue;for(const[x,y]of L){if(n>=MAX)break;const k=e.k||1,c=Math.cos(e.h),s=Math.sin(e.h),X=e.x+(x*c-y*s)*k,Y=e.y+(x*s+y*c)*k;P.setXYZW(n++,X,e.z+e.it.size[2]*k+.035,-Y,(e.x*7.3+e.y*3.1)%6.28);}}g.instanceCount=n;o.visible=n>0;if(n){P.needsUpdate=true;m.uniforms.t.value=M.t%1000;}}};
}
