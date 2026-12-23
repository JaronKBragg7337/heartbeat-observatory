// The warehouse and the back lot, for your feet: how high the floor is, which district you are in, and the way there for the gold line.
// The numbers come from assets/core/mall.json (`ware`), written by build/mall_ware.py. Inside, x is right and y is outward as you walk away from the mall.
const D2=Math.PI/180;
export class Ware{
 constructor(i){const w=this.w=i.ware||null;if(!w)return;const a=(w.a-90)*D2;this.c=Math.cos(a);this.s=Math.sin(a);this.ids=new Set([...w.dist.map(d=>d[0]),'backlot']);this.by={};for(const z of i.zones)if(this.ids.has(z.id))this.by[z.id]=z;}
 local(X,Y){return[X*this.c+Y*this.s,-X*this.s+Y*this.c];}
 world(x,y){return[x*this.c-y*this.s,x*this.s+y*this.c];}
 /** '' (not here), 'pas' (the picture hall), 'ware' (inside), 'back' (the back lot) */
 at(X,Y,z=0){const w=this.w;if(!w||z>3)return'';const x=X*this.c+Y*this.s,y=-X*this.s+Y*this.c;if(y<w.pas[1]||y>w.yard[1][1]+1)return'';if(y<w.pas[2])return Math.abs(x)<w.pas[0]+.4?'pas':'';if(y<w.hall[3]+.3)return x>w.hall[0]-.4&&x<w.hall[1]+.4?'ware':'';const[a,b]=w.yard,e=a[0]+(b[0]-a[0])*(y-a[1])/(b[1]-a[1]);return x>w.yard[2][0]-1&&x<e+1?'back':'';}
 floor(X,Y,k){if(k==='back')return-.05;if(k==='pas')return 0;const[x,y]=this.local(X,Y);for(const p of this.w.plats)if(x>p[0]&&x<p[2]&&y>p[1]&&y<p[3])return p[4];return 0;}
 zone(X,Y,k){if(k==='pas')return null;if(k==='back')return this.by.backlot;const[x,y]=this.local(X,Y),w=this.w,v=Math.abs(x)-w.aisle;if(v<0)return null;const i=Math.floor((y-w.hall[2]-.1)/w.pitch),d=w.dist.find(q=>q[1]===(x>0?1:-1)&&q[2]===i);return d?this.by[d[0]]||null:null;}
 /** adds its walking lines to the ones the mall has. p = the Place, add/link = its own two helpers */
 graph(p,add,link){const w=this.w;if(!w)return;const N=p.N,put=(x,y,z=0)=>add(...this.world(x,y),z,'c'),half=w.pitch/2,chain=[];
  // through the picture hall and down the middle to the back door
  for(const y of[w.pas[1]+1,29.6,34.6,w.pas[2]-.6,42.2,46.9,50.6,54.3,58,61.6,65.3,68.9,72.6,76.2,80,w.hall[3]-.8])chain.push(put(0,y));for(let i=1;i<chain.length;i++)link(chain[i-1],chain[i]);if(p.node.crew3!==undefined)link(p.node.crew3,chain[0]);
  // the free floor places are kept clear of the line, because big things will stand on them
  const B=p.i.bays||[],near=(q,s,m)=>B.some(b=>b.s===s&&b.z<.05&&(()=>{const a=b.h*D2,c=Math.cos(a),e=Math.sin(a),dx=q[0]-b.x,dy=q[1]-b.y;return Math.abs(dx*c+dy*e)<b.w/2+m&&Math.abs(-dx*e+dy*c)<b.d/2+m;})()),clear=(a,b,s)=>{const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.4);for(let i=0;i<=n;i++)if(near([a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n],s,.12))return false;return true;};
  const web=(L,s,far)=>{for(let i=0;i<L.length;i++)for(let j=0;j<i;j++){const a=N[L[i]],b=N[L[j]];if(Math.hypot(a[0]-b[0],a[1]-b[1])<far&&p.open(a,b,.34)&&clear(a,b,s))link(L[i],L[j]);}};
  for(const[id,s,i]of w.dist){const m=w.hall[2]+.1+w.pitch*(i+.5),at=(u,v)=>put(s*(w.aisle+v),m-s*u),L=(s>0?[[-4.3,.4],[4.3,.4],[-4.3,5.15],[0,5.15],[2,5.15],[4.3,5.15],[-5.73,5.15],[5.73,5.15],[-5.73,9.65],[0,9.65],[2,9.65],[5.73,9.65],[-5.7,14.1],[0,14.1],[5.7,14.1]]:[[-4.3,.4],[4.3,.4],[-4.3,5.3],[0,5.3],[4.3,5.3],[-5.7,5.3],[5.7,5.3],[-5.7,10.2],[0,10.2],[5.7,10.2],[-5.1,16.3],[0,16.3],[5.1,16.3]]).map(q=>at(...q));web(L,id,6.6);for(const a of L.slice(0,2))for(const c of chain)if(Math.hypot(N[a][0]-N[c][0],N[a][1]-N[c][1])<5&&p.open(N[a],N[c],.34))link(a,c);p.node[id]=L[0];}
  // outside: Main Street and across it, the trail, the parking lot
  for(const W of p.i.walk||[]){const I=W.n.map(q=>add(q[0],q[1],q[2],'c'));for(const[a,b]of W.l)link(I[a],I[b]);if(p.node[W.join]!==undefined&&I.length)link(p.node[W.join],I[0]);}
  // the back lot: out of the door, round the loop, a spur to every place where something big stands
  const[x0,y0,x1,y1,wd]=w.loop,a=x0+wd/2,b=x1-wd/2,c=y0+wd/2,d=y1-wd/2,Y=[[0,w.hall[3]+1],[0,87],[0,90.6],[b,c+2.6],[b,(c+d)/2],[b,d-2.6],[b-2.8,d],[(a+b)/2,d],[a+2.8,d],[a,d-2.6],[a,(c+d)/2],[a,c+2.6],[a+2.8,c],[(a+b)/2,c],[b-2.8,c],[2.4,91.2],[2.2,86.2],[9.6,93.6],[1,102.4],[1.2,110.6],[-21,96],[-21,108],[-28.7,92.4],[-36,92.4],[-28.7,111.6],[-36,111],[-11.4,115],[-11.4,122],[1.3,116],[1.6,122],[-12.4,126.2],[-15,96.6],[-5,96.6],[-15,107.4],[-5,107.4],[-20.6,88],[3.4,106.4],[-21.5,111.7],[-29.5,118.7],[-29.5,126.9],[-37.3,118.7],[-37.3,111],[-37.3,126.9],[-33.4,118.7],[-33.4,126.9],[1.3,114.6],[1.3,120.5],[1.2,127]].map(q=>put(...q,-.05));link(chain.at(-1),Y[0]);link(Y[0],Y[1]);web(Y,'backlot',9.6);{const F=[[-22,127.8],[-14,127.8],[-6,127.8]].map(q=>put(...q,-.05));let q=Y.at(-9);for(const f of[...F,Y.at(-1),Y.at(-2)]){link(q,f);q=f;}}/* behind the coaster */p.node.backlot=Y[1];}
}
