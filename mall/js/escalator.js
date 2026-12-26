// The moving parts of every escalator: steps you can see, solid landings top and bottom, closed sides, and handrails that end properly.
// The first real phone test found a hole here (12/22): the building only had the dark underside, so near the top you looked straight down to the ground floor.
import {THREE,clamp,patch,cubeUniform} from './stage.js';
import {UP} from './place.js';
const RUN=.4,N=28,SPEED=.62;
export default async function(M){
 const{st,place}=M,C=new THREE.Color(),units=[],m4=new THREE.Matrix4();
 // ---- the step picture: ribs along the way you travel, a yellow edge, and the riser underneath
 const c=document.createElement('canvas');c.width=256;c.height=256;const g=c.getContext('2d');g.fillStyle='#4a4e52';g.fillRect(0,0,256,256);for(let x=0;x<256;x+=8){g.fillStyle='#70757a';g.fillRect(x,0,4,256);g.fillStyle='#24272a';g.fillRect(x+4,0,2,256);}g.fillStyle='#e8b92e';g.fillRect(0,0,256,9);g.fillRect(0,0,9,150);g.fillRect(247,0,9,150);g.fillStyle='rgba(12,14,16,.42)';g.fillRect(0,152,256,104);
 const T=new THREE.CanvasTexture(c);T.colorSpace=THREE.SRGBColorSpace;T.anisotropy=8;
 const stepGeo=()=>{const q=new THREE.BufferGeometry(),a=RUN/2+.004,w=.5,d=-.24;/* x across, y up, z along the way up */q.setAttribute('position',new THREE.Float32BufferAttribute([-w,0,-a,w,0,-a,-w,0,a,w,0,a,-w,d,-a,w,d,-a,-w,0,-a,w,0,-a],3));q.setAttribute('normal',new THREE.Float32BufferAttribute([0,1,0,0,1,0,0,1,0,0,1,0,0,0,-1,0,0,-1,0,0,-1,0,0,-1],3));q.setAttribute('uv',new THREE.Float32BufferAttribute([0,1,1,1,0,.42,1,.42,0,0,1,0,0,.38,1,.38],2));q.setIndex([0,2,1,1,2,3,4,6,5,5,6,7]);return q;};
 // ---- everything that stands still, as one piece per escalator
 const still=(L)=>{const P=[],K=[],I=[];const h=t=>clamp(t/L,0,1)*UP;
  const quad=(a,b,c2,d,col)=>{const n=P.length/3;for(const q of[a,b,c2,d]){P.push(q[0],q[1],q[2]);C.set(col);K.push(C.r,C.g,C.b);}I.push(n,n+1,n+2,n,n+2,n+3);};
  const box=(x0,x1,y0,y1,z0,z1,col,top=col)=>{const v=(x,y,z)=>[x,y,z];quad(v(x0,y1,z0),v(x0,y1,z1),v(x1,y1,z1),v(x1,y1,z0),top);quad(v(x0,y0,z0),v(x1,y0,z0),v(x1,y0,z1),v(x0,y0,z1),col);quad(v(x0,y0,z0),v(x0,y1,z0),v(x1,y1,z0),v(x1,y0,z0),col);quad(v(x0,y0,z1),v(x1,y0,z1),v(x1,y1,z1),v(x0,y1,z1),col);quad(v(x0,y0,z0),v(x0,y0,z1),v(x0,y1,z1),v(x0,y1,z0),col);quad(v(x1,y0,z0),v(x1,y1,z0),v(x1,y1,z1),v(x1,y0,z1),col);};
  const DK='#33373b',SK='#8b9094',PL='#6d7276',YE='#e8b92e';
  // solid under the top landing, so nothing shows through
  box(-.545,.545,UP-.96,UP+.006,L+.21,L+1.23,DK);
  // landing plates with ribs, and the yellow line where the steps slide under
  for(const[a,b,z]of[[-1.225,-.275,0],[L+.275,L+1.225,UP]]){box(-.5,.5,z+.002,z+.018,a,b,PL);for(let x=-.46;x<.47;x+=.0615)box(x-.014,x+.014,z+.018,z+.0225,a+.05,b-.05,'#8f9599');const e=z?a:b;box(-.5,.5,z+.018,z+.0235,z?e:e-.045,z?e+.045:e,YE);}
  // the side skirts close the gap between the steps and the frame
  const S=[-1.2,-.05,0,L*.25,L*.5,L*.75,L,L+.05,L+1.2];for(const s of[-1,1])for(let i=1;i<S.length;i++){const a=S[i-1],b=S[i],lo=t=>t<=0?-.02:h(t)-.99,hi=t=>h(t)+.10,x=s*.503,x2=s*.56;const q=s<0?[[x,lo(a),a],[x,hi(a),a],[x,hi(b),b],[x,lo(b),b]]:[[x,lo(b),b],[x,hi(b),b],[x,hi(a),a],[x,lo(a),a]];quad(...q,SK);const r=[[x,hi(a),a],[x2,hi(a),a],[x2,hi(b),b],[x,hi(b),b]];if(s<0)r.reverse();quad(...r,'#b9bdc0');}
  // posts between the glass panels, and a steel end under each handrail so it is held up by something
  for(const s of[-1,1]){const x=s*.67;for(let i=0;i<=6;i++){const t=.1+(L-.2)*i/6;box(x-.012,x+.012,h(t)-.01,h(t)+.93,t-.018,t+.018,'#a9aeb2');}
   for(const top of[0,1]){const o=q=>top?[L-q[0],UP+q[1]]:[q[0],q[1]],pts=[[-.72,0],[-1.13,0],...Array.from({length:12},(_,i)=>{const a=(250-i*160/11)*Math.PI/180;return[EC+Math.cos(a)*(ER-.022),EZ+Math.sin(a)*(ER-.022)];}),[-.72,.963]].map(o),w=.026;for(let i=1;i<pts.length-1;i++)for(const f of[-1,1]){const q=[pts[0],pts[i],pts[i+1]].map(([t,z])=>[x+f*w,z,t]);if((f>0)!==!!top)q.reverse();const n=P.length/3;for(const v of q){P.push(...v);C.set('#a3a8ac');K.push(C.r,C.g,C.b);}I.push(n,n+1,n+2);}
    pts.forEach((a,i)=>{const b=pts[(i+1)%pts.length];quad([x-w,a[1],a[0]],[x+w,a[1],a[0]],[x+w,b[1],b[0]],[x-w,b[1],b[0]],'#c4c8cb');});}}
  const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(P,3));q.setAttribute('color',new THREE.Float32BufferAttribute(K,3));q.setIndex(I);const f=q.toNonIndexed();f.computeVertexNormals();return f;};
 // the rubber handrail: one smooth oval loop. Straight where it runs straight, close rings only where it bends, a true half circle at each end
 const EC=-1.02,ER=.36,EZ=.985-ER;
 const railGeo=(L,s)=>{const x=s*.67,sl=UP/L,B=.55,p=[],bend=(a,c,b)=>{for(let i=0;i<=8;i++){const t=i/8,u=1-t;p.push([a[0]*u*u+2*c[0]*u*t+b[0]*t*t,a[1]*u*u+2*c[1]*u*t+b[1]*t*t]);}},half=[];
  half.push([-.74,EZ-ER],[-.90,EZ-ER]);for(let i=0;i<=24;i++){const a=-Math.PI/2-i/24*Math.PI;half.push([EC+Math.cos(a)*ER,EZ+Math.sin(a)*ER]);}
  p.push(...half);bend([-B,.985],[0,.985],[B,.985+B*sl]);for(let i=1;i<6;i++){const t=B+(L-2*B)*i/6;p.push([t,.985+t*sl]);}bend([L-B,UP+.985-B*sl],[L,UP+.985],[L+B,UP+.985]);p.push(...half.map(q=>[L-q[0],UP+q[1]]).reverse());
  const m=14,P=[],N=[],I=[],W=.043,H=.027;p.forEach((q,i)=>{const a=p[Math.max(0,i-1)],b=p[Math.min(p.length-1,i+1)],l1=Math.hypot(q[0]-a[0],q[1]-a[1])||1,l2=Math.hypot(b[0]-q[0],b[1]-q[1])||1;let dx=(q[0]-a[0])/l1+(b[0]-q[0])/l2,dy=(q[1]-a[1])/l1+(b[1]-q[1])/l2;const d=Math.hypot(dx,dy);dx/=d;dy/=d;/* across: x. up out of the loop: (-dy,dx) */for(let j=0;j<=m;j++){const t=j/m*Math.PI*2,c=Math.cos(t),z=Math.sin(t),nx=c/W,nz=z/H,k=Math.hypot(nx,nz);P.push(x+c*W,q[1]+dx*z*H,q[0]-dy*z*H);N.push(nx/k,dx*nz/k,-dy*nz/k);if(i&&j<m){const o=i*(m+1)+j,u=o-m-1;I.push(u,u+1,o,u+1,o+1,o);}}});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setIndex(I);return g;};
 for(const e of place.i.esc){const ac=cubeUniform(),mk=o=>patch(new THREE.MeshStandardMaterial({roughness:.5,metalness:.35,...o}),{ac,key:'it'}),L=e.L,G=new THREE.Group();G.position.set(e.a[0],e.z0,-e.a[1]);/* local z runs along the escalator, x to its right */G.rotation.y=Math.atan2(e.d[0],-e.d[1]);
  const steps=new THREE.InstancedMesh(stepGeo(),mk({map:T,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}),N);steps.frustumCulled=false;const body=new THREE.Mesh(still(L),mk({vertexColors:true,side:THREE.DoubleSide})),rail=mk({color:0x17191b,roughness:.55,metalness:0,side:THREE.DoubleSide});G.add(steps,body,new THREE.Mesh(railGeo(L,-1),rail),new THREE.Mesh(railGeo(L,1),rail));st.s.add(G);
  units.push({e,G,L,steps,ac,x:(e.a[0]+e.b[0])/2,y:(e.a[1]+e.b[1])/2,z:e.z0,lit:-9,drawn:0});}
 const move=u=>{const o=(M.t*SPEED*u.e.dir%RUN+RUN)%RUN;for(let i=0;i<N;i++){const t=-.8+i*RUN+o-RUN*.5;m4.makeTranslation(0,clamp(t/u.L,0,1)*UP+.008,t);u.steps.setMatrixAt(i,m4);}u.steps.instanceMatrix.needsUpdate=true;};
 for(const u of units)move(u);M.escalators=units;
 return{frame(){for(const u of units){const d=Math.hypot(u.x-M.me.x,u.y-M.me.y);if(M.t-u.lit>3){u.lit=M.t;st.probes.at(u.x,u.y,u.z+UP*.62,u.ac.value);}if(d<34&&Math.abs(M.me.z-u.z-UP/2)<UP*1.6)move(u);}}};
}
