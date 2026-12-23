// What stands in the warehouse: every asset from every world we have made, on the racks and on the floor, and pictures of those worlds along the way in.
// The building itself (and the shutter that waits for it) is ware.js.
import {THREE,A,again} from './stage.js';
const D2=Math.PI/180;
export default async function(M){
 const W=M.info.ware;if(!W)return null;const{st,me}=M;let L=[],hall=null,fn=0,stocked=null,busy=false,tries=0;
 M.stockWare=()=>stocked??=(async()=>{const d=M.wareData||await again(()=>fetch(A+'ware.json').then(r=>r.json()));M.wareData=null;await M.addStock(d,'far2');})().catch(e=>{stocked=null;console.warn('racks',e);});
 // ---- the way in is lined with pictures of every world. Tap one to go there.
 let pics=null;async function gallery(){const F=M.info.frames||[];if(hall||!F.length)return;hall=new THREE.Group();try{const[d,t]=await Promise.all([fetch(A+'worlds.json').then(r=>r.json()),new THREE.TextureLoader().loadAsync(A+'worlds.webp')]);pics=t;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;
   const n=Math.min(F.length,d.list.length),P=[],UV=[],I=[],box=new THREE.BoxGeometry(1,1,1),bars=new THREE.InstancedMesh(box,new THREE.MeshBasicMaterial({color:0x3a2a1c}),n*4),mat=new THREE.Matrix4(),q=new THREE.Quaternion(),Y=new THREE.Vector3(0,1,0);let b=0;
   for(let i=0;i<n;i++){const f=F[i],a=(f.h+90)*D2,rx=-Math.sin(a),ry=Math.cos(a),nx=Math.cos(a),ny=Math.sin(a),at=(u,v,o)=>[f.x+rx*u+nx*o,f.z+v,-(f.y+ry*u+ny*o)],w=f.w/2,h=f.t/2,k=P.length/3,cu=i%d.n/d.n,cv=1-(Math.floor(i/d.n)+1)/d.r,pu=.6/1024/d.n,pv=.6/640/d.r;P.push(...at(-w,-h,.03),...at(w,-h,.03),...at(w,h,.03),...at(-w,h,.03));UV.push(cu+pu,cv+pv,cu+1/d.n-pu,cv+pv,cu+1/d.n-pu,cv+1/d.r-pv,cu+pu,cv+1/d.r-pv);I.push(k,k+1,k+2,k,k+2,k+3);q.setFromAxisAngle(Y,a+Math.PI/2);for(const[u,v,ww,hh]of[[0,h+.025,f.w+.10,.05],[0,-h-.025,f.w+.10,.05],[-w-.025,0,.05,f.t],[w+.025,0,.05,f.t]]){mat.compose(new THREE.Vector3(...at(u,v,.03)),q,new THREE.Vector3(ww,hh,.06));bars.setMatrixAt(b++,mat);}L.push({...d.list[i],x:f.x+nx*.1,y:f.y+ny*.1,z:f.z,w:f.w});}
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2));g.setIndex(I);hall.add(new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:t,side:2,color:0xd8d2c6})),bars);st.loose(hall);st.s.add(hall);}catch(e){hall=null;L=[];console.warn('pictures',e);}}
 const go=o=>M.card({title:o.name,sub:'One of our worlds',text:o.what,acts:[['Go there',()=>{location.href=o.url;}]]});
 const take=()=>{hall.removeFromParent();hall.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});pics?.dispose();pics=hall=null;L=[];};
 if(M.wareState?.().here)await M.stockWare();
 return{
  frame(){if(fn++%15)return;
   if(busy)return;const d=Math.hypot(W.door[0]-me.x,W.door[1]-me.y),s=M.wareState();if(s.here)M.stockWare();
   // the pictures hang in the passage, so they can come a little earlier than the rest
   if(!hall&&tries<3&&(s.here||me.z<3&&d<20)){busy=true;tries++;gallery().finally(()=>busy=false);}else if(hall&&!s.here&&d>34){take();tries=0;}},
  things(){return L.map(o=>({x:o.x,y:o.y,z:o.z,r:o.w*.5,far:9,tap:()=>go(o)}));}};
}
