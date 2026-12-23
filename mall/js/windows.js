// The shops across Main Street, seen through their glass. Eight rooms were photographed from the street in four layers each (build/mall_windows.py);
// here the photographs are thrown back onto light shapes of the same things. It all loads when you head for Main Street and leaves again when you have gone.
import {THREE,A,gltf,big} from './stage.js';
import * as O from './outside.js';
const TAIL='\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';
export async function windows(st){
 const[g,J,t]=await Promise.all([gltf.loadAsync(A+'core/windows.glb'),fetch(A+'core/windows.json').then(r=>r.json()),big(A+'core/windows.webp')]);
 t.colorSpace=THREE.SRGBColorSpace;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.anisotropy=4;t.needsUpdate=true;
 const rooms=new THREE.ShaderMaterial({side:2,uniforms:O.uni({t:{value:t},R:{value:J.r.map(q=>new THREE.Vector4(...q))},L:{value:J.b.map(q=>new THREE.Vector4(...q))},E:{value:J.eye.map(q=>new THREE.Vector3(...q))},gl:{value:J.glass}}),
  vertexShader:`uniform vec4 R[32],L[32];uniform vec3 E[8];uniform float gl;varying vec3 q,vW;varying vec4 lim;
  void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vec3 P=vec3(w.x,-w.z,w.y);int i=int(uv.x+.5);vec3 e=E[i/4];float k=P.y-e.y,d=gl-e.y;/* where the line from the camera to this point goes through the glass; kept undivided, so it is exact all over a big wall */
   q=vec3((e.x*k+(P.x-e.x)*d)*R[i].x+k*R[i].y,(e.z*k+(P.z-e.z)*d)*R[i].z+k*R[i].w,k);lim=L[i];gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:'varying vec3 q,vW;varying vec4 lim;uniform sampler2D t;'+O.LIGHT+'void main(){vec2 u=clamp(q.xy/q.z,lim.xy,lim.zw);vec3 c=texture2D(t,vec2(u.x,1.-u.y)).rgb;gl_FragColor=vec4(haze(c*mix(.88,1.12,uNight),distance(cameraPosition,vW)),1.);'+TAIL+'}'});
 const panes=new THREE.ShaderMaterial({side:2,transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,uniforms:O.uni({}),
  vertexShader:'varying vec3 vW;varying vec2 u;void main(){u=vec2(uv.x,1.-uv.y);vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:'varying vec3 vW;varying vec2 u;'+O.LIGHT+`void main(){vec3 V=normalize(cameraPosition-vW),r=vec3(-V.x,-V.y,V.z);float F=min(1.,.05+1.25*pow(1.-clamp(V.z,0.,1.),4.));
   float up=vW.y+r.y/max(r.z,.02)*22.5,x=abs(vW.x+r.x/max(r.z,.02)*22.5);vec3 c=skyAt(r);c=mix(c,uSky*vec3(.17,.12,.10),(1.-smoothstep(10.5,11.2,up))*(1.-smoothstep(23.,25.,x)));c=mix(c,uSky*.30,smoothstep(.15,-.35,up));
   vec2 e=vec2(min(u.x,1.-u.x)*7.5,u.y*2.3);float n=vn(vW.xy*9.)*.42+vn(vW.xy*31.)*.30+vn(vW.xy*97.)*.28,ice=smoothstep(.62,.0,length(e*vec2(.75,1.25))+(n-.5)*.55)*.46+smoothstep(.16,.0,e.y+(n-.5)*.16)*.30;
   vec3 f=(uSky*.8+uSun*.10+vec3(.20,.16,.11)*uNight)*(.75+.35*n);float a=1.-(1.-F)*(1.-ice);gl_FragColor=vec4(haze(mix(c*F,f,ice)/max(a,.01),distance(cameraPosition,vW))*a,a);`+TAIL+'}'});
 const G=new THREE.Group();g.scene.traverse(o=>{if(o.isMesh)o.material=o.name.startsWith('panes')?panes:rooms;});G.add(g.scene);G.traverse(o=>{if(o.isMesh&&o.material===panes)o.renderOrder=3;});await st.soon?.([t]);await st.ready?.(G);
 return{G,drop(){G.removeFromParent();G.traverse(o=>o.geometry?.dispose());rooms.dispose();panes.dispose();t.dispose();}};}
