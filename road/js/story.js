// What happens, and when. Everything is worked out from the clock alone, so every visitor sees the same tree at the same second and no server is needed.
import {X0,X1,cy,cz,lane,laneTruck,laneCar,ground,floor as land0,clamp,lerp,sm,win} from './land.js';
// inside a parked trailer the floor is the trailer's
export const floor=(x,y)=>(x>612.2&&x<627&&y>28.7&&y<31.5)||(x>960.2&&x<975&&y>30.6&&y<33.4)?1.24:land0(x,y);
export const T=48,LIFE=700,EPOCH=Date.UTC(2026,11,21,23,30,0)/1000,FIRST=7337;      // a tree is felled every 48 seconds; #7337 came down at 6:30 PM in Fort Wayne on Dec 21, 2026
const D2=Math.PI/180,PI=Math.PI,wrap=a=>{a=(a+PI)%(2*PI);return a<0?a+PI:a-PI;},alerp=(a,b,t)=>a+wrap(b-a)*t;
export const seg=(t,a,b)=>clamp((t-a)/(b-a)),ez=(t,a,b)=>sm(a,b,t);
// ---------------------------------------------------------------- tracks: a machine driven between poses; the sign of travel decides forward or reverse
// Hands, forks and machines pass things on. Where two holders do not meet exactly, the thing slides the last bit instead of hopping.
// joins: the moments it changes hands. len: things tracked by one end (logs) are moved by their middle.
function soft(raw,joins,len=0,from=-1e9,slow=1){
 const memo=new Map(),midOf=o=>len?{x:o.x+Math.cos(o.h)*len/2,y:o.y+Math.sin(o.h)*len/2,z:o.z}:o;
 const gap=(a,j,i)=>{const n=a[0],key=(((n%8)+8)%8)+'|'+a.slice(1).join()+'|'+i;let g=memo.get(key);if(g!==undefined)return g;const m=((n%8)+8)%8,p=raw(m,...a.slice(1),j-1e-3),q=raw(m,...a.slice(1),j+1e-3);g=null;
  if(p&&q){const P=midOf(p),Q=midOf(q),d=Math.hypot(P.x-Q.x,P.y-Q.y,P.z-Q.z);let h=wrap((p.h||0)-(q.h||0)),pp=p.p||0;if(len&&Math.abs(h)>2.2){h=wrap(h+PI);pp=-pp;}if(d<3.6&&(d>.004||Math.abs(h)>.01))g={x:P.x-Q.x,y:P.y-Q.y,z:P.z-Q.z,h,p:pp-(q.p||0),w:clamp(.28+.36*d+.12*Math.abs(h),.28,1.3)*slow};}
  memo.set(key,g);return g;};
 return(...args)=>{const u=args.pop();if(u<from)return null;const o=raw(...args,u);if(!o)return o;const js=joins(...args);let k=null;
  for(let i=0;i<js.length;i++){if(u<js[i]||u>js[i]+2.1)continue;const g=gap(args,js[i],i);if(!g||u>=js[i]+g.w)continue;const f=1-sm(0,1,(u-js[i])/g.w);k??={x:0,y:0,z:0,h:0,p:0};k.x+=g.x*f;k.y+=g.y*f;k.z+=g.z*f;k.h+=g.h*f;k.p+=g.p*f;}
  if(!k)return o;const m=midOf(o),h=(o.h||0)+k.h,r={...o,x:m.x+k.x,y:m.y+k.y,z:m.z+k.z};if(o.h!==undefined)r.h=h;if(o.p!==undefined||k.p)r.p=(o.p||0)+k.p;if(len){r.x-=Math.cos(h)*len/2;r.y-=Math.sin(h)*len/2;}return r;};
}
export function track(keys){ // [t,x,y,headingDeg,extra?]
 const K=keys.map(k=>({t:k[0],x:k[1],y:k[2],h:k[3]*D2,e:k[4]||0}));
 return t=>{
  if(t<=K[0].t)return{x:K[0].x,y:K[0].y,h:K[0].h,e:K[0].e,v:0,s:0};let i=0,s0=0;while(i<K.length-1&&t>=K[i+1].t){s0+=Math.hypot(K[i+1].x-K[i].x,K[i+1].y-K[i].y);i++;}
  const a=K[i],b=K[i+1];if(!b)return{x:a.x,y:a.y,h:a.h,e:a.e,v:0,s:s0};
  const L=Math.hypot(b.x-a.x,b.y-a.y),u0=(t-a.t)/(b.t-a.t),stopA=i===0||Math.hypot(a.x-K[i-1].x,a.y-K[i-1].y)<.05||turns(K,i),stopB=i+2>=K.length||Math.hypot(K[i+2].x-b.x,K[i+2].y-b.y)<.05||turns(K,i+1);
  const u=stopA&&stopB?u0*u0*(3-2*u0):stopA?u0*u0*(2-u0):stopB?u0+u0*u0*(1-u0):u0,e=lerp(a.e,b.e,u0);
  if(L<.05)return{x:a.x,y:a.y,h:alerp(a.h,b.h,u),e,v:0,s:s0};
  const dir=way(a,b),k=L*dir*1.05,h1=2*u**3-3*u*u+1,h2=u**3-2*u*u+u,h3=-2*u**3+3*u*u,h4=u**3-u*u,ca=Math.cos(a.h)*k,sa=Math.sin(a.h)*k,cb=Math.cos(b.h)*k,sb=Math.sin(b.h)*k;
  const d1=6*u*u-6*u,d2=3*u*u-4*u+1,d3=-d1,d4=3*u*u-2*u,dx=d1*a.x+d2*ca+d3*b.x+d4*cb,dy=d1*a.y+d2*sa+d3*b.y+d4*sb;
  return{x:h1*a.x+h2*ca+h3*b.x+h4*cb,y:h1*a.y+h2*sa+h3*b.y+h4*sb,h:Math.hypot(dx,dy)>.02?Math.atan2(dy*dir,dx*dir):alerp(a.h,b.h,u),e,v:dir*L/(b.t-a.t),s:s0+dir*L*u};
 };
}
const way=(a,b)=>{const m=a.h+wrap(b.h-a.h)/2;return(b.x-a.x)*Math.cos(m)+(b.y-a.y)*Math.sin(m)<0?-1:1;};
const turns=(K,i)=>i>0&&i<K.length-1&&way(K[i-1],K[i])!==way(K[i],K[i+1]);
// ---------------------------------------------------------------- routes: a truck on a path, with stops. The trailer is towed, so it cuts corners the way a real one does.
const vTruck=x=>11+2*sm(100,140,x)+5.5*win(x,700,745,800,850)-14.6*win(x,738,757,784,800),vCar=x=>11+2*sm(100,140,x)+13*win(x,700,745,800,850);
const roadTo=(a,b,off,side=-1)=>{const n=Math.max(1,Math.round(Math.abs(b-a)/2)),o=[];for(let i=0;i<=n;i++){const x=a+(b-a)*i/n;o.push([x,cy(x)+side*off(x)]);}return o;};
const curve=(p,h0,q,h1,k=1)=>{const o=[],L=Math.hypot(q[0]-p[0],q[1]-p[1])*k,n=Math.ceil(L/.8);h0*=D2;h1*=D2;for(let i=1;i<n;i++){const u=i/n,a=2*u**3-3*u*u+1,b=u**3-2*u*u+u,c=-2*u**3+3*u*u,d=u**3-u*u;o.push([a*p[0]+b*Math.cos(h0)*L+c*q[0]+d*Math.cos(h1)*L,a*p[1]+b*Math.sin(h0)*L+c*q[1]+d*Math.sin(h1)*L]);}return o;};
export class Route{
 constructor(parts,{fifth=4.35,trail=11,v=vTruck,base=5,acc=1.7,dec=2.1,yard=8}={}){
  // parts: {p:[...points],dir,stop:{arr,dep}|undefined,yard}
  const P=[];this.stops=[];let s=0,prev=null;
  for(const q of parts){for(const[x,y]of q.p){if(prev){const L=Math.hypot(x-prev[0],y-prev[1]);if(L<1e-3)continue;const n=Math.ceil(L/.5);for(let i=1;i<=n;i++){s+=L/n;P.push({x:lerp(prev[0],x,i/n),y:lerp(prev[1],y,i/n),s,dir:q.dir||1,vm:q.yard?Math.min(yard,v(x)):v(x)});}}else P.push({x,y,s:0,dir:1,vm:v(x)});prev=[x,y];}
   if(q.stop){P[P.length-1].stop=q.stop;this.stops.push({i:P.length-1,...q.stop});}if(q.cusp)P[P.length-1].cusp=q.cusp;}
  const n=P.length;let hT=0,hR=0;
  for(let i=0;i<n;i++){const a=P[Math.max(0,i-2)],b=P[Math.min(n-1,i+2)];let f=Math.atan2(b.y-a.y,b.x-a.x);if(P[i].dir<0)f+=PI;
   if(i===0){hT=hR=f;P[0].t1=f;}else{const d=P[i].dir>0?P[i].s-P[i-1].s:0;if(P[i].dir>0){const da=wrap(f-hT);hT+=Math.sin(da)*d/base;hR+=Math.sin(wrap(hT-hR))*d/trail;}else{hT=alerp(hT,f,.16);hR=alerp(hR,f,.12);}}P[i].hT=hT;P[i].hR=hR;}
  // speeds: road limit, slow for bends, stop where told
  const vv=P.map((p,i)=>{let v=p.vm;const a=P[Math.max(0,i-5)],b=P[Math.min(n-1,i+5)];const c=Math.abs(wrap(Math.atan2(b.y-p.y,b.x-p.x)-Math.atan2(p.y-a.y,p.x-a.x)))/Math.max(.5,(b.s-a.s)/2);if(i>5&&i<n-6&&a.dir===b.dir)v=Math.min(v,Math.sqrt(3.4/Math.max(c,1e-3)));if(p.dir<0)v=Math.min(v,2.6);if(p.stop||p.cusp)v=0;return v;});
  for(let i=1;i<n;i++)vv[i]=Math.min(vv[i],Math.sqrt(vv[i-1]**2+2*acc*(P[i].s-P[i-1].s)));for(let i=n-2;i>=0;i--)vv[i]=Math.min(vv[i],Math.sqrt(vv[i+1]**2+2*dec*(P[i+1].s-P[i].s)));
  const tt=[0];for(let i=1;i<n;i++)tt[i]=tt[i-1]+(P[i].s-P[i-1].s)/Math.max(.35,(vv[i]+vv[i-1])/2)+(P[i-1].cusp||0);
  this.P=P;this.v=vv;let shift=0;if(this.stops.length){const f=this.stops[0];shift=f.arr!==undefined?f.arr-tt[f.i]:0;}else shift=0;
  // hold each stop until its leaving time
  const A=new Float64Array(n),Bt=new Float64Array(n);let add=shift;for(let i=0;i<n;i++){A[i]=tt[i]+add;if(P[i].stop){const dep=P[i].stop.wait!==undefined?A[i]+P[i].stop.wait:Math.max(P[i].stop.dep,A[i]);P[i].stop.at=A[i];P[i].stop.late=A[i]>P[i].stop.dep?A[i]-P[i].stop.dep:0;add+=dep-A[i];Bt[i]=dep;}else Bt[i]=A[i];}
  this.A=A;this.B=Bt;this.t0=A[0];this.t1=Bt[n-1];
 }
 at(t){ // null when off the road
  const{A,B,P}=this;if(t<this.t0||t>this.t1)return null;let a=0,b=P.length-1;while(b-a>1){const m=(a+b)>>1;if(A[m]<=t)a=m;else b=m;}
  const u=t<B[a]?0:clamp((t-B[a])/Math.max(1e-6,A[b]-B[a])),p=P[a],q=P[b],x=lerp(p.x,q.x,u),y=lerp(p.y,q.y,u);return{x,y,h:alerp(p.hT,q.hT,u),hR:alerp(p.hR,q.hR,u),s:lerp(p.s,q.s,u)*1,dir:q.dir,v:t<B[a]?0:lerp(this.v[a],this.v[b],u)*q.dir,wheel:0};
 }
}
const R2=(a,b)=>roadTo(a,b,laneTruck);
const on=(x,off=laneTruck)=>[x,cy(x)-off(x)];
// log truck: the upper landing, our landing, the mill, then on up the road with the rest of its load
export const mkLOG=dep=>new Route([{p:R2(X0,30)},{p:[...curve(on(30),0,[52,5],0),[52,5],[73,5]],yard:1,stop:{arr:72,dep:104.5}},{p:[...curve([73,5],0,on(98),0),on(98)],yard:1},{p:R2(98,176)},{p:[...curve(on(176),0,[198,9],0),[198,9],[214,9]],yard:1,stop:{dep}},{p:[[222,9],...curve([222,9],0,on(248),0),on(248)],yard:1},{p:R2(248,X1)}],{fifth:4.35,trail:10.6});
// flatbed: green boards from the mill to the drying yard, dry boards on to the chair shop
export const mkFLAT=dep=>new Route([{p:R2(X0,260)},{p:[...curve(on(260),0,[284,9],0),[284,9],[300.5,9]],yard:1,stop:{arr:202,dep:211}},{p:[[304,9],...curve([304,9],0,on(330),0),on(330)],yard:1},{p:R2(330,382)},{p:[...curve(on(382),0,[406,9],0),[406,9],[424,9]],yard:1,stop:{dep:267}},{p:[[430,9],...curve([430,9],0,on(456),0),on(456)],yard:1},{p:R2(456,496)},{p:[...curve(on(496),0,[520,9],0),[520,9],[536,9]],yard:1,stop:{dep}},{p:[[546,9],...curve([546,9],0,on(572),0),on(572)],yard:1},{p:R2(572,X1)}],{fifth:4.35,trail:12.9});
// the semi: backs up to the shop's dock, crosses the scale, backs up to the store
export const mkSEMI=(arr,dep)=>new Route([{p:R2(X0,612)},{p:[...curve(on(612),0,[646,30.1],0,1.25),[646,30.1],[664,30.1]],yard:1,cusp:.5},{p:[[634.05,30.1]],dir:-1,yard:1,stop:{arr,dep}},{p:[[646,30.1],...curve([646,30.1],0,on(690),0,1.2),on(690)],yard:1},{p:R2(690,960)},{p:[...curve(on(960),0,[994,32],0,1.25),[994,32],[1012,32]],yard:1,cusp:.5},{p:[[982.05,32]],dir:-1,yard:1,stop:{wait:13}},{p:[[992,32],...curve([992,32],0,on(1036),0,1.2),on(1036)],yard:1},{p:R2(1036,X1)}],{fifth:5.55,trail:13.8,base:6});
// the buyer's pickup, two parking places in turn
export const mkBUY=(sx,DK,ea=42,ed=101)=>new Route([{p:roadTo(X0,890,laneCar)},{p:[...curve([890,cy(890)-laneCar(890)],0,[912,11],0),[912,11],...curve([912,11],0,[sx,18.6],90,1.1),[sx,18.6]],yard:1,stop:{arr:DK+ea,dep:DK+ed}},{p:[...curve([sx,18.6],-90,[sx-5.5,11.5],180,1.1),[sx-5.5,11.5]],dir:-1,yard:1,cusp:.4},{p:[[sx+4,11.2],...curve([sx+4,11.2],0,[980,cy(980)-laneCar(980)],0),[980,cy(980)-laneCar(980)]],yard:1},{p:roadTo(980,X1,laneCar)}],{v:vCar,base:3.4,trail:3.4,acc:2.4,dec:2.8});
export const dockAt=r=>Math.ceil(r.P.find(p=>p.stop&&p.x>900).stop.at*2)/2;
export const CFG={log:131,flat:287,arr:483,dep:504.5,ea:42,ed:103.5,pass:[1.6,12.8,24,8,24]};      // found by build/tune.mjs: nothing on the road ever touches
export const LOG=mkLOG(CFG.log),FLAT=mkFLAT(CFG.flat),SEMI=mkSEMI(CFG.arr,CFG.dep);
export const DK=dockAt(SEMI);      // when the semi is against the store's dock
export const BUYER=[mkBUY(931.45,DK,CFG.ea,CFG.ed),mkBUY(937.25,DK,CFG.ea,CFG.ed)];
// other people's traffic: the empties going home west, and cars both ways
const west=(off,v)=>new Route([{p:roadTo(X1,X0,off,1)}],{v,base:off===laneCar?3.4:5,trail:12});
export const WEST_T=west(lane,x=>11+2*sm(100,140,x)+5.5*win(x,700,745,800,850)),WEST_C=west(laneCar,vCar),EAST_C=new Route([{p:roadTo(X0,X1,laneCar)}],{v:vCar,base:3.4,trail:3.4});
export const PASS=[[WEST_C,'car'],[WEST_C,'car2'],[WEST_C,'car'],[EAST_C,'car2'],[EAST_C,'car']].map((p,i)=>[...p,CFG.pass[i]]);
// ---------------------------------------------------------------- the harvest
export const FELL=[[34,18],[30,28],[28,38.5],[31,49],[42,53],[41,43.5],[39,33.5],[42,23.5]],LL=3.2;
export const spotOf=n=>FELL[((n%8)+8)%8];
const SKID=FELL.map(([x0,y0],i)=>{const[x1,y1]=FELL[(i+1)%8],up=y1>32?1:-1,hi=y0>32,K=[[36,x0+8.5,y0+(hi?5.5:-5.5),hi?90:-90],[39.6,x0+4.1,y0,0],[42,x0+4.1,y0,0]];
 if(y0>30)K.push([46.5,47.5,lerp(y0,30,.62),-62],[51,51.5,27,-38]);else K.push([48,50,lerp(y0,24,.6),0]);
 K.push([56,61,22.4,-3],[60,71.35,22,0],[62,71.35,22,0],[65.5,77.5,28,90],[69.5,70.5,33.8,180],[76,53,30,up>0?180:205],[84,x1+8.5,y1+5.5*up,90*up]);return track(K);});
const TAIL=SKID.map((f,i)=>{const o=[];let x=FELL[i][0]-9.3,y=FELL[i][1];for(let k=0;k<=220;k++){const p=f(39.8+k*.1),bx=p.x-4.35*Math.cos(p.h),by=p.y-4.35*Math.sin(p.h),d=Math.hypot(x-bx,y-by);if(d>9.3){x=bx+(x-bx)*9.3/d;y=by+(y-by)*9.3/d;}o.push([x,y]);}return o;});
export function skidder(t){const n=Math.floor((t-36)/T),u=t-n*T,i=((n%8)+8)%8;return{...SKID[i](u),n,grip:1-ez(u,40,41.6)+ez(u,60.6,61.8),low:ez(u,38,40)*(1-ez(u,41.6,43))+ez(u,59.6,60.8)*(1-ez(u,61.8,63))};}
// where the whole stem is while it is one piece: butt x,y,z + heading butt-to-tip + pitch
function stem0(n,u){
 const[x0,y0]=spotOf(n),i=((n%8)+8)%8,g=ground(x0,y0);
 if(u<20.5)return{x:x0,y:y0,z:g+.34,h:PI,p:PI/2+.004*Math.sin(u*9)*(u>4&&u<20)};
 if(u<40.6){const f=clamp((u-20.5)/3.4),a=f**2.6,b=u>23.9?Math.exp(-(u-23.9)*2.6)*Math.abs(Math.sin((u-23.9)*6))*.045:0;return{x:x0,y:y0,z:g+lerp(.34,.40,a),h:PI,p:lerp(PI/2,-.012,a)+b};}
 if(u<61.4){const s=SKID[i](u),lift=ez(u,41.6,43)*(1-ez(u,59.8,61)),bx=s.x-4.35*Math.cos(s.h),by=s.y-4.35*Math.sin(s.h),k=clamp((u-39.8)*10,0,219),q=TAIL[i][Math.floor(k)],r=TAIL[i][Math.floor(k)+1],tx=lerp(q[0],r[0],k%1),ty=lerp(q[1],r[1],k%1),zb=ground(bx,by)+.40+lift*.75,zt=ground(tx,ty)+.30;return{x:bx,y:by,z:zb,h:Math.atan2(ty-by,tx-bx),p:Math.atan2(zt-zb,9.4)};}
 return{x:67,y:22,z:.40,h:PI,p:-.008};
}
export const stem=soft(stem0,()=>[40.6,61.4]);
// ---- the loader on the landing. Grapple targets: x, y, z of the log's middle, how open
export const KB=[62,13],SAW=[62,18],ZS=1.13;const bay=d=>62.05,BZ=2.52;
const KBK=[[56,58,18,3.2,1],[63.2,62.2,22,1.6,1],[64.6,62.2,22,.42,1],[65.6,62.2,22,.42,0],[67.4,61.3,20.4,2.3,0],[69.6,60.4,18,ZS,0],[72.9,60.4,18,ZS,0],[73.5,60.4,18,2.2,1],[74.6,63.6,18,1.9,1],[75.4,63.6,18,ZS,1],[76,63.6,18,ZS,0],[77,63.6,17,3.6,0],[79.3,62.05,5.0,3.6,0],[80.4,62.05,4.28,BZ,0],[81,62.05,4.28,BZ,1],[82,62,7,3.8,1],[84,59.4,17,2.6,1],[84.9,58.8,18,ZS,1],[85.4,58.8,18,ZS,0],[86.6,62,18,ZS,0],[88.7,62,18,ZS,0],[89.2,62,18,2.1,1],[89.9,63.6,18,1.9,1],[90.6,63.6,18,ZS,1],[91.1,63.6,18,ZS,0],[92,63.6,17,3.6,0],[94,62.05,6.2,3.6,0],[95,62.05,5.0,BZ,0],[95.5,62.05,5.0,BZ,1],[96.3,62,7,3.8,1],[98,60.6,17,2.6,1],[98.8,60.4,18,ZS,1],[99.3,60.4,18,ZS,0],[100.2,60.6,17,3.6,0],[102.2,62.05,6.6,3.6,0],[103,62.05,5.72,BZ,0],[103.5,62.05,5.72,BZ,1],[104.4,62,7.5,3.9,1]];
export function boom(t){const u=((t-56)%T+T)%T+56;let i=0;while(i<KBK.length-1&&u>=KBK[i+1][0])i++;const a=KBK[i],b=KBK[i+1]||[56+T,...KBK[0].slice(1)],f=sm(0,1,seg(u,a[0],b[0]));
 // swing round the post, do not cut through it
 const aa=Math.atan2(a[2]-KB[1],a[1]-KB[0]),ab=Math.atan2(b[2]-KB[1],b[1]-KB[0]),ra=Math.hypot(a[1]-KB[0],a[2]-KB[1]),rb=Math.hypot(b[1]-KB[0],b[2]-KB[1]);const big=Math.abs(wrap(ab-aa))>.9,an=big?aa+(((ab-aa)%(2*PI)+2*PI)%(2*PI)>PI*1.02?wrap(ab-aa):wrap(ab-aa))*f:0;
 const x=big?KB[0]+Math.cos(an)*lerp(ra,rb,f):lerp(a[1],b[1],f),y=big?KB[1]+Math.sin(an)*lerp(ra,rb,f):lerp(a[2],b[2],f);return{x,y,z:lerp(a[3],b[3],f),open:lerp(a[4],b[4],f),u};}
export const sawArm=t=>{const u=((t-56)%T+T)%T+56;return Math.max(win(u,70.2,71.6,72,72.8),win(u,86.6,87.6,87.9,88.6));};
// each of the three logs, from the saw bed on. k: 0 a (butt), 1 b, 2 c. Returns {x,y,z,h,p,bark:0..1 left on,cut:0..4 faces sawn,on?}
export const KD=[0,16,32];
const MID=[63.6,60.4,57.2];
function log0(n,k,u){
 const t=n*T+u;
 if(u<65.6){const s=stem(n,u),d=k*LL;return{x:s.x+Math.cos(s.h)*Math.cos(s.p)*d,y:s.y+Math.sin(s.h)*Math.cos(s.p)*d,z:s.z+Math.sin(s.p)*d,h:s.h,p:s.p,bark:1,cut:0,butt:1,where:u<20.5?'standing':u<40.6?'felled':u<61.4?'skid':'landing'};}
 const c=(x,y,z,h=PI,e={})=>({x:x-Math.cos(h)*LL/2,y:y-Math.sin(h)*LL/2,z,h,p:0,bark:1,cut:0,...e});
 if(u<104.5){const b=boom(t),up=[77.0,92,100.2][k],rel=[81,95.5,103.5][k],grab=[76,91.1,99.3][k];
  if(u>=rel)return c(62.05,[4.28,5.0,5.72][k],BZ,PI,{where:'loading'});
  if(u>=grab)return c(b.x,b.y,b.z,PI,{where:'loading'});
  if(u<72.9){return c(b.x+(63.6-60.4)-k*LL+(0),b.y,b.z,PI,{where:'bucking'});}
  const sl=k===0?0:u<85.4?0:u<86.6?b.x-58.8:3.2;const drop=k===0?0:0;return c(MID[k]+(k?sl:0),18,ZS+drop,PI,{where:'bucking'});}
 if(u<126.4){const q=LOG.at(u);if(q){const tr=onTrailer(q,4.35);const lx=-6.6,ly=[4.28,5.0,5.72][k]-5;return{...place(tr,lx+LL/2,ly,BZ-ground(q.x,q.y)*0),h:tr.h+PI,p:-tr.p,bark:1,cut:0,where:u<104.5?'loading':q.x>205?'millyard':'haul'};}}
 if(u<141.6){const w=wloader(u),f=[.72,0,-.72][k];const px=w.x+Math.cos(w.h)*(3.95+f),py=w.y+Math.sin(w.h)*(3.95+f);return{x:px-Math.sin(w.h)*LL/2*-1*-1,y:py+Math.cos(w.h)*LL/2*-1*-1,z:w.e+.36+ground(px,py)*0,h:w.h-PI/2,p:0,bark:1,cut:0,where:'millyard'};}
 // along the mill line
 const m=u-KD[k],e={bark:1,cut:0,where:'mill'};
 const y0=20.95+[.72,0,-.72][k];
 if(m<147.6){const f=ez(m,142,147.4),y=k&&m<142?lerp(y0,y0+.7,ez(u,142.5,145)):lerp(k?y0+.7:y0,32.1,f);return c(228,y,lerp(1.56,1.40,(y-20)/12),0,{...e,roll:(y-y0)/.34});}
 if(m<148.4){const f=ez(m,147.6,148.4);return c(228,lerp(32.1,33,f),1.36,0,{...e,roll:(33-y0)/.34});}
 if(m<155.2){const x=lerp(228,244.4,Math.min(1,(m-148.4)/6.4));return c(x,33,1.36,0,{...e,bark:clamp((239.4-(x-LL/2))/LL),mix:1});}
 const cut=m<158.5?0:Math.min(4,Math.floor((m-158.5)/3)+((m-158.5)%3>1.9?1:0));
 if(m<169.7){const cx=carriage(u).x;if(m<156.8){const f=ez(m,155.2,156.6);return c(lerp(244.4,cx,f),lerp(33,34.0,f),lerp(1.36,1.30,f),0,{...e,bark:0});}
  const adv=m<158.5?0:clamp((m-158.5)/3,0,3.7),stepd=.115+Math.floor(adv)*.034+(adv%1>.68?.034*sm(.68,.95,adv%1):0);return c(cx,32.58+.345-Math.min(stepd,.25)+(adv<3?.22*win(adv%1,.60,.70,.90,1):0)+(m<158.4?.3*(1-ez(m,157,158.4)):0),1.30,0,{...e,bark:0,cut,on:'carriage'});}
 if(m<182){const f=seg(m,169.7,181.5),x=lerp(259.6,290.6,f);return m<171?c(259.6,lerp(32.9,32.25,ez(m,169.7,171)),1.22,0,{...e,bark:0,cut:4}):c(lerp(259.6,291.2,seg(m,171,182)),32.25,1.22,0,{...e,bark:0,cut:4,where:'cant'});}
 return null;
}
export const log=soft(log0,(n,k)=>[65.6,72.9,[76,91.1,99.3][k],[81,95.5,103.5][k],104.5,126.4,141.6,...[147.6,148.4,155.2,156.8,169.7,171].map(m=>m+KD[k])],LL);
const place=(f,lx,ly,lz)=>({x:f.x+Math.cos(f.h)*Math.cos(f.p)*lx-Math.sin(f.h)*ly,y:f.y+Math.sin(f.h)*Math.cos(f.p)*lx+Math.cos(f.h)*ly,z:f.z+Math.sin(f.p)*lx+lz});
export {place};
const zAt=(x,y)=>ground(x,y)+.03;
export function tractorPose(q,base=5){const bx=q.x-Math.cos(q.h)*base,by=q.y-Math.sin(q.h)*base,z=zAt(q.x,q.y),zb=zAt(bx,by);return{x:q.x,y:q.y,z,h:q.h,p:Math.atan2(z-zb,base)};}
export function onTrailer(q,fifth,L=12.5,base=5){const t=tractorPose(q,base),k=place(t,-fifth,0,0),bx=k.x-Math.cos(q.hR)*L,by=k.y-Math.sin(q.hR)*L,zb=zAt(bx,by);return{x:k.x,y:k.y,z:k.z,h:q.hR,p:Math.atan2(k.z-zb,L)};}
// ---------------------------------------------------------------- the sawmill
const WLK=track([[122,203.05,15.6,-90,1.7],[124.2,203.05,12.95,-90,2.16],[126,203.05,12.95,-90,2.16],[127.6,203.05,12.95,-90,2.75],[131.4,199.2,18.4,-18,1.6],[136,213.5,13.4,-6,1.3],[138.2,222.4,12.7,3,1.5],[140.4,228,16.95,90,1.75],[141.8,228,16.95,90,1.02],[142.6,228,16.95,90,.98],[146,232.6,12.5,180,.7],[151,217,16.6,166,.45],[154,209,19.4,183,.7],[157.5,203.05,15.6,270,1.7],[170,203.05,15.6,270,1.7]]);
export const wloader=u=>WLK(((u-122)%T+T)%T+122);
export function carriage(u){const v=((u-155)%16+16)%16+155;if(v<157)return{x:lerp(247.6,247.6,0),v};if(v<158.5)return{x:lerp(247.6,254.2,ez(v,157,158.5))};if(v<169.4){const k=(v-158.5)%3;return{x:k<1.9?lerp(254.2,259.9,k/1.9):lerp(259.9,254.2,ez(k,1.9,3))};}return{x:lerp(259.9,247.6,ez(v,169.7,171))};}
export const BT=j=>158.5+3*j+1.9;      // when piece j comes off the log: 0 is the slab, 1-3 are boards
const PACK=[288.6,23.2];
// board j of log k. Lying along x; returns w = width
function board0(n,k,j,u){
 const m=u-KD[k],t0=BT(j),r=c=>c;if(m<t0-1.9||m>t0+27)return null;
 if(m<t0){const cx=carriage(u).x;return m<t0-.9?null:{x:cx,y:32.50,z:1.30,h:0,rx:PI/2,w:.5,t:j?.027:.09,slab:j===0};}
 if(j===0){const a=ez(m,t0,t0+.8),x=lerp(259.9,269.8,seg(m,t0+.4,t0+6));return x>269.7?null:{x,y:lerp(32.4,30.7,a),z:lerp(1.25,.48,a),h:0,rx:lerp(PI/2,0,a),w:.4,t:.09,slab:true};}
 const f=ez(m,t0,t0+.7),x=lerp(259.9,284,seg(m,t0+.3,t0+10)),edged=clamp((x-272.4)/1.6);
 if(m<t0+10)return{x,y:lerp(32.45,32.25,f),z:lerp(1.2,.915,f),h:0,rx:lerp(PI/2,0,f),w:lerp(.52,.30,edged),t:.027,bark:1-edged};
 const s=m-t0-10,side=(k*3+j)%4,Y=j===1&&k===0?PACK[1]:[23.2,27,23.4,27.2][side],X=j===1&&k===0?PACK[0]:[288.6,288.6,279.4,279.4][side],ty=(32.25-Y)/.80,pull=seg(s,ty,ty+1.5);
 if(s>ty+1.5)return null;return{x:lerp(284,X,ez(s,ty,ty+1.5)),y:lerp(32.25,Y,clamp(s/ty)),z:lerp(.86,1.0+.3*Math.sin(pull*PI),0)+.35*Math.sin(pull*PI),h:0,rx:0,w:.30,t:.027};
}
export const board=soft(board0,(n,k,j)=>[BT(j)+KD[k],BT(j)+KD[k]+10]);
const FKM=track([[194,288.6,18.8,90,.05],[198,288.6,21.6,90,.02],[199.2,288.6,21.6,90,.02],[200.4,288.6,21.6,90,.35],[203.2,292.2,16.2,180,.5],[205.6,289.5,13.4,-90,1.75],[207,289.5,10.6,-90,1.75],[208.4,289.5,10.6,-90,1.42],[209,289.5,10.6,-90,1.36],[211.6,292.2,15.8,180,.6],[214,288.6,18.8,90,.05],[242,288.6,18.8,90,.05]]);
export const fkMill=u=>FKM(((u-194)%T+T)%T+194);
// ---------------------------------------------------------------- the drying yard
export const AIR=n=>[[414,24.2],[408,24.2]][((n%2)+2)%2],KILN=[439.9,28.8];
const F1=[0,1].map(i=>{const[ax]=AIR(i),r=ax>410?[409.6,16.6,0]:[417,16.6,180];return track([[228,413,14,-90,1.75],[231,413,10.6,-90,1.36],[232,413,10.6,-90,1.36],[233.2,413,10.6,-90,1.8],[236,...r,1.0],[238.6,ax,20.4,90,.8],[240,ax,22.6,90,.8],[241.2,ax,22.6,90,.45],[241.6,ax,22.6,90,.40],[244,ax-4.6,17.2,0,.3],[248.6,434.4,17.6,2,.3],[250.8,439.9,23.2,90,.4],[252.2,439.9,27.2,90,.4],[253.2,439.9,27.2,90,.4],[254,439.9,27.2,90,.7],[256.8,445,18.6,180,.7],[261.4,414.5,14.6,182,1.2],[263.2,408.5,10.6,-90,1.75],[264.6,408.5,10.6,-90,1.40],[265,408.5,10.6,-90,1.36],[268.4,413,16.6,180,1.0],[271,409,18.5,140,.5],[273,413,14,-90,.9]]);});
const F2=[0,1].map(i=>{const[ax]=AIR(i);return track([[299,ax,19.5,90,.3],[302.6,ax,22.6,90,.38],[303.4,ax,22.6,90,.38],[304.4,ax,22.6,90,.75],[307,ax-4.6,18.2,0,.6],[311.6,434.4,19.4,2,.6],[313.6,439.9,23.6,90,.7],[315,439.9,27.2,90,.75],[316,439.9,27.2,90,.42],[316.4,439.9,27.2,90,.36],[319.2,445,19.2,180,.3],[324,424,19.6,180,.3],[326,424,19.6,180,.3],[343,424,19.6,180,.3]]);});
export function fkDry1(t){const n=Math.floor((t-228)/T);return{...F1[((n%2)+2)%2](t-n*T),n};}
export function fkDry2(t){const n=Math.floor((t-299)/T);return{...F2[((n%2)+2)%2](t-n*T),n};}
export const kilnDoor=t=>{const u=((t-346)%T+T)%T;return ez(u,0,2.4)*(1-ez(u,20.5,23));};      // 1 = open
// ---------------------------------------------------------------- the chair shop
const FKW=track([[377,520.5,14,-90,1.7],[380,520.5,10.6,-90,1.36],[381,520.5,10.6,-90,1.36],[382.2,520.5,10.6,-90,1.8],[385,516.4,16.2,0,1.0],[388,524,22.4,42,.5],[390,531.6,24.2,0,.3],[391,531.6,24.2,0,.02],[391.6,531.6,24.2,0,0],[395,519,24.0,8,.2],[399,517.6,19,-80,.4],[402,520.5,14,-90,1.0],[425,520.5,14,-90,1.7]]);
export const fkShop=u=>FKW(((u-377)%T+T)%T+377);
// the pack of boards made from (among others) tree n
const inFork=(f,lift)=>({x:f.x+Math.cos(f.h)*1.6,y:f.y+Math.sin(f.h)*1.6,z:floor(f.x,f.y)+f.e+.12,h:f.h-PI/2});
function pack0(n,u){
 if(u<150)return null;const t=n*T+u,G=(x,y,z,o={})=>({x,y,z,h:0,n:22,dry:0,...o});
 if(u<199.2)return G(...PACK,.10,{n:Math.max(1,Math.round(22*seg(u,150,197))),where:'stack'});
 if(u<209)return{...inFork(fkMill(u)),n:22,dry:0,where:'stack'};
 if(u<232){const q=FLAT.at(u);if(!q)return null;const tr=onTrailer(q,4.35);return{...place(tr,-6.65,0,1.42),h:tr.h,p:tr.p,n:22,dry:0,where:q.x>400?'yardin':'haul2'};}
 if(u<241.2){return{...inFork(fkDry1(t)),n:22,dry:0,where:'yardin'};}
 const[ax,ay]=AIR(n);if(u<303.4)return G(ax,ay,.42,{dry:.62*seg(u,241,300),where:'air'});
 if(u<316)return{...inFork(fkDry2(t)),n:22,dry:.62,where:'air'};
 if(u<349.2)return G(...KILN,.42,{dry:lerp(.62,1,seg(u,320,346)),where:'kiln'});
 if(u<360.6)return{...inFork(fkDry1(t)),n:22,dry:1,where:'dryout'};
 const w=u-96;if(u<477-96){const q=FLAT.at(w);if(!q)return null;const tr=onTrailer(q,4.35);return{...place(tr,-11.15,0,1.42),h:tr.h,p:tr.p,n:22,dry:1,where:q.x>520?'shopin':'haul3'};}
 if(u<391){return{...inFork(fkShop(u)),n:22,dry:1,where:'shopin'};}
 if(u<439)return{x:533.2,y:24.2,z:.17,h:PI/2,n:Math.max(1,Math.round(22*(1-seg(u,394,438)))),dry:1,where:'shopin'};return null;
}
export const pack=soft(pack0,()=>[199.2,209,232,241.2,303.4,316,349.2,360.6,381,391]);
// the pieces that become chair n: list of {k:kind,x,y,z,h,rx,sx,sy,sz,fin}
export const DESK=[941,29];export const SPOT=[925.2,29.4,-105*D2],side=n=>(n&1)*3.1,BENCH=[950.6,38.6,.76];
const hop=(u,a,b,p,q,up=0)=>{const f=ez(u,a,b);return[lerp(p[0],q[0],f),lerp(p[1],q[1],f),lerp(p[2],q[2],f)+up*Math.sin(f*PI)];};
function parts0(n,u){
 const o=[],B=(x,y,z,l,w,t,h=0,rx=0,dry=1)=>o.push({k:'board',x,y,z,h,rx,sx:l,sy:w,sz:t,dry});
 if(u<393.5||u>462)return o;
 if(u<398.2){const p=hop(u,393.6,395.6,[533.2,24.2,1.15],[534.9,27,.955],.35),s=ez(u,395.6,398);B(p[0]+s*1.2,p[1],p[2],3.0,.30,.027,PI/2*(1-ez(u,393.6,395.6)));return o;}
 if(u<411){for(let i=0;i<4;i++){const c=398.2+i*.55,g=ez(u,c,401.6+i*.35),x0=537.3-i*.62,x1=541.9-i*.62;let x=lerp(x0,x1,g);const r=402.4+i*.7;x=lerp(x,546.6-i*.62,ez(u,r,r+1.7));const pl=405.8+i*.8;x=lerp(x,552.3-i*.6,ez(u,pl,pl+2.2));const w=u>r+1?.28:.30;B(x,27,.955,.6,w,lerp(.027,.022,ez(u,pl+1,pl+1.4)));}return o;}
 if(u<422){for(let i=0;i<4;i++){const f=hop(u,411+i*.5,412.6+i*.5,[552.3-i*.6,27,.955],[555.25,27.44+i*.115,.995+i*.02],.3);B(f[0],f[1],f[2],lerp(.6,.52,ez(u,411+i*.5,412.6+i*.5)),.118,.024,0,.14*ez(u,412,413));}return o;}
 // seat panel, then a carved seat; legs and slats meet it at the bench
 const seat=(x,y,z,h,c)=>o.push({k:c>.5?'seat':'blank',x,y,z,h,fin:0});
 if(u<424.6){const c=runner1(u);seat(c.x+Math.cos(c.h)*.42,c.y+Math.sin(c.h)*.42,1.05,c.h,0);return o;}
 if(u<434.4){seat(561.2,28,.89,0,seg(u,425,434));return o;}
 if(u<440.4){const c=runner1(u);seat(c.x+Math.cos(c.h)*.42,c.y+Math.sin(c.h)*.42,1.05,c.h,1);return o;}
 if(u<445){seat(575,27.35,.92,Math.sin(u*2)*.12,1);return o;}
 if(u<447){const c=runner1(u);seat(c.x+Math.cos(c.h)*.42,c.y+Math.sin(c.h)*.42,1.05,c.h,1);return o;}
 const sx=582.4,sy=27.35;o.push({k:'seat',x:sx,y:sy,z:lerp(.80,.75+.455,ez(u,449.5,451.5)),h:-PI/2,fin:0});if(u>449)o.push({k:'legs',x:sx,y:sy,z:.75+.9*(1-ez(u,449,451.4))*0,h:-PI/2,fin:0,grow:ez(u,449,451.4)});if(u>454)o.push({k:'back',x:sx,y:sy,z:.75+.5*(1-ez(u,454,456)),h:-PI/2,fin:0});return o;
}
const mid=a=>{const m={x:0,y:0,z:0,h:a[0].h};for(const q of a){m.x+=q.x/a.length;m.y+=q.y/a.length;m.z+=q.z/a.length;}return m;};
const partsMid=soft((n,u)=>{const a=parts0(n,u);return a.length?mid(u<449?a:a.slice(0,1)):null;},()=>[422,424.6,434.4,440.4,445,447]);
export function parts(n,u){const a=parts0(n,u);if(u<422||u>=449||!a.length)return a;const s=partsMid(n,u);for(const q of a){q.x=s.x;q.y=s.y;q.z=s.z;q.h=s.h;}return a;}
// the finished chair, or the box it is in
function chair0(n,u){
 if(u<462)return null;const c=(x,y,z,h,fin,o={})=>({x,y,z,h,fin,...o}),carry=(q,o)=>({x:q.x+Math.cos(q.h)*.50,y:q.y+Math.sin(q.h)*.50,z:floor(q.x,q.y)+.42,h:q.h+PI/2,...o});
 if(u<464.8)return carry(runner2(u),{fin:0,where:'finish'});
 if(u<475.4)return c(591.4,28.2,.46,-PI/2+(u-464.8)*1.2*sm(464.8,466,u),seg(u,466,474),{where:'finish'});
 if(u<477.8)return carry(runner2(u),{fin:1,where:'inspect'});
 if(u<484.6)return c(598.2,27.35,.55,-PI/2+ez(u,479,483)*PI*2,1,{where:'inspect'});
 if(u<487)return carry(runner2(u),{fin:1,where:'box'});
 if(u<488.6)return c(603.6,27.9,.85,-PI/2,1,{where:'box',drop:1});
 if(u<492)return{x:603.6,y:27.9,z:.85,h:0,box:1,where:'box'};
 if(u<499.4){const q=dockhand(u);return{x:q.x+Math.cos(q.h)*1.15,y:q.y+Math.sin(q.h)*1.15,z:floor(q.x+Math.cos(q.h)*1.15,q.y)+.27,h:q.h,box:1,cart:1,where:'dock'};}
 if(u<DK+3.6){const q=SEMI.at(u);if(!q)return null;const tr=onTrailer(q,5.55,13.8,6);return{...place(tr,-10.8,.0,1.24),h:tr.h,p:tr.p,box:1,where:q.x>960&&u>DK-14?'storedock':q.x>690&&q.x<860?'highway':'haul4'};}
 if(u<DK+12.4){const q=receiver(u);return{x:q.x+Math.cos(q.h)*1.15,y:q.y+Math.sin(q.h)*1.15,z:floor(q.x+Math.cos(q.h)*1.15,q.y+Math.sin(q.h)*1.15)+.27,h:q.h,box:1,cart:1,where:'storedock'};}
 if(u<DK+15)return{x:BENCH[0],y:BENCH[1],z:BENCH[2],h:0,box:1,where:'unbox'};
 if(u<DK+24.6)return c(...BENCH,-PI/2+ez(u,DK+18,DK+23)*2*PI,1,{where:'unbox',lift:1-ez(u,DK+15,DK+17)});
 if(u<DK+37)return carry(seller(u,n),{fin:1,where:'floor'});
 if(u<DK+85)return c(SPOT[0]+side(n),SPOT[1],.066,SPOT[2],1,{where:'floor',tag:1});
 if(u<DK+98.4)return carry(buyer(u,n),{fin:1,where:'home'});
 const q=BUYER[((n%2)+2)%2].at(u);if(!q)return null;const p=tractorPose(q,3.4),bed={...place(p,-3.98,0,.878),h:p.h+PI/2,p:0,fin:1,where:'home'};if(u>=DK+100)return bed;
 // up, over the tailgate, and down onto the bed floor
 const a=carry(buyer(DK+98.399,n),{}),f=sm(DK+98.7,DK+99.7,u),up=sm(DK+98.4,DK+99.1,u)*(1-sm(DK+99.4,DK+100,u)),z=lerp(a.z,bed.z,f);return{...bed,x:lerp(a.x,bed.x,f),y:lerp(a.y,bed.y,f),z:lerp(z,1.50,up),h:a.h+wrap(bed.h-a.h)*f};
}
export const chair=soft((n,u)=>u<462?{x:582.4,y:27.35,z:.75,h:-PI/2,fin:0}:chair0(n,u),()=>[462,464.8,475.4,477.8,484.6,487,488.6,492,499.4,DK+3.6,DK+12.4,DK+15,DK+24.6,DK+37,DK+85,DK+98.4],0,462);
// ---------------------------------------------------------------- people on their feet. walk(keys): [t,x,y] stand, [t,x,y,heading,clip]
// a clip named on a waypoint starts there. 'carry' and 'cart' last until the next waypoint that names something else. A sixth value of 1: the cart waits in front of them.
function walker(keys,period=T){
 const K=keys.map(k=>({t:k[0],x:k[1],y:k[2],h:k[3]===undefined?null:k[3]*D2,c:k[4]||'stand',ex:k[4]!==undefined,near:!!k[5]})),t0=K[0].t,N=K.length;let via='';
 for(const k of K){if(k.ex)via=k.c==='carry'||k.c==='cart'?k.c:'';k.via=via;}
 const dir=(a,b)=>Math.hypot(b.x-a.x,b.y-a.y)<.05?null:Math.atan2(b.y-a.y,b.x-a.x);
 K.forEach((k,i)=>{if(k.h!==null)return;const p=dir(K[(i+N-1)%N],k),q=dir(k,K[(i+1)%N]);k.h=p===null?q??0:q===null?p:alerp(p,q,.5);});      // round a corner instead of snapping
 return u=>{const v=((u-t0)%period+period)%period+t0;let i=0;while(i<N-1&&v>=K[i+1].t)i++;const a=K[i],b=K[i+1]||{...K[0],t:t0+period},d=Math.hypot(b.x-a.x,b.y-a.y),D=b.t-a.t,cart=a.via==='cart',near=cart||a.near;
  if(d<.05){const w=Math.min(.7,D);return{x:a.x,y:a.y,h:alerp(a.h,b.h,sm(b.t-w,b.t,v)),c:a.via==='carry'?'hold':a.c,s:0,cart,near};}
  const f=seg(v,a.t,b.t),h=Math.atan2(b.y-a.y,b.x-a.x),w=Math.min(.55,D/2),g=v-a.t<w?alerp(a.h,h,sm(0,1,(v-a.t)/w)):b.t-v<w?alerp(h,b.h,sm(0,1,1-(b.t-v)/w)):h;return{x:lerp(a.x,b.x,f),y:lerp(a.y,b.y,f),h:g,c:cart?'push':a.via==='carry'?'carry':'walk',s:d*f,cart,near};};
}
const ahead=q=>({x:q.x+Math.cos(q.h)*1.15,y:q.y+Math.sin(q.h)*1.15,h:q.h,s:q.s});
const runner1=walker([[420,555.2,26.2,90,'stand'],[422,555.2,26.2,90,'carry'],[424.6,561.2,26.35,90,'stand'],[434.4,561.2,26.35,90,'carry'],[440.4,575,26.3,90,'stand'],[445,575,26.3,90,'carry'],[447,582.4,26.2,90,'stand'],[448,582.4,25.4],[463,555.2,24.8,90,'stand']]);
const runner2=walker([[460.4,582.4,26.2,90,'stand'],[462,582.4,26.2,90,'carry'],[464.8,591.4,27.1,90,'stand'],[466,591.4,25.4],[467.4,594.6,25.2,130,'coffee'],[474,594.6,25.2],[475.4,591.4,27.1,90,'carry'],[477.8,598.2,26.25,90,'stand'],[484.6,598.2,26.25,90,'carry'],[487,603.6,26.6,90,'lift'],[492.4,603.6,26.6,90,'stand'],[494,601.6,25.2],[506,584,25.2]]);
// the dock hand waits by the cart, runs each box into the trailer and is out again before the semi pulls away
const dockhand=walker([[487.5,600.6,30.1,0,'coffee',1],[491.4,600.6,30.1,0,'lift',1],[493.4,600.6,30.1,0,'cart'],[499,614.6,30.1,0,'lift',1],[500.1,614.6,30.1,180,'cart'],[503.4,607.4,30.1],[509,600.6,30.1,0,'coffee',1]]);
const receiver=walker([[DK+.6,957.5,32,0,'cart'],[DK+3.4,964.3,32,0,'lift',1],[DK+3.9,964.3,32,180,'cart'],[DK+9.6,948.7,32],[DK+10.4,948.6,33.4],[DK+12.4,950.6,35.7,90,'lift',1],[DK+14,950.6,35.7,90,'cart'],[DK+15.4,952.3,35.2,0,'stand'],[DK+16.8,952,37.2,110,'stand'],[DK+18,952,37.2,110,'clip'],[DK+24,952,37.2,90,'stand'],[DK+25.4,952.3,35.2,0,'cart'],[DK+28.2,948.5,34.0],[DK+29.4,948.9,32],[DK+34,957.5,32,0,'coffee',1],[DK+47.6,957.5,32,0,'stand',1]]);
// a cart is in front of whoever has it, or standing where it was left
const cartAt=(w,left)=>{const q=ahead(w(left));return t=>{const p=w(t);return p.near?ahead(p):{...q,s:0};};};
export const cart1=t=>ahead(dockhand(t)),cart2=cartAt(receiver,DK+15.4-1e-3);
const sellerW=walker([[DK+20,947.8,37.6],[DK+22,949.6,37.35,60,'point'],[DK+24.6,950.6,37.1,90,'carry'],[DK+26.4,948,34.7],[DK+28,944,34.4],[DK+31,936.4,31.2],[DK+35.6,926,30.2],[DK+37,925.35,29.9,-105,'stand'],[DK+38,926.6,30.6,200,'clip'],[DK+42,926.6,30.6],[DK+47,939.6,31.0,-95,'clip'],[DK+58,939.6,31.0],[DK+66,944.8,34.4]]);
const buyerW=[0,1].map(i=>{const I=i*3.1,[ax,ay]=i?[935.0,17.2]:[929.0,17.6],[tx,ty,th]=i?[934.5,13.5,62]:[927.95,14,53];return walker([[DK+44,ax,ay],...(i?[[DK+45.6,933.2,20.2]]:[]),[DK+50,923,22.6],[DK+52,923.2,25],[DK+55.4,925+I,28.0,95,'point'],[DK+58,925+I,28.0,95,'stand'],[DK+59,925.25+I,28.95,-105,'sit0'],[DK+60.7,925.25+I,28.95,-105,'sit1'],[DK+69,925.25+I,28.95,-105,'sit2'],[DK+70.7,925.25+I,28.95,-105,'stand'],[DK+71.2,925.25+I,28.95],[DK+72,926+I,28.2],[DK+77,939.9,28.85,85,'point'],[DK+79.6,939.9,28.85,85,'stand'],[DK+84,926.2+I,28.4],[DK+85,925.6+I,28.85,130,'carry'],[DK+88,923.2,25.2],[DK+89.6,923.1,22.4],...(i?[[DK+94.4,932.6,20.3],[DK+96.4,933.4,16.4]]:[]),[DK+98.4,tx,ty,th,'lift'],[DK+99.9,tx,ty,th,'stand'],...(i?[[DK+100.9,933.6,14.9]]:[[DK+100.8,927.1,15.4]]),[DK+102.3,ax,ay]],96);});
// every second buyer parks one place further along
const seller=(u,n=0)=>{const q=sellerW(u);if(n&1)q.x+=side(n)*sm(DK+31,DK+35.6,u)*(1-sm(DK+42,DK+47,u));return q;};
const buyer=(u,n=0)=>buyerW[((n%2)+2)%2](u);
export {runner1,runner2,dockhand,receiver,seller,buyer};
const feller=n=>{const[x,y]=spotOf(n),[a,b]=spotOf(n+1);return walker([[0,x,y-.80,90,'stand'],[3,x,y-.80,90,'saw'],[16.4,x,y-.80,90,'hammer'],[20.4,x,y-.80,90,'stand'],[21,x+.2,y-1.2],[23,x+3,y-3.4,150,'stand'],[27,x+3,y-3.4],[31.4,x-9.6,y-1.05,90,'saw'],[34.4,x-9.6,y-1.05,90,'stand'],[35,x-9.6,y-1.05],[48,a,b-.80,90,'stand']],1e6);};
const F_=FELL.map((_,i)=>feller(i));export const fellerAt=t=>{const n=Math.floor(t/T);return{...F_[((n%8)+8)%8](t-n*T),n};};
export const chainsawOn=t=>{const u=((t%T)+T)%T;return(u>3&&u<16.4)||(u>31.4&&u<34.4);};
// Everyone else keeps a place. [person, x, y, heading, clip, phase, height]; a function gives a pose that moves with a machine.
export const CREW=[
 ['trucker',75.6,8.6,215,'clip',0,,'Log truck driver'],['sawyer',79,9.4,95,'coffee',.3,,'Logger on a break'],['feller',76.4,9.4,80,'coffee',.7,,'Logger on a break'],
 ['sawyer',250.3,28.75,90,'drive',0,.62,'Head sawyer'],['operator',241.6,31.4,90,'point',.2,,'Debarker operator'],['trucker',216.8,12.4,150,'clip',.4,,'Log scaler'],['maker',272.4,30.4,90,'push',.3,,'Edger operator'],['joiner',281.3,28.6,0,'push',.6,,'Trim saw operator'],['sawyer',287.0,24.9,185,'lift',.1,,'Green chain puller'],['maker',280.6,25.3,0,'lift',.55,,'Green chain puller'],['grader',287.2,16.4,150,'clip',.3,,'Lumber inspector'],['operator',279.3,17.2,20,'coffee',.6,,'Mill hand on a break'],['feller',264.6,23.0,250,'stand',.2,,'Saw filer'],
 ['grader',456.8,24.95,90,'clip',0,,'Kiln operator'],['maker',427.6,14.2,170,'coffee',.4,,'Yard hand on a break'],['trucker',427.2,11.6,200,'stand',.7,,'Flatbed driver'],
 ['joiner',536.6,25.75,90,'push',.1,,'Chop saw operator'],['maker',543.4,25.45,90,'push',.5,,'Rip saw operator'],['grader',550.0,25.8,95,'clip',.2,,'Planer operator'],['joiner',557.4,26.45,90,'bench',.7,,'Glue-up'],['operator',563.7,26.15,90,'clip',.4,,'CNC operator'],['maker',568.2,26.2,90,'bench',.35,,'Leg and slat maker'],['grader',577.8,26.5,90,'bench',.15,,'Sander'],['maker',584.3,26.5,90,'bench',.8,,'Chair assembler'],['joiner',586.2,26.45,90,'bench',.4,,'Chair assembler'],['maker',589.9,26.5,50,'spray',0,,'Finish sprayer'],['grader',600.2,26.7,115,'clip',.6,,'Final inspector'],['operator',605.6,26.95,90,'lift',.25,,'Packer'],['seller',560.8,39.6,100,'coffee',.1,,'Shop office, on a break'],['trucker',559.2,39.4,70,'coffee',.6,,'Semi driver on a break'],['operator',567.6,37.6,90,'lift',.6,,'Steam bender'],
 ['operator',769.0,-23.55,90,'clip',.2,.05,'Weigh station officer'],['grader',772.4,-23.7,100,'stand',.5,.05,'Weigh station officer'],
 ['clerk',940.9,31.05,-95,'clip',.4,,'Order desk'],['shopper',918.6,31.9,75,'stand',.2,,'Shopper'],['trucker',905.3,30.6,85,'point',.6,,'Shopper'],['guest',932.4,31.7,100,'coffee',.8,,'Shopper'],['shopper',909.2,43.6,120,'coffee',.1,,'Shopper'],['elder',921.4,46.7,-90,'sit',.0,.02,'Shopper']];
// ---------------------------------------------------------------- the days, as they really are, and what is happening
const DAYS=[[-400,0],[0,0],[20.5,0],[104,1],[126,1],[158,4],[199,5],[230,6],[241,6],[303,71],[316,72],[349,82],[381,84],[392,90],[422,91],[462,94],[475,95],[499,97],[DK,98],[DK+37,99],[DK+85,104],[2000,104]];
export function day(u){let i=0;while(i<DAYS.length-2&&u>=DAYS[i+1][0])i++;const[a,d]=DAYS[i],[b,e]=DAYS[i+1];return Math.floor(lerp(d,e,clamp((u-a)/(b-a))));}
export const STAGES=[
 [-30,'Still standing','harvest','standing'],[0,'The feller looks up','harvest','fell'],[3,'Cutting the notch','harvest','fell'],[9,'The back cut','harvest','fell'],[16.4,'Driving the wedge','harvest','fell'],[20.5,'Timber','harvest','fell'],[27,'Taking the top off','harvest','fell'],[36,'The skidder hooks on','harvest','skid'],[42,'Dragged to the landing','harvest','skid'],[62,'Cut into three logs','harvest','buck'],[74.5,'Loading the truck','harvest','load'],
 [104.5,'On the road to the mill','harvest','haul'],[122,'Off the truck','sawmill','unload'],[142,'On the log deck','sawmill','deck'],[148.4,'Bark comes off','sawmill','debark'],[155.2,'The head saw','sawmill','saw'],[163.4,'A board','sawmill','edge'],[173.4,'Trimmed and graded','sawmill','grade'],[186.6,'Stacked with sticks','sawmill','stack'],[199,'Loaded green','sawmill','stack'],[211,'On the road to dry','sawmill','haul2'],
 [226,'Into the yard','drying','yard'],[241,'Drying in the wind','drying','air'],[302.6,'Into the kiln','drying','kiln'],[319,'In the kiln','drying','kiln'],[347,'Out, dry','drying','kiln'],[360.6,'On the road to the shop','drying','haul3'],
 [377,'Lumber in','workshop','lumber'],[393.5,'Cut to length','workshop','rough'],[402.4,'Ripped and planed','workshop','rough'],[411,'Glued into a seat','workshop','glue'],[424.6,'The seat is carved','workshop','cnc'],[440.4,'Sanded','workshop','sand'],[447,'Put together','workshop','assemble'],[462,'Finish goes on','workshop','finish'],[475.4,'Checked','workshop','inspect'],[484.6,'Boxed and numbered','workshop','box'],[491.6,'Onto the semi','workshop','dock'],[502,'Leaving the shop','workshop','haul4'],
 [516,'The interstate','highway','scale'],[DK-14,'Backing up to the store','store','dock'],[DK+3,'Off the truck','store','dock'],[DK+13,'Out of the box','store','unbox'],[DK+24.6,'Out to the floor','store','floor'],[DK+37,'On the floor','store','floor'],[DK+59,'Somebody sits down','store','sit'],[DK+70.7,'Sold','store','sold'],[DK+85,'Going home','store','home']];
export function stage(u){let i=0;while(i<STAGES.length-1&&u>=STAGES[i+1][0])i++;return{i,t:STAGES[i][0],name:STAGES[i][1],zone:STAGES[i][2],key:STAGES[i][3]};}
// the thing to look at for tree n
function focus0(n,u){
 if(u<20.5){const[x,y]=spotOf(n);return{x,y,z:ground(x,y)+(u<0?3.2:lerp(3.2,1.5,ez(u,1,4))*1+ez(u,16.4,20)*4),r:u<2||u>17?9:3.2};}
 if(u<36){const s=stem(n,u);const f=ez(u,24,29);return{x:s.x-5*f,y:s.y,z:s.z+lerp(4,.6,ez(u,20.5,24)),r:lerp(10,6.5,f)};}
 if(u<62){const s=stem(n,u);return{x:s.x+Math.cos(s.h)*2,y:s.y+Math.sin(s.h)*2,z:s.z+.9,r:7.5};}
 if(u<163.4){const l=log(n,0,u);if(l){const c=Math.cos(l.p)*LL/2;return{x:l.x+Math.cos(l.h)*c,y:l.y+Math.sin(l.h)*c,z:l.z,r:u<104?7.5:u<122?11:u<142?7:u<148?5:4.4};}}
 if(u<186.8){const b=board(n,0,1,u);if(b)return{x:b.x,y:b.y,z:b.z,r:4.2};}
 if(u<394){const p=pack(n,u);if(p)return{x:p.x,y:p.y,z:p.z+.6,r:p.where[0]==='h'?12:u<200?4:p.where==='air'||p.where==='kiln'?7:6.2};}
 if(u<462){const p=parts(n,u);if(p.length){let x=0,y=0,z=0;for(const q of p){x+=q.x;y+=q.y;z+=q.z;}return{x:x/p.length,y:y/p.length,z:z/p.length+(u>449?.35:0),r:u<411?3.4:2.7};}}
 const c=chair(n,u);if(c)return{x:c.x,y:c.y,z:c.z+.55,r:c.where==='haul4'||c.where==='highway'?15:c.where==='storedock'&&u<DK+3.6?13:c.where==='home'?(u>DK+99?8:4.4):3};
 return null;
}
export const focus=soft(focus0,()=>[20.5,36,62,163.4,186.8,394,398.2,411,422,447,449,454,462,488.6],0,-1e9,1.6);
export const alive=u=>u<DK+128;
