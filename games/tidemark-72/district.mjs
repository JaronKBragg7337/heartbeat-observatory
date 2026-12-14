export const P=Math.PI, TAU=P*2, DT=1/30, S=Math.sin,C=Math.cos, clamp=(x,l,h)=>Math.max(l,Math.min(h,x))
export const wrap=x=>Math.atan2(S(x),C(x)), mix=(a,b,t)=>a+(b-a)*t, smooth=a=>a*a*(3-2*a)
export const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),bearing=(a,b)=>Math.atan2(b.x-a.x,a.z-b.z)
export const modes=[
 {name:'Close Quarters',place:'Pump Hall',n:6,x:19,z:27,max:300,goal:3,intro:'Hold the lit relay for 8 seconds. First to 3.'},
 {name:'Team Deathmatch',place:'Ferry Market',n:10,x:68,z:48,max:420,goal:35,intro:'Break rival suit links. First crew to 35.'},
 {name:'Conquest',place:'Three Piers',n:16,x:160,z:120,max:600,goal:180,intro:'Hold the three flags. First crew to 180.'},
 {name:'Battle Royale',place:'Sable Reach',n:12,x:300,z:300,max:540,goal:1,intro:'One life. Follow the tide to the last platform.'}
]
export const ferries=[{x:-191,z:119,name:'Quay'},{x:0,z:-216,name:'Basin'},{x:191,z:119,name:'Harbour'}]
export function dock(stop,id){
 const base=ferries[stop],x=base.x+[-29,-9,10,30][id%4],z=base.z+Math.floor(id/4)*4.9
 return {x,z}
}
export const radii=[300,225,160,105,64,35,16]
export function tide(t){
 const i=Math.min(6,Math.floor(t/72)),u=t%72
 const next=radii[Math.min(i+1,6)],r=mix(radii[i],next,clamp((u-48)/24,0,1))
 return {i,r,next,closing:u>=48&&i!==6,final:i===6}
}
export const flagSites=[[-92,18,'Ferry'],[4,0,'Works'],[92,-18,'Dish']]
export const decks=[-4,4],lanes=[-15,-4,4,15]
export const deckY=(i,time)=>.12+1.64*(i===1?1-swap(time):swap(time))
function swap(t){
 const k=Math.floor(t/72),a=k===0?1:smooth(clamp((t-k*72)/3.1,0,1))
 return k%2?a:1-a
}
export const sideDeck=(x,z)=>Math.abs(z)<=11&&Math.abs(Math.abs(x)-4)<3.307?(x<0?0:1):-1
export function level(x,z,time){
 const i=sideDeck(x,z)
 return i<0?0:deckY(i,time)*clamp((11-Math.abs(z))/4.6,0,1)
}
export function makeMap(mode){
 const spec=modes[mode],blocks=[],pieces=[],water=[],pads=[],switches=[],drops=[]
 let serial=0
 function add(kind,x,z,w,d,h,solid=true,id=kind){
  const b={id:id+'-'+(++serial),kind,x,z,w,d,h,l:x-w/2,r:x+w/2,t:z-d/2,b:z+d/2}
  pieces.push(b);if(solid)blocks.push(b);return b
 }
 for(let s of [-1,1]){
  for(let p of [-1,1]){
   add('column',s*8.17,p*6.98,1.56,1.56,8.5)
   add('locker',s*10.03,p*14.21,4.17,1.94,2.15)
   add('stack',s*15.45,p*20.93,3.2,4.5,3.85)
   add('bollard',s*17.72,p*7.82,.93,.93,1.16)
   add('pillar',s*17.88,p*15.88,1.46,1.48,6.9)
   pads.push({x:s*4,z:p*11.55})
  }
  add('pump',s*10.32,0,3.3,5.72,4.25)
  add('supply',s*5.62,s*20.7,3.3,1.88,1.33)
  add('cabinet',-s*5.74,s*18.61,1.76,1.48,1.64)
  switches.push({x:0,z:12.55*s})
  drops.push({x:s*13.83,z:14.2*s},{x:s*4,z:-14.1*s})
  for(let [mid,w] of [[10.04,5.48],[18.1,1.8]]){
   const b=add('gap',s*mid,0,w,12.8,.02)
   water.push(b)
  }
 }
 // This narrow central lane can be raised from a console. The two outside walks stay open.
 water.push(add('gap',0,0,1.39,12.8,.02))
 if(mode>=1){
  for(const s of [-1,1]){
   add('market',s*32,s*5.7,7.02,3.76,3.86)
   add('market',s*20,s*21.3,4.91,5.34,3.86)
   add('market',s*39,-s*11.62,6.92,4.16,3.86)
   add('market',s*47,s*21.62,9.36,4.16,3.86)
   add('market',s*8.5,s*32.08,8.16,4.51,3.86)
   add('cold',s*29,-s*21.8,3.3,2,1.78)
   add('cold',s*18.5,-s*4.3,3.72,2.86,1.78)
   add('tower',s*58,s*17.49,11.5,18.8,11.57)
   add('tower',s*50,-s*28,17.24,15.33,16.36)
   add('tower',s*26,-s*39,12.33,9.44,10.81)
   add('locker',s*26,s*2.4,2.88,2.95,2.05)
   add('locker',s*12,-s*31,2.11,5.28,2.05)
   add('tower',s*63.97,-s*19.14,1.23,17.51,4.87)
   add('supply',s*24.4,-s*11.9,2.11,1.77,1.36)
   drops.push({x:s*32,z:s*10},{x:s*18,z:s*27},{x:s*43,z:-s*1.2})
  }
 }
 const coreLength=pieces.length
 if(mode>=2){
  for(let s of [-1,1]){
   const x=s*92,z=-s*18
   for(const u of [-1,1]){
    add('tower',x+s*31,z+u*23,13.46,17.51,11.19)
    add('tower',x-s*19,z+u*34,11.14,15.06,15.31)
    add('supply',x+u*13,z+u*11,5.26,2.61,2.08)
    add('cold',x+u*19,z-u*9.61,2.75,3.6,1.51)
    add('stack',x+u*14,z+u*23,4.73,6.22,3.98)
    add('locker',x-8*u,z+u*18,6.36,2.83,2.3)
    add('market',x-u*43,z-u*27,6.25,4.28,3.86)
    add('tower',s*46,u*66,13.65,12.82,14.24)
    add('tower',s*16,u*79,8,12.3,9.8)
    add('stack',s*31,u*54.8,7.2,4.21,2.61)
    add('stack',s*127,u*75,5.9,3.1,3.82)
    add('cold',s*59,u*37,5.8,2.36,1.72)
    add('market',s*96,u*67,7.8,4.26,3.86)
   }
   add(s<0?'liner':'dish',x+s*22,z,13.68,8.11,8.57)
   add('cold',x-s*10.33,z,3.381,2.231,1.61)
   drops.push({x:x-4,z:z+4},{x:x+4,z:z-4},{x:x-3,z:z+21})
  }
 }
 if(mode===3){
  for(let i=0;i<3;i++){
   const {x,z}=ferries[i],sign=Math.sign(z)
   add('ferry'+i,x,z+sign*35.61,35.9,8.9,8.57)
   for(let k of [-1,1]){
    add('tower',x+k*42,z-sign*4.5,12.31,19.21,13.9)
    add('market',x+k*19.03,z-sign*16.77,7.64,4.51,3.86)
    add('stack',x+k*10.6,z-sign*37,6.12,4.56,4.02)
    add('tower',x+k*48,z-sign*54,17.42,28.03,24.1)
    add('cold',x+k*35,z-sign*34,6.2,3.16,1.78)
    for(let u of [-1,1])drops.push({x:x+k*(u>0?28:10),z:z-sign*6})
    drops.push({x:x+k*26.2,z:z-sign*51.21})
   }
  }
  const propose=(kind,x,z,w,d,h)=>{
   if(blocks.some(a=>Math.abs(x-a.x)<(w+a.w)/2+4&&Math.abs(z-a.z)<(d+a.d)/2+4))return
   if(drops.some(a=>Math.abs(x-a.x)<w*.5+1&&Math.abs(z-a.z)<d*.5+1))return
   if(ferries.some(a=>Math.abs(x-a.x)<42&&Math.abs(z-a.z)<39))return
   add(kind,x,z,w,d,h)
  }
  for(let i=0;i<46;i++){
   const a=i*2.399963,D=115+(i*53)%137,x=Math.round(S(a)*D),z=Math.round(C(a)*D)
   propose(i%3?'tower':'market',x,z,11+i%7,7+(i%6),i%3?8+i%17:3.86)
   propose('locker',x+12,z+8,5.34,3.65,2.2)
   propose('stack',x-15,z-13,4.49,3.36,3.78)
  }
  const open=drops.filter(p=>!blocks.some(b=>p.x>b.l-.6&&p.x<b.r+.6&&p.z>b.t-.6&&p.z<b.b+.6))
  drops.splice(0,drops.length,...open)
 }
 if(!mode){
  for(let s of [-1,1]){
   add('gate',0,27.5*s,40,1,8.6,false)
   add('arcade',19.52*s,0,1,55,5.2,false)
  }
 }
 return {mode,spec,coreLength,blocks,pieces,water,pads,switches,drops}
}
export function free(map,x,z,pad=.35,open=false){
 if(Math.abs(x)>map.spec.x-pad||Math.abs(z)>map.spec.z-pad)return false
 for(const b of map.blocks){
  if(open&&b.kind==='gap'&&!b.x)continue
  const r=b.kind==='gap'?.01:pad
  if(x>b.l-r&&x<b.r+r&&z>b.t-r&&z<b.b+r)return false
 }
 return true
}
export function cast(map,x,y,z,dx,dy,dz,limit,pad=0){
 const ix=1/(Math.abs(dx)<1e-7?1e-7:dx),iz=1/(Math.abs(dz)<1e-7?1e-7:dz)
 let best=limit
 for(const b of map.blocks){
  if(b.kind==='gap'||b.h<Math.min(y,y+dy*best)-pad)continue
  const ax=(b.l-pad-x)*ix,bx=(b.r+pad-x)*ix,az=(b.t-pad-z)*iz,bz=(b.b+pad-z)*iz
  const near=Math.max(0,Math.min(ax,bx),Math.min(az,bz)),far=Math.min(best,Math.max(ax,bx),Math.max(az,bz))
  if(near<far&&Math.min(y+near*dy,y+far*dy)<=b.h+pad)best=near
 }
 return best
}
export function clear(map,a,b){
 const d=dist(a,b)||.001
 return cast(map,a.x,(a.y||0)+1.21,a.z,(b.x-a.x)/d,((b.y||0)-(a.y||0))/d,(b.z-a.z)/d,d)>=d-.008
}
// A static pedestrian grid is shared by all server bots in a district.
const grids=new Map()
export function preloadPaths(map){
 if(map.mode>0&&!grids.has(map.mode))grids.set(map.mode,makeGrid(map))
}
function makeGrid(map){
 const d=[1.24,1.32,2.36,3.2][map.mode],W=Math.floor(map.spec.x*2/d),H=Math.floor(map.spec.z*2/d)
 const K=W*H,ox=(W-1)*-.5*d,oz=(H-1)*-.5*d
 const walls=new Uint8Array(K),world=k=>({x:(k%W)*d+ox,z:Math.floor(k/W)*d+oz})
 for(let i=0;i<K;i++){
  const q=world(i)
  if(!free(map,q.x,q.z,.54))walls[i]=1
 }
 function cell(p){
  const a=clamp(Math.round((p.x-ox)/d),0,W-1),b=clamp(Math.round((p.z-oz)/d),0,H-1)
  let best=1e9,win=-1
  for(let j=Math.max(0,b-2);j<=Math.min(H-1,b+2);j++)for(let i=Math.max(0,a-2);i<=Math.min(W-1,a+2);i++){
   const k=j*W+i
   if(walls[k])continue
   let pt=world(k),D=dist(p,pt)
   if(D<best&&(!blocked(map,p,pt)||!free(map,p.x,p.z,.33))){win=k;best=D}
  }
  return win
 }
 const cost=new Float32Array(K),back=new Int32Array(K),closed=new Uint8Array(K)
 function path(p,q){
  const a=cell(p),b=cell(q)
  if(a<0||b<0)return [q]
  cost.fill(Infinity);cost[a]=0;closed.fill(0);back.fill(-1)
  let heap=[{k:a,w:0}]
  while(heap.length){
   const {k}=heap[0],last=heap.pop()
   if(heap.length){
    let j=0
    while(j*2+1<heap.length){
     let i=j*2+1;if(i+1<heap.length&&heap[i+1].w<heap[i].w)i++
     if(heap[i].w>=last.w)break
     heap[j]=heap[i];j=i
    }
    heap[j]=last
   }
   if(closed[k])continue
   closed[k]=1
   if(k===b){
    const path=[q]
    for(let i=k;i!==a&&i>=0;i=back[i])path.push(world(i))
    return path.reverse()
   }
   const x=k%W,z=Math.floor(k/W)
   for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){
    if(x+i<0||x+i>=W||z+j<0||z+j>=H)continue
    let m=k+i+j*W
    if(walls[m]||closed[m])continue
    if(i&&j&&(walls[k+i]||walls[k+j*W]))continue
    const c=cost[k]+(i&&j?1.4142:1)
    if(c>=cost[m]||blocked(map,world(k),world(m)))continue
    cost[m]=c;back[m]=k
    const w=c+Math.hypot(m%W-b%W,Math.floor(m/W)-Math.floor(b/W))
    let l=heap.length
    while(l>0&&heap[(l-1)>>1].w>w){heap[l]=heap[(l-1)>>1];l=(l-1)>>1}
    heap[l]={k:m,w}
   }
  }
  return [q]
 }
 return {path}
}
export function blocked(map,p,q){
 const dx=q.x-p.x,dz=q.z-p.z,ix=1/(Math.abs(dx)<1e-6?1e-6:dx),iz=1/(Math.abs(dz)<1e-6?1e-6:dz)
 for(const b of map.blocks){
  const w=b.kind==='gap'?.123:.343
  if((p.x<b.l-w&&q.x<b.l-w)||(p.x>b.r+w&&q.x>b.r+w)||(p.z<b.t-w&&q.z<b.t-w)||(p.z>b.b+w&&q.z>b.b+w))continue
  const x=(b.l-w-p.x)*ix,X=(b.r+w-p.x)*ix,z=(b.t-w-p.z)*iz,Z=(b.b+w-p.z)*iz
  if(Math.max(0,Math.min(x,X),Math.min(z,Z))<Math.min(1,Math.max(x,X),Math.max(z,Z)))return true
 }
 // Avoid stepping onto the side of a raised ramp.
 if(Math.min(Math.abs(p.x),Math.abs(q.x))<9||p.x*q.x<0){
  for(const i of [-1,1])for(const s of [-1,1]){
   if(Math.abs(dx)<.01)continue
   for(const x of [.744,7.27]){
    const k=(i*x-p.x)/dx
    if(k>0&&k<1&&Math.abs((p.z+k*dz)*s-8.12)<1.86)return true
   }
  }
 }
 return false
}
export function way(map,p,q,brain,now){
 if(!blocked(map,p,q)){brain.road=null;return q}
 preloadPaths(map)
 if(!brain.road||!brain.road.length||dist(q,brain.goal)>3||brain.due<now){
  brain.due=now+1.66+p.id*.123
  brain.goal={x:q.x,z:q.z}
  brain.road=grids.get(map.mode).path(p,q)
 }
 const r=brain.road
 while(r.length>1&&(dist(p,r[0])<.46||!blocked(map,p,r[1])))r.shift()
 return r[0]||q
}
