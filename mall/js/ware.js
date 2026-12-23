// The warehouse behind the crew doors, and the back lot behind that. It is only fetched when somebody walks toward it, and let go of when they have left.
// The shapes and their light come from build/mall_ware.py (ware.glb, back.glb); the floor paint, the ribbed steel, the words and the bulbs are drawn here.
import {THREE,A,U,tex,big,gltf,sm,clamp,again,pictures,material} from './stage.js';
import * as O from './outside.js';
const TAIL='\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n',D2=Math.PI/180;
const VERT='#ifndef USE_UV1\nattribute vec2 uv1;\n#endif\nvarying vec3 vW,vN;varying vec2 vU,vL;varying vec4 vC;void main(){vU=uv;vL=uv1;vC=color;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}';
// ---- what every surface in here knows: its light, where the lamps and the roof windows are
const HEAD=`
 varying vec3 vW,vN;varying vec2 vU,vL;varying vec4 vC;uniform vec3 uSky,uSun,uLamp;uniform float uNight,uTime;uniform sampler2D uLM;uniform vec2 uF;
 float h21(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
 float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
 vec2 loc(vec2 p){return vec2(p.x*uF.x+p.y*uF.y,-p.x*uF.y+p.y*uF.x);}
 vec3 lmap(){vec3 q=texture2D(uLM,vL).rgb;q*=q;q.b*=4.;return q;}
 vec3 irr(vec3 l){return uSky*l.r*1.25+uSun*l.g+uLamp*l.b;}
 #define SKYL (uSky*1.25+uSun*.42)
 float bx(float a,float b,float x,float w){return smoothstep(a-w,a+w,x)-smoothstep(b-w,b+w,x);}
 // look up from here: lamps hang in rows, daylight comes through long windows in the roof. b = how blurred
 vec3 upAt(vec3 p,vec3 r,float b){if(r.y<.02)return vec3(0.);vec2 q=loc(vec2(p.x,-p.z)),d=loc(vec2(r.x,-r.z))/r.y;float t=length(d)+1.;
  vec2 a=q+d*(7.68-p.y);vec2 k=vec2(clamp(floor(a.x/8.+.5),-2.,2.)*8.,43.3+7.32*clamp(floor((a.y-43.3)/7.32+.5),0.,5.));float w=.21+b*t*(7.68-p.y),e=length(a-k);
  vec3 c=uLamp*11.*(.044/(w*w))*exp(-e*e/(w*w)*1.3)*step(p.y,7.5);
  a=q+d*(9.9-p.y);w=.05+b*t*(9.9-p.y);float x=abs(a.x+1.25),y=mod(a.y-39.6,7.3333);return c+SKYL*(bx(4.4,6.,x,w)+bx(13.4,15.,x,w))*bx(1.3,6.03,y,w)*bx(39.6,83.6,a.y,.2);}
 vec3 roomAt(vec3 r,vec3 li){float L=dot(li,vec3(.3,.5,.2));vec3 w=mix(li,vec3(L),.5)*vec3(.50,.47,.42);return mix(mix(w,li*.26,smoothstep(.0,-.5,r.y)),L*vec3(.34,.33,.31),smoothstep(.1,.8,r.y));}
`;
const FLOOR=`
 uniform sampler2D tC,tT;uniform vec3 uD[6];uniform vec4 uT[6];uniform vec4 uB[7];
 float ln(float d,float h,float w){w=max(w,.004);return clamp((h-abs(d))/w+.5,0.,1.)*min(1.,2.*h/w);}
 float edge(vec2 p,vec2 c,vec2 h,float t,vec2 w){/* four corner angles of a free place */vec2 d=abs(p-c)-h;float in_=max(d.x,d.y);if(in_>.1||in_<-1.)return 0.;float near=step(-.62,d.x)*step(-.62,d.y);return near*max(ln(d.x,t,w.x)*step(d.y,t),ln(d.y,t,w.y)*step(d.x,t));}
 void main(){vec2 q=loc(vec2(vW.x,-vW.z));vec3 V=normalize(cameraPosition-vW);float dist=distance(cameraPosition,vW);vec2 w=fwidth(q);vec3 l=lmap(),li=irr(l);
  vec2 r2=mat2(.8,.6,-.6,.8)*q;float n1=vn(q*.55),n2=vn(r2*2.3+3.),n3=vn(r2*11.),n4=vn(q*47.),n=n1*.45+n2*.32+n3*.23;
  vec3 a=texture2D(tC,q/3.4).rgb,b=texture2D(tC,r2/5.1+.37).rgb;vec3 al=mix(a,b,smoothstep(.35,.65,vn(q*.23)))*vec3(3.55,3.25,3.0)*.96;al=mix(al,vec3(dot(al,vec3(.33))),.35)*(.84+.32*n);
  // the slab: saw cuts every so often, stains, paths polished by feet and wheels
  vec2 g=(abs(fract(q/vec2(4.0,3.66)+vec2(.5,.18))-.5)-.5)*vec2(4.,3.66);float jt=max(ln(g.x,.005,w.x),ln(g.y,.005,w.y)),jw=max(exp(-abs(g.x)*26.),exp(-abs(g.y)*26.));al*=1.-.22*jw*(.4+.6*n2);
  float stain=smoothstep(.62,.82,vn(q*.8+9.)*.7+n3*.3);al*=1.-.26*stain;
  float X=abs(q.x),s=q.x>0.?1.:-1.,aisle=smoothstep(2.6,2.2,X),v=X-2.5,row=clamp(floor((q.y-39.7)/14.6),0.,2.),u=-(q.y-39.7-14.6*(row+.5))*s;int id=int(row)+(s>0.?0:3);vec3 dc=uD[id];
  float way=max(aisle,bx(4.75,5.65,v,.35)*step(abs(u),6.3));float gloss=mix(.55,1.,way)*(1.-.45*stain)*(.86+.22*n1);
  // wheels: long dark pairs down the aisle, scuffs where they turn
  float tm=0.;for(int i=0;i<3;i++){float f=float(i),c=-1.45+f*1.35+(vn(vec2(q.y*.09,f*7.))-.5)*1.5;for(int j=0;j<2;j++){float d=q.x-c-(float(j)-.5)*.62;tm=max(tm,exp(-d*d*420.)*smoothstep(.46,.80,vn(vec2(q.y*.22+f*13.,f*5.+float(j)*.3)))*(.5+.5*n3));}}
  for(int i=0;i<2;i++){vec2 c=vec2(2.5+2.65,i==0?4.3+2.4:-4.3-2.4);float d=abs(length(vec2(X,u)-c)-2.4-(vn(vec2(q.y*.7,row+3.))-.5)*.3)-.28;tm=max(tm,exp(-d*d*380.)*smoothstep(.4,.75,vn(q*1.1+row*3.))*step(X,c.x)*step(abs(u),abs(c.y))*.8);}
  al*=1.-.60*clamp(tm,0.,1.);
  // paint. worn = where it has come off again
  float worn=smoothstep(.20,.42,n*.8+.12*n4+.16*(1.-way)),cr=1.-jt;vec3 WH=vec3(.62,.60,.54),YE=vec3(.66,.42,.03);
  // a green way down the middle, with a pale edge
  float gw=bx(-.8,.8,q.x,max(w.x,.004)*.6)*bx(40.4,82.6,q.y,.02);al=mix(al,vec3(.043,.105,.076)*(.8+.4*n),gw*worn*.86);al=mix(al,WH,ln(abs(q.x)-.86,.035,w.x)*bx(40.4,82.6,q.y,.02)*worn*.85);
  al=mix(al,YE*(.8+.3*n),ln(X-2.38,.05,w.x)*bx(40.2,83.,q.y,.02)*worn*.92);
  if(X>2.5){float band=ln(v-.17,.11,w.x)*step(abs(u),7.12);al=mix(al,dc*(.62+.25*n),band*worn*.95);
   float pth=bx(4.78,5.62,v,w.x)*step(abs(u),6.25),pe=max(ln(v-4.78,.03,w.x),ln(v-5.62,.03,w.x))*step(abs(u),6.25);al=mix(al,dc*(.75+.35*n)+.012,pth*worn*.62);al=mix(al,WH,pe*worn*.8);
   float m=0.;if(s>0.){for(int i=0;i<5;i++)m=max(m,edge(vec2(u,v),uB[i].xy,uB[i].zw,.035,w));}else for(int i=5;i<7;i++)m=max(m,edge(vec2(u,v),uB[i].xy,uB[i].zw,.035,w));al=mix(al,YE,m*worn*.9);}
  // its name, stencilled on the floor where you turn in
  {vec4 T=uT[id];vec2 p=vec2(u/5.4,(v+1.02)/.58);if(abs(p.x)<.5&&abs(p.y)<.5&&X>1.){float k=texture2D(tT,vec2(T.x+(p.x+.5)*T.z,T.y-(.5-p.y)*T.w)).a;al=mix(al,WH,k*worn*.80);}}
  // black and yellow where the doors are
  float hz=max(bx(39.62,39.98,q.y,w.y)*step(X,3.2),bx(82.95,83.45,q.y,w.y)*step(X,2.9));if(hz>0.){float k=smoothstep(-.02,.02,abs(fract((q.x+q.y)/.36)-.5)-.25);al=mix(al,mix(vec3(.025),YE,k),hz*smoothstep(.12,.40,n*.8+.12*n4)*.92);}
  al*=mix(1.,.30,jt);
  vec3 N=normalize(vec3((n3-.5)*.012+(n2-.5)*.010,1.,(n4-.5)*.010+(n1-.5)*.008)),r=reflect(-V,N);r.y=abs(r.y);float nv=max(dot(N,V),0.),F=(.030+.62*pow(1.-nv,4.6))*gloss;
  // the lamps and the roof stand in the floor. A rack in between hides them
  vec2 d=loc(vec2(r.x,-r.z));float hide=0.;if(X>6.5){float yb=39.7+14.6*(d.y>0.?ceil((q.y-39.7)/14.6):floor((q.y-39.7)/14.6)),t=(yb-q.y)/(d.y+sign(d.y)*1e-4);hide=1.-smoothstep(3.2,4.4,r.y*t);}{float xb=d.x>0.?17.4:-19.9,t=(xb-q.x)/(d.x+sign(d.x)*1e-4);hide=max(hide,1.-smoothstep(4.2,5.6,r.y*t));}
  vec3 rf=mix(roomAt(r,li),li*vec3(.20,.17,.14),hide*.7)+upAt(vW,r,.045+.04*n2)*(1.-hide);
  // the open door at the far end lies on the floor as a long pale streak
  {float t=(83.6-q.y)/max(d.y,1e-3);vec2 h=vec2(q.x+d.x*t,r.y*t);float k=step(0.,d.y)*bx(-2.9,2.9,h.x,.10+.05*t)*smoothstep(5.6,5.0,h.y);rf=mix(rf,uSky*1.05+uSun*.22,k*.9);}
  gl_FragColor=vec4(al*li+min(rf,vec3(9.))*F,1.);`;
const WALL=`
 void main(){vec3 N=normalize(vN),V=normalize(cameraPosition-vW);if(dot(N,V)<0.)N=-N;vec3 l=lmap(),li=irr(l),al=vC.rgb;vec2 q=loc(vec2(vW.x,-vW.z)),nl=loc(vec2(N.x,-N.z));bool roof=abs(N.y)>.5;
  float c=roof?q.y:abs(nl.x)>.5?q.y:q.x,P=roof?.30:.25,x=fract(c/P),w=fwidth(c)/P,k=smoothstep(.55,.16,w);
  // a rib is a flat top, two slopes and a narrow valley
  float up=smoothstep(.10,.22,x)-smoothstep(.62,.74,x),sl=(bx(.10,.22,x,.02)-bx(.62,.74,x,.02));float sh=mix(1.,mix(.80,1.05,up)*(1.+sl*.16),k);al*=sh;
  if(!roof){float sc=step(.985,fract(vW.y/1.52))*0.;float scr=smoothstep(.030,.018,length(vec2((fract(c/P*.5)-.21)*P*2.,(fract((vW.y-.35)/1.4)-.5)*1.4)));al*=1.-.45*scr*k-.0*sc;al*=.93+.07*vn(vec2(c*.7,vW.y*.35))+.05*smoothstep(2.6,1.1,vW.y)*-vn(vec2(c*3.,1.));}
  vec3 r=reflect(-V,N);float F=.03+.25*pow(1.-max(dot(N,V),0.),5.);gl_FragColor=vec4(al*li+roomAt(r,li)*F*mix(.6,1.,up),1.);`;
const SOLID=`
 #ifdef PIC
 uniform sampler2D tM;
 #endif
 void main(){vec3 N=normalize(vN),V=normalize(cameraPosition-vW);if(!gl_FrontFacing)N=-N;if(dot(N,V)<0.)N=normalize(N-dot(N,V)*V*1.02);vec3 l=lmap(),li=irr(l),al=vC.rgb;float ro=ROUGH,me=0.;al*=GAIN;
 #ifdef PIC
  al*=texture2D(tM,vU).rgb;
 #else
  float f=vC.a;me=step(f,.4975);ro=clamp(me>.5?f*2.:(f-.5)*2.,.05,1.);
  if(me<.5&&vW.y<7.){float k=vn(vW.xz*3.+vW.y*4.)*.6+vn(vW.zx*13.+vW.y*17.)*.4;al*=.90+.18*k;}
 #endif
  vec3 r=reflect(-V,N);float nv=max(dot(N,V),0.),s=1.-ro;vec3 F=mix(vec3(.04),al,me)+(1.-mix(vec3(.04),al,me))*pow(1.-nv,5.)*s*s;vec3 rf=roomAt(r,li)*mix(.7,1.25,me);if(s>.3)rf+=min(upAt(vW,r,ro*ro*.42+.012),vec3(14.))*clamp(dot(li,vec3(.8)),.05,1.);
  gl_FragColor=vec4(al*li*(1.-me)+rf*F*mix(s,1.,me),1.);`;
const GLASS=`
 void main(){vec2 q=loc(vec2(vW.x,-vW.z));float n=vn(q*vec2(1.2,.5));vec3 c=SKYL*(.90+.14*n)*mix(1.,.17,uNight)+uLamp*.022;c*=1.-.10*smoothstep(.46,.5,abs(fract(q.y/.40)-.5));gl_FragColor=vec4(c,1.);`;
const LAMP='void main(){gl_FragColor=vec4(vec3(1.,.88,.70)*3.4,1.);';
// a lit office behind glass: blinds, a ceiling lamp, somebody's shelves
const OFFICE=`
 void main(){vec2 q=loc(vec2(vW.x,-vW.z));float y=(vW.y-5.75)/1.6,x=q.x/1.867;float bl=smoothstep(.40,.50,abs(fract(vW.y/.055)-.5)),up=step(.52+.30*step(.5,fract(floor(x+.02)*.37)),y);vec3 c=mix(vec3(1.05,.68,.34),vec3(1.15,.86,.55),y);float sh=step(y,.46)*step(.25,h21(vec2(floor(q.x*7.),floor(vW.y*3.2))));c*=mix(1.,.34,sh*step(.12,fract(q.x*7.)));c+=vec3(1.3,1.1,.8)*exp(-pow((y-.90)*16.,2.))*step(.2,fract(x*1.5));c=mix(c,vec3(.95,.74,.48)*(1.-.45*bl),up*.86);gl_FragColor=vec4(c*1.15,1.);`;
// ---- the back lot's ground: snow that has been walked on, and a path somebody keeps clear
const YARD=`
 uniform vec2 uF;uniform vec4 uS[12];uniform sampler2D tP,tPn;
 vec2 loc(vec2 p){return vec2(p.x*uF.x+p.y*uF.y,-p.x*uF.y+p.y*uF.x);}
 float seg(vec2 p,vec4 s,float r){vec2 d=s.zw-s.xy;return length(p-s.xy-d*clamp(dot(p-s.xy,d)/dot(d,d),0.,1.))-r;}
 void main(){vec2 P=vec2(vW.x,-vW.z),q=loc(P);vec3 V=normalize(cameraPosition-vW),N0=vec3(0.,1.,0.);float dist=distance(cameraPosition,vW);vec3 l=lmap();vec2 P2=mat2(.8,.6,-.6,.8)*P;float n1=vn(P*.9),n2=vn(P2*5.7+3.),n3=vn(P2.yx*27.),n=n1*.5+n2*.32+n3*.18;
  // how far from the cleared way: the loop, and a spur to every big thing
  vec2 h=abs(q-vec2(-10.,102.))-vec2(8.7-3.2);float ring=abs(length(max(h,0.))+min(max(h.x,h.y),0.)-3.2)-1.5,d=ring;for(int i=0;i<12;i++)d=min(d,seg(q,uS[i],i<2?2.6:1.15));d=max(d,83.4-q.y);
  float e=d+(n-.5)*.95+(vn(P2*2.1+7.)-.5)*.5,sn=smoothstep(-.10,.16,e),sl=smoothstep(-.62,-.02,e)*(1.-sn);
  vec3 a=texture2D(tA,P/2.5).rgb,a2=texture2D(tA,vec2(P.x*.71+P.y*.70,P.y*.71-P.x*.70)/3.7+.37).rgb;float g=mix(dot(a,vec3(.33)),dot(a2,vec3(.33)),smoothstep(.35,.65,vn(P*.42)));float salt=clamp(.44+.5*(n1-.5)+.2*n2,0.,1.);vec3 al=vec3(1.,.985,.96)*(g*.62+.014)*(.6+1.75*salt*salt)+salt*salt*.03;
  float wet=clamp(smoothstep(.40,.70,n1*.7+n2*.3)+sl*.6,0.,1.),pud=smoothstep(.70,.84,n1*.75+n2*.25)*(1.-sn)*(1.-sl);al*=mix(1.,.48,wet);al=mix(al,vec3(.15,.146,.14)*(.7+.7*n2),sl*.85);
  vec3 an=texture2D(tAn,P/2.5).xyz*2.-1.;vec3 N=normalize(vec3(an.x,3.2,-an.y)*vec3(1.-pud,1.,1.-pud));
  // feet: thick near the path, a few lines further out
  vec3 sa=snowA(P,.30*smoothstep(1.6,.0,e)*n+.05*n1,n),sN=snowN(P,N0,.55);float k=smoothstep(4.5,.4,d)*.85+.35*smoothstep(.52,.66,vn(P*.16+4.));if(k>.02&&dist<34.){k*=smoothstep(34.,18.,dist);vec2 nn=vec2(0.);for(int i=0;i<2;i++){float f=float(i),ca=i==0?.83:-.37,si=i==0?.56:.93;vec2 u1=vec2(q.x*ca+q.y*si,q.y*ca-q.x*si)/vec2(3.,6.)+f*vec2(.37,.21),dx=dFdx(u1),dy=dFdy(u1);float md=mod(u1.x,2.),mi=md<1.?1.:-1.,m=k*(i==0?1.:.55);u1.x=(md<1.?md:2.-md)*.62+.19;/* every other row is mirrored, so there is no seam */vec4 f1=textureGrad(tP,u1,dx,dy);vec3 b1=textureGrad(tPn,u1,dx,dy).xyz*2.-1.;b1.x*=mi;sa*=mix(vec3(1.),f1.rgb*f1.rgb*1.12,m);nn+=(b1.x*vec2(ca,-si)-b1.y*vec2(si,ca))*m;}nn=vec2(nn.x*uF.x-nn.y*uF.y,nn.x*uF.y+nn.y*uF.x);sN=normalize(sN+vec3(nn.x,0.,-nn.y)*1.1);}
  al=mix(al,sa,sn);N=normalize(mix(N,sN,max(sn,sl*.8)));vec3 c=lit(al,N0,N,l);vec3 Nw=normalize(mix(N,N0,.45+.55*pud));float gl=(1.-sn)*(wet*.30+pud*.62);if(gl>.02)c+=shine(V,Nw,pud)*gl*mix(.6,1.,l.r);if(sn>.5&&dist<7.)c+=uSun*l.g*glint(P,V)*.8*(1.-dist/7.);gl_FragColor=vec4(haze(c,dist),1.);`;
let S=null;      // everything that is here right now
const F='"Barlow Condensed","Arial Narrow",Arial,sans-serif';
/** every word in here on one picture: boards first, then the stencils for the floor */
function words(list,dist,zones){const W=1536,H=976,/* names, then the plain boards, then the floor */c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');let x=0,y=0,row=0;const at=new Map(),place=(w,h)=>{if(x+w>W){x=0;y+=row+3;row=0;}const r=[x,y,w,h];x+=w+3;row=Math.max(row,h);return r;};
 const fit=(t,w,f,wt=700)=>{g.font=`${wt} ${f}px ${F}`;const m=g.measureText(t).width;if(m>w)g.font=`${wt} ${f*w/m}px ${F}`;};g.textAlign='center';g.textBaseline='middle';
 for(const s of [...list].sort((a,b)=>b.h-a.h)){const k=[s.t,s.w,s.h].join();if(at.has(k))continue;const p=s.k==='name'?130:100,r=place(Math.round(s.w*p),Math.round(s.h*p));at.set(k,r);const[a,b,w,h]=r,q=s.c.map(v=>Math.round(255*Math.pow(v,1/2.2)));g.fillStyle=`rgb(${q})`;g.fillRect(a,b,w,h);
  if(s.k==='name'){const G=g.createLinearGradient(0,b,0,b+h);G.addColorStop(0,'rgba(255,255,255,.10)');G.addColorStop(1,'rgba(0,0,0,.14)');g.fillStyle=G;g.fillRect(a,b,w,h);g.strokeStyle='#f6ead0';g.lineWidth=h*.028;g.strokeRect(a+h*.075,b+h*.075,w-h*.15,h*.85);}
  g.fillStyle='#fbf1da';fit(s.t,w*(s.k==='name'?.84:.90),h*(s.k==='name'?.60:.74));g.fillText(s.t,a+w/2,b+h*.53);}
 const st=dist.map(([id])=>{const r=place(500,54);g.fillStyle='#fff';const n=zones[id].name.toUpperCase();g.font=`700 58px ${F}`;let f=58;while(g.measureText(n).width>494&&f>20){f-=2;g.font=`700 ${f}px ${F}`;}g.fillText(n,r[0]+250,r[1]+29);const ww=Math.min(500,g.measureText(n).width);/* a stencil has bridges in it */g.save();g.globalCompositeOperation='destination-out';g.globalAlpha=.9;g.fillRect(r[0]+250-ww/2,r[1]+27,ww,2.4);g.restore();return r;});
 const wall={};for(const t of['EVERYTHING','WE','EVER','MADE','HERE','IS','FREE']){g.font=`700 88px ${F}`;const m=Math.ceil(g.measureText(t).width)+8,r=place(m,76);g.fillStyle='#fff';g.fillText(t,r[0]+m/2,r[1]+41);wall[t]=r;}if(y+row>H)console.error('words do not fit',y+row);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.flipY=true;t.anisotropy=8;return{t,W,H,at,st,wall,uv:(r,u,v)=>[(r[0]+.5+u*(r[2]-1))/W,1-(r[1]+.5+(1-v)*(r[3]-1))/H]};}
async function get(M){const st=M.st,w=M.info.ware;try{await document.fonts.load('700 40px "Barlow Condensed"');}catch{}
 const load=n=>Promise.all([gltf.loadAsync(A+'core/'+n+'.glb'),st.light(n)]);const[[wg,wl],[bg,bl],J,shp]=await Promise.all([load('ware'),load('back'),again(()=>fetch(A+'core/ware.json').then(r=>r.json())),O.shapes(),M.stockWare?.()]);
 const a=(w.a-90)*D2,uF={value:new THREE.Vector2(Math.cos(a),Math.sin(a))},own=[],keep=t=>{own.push(t);return t;},T=words(J.signs,w.dist,M.place.byId);keep(T.t);
 const g=new THREE.Group(),b=new THREE.Group(),base=lm=>({uSky:U.sky,uSun:U.sun,uLamp:U.lamp,uNight:U.night,uTime:U.time,uF,uLM:{value:lm}});
 const mat=(frag,o={},d={})=>new THREE.ShaderMaterial({uniforms:{...base(wl),...o},vertexColors:true,side:2,defines:d,vertexShader:VERT,fragmentShader:HEAD+frag+TAIL+'}'});
 const gain=k=>(J.gain?.[k]||1).toFixed(3),R={plank:.75,roughwood:.9,oak:.5,concrete:.7,wbox:.8},MK={};const inside=k=>{if(k==='wfloor')return mat(FLOOR,{tC:{value:tex('concrete')},tT:{value:T.t},uD:{value:w.dist.map(d=>new THREE.Vector3(...d[3]))},uT:{value:T.st.map(r=>new THREE.Vector4(r[0]/T.W,1-r[1]/T.H,r[2]/T.W,r[3]/T.H))},uB:{value:[[-3.5,7.4,1.5,1.5],[0,7.4,1,1],[4,7.4,1,1],[-3.4,11.9,1.5,1.5],[3.4,11.9,1.5,1.5],[-3.4,7.7,1.5,1.5],[3.4,7.7,1.5,1.5]].map(q=>new THREE.Vector4(...q))}});
  if(k==='wcorr')return mat(WALL);if(k==='roofglass')return mat(GLASS);if(k==='glow')return mat(LAMP);if(k==='cove')return mat(OFFICE);if(k==='vc')return mat(SOLID,{},{ROUGH:'.6',GAIN:gain('w:vc')});return mat(SOLID,{tM:{value:tex(k)}},{PIC:1,ROUGH:(R[k]||.8).toFixed(2),GAIN:gain('w:'+k)});};
 const dress=(root,to,f)=>{const L=[];root.traverse(o=>{if(o.isMesh)L.push(o);});for(const o of L){const k=o.material.name.replace(/\.\d+$/,'');o.material=MK[(to===g?'w':'b')+k]??=f(k);o.name=k;o.frustumCulled=true;to.add(o);o.matrixAutoUpdate=false;o.updateMatrix();}};dress(wg.scene,g,inside);
 const posts=J.lamps.slice(0,14).map(([x,y,z])=>new THREE.Vector3(x,z,-y));while(posts.length<14)posts.push(new THREE.Vector3(0,-999,0));
 dress(bg.scene,b,k=>{if(k==='bank')return O.ground('bank',bl,posts);if(k==='glow')return O.glow();if(k!=='byard'){const q=O.outdoors(material(k,bl),'b');q.color.multiplyScalar(+gain('b:'+k));return q;}const m=O.ground('street',bl,posts);m.fragmentShader=m.fragmentShader.split('void main()')[0]+YARD+TAIL+'}';Object.assign(m.uniforms,{uF,tP:{value:tex('footpath')},tPn:{value:tex('footpath_n',{srgb:false})},uS:{value:[[0,83,0,89],[0,88,0,93.4],[1,87.2,12.4,86.3],[3,90,3.6,90.2],[12.4,86.3,12.6,87.5],[-1.3,102.4,2.2,102.4],[-14,110.7,-14,114.4],[-18.7,102,-22.6,102],[-17.4,94.6,-24.4,92.1],[-24.4,92.1,-33.4,92.1],[-1.9,110.2,2.6,110.7],[-17.8,110.4,-30.2,113.6]].map(q=>new THREE.Vector4(...q))}});return m;});
 // ---- the boards with the names
 {const P=[],Tt=[],E=[],I=[];J.signs.forEach((s,i)=>{const r=T.at.get([s.t,s.w,s.h].join()),q=(s.r+90)*D2,nx=Math.cos(q),ny=Math.sin(q),rx=ny,ry=-nx,out=M.place.ware.local(s.x+nx*.1,s.y+ny*.1)[1]>w.hall[3]+.2?1:0;for(const[u,v]of[[0,0],[1,0],[1,1],[0,1]]){P.push(s.x-rx*(u-.5)*s.w+nx*.012,s.z+(v-.5)*s.h,-(s.y-ry*(u-.5)*s.w+ny*.012));Tt.push(...T.uv(r,u,v));E.push(out);}I.push(i*4,i*4+1,i*4+2,i*4,i*4+2,i*4+3);});const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(P,3));G.setAttribute('uv',new THREE.Float32BufferAttribute(Tt,2));G.setAttribute('e',new THREE.Float32BufferAttribute(E,1));G.setIndex(I);
  const m=new THREE.Mesh(G,new THREE.ShaderMaterial({side:2,uniforms:{t:{value:T.t},uSky:U.sky,uSun:U.sun,uLamp:U.lamp,n:U.night},vertexShader:'attribute float e;varying float k;varying vec2 u;void main(){u=uv;k=e;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying float k;varying vec2 u;uniform sampler2D t;uniform vec3 uSky,uSun,uLamp;uniform float n;void main(){vec3 c=texture2D(t,u).rgb,l=mix(uLamp*.80+uSky*.22,uSky*.72+uSun*.16+uLamp*n*.95,k);gl_FragColor=vec4(c*l,1.);'+TAIL+'}'}));m.name='words';m.renderOrder=1;S_signs(m);function S_signs(m){g.add(m);}}
 // ---- and two lines painted on the long walls, the way old warehouses do. Low picture, sharp edge: the edge is worked out here
 {const P=[],Tt=[],I=[],[x0,x1,y0,y1]=w.hall,px=6.5/T.wall.EVERYTHING[2],H_=76*px;/* one word between two columns, read from inside */[['EVERYTHING','WE','EVER','MADE'],['EVERYTHING','HERE','IS','FREE']].forEach((L,i)=>L.forEach((t,j)=>{const r=T.wall[t],X=i?x1-.05:x0+.05,s=i?-1:1,c=61.6+s*(j-1.5)*7.3,n=P.length/3;[[0,0],[1,0],[1,1],[0,1]].forEach(([u,v])=>{const[a,b]=M.place.ware.world(X,c+s*(u-.5)*r[2]*px);P.push(a,6.9+v*H_,-b);Tt.push(...T.uv(r,u,v));});I.push(n,n+1,n+2,n,n+2,n+3);}));const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(P,3));G.setAttribute('uv',new THREE.Float32BufferAttribute(Tt,2));G.setIndex(I);
  const m=new THREE.Mesh(G,new THREE.ShaderMaterial({side:2,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,uniforms:{t:{value:T.t},uSky:U.sky,uLamp:U.lamp,uF},vertexShader:'varying vec2 u;varying vec3 vW;void main(){u=uv;vW=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec2 u;varying vec3 vW;uniform sampler2D t;uniform vec3 uSky,uLamp;uniform vec2 uF;float h21(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
   void main(){float a=texture2D(t,u).a,w=max(fwidth(a),.03);a=smoothstep(.5-w,.5+w,a);if(a<.01)discard;float c=-vW.x*uF.y-vW.z*uF.x,x=fract(c/.25),k=smoothstep(.55,.16,fwidth(c)/.25),up=smoothstep(.10,.22,x)-smoothstep(.62,.74,x);float wear=smoothstep(.16,.34,vn(vec2(c*3.,vW.y*5.))*.6+vn(vec2(c*21.,vW.y*13.))*.4);vec3 al=vec3(.030,.085,.062)*mix(1.,mix(.72,1.08,up),k);gl_FragColor=vec4(al*(uLamp*.50+uSky*.26),a*mix(.35,.92,wear));`+TAIL+'}'}));m.name='wallwords';g.add(m);}
 // ---- a big slow fan over the aisle
 const fan=new THREE.Group();{const P=[],N=[],I=[],box=(x0,x1,y0,y1,z0,z1,tw,ang)=>{const c=Math.cos(ang),s=Math.sin(ang),q=[];for(const x of[x0,x1])for(const y of[y0,y1])for(const z of[z0,z1]){const zz=z+y*tw;q.push([x*c-y*s,zz,-(x*s+y*c)]);}for(const f of[[0,1,3,2],[4,6,7,5],[0,4,5,1],[2,3,7,6],[1,5,7,3],[0,2,6,4]]){const A_=q[f[0]],B_=q[f[1]],C_=q[f[2]],e=[B_[0]-A_[0],B_[1]-A_[1],B_[2]-A_[2]],h=[C_[0]-A_[0],C_[1]-A_[1],C_[2]-A_[2]],n=[e[1]*h[2]-e[2]*h[1],e[2]*h[0]-e[0]*h[2],e[0]*h[1]-e[1]*h[0]],l=Math.hypot(...n)||1,i=P.length/3;for(const j of f){P.push(...q[j]);N.push(n[0]/l,n[1]/l,n[2]/l);}I.push(i,i+1,i+2,i,i+2,i+3);}};for(let i=0;i<6;i++)box(.25,2.55,-.11,.11,-.012,.012,.22,i*Math.PI/3);const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(P,3));G.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));G.setIndex(I);const f=new THREE.Mesh(G,new THREE.ShaderMaterial({side:2,uniforms:{uSky:U.sky,uLamp:U.lamp},vertexShader:'varying vec3 n;void main(){n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 n;uniform vec3 uSky,uLamp;void main(){vec3 N=normalize(n);if(!gl_FrontFacing)N=-N;gl_FragColor=vec4(vec3(.55,.54,.51)*(uLamp*(.26+.20*N.y+.06*N.x)+uSky*(.12+.42*max(N.y,0.))),1.);'+TAIL+'}'}));fan.add(f);const hub=new THREE.Mesh(new THREE.CylinderGeometry(.27,.31,.20,20),f.material);hub.position.y=.03;f.add(hub);const rod=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,1.5,6),new THREE.MeshBasicMaterial({color:0x15181a}));rod.position.y=.85;fan.add(rod);fan.position.set(J.fan[0],J.fan[2],-J.fan[1]);g.add(fan);}
 // ---- bulbs on the wires, and a soft glow round every lamp out there
 {const L=[...J.bulbs.map(q=>[...q,.34,.034/.17,0]),...J.lamps.flatMap(q=>Math.abs(q[2]-3.85)<.03?[-1,1].map(s=>[q[0]+s*.42*uF.value.x,q[1]+s*.42*uF.value.y,q[2],1.5,0,1]):[[...q,2.1,0,1]])],p=new THREE.PlaneGeometry(2,2),G=new THREE.InstancedBufferGeometry();G.index=p.index;G.setAttribute('position',p.attributes.position);G.setAttribute('a',new THREE.InstancedBufferAttribute(new Float32Array(L.flatMap(q=>[q[0],q[2],-q[1],q[3]*.5])),4));G.setAttribute('b',new THREE.InstancedBufferAttribute(new Float32Array(L.flatMap(q=>[q[4],q[5]])),2));G.instanceCount=L.length;
  const m=new THREE.Mesh(G,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,uniforms:O.uni({}),vertexShader:'attribute vec4 a;attribute vec2 b;varying vec2 u,k;varying float d;void main(){u=position.xy;k=b;vec4 p=viewMatrix*vec4(a.xyz,1.);d=-p.z;float s=a.w*(b.y<.5?max(1.,d*.010/a.w*.55):1.);p.xy+=u*s;p.z+=b.y*.3;gl_Position=projectionMatrix*p;}',fragmentShader:'varying vec2 u,k;varying float d;'+O.LIGHT+'void main(){float r=length(u),n=smoothstep(.2,.85,uNight),h=exp(-d*.004);if(r>1.)discard;if(k.y>.5){float g=pow(1.-r,2.8)*.42;if(n<.01)discard;gl_FragColor=vec4(vec3(1.,.76,.48)*g*n*h,0.);}else{float c=1.-smoothstep(k.x*.8,k.x*1.25,r),g=pow(1.-r,3.2);vec3 l=mix(vec3(1.,.72,.38)*(.55+.5*uSky.g),vec3(1.,.74,.42)*3.2,n);gl_FragColor=vec4(l*c+vec3(1.,.62,.30)*g*(.10+.55*n)*h,c);}'+TAIL+'}'}));m.frustumCulled=false;m.renderOrder=6;m.name='bulbs';b.add(m);}
 // ---- spruces past the fence: the same ones as on the trail
 const pm=O.plantMat(),trees=[];{const B={};for(const q of J.plants)(B[q[0]]??=[]).push(q.slice(1));for(const k in B){if(shp[k+'_far']){const p=O.pair(shp[k],shp[k+'_far'],pm,B[k],12);b.add(p.a,p.b);trees.push(p);}else b.add(O.many(shp[k],pm,B[k]));}}
 // ---- all pictures onto the chip, all programs built, before anything shows
 const tmp=new THREE.Group();tmp.add(g,b);if(st.live){const X=new Set();tmp.traverse(o=>{const m=o.material;if(!m)return;for(const u of Object.values(m.uniforms||{}))if(u.value?.isTexture&&u.value!==wl&&u.value!==bl)X.add(u.value);for(const k of['map','normalMap'])if(m[k])X.add(m[k]);});await Promise.race([pictures(),new Promise(r=>setTimeout(r,4000))]);await st.soon([...X]);await st.ready(tmp);}
 tmp.remove(g,b);st.loose(g);st.loose(b);st.s.add(g,b);g.updateMatrixWorld(true);b.updateMatrixWorld(true);g.visible=b.visible=false;return{g,b,fan,trees,own};}
function drop(M){if(!S||S.wait)return;const st=M.st;for(const r of[S.g,S.b]){st.s.remove(r);r.traverse(o=>{o.geometry?.dispose();if(o.material){o.material.dispose();}});}for(const t of S.own)t.dispose();tex('wbox').dispose();for(const n of['ware','back']){st.LM[n]?.dispose();delete st.LM[n];}S=null;}
const want=M=>{if(!S){const s=S={wait:true};s.p=get(M).then(o=>{if(S===s)S=Object.assign(o,{wait:false});}).catch(e=>{console.error('warehouse',e);if(S===s)S=null;});}return S.p;};
/** for a visitor whose page starts in here: have it ready before the lights go on */
export const first=M=>want(M);
export default function(M){const st=M.st,W=M.place.ware,w=W.w,me=M.me;if(!w)return null;const HW=w.pas[0],Y1=w.pas[2],cam=st.cam;
 // ---- the steel shutter at the end of the picture hall. It is down until the warehouse is here, then it rolls up for you
 const sh=new THREE.Mesh(new THREE.PlaneGeometry(HW*2,4.2),new THREE.ShaderMaterial({side:2,uniforms:{uLamp:U.lamp,uSky:U.sky,up:{value:0}},vertexShader:'uniform float up;varying vec2 p;varying float z;void main(){p=position.xy+vec2(0.,2.1);z=p.y+up;gl_Position=projectionMatrix*modelViewMatrix*vec4(position+vec3(0.,up,0.),1.);}',fragmentShader:`varying vec2 p;varying float z;uniform vec3 uLamp,uSky;void main(){if(z>4.07)discard;float w=fwidth(p.y)/.085,x=fract(p.y/.085),k=smoothstep(.6,.2,w);float s=mix(.80,.62+.55*smoothstep(.0,.55,x)*smoothstep(1.,.80,x),k);vec3 a=vec3(.40,.42,.41)*s;if(p.y<.14)a=vec3(.05,.052,.055);float e=.55+.45*smoothstep(3.2,1.2,abs(p.x));gl_FragColor=vec4(a*(uLamp*.42*e*(.7+.12*z)+uSky*.05),1.);`+TAIL+'}'}));{const[x,y]=W.world(0,Y1-.18);sh.position.set(x,2.1,-y);sh.rotation.y=(w.a+90)*D2+Math.PI/2+Math.PI;}st.loose(sh);st.s.add(sh);
 /* a Triangle doorway can lead in here: it waits until there is something to see */M.notYet=(x,y,z)=>!!W.at(x,y,z)&&!(S&&!S.wait);let kept=null;
 let open=0,to=0,away=0,look=0,seen='',tick=0;if(S&&!S.wait&&W.at(me.x,me.y,me.z))open=to=1;
 const FR=new THREE.Frustum(),PM=new THREE.Matrix4(),ball=(x,y,z,r)=>{const[a,b]=W.world(x,y);return new THREE.Sphere(new THREE.Vector3(a,z,-b),r);},DOOR=ball(0,w.pas[1],1.5,2.3),END=ball(0,Y1,2.1,3.9),BACK=ball(0,w.hall[3]+.2,2.7,4.1);
 const veil=new THREE.Mesh(new THREE.PlaneGeometry(3.12,2.84),new THREE.ShaderMaterial({side:2,uniforms:{uLamp:U.lamp,uSky:U.sky},vertexShader:'varying vec2 p;void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 p;uniform vec3 uLamp,uSky;void main(){vec3 c=mix(vec3(.46,.42,.35),vec3(.20,.22,.18),smoothstep(.36,.42,p.y));c=mix(c,vec3(.50,.46,.39),smoothstep(.60,.72,p.y));c*=.75+.35*smoothstep(.5,.1,abs(p.x-.5));gl_FragColor=vec4(c*(uLamp*.72+uSky*.35),1.);'+TAIL+'}'}));{const[x,y]=W.world(0,w.pas[1]+.32);veil.position.set(x,1.42,-y);veil.rotation.y=sh.rotation.y;veil.visible=false;}st.loose(veil);st.s.add(veil);
 const show=(o,v)=>{if(o&&o.visible!==v)o.visible=v;};let hid=false;
 const state=M.wareState=()=>({here:!!S&&!S.wait,open,seen});
 return{M,state,
  // the second drawing, from the far side of a Triangle doorway. q = where that is, null = done
  view(q){if(!q){if(kept){for(const[o,v]of kept)o.visible=v;kept=null;}return;}const at=W.at(q.x,q.y,q.z),K=st.yard,L=[];const put=(o,v)=>{if(o&&o.visible!==v){L.push([o,o.visible]);o.visible=v;}};if(S&&!S.wait){put(S.g,!!at);put(S.b,at==='ware'||at==='back');}put(sh,open<.999||!!at);const mall=!at||at==='pas';if(mall!==(st.parts.hall?.g.visible??mall))for(const n of['hall','roof','low','up'])put(st.parts[n]?.g,mall);if(!at&&hid){put(st.parts.out?.g,true);st.parts.out?.g.traverse(o=>{if(o.isMesh)put(o,true);});if(K){put(K.G.all,true);put(K.G.main,true);}}kept=L;},
  // the second drawing, from the far side of a Triangle doorway. q = where that is, null = done
      view(q){if(!q){if(kept){for(const[o,v]of kept)o.visible=v;kept=null;}return;}const at=W.at(q.x,q.y,q.z),K=st.yard,L=[];const put=(o,v)=>{if(o&&o.visible!==v){L.push([o,o.visible]);o.visible=v;}};if(S&&!S.wait){put(S.g,!!at);put(S.b,at==='ware'||at==='back');}put(sh,open<.999||!!at);const mall=!at||at==='pas';if(mall!==(st.parts.hall?.g.visible??mall))for(const n of['hall','roof','low','up'])put(st.parts[n]?.g,mall);if(!at&&hid){put(st.parts.out?.g,true);st.parts.out?.g.traverse(o=>{if(o.isMesh)put(o,true);});if(K){put(K.G.all,true);put(K.G.main,true);}}kept=L;},
      before(dt){const[x,y]=W.local(me.x,me.y),low=me.z<3,at=W.at(me.x,me.y,me.z),d=Math.hypot(x,y-w.pas[1]);
   // walking up to the door, and looking at it? then send for the warehouse
   const c=Math.cos(me.h),s=Math.sin(me.h),k=low&&d<13&&(c*-Math.sin((w.a-90)*D2)+s*Math.cos((w.a-90)*D2))>.45;look=k?look+dt:0;const n2=M.alsoNear,far=n2&&W.at(n2[0],n2[1],n2[2]);if(at||look>.35||low&&d<4.5||far)want(M);
   const here=S&&!S.wait;if(at||far||low&&y>14&&Math.abs(x)<10)away=0;else away+=dt;if(here)to=away>5&&!at?0:1;else to=0;if(at==='ware'||at==='back')to=open=here?1:0;const o0=open;open=clamp(open+Math.sign(to-open)*dt*.62,0,1);sh.material.uniforms.up.value=4.15*open*open*(3-2*open);
   if(here&&away>28&&open===0)drop(M);
   // the shutter is a real thing: you wait in front of it
   if(open<.55&&at==='pas'&&y>Y1-.75){const p=W.world(x,Y1-.75);me.x=p[0];me.y=p[1];if(!here&&(tick+=dt)>.5){tick=-9;M.hint('The big door is rolling up. One moment.',2600);}}
   if(at!==seen){if(at==='ware'&&(seen==='pas'||seen===''))M.toast('The Warehouse');seen=at;}},
  late(dt){const c=cam.position,X=c.x,Y=-c.z,at=W.at(X,Y,c.y>4.4&&!W.at(X,Y,0)?9:0),[x,y]=W.local(X,Y),here=S&&!S.wait;
   show(sh,open<.999);if(!here){if(hid){hid=false;show(veil,false);for(const n of['hall','roof','low','up'])show(st.parts[n]?.g,true);}return;}
   FR.setFromProjectionMatrix(PM.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));const see=b=>FR.intersectsSphere(b),in_=at==='ware',out=at==='back',pas=at==='pas';
   // from the mall you look in through one doorway
   const line=y>w.pas[1]-30&&c.y<4.4&&Math.abs(x)<1.7+Math.max(0,w.pas[1]-y)*.62;const g=in_||out&&see(BACK)||(pas||line)&&open>.01&&see(END)&&see(pas?END:DOOR);show(S.g,g);
   const bd=in_&&see(BACK)||pas&&g&&see(BACK);show(S.b,out||bd);
   // the mall itself rests while you can not see it
   if(at){hid=true;const h=pas||(in_||out)&&see(END)&&(in_||see(BACK)),deep=pas?see(DOOR)||y<w.pas[1]+3:in_&&y<62&&h&&see(DOOR);show(veil,h&&!deep&&!pas);show(st.parts.hall?.g,h);for(const n of['roof','low','up'])show(st.parts[n]?.g,deep);const K=st.yard;if(K){const o=out||bd;K.G.all.visible=o;K.G.main.visible=out;K.G.trail.visible=o;K.G.lot.visible=false;st.parts.out.g.traverse(q=>{if(q.isMesh)q.visible=out&&q.userData.r!=='lot';});}else if(st.parts.out)show(st.parts.out.g,out);}
   else if(hid){hid=false;show(veil,false);for(const n of['hall','roof','low','up','out'])show(st.parts[n]?.g,true);if(!st.yard&&st.parts.out)show(st.parts.out.g,true);}
   if(g){S.fan.children[0].rotation.y+=dt*.85;}if(out&&(S.k=(S.k||0)+dt)>.2){S.k=0;for(const p of S.trees)p.near(c.x,c.z);}else if(!S.t0){S.t0=1;for(const p of S.trees)p.near(c.x,c.z);}}};}
