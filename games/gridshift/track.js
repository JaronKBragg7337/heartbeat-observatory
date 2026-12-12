'use strict';
function put(o,p,h=0){
 o.position.set(p.x,p.y+h,p.z);o.rotation.order='YXZ';o.rotation.set(Math.atan(p.grade),p.yaw,0);return o
}
function signTex(text,bg,fg){
 return texture(512,80,(c,w,h)=>{c.fillStyle=bg;c.fillRect(0,0,w,h);c.fillStyle=fg;c.font='italic 1000 54px Arial';c.textAlign='center';c.fillText(text,w/2,60,486)})
}
function makeCircuit(world,me){
 const tr=G.track(world.id),id=tr.id,night=tr.wet,pass=id===1,sunset=id===3;
 const s=scene=new T.Scene();lighting(s,night);environment(s,night,true);
 let seed=817;const random=()=>((seed=seed*16807%2147483647)/2147483647);
 const sky=night?0x080f28:pass?0x538ab5:sunset?0xb25048:0x428ccc,haze=night?0x202b4d:pass?0xbedcef:sunset?0xffbd87:0xffe1bc;
 s.fog=new T.FogExp2(haze,night?.0041:.00245);
 let skyTex=texture(1536,512,(c,w,h)=>{
  let g=c.createLinearGradient(0,0,0,512);g.addColorStop(0,'#'+new T.Color(sky).getHexString());g.addColorStop(.37,'#'+new T.Color(sky).getHexString());g.addColorStop(.52,'#'+new T.Color(haze).getHexString());c.fillStyle=g;c.fillRect(0,0,w,h);
  for(let i=0;i<108;i++){
   let x=random()*w,y=159+random()*87;
   for(let j=0;j<14;j++){
    c.fillStyle=night?'rgba(24,34,58,.09)':'rgba(255,244,230,.074)';
    c.beginPath();c.ellipse(x+random()*114,y+random()*8,random()*41,random()*7,0,0,PI*2);c.fill()
   }
  }
 });
 let dome=mesh(s,new T.SphereGeometry(840,32,32),basic(0xffffff,{map:skyTex,fog:false,side:T.BackSide}));
 let sun=glow(s,night?0x9acaff:0xffe0a5,240,sunset?45:159,-356,440,440,.86);
 let base=group(s),land=standard([0x99875f,0x5c8546,0x232635,0xa35630][id]),mtn=standard([0xab7052,0x526371,0x202432,0x883f26][id]),forest=standard(pass?0x204d39:0x626037),concrete=standard(night?0x526283:0xbbb7ae),metal=standard(0x343b48,.23),stripe=basic(0xe94117),yellow=basic(0xffc343),cyan=basic(0x49d8ff),purple=basic(0xff4272);
 box(base,land,0,-2.9,0,1600,3.8,1600);
 for(let i=0;i<94;i++){
  let t=i*.066,d=519+random()*179,x=d*Math.cos(t),z=d*Math.sin(t),h=45+random()*(pass?202:94);
  if(night){
   box(base,mtn,x,h*.5,z,52,h,57);box(base,cyan,x,h-.7,z,52.4,1.7,57.4);
   for(let y=6;y<h-3;y+=7)box(base,random()<.5?cyan:yellow,x,y,z,52.1,.72,57.1)
  }else{
   let r=71+random()*104;
   let rock=cyl(base,mtn,x,h*.5-6,z,sunset?r*.47:r*.14,h,9,'y',r);rock.geometry=rock.geometry.toNonIndexed();rock.geometry.computeVertexNormals();
   if(pass)cyl(base,concrete,x,h*.9-5,z,r*.136,h*.22,7,'y',r*.35)
  }
 }
 let roadMat=standard(night?0x5a6171:0x76757a,night?.43:.05,night?.234:.89,{envMapIntensity:night?1.7:.4});
 let roadTex=texture(256,512,(c,w,h)=>{
  let a=c.createImageData(w,h);
  for(let i=0;i<a.data.length;i+=4){let v=165+random()*55-17*Math.sin(i/4%256*.14);a.data.set([v,v,v,255],i)}
  c.putImageData(a,0,0);for(let x of [54,76,170,191]){c.fillStyle='#0f101516';c.fillRect(x,0,12,h)}
  for(let i=0;i<65;i++){c.fillStyle='#16191e1c';c.fillRect(random()*w,random()*h,.86,random()*150)}
 });
 roadTex.wrapS=roadTex.wrapT=T.RepeatWrapping;roadTex.anisotropy=4;roadMat.map=roadTex;
 let n=Math.ceil(tr.len/3),step=tr.len/n;
 function ribbon(a,b,ha,hb,mat,start=0,end=n,skip=null){
  let verts=[],uv=[],idx=[];
  for(let i=start;i<=end;i++){
   let d=i*step,p=tr.pos(d,a),q=tr.pos(d,b),j=verts.length/3;
   verts.push(p.x,p.y+ha,p.z,q.x,q.y+hb,q.z);uv.push(0,d/36,1,d/36);
   if(i!==start&&!(skip&&skip(i)))idx.push(j-2,j-1,j,j,j-1,j+1)
  }
  let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();mesh(base,geo,mat)
 }
 ribbon(-7.6,7.6,0,0,roadMat);ribbon(-11.8,11.8,-.47,-.47,concrete);
 let pitLength=Math.ceil(124/step);
 ribbon(7.4,15.4,.016,.016,roadMat,-pitLength,pitLength);
 ribbon(9.2,9.36,.038,.038,yellow,-pitLength+14,pitLength-14);
 for(let side of [-1,1]){
  let a=side,b=7.58*a,c=8.67*a,skip=i=>side===1&&(i<=pitLength||i>=n-pitLength);
  ribbon(7.28*a,7.445*a,.016,.016,white);ribbon(b,c,.027,.051,white,0,n,skip);
  ribbon(b,c,.032,.056,stripe,0,n,i=>skip(i)||i%4<2);
  ribbon(c,11.7*a,.015,-.021,land,0,n,skip);
  ribbon(11.6*a,11.6*a,-.49,.95,concrete,0,n,skip);
  ribbon(11.58*a,11.58*a,.64,.83,id===2?cyan:stripe,0,n,skip);
  ribbon(11.6*a,11.96*a,.96,.96,metal,0,n,skip);
  if(!pass)ribbon(11.8*a,30*a,-.05,-1.15,land);
  for(let i=0;i<n;i+=3){
   if(skip(i))continue;let u=put(group(base),tr.pos(i*step,11.81*a));
   box(u,metal,0,2.26,0,.088,3.16,.097);
   for(let j=0;j<4;j++)box(u,metal,0,1.25+j*.84,0,.032,.034,step*3.12);
   if(i%6===0&&Math.abs(tr.sample(i*step+14).k)>.009){
    box(u,metal,-a*.21,1.934,0,.11,1.23,2.42);
    for(let j of [-1,1])for(let k of [-1,1])box(u,yellow,-a*.282,1.94+j*.234,k*.59,.081,.164,.82).rotation.x=j*Math.sign(tr.sample(i*step+14).k)*.67
   }
   if(i%12===0)box(u,yellow,-a*.12,1.49,0,.21,.38,.14);
   if((pass||sunset)&&i%9===0&&Math.abs(tr.sample(i*step).y)>2&&Math.abs(G.delta(i*step,0,tr.len))>21)box(u,concrete,-a*4,-8,0,1.6,15.13,2.3);
   if(i%6===0&&(!pass||Math.abs(G.delta(i*step,0,tr.len))>115)){
    let pt=tr.pos(i*step,a*(28+random()*68));
    if(pass&&Math.hypot(pt.x,pt.z)<55)continue;
    let height=5+random()*12;
    if(night){box(base,metal,pt.x,height*.5-1,pt.z,8,height,9);box(base,i%4?cyan:purple,pt.x,height-1.44,pt.z,8.2,.32,9.2)}
    else{cyl(base,metal,pt.x,height*.32-1,pt.z,.31,height*.7,6,'y');cyl(base,forest,pt.x,height*.65-1,pt.z,.13,height*(pass?1:.55),7,'y',pass?3.9:2.6)}
   }
  }
 }
 if(pass){
  ribbon(-23,22,-.58,-.58,concrete,-25,25);
  for(let a of [-1,1]){
   ribbon(11.55*a,11.55*a,-.51,-1.1,metal,-40,40);
   for(let x of [-8,8]){let p=tr.pos(a*22,x);box(base,concrete,p.x,p.y/2-1,p.z,2,p.y,2)}
  }
 }
 for(let i=-15;i<15;i++)for(let k=0;k<2;k++){
  let p=tr.pos(k*.5,i*.49);put(box(base,(i+k)%2?white:black,0,0,0,.495,.01,.51),p,.041)
 }
 for(let i=0;i<8;i++){
  let u=put(group(base),tr.pos(-8.6*Math.floor(i/2)-6,i%2?2:-2));
  box(u,white,0,.03,-2.59,2.9,.015,.136);for(let a of [-1,1])box(u,white,a*1.396,.03,-1.82,.115,.015,1.6);
  let garage=put(group(base),tr.pos(-32+i*8,15.6));
  box(garage,metal,2,2,0,4,4,7.8);box(garage,concrete,1.7,4,0,6.8,.31,7.99);
  box(garage,i%2?stripe:cyan,-.24,1.8,-3.36,.51,3.6,.41);box(garage,white,-.16,3.53,0,.18,.19,6.8);
  box(garage,yellow,-3.28,.052,2.85,4,.041,.116);
  for(let x of [1,2])for(let y=0;y<3;y++)cyl(garage,rubber,-.98,.175+.33*y,x,.43,.317,10,'y')
 }
 for(let i=-14;i<=14;i++){
  let o=put(group(base),tr.pos(i*8,15.46));box(o,concrete,0,.44,0,.26,.91,8.15)
 }
 let signs=['GRIDSHIFT','PIT  →','SUNCREST','SLOW  ›››'].map((name,i)=>basic(0xffffff,{map:signTex(i===2?G.tracks[id][0].toUpperCase():name,i===0?'#f24813':'#131921','#ffffff')}));
 for(let i=0;i<4;i++){
  let o=put(group(base),tr.pos(i===0?0:i===1?-118:i===2?tr.len*.32:tr.len*.74));
  for(let a of [-11,15])box(o,metal,a,3.95,0,.42,8,.45);
  box(o,metal,2,7.42,0,26,1.86,.67);
  mesh(o,new T.PlaneGeometry(12.2,1.85),signs[i],0,7.42,.349);
  for(let x of [-8.05,8.05])box(o,i%2?yellow:stripe,x,7.42,.345,3,1.79,.07);
  box(o,white,0,6.4,0,21,.12,.36)
 }
 // Terraced seating, spectators and floodlight towers.
 let crowd=[stripe,yellow,white,cyan,metal,concrete];
 for(let i=-3;i<=3;i++){
  let o=put(group(base),tr.pos(i*18,-13.91));
  box(o,metal,-9,6,0,.61,12,17.99);box(o,metal,-4,12.32,0,11.1,.379,18.05).rotation.z=-.107;
  box(o,stripe,1.44,11.72,0,.21,.46,18.1);box(o,white,1.41,11.42,0,.16,.13,18.1);
  for(let j=0;j<9;j++){
   box(o,concrete,-j,.43+j*.72,0,1.14,.74,17.99);
   for(let k=0;k<22;k++){
    if(random()<.23)continue;let z=k*.792-8.44;
    box(o,crowd[Math.floor(random()*6)],-j,1.24+j*.72,z,.434,.81,.45);
    box(o,metal,-j,1.802+j*.72,z,.28,.32,.3)
   }
  }
 }
 let lamps=[];
 for(let i=0;i<tr.len;i+=night?34:68){
  let sign=i%68===0?-1:1;
  let o=put(group(base),tr.pos(i,sign===1&&Math.abs(G.delta(i,0,tr.len))<125?16:sign*12.64));
  cyl(o,metal,0,6.2,0,.105,12.4,7,'y');
  box(o,metal,-sign*1.23,12.46,0,2.61,.15,.147);
  box(o,white,-sign*2.46,12.318,0,1.4,.184,2.8);
  if(night){
   let p=tr.pos(i,sign*9.99);lamps.push(glow(s,0xb6ddff,p.x,p.y+12.13,p.z,12,8));
   let a=put(mesh(s,new T.PlaneGeometry(5,22),basic(0x9bcdff,{map:glowTex,transparent:true,opacity:.49,depthWrite:false,blending:T.AdditiveBlending})),tr.pos(i,sign*5.7),.088);a.rotation.x-=PI/2
  }
 }
 batch(base);
 let cars=world.cars.map(c=>{let model=vehicle(c.m,c.color,false);s.add(model.car);return model});
 cars.forEach(o=>o.car.visible=false);
 let sample=tr.pos(-19,0);
 cars[me].coat.envMap=captureSet(s,new T.Vector3(sample.x,sample.y+1.81,sample.z));
 cars[me].coat.envMapIntensity=night?2.1:1.24;
 let parts=new Map(),marshals=group(s);
 function person(p,color){
  let o=group(p);
  box(o,color,0,1.01,0,.51,.64,.345);box(o,white,0,1.087,0,.52,.076,.36);
  oval(o,yellow,0,1.57,0,.233,.253,.245);box(o,trim,0,1.55,-.157,.393,.12,.149);
  for(let a of [-1,1]){
   box(o,metal,a*.147,.443,0,.203,.826,.23);
   bar(o,color,[a*.25,1.242,0],[a*.302,.98,-.364],.081)
  }
  return batch(o)
 }
 for(let a of [-1,1])person(marshals,stripe).position.x=a*.465;
 let pitPeople=world.cars.map(c=>{let o=put(group(s),tr.pos(-32+c.i*8,12),.07);for(let j of [-1,1]){
  let p=person(o,cyan);p.rotation.y=j*PI/2;p.position.z=j*1.12;
 }return o});
 let effects=Array.from({length:36},()=>{let o=glow(s,0xaaaaaa,0,0,0,1,1);o.visible=false;return {o,life:0}});
 let rain;
 if(night){
  let pos=[];for(let j=0;j<620;j++){let x=random()*32-16,y=random()*23,z=random()*35-21;pos.push(x,y,z,x+.12,y-.76,z+.2)}
  let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));rain=new T.LineSegments(g,new T.LineBasicMaterial({color:0xbee3ff,transparent:true,opacity:.29}));s.add(rain)
 }
 let headlights=new T.SpotLight(0xc3e6ff,night?1320:0,68,.57,.52,1.34);s.add(headlights,headlights.target);
 // Two strips per skid segment, updated as a ring buffer in a single draw.
 let marks=new T.BufferGeometry(),rubberMarks=new Float32Array(6*3*320),markIndex=0,markAt=[];
 marks.setAttribute('position',new T.BufferAttribute(rubberMarks,3).setUsage(T.DynamicDrawUsage));
 let streak=mesh(s,marks,basic(0x11131a,{transparent:true,opacity:.41,depthWrite:false}));streak.frustumCulled=false;
 function layRubber(b){
  let last=markAt[b.i];markAt[b.i]={s:b.s,l:b.l};
  if(!last||b.pit>=2||b.s-last.s>6||b.s-last.s<.04||Math.abs(b.l)>7.3)return;
  for(let side of [-.82,.82]){
   let start=last.s-1.37,end=b.s-1.37;
   let pts=[tr.pos(start,last.l+side-.114),tr.pos(start,last.l+side+.114),tr.pos(end,b.l+side+.114),tr.pos(end,b.l+side-.114)];
   let at=18*(markIndex++%320);
   for(let j of [0,1,2,0,2,3]){let p=pts[j];rubberMarks[at++]=p.x;rubberMarks[at++]=p.y+.028;rubberMarks[at++]=p.z}
  }
  marks.attributes.position.needsUpdate=true
 }
 camera.clearViewOffset();camera.fov=60;camera.updateProjectionMatrix();
 let ghostCar,ghostModel;
 return {s,cars,frame(w,driver,dt,view,replay,pacer){
  if(ghostCar)ghostCar.visible=false;
  if(pacer){
   if(ghostModel!==pacer.m){
    if(ghostCar)disposeTree(ghostCar);
    ghostModel=pacer.m;ghostCar=vehicle(ghostModel,2,false).car;
    let tint=basic(0x58dfff,{transparent:true,opacity:.165,depthWrite:false,side:T.FrontSide});
    ghostCar.traverse(o=>{if(o.isSprite||o.material===shadowMat)o.visible=false;else if(o.isMesh)o.material=tint});
    s.add(ghostCar)
   }
   let p=w.cars[driver],ds=G.delta(pacer.s,p.s,tr.len);
   ghostCar.visible=ds> -2&&ds<164&&Math.hypot(ds,p.l-pacer.l)>2.85;
   put(ghostCar,tr.pos(pacer.s,pacer.l),.055);ghostCar.rotation.y+=pacer.yaw
  }
  let c=w.cars[driver],pt=tr.pos(c.s,c.l);
  for(let b of w.cars){
   let o=cars[b.i],d=G.delta(b.s,c.s,tr.len),pos=tr.pos(b.s,b.l);
   o.car.visible=(!b.done||w.time-b.done<3||b.i===driver)&&(Math.abs(d)<245||(pass&&Math.abs(pos.x)+Math.abs(pos.z)<86))&&!(b.i===driver&&view===1);
   if(!o.car.visible)continue;
   put(o.car,pos,.042);o.car.rotation.y+=b.yaw;o.update(b,night);
   if(!replay&&(b.slip>.37||b.brake>.85))layRubber(b);else markAt[b.i]=null;
   if((b.temp>107||b.slip>.45||night&&b.v>10||Math.abs(b.l)>8.6&&b.pit<2)&&Math.random()<dt*17){
    let f=effects.find(a=>a.life<=0);
    if(f){f.life=1;f.o.visible=true;let q=tr.pos(b.s+(b.temp>107?1.53:-1.73),b.l+Math.sign(random()-.5)*.824);f.o.position.set(q.x,q.y+.44,q.z);f.o.material.color.set(b.temp>107?0x696360:night?0xbadaff:0xceae91)}
   }
  }
  for(let b of w.cars){
   let p=pitPeople[b.i];p.visible=Math.abs(G.delta(c.s,0,tr.len))<161;
   p.children.forEach((o,i)=>{o.position.x=b.pit===3?(i?1.55:-1.55):2.27;o.rotation.z=b.pit===3?Math.sin(w.time*12)*.25:0})
  }
  for(let f of effects)if(f.life>0){f.life-=dt*1.38;f.o.visible=f.life>0;f.o.position.y+=dt*1.68;f.o.scale.setScalar(1+(1-f.life)*3.5);f.o.material.opacity=f.life*.55}
  for(let b of w.debris){
   let o=parts.get(b.id);
   if(!o){
    o=group(s);parts.set(b.id,o);
    if(b.kind==='tire')wheel(o,.36,.31,1,0,false);
    else if(b.kind==='shard')box(o,silver,0,.112,0,.535,.18,.283).rotation.z=.237;
    else box(o,b.kind==='wing'?trim:stripe,0,.171,0,1.82,.283,.354)
   }
   put(o,tr.pos(b.s,b.l),b.h+(b.kind==='tire'?.406:.077));o.rotation.y+=b.id*1.48
  }
  for(let [key,o] of parts)if(!w.debris.some(b=>b.id===key)){disposeTree(o);parts.delete(key)}
  marshals.visible=!!w.crew;if(w.crew)put(marshals,tr.pos(w.crew.s,w.crew.l),.11+Math.abs(Math.sin(w.time*9))*.11);
  let speed=c.v/80,bumps=(Math.abs(c.l)>7.5&&c.pit<2?.063*speed:0)+c.flash*.51;
  let chase=view===0,dist=chase?8.07+speed*1.19:view===2?8:-2.24;
  let q=tr.pos(c.s-dist,c.l+(view===2?Math.sin(w.time*.8)*6:-c.vl*.085));
  let target=tr.pos(c.s+(chase?12:view===2?3:33),c.l+(view===1?c.vl*.32:0));
  camera.position.set(q.x,q.y+(chase?3.07+speed*.52:view===2?4.41:.91)+Math.sin(w.time*57)*bumps,q.z);
  camera.lookAt(target.x,target.y+(view===1?1.18:chase?-.64:.677),target.z);camera.rotateZ(c.roll*.28);
  camera.fov=mix(camera.fov,(view===2?53:59)+speed*15+(innerWidth<innerHeight?13:0),Math.min(1,dt*5));camera.updateProjectionMatrix();
  dome.position.copy(camera.position);
  if(night){
   let beam=tr.pos(c.s+19,c.l);
   headlights.position.set(pt.x,pt.y+1.31,pt.z);headlights.target.position.set(beam.x,beam.y-.58,beam.z);
   rain.position.copy(camera.position);rain.rotation.y=camera.rotation.y;rain.position.y-=mod(w.time*23,10)
  }
  renderer.render(s,camera)
 }}
}
