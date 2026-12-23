// Everything past the doors that is not part of the building itself: the parking lot's cars and trees, the woods, the street, the haze.
// The building script (build/mall_outside.py) decides where things stand and writes assets/core/yard.json; the shapes are in assets/core/yard.glb.
import {THREE,A,U,tex,gltf,patch} from './stage.js';
export const uni=x=>({uSky:U.sky,uSun:U.sun,uLamp:U.lamp,uHor:U.hor,uZen:U.zen,uNight:U.night,uTime:U.time,...x});
// the baked shadows outside all fall one way, so everything that is lit here uses that same sun
export const LIGHT=`
 uniform vec3 uSky,uSun,uLamp,uHor,uZen;uniform float uNight,uTime;const vec3 SD=vec3(-.3585,.7171,.5976);
 float h21(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
 float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
 vec3 haze(vec3 c,float d){float h=1.-exp(-max(d-26.,0.)*.0072);return mix(c,uHor*.97,h*.94);}
 vec3 skyAt(vec3 r){float y=r.y;vec3 s=mix(uHor,uZen,1.-exp(-max(y,0.)*3.2));vec3 g=(uSky*.62+uSun*.52)*.30;vec3 w=mix(uHor*.55,g,.35);s=mix(w,s,smoothstep(.0,.10,y));return mix(g,s,smoothstep(-.05,.02,y));}
`;
// needles and leaves are cut out softly. The page keeps its first picture behind the canvas, so a half-covered dot must still count as solid, or that picture shines through as gold dots and pale rims
export const CUT={alphaToCoverage:true,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.ZeroFactor,blendSrcAlpha:THREE.OneFactor,blendDstAlpha:THREE.OneFactor};
// what the sky gives to leaves: after dark a little of the town's light is in it, or green turns navy
const LEAF='vec3 leafSky(){float l=dot(uSky,vec3(.25,.60,.15));return mix(uSky,vec3(1.02,1.,.86)*l*(1.12+.8*uNight),.40+.40*uNight);}';
const TAIL='\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';
const INST=`
 #ifdef USE_INSTANCING
  mat4 im=modelMatrix*instanceMatrix;
 #else
  mat4 im=modelMatrix;
 #endif
 vec4 wp=im*vec4(position,1.);vW=wp.xyz;vN=normalize(mat3(im)*normal);gl_Position=projectionMatrix*viewMatrix*wp;`;
// ---- spruces, bare trees, bushes: one picture, needles cut out at the edge
export function plantMat(){return new THREE.ShaderMaterial({uniforms:uni({t:{value:tex('plants',{wrap:false,aniso:4})}}),vertexColors:true,side:2,...CUT,
 vertexShader:'attribute vec4 iA;varying vec2 u;varying vec3 vW,vN;varying vec4 vC,vA;varying vec2 vO;void main(){u=uv;vC=color;vA=iA;vO=position.xz;'+INST+'}',
 fragmentShader:'varying vec2 u;varying vec3 vW,vN;varying vec4 vC,vA;varying vec2 vO;uniform sampler2D t;'+LIGHT+LEAF+`
 void main(){vec2 q=u;bool bough=u.x<.5&&u.y<.5,bark=u.x>.5,back=!gl_FrontFacing;vec3 V=normalize(cameraPosition-vW);vec4 c=texture2D(t,q);float a=1.;if(bough&&back&&vC.b>.5){vec4 un=texture2D(t,q+vec2(.5,0.));/* from below: needles with daylight and snow showing between them */c.rgb=mix(un.rgb*1.5,c.rgb,.42);c.a=un.a*(1.-.55*smoothstep(.52,.30,vn(q*vec2(120.,150.))));}
  if(!bark){vec2 g=q*1024.;float lod=max(0.,.5*log2(max(dot(dFdx(g),dFdx(g)),dot(dFdy(g),dFdy(g)))));a=c.a*(1.+lod*(bough?.22:.30));a=(a-.5)/max(fwidth(a),.0001)+.5;if(a<.05)discard;a=min(a,1.);}
  vec3 N=normalize(vN);float ao=vC.r;vec3 al=c.rgb;if(!bark&&!bough)ao*=.72;
  if(bark){float s=smoothstep(.30,.62,N.y+.35*(vn(vW.xz*9.)-.5))*vC.g*vA.x;al=mix(al*.85,vec3(.62,.66,.74),s);}
  float up=N.y*.5+.5,nl=dot(N,SD);if(bough&&back){ao=ao*.80+.12;up=.45;nl=nl*.35+.16;}
  float sn=bark?0.:smoothstep(.16,.34,min(c.r,c.g));vec3 li=(bark?uSky*(1.+.6*uNight):mix(leafSky()*(1.+.35*uNight),mix(uSky,vec3(dot(uSky,vec3(.3,.59,.11))),.35*uNight)*(1.+1.0*uNight),sn))*ao*mix(.42,1.,up)+uSun*vA.y*max(nl*.72+(bark?.0:.22),0.)*mix(.55,1.,ao)+(uSky*.16+uSun*.14)*(1.-up)*ao;li+=uLamp*uNight*vA.z*(.35+.65*up)*ao;
  gl_FragColor=vec4(haze(al*li,distance(cameraPosition,vW)),a);`+TAIL+'}'});}
// ---- cars: one picture for four kinds. See-through part of the picture says where the paint colour goes.
export function carMat(){return new THREE.ShaderMaterial({uniforms:uni({t:{value:tex('cars',{wrap:false,aniso:8})}}),vertexColors:true,side:2,
 vertexShader:'attribute vec3 iC;attribute vec4 iA;attribute vec3 iL;varying vec2 u;varying vec3 vW,vN,vP,vIC,vIL;varying vec4 vC,vA;void main(){u=uv;vC=color;vA=iA;vIC=iC;vIL=iL;vP=position;'+INST+'}',
 fragmentShader:'varying vec2 u;varying vec3 vW,vN,vP,vIC,vIL;varying vec4 vC,vA;uniform sampler2D t;'+LIGHT+`
 void main(){vec4 c=texture2D(t,u);float k=vC.a,pm=k>.9?clamp((c.a-.27)/.73,0.,1.):0.;vec3 V=normalize(cameraPosition-vW),N=normalize(vN);if(dot(N,V)<0.)N=-N;float ao=vC.r;
  vec3 al=k>.9?mix(c.rgb,vIC*c.r*1.24,pm):k>.70?vec3(.62,.66,.73):k>.4?c.rgb:k>.05?vec3(.028):vec3(.008);
  float glass=k>.9?1.-smoothstep(.175,.235,c.a):0.,gl=k>.9?mix(.25,1.,max(pm*.85,glass)):k>.4&&k<.7?.5:.05;
  // winter: road salt up the sides, snow on the roof and hood
  float n1=vn(vP.xz*3.+vA.w*7.),n2=vn(vec2(vP.x*2.+vA.w*9.,vP.y*5.)),salt=(k>.05&&k<.70||k>.9)?smoothstep(1.0,.18,vP.y)*(.32+.55*n2)*(.55+.45*fract(vA.w*5.3)):0.;al=mix(al,vec3(.30,.295,.29),salt*.62);gl*=1.-salt*.85;
  float sn=0.;if(vA.x>.01&&k>.6){float e=vn(vP.xz*2.2+vA.w*3.)*.55+vn(vP.xz*9.)*.25+vn(vP.xz*31.)*.12;sn=smoothstep(.0,.10,vA.x*1.25-e-.30*step(.5,glass)-(1.-smoothstep(.70,.93,N.y))*1.6);al=mix(al,vec3(.62,.66,.73)*(.88+.16*vn(vP.xz*24.)),sn);gl*=1.-sn;}
  float up=N.y*.5+.5,nl=max(dot(N,SD),0.);vec3 li=uSky*ao*mix(.38,1.,up)+uSun*vA.y*nl*smoothstep(.15,.6,ao)+(uSky*.13+uSun*.12)*(1.-up)*ao;vec3 Ld=normalize(vIL-vW);float nd=max(dot(N,Ld),0.);li+=uLamp*uNight*vA.z*(.18+.95*nd)*ao;
  vec3 col=al*li,r=reflect(-V,N);float f=pow(1.-max(dot(N,V),0.),5.),F=mix(mix(.045,.10,glass),1.,f)*gl;vec3 rf=skyAt(r)*mix(.55,1.,ao);col=mix(col,rf,min(F,.9)*step(.001,gl));col+=al*skyAt(normalize(r+N*.35))*.16*pm*(1.-sn)*ao;
  float sp=max(dot(r,SD),0.);col+=uSun*vA.y*gl*(pow(sp,700.)*5.+pow(sp,60.)*.10)*step(.05,nl);float ls=max(dot(r,Ld),0.);col+=uLamp*uNight*vA.z*gl*(pow(ls,900.)*22.+pow(ls,70.)*.35);
  gl_FragColor=vec4(haze(col,distance(cameraPosition,vW)),1.);`+TAIL+'}'});}
// ---- many copies of one shape. L: [x,y,z,heading,scale,[colour],[snow,sun,lamp,chance],[lamp place]]
export function many(geo,mat,L){const g=new THREE.InstancedBufferGeometry();g.index=geo.index;for(const k in geo.attributes)g.setAttribute(k,geo.attributes[k]);const n=L.length,m=new THREE.InstancedMesh(g,mat,n),M4=new THREE.Matrix4(),Q=new THREE.Quaternion(),Y=new THREE.Vector3(0,1,0),C=new Float32Array(n*3),W=new Float32Array(n*4),P=new Float32Array(n*3);
 L.forEach((q,i)=>{const s=q[4]||1,k=Array.isArray(s)?s:[s,s,s];M4.compose(new THREE.Vector3(q[0],q[2],-q[1]),Q.setFromAxisAngle(Y,q[3]||0),new THREE.Vector3(...k));m.setMatrixAt(i,M4);C.set(q[5]||[1,1,1],i*3);W.set(q[6]||[1,1,0,(i*.618)%1],i*4);const l=q[7]||[q[0]+3,q[1]+3,q[2]+8];P.set([l[0],l[2],-l[1]],i*3);});
 g.setAttribute('iC',new THREE.InstancedBufferAttribute(C,3));g.setAttribute('iA',new THREE.InstancedBufferAttribute(W,4));g.setAttribute('iL',new THREE.InstancedBufferAttribute(P,3));g.instanceCount=Infinity;geo.computeBoundingSphere();g.boundingSphere=geo.boundingSphere;m.computeBoundingSphere();return m;}
/** the same things in two makes: the full one near you, a light one further off. call .near(x,z) with where the camera is; a third number makes the circle smaller */
export function pair(full,light,mat,L,R=17){const a=many(full,mat,L),b=many(light,mat,L),n=L.length,src=[a.instanceMatrix.array.slice(),...['iC','iA','iL'].map(k=>a.geometry.attributes[k].array.slice())],size=[16,3,4,3],on=new Uint8Array(n).fill(2),sets=[a,b].map(m=>[m.instanceMatrix,...['iC','iA','iL'].map(k=>m.geometry.attributes[k])]);
 const near=(x,z,most=R)=>{let ch=false;for(let i=0;i<n;i++){const d=Math.hypot(src[0][i*16+12]-x,src[0][i*16+14]-z),v=d<(on[i]===1?Math.min(R+2.5,most+1):Math.min(R,most))?1:0;if(v!==on[i]){on[i]=v;ch=true;}}if(!ch)return;const c=[0,0];for(let i=0;i<n;i++){const w=on[i]?0:1,k=c[w]++;for(let q=0;q<4;q++)sets[w][q].array.set(src[q].subarray(i*size[q],(i+1)*size[q]),k*size[q]);}[a,b].forEach((m,w)=>{m.count=c[w];m.visible=c[w]>0;for(const t of sets[w])t.needsUpdate=true;});};
 return{a,b,near,src:src[0],n};}
// ---- clipped hedges: one long body with two thin layers of leaves over it, and snow lying on top. The leaves and the lumps follow the place in the world, so pieces join without a seam and nothing repeats in step
const HP=[[-.90,0,-1,-.05],[-1,.28,-1,.02],[-.97,.66,-1,.10],[-.86,.92,-.72,.70],[-.52,1.03,-.18,1],[0,1.05,0,1],[.52,1.03,.18,1],[.86,.92,.72,.70],[.97,.66,1,.10],[1,.28,1,.02],[.90,0,1,-.05]];
function hedgeShape(seg,prof,shells){const P=[],N=[],C=[],I=[],rings=[[-1,2],[-1,1]];for(let i=0;i<=seg;i++)rings.push([i/seg*2-1,0]);rings.push([1,1],[1,2]);const n=prof.length;let arc=[0];for(let j=1;j<n;j++)arc.push(arc[j-1]+Math.hypot((prof[j][0]-prof[j-1][0])*.45,(prof[j][1]-prof[j-1][1])*.9));
 for(let k=0;k<shells;k++){const b=P.length/3;for(const[x,cap]of rings)prof.forEach((q,j)=>{P.push(x*.5,q[1],-q[0]);N.push(0,q[3],-q[2]);C.push(k,cap,arc[j]);});for(let i=0;i<rings.length-1;i++)for(let j=0;j<n-1;j++){const o=b+i*n+j;I.push(o,o+n,o+1,o+1,o+n,o+n+1);}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('hk',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);return g;}
export const hedges=()=>[hedgeShape(5,HP,3),hedgeShape(2,[0,2,3,5,7,8,10].map(i=>HP[i]),1)];
/** iC = metres along the hedge where this piece starts, and whether its left and right ends are open ends */
export function hedgeMat(){return new THREE.ShaderMaterial({uniforms:uni({t:{value:tex('hedge',{aniso:4})}}),side:0,...CUT,
 vertexShader:'attribute vec4 iA;attribute vec3 iC,iL,hk;varying vec3 vW,vN,vL,vK;varying vec4 vA;varying vec2 vU;'+LIGHT+`
 void main(){vL=iL;vec3 S=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz)),q=position*S,n=normal;float al=clamp(position.x+.5,0.,1.);vA=vec4(1.,mix(iA.x,iA.y,al),mix(iA.z,iA.w,al),0.);if(hk.y<.5)q.x*=1.+.03/S.x;float e=sign(position.x),end=e<0.?iC.y:iC.z,cap=hk.y*end;
  if(cap>0.){float f=cap>1.5?0.:.80;q.x+=e*(cap>1.5?.13:.10);q.yz=vec2(S.y*.46,0.)+(q.yz-vec2(S.y*.46,0.))*f;n=normalize(mix(n,vec3(e,.12,0.),cap>1.5?1.:.62));}
  n=normalize(n);mat3 R=mat3(instanceMatrix[0].xyz/S.x,instanceMatrix[1].xyz/S.y,instanceMatrix[2].xyz/S.z);vN=R*n;vU=vec2(iC.x+q.x+S.x*.5,cap>0.?hk.z+(1.-(cap>1.5?0.:.8))*.4:hk.z);
  vec4 w=modelMatrix*instanceMatrix*vec4(q/S,1.);float hi=q.y/S.y,l=(vn(w.xz*1.1+3.)-.5)*.13+(vn(vec2(vU.x*2.9,hk.z*3.1))-.5)*.085;w.xyz+=vN*(l*smoothstep(.0,.25,hi)+hk.x*.021);w.y+=smoothstep(.5,1.,hi)*(vn(w.xz*2.3)-.5)*.07;vW=w.xyz;vK=vec3(hk.x,q.y,cap);gl_Position=projectionMatrix*viewMatrix*w;}`,
 fragmentShader:'varying vec3 vW,vN,vL,vK;varying vec4 vA;varying vec2 vU;uniform sampler2D t;'+LIGHT+LEAF+`
 void main(){vec3 N=normalize(vN);vec2 q=vK.z>.5?vec2(dot(vW.xz,normalize(vec2(-N.z,N.x)+1e-4)),vK.y):vU;q/=.62;vec4 a=texture2D(t,q),b=texture2D(t,q.yx*.87+vec2(.37,.61));float m=clamp((vn(vU*1.55+vA.w*0.)-.5)*3.2+.5+(b.a-a.a)*.8,0.,1.);vec4 c=mix(a,b,smoothstep(.35,.65,m));float h=c.a;
  float sn=N.y*.92+(vn(vW.xz*4.3)-.5)*.55+(vn(vW.xz*15.)-.5)*.26+(h-.6)*.34;sn=smoothstep(.40,.56,sn)*vA.x;float lo=vK.y;
  float al=1.;if(vK.x>.5){float th=vK.x>1.5?.80:.60;al=max(clamp((h-th)/max(fwidth(h),.02)+.5,0.,1.),sn*(.35+.65*step(.5,sn)));if(al<.08)discard;}
  float ao=mix(.42,1.,h)*mix(.40,1.,smoothstep(-.02,.42,lo))*(vK.x<.5?.80:1.);ao=mix(ao,1.,sn*.85);
  vec3 col=c.rgb*mix(vec3(.92,1.,.90),vec3(1.10,1.02,.86),vn(vW.xz*.8+vW.y));float sp=vn(vW.xz*42.);vec3 snow=vec3(.62,.66,.74)*(.90+.14*vn(vW.xz*7.)+.06*sp);col=mix(col,snow,sn);
  float up=N.y*.5+.5,nl=dot(N,SD);vec3 sky=mix(leafSky()*(1.+.9*uNight),uSky*(1.+.35*uNight),sn),Ld=normalize(vL);
  vec3 li=sky*ao*mix(.42,1.,up)+uSun*vA.y*max(nl*.80+.12,0.)*mix(.5,1.,ao)+(uSky*.16+uSun*.14)*(1.-up)*ao+uLamp*uNight*vA.z*(.30+.80*max(dot(N,Ld),0.))*ao;
  gl_FragColor=vec4(haze(col*li,distance(cameraPosition,vW)),al);`+TAIL+'}'});}
export async function shapes(){const g=await gltf.loadAsync(A+'core/yard.glb'),o={};g.scene.traverse(m=>{if(m.isMesh)o[m.name]=m.geometry;});return o;}

// ---- the ground: asphalt, slush and snow in one, seen from above in the lot's own terms (x = right as you walk out, y = outward)
const GCOM=`
 varying vec3 vW,vN;varying vec2 vU,vL;uniform sampler2D uLM,tM,tA,tAn,tS;uniform vec3 uP[14];
 vec3 lmap(){
 #ifdef NOLM
  return vec3(.95,.92,.0);
 #else
  vec3 q=texture2D(uLM,vL).rgb;vec2 o=.95/vec2(textureSize(uLM,0));/* thin shadows run in steps across the dots of the picture: four looks close by smooth them */q.g=(q.g+texture2D(uLM,vL+vec2(o.x,o.y*.4)).g+texture2D(uLM,vL+vec2(-o.x*.4,o.y)).g+texture2D(uLM,vL-vec2(o.x,o.y*.4)).g+texture2D(uLM,vL+vec2(o.x*.4,-o.y)).g)*.2;q*=q;q.b*=4.*mix(mix(.62,.05,smoothstep(43.6,45.8,length(vW.xz))),1.,uNight);return q;
 #endif
 }
 #ifdef SNOWY
 #define GLOW 1.25
 #else
 #define GLOW smoothstep(.2,.36,al.g)
 #endif
 // the light picture knows a flat ground; small bumps turn it a little. snow keeps some of the town's glow after dark
 vec3 lit(vec3 al,vec3 N0,vec3 N,vec3 l){float r=clamp(dot(N,SD)/max(dot(N0,SD),.22),0.,1.9);return al*(uSky*l.r*(1.+uNight*GLOW*vec3(1.6,1.3,.8))*(.78+.22*dot(N,N0))+uSun*l.g*r+uLamp*l.b);}
 vec3 snowN(vec2 p,vec3 N0,float k){vec2 a=texture2D(tS,p*.42).xy-.5,b=texture2D(tS,p.yx*1.65+.3).xy-.5;vec2 n=a*1.25+b*.8;return normalize(N0+vec3(n.x,0.,-n.y)*k);}
 vec3 snowA(vec2 p,float dirt,float n){vec3 c=mix(vec3(.43,.452,.498),vec3(.345,.363,.405),n*.6);return mix(c,vec3(.098,.095,.092),dirt);}
 float glint(vec2 p,vec3 V){vec2 g=floor(p*260.);float h=h21(g);return step(.9965,h)*pow(max(0.,sin(h*900.+V.x*40.+V.z*37.)),12.);}
 float ln(float d,float h,float w){w=max(w,.004);return clamp((h-abs(d))/w+.5,0.,1.)*min(1.,2.*h/w);}
 // wet ground gives back the sky and, after dark, long streaks from the lamps
 vec3 shine(vec3 V,vec3 N,float mirror){float n_=vn(vW.xz*5.);vec3 r=reflect(-V,N);r.y=abs(r.y);float F=.022+.978*pow(1.-max(dot(N,V),0.),5.);vec3 c=skyAt(r);if(uNight>.1){vec2 rh=normalize(r.xz+1e-5);for(int i=0;i<14;i++){vec3 d=uP[i]-vW;float q=dot(d,d);if(q>2500.)continue;d*=inversesqrt(q);vec2 dh=normalize(d.xz+1e-5);float az=1.-dot(rh,dh),el=r.y-d.y;c+=uLamp*uNight*mix(1.9*exp(-az*260.-el*el*9.),4.2*exp(-az*(3200.+3000.*n_)-el*el*(34.+40.*n_)),mirror)*smoothstep(2500.,300.,q);}}return c*F;}
`;
const GV='#ifndef USE_UV1\nattribute vec2 uv1;\n#endif\nvarying vec3 vW,vN;varying vec2 vU,vL;void main(){vU=uv;vL=uv1;vec4 wp=modelMatrix*vec4(position,1.);vW=wp.xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*wp;}';
// the frozen pond at the end of the trail: the same water on the ground you walk on and on the ground beyond it
const POND=`vec2 t=vec2(P.x*.809017-P.y*.587785,-P.x*.587785-P.y*.809017)-vec2(4.,104.);float e=length(t/vec2(27.,22.5))+(vn(P*.16)-.5)*.16;if(e<1.1){float ic=smoothstep(1.,.975,e),dr=smoothstep(.62,.80,vn(P*vec2(.13,.30))*.62+vn(P*.75)*.38+.30*smoothstep(.84,1.,e));
   // dark ice, white cracks that run and fork, wind-blown snow lying on it, a lip of shadow under the bank
   float c1=abs(vn(P*.34+7.)-.5),c2=abs(vn(P*.93+3.)-.5),pw=.010+.0012*dist,ck=smoothstep(pw,0.,c1)*.8+smoothstep(pw*1.5,0.,c2)*.35*smoothstep(.12,.0,c1);vec3 ice=mix(vec3(.045,.085,.105)*(.75+.6*vn(P*.5)),vec3(.40,.43,.48),max(dr,ck*.75));al=mix(al*mix(1.,.62,smoothstep(1.05,1.,e)),ice,ic);N=mix(N,vec3(0.,1.,0.),ic);gl=max(gl,ic*(1.-dr)*.9);mir=ic*.6;}`;
const FS={
 lot:`
 const float C=-.809017,S=-.587785;
 float row(float p,float q,float a,float b,float s,float n,float mid,vec2 w){float lo=min(a,b),hi=max(a,b);if(p<lo-.2||p>hi+.2||q<s-.2||q>s+n*2.7+.2)return 0.;float k=clamp(floor((q-s)/2.7+.5),0.,n);float v=ln(q-s-k*2.7,.052,w.y)*smoothstep(lo-.02,lo,p)*smoothstep(hi+.02,hi,p);return max(v,mid*ln(p-b,.052,w.x));}
 float arrow(vec2 p,float w){float s=ln(p.x,.065,w)*step(-1.1,p.y)*step(p.y,.35);float h=(1.05-p.y)*.46;return max(s,step(.3,p.y)*clamp((h-abs(p.x))/max(w,.004)+.5,0.,1.)*step(p.y,1.05));}
 float seg(vec2 p,vec2 a,vec2 b,float r,float w){vec2 d=b-a;return ln(length(p-a-d*clamp(dot(p-a,d)/dot(d,d),0.,1.)),r,w);}
 float chair(vec2 p,float w){float v=clamp((.095-length(p-vec2(-.10,.52)))/w+.5,0.,1.);v=max(v,seg(p,vec2(-.10,.36),vec2(-.06,.0),.055,w));v=max(v,seg(p,vec2(-.08,.20),vec2(.15,.18),.035,w));v=max(v,seg(p,vec2(-.06,.0),vec2(.20,.0),.05,w));v=max(v,seg(p,vec2(.20,.0),vec2(.33,-.34),.05,w));v=max(v,seg(p,vec2(.33,-.34),vec2(.44,-.31),.04,w));vec2 c=p-vec2(.0,-.14);return max(v,ln(length(c)-.28,.04,w)*step(c.y,c.x*.9+.12));}
 void main(){vec2 P=vec2(vW.x,-vW.z),q=vec2(P.x*C+P.y*S,-P.x*S+P.y*C);vec3 V=normalize(cameraPosition-vW);float dist=distance(cameraPosition,vW);vec2 w=fwidth(q);vec3 l=lmap(),N0=vec3(0.,1.,0.);
  vec4 m=texture2D(tM,vec2((q.x+76.)/106.,(q.y-12.)/76.));float n1=vn(q*2.3),n2=vn(q*9.7+3.),n3=vn(q*31.);float n=n1*.5+n2*.32+n3*.18;
  vec3 a=texture2D(tA,P/2.5).rgb,a2=texture2D(tA,vec2(P.x*.71+P.y*.70,P.y*.71-P.x*.70)/3.7+.37).rgb;float ga=dot(a,vec3(.33)),gb=dot(a2,vec3(.33));float g=mix(ga,gb,smoothstep(.35,.65,vn(q*.42)));
  float salt=m.b;vec3 al=vec3(1.,.985,.96)*(g*.62+.012)*(.55+1.75*salt*salt)+salt*salt*.035;al*=mix(.18,1.,smoothstep(.0,.22,salt));
  // paint, worn where tires cross it
  float pt=0.;pt=max(pt,row(q.x,q.y,3.5,8.8,54.4,6.,1.,w));pt=max(pt,row(q.x,q.y,14.1,8.8,54.4,6.,0.,w));pt=max(pt,row(q.x,q.y,20.8,26.1,51.7,8.,0.,w));pt=max(pt,row(q.x,q.y,-3.5,-8.8,54.4,6.,0.,w));pt=max(pt,row(q.y,q.x,79.4,84.7,-19.,16.,0.,w.yx));
  if(q.y>45.75&&q.y<52.05&&abs(q.x)<1.7)pt=max(pt,ln(fract((q.y-45.9)/1.02)*1.02-.32,.27,w.y)*step(abs(q.x),1.62));
  {vec2 y=vec2(q.x*.809017+q.y*.587785,-q.x*.587785+q.y*.809017);float k=clamp(floor(y.x/5.+.5),-4.,4.);if(y.y<49.8&&y.y>42.2&&abs(y.x)<20.2)pt=max(pt,ln(y.x-k*5.,.06,w.x)*step(42.3,y.y)*step(y.y,49.7));}
  if(abs(q.x)<3.4&&q.y>56.&&q.y<72.){pt=max(pt,arrow(vec2(-(q.x+1.75),-(q.y-66.5)),w.x));pt=max(pt,arrow(vec2(q.x-1.75,q.y-60.),w.x));}
  if(q.x>14.&&q.x<20.6&&q.y>56.&&q.y<70.){pt=max(pt,arrow(vec2(-(q.x-15.8),-(q.y-59.5)),w.x));pt=max(pt,arrow(vec2(q.x-19.1,q.y-66.),w.x));}
  float blue=0.;{vec2 c=vec2(q.x>0.?q.x-6.3:-6.3-q.x,q.y-55.75);if(abs(c.x)<1.&&abs(c.y)<1.){vec2 b=abs(c);blue=smoothstep(.78,.77,max(b.x,b.y));pt=max(pt,chair(vec2(q.x>0.?c.y:-c.y,c.x)*.92,w.x)*blue);}}
  float worn=smoothstep(.16,.46,n*.62+g*1.5+.14*(1.-m.g));al=mix(al,vec3(.012,.055,.20)*(.7+.6*g*3.),blue*worn*.8);al=mix(al,vec3(.50,.50,.47)*(.72+.5*n),pt*worn*.86);
  // the edge of the snow, broken up, with grey slush in front of it
  float sn=smoothstep(.43,.60,m.r+(n-.5)*.52),sl=smoothstep(.24,.50,m.r+(n-.5)*.60)*(1.-sn);float wet=clamp(m.g*1.15+sl*.6-.12*n1,0.,1.),pud=smoothstep(.48,1.02,m.g+(n1-.5)*.62+(n-.5)*.16)*(1.-sn)*(1.-sl);
  al*=mix(1.,.46,wet*(1.-pt*.4));al=mix(al,vec3(.13,.125,.12)*(.7+.7*n2),sl*.85);
  vec3 an=texture2D(tAn,P/2.5).xyz*2.-1.;vec3 N=normalize(vec3(an.x,3.2,-an.y)*vec3(1.-pud,1.,1.-pud));N=mix(N,snowN(q,N0,.55),max(sn,sl*.8));N=normalize(N);
  al=mix(al,snowA(q,.62*smoothstep(.95,.5,m.r+(n1-.5)*.4),n),sn);
  vec3 c=lit(al,N0,N,l);float gl=(1.-sn)*(wet*.30+pud*.70);vec3 Nw=normalize(mix(N,N0,.45+.55*pud));if(gl>.02)c+=shine(V,Nw,pud)*gl*mix(.6,1.,l.r);
  if(sn>.5&&dist<7.)c+=uSun*l.g*glint(q,V)*.8*(1.-dist/7.);
  gl_FragColor=vec4(haze(c,dist),1.);`,
 street:`
 void main(){vec2 q=vec2(vW.x,-vW.z);vec3 V=normalize(cameraPosition-vW);float dist=distance(cameraPosition,vW);vec2 w=fwidth(q);vec3 l=lmap(),N0=vec3(0.,1.,0.);float n1=vn(q*vec2(.8,2.3)),n2=vn(mat2(.8,.6,-.6,.8)*q*9.7+3.),n3=vn(mat2(.6,.8,-.8,.6)*q*31.),n=n1*.5+n2*.32+n3*.18;
  vec3 a=texture2D(tA,q/2.5).rgb,a2=texture2D(tA,vec2(q.x*.71+q.y*.70,q.y*.71-q.x*.70)/3.7+.37).rgb;float g=mix(dot(a,vec3(.33)),dot(a2,vec3(.33)),smoothstep(.35,.65,vn(q*.42)));
  float y=q.y-51.55+(vn(vec2(q.x*.16,4.))-.5)*.5,e=min(abs(abs(y)-1.95-.78),abs(abs(y)-1.95+.78)),tr=exp(-pow(e/.24,2.)),mid=smoothstep(3.2,2.6,abs(y));float salt=clamp(.42+.35*mid*(1.-tr)+.3*(n1-.5),0.,1.);vec3 al=vec3(1.,.985,.96)*(g*.62+.012)*(.55+1.75*salt*salt)+salt*salt*.03;
  float pt=ln(q.y-51.55,.05,w.y)*step(fract(q.x/6.+.72),.44)*step(2.6,abs(q.x))*step(abs(q.x),60.);vec3 pc=vec3(.55,.34,.035);if(abs(q.x)<2.3&&abs(q.y-51.6)<3.5){float k=ln(fract(q.x/.72+.5)*.72-.36,.19,w.x);pc=mix(pc,vec3(.52,.52,.50),k);pt=k;}
  float worn=smoothstep(.16,.46,n*.62+g*1.5+.06);al=mix(al,pc*(.72+.5*n),pt*worn*.86);
  float edge=abs(q.y-51.56),cross=smoothstep(3.6,2.4,abs(q.x));float sn=smoothstep(.45,.62,smoothstep(3.0,4.1,edge)*(1.-.85*cross)+(n-.5)*.7-.04),sl=smoothstep(.20,.5,smoothstep(2.3,4.,edge)+(n-.5)*.7)*(1.-sn);float wet=clamp(.25+.65*tr*n1*1.6+sl*.5+.3*smoothstep(.5,.7,n1),0.,1.),pud=smoothstep(.54,.90,n1+(n-.5)*.10)*(1.-sn)*(1.-sl);
  al*=mix(1.,.46,wet*(1.-pt*.4));al=mix(al,vec3(.13,.125,.12)*(.7+.7*n2),sl*.85);vec3 an=texture2D(tAn,q/2.5).xyz*2.-1.;vec3 N=normalize(vec3(an.x,3.2,-an.y)*vec3(1.-pud,1.,1.-pud));N=normalize(mix(N,snowN(q,N0,.55),max(sn,sl*.8)));al=mix(al,snowA(q,.45*n1,n),sn);
  vec3 c=lit(al,N0,N,l);vec3 Nw=normalize(mix(N,N0,.45+.55*pud));float gl=(1.-sn)*(wet*.30+pud*.70);if(gl>.02)c+=shine(V,Nw,pud)*gl*mix(.6,1.,l.r);gl_FragColor=vec4(haze(c,dist),1.);`,
 apron:`
 void main(){vec2 q=vec2((vU.x-.5)*10.,(1.-vU.y)*10.),P=vec2(vW.x,-vW.z);vec3 V=normalize(cameraPosition-vW);float dist=distance(cameraPosition,vW);vec2 w=fwidth(q);vec3 l=lmap(),N0=vec3(0.,1.,0.);vec2 P2=mat2(.8,.6,-.6,.8)*P;float n1=vn(P*.9),n2=vn(P2*5.7+3.),n3=vn(P2.yx*27.),n=n1*.5+n2*.32+n3*.18;
  vec3 a=texture2D(tA,P/3.).rgb,a2=texture2D(tA,vec2(P.x*.71+P.y*.70,P.y*.71-P.x*.70)/4.3+.37).rgb;vec3 al=mix(a,a2,smoothstep(.35,.65,vn(P*.5)))*vec3(1.0,.965,.92)*1.28;
  // poured in squares, each a little different; a brushed grain across
  vec2 g=vec2(q.x/1.52+.5,q.y/1.52);al*=.88+.22*h21(floor(g)+7.);al*=.96+.07*vn(vec2(q.x*3.,q.y*150.))*smoothstep(9.,3.,dist);vec2 j=(abs(fract(g)-.5)-.5)*1.52;float jt=max(ln(j.x,.007,w.x),ln(j.y,.007,w.y));
  #ifdef WALK
  jt=max(jt,ln(q.y-11.42,.007,w.y));
  #endif
  // traffic keeps the middle wet and bare; dried salt beside it, thin snow in the corners
  float way=smoothstep(3.6,1.2,abs(q.x)+(n1-.5)*2.2),wet=clamp(way*smoothstep(.30,.75,n1*.75+n2*.25)+.35*smoothstep(.62,.8,n1)+smoothstep(4.4,3.2,q.y)*0.,0.,1.),pud=smoothstep(.58,.90,n1*.7+n2*.3)*way,salt=(1.-wet)*smoothstep(.42,.75,n)*.55;
  float far_=smoothstep(4.6,7.4,abs(q.x)+(n-.5)*3.)*smoothstep(1.6,4.,q.y);
  #ifdef WALK
  if(q.y>9.02){float k=q.y<14.?q.y-10.35:q.y-20.7;far_=q.y<14.?smoothstep(.1,1.,k+(n-.5)*.9)*.82:smoothstep(-.2,-.95,k+(n-.5)*.9)*.8;wet*=.8;}
  #endif
  float sn=smoothstep(.50,.62,far_*.75+(n-.5)*.75),sl=smoothstep(.30,.52,far_*.75+(n-.5)*.75)*(1.-sn);
  al=mix(al,vec3(.36,.355,.345),salt*.55);al*=mix(1.,.40,jt);
  #ifdef PAD
  {vec2 d=vec2(abs(q.x),q.y-9.13);if(d.x<1.62&&abs(d.y)<.42){vec2 c=fract(q/.061)-.5;float dome=smoothstep(.30,.20,length(c))*smoothstep(8.,3.,dist);al=vec3(.115,.060,.042)*(.62+.45*n+.55*dome);sn*=.2;jt=0.;}}
  #endif
  al*=mix(1.,.62,wet);al=mix(al,vec3(.16,.155,.15)*(.7+.7*n2),sl*.7);vec3 N=normalize(N0+vec3(n3-.5,0.,n2-.5)*.10*(1.-pud));N=normalize(mix(N,snowN(q,N0,.5),max(sn,sl*.7)));al=mix(al,snowA(q,.35*n2,n),sn);
  vec3 c=lit(al,N0,N,l);vec3 Nw=normalize(mix(N,N0,.45+.55*pud));float gl=(1.-sn)*(wet*.34+pud*.5);if(gl>.02)c+=shine(V,Nw,pud)*gl*mix(.5,1.,l.r);gl_FragColor=vec4(haze(c,dist),1.);`,
 bank:`
 // plowed snow: clods and hollows, grit in the hollows, cleaner where it was thrown last
 float h31(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
 float v3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1.,0.,0.)),f.x),mix(h31(i+vec3(0.,1.,0.)),h31(i+vec3(1.,1.,0.)),f.x),f.y),mix(mix(h31(i+vec3(0.,0.,1.)),h31(i+vec3(1.,0.,1.)),f.x),mix(h31(i+vec3(0.,1.,1.)),h31(i+vec3(1.,1.,1.)),f.x),f.y),f.z);}
 float clod(vec3 p){float a=v3(p*1.7),b=v3(p*4.3+4.),c=v3(p*10.7+9.);return clamp(smoothstep(.22,.72,a)*.34+smoothstep(.2,.8,b)*.24+c*.15-.05,0.,1.);}
 void main(){vec2 q=vec2(vW.x,-vW.z);vec3 V=normalize(cameraPosition-vW),N0=normalize(vN);if(N0.y<0.)N0=-N0;float dist=distance(cameraPosition,vW);vec3 l=lmap();float d=vU.x;vec2 p=q+vW.y*vec2(.6,.35);float n1=v3(vW*2.6),n2=vn(p*8.3+5.),n3=vn(p*27.),n=n1*.5+n2*.32+n3*.18;
  float k=smoothstep(.12,.55,d)*smoothstep(34.,14.,dist),h=.3;vec3 N=snowN(p,N0,.75);if(k>.01){vec3 T=normalize(cross(N0,vec3(.31,.2,.93))),B=cross(N0,T);const float e=.035;h=clod(vW);N=normalize(N-(T*(clod(vW+T*e)-h)+B*(clod(vW+B*e)-h))/e*.20*k);}
  float low=smoothstep(.9,.05,vW.y),dirt=clamp(smoothstep(.80-.62*d,1.22-.62*d,n*.75+(.62-h)*.75*k+.24+.10*low)*d*1.05+d*d*.16,0.,.95);dirt*=mix(1.,.55+.6*n1,k);vec3 al=snowA(p,dirt,n);al*=mix(1.,.72+.50*smoothstep(.12,.55,h),k*.8);
  vec3 c=lit(al,N0,N,l);if(dist<7.)c+=uSun*l.g*glint(p,V)*.8*(1.-dirt)*(1.-dist/7.);gl_FragColor=vec4(haze(c,dist),1.);`,
 trail:`
 uniform sampler2D tP,tPn;
 void main(){vec2 q=vec2(vW.x,-vW.z);vec3 V=normalize(cameraPosition-vW),N0=normalize(vN);if(N0.y<0.)N0=-N0;float dist=distance(cameraPosition,vW);vec3 l=lmap();float n1=vn(q*2.1),n2=vn(q*8.3+5.),n=n1*.6+n2*.4;vec3 al=snowA(q,0.,n),N=snowN(q,N0,.60);
  float s=(1.-vU.y)*6.,d=(vU.x-.5)*3.;float k=smoothstep(1.62,1.22,abs(d)+(n-.5)*.35)*smoothstep(44.2,45.2,s)*smoothstep(76.6,75.2,s+abs(d)*abs(d)*.055+(n-.5)*.8);float wide=smoothstep(67.,70.5,s)*smoothstep(4.6,3.4,abs(d))*smoothstep(76.4,74.8,s+abs(d)*abs(d)*.055+(n-.5)*.8);
  if(k>.01||wide>.01){vec4 a=texture2D(tP,vU);vec3 b=texture2D(tPn,vU).xyz*2.-1.;vec2 u2=vec2(d*.83+s*.56,s*.83-d*.56)/vec2(3.,6.);u2.x=fract(u2.x)*.62+.19;vec4 a2=textureGrad(tP,u2,dFdx(vU),dFdy(vU));vec3 b2=textureGrad(tPn,u2,dFdx(vU),dFdy(vU)).xyz*2.-1.;k*=mix(1.,.55,wide);float w2=wide*.62;
   // along the path: the picture's x runs across, its y runs out
   vec3 ex=normalize(cross(vec3(0.,1.,0.),vec3(0.,0.,-1.)));vec2 T=normalize(vec2(dFdx(vU.x)*dFdy(q.x)-dFdy(vU.x)*dFdx(q.x),dFdx(vU.x)*dFdy(q.y)-dFdy(vU.x)*dFdx(q.y))+1e-6);vec2 ac=vec2(T.y,-T.x);
   float sg=sign(dFdx(q.x)*dFdy(q.y)-dFdy(q.x)*dFdx(q.y));ac*=sg;vec2 nn=(b.x*ac-b.y*vec2(-ac.y,ac.x))*k+(b2.x*ac-b2.y*vec2(-ac.y,ac.x))*w2;N=normalize(N+vec3(nn.x,0.,-nn.y)*1.25);al*=mix(vec3(1.),a.rgb*a.rgb*1.12,k)*mix(vec3(1.),a2.rgb*a2.rgb*1.12,w2);}
  float gl=0.,mir=0.;vec2 P=q;if(s>76.){${POND}}
  vec3 c=lit(al,N0,N,l);if(gl>.01)c+=shine(V,vec3(0.,1.,0.),mir)*gl;else if(dist<7.)c+=uSun*l.g*glint(q,V)*.8*(1.-dist/7.);gl_FragColor=vec4(haze(c,dist),1.);`,
 // everything past the part you can walk on: open snow, the road past the lot, the frozen pond
 far:`
 void main(){vec2 P=vec2(vW.x,-vW.z);vec3 V=normalize(cameraPosition-vW),N0=vec3(0.,1.,0.);float dist=distance(cameraPosition,vW);vec3 l=vec3(.95,.94,0.);float n1=vn(P*.35),n2=vn(P*1.7),n=n1*.6+n2*.4;vec3 N=snowN(P,N0,.5*smoothstep(90.,20.,dist)),al=snowA(P,0.,n);
  vec2 q=vec2(P.x*-.809017+P.y*-.587785,P.x*.587785+P.y*-.809017);float gl=0.,mir=0.;
  float r=abs(q.y-98.6);if(r<9.){float rd=smoothstep(4.95,4.6,r+(n2-.5)*.7),e=abs(abs(abs(q.y-98.6)-2.)-.8),tr=exp(-pow(e/.32,2.));vec3 as=vec3(.085,.084,.082)*mix(1.3,.38,tr)*(.8+.4*n2);as=mix(as,vec3(.45,.29,.04),ln(r,.10,fwidth(q.y))*step(fract(q.x/9.),.4));al=mix(mix(al,vec3(.17,.165,.16),smoothstep(6.6,5.,r+(n2-.5)*1.4)*.75),as,rd);N=mix(N,N0,rd);gl=rd*(.35+.5*tr);}
  ${POND}
  vec3 c=lit(al,N0,normalize(N),l);if(gl>.01)c+=shine(V,N0,mir)*gl;gl_FragColor=vec4(haze(c,dist),1.);`};
/** one of the special grounds. lm = its light picture, or nothing for ground that is never walked on */
export function ground(kind,lm,lamps,pad){const pic=(n,o)=>({value:tex(n,o)}),u=uni({uLM:{value:lm},uP:{value:lamps},tS:pic('snow_n',{srgb:false}),tA:pic(kind==='apron'?'concrete':'asphalt'),tAn:pic('asphalt_n',{srgb:false})});if(kind==='lot')u.tM=pic('lotmask',{srgb:false,wrap:false});if(kind==='trail'){u.tP=pic('footpath');u.tPn=pic('footpath_n',{srgb:false});}
 return new THREE.ShaderMaterial({uniforms:u,defines:{...(lm?{}:{NOLM:1}),...(kind==='trail'?{SNOWY:1}:{}),...(pad?{[pad]:1}:{})},side:2,vertexShader:GV,fragmentShader:LIGHT+GCOM+FS[kind]+TAIL+'}'});}
// ---- brick, wood, concrete, metal outside: same as inside, but they mirror the sky instead of the hall, their lamps rest by day, and distance turns them pale
export function outdoors(m,k){const old=m.onBeforeCompile,key=m.customProgramCacheKey?.()||'';m.onBeforeCompile=(s,r)=>{old.call(m,s,r);Object.assign(s.uniforms,{uHor:U.hor,uZen:U.zen,uNight:U.night});
  s.fragmentShader=s.fragmentShader.replace('\nvarying vec3 vWP;uniform float uTime;uniform vec3 uSky,uSun,uLamp;uniform float uEnv;','\nvarying vec3 vWP;uniform float uEnv;'+LIGHT).replace('uLamp*lt.b*4.','uLamp*lt.b*4.*mix(mix(.62,.05,smoothstep(43.6,45.8,length(vWP.xz))),1.,uNight)').replace('hallRef(geometryViewDir,geometryNormal,material.roughness)*uEnv*mix(clamp(liL*1.6,0.,1.),1.,.35)','skyAt(normalize(mix(inverseTransformDirection(reflect(-geometryViewDir,geometryNormal),viewMatrix),inverseTransformDirection(geometryNormal,viewMatrix),material.roughness*material.roughness)))*mix(.25,1.,lt.r)').replace('#include <opaque_fragment>','#include <opaque_fragment>\n gl_FragColor.rgb=haze(gl_FragColor.rgb,distance(cameraPosition,vWP));');};m.customProgramCacheKey=()=>key+'Y'+k;return m;}
export const glow=()=>new THREE.ShaderMaterial({uniforms:uni({}),side:2,vertexShader:'varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',fragmentShader:'varying vec3 vW;'+LIGHT+'void main(){gl_FragColor=vec4(haze(mix(uSky*.55+vec3(.30,.24,.16),vec3(2.6,2.18,1.61),smoothstep(.05,.7,uNight)),distance(cameraPosition,vW)*.6),1.);'+TAIL+'}'});
