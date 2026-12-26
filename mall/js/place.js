// Where things are: floors, walls you can not walk through, shops, and the way from one to another.
import {clamp} from './stage.js';import {Ware} from './wareplace.js';
const PI=Math.PI,D2=PI/180,T36=Math.tan(36*D2);export const UP=5.5;
// floors: 0 is the ground, 1 is level two, and so on for as many as the building has
export const fl=z=>z>3?Math.floor((z+2.5)/UP):0,floorName=f=>'Level '+(f+1),partOf=f=>['low','up'][f]||'l'+(f+1);
export const TH=k=>(-90+72*k)*D2,C5=[0,1,2,3,4].map(k=>[Math.cos(TH(k)),Math.sin(TH(k))]);
export const pd=(x,y)=>{let m=-1e9;for(const[c,s]of C5)m=Math.max(m,x*c+y*s);return m;};
export const sideOf=(x,y)=>{let m=-1e9,b=0;C5.forEach(([c,s],k)=>{const d=x*c+y*s;if(d>m){m=d;b=k;}});return b;};
// a side's own terms: x = right as you face the shops, y = outward
export const toSide=(k,x,y)=>{const[c,s]=C5[k];return[x*s-y*c,x*c+y*s];};
export const fromSide=(k,x,y)=>{const[c,s]=C5[k];return[x*s+y*c,-x*c+y*s];};
export class Place{
 constructor(info){this.i=info;this.top=(info.levels||2)-1;for(const e of info.esc){e.z0??=0;e.z1??=UP;}this.ware=new Ware(info);this.cell=new Map();this.all=[];this.dyn=[];info.solid.forEach(q=>this.box(q));
  for(const e of info.esc){const dx=e.b[0]-e.a[0],dy=e.b[1]-e.a[1];e.L=Math.hypot(dx,dy);e.d=[dx/e.L,dy/e.L];}
  this.zones=info.zones;for(const z of this.zones)if(z.side===undefined){z.ware=1;z.floor=0;}this.byId=Object.fromEntries(info.zones.map(z=>[z.id,z]));this.graph();}
 // one solid thing: middle, half sizes, turn, bottom, top
 box(q){const[x,y,hx,hy,a]=q,c=Math.cos(a),s=Math.sin(a),ex=Math.abs(hx*c)+Math.abs(hy*s)+.5,ey=Math.abs(hx*s)+Math.abs(hy*c)+.5,b=[x,y,hx,hy,c,s,q[5],q[6]];this.all.push(b);for(let i=Math.floor((x-ex)/3);i<=Math.floor((x+ex)/3);i++)for(let j=Math.floor((y-ey)/3);j<=Math.floor((y+ey)/3);j++){const k=i*1000+j;(this.cell.get(k)||this.cell.set(k,[]).get(k)).push(b);}}
 onEsc(x,y,z){for(const e of this.i.esc){const px=x-e.a[0],py=y-e.a[1],t=px*e.d[0]+py*e.d[1],s=Math.abs(-px*e.d[1]+py*e.d[0]);if(s>.62||t<-e.flat||t>e.L+e.flat)continue;const h=e.z0+clamp(t/e.L,0,1)*UP;if(Math.abs(h-z)<1.4)return{e,t,h};}return null;}
 // is there floor under this spot, on the level you are on?
 upper(x,y,z=UP){const r=pd(x,y);if(r>35.4)return false;const k=sideOf(x,y),[u,v]=toSide(k,x,y),f=fl(z);if(f>1){const o=this.i.open_?.[f+1];return r>=14.9&&!(o&&(k===1||k===4)&&u>o[0]&&u<o[1]&&v<o[2]);}if(k===0||k===2||k===3){if(Math.abs(u)<4.3&&v<19)return false;}if((k===1||k===4)&&u>5.9&&u<8.15&&v>11.15)return true;return r>=14.9;}
 // the snow outside is deeper than the ground under it: a height every half metre, in centimetres (build/snow.mjs)
 snow(x,y){for(const[x0,y0,w,h,d]of this.i.snow||[]){const u=x*2-x0,v=y*2-y0,i=Math.floor(u),j=Math.floor(v);if(i<0||j<0||i>=w-1||j>=h-1)continue;const a=u-i,b=v-j,k=j*w+i;return((d[k]*(1-a)+d[k+1]*a)*(1-b)+(d[k+w]*(1-a)+d[k+w+1]*a)*b)/100;}return 0;}
 floor(x,y,z){const f=this.flat(x,y,z);return f===-.05?Math.max(f,this.snow(x,y)):f;}
 flat(x,y,z){if(z<2)for(const q of this.i.raise_||[])if(x>q[0]&&x<q[2]&&y>q[1]&&y<q[3])return q[4];const w=this.ware.at(x,y,z);if(w)return this.ware.floor(x,y,w);const e=this.onEsc(x,y,z);if(e)return e.h;for(let f=Math.min(this.top,Math.floor((z+1.6)/UP));f>0;f--)if(z>f*UP-1.6&&this.upper(x,y,f*UP))return f*UP;return pd(x,y)>36.5||sideOf(x,y)===1&&pd(x,y)>34.2?-.05:0;}
 // a step from here to there in short pieces, so a big step on a slow phone can not jump over a thin wall
 go(x,y,X,Y,z,r=.30){const n=Math.min(40,Math.ceil(Math.hypot(X-x,Y-y)/.13));if(n<2)return this.free(X,Y,z,r);const dx=(X-x)/n,dy=(Y-y)/n;for(let i=0;i<n;i++)[x,y]=this.free(x+dx,y+dy,z,r);return[x,y];}
 free(x,y,z,r=.30){const lo=z+.25,hi=z+1.6;for(let n=0;n<3;n++){let hit=false;const L=this.cell.get(Math.floor(x/3)*1000+Math.floor(y/3));if(L)for(const[a,b,hx,hy,c,s,z0,z1]of L){if(z1<lo||z0>hi)continue;const dx=x-a,dy=y-b,u=dx*c+dy*s,v=-dx*s+dy*c;if(Math.abs(u)>hx+r||Math.abs(v)>hy+r)continue;const pu=clamp(u,-hx,hx),pv=clamp(v,-hy,hy);let eu=u-pu,ev=v-pv,l=Math.hypot(eu,ev),nu=u,nv=v;if(l>1e-5){if(l>=r)continue;nu=pu+eu/l*r;nv=pv+ev/l*r;}else{const m=[u+hx,hx-u,v+hy,hy-v],i=m.indexOf(Math.min(...m));if(i===0)nu=-hx-r;else if(i===1)nu=hx+r;else if(i===2)nv=-hy-r;else nv=hy+r;}x=a+nu*c-nv*s;y=b+nu*s+nv*c;hit=true;}
   for(const[a,b,q,zz]of this.dyn){if(zz!==undefined&&Math.abs(zz-z)>2)continue;const dx=x-a,dy=y-b,l=Math.hypot(dx,dy),R=q+r;if(l<R&&l>1e-4){x=a+dx/l*R;y=b+dy/l*R;hit=true;}}if(!hit)break;}return[x,y];}
 blocked(x,y,z){const L=this.cell.get(Math.floor(x/3)*1000+Math.floor(y/3));if(L)for(const[a,b,hx,hy,c,s,z0,z1]of L){if(z<z0||z>z1)continue;const dx=x-a,dy=y-b;if(Math.abs(dx*c+dy*s)<hx&&Math.abs(-dx*s+dy*c)<hy)return true;}return false;}
 // how far is it to the warehouse? 0 = inside
 toWare(x,y){const b=this.i.ware?.box;if(!b)return 1e9;const dx=x-b[0],dy=y-b[1],c=Math.cos(b[2]),s=Math.sin(b[2]);return Math.hypot(Math.max(0,Math.abs(dx*c+dy*s)-b[3]/2),Math.max(0,Math.abs(-dx*s+dy*c-b[4]/2)-b[4]/2));}
 // which shop am I standing in?
 zone(x,y,z){const w=this.ware.at(x,y,z);if(w)return this.ware.zone(x,y,w);const lv=fl(z),k=sideOf(x,y),[u,v]=toSide(k,x,y);if(v<22.1||v>62)return null;for(const q of this.zones)if(q.side===k&&q.floor===lv&&Math.abs(u-q.x)<q.w/2&&(v<34.6||q.id==='cars'&&lv===0))return q;return null;}
 // ---- a web of walking lines, for the crew, the shoppers and the brass line on the floor
 graph(){const N=this.N=[],E=this.E=[];const add=(x,y,z,n)=>{N.push([x,y,z,n]);E.push([]);return N.length-1;},link=(a,b,m=1)=>{const d=Math.hypot(N[a][0]-N[b][0],N[a][1]-N[b][1],N[a][2]-N[b][2])*m;E[a].push([b,d]);E[b].push([a,d]);},
  // the same, but if a table or a planter stands in the way, go around it
  road=(a,b,m=1)=>{const A=N[a],Z=N[b];if(this.open(A,Z,.4))return link(a,b,m);const L=Math.hypot(Z[0]-A[0],Z[1]-A[1])||1,ux=(Z[0]-A[0])/L,uy=(Z[1]-A[1])/L;for(const w of[.4,.25,.1])for(const o of[.8,-.8,1.4,-1.4,2.1,-2.1,2.9,-2.9,3.8,-3.8,5,-5])for(const t of[.5,.35,.65,.2,.8,.05,.95]){const q=[A[0]+ux*L*t-uy*o,A[1]+uy*L*t+ux*o,A[2]];if(!this.tight(...q,w)&&this.open(A,q,w)&&this.open(q,Z,w)){const k=add(...q,'c');link(a,k,m);link(k,b,m);return;}}link(a,b,3);};
  const FL=Array.from({length:this.top+1},(_,f)=>f);this.ring=FL.map(()=>[]);for(const f of FL)for(let k=0;k<5;k++)for(const u of[-8,0,8]){const[x,y]=fromSide(k,-u,f?20.4:19.6);this.ring[f].push(add(x,y,f*UP,'r'));}
  for(const f of FL){const R=this.ring[f];for(let i=0;i<15;i++)road(R[i],R[(i+1)%15]);}
  this.node={};for(const z of this.zones){if(z.ware)continue;const f=z.floor,[ax,ay]=fromSide(z.side,z.x,22.6),[bx,by]=fromSide(z.side,z.x,24.0);const a=add(ax,ay,f*UP,'d'),b=add(bx,by,f*UP,'s');this.node[z.id]=b;road(a,b);let m=null,md=1e9;for(const r of this.ring[f]){const d=Math.hypot(N[r][0]-ax,N[r][1]-ay);if(d<md){md=d;m=r;}}road(a,m);}
  for(const e of this.i.esc){const at=t=>[e.a[0]+e.d[0]*t,e.a[1]+e.d[1]*t],p=add(...at(-1.9),e.z0,'e'),q=add(...at(0),e.z0,'e'),r=add(...at(e.L),e.z1,'e'),s=add(...at(e.L+2.0),e.z1,'e');const near=(f,n)=>{let m,md=1e9;for(const c of this.ring[f]){const d=Math.hypot(N[c][0]-N[n][0],N[c][1]-N[n][1]);if(d<md){md=d;m=c;}}return m;};
   const one=(a,b,m=1)=>E[a].push([b,Math.hypot(N[a][0]-N[b][0],N[a][1]-N[b][1],N[a][2]-N[b][2])*m]);road(p,near(fl(e.z0),p));road(s,near(fl(e.z1),s));if(e.dir>0){one(p,q);one(q,r,.6);one(r,s);}else{one(s,r);one(r,q,.6);one(q,p);}}
  for(const[n,s]of Object.entries(this.i.spots))if(/^enter-|^crew/.test(n)&&!this.ware.ids?.has(n.slice(6))){const a=add(s[0],s[1],0,'n');this.node[n]=a;let m,md=1e9;for(const c of this.ring[0]){const d=Math.hypot(N[c][0]-s[0],N[c][1]-s[1]);if(d<md){md=d;m=c;}}road(a,m);}
  const c=this.court=[];for(let i=0;i<10;i++){const a=(i*36+18)*D2;c.push(add(Math.cos(a)*5.6,Math.sin(a)*5.6,0,'c'));}for(let i=0;i<10;i++){link(c[i],c[(i+1)%10]);}for(const i of[1,3,5,7,9]){let m,md=1e9;for(const r of this.ring[0]){const d=Math.hypot(N[r][0]-N[c[i]][0],N[r][1]-N[c[i]][1]);if(d<md){md=d;m=r;}}if(this.open(N[c[i]],N[m],.4))link(c[i],m,1.15);}this.node.court=c[3];this.ware.graph(this,add,link);
  // stepping stones across the open floor, so the way there is close to straight
  const G=FL.map(()=>[]);for(const f of FL)for(let k=0;k<5;k++)for(const v of f?[16.5]:[8.4,12,15.6])for(let u=-v*.66;u<=v*.66+.01;u+=v*.66/(f?3:v<9?1:2)){const[x,y]=fromSide(k,u,v),z=f*UP;if(f&&!this.upper(x,y,z))continue;const[a,b]=this.free(x,y,z,.45);if(Math.hypot(a-x,b-y)>.05||this.onEsc(x,y,z)||this.tight(x,y,z,.45))continue;G[f].push(add(x,y,z,'g'));}
  for(const f of FL)for(const a of G[f])N.forEach((q,i)=>{if(i===a||q[3]==='e'&&0||q[3]==='s'||Math.abs(q[2]-f*UP)>.5||q[3]==='g'&&i<a)return;const d=Math.hypot(q[0]-N[a][0],q[1]-N[a][1]);if(d<6.2&&!(q[3]==='e'&&this.onEsc(q[0],q[1],q[2]))&&this.open(N[a],q,.4))link(a,i);});
 }
 near(x,y,z,tied){const f=fl(z);let m=0,md=1e9;this.N.forEach((n,i)=>{if(fl(n[2])!==f||tied&&!this.E[i].length)return;const d=Math.hypot(n[0]-x,n[1]-y);if(d<md){md=d;m=i;}});return m;}
 path(a,b){const D=new Float32Array(this.N.length).fill(1e9),P=new Int16Array(this.N.length).fill(-1),done=new Uint8Array(this.N.length);D[a]=0;for(;;){let u=-1,m=1e9;for(let i=0;i<D.length;i++)if(!done[i]&&D[i]<m){m=D[i];u=i;}if(u<0||u===b)break;done[u]=1;for(const[v,d]of this.E[u])if(D[u]+d<D[v]){D[v]=D[u]+d;P[v]=u;}}const r=[];for(let i=b;i>=0;i=P[i])r.unshift(i);return r;}
 // is something within arm's reach of this spot?
 tight(x,y,z,w){return this.all.some(([p,q,hx,hy,c,s,z0,z1])=>z+.5>z0&&z+.5<z1&&Math.abs((x-p)*c+(y-q)*s)<hx+w&&Math.abs(-(x-p)*s+(y-q)*c)<hy+w);}
 // can you walk straight from here to there?
 open(a,b,w=.32){const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,z=a[2]+.5;
  for(const[x,y,hx,hy,c,s,z0,z1]of this.all){if(z<z0||z>z1)continue;const px=a[0]-x,py=a[1]-y,u=px*c+py*s,v=-px*s+py*c,du=dx*c+dy*s,dv=-dx*s+dy*c;let ex=hx+w,ey=hy+w;if(Math.abs(u)<ex&&Math.abs(v)<ey||Math.abs(u+du)<ex&&Math.abs(v+dv)<ey){ex=hx+.01;ey=hy+.01;}
   let t0=0,t1=1;if(Math.abs(du)<1e-6){if(Math.abs(u)>ex)continue;}else{const p=(-ex-u)/du,q=(ex-u)/du;t0=Math.max(t0,Math.min(p,q));t1=Math.min(t1,Math.max(p,q));if(t0>t1)continue;}if(Math.abs(dv)<1e-6){if(Math.abs(v)>ey)continue;}else{const p=(-ey-v)/dv,q=(ey-v)/dv;t0=Math.max(t0,Math.min(p,q));t1=Math.min(t1,Math.max(p,q));if(t0>t1)continue;}return false;}
  const z0=this.flat(a[0],a[1],a[2]);for(let s=.3;s<l;s+=.45)if(Math.abs(this.flat(a[0]+dx*s/l,a[1]+dy*s/l,a[2])-z0)>.3)return false;return true;}
 // the way for the gold line: it starts where you stand and only uses corners you can really see, so it never sends you backward first
 lead(from,to){const N=this.N,E=this.E,n=N.length,tie=p=>{for(const w of[.32,.14,.02]){const L=[];N.forEach((q,i)=>{const d=Math.hypot(q[0]-p[0],q[1]-p[1]);if(Math.abs(q[2]-p[2])<1&&d<16&&q[3]!=='e'&&E[i].length&&this.open(p,q,w))L.push([i,d]);});if(L.length)return L;}return [[this.near(...p.slice(0,3),1),1]];};const L=tie(from),T=Array.isArray(to)?tie(to):0;let b=T?-1:this.node[to];N.push(from);E.push(L);const back=[];if(b<0){b=N.length;N.push(to);E.push([]);for(const[i,d]of T){E[i].push([b,d]);back.push(i);}if(Math.abs(to[2]-from[2])<1&&this.open(from,to))E[n].push([b,Math.hypot(to[0]-from[0],to[1]-from[1])]);}const p=this.path(n,b).map(i=>[N[i][0],N[i][1],N[i][2],N[i][3]==='e'?1:0]);for(const i of back)E[i].pop();N.length=E.length=n;return this.pull(p);}
 // pull the line tight, like a string: skip every corner you can see past, and round the ones you can't
 pull(p){const ok=(a,b)=>Math.abs(a[2]-b[2])<.5&&this.open(a,b);for(let n=0;n<2;n++)for(let i=0;i<p.length-2;i++){let j=i+1;for(let q=i+2;q<p.length&&!p[q-1][3];q++)if(ok(p[i],p[q]))j=q;if(j>i+1){p.splice(i+1,j-i-1);continue;}const a=p[i+1],b=p[i+2];if(a[3]||Math.abs(a[2]-b[2])>.3)continue;for(let t=.9;t>.05;t-=.1){const q=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2],0];if(ok(p[i],q)&&ok(q,b)){p[i+1]=q;break;}}}return p.map(q=>q.slice(0,3));}
 route(from,to){const a=Array.isArray(from)?this.near(...from):this.node[from],b=Array.isArray(to)?this.near(...to):this.node[to];const p=this.path(a,b).map(i=>this.N[i].slice(0,3));if(Array.isArray(from))p.unshift(from.slice(0,3));if(Array.isArray(to))p.push(to.slice(0,3));return p;}
}
// a line you can ask "where am I after s metres?"
export class Line{constructor(p){this.p=p;this.s=[0];for(let i=1;i<p.length;i++)this.s.push(this.s[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1],p[i][2]-p[i-1][2]));this.L=this.s.at(-1);}
 at(d){const{p,s}=this;d=clamp(d,0,this.L);let i=1;while(i<s.length-1&&s[i]<d)i++;if(p.length<2)return[...p[0],0];const a=p[i-1],b=p[i],l=s[i]-s[i-1]||1,t=(d-s[i-1])/l;let h=Math.atan2(b[1]-a[1],b[0]-a[0]);const c=.9;if(s[i]-d<c&&i<p.length-1){const n=p[i+1],h2=Math.atan2(n[1]-b[1],n[0]-b[0]);h+=wrap(h2-h)*.5*(1-(s[i]-d)/c);}else if(d-s[i-1]<c&&i>1){const o=p[i-2],h0=Math.atan2(a[1]-o[1],a[0]-o[0]);h-=wrap(h-h0)*.5*(1-(d-s[i-1])/c);}return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t,h];}}
export const wrap=a=>{a=(a+PI)%(2*PI);return a<0?a+PI:a-PI;};
