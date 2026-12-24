// Canal Street, Harlow Coins and Mrs. Whitcomb's room, for The Defender. Plan axes: x east, y north, z up, metres; three.js = (x, z, -y).
// The light is baked in layers (sky, sun, the lamp by the shop, all other lamps, the room, the shop), so any of them can go out by itself.
import * as THREE from 'three';import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';import {DRACOLoader} from 'three/addons/loaders/DRACOLoader.js';
const HERE=new URL('../a/canal/',import.meta.url).href,clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),lerp=(a,b,t)=>a+(b-a)*t,sm=(a,b,v)=>{v=clamp((v-a)/(b-a),0,1);return v*v*(3-2*v);};
const LAY={canal:['sky','sun','A','B'],near:['sky','sun','A','B'],town:['sky','sun','B'],room:['sky','A','B','R'],shop:['sky','A','B','S'],back:['sky','sun','B']},ROUGH={brick:.93,ashlar:.86,asphalt:.80,walk:.80,floor:.42,paper:.9,art:.62,pane:.5,cal_shop:.7,cal_room:.7,grass:.95,more:.7},NRM={brick:1.1,ashlar:.8,asphalt:.9,walk:.5,floor:.35};
// colour of each light, with everything at full
const CA=[1.62,1.17,.66],CB=[1.42,1.02,.58],CR=[1.75,1.08,.52],CS=[1.30,1.02,.66];
// the day: hour, sky light, sun light, horizon, zenith, how much the street lamps are on
// Night is a clear, moonlit one: dark, but you can read the brick, the curb and a parked car on a phone.
const DAY=[[0,[.200,.252,.372],[0,0,0],[.040,.050,.080],[.0050,.0085,.0215],1],[5,[.203,.255,.375],[0,0,0],[.046,.054,.086],[.006,.0095,.025],1],[6,[.19,.205,.28],[0,0,0],[.30,.19,.15],[.016,.030,.075],1],[6.5,[.23,.225,.27],[.10,.045,.018],[.80,.46,.27],[.050,.090,.20],.2],[7,[.40,.40,.44],[1.10,.60,.30],[1.0,.72,.48],[.10,.19,.38],0],[8,[.58,.64,.74],[2.35,1.72,1.10],[.86,.84,.80],[.15,.31,.60],0],[10,[.72,.80,.92],[2.9,2.5,1.95],[.74,.84,.93],[.15,.34,.68],0],[15,[.72,.79,.90],[2.6,2.1,1.5],[.78,.84,.90],[.15,.33,.66],0],[17,[.30,.29,.34],[.5,.24,.10],[.85,.45,.25],[.06,.11,.24],.6],[18,[.20,.215,.30],[0,0,0],[.22,.13,.12],[.012,.022,.060],1],[20,[.203,.255,.375],[0,0,0],[.046,.052,.082],[.0060,.0092,.024],1],[24,[.200,.252,.372],[0,0,0],[.040,.050,.080],[.0050,.0085,.0215],1]];
// my ground against the courthouse's where they meet at x=-30: [hour, near walk, road, far walk, lawn], made by canal/build/seam.mjs and seamtable.py
const SEAM=[[21,[.069,.086,.147],[.069,.08,.118],[.112,.113,.138],[.115,.113,.154]],[21.95,[.062,.079,.134],[.063,.073,.108],[.1,.103,.126],[.103,.103,.14]],[22.9,[.056,.071,.122],[.056,.066,.098],[.088,.092,.114],[.09,.092,.127]],[23.85,[.049,.064,.109],[.049,.059,.088],[.076,.082,.101],[.078,.081,.113]],[24.8,[.049,.064,.109],[.049,.059,.087],[.076,.082,.101],[.077,.081,.112]],[25.75,[.049,.064,.109],[.049,.059,.088],[.077,.082,.102],[.078,.082,.113]],[26.7,[.05,.065,.111],[.05,.06,.089],[.078,.083,.103],[.079,.083,.115]],[27.65,[.05,.066,.112],[.051,.061,.09],[.079,.084,.104],[.08,.084,.116]],[28.6,[.051,.067,.114],[.051,.061,.091],[.08,.086,.106],[.082,.085,.117]],[28.98,[.051,.067,.114],[.052,.062,.091],[.081,.086,.106],[.082,.085,.118]],[29.36,[.052,.069,.12],[.052,.064,.096],[.082,.091,.115],[.083,.09,.123]],[29.55,[.052,.07,.123],[.052,.065,.099],[.083,.094,.12],[.084,.092,.125]],[29.74,[.107,.142,.227],[.107,.132,.184],[.183,.205,.232],[.189,.206,.237]],[29.93,[.182,.244,.374],[.183,.228,.306],[.321,.364,.394],[.335,.367,.4]],[30.12,[.297,.394,.572],[.282,.349,.442],[.473,.539,.568],[.487,.539,.541]],[30.31,[.503,.653,.864],[.423,.512,.595],[.644,.735,.754],[.645,.72,.656]],[30.5,[.898,1.12,1.286],[.616,.723,.765],[.832,.953,.955],[.809,.913,.761]],[30.632,[.788,1.023,1.217],[.498,.619,.702],[.687,.825,.884],[.635,.763,.691]],[30.775,[.715,.953,1.165],[.43,.553,.657],[.599,.741,.832],[.538,.671,.644]],[30.896,[.672,.911,1.131],[.394,.517,.631],[.551,.693,.8],[.488,.621,.616]],[31.05,[.67,.897,1.106],[.387,.502,.615],[.544,.677,.782],[.476,.601,.603]],[31.325,[.783,.957,1.1],[.45,.538,.625],[.651,.746,.8],[.563,.654,.627]],[31.6,[.864,.997,1.098],[.496,.565,.634],[.729,.793,.813],[.627,.691,.649]],[31.875,[.924,1.026,1.098],[.533,.586,.644],[.789,.828,.824],[.676,.718,.669]],[32.15,[1.019,1.102,1.149],[.591,.634,.682],[.875,.895,.87],[.749,.776,.719]],[32.425,[1.141,1.205,1.224],[.655,.688,.725],[.979,.983,.934],[.836,.85,.766]],[32.7,[1.225,1.273,1.271],[.699,.723,.752],[1.051,1.042,.976],[.896,.898,.795]]];
const VS=`varying vec3 vP,vN;varying vec2 vU,vL;varying vec4 vC;attribute vec2 uv1;
#ifdef VC
attribute vec4 color;
#endif
void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vN=normalize(mat3(modelMatrix)*normal);vU=uv;vL=uv1;
#ifdef VC
vC=color;
#else
vC=vec4(1.);
#endif
gl_Position=projectionMatrix*viewMatrix*w;}`;
const COMMON=`uniform vec3 uHor,uZen,uSkyL,uSunC,uSunD,uCA,uCB,uAP;uniform vec4 uLB[4];uniform float uA,uB,uTime,uWet;uniform vec3 uCam;
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
vec3 skyc(vec3 r){float y=max(r.y,0.);vec3 k=mix(uHor,uZen,1.-exp(-y*4.2));float s=max(dot(r,uSunD),0.);k+=uSunC*(pow(s,14.)*.10+pow(s,220.)*.35);return k;}
// what a shiny thing outdoors mirrors: open sky above, dark fronts at the sides, the pavement below
vec3 outref(vec3 p,vec3 r,float ro){float b=.03+ro*.55;float side=smoothstep(.10,.55,abs(r.x))*step(p.z,26.);float roof=mix(.16,.62*abs(r.x)/max(.25,sqrt(r.x*r.x+r.z*r.z)),side);vec3 sk=skyc(normalize(vec3(r.x,max(r.y,.02),r.z)));vec3 wl=uSkyL*vec3(.17,.14,.12)+uSunC*.035+uCB*uB*.012;vec3 gr=uSkyL*.13+uCB*uB*.010;vec3 k=mix(wl,sk,smoothstep(roof-b,roof+b,r.y));return mix(gr,k,smoothstep(-b,b,r.y));}
float ggx(vec3 N,vec3 V,vec3 L,float ro){vec3 H=normalize(L+V);float a=max(ro*ro,.0025),a2=a*a,nh=max(dot(N,H),0.),d=nh*nh*(a2-1.)+1.,nl=max(dot(N,L),0.),nv=max(dot(N,V),.02),k=a*.5;return min(a2/(d*d)*.25/((nl*(1.-k)+k)*(nv*(1.-k)+k)),900.)*nl;}`;
const FS=`varying vec3 vP,vN;varying vec2 vU,vL;varying vec4 vC;uniform sampler2D uLM;uniform vec3 uL0,uL1,uL2,uL3;uniform sampler2D map,nmap;uniform float uRo,uNk,uDim;
#ifdef SEAM
uniform vec3 uSg[4];uniform float uSk,uSw;
#endif
${COMMON}
void main(){vec3 V=normalize(uCam-vP),N=normalize(vN);if(!gl_FrontFacing)N=-N;vec3 G=N;float ro=uRo,met=0.;vec3 alb=vC.rgb;
#ifdef NOLM
// far or thin things: no painted light, just open sky, the sun and a little of the street lamps
#ifdef FLORA
vec4 lt=vec4(.52,.34,.010,0.);
#else
vec4 lt=vec4(.46+.44*N.y,max(dot(N,uSunD),0.)*.8,.008,0.);
#endif
#else
vec4 lt=texture2D(uLM,vL);lt*=lt;
#endif
#ifdef MAP
vec4 t=texture2D(map,vU);
#ifdef SEAM
float sm=uSk*smoothstep(-48.,-32.,vP.x)*step(.9,G.y);t.rgb=mix(t.rgb,texture2D(map,vU,5.).rgb,.62*sm);
#endif
alb*=t.rgb;
#ifdef FLORA
vec2 fx=dFdx(vU)*1024.,fy=dFdy(vU)*1024.;alb*=mix(vec3(.50,.47,.45),vec3(.9),step(t.r*1.05,t.g));float al=clamp(t.a*(1.+.22*max(0.,.5*log2(max(max(dot(fx,fx),dot(fy,fy)),1.)))),0.,1.);if(al<.02)discard;
#endif
#else
met=step(vC.a,.4975);ro=clamp(met>.5?vC.a*2.:(vC.a-.5)*2.,.05,1.);
#endif
#ifdef NM
{vec3 q0=dFdx(vP),q1=dFdy(vP);vec2 s0=dFdx(vU),s1=dFdy(vU);vec3 S=normalize(q0*s1.y-q1*s0.y),T=normalize(q1*s0.x-q0*s1.x);float dt=s0.x*s1.y-s0.y*s1.x;S*=sign(dt);T*=sign(dt);vec3 m=texture2D(nmap,vU).xyz*2.-1.;float far=clamp(6./length(uCam-vP),.25,1.);m.xy*=uNk*far;
#ifdef SEAM
m.xy*=1.-.5*sm;
#endif
N=normalize(S*m.x+T*m.y+N*m.z);}
#endif
#ifdef GROUND
// last evening's rain: dry in patches, dark and shiny in the low places
float uWe=uWet;
#ifdef SEAM
uWe*=1.-uSk*smoothstep(uSw-3.,-31.,vP.x);
#endif
float w0=vn(vP.xz*.42)*.62+vn(vP.xz*1.7+7.)*.28+vn(vP.xz*6.1)*.10;
#ifdef ROAD
float wear=smoothstep(.30,.0,abs(abs(abs(vP.x+70.)-2.5)-.85))*step(vP.z,31.);float pud=smoothstep(.50,.72,w0+wear*.09)*uWe;
#else
float pud=smoothstep(.56,.80,w0)*uWe;
#endif
float damp=uWe*(.60+.40*smoothstep(.15,.75,w0));alb*=mix(1.,.62,damp);alb*=mix(1.,.80,pud);ro=mix(mix(ro,.46,damp),.085,pud);N=normalize(mix(N,G,pud*.94));N=normalize(N+vec3(vn(vP.xz*23.)-.5,0.,vn(vP.zx*23.+3.)-.5)*mix(.10,.012,pud)*uWe);
#endif
vec3 kA=vec3(1.),kS=vec3(1.);vec3 la=uAP-vP;float da=length(la);la/=da;
#ifdef NM
{float g=max(dot(G,la),.0),n=max(dot(N,la),0.);kA=vec3(clamp((n+.12)/(g+.12),.25,2.2));float g2=max(dot(G,uSunD),0.),n2=max(dot(N,uSunD),0.);kS=vec3(clamp((n2+.12)/(g2+.12),.25,2.2));}
#endif
vec3 E=
#if PART==0
uL0*lt.r+uL1*lt.g*kS+uL2*lt.b*kA+uL3*lt.a;
#else
uL0*lt.r+uL1*lt.g+uL2*lt.b+uL3*lt.a;
#endif
vec3 F0=mix(vec3(.04),alb,met),r=reflect(-V,N);float nv=max(dot(N,V),0.);
#ifdef PANE
F0=vec3(.05);ro=.06;alb*=uDim;
#endif
vec3 F=F0+(max(vec3(1.-ro),F0)-F0)*pow(1.-nv,5.);vec3 c=alb*E*(1.-met);
#ifdef LAND
c*=.72+.56*vn(vP.xz*.045+3.);
#endif
#if defined(FLORA)||defined(LAND)
#elif defined(INDOOR)
vec3 rr=mix(uIn*vec3(.35,.28,.22),uIn*1.2,smoothstep(-.4,.7,r.y));c+=F*(E*.55+rr*.45)*mix(1.,.55,ro);
#else
float vis=clamp(dot(E,vec3(.4))/max(dot(uSkyL,vec3(.25))+.004,.0001),.12,1.);c+=F*outref(vP,normalize(mix(r,N,ro*ro)),ro)*vis;
{float sh=clamp(lt.LA*4./max(uAK/(da*da)*max(dot(G,la),.05)*.55,.0001),0.,1.);
#if PART==0
c+=F*uCA*uA*uAK/(da*da)*ggx(N,V,la,ro)*sh;
#endif
float sv=clamp(lt.g*1.7/max(dot(G,uSunD),.05),0.,1.);c+=F*uSunC*ggx(N,V,uSunD,max(ro,.16))*sv;}
#if defined(GROUND)||defined(PANE)
for(int i=0;i<4;i++){vec3 l=uLB[i].xyz-vP;float d=length(l);l/=d;c+=F*uCB*uB*uLB[i].w*uAK/(d*d)*ggx(N,V,l,max(ro,.07));}
#endif
#endif
#ifdef SEAM
if(vP.y<-.945&&vP.x<-29.9){vec3 g=vP.z<31.56?uSg[0]:vP.z<40.98?uSg[1]:vP.z<43.38?uSg[2]:uSg[3];c*=mix(vec3(1.),g,uSk*smoothstep(uSw,-31.,vP.x));}
#endif
#ifdef FAR
// air: the farther a thing is, the more it takes the colour of the sky behind it
{float fd=length(uCam-vP);c=mix(c,skyc(normalize(vec3(-V.x,.03,-V.z))),1.-exp(-max(fd-30.,0.)*.0021));}
#endif
c+=(h21(gl_FragCoord.xy+fract(uTime)*61.)-.5)*.0022;gl_FragColor=vec4(max(c,0.),1.);
#ifdef FLORA
gl_FragColor.a=al;
#endif
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`;
const GLASS=`varying vec3 vP,vN;varying vec2 vU,vL;varying vec4 vC;uniform vec3 uIn;uniform float uAK;${COMMON}
void main(){vec3 V=normalize(uCam-vP),N=normalize(vN);if(dot(N,V)<0.)N=-N;vec3 r=reflect(-V,N);float F=.045+.955*pow(1.-max(dot(N,V),0.),5.);vec3 c;
#ifdef INDOOR
c=uIn*mix(.35,1.1,smoothstep(-.3,.6,r.y));vec3 l=normalize(vec3(-81.3,2.1,19.9)-vP);c+=uIn*pow(max(dot(r,l),0.),180.)*22.;
#else
c=outref(vP,r,.05);vec3 l=uAP-vP;float d=length(l);l/=d;c+=uCA*uA*uAK/(d*d)*ggx(N,V,l,.10)*.8;for(int i=0;i<4;i++){l=uLB[i].xyz-vP;d=length(l);l/=d;c+=uCB*uB*uLB[i].w*uAK/(d*d)*ggx(N,V,l,.10)*.8;}
#endif
gl_FragColor=vec4(c*F,F*.9);
#include <tonemapping_fragment>
#include <colorspace_fragment>
gl_FragColor.rgb=max(gl_FragColor.rgb,0.);}`;
// a lamp's glass: frosted, thicker toward the edge, with the bulb showing in the middle. uOn = its own light (0 when it is off)
const BOWL=`varying vec3 vP,vN;varying vec2 vU,vL;varying vec4 vC;uniform vec3 uOn,uIn;uniform float uAK;${COMMON}
void main(){vec3 V=normalize(uCam-vP),N=normalize(vN);if(dot(N,V)<0.)N=-N;float nv=max(dot(N,V),0.),ball=step(vC.a,.8);vec3 r=reflect(-V,N);float F=.04+.96*pow(1.-nv,5.);vec3 c;
#ifdef INDOOR
float bulb=ball*smoothstep(.80,.985,nv),edge=1.-smoothstep(.18,.62,nv);
c=uIn*(.62+.16*N.y)*vec3(.86,.84,.78)*(1.-.30*edge*ball);c=mix(c,uIn*mix(.4,1.1,smoothstep(-.3,.6,r.y)),F*ball);
c+=uOn*mix(vec3(1.),vec3(.50+.42*nv+.55*bulb),ball);
#else
// the bulb hangs inside the bowl, so it shifts as you walk past. Bowls are .166 m round
vec3 o=vP-N*.166+vec3(0.,.035,0.)-uCam,q=vec3(1.,.72,1.),d=normalize(-V*q);o*=q;float m=length(o-d*dot(o,d)),bulb=1.-smoothstep(.028,.062,m),neck=1.-smoothstep(.035,.11,m);
float day=clamp(uSunC.r*.8,0.,1.),under=1.-smoothstep(-.15,.55,N.y),rim=1.-smoothstep(.05,.42,nv);
vec3 e=uSkyL*(.16+.34*under)*mix(.30,1.,day)+uSunC*(.05+.10*max(-N.y,0.)+.42*max(dot(N,uSunD),0.)*(1.-smoothstep(.0,.45,N.y)));
c=e*vec3(.80,.82,.79)*(1.-.45*rim)*(1.-.16*neck);c=mix(c,e*vec3(.98,.86,.62),bulb*.45);
c=mix(c,outref(vP,r,.12),F);c+=uSunC*ggx(N,V,uSunD,.20)*.05;
c+=uOn*(.085+.20*nv*nv+.16*neck+1.1*bulb);
#endif
gl_FragColor=vec4(max(c,0.),1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`;
// the window pane seen from inside her room: her ceiling lamp, faint, mirrored in the glass. Nothing shows from the street
const PANE=`varying vec3 vP;uniform vec3 uOn,uCam,uG,uSkyL;void main(){vec3 d=vP-uCam;if(d.x>0.)discard;d=normalize(d);vec3 r=vec3(-d.x,d.y,d.z);float F=.045+.955*pow(1.-abs(d.x),5.),a=0.;for(int i=0;i<2;i++){vec3 o=uG+vec3(0.,.022,.016)*float(i)-vP;float t=dot(o,r),q=length(o-r*max(t,0.));a+=(1.-smoothstep(.098,.122,q)+.16*exp(-q*5.))*(i==0?1.:.45);}gl_FragColor=vec4(uOn*a*F*mix(1.25,.35,clamp(uSkyL.g*1.8,0.,1.)),1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`;
const SKY=`varying vec3 vD;uniform float uStars;${COMMON}
void main(){vec3 r=normalize(vD);vec3 k=skyc(r);
if(uStars>.01&&r.y>.02){vec3 q=abs(r);vec2 u=q.y>q.x&&q.y>q.z?r.xz/r.y:q.x>q.z?r.yz/r.x+3.:r.xy/r.z+7.;for(int j=0;j<2;j++){float s=j==0?46.:95.;vec2 g=u*s,i=floor(g),f=fract(g)-.5;float h=h21(i+float(j)*17.);vec2 o=vec2(h21(i+3.1),h21(i+9.7))-.5;float m=smoothstep(.972,1.,h);float d=length(f-o*.7);k+=mix(vec3(1.,.86,.70),vec3(.75,.86,1.),h21(i+5.))*m*m*exp(-d*d*(j==0?150.:90.))*uStars*smoothstep(.02,.35,r.y)*(j==0?.95:.45);}}
float cl=vn(r.xz/(r.y+.16)*1.9+vec2(uTime*.002,0.))*.6+vn(r.xz/(r.y+.16)*4.7)*.4;k=mix(k,uHor*.8+uSunC*.05,smoothstep(.62,.95,cl)*.30*(1.-uStars)*smoothstep(.0,.2,r.y));
k+=(h21(gl_FragCoord.xy+fract(uTime)*61.)-.5)*.004;gl_FragColor=vec4(max(k,0.),1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`;
export async function loadCanal(scene,{renderer=null,lights=true,base=HERE,onPart=null}={}){
 const root=new THREE.Group();root.name='canal_root';const draco=new DRACOLoader();draco.setDecoderPath(new URL('/mall/vendor/draco/',location.href).href);draco.setDecoderConfig({type:'wasm'});const G=new GLTFLoader();G.setDRACOLoader(draco);
 const again=async f=>{for(let i=0;;i++)try{return await f();}catch(e){if(i>4)throw e;await new Promise(r=>setTimeout(r,400*2**i));}},json=n=>again(()=>fetch(base+n).then(r=>{if(!r.ok)throw new Error(n+' '+r.status);return r.json();})),TL=new THREE.TextureLoader();
 const tex=(n,srgb=true,rep=true)=>{const t=new THREE.Texture();again(()=>TL.loadAsync(base+n+'.webp')).then(q=>{t.image=q.image;t.needsUpdate=true;}).catch(()=>console.warn('Canal Street: no picture',n));t.flipY=false;t.colorSpace=srgb?THREE.SRGBColorSpace:THREE.NoColorSpace;if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=6;return t;};
 const[J,PR]=await Promise.all([json('canal.json'),json('light.json').catch(()=>null)]);const parts=Object.keys(LAY),glb=await Promise.all(parts.map(n=>again(()=>G.loadAsync(base+n+'.glb')).then(g=>(onPart?.('Canal Street'),g.scene)).catch(e=>{if(n==='canal')throw e;console.warn('Canal Street: missing part',n);return new THREE.Group();})));
 const v3=a=>new THREE.Vector3(a[0],a[2],-a[1]),A=J.lamps.find(l=>l[0]==='A'),Bs=J.lamps.filter(l=>l[0]==='B'&&l[4]>300).map(l=>v3(l.slice(1))),AK=A[4]/39.478;      // a lamp of w watts gives w/(4*pi^2)/d^2 in baked units
 const u={uLB:{value:[0,1,2,3].map(()=>new THREE.Vector4())},uHor:{value:new THREE.Color()},uZen:{value:new THREE.Color()},uSkyL:{value:new THREE.Color()},uSunC:{value:new THREE.Color()},uSunD:{value:v3(J.sun).normalize()},uCA:{value:new THREE.Color(...CA)},uCB:{value:new THREE.Color(...CB)},uAP:{value:v3(A.slice(1))},uAK:{value:AK},uA:{value:1},uB:{value:1},uTime:{value:0},uWet:{value:1},uCam:{value:new THREE.Vector3()}};
 const col={sky:u.uSkyL,sun:u.uSunC,A:{value:new THREE.Color()},B:{value:new THREE.Color()},R:{value:new THREE.Color()},S:{value:new THREE.Color()},none:{value:new THREE.Color(0,0,0)}},inR={value:new THREE.Color()},inS={value:new THREE.Color()},dim={value:.55},litC={value:new THREE.Color()},st={A:1,R:1,S:1,Sw:1,t:21,B:1};
 // ---- light pictures: four greys go into one picture on the graphics chip
 const LM={},todo=[];
 for(const n of parts){const s=8,rt=new THREE.WebGLRenderTarget(s,s,{depthBuffer:false,generateMipmaps:false,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,type:THREE.UnsignedByteType});LM[n]=rt;todo.push([n,rt]);}
 const qs=new THREE.Scene(),qc=new THREE.OrthographicCamera(-1,1,1,-1,0,1),qm=new THREE.ShaderMaterial({uniforms:{a:{value:null},b:{value:null},c:{value:null},d:{value:null}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 v;uniform sampler2D a,b,c,d;void main(){gl_FragColor=vec4(texture2D(a,v).r,texture2D(b,v).r,texture2D(c,v).r,texture2D(d,v).r);}',depthTest:false,depthWrite:false,blending:THREE.NoBlending});qs.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),qm));qs.children[0].frustumCulled=false;
 const black=new THREE.DataTexture(new Uint8Array([0,0,0,255]),1,1);black.needsUpdate=true;const flat=w=>{const g=Math.round(255*Math.sqrt({sky:.35,sun:.25,A:.02,B:.03,R:.14,S:.10}[w]??0)),t=new THREE.DataTexture(new Uint8Array([g,g,g,255]),1,1);t.needsUpdate=true;return t;};const wait=[];
 const mix4=(R,n,rt,T)=>{const w=Math.max(...T.map(t=>t.image?.width||1));if(rt.width!==w)rt.setSize(w,w);const o=R.getRenderTarget(),tm=R.toneMapping,ac=R.autoClear;R.toneMapping=THREE.NoToneMapping;R.autoClear=true;'abcd'.split('').forEach((k,i)=>{qm.uniforms[k].value=T[i]||black;});R.setRenderTarget(rt);R.render(qs,qc);R.setRenderTarget(o);R.toneMapping=tm;R.autoClear=ac;T.forEach(t=>t.dispose());};
 // every part starts with a plain light, so nothing is ever drawn black while its light pictures are on their way. A picture that is slow or fails is asked for again, and goes in when it comes
 const put=(n,rt,T)=>{if(renderer)mix4(renderer,n,rt,T);else wait.push([n,rt,T]);},one=(n,w)=>TL.loadAsync(base+n+'_'+w+'.webp').then(t=>{t.flipY=false;t.colorSpace=THREE.NoColorSpace;t.generateMipmaps=false;t.minFilter=THREE.LinearFilter;return t;}),late=[];
 for(const[n,rt]of todo)put(n,rt,LAY[n].map(flat));
 await Promise.all(todo.map(async([n,rt])=>{const all=Promise.all(LAY[n].map(w=>again(()=>one(n,w)).catch(()=>null))),got=await Promise.race([all,new Promise(r=>setTimeout(r,25000,0))]),use=T=>put(n,rt,T.map((t,i)=>t||flat(LAY[n][i])));if(got&&got.every(Boolean))return use(got);console.warn('Canal Street: light pictures late or missing for',n,'- a plain light until they come');
  late.push((async()=>{let T=got||await all;for(let i=0;i<8&&!T.every(Boolean);i++){await new Promise(r=>setTimeout(r,5000));T=await Promise.all(T.map((t,j)=>t||one(n,LAY[n][j]).catch(()=>null)));}if(T.some(Boolean))use(T);})());}));
 // ---- surfaces
 const TX={};for(const n of['brick','ashlar','asphalt','walk','floor','paper','grass'])TX[n]=tex(n);TX.more=TX.flora=TX.ghost=tex('more',true,false);TX.art=TX.pane=TX.lit=tex('art',true,false);TX.cal_shop=tex('cal_shop',true,false);TX.cal_room=tex('cal_room',true,false);const TN={};for(const n in NRM)TN[n]=tex(n+'_n',false);
 const seam={k:{value:0},w:{value:-36.5},g:{value:[0,1,2,3].map(()=>new THREE.Vector3(1,1,1))}};
 const MATS={},glowU={A:{value:new THREE.Color()},B:{value:new THREE.Color()},R:{value:new THREE.Color()},S:{value:new THREE.Color()}};
 const make=(part,m)=>{const key=part+m;if(MATS[key])return MATS[key];const ind=part==='room'||part==='shop',L=LAY[part],D={PART:part==='canal'||part==='near'?0:1,LA:'b'};let M;
  if(m.startsWith('glow'))M=new THREE.ShaderMaterial({uniforms:{...u,uOn:glowU[m[4]],uIn:part==='room'?inR:inS},defines:ind?{INDOOR:1,VC:1}:{VC:1},vertexShader:VS,fragmentShader:BOWL,side:THREE.DoubleSide});
  else if(m==='ghost')M=new THREE.ShaderMaterial({uniforms:{map:{value:TX.more}},vertexShader:'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform sampler2D map;varying vec2 vU;void main(){gl_FragColor=vec4(texture2D(map,vU).rgb*vec3(.75,1.7,2.),1.);}',transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.DstColorFactor,blendDst:THREE.OneFactor});      // old paint on brick: it only makes the lit wall lighter
  else if(m==='lit')M=new THREE.MeshBasicMaterial({map:TX.art}),M.color=litC.value;
  else if(m==='glass'){M=new THREE.ShaderMaterial({uniforms:{...u,uIn:part==='room'?inR:inS},defines:ind?{INDOOR:1}:{},vertexShader:VS,fragmentShader:GLASS,transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor});}
  else{if(TX[m])D.MAP=1;if(TN[m])D.NM=1;if(m!=='cal_shop'&&m!=='cal_room')D.VC=1;if(ind)D.INDOOR=1;if(m==='pane')D.PANE=1;if(m==='asphalt'||m==='walk'){D.GROUND=1;if(m==='asphalt')D.ROAD=1;}if(part==='town'&&(m==='walk'||m==='asphalt'||m==='vc'||m==='grass'))D.SEAM=1;if(part==='back')D.FAR=1;if(m==='flora')D.FLORA=1;if(m==='land')D.LAND=1;if(m==='flora'||m==='land'||m==='vn')D.NOLM=1;
   const c=i=>{const w=L[i];return w?col[w]:col.none;};
   M=new THREE.ShaderMaterial({uniforms:{...u,uLM:{value:LM[part].texture},...(D.SEAM?{uSk:seam.k,uSg:seam.g,uSw:seam.w}:{}),uL0:c(0),uL1:c(1),uL2:c(2),uL3:c(3),map:{value:TX[m]||null},nmap:{value:TN[m]||null},uRo:{value:ROUGH[m]??.6},uNk:{value:NRM[m]??0},uDim:dim,uIn:part==='room'?inR:inS},defines:D,vertexShader:VS,fragmentShader:'uniform float uAK;uniform vec3 uIn;'+FS,side:THREE.DoubleSide,...(m==='flora'?{transparent:true,depthWrite:false}:{})});}
  M.name=key;return MATS[key]=M;};
 const N={},part={};parts.forEach((n,i)=>{const g=glb[i],grp=new THREE.Group();grp.name='canal_'+n;part[n]=grp;for(const c of[...g.children]){grp.add(c);N[c.name]=c;c.traverse(o=>{if(o.isMesh){o.material=make(n,o.material.name.split('.')[0]);o.layers.enable(0);if(o.material.transparent)o.renderOrder=/^back/.test(o.material.name)?-2:4;}});}root.add(grp);});
 // ---- sky, stars
 const sky=new THREE.Mesh(new THREE.SphereGeometry(1,24,16),new THREE.ShaderMaterial({uniforms:{...u,uStars:{value:1}},vertexShader:'varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position=vec4(p.xy,p.w*.999999,p.w);}',fragmentShader:SKY,side:THREE.BackSide,depthWrite:false}));sky.frustumCulled=false;sky.renderOrder=3;sky.name='canal_sky';root.add(sky);
 sky.onBeforeRender=(R,s,cam)=>{if(wait.length){const w=wait.splice(0);for(const[n,rt,T]of w)mix4(R,n,rt,T);}};
 for(const k in MATS){const m=MATS[k];if(m.uniforms)m.uniformsNeedUpdate=true;}root.traverse(o=>{if(o.isMesh&&o.material.isShaderMaterial&&o!==sky){o.onBeforeRender=(R,s,cam)=>{const p=cam.matrixWorld.elements;u.uCam.value.set(p[12],p[13],p[14]);};}});
 // ---- her window glass
 {const R=J.lamps.filter(l=>l[0]==='R'),g=R.sort((a,b)=>Math.hypot(a[1]+58.75,a[2]-.1)-Math.hypot(b[1]+58.75,b[2]-.1))[0],m=new THREE.Mesh(new THREE.PlaneGeometry(1.76,1.42).rotateY(Math.PI/2),new THREE.ShaderMaterial({uniforms:{uOn:glowU.R,uCam:u.uCam,uSkyL:u.uSkyL,uG:{value:v3([g[1],g[2],g[3]+.22])}},vertexShader:'varying vec3 vP;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',fragmentShader:PANE,transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending}));m.position.set(-61.40,4.05,0);m.scale.set(1,1,1);m.name='canal_pane';m.renderOrder=5;root.add(m);}
 // ---- a soft glow round each lamp
 const gp=[v3(A.slice(1)),...Bs],gg=new THREE.BufferGeometry();gg.setAttribute('position',new THREE.Float32BufferAttribute(gp.flatMap(p=>[p.x,p.y,p.z]),3));gg.setAttribute('k',new THREE.Float32BufferAttribute(gp.map((p,i)=>i?0:1),1));const halo=new THREE.Points(gg,new THREE.ShaderMaterial({uniforms:{...u,uH:{value:844}},vertexShader:'attribute float k;varying float vK;uniform float uA,uB,uH;void main(){vK=k>.5?uA:uB;vec4 p=modelViewMatrix*vec4(position,1.);p.xyz*=1.-.5/length(p.xyz);gl_Position=projectionMatrix*p;gl_PointSize=min(uH*projectionMatrix[1][1]*1.15/-p.z,uH*.6);}',fragmentShader:'varying float vK;uniform vec3 uCB;void main(){float d=length(gl_PointCoord-.5)*2.;float a=pow(max(1.-d,0.),3.2);gl_FragColor=vec4(uCB*a*vK*.17,1.);\n#include <colorspace_fragment>\n}',transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));halo.frustumCulled=false;halo.renderOrder=6;halo.name='canal_halo';halo.onBeforeRender=R=>{const t=R.getRenderTarget();halo.material.uniforms.uH.value=(t?t.height:R.domElement.height)*.5;};root.add(halo);
 // ---- real lights, only for people and loose things: the street itself carries baked light and ignores them
 const pl=c=>{const l=new THREE.PointLight(new THREE.Color(...c),0,0,2);l.layers.enable(1);root.add(l);return l;},LA=pl(CA),LB=pl(CB),LR=pl(CR),LS=pl(CS),HE=new THREE.HemisphereLight(0xffffff,0xffffff,1),SU=new THREE.DirectionalLight(0xffffff,0);HE.layers.enable(1);SU.layers.enable(1);LA.position.copy(u.uAP.value);LR.distance=7;LS.distance=8;LA.distance=26;root.add(HE,SU,SU.target);
 {const r=J.lamps.filter(l=>l[0]==='R'&&l[3]>4).sort((a,b)=>Math.abs(a[1]+58.75)-Math.abs(b[1]+58.75))[0],s=J.lamps.filter(l=>l[0]==='S');LR.position.copy(v3(r.slice(1)));LS.position.copy(v3(s[1].slice(1)));}
 // lamp out: the far lamp's light comes in low along the sidewalk, under the barber's sign, and stops below the chin: a coat, never a face
 const SP=new THREE.SpotLight(new THREE.Color(...CB),0,0,.21,.07,0);{const d=J.spots.door,cut=d.z+1.48;SP.position.copy(v3([d.x+.48,d.y+14,cut]));SP.target.position.copy(v3([d.x,d.y,cut-14*Math.tan(.21)]));SP.layers.enable(1);root.add(SP,SP.target);}
 if(!lights)for(const l of[LA,LB,LR,LS,HE,SU,SP])l.visible=false;
 // ---- soft shadows under people: call stand([[x,y,z],...]) every picture
 const SH=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),new THREE.ShaderMaterial({vertexShader:'varying vec2 v;varying float vK;void main(){v=uv*2.-1.;vK=instanceMatrix[3][3];mat4 m=instanceMatrix;m[3][3]=1.;gl_Position=projectionMatrix*viewMatrix*m*vec4(position,1.);}',fragmentShader:'varying vec2 v;varying float vK;void main(){float d=length(v);gl_FragColor=vec4(0.,0.,0.,vK*pow(max(1.-d,0.),1.4));}',transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),24);SH.frustumCulled=false;SH.renderOrder=1;SH.count=0;SH.name='canal_shadows';root.add(SH);const sm4=new THREE.Matrix4(),sq=new THREE.Quaternion(),sv=new THREE.Vector3(),ss=new THREE.Vector3(),up=new THREE.Vector3(0,1,0);
 function stand(L){let n=0;const add=(x,y,z,a,l,w,k)=>{if(n>=24)return;sm4.compose(sv.set(x,z+.012,-y),sq.setFromAxisAngle(up,a),ss.set(l,1,w));sm4.elements[15]=k;SH.setMatrixAt(n++,sm4);};const day=1-sky_();for(const[x,y,z]of L){add(x,y,z,0,.80,.80,.62);let src=null;const ax=u.uAP.value.x,ay=-u.uAP.value.z,d=Math.hypot(x-ax,y-ay);if(u.uA.value>.1&&d<9&&d>.3)src=[(x-ax)/d,(y-ay)/d,d/(u.uAP.value.y-z)*1.75,.62];else if(day>.5&&u.uSunC.value.r>.3){const s=u.uSunD.value,h=Math.hypot(s.x,s.z);src=null;}if(src){const l=Math.min(src[2],3)+.35;add(x+src[0]*l*.42,y+src[1]*l*.42,z,Math.atan2(src[1],src[0]),l*1.25,.72,src[3]);}}SH.count=n;SH.instanceMatrix.needsUpdate=true;}
 const sky_=()=>sky.material.uniforms.uStars.value;
 // ---- what a person at a place should get
 const P=PR?PR.p.map((p,i)=>({p,v:PR.v[i]})):[];
 const six=(x,y,z)=>{if(!P.length)return null;const L=[];for(const q of P){const d=(q.p[0]-x)**2+(q.p[1]-y)**2+((q.p[2]-z)*2.2)**2;L.push([d,q]);}L.sort((a,b)=>a[0]-b[0]);const o=Array.from({length:6},()=>new Array(6).fill(0));let W=0;for(const[d,q]of L.slice(0,4)){const w=1/(d+.02)**1.5;W+=w;for(let i=0;i<6;i++)for(let j=0;j<6;j++)o[i][j]+=q.v[i][j]*w;}return o.map(a=>a.map(b=>b/W));};
 const lightAt=(x,y,z,k=st.A)=>{const s=six(x,y,z),D=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]],cs=[u.uSkyL.value,u.uSunC.value,new THREE.Color(...CA).multiplyScalar(k),new THREE.Color(...CB).multiplyScalar(st.B),new THREE.Color(...CR).multiplyScalar(st.R),new THREE.Color(...CS).multiplyScalar(st.S)];const sides=(s||D.map(()=>[.5,0,.2,0,0,0])).map(v=>{const c=[0,0,0];v.forEach((b,j)=>{c[0]+=cs[j].r*b;c[1]+=cs[j].g*b;c[2]+=cs[j].b*b;});return c;});let d=[0,0,0],mx=[0,0,0],fill=[1e9,1e9,1e9],lum=c=>c[0]*.3+c[1]*.55+c[2]*.15;D.forEach((a,i)=>{const l=lum(sides[i]);for(let j=0;j<3;j++)d[j]+=a[j]*l;if(l>lum(mx))mx=sides[i];if(l<lum(fill))fill=sides[i];});const n=Math.hypot(...d)||1,h=Math.max(...mx)||1;return{color:mx.map(v=>v/h),strength:h*Math.PI,dir:d.map(v=>v/n),fill:fill.slice(),fillStrength:Math.max(...fill)*Math.PI,sides};};
 // ---- time of day
 function match(t){if(t<15)t+=24;seam.w.value=lerp(-36.5,-47,sm(29.4,30.6,t));let i=0;while(i<SEAM.length-2&&SEAM[i+1][0]<t)i++;const a=SEAM[i],b=SEAM[i+1]||a,k=clamp((t-a[0])/((b[0]-a[0])||1),0,1);seam.g.value.forEach((v,j)=>v.set(...[0,1,2].map(c=>lerp(a[j+1][c],b[j+1][c],k))));}
 function setDay(t){if(t<=1)t=t<=.5?lerp(21,30.5,t*2):lerp(30.5,32.7,t*2-1);t=((t%24)+24)%24;st.t=t;let i=0;while(i<DAY.length-2&&DAY[i+1][0]<t)i++;const a=DAY[i],b=DAY[i+1],k=clamp((t-a[0])/(b[0]-a[0]),0,1),m=(j,c)=>c.setRGB(lerp(a[j][0],b[j][0],k),lerp(a[j][1],b[j][1],k),lerp(a[j][2],b[j][2],k));m(1,u.uSkyL.value);m(2,u.uSunC.value);m(3,u.uHor.value);m(4,u.uZen.value);st.B=lerp(a[5],b[5],k);sky.material.uniforms.uStars.value=1-sm(5.4,6.4,t)*(1-sm(17.6,19.2,t));u.uWet.value=lerp(1,.55,sm(6,8,t)*(1-sm(17,19,t)));match(t);paint();}
 function paint(){const day=1-sky.material.uniforms.uStars.value,lampOn=st.B>.02?st.B:0,rm=st.R*(st.A<.02&&day<.5?.07:lerp(1,.40,st.win||0));u.uA.value=st.A*Math.min(1,lampOn*1.2);u.uB.value=lampOn;const set=(c,a,k)=>c.setRGB(a[0]*k,a[1]*k,a[2]*k);set(col.A.value,CA,4*u.uA.value);set(col.B.value,CB,4*lampOn);set(col.R.value,CR,4*rm);set(col.S.value,CS,4*st.S*st.Sw);u.uCA.value.setRGB(...CA);
  glowU.A.value.setRGB(...(u.uA.value>.02?[7*u.uA.value,5.2*u.uA.value,3.1*u.uA.value]:[0,0,0]));glowU.B.value.setRGB(...(lampOn?[7*lampOn,5.2*lampOn,3.1*lampOn]:[0,0,0]));set(glowU.R.value,[1.35,.95,.52],.03+rm);set(glowU.S.value,[1.5,1.24,.86],.03+st.S*st.Sw);
  set(litC.value,[.62,.46,.26],lerp(1,.22,day));dim.value=.5;set(inR.value,[.30,.19,.10],rm);inR.value.r+=u.uSkyL.value.r*.10;inR.value.g+=u.uSkyL.value.g*.10;inR.value.b+=u.uSkyL.value.b*.10;set(inS.value,[.50,.40,.27],st.S*st.Sw);inS.value.r+=u.uSkyL.value.r*.10;inS.value.g+=u.uSkyL.value.g*.10;inS.value.b+=u.uSkyL.value.b*.10;
  const I=AK*Math.PI;LA.intensity=I*u.uA.value;LB.intensity=I*lampOn;SP.intensity=.60*(1-st.A)*lampOn*(1-day);LR.intensity=5*rm;LS.intensity=9*st.S*st.Sw;SU.color.copy(u.uSunC.value);SU.intensity=Math.PI*.9;SU.position.copy(u.uSunD.value).multiplyScalar(50).add(SU.target.position);const moon=lerp(.08,1,day);HE.color.copy(u.uSkyL.value).multiplyScalar(.62*moon);HE.groundColor.copy(u.uSkyL.value).multiplyScalar(lerp(.52,.20,day)*moon);const b=lerp(.0075,.012,day)*lampOn;HE.color.r+=CB[0]*b;HE.color.g+=CB[1]*b;HE.color.b+=CB[2]*b;HE.groundColor.r+=CB[0]*b*.8+u.uSunC.value.r*.10;HE.groundColor.g+=CB[1]*b*.8+u.uSunC.value.g*.10;HE.groundColor.b+=CB[2]*b*.8+u.uSunC.value.b*.10;HE.intensity=Math.PI;}
 function setLamp(k){st.A=clamp(+k,0,1);paint();}
 // ---- walking
 const F=J.floor,ground=(x,y,z=0)=>{let b=null,bd=1e9;for(const f of F)if(x>=f[0]&&x<=f[1]&&y>=f[2]&&y<=f[3]){const h=f[4]+(f[5]-f[4])*(y-f[2])/(f[3]-f[2]),d=Math.abs(h-z)+(h>z+.7?9:0);if(d<bd-1e-4||(Math.abs(d-bd)<1e-4&&h>b)){bd=d;b=h;}}if(z>.2&&z<3.4&&x>-62.6&&x<-54&&y>-7&&y<4&&(b===null||b<z-.6))return Math.min(z,2.7);return b;};
 const doors={shop:{n:'door_shop',at:[-78.6,-20],sg:1,a:0,lock:false,box:[-78.72,-78.5,-20.48,-19.52]},street:{n:'door_street',at:[-61.4,-6],sg:-1,a:0,lock:false,box:[-61.5,-61.28,-6.55,-5.45]},room:{n:'door_room',at:[-56.45,1.2],sg:-1,a:0,lock:false,box:[-56.5,-56.35,.75,1.65]}};
 const UP=[[-56.35,-55.15,-6.6,2.2],[-61.13,-56.5,-3,3],[-57,-55.9,.75,1.65,1]],HOUSE=S_=>S_[0]>-61.29&&S_[1]<-56.6&&S_[2]>-3.01&&S_[3]<3.01;     // stairs and landing, her room, her door
 const S=J.solid,blocked=(x,y,r=.28,z)=>{if(z>-.5&&x>-63&&x<-53&&y>-9&&y<5)return above(x,y,r,z);let px=0,py=0;const hit=b=>{const X=x+px,Y=y+py,cx=clamp(X,b[0],b[1]),cy=clamp(Y,b[2],b[3]),dx=X-cx,dy=Y-cy,d=dx*dx+dy*dy;if(d>=r*r)return;if(d>1e-9){const l=Math.sqrt(d),k=(r-l)/l;px+=dx*k;py+=dy*k;}else{const q=[X-b[0],b[1]-X,Y-b[2],b[3]-Y],i=q.indexOf(Math.min(...q));if(i===0)px-=q[0]+r;else if(i===1)px+=q[1]+r;else if(i===2)py-=q[2]+r;else py+=q[3]+r;}};for(const b of S)hit(b);for(const k in doors)if(doors[k].a<.55)hit(doors[k].box);if(y+py>14.6)py=14.6-y;if(x+px<-94)px=-94-x;return px||py?[px,py]:null;};
 function above(x,y,r,z){let X=x,Y=y;const B=S.filter(HOUSE);for(let k=0;k<3;k++){for(const b of[...B,...(doors.room.a<.55?[doors.room.box]:[])]){const cx=clamp(X,b[0],b[1]),cy=clamp(Y,b[2],b[3]),dx=X-cx,dy=Y-cy,d=Math.hypot(dx,dy);if(d>=r)continue;if(d>1e-5){X=cx+dx/d*r;Y=cy+dy/d*r;}else{const q=[X-b[0],b[1]-X,Y-b[2],b[3]-Y],i=q.indexOf(Math.min(...q));if(i===0)X=b[0]-r;else if(i===1)X=b[1]+r;else if(i===2)Y=b[2]-r;else Y=b[3]+r;}}
  let bd=1e9,bx=X,by=Y;for(const u of UP){const e=Math.min(r,(u[3]-u[2])/2-.02),ex=u[4]?0:e,qx=clamp(X,u[0]+ex,u[1]-ex),qy=clamp(Y,u[2]+e,u[3]-e),d=Math.hypot(qx-X,qy-Y);if(d<bd){bd=d;bx=qx;by=qy;}}X=bx;Y=by;if(bd<1e-6)break;}const px=X-x,py=Y-y;return Math.abs(px)+Math.abs(py)>1e-6?[px,py]:null;}
 // ---- each picture
 const tmp=[];let T=0;function update(dt,p){T+=dt;u.uTime.value=T;if(!root.visible||!p)return;const[x,y,z]=Array.isArray(p)?p:[p.x,p.y,p.z];
  for(const k in doors){const d=doors[k],o=N[d.n],near=!d.lock&&Math.hypot(x-d.at[0],y-d.at[1])<1.75&&(k==='room'?z>1.4:z<1.4),eve=k==='street'&&!d.lock&&sky.material.uniforms.uStars.value>.5&&(st.A>.02||d.a>.5),t=near||eve?1:0;d.a+=clamp(t-d.a,-dt*1.5,dt*2.1);const e=d.a*d.a*(3-2*d.a);if(o)o.rotation.y=d.sg*e*(k==='room'?1.75:1.62);}
  const inShop=x<-78.4&&y>-24.2&&y<-15.8,nearShop=Math.hypot(x+80,y+20)<3.4||inShop,w=st.auto===false?st.Sw:clamp(st.Sw+(nearShop?dt*1.6:-dt*.9),st.floor??.0,1);if(w!==st.Sw){st.Sw=w;paint();}
  const wn=z>1.4&&Math.hypot(x+61,y-.2)<1.1?1:0,w2=clamp((st.win||0)+(wn?dt:-dt),0,1);if(w2!==(st.win||0)){st.win=w2;paint();}
  lamps(x,y);}
 function lamps(x,y){const c=Bs.map(b=>[(b.x-x)**2+(b.z+y)**2,b]).sort((a,b)=>a[0]-b[0]);for(let i=0;i<4;i++){const q=c[Math.min(i,c.length-1)][1],n=c[4]?c[4][0]:1e9,k=clamp((n-c[i][0])/(n*.35+1),0,1);u.uLB.value[i].set(q.x,q.y,q.z,k);}LB.position.copy(c[0][1]);}
 const spots=J.spots;for(const k in spots){const s=spots[k];if(s.look&&k!=='window'){s.stand=[s.x,s.y,s.z];[s.x,s.y,s.z]=s.look;}}
 spots.window.floor=spots.window.z;spots.window.z=spots.window.eye;spots.window.stand=[spots.window.x,spots.window.y,spots.window.floor];spots.shopDoor={x:-78.5,y:-20,z:-.96,h:Math.PI,stand:[-77.2,-20,-.96]};spots.door.light=k=>lightAt(spots.door.x,spots.door.y,.35,k);
 for(const k in spots)if(!spots[k].light)spots[k].light=q=>lightAt(spots[k].x,spots[k].y,(spots[k].stand?.[2]??spots[k].z)+1.3,q);
 st.Sw=0;setDay(21);lamps(-63,-20);scene.add(root);
 return{root,sky,nodes:N,parts:part,spots,ground,blocked,setLamp,setDay,update,lightAt,stand,lights:{A:LA,B:LB,R:LR,S:LS,hemi:HE,sun:SU,coat:SP},doors,uniforms:u,state:st,
  show(on){root.visible=!!on;const land=on==='land';for(const p in part)if(p!=='back')part[p].visible=!land;SH.visible=!land;},setRoom(k){st.R=k;paint();},setShop(k){st.auto=false;st.Sw=k;paint();},autoShop(){st.auto=true;},lockDoor(n,b=true){if(doors[n])doors[n].lock=b;},openDoor(n,a=1){if(doors[n]){doors[n].a=a;const o=N[doors[n].n];if(o)o.rotation.y=doors[n].sg*a*1.62;}},wet(k){u.uWet.value=k;},front(on){if(N.south)N.south.visible=!on;seam.k.value=on?1:0;},seam};}
