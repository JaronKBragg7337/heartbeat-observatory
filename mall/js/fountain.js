// The water in the fountain: two pools, two falling sheets, and the rings where they land. (12/22: it had a sound but no water.)
import {THREE,U} from './stage.js';
const T36=Math.tan(Math.PI/5),PI=Math.PI;
// one side of the pentagon points at -90 degrees in the building; a ring of five corners at that turn
const penta=R=>{const s=new THREE.Shape();for(let k=0;k<5;k++){const a=(-90+72*k+36)*PI/180,r=R/Math.cos(PI/5);k?s.lineTo(r*Math.cos(a),r*Math.sin(a)):s.moveTo(r*Math.cos(a),r*Math.sin(a));}s.closePath();return s;};
const NO='float H(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float N(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(H(i),H(i+vec2(1,0)),f.x),mix(H(i+vec2(0,1)),H(i+vec2(1,1)),f.x),f.y);}';
const LIT='uniform vec3 sk,su,la;uniform float t;vec3 light(float k){return sk*.75*k+su*.42*k+la*.55;}';
const END='\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';
export default async function(M){
 const{st}=M,G=new THREE.Group(),u=()=>({t:U.time,sk:U.sky,su:U.sun,la:U.lamp,sd:U.sunDir,ho:U.hor,ze:U.zen});
 // ---- still water, moving: ripples run out from where the sheet lands
 const pool=(R,z,land,amp,hole)=>{const s=penta(R);if(hole){const h=new THREE.Path();const q=penta(hole).getPoints();h.setFromPoints(q.reverse());s.holes.push(h);}
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{...u(),L:{value:land},A:{value:amp}},vertexShader:'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',fragmentShader:`varying vec3 w;uniform float L,A;uniform vec3 sd,ho,ze;${LIT}${NO}
   float hgt(vec2 p){float r=length(p),d=abs(r-L);float k=exp(-d*1.25);float h=sin((r-L)*21.-t*6.2+N(p*2.5)*1.6)*k*.62+sin((r-L)*13.-t*4.1+N(p*3.)*3.)*k*.5;h+=(N(p*5.+t*.7)+N(p*9.-t*.9)*.5-.75)*.55;return h*A;}float far_;
   void main(){vec2 p=w.xz;far_=1./(1.+max(0.,length(cameraPosition-w)-2.)*.22);float e=.03;float h=hgt(p);vec3 n=normalize(vec3(-(hgt(p+vec2(e,0.))-h)/e*far_,17.,-(hgt(p+vec2(0.,e))-h)/e*far_));vec3 V=normalize(cameraPosition-w),R=reflect(-V,n);
   float f=.03+.97*pow(1.-max(dot(V,n),0.),5.);vec3 sky=mix(ho,ze,clamp(R.y*1.1,0.,1.))*.85;/* the roof beams, broken up by the ripples */vec2 g=R.xz/max(R.y,.12)*2.4+p*.35;float b=smoothstep(.40,.47,abs(fract(g.x)-.5))+smoothstep(.40,.47,abs(fract(g.y)-.5));sky=mix(sky,vec3(.03,.10,.075)*(sk+la*.3),min(b,1.)*.6);sky+=la*.10;
   float sp=pow(max(dot(R,sd),0.),90.)*.30*far_;/* light dancing on the tiles below */float c1=N(p*4.2+vec2(t*.55,t*.35)),c2=N(p*4.9-vec2(t*.45,-t*.5));float ca=pow(1.-abs(c1-c2),14.);
   vec3 deep=vec3(.10,.42,.40)*light(1.);vec3 c=mix(deep*.55,sky,clamp(f*1.5,0.,1.))+ca*vec3(.45,.75,.66)*light(1.)*.42*(1.-f)+su*sp*1.6;float foam=smoothstep(.15,0.,abs(length(p)-L))*smoothstep(.40,.80,N(p*13.+vec2(t*1.9,-t*2.3))*.6+N(p*27.-t*3.1)*.4)*mix(.45,1.,far_);c=mix(c,light(1.)*1.05,foam*.8);
   gl_FragColor=vec4(c,clamp(.38+f*.62+ca*.25+foam*.6+sp,0.,.96));${END}}`});
  const g=new THREE.ShapeGeometry(s);g.rotateX(-PI/2);const o=new THREE.Mesh(g,m);o.position.y=z;o.renderOrder=2;G.add(o);return o;};
 // the building's sides turn the other way once y becomes -z, which the rotation above already does
 pool(2.935,.375,1.02+.42,1.,1.36);pool(.985,.865,.76,.8,.10);
 for(const[R,z]of[[.56,2.018],[.27,2.488]]){const o=new THREE.Mesh(new THREE.CircleGeometry(R,28).rotateX(-PI/2),G.children[1].material);o.position.y=z;o.renderOrder=2;G.add(o);}
 // ---- falling water: a thin sheet that tears into streams on the way down
 const sheet=(r0,z0,r1,z1,n,sp,dens)=>{const V=[],W=[],I=[],h=9,g=new THREE.BufferGeometry();for(let j=0;j<=h;j++){const k=j/h,r=r0+(r1-r0)*Math.sqrt(k),y=z0-(z0-z1)*k*(.25+.75*k);for(let i=0;i<=n;i++){const a=i/n*PI*2;V.push(r*Math.cos(a),y,r*Math.sin(a));W.push(i/n,k);}}for(let j=0;j<h;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i;I.push(a,a+1,a+n+1,a+1,a+n+2,a+n+1);}g.setAttribute('position',new THREE.Float32BufferAttribute(V,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(W,2));g.setIndex(I);
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{...u(),S:{value:sp},D:{value:dens}},vertexShader:'varying vec2 u;varying vec3 w;void main(){u=uv;vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',fragmentShader:`varying vec2 u;varying vec3 w;uniform float S,D;${LIT}${NO}
   void main(){float k=u.y,x=u.x*D;/* wrap the noise so there is no seam */float q=min(u.x,1.-u.x)*2.*D;float a=N(vec2(q*2.2,k*1.6-t*S)),b=N(vec2(q*7.,k*3.-t*S*1.7)),c=N(vec2(q*19.,k*5.-t*S*2.3));float str=a*.45+b*.35+c*.30;float tear=mix(.18,.62,smoothstep(.05,1.,k));float al=smoothstep(tear,tear+.24,str);al*=mix(.85,.62,k);al*=smoothstep(0.,.03,k);float hi=smoothstep(.55,.95,b*.6+c*.5);
   vec3 col=light(1.)*mix(vec3(.62,.80,.82),vec3(1.05),hi);gl_FragColor=vec4(col,al*.72);${END}}`});
  const o=new THREE.Mesh(g,m);o.renderOrder=4;G.add(o);};
 sheet(.655,2.045,.765,.87,72,1.5,16);sheet(.315,2.515,.40,2.03,40,1.3,9);
 // the upper pool runs over its stone rim into the big one
 {const V=[],W=[],I=[];const g=new THREE.BufferGeometry(),h=7;for(let k=0;k<5;k++){const a0=(-90+72*k)*PI/180;for(let j=0;j<=h;j++){const q=j/h,d=[1.352,1.40,1.42,1.435,1.445,1.45,1.455,1.46][j],y=[.957,.90,.80,.69,.59,.50,.43,.378][j];for(const s of[-1,1]){const lat=s*.62,x=d*Math.cos(a0)-lat*Math.sin(a0),yy=d*Math.sin(a0)+lat*Math.cos(a0);V.push(x,y,-yy);W.push(.1+.35*(s+1)/2+k*.013,q);}}const b=k*(h+1)*2;for(let j=0;j<h;j++){const a=b+j*2;I.push(a,a+1,a+2,a+1,a+3,a+2);}}
  g.setAttribute('position',new THREE.Float32BufferAttribute(V,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(W,2));g.setIndex(I);const m=G.children[4].material.clone();m.uniforms={...u(),S:{value:1.1},D:{value:15}};const o=new THREE.Mesh(g,m);o.renderOrder=4;G.add(o);
  // the thin film on the rim itself
  const F=[],FI=[],FU=[];for(let k=0;k<5;k++){const a0=(-90+72*k)*PI/180;for(const d of[.985,1.353])for(const s of[-1,1]){const lat=s*.62;F.push(d*Math.cos(a0)-lat*Math.sin(a0),.957,-(d*Math.sin(a0)+lat*Math.cos(a0)));FU.push(0,0);}const b=k*4;FI.push(b,b+1,b+2,b+1,b+3,b+2);}const fg=new THREE.BufferGeometry();fg.setAttribute('position',new THREE.Float32BufferAttribute(F,3));fg.setAttribute('uv',new THREE.Float32BufferAttribute(FU,2));fg.setIndex(FI);const fm=G.children[1].material.clone();fm.side=THREE.DoubleSide;fm.uniforms={...u(),L:{value:9},A:{value:.7}};const fo=new THREE.Mesh(fg,fm);fo.renderOrder=3;G.add(fo);}
 st.loose(G);st.s.add(G);M.fountain=G;
 return{frame(){const d=Math.hypot(M.me.x,M.me.y);G.visible=d<46;}};
}
