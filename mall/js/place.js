// Where things are: floors, walls you can not walk through, shops, and the way from one to another.
import {clamp} from './stage.js';
const PI=Math.PI,D2=PI/180,T36=Math.tan(36*D2);export const UP=5.5;
export const TH=k=>(-90+72*k)*D2,C5=[0,1,2,3,4].map(k=>[Math.cos(TH(k)),Math.sin(TH(k))]);
export const pd=(x,y)=>{let m=-1e9;for(const[c,s]of C5)m=Math.max(m,x*c+y*s);return m;};
export const sideOf=(x,y)=>{let m=-1e9,b=0;C5.forEach(([c,s],k)=>{const d=x*c+y*s;if(d>m){m=d;b=k;}});return b;};
// a side's own terms: x = right as you face the shops, y = outward
export const toSide=(k,x,y)=>{const[c,s]=C5[k];return[x*s-y*c,x*c+y*s];};
export const fromSide=(k,x,y)=>{const[c,s]=C5[k];return[x*s+y*c,-x*c+y*s];};
export class Place{
 constructor(info){this.i=info;this.cell=new Map();this.dyn=[];info.solid.forEach(q=>this.box(q));
  for(const e of info.esc){const dx=e.b[0]-e.a[0],dy=e.b[1]-e.a[1];e.L=Math.hypot(dx,dy);e.d=[dx/e.L,dy/e.L];}
  this.zones=info.zones;this.byId=Object.fromEntries(info.zones.map(z=>[z.id,z]));this.graph();}
 // one solid thing: middle, half sizes, turn, bottom, top
 box(q){const[x,y,hx,hy,a]=q,c=Math.cos(a),s=Math.sin(a),ex=Math.abs(hx*c)+Math.abs(hy*s)+.5,ey=Math.abs(hx*s)+Math.abs(hy*c)+.5,b=[x,y,hx,hy,c,s,q[5],q[6]];for(let i=Math.floor((x-ex)/3);i<=Math.floor((x+ex)/3);i++)for(let j=Math.floor((y-ey)/3);j<=Math.floor((y+ey)/3);j++){const k=i*1000+j;(this.cell.get(k)||this.cell.set(k,[]).get(k)).push(b);}}
 onEsc(x,y,z){for(const e of this.i.esc){const px=x-e.a[0],py=y-e.a[1],t=px*e.d[0]+py*e.d[1],s=Math.abs(-px*e.d[1]+py*e.d[0]);if(s>.62||t<-e.flat||t>e.L+e.flat)continue;const h=clamp(t/e.L,0,1)*UP;if(Math.abs(h-z)<1.4)return{e,t,h};}return null;}
 upper(x,y){const r=pd(x,y);if(r>35.4)return false;const k=sideOf(x,y),[u,v]=toSide(k,x,y);if(k===0||k===2||k===3){if(Math.abs(u)<4.3&&v<19)return false;}if((k===1||k===4)&&u>5.9&&u<8.15&&v>11.15)return true;return r>=14.9;}
 floor(x,y,z){const e=this.onEsc(x,y,z);if(e)return e.h;if(z>UP-1.6&&this.upper(x,y))return UP;return pd(x,y)>36.5||sideOf(x,y)===1&&pd(x,y)>34.2?-.05:0;}
 free(x,y,z,r=.30){const lo=z+.25,hi=z+1.6;for(let n=0;n<3;n++){let hit=false;const L=this.cell.get(Math.floor(x/3)*1000+Math.floor(y/3));if(L)for(const[a,b,hx,hy,c,s,z0,z1]of L){if(z1<lo||z0>hi)continue;const dx=x-a,dy=y-b,u=dx*c+dy*s,v=-dx*s+dy*c;if(Math.abs(u)>hx+r||Math.abs(v)>hy+r)continue;const pu=clamp(u,-hx,hx),pv=clamp(v,-hy,hy);let eu=u-pu,ev=v-pv,l=Math.hypot(eu,ev),nu=u,nv=v;if(l>1e-5){if(l>=r)continue;nu=pu+eu/l*r;nv=pv+ev/l*r;}else{const m=[u+hx,hx-u,v+hy,hy-v],i=m.indexOf(Math.min(...m));if(i===0)nu=-hx-r;else if(i===1)nu=hx+r;else if(i===2)nv=-hy-r;else nv=hy+r;}x=a+nu*c-nv*s;y=b+nu*s+nv*c;hit=true;}
   for(const[a,b,q,zz]of this.dyn){if(zz!==undefined&&Math.abs(zz-z)>2)continue;const dx=x-a,dy=y-b,l=Math.hypot(dx,dy),R=q+r;if(l<R&&l>1e-4){x=a+dx/l*R;y=b+dy/l*R;hit=true;}}if(!hit)break;}return[x,y];}
 blocked(x,y,z){const L=this.cell.get(Math.floor(x/3)*1000+Math.floor(y/3));if(L)for(const[a,b,hx,hy,c,s,z0,z1]of L){if(z<z0||z>z1)continue;const dx=x-a,dy=y-b;if(Math.abs(dx*c+dy*s)<hx&&Math.abs(-dx*s+dy*c)<hy)return true;}return false;}
 // which shop am I standing in?
 zone(x,y,z){const lv=z>3?1:0,k=sideOf(x,y),[u,v]=toSide(k,x,y);if(v<22.1||v>62)return null;for(const q of this.zones)if(q.side===k&&q.floor===lv&&Math.abs(u-q.x)<q.w/2&&(v<34.6||q.id==='cars'&&lv===0))return q;return null;}
 // ---- a web of walking lines, for the crew, the shoppers and the brass line on the floor
 graph(){const N=this.N=[],E=this.E=[];const add=(x,y,z,n)=>{N.push([x,y,z,n]);E.push([]);return N.length-1;},link=(a,b,m=1)=>{const d=Math.hypot(N[a][0]-N[b][0],N[a][1]-N[b][1],N[a][2]-N[b][2])*m;E[a].push([b,d]);E[b].push([a,d]);};
  this.ring=[[],[]];for(const f of[0,1])for(let k=0;k<5;k++)for(const u of[-8,0,8]){const[x,y]=fromSide(k,-u,f?20.4:19.6);this.ring[f].push(add(x,y,f*UP,'r'));}
  for(const f of[0,1]){const R=this.ring[f];for(let i=0;i<15;i++)link(R[i],R[(i+1)%15]);}
  this.node={};for(const z of this.zones){const f=z.floor,[ax,ay]=fromSide(z.side,z.x,22.6),[bx,by]=fromSide(z.side,z.x,24.0);const a=add(ax,ay,f*UP,'d'),b=add(bx,by,f*UP,'s');this.node[z.id]=b;link(a,b);let m=null,md=1e9;for(const r of this.ring[f]){const d=Math.hypot(N[r][0]-ax,N[r][1]-ay);if(d<md){md=d;m=r;}}link(a,m);}
  for(const e of this.i.esc){const at=t=>[e.a[0]+e.d[0]*t,e.a[1]+e.d[1]*t],p=add(...at(-1.9),0,'e'),q=add(...at(0),0,'e'),r=add(...at(e.L),UP,'e'),s=add(...at(e.L+2.0),UP,'e');const near=(f,n)=>{let m,md=1e9;for(const c of this.ring[f]){const d=Math.hypot(N[c][0]-N[n][0],N[c][1]-N[n][1]);if(d<md){md=d;m=c;}}return m;};
   const one=(a,b,m=1)=>E[a].push([b,Math.hypot(N[a][0]-N[b][0],N[a][1]-N[b][1],N[a][2]-N[b][2])*m]);link(p,near(0,p));link(s,near(1,s));if(e.dir>0){one(p,q);one(q,r,.6);one(r,s);}else{one(s,r);one(r,q,.6);one(q,p);}}
  for(const[n,s]of Object.entries(this.i.spots))if(/^enter-|^crew/.test(n)){const a=add(s[0],s[1],0,'n');this.node[n]=a;let m,md=1e9;for(const c of this.ring[0]){const d=Math.hypot(N[c][0]-s[0],N[c][1]-s[1]);if(d<md){md=d;m=c;}}link(a,m);}
  const c=this.court=[];for(let i=0;i<10;i++){const a=(i*36+18)*D2;c.push(add(Math.cos(a)*5.6,Math.sin(a)*5.6,0,'c'));}for(let i=0;i<10;i++){link(c[i],c[(i+1)%10]);}for(const i of[1,3,5,7,9]){let m,md=1e9;for(const r of this.ring[0]){const d=Math.hypot(N[r][0]-N[c[i]][0],N[r][1]-N[c[i]][1]);if(d<md){md=d;m=r;}}link(c[i],m,1.15);}this.node.court=c[3];
 }
 near(x,y,z){const f=z>3?1:0;let m=0,md=1e9;this.N.forEach((n,i)=>{if((n[2]>3?1:0)!==f)return;const d=Math.hypot(n[0]-x,n[1]-y);if(d<md){md=d;m=i;}});return m;}
 path(a,b){const D=new Float32Array(this.N.length).fill(1e9),P=new Int16Array(this.N.length).fill(-1),done=new Uint8Array(this.N.length);D[a]=0;for(;;){let u=-1,m=1e9;for(let i=0;i<D.length;i++)if(!done[i]&&D[i]<m){m=D[i];u=i;}if(u<0||u===b)break;done[u]=1;for(const[v,d]of this.E[u])if(D[u]+d<D[v]){D[v]=D[u]+d;P[v]=u;}}const r=[];for(let i=b;i>=0;i=P[i])r.unshift(i);return r;}
 // can you walk straight from here to there?
 open(a,b){const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,ox=-dy/l*.32,oy=dx/l*.32;for(let s=.3;s<l;s+=.45){const x=a[0]+dx*s/l,y=a[1]+dy*s/l;if(Math.abs(this.floor(x,y,a[2])-a[2])>.3)return false;for(const k of[-1,1])if(this.blocked(x+ox*k,y+oy*k,a[2]+.5))return false;}return true;}
 // the way for the gold line: it starts where you stand and only uses corners you can really see, so it never sends you backward first
 lead(from,to){const N=this.N,E=this.E,n=N.length,tie=p=>{const L=[];N.forEach((q,i)=>{const d=Math.hypot(q[0]-p[0],q[1]-p[1]);if(Math.abs(q[2]-p[2])<1&&d<13&&q[3]!=='e'&&this.open(p,q))L.push([i,d]);});return L.length?L:[[this.near(...p),1]];};const L=tie(from),T=Array.isArray(to)?tie(to):0;let b=T?-1:this.node[to];N.push(from);E.push(L);const back=[];if(b<0){b=N.length;N.push(to);E.push([]);for(const[i,d]of T){E[i].push([b,d]);back.push(i);}if(Math.abs(to[2]-from[2])<1&&this.open(from,to))E[n].push([b,Math.hypot(to[0]-from[0],to[1]-from[1])]);}const p=this.path(n,b).map(i=>N[i].slice(0,3));for(const i of back)E[i].pop();N.length=E.length=n;return p;}
 route(from,to){const a=Array.isArray(from)?this.near(...from):this.node[from],b=Array.isArray(to)?this.near(...to):this.node[to];const p=this.path(a,b).map(i=>this.N[i].slice(0,3));if(Array.isArray(from))p.unshift(from.slice(0,3));if(Array.isArray(to))p.push(to.slice(0,3));return p;}
}
// a line you can ask "where am I after s metres?"
export class Line{constructor(p){this.p=p;this.s=[0];for(let i=1;i<p.length;i++)this.s.push(this.s[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1],p[i][2]-p[i-1][2]));this.L=this.s.at(-1);}
 at(d){const{p,s}=this;d=clamp(d,0,this.L);let i=1;while(i<s.length-1&&s[i]<d)i++;if(p.length<2)return[...p[0],0];const a=p[i-1],b=p[i],l=s[i]-s[i-1]||1,t=(d-s[i-1])/l;let h=Math.atan2(b[1]-a[1],b[0]-a[0]);const c=.9;if(s[i]-d<c&&i<p.length-1){const n=p[i+1],h2=Math.atan2(n[1]-b[1],n[0]-b[0]);h+=wrap(h2-h)*.5*(1-(s[i]-d)/c);}else if(d-s[i-1]<c&&i>1){const o=p[i-2],h0=Math.atan2(a[1]-o[1],a[0]-o[0]);h-=wrap(h-h0)*.5*(1-(d-s[i-1])/c);}return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t,h];}}
export const wrap=a=>{a=(a+PI)%(2*PI);return a<0?a+PI:a-PI;};
