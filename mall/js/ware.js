// The warehouse behind the crew door: every asset from every world we have made. It comes in when you walk toward it and lets go when you have left.
import {THREE,A,U,again,clamp} from './stage.js';
const D2=Math.PI/180;
export default async function(M){
 const W=M.info.ware;if(!W)return null;const{st,me}=M;
 const away=(x,y)=>M.place.toWare(x,y);
 let on=W.parts.every(n=>st.parts[n]?.ok),busy=false,stocked=false,fn=0,tries=0,L=[],hall=null;
 const near=()=>{let d=me.z>3?99:away(me.x,me.y);const n=M.alsoNear;if(n&&n[2]<3)d=Math.min(d,away(n[0],n[1]));return d;};
 const stock=async()=>{if(stocked)return;stocked=true;try{const d=M.wareData||await again(()=>fetch(A+'ware.json').then(r=>r.json()));M.wareData=null;await M.addStock(d,'far2');}catch(e){stocked=false;throw e;}};
 M.openWare=async()=>{if(busy)return;busy=true;try{await Promise.all([...W.parts.map(n=>st.part(n)),stock()]);on=true;tries=0;await gallery();M.fresh();}catch(e){for(const n of W.parts)if(st.parts[n]&&!st.parts[n].ok)delete st.parts[n];if(++tries<4)console.warn('warehouse',e);}busy=false;};
 // ---- the way in is lined with pictures of every world. Tap one to go there.
 let pics=null;async function gallery(){const F=M.info.frames||[];if(hall||!F.length)return;hall=new THREE.Group();try{const[d,t]=await Promise.all([fetch(A+'worlds.json').then(r=>r.json()),new THREE.TextureLoader().loadAsync(A+'worlds.webp')]);pics=t;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;
   const n=Math.min(F.length,d.list.length),P=[],UV=[],I=[],box=new THREE.BoxGeometry(1,1,1),bars=new THREE.InstancedMesh(box,new THREE.MeshBasicMaterial({color:0x3a2a1c}),n*4),mat=new THREE.Matrix4(),q=new THREE.Quaternion(),Y=new THREE.Vector3(0,1,0);let b=0;
   for(let i=0;i<n;i++){const f=F[i],a=(f.h+90)*D2,rx=-Math.sin(a),ry=Math.cos(a),nx=Math.cos(a),ny=Math.sin(a),at=(u,v,o)=>[f.x+rx*u+nx*o,f.z+v,-(f.y+ry*u+ny*o)],w=f.w/2,h=f.t/2,k=P.length/3,cu=i%d.n/d.n,cv=1-(Math.floor(i/d.n)+1)/d.r,pu=.6/1024/d.n,pv=.6/640/d.r;P.push(...at(-w,-h,.03),...at(w,-h,.03),...at(w,h,.03),...at(-w,h,.03));UV.push(cu+pu,cv+pv,cu+1/d.n-pu,cv+pv,cu+1/d.n-pu,cv+1/d.r-pv,cu+pu,cv+1/d.r-pv);I.push(k,k+1,k+2,k,k+2,k+3);q.setFromAxisAngle(Y,a+Math.PI/2);for(const[u,v,ww,hh]of[[0,h+.025,f.w+.10,.05],[0,-h-.025,f.w+.10,.05],[-w-.025,0,.05,f.t],[w+.025,0,.05,f.t]]){mat.compose(new THREE.Vector3(...at(u,v,.03)),q,new THREE.Vector3(ww,hh,.06));bars.setMatrixAt(b++,mat);}L.push({...d.list[i],x:f.x+nx*.1,y:f.y+ny*.1,z:f.z,w:f.w});}
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2));g.setIndex(I);hall.add(new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:t,side:2,color:0xd8d2c6})),bars);st.loose(hall);st.s.add(hall);}catch(e){hall=null;L=[];console.warn('pictures',e);}}
 const go=o=>M.card({title:o.name,sub:'One of our worlds',text:o.what,acts:[['Go there',()=>{location.href=o.url;}]]});
 if(near()<1||W.parts.some(n=>st.parts[n]))M.openWare();
 return{
  frame(){if(fn++%15===0&&!busy){const d=near();if(!on&&d<26&&tries<4)M.openWare();else if(on&&d>42){on=false;for(const n of W.parts)st.drop(n);if(hall){hall.removeFromParent();hall.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});pics?.dispose();hall=null;L=[];}}}
   // not here yet: the doorway waits for you
   if(!on&&me.z<3&&Math.hypot(W.door[0]-me.x,W.door[1]-me.y)<6){M.obs.push([W.door[0],W.door[1],2.4,0]);if(fn%200===1)M.hint('One moment. The warehouse is opening up.',2500);}},
  things(){return L.map(o=>({x:o.x,y:o.y,z:o.z,r:o.w*.5,far:9,tap:()=>go(o)}));}};
}
