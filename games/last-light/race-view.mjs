import {crewAt} from './service.mjs';
import {clamp} from './physics.mjs';

// Add paired spokes to the flat alloy discs without more wheel draws.
function alloys(T){
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=128;
  const ctx=canvas.getContext('2d');
  ctx.translate(64,64);
  function circle(radius,color){
    ctx.fillStyle=color;ctx.beginPath();ctx.arc(0,0,radius,0,Math.PI*2);ctx.fill();
  }
  circle(64,'#d3d6db');circle(58,'#242629');circle(46,'#626367');circle(38,'#464949');
  for(let i=0;i<5;i++){
    for(const sign of [-1,1]){
      ctx.beginPath();ctx.moveTo(-5*sign,10);ctx.lineTo(8*sign,18);
      ctx.lineTo(20*sign,59);ctx.lineTo(11*sign,59);ctx.closePath();
      ctx.fillStyle=sign<0?'#c4c8d0':'#ffffff';ctx.fill();
    }
    ctx.rotate(2*Math.PI/5);
  }
  circle(16,'#a5a7aa');circle(8,'#2a2a2c');
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;return map;
}

// All eight cars currently share the same coupe geometry. Draw the far meshes
// once per geometry across the pack, retaining hub transforms and paint colors.
function batchRivals(look,views){
  const {THREE:T,scene}=look, groups=new Map(), entries=[];
  let alloy;
  for(const v of views){
    v.far?.traverse(o=>{
      if(!o.isMesh)return;
      const key=o.geometry;
      let batch=groups.get(key);
      const name=Object.keys(v.materials).find(k=>v.materials[k]===o.material);
      if(!batch){
        const material=name==='lamp_brake'?new T.MeshBasicMaterial({color:0xffffff}):o.material.clone();
        if(name==='paint')material.color.set(0xffffff);
        // Some far-model wheels have inward winding. Detect on import so a
        // corrected export can replace them without a second change here.
        if(name==='rubber'||name==='rim'){
          const {position:p,normal:n}=key.attributes;
          let dot=0;
          for(let i=0;i<p.count;i++)
            dot+=p.getX(i)*n.getX(i)+p.getY(i)*n.getY(i)+p.getZ(i)*n.getZ(i);
          if(dot<0)material.side=T.BackSide;
          if(name==='rim'&&!key.attributes.uv){
            let radius=0;
            const uv=[];
            for(let i=0;i<p.count;i++)radius=Math.max(radius,Math.hypot(p.getY(i),p.getZ(i)));
            for(let i=0;i<p.count;i++)uv.push(.5+p.getY(i)/(2*radius),.5+p.getZ(i)/(2*radius));
            key.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
            material.map=alloy??=alloys(T);material.metalness=.68;
          }
        }
        batch=new T.InstancedMesh(key,material,views.length*2);
        batch.frustumCulled=false;
        batch.receiveShadow=true;
        batch.instanceMatrix.setUsage(T.DynamicDrawUsage);
        groups.set(key,batch);scene.add(batch);
      }
      o.visible=false;
      entries.push({v,o,batch,name});
    });
  }
  const lamp=new T.Color();
  return ()=>{
    for(const batch of groups.values())batch.count=0;
    for(const v of views){
      if(!v.far)continue;
      v.far.visible=v.root.visible && look.camera.position.distanceTo(v.root.position)>v.detailDistance;
      if(v.far.visible)v.root.updateMatrixWorld(true);
    }
    for(const {v,o,batch,name} of entries){
      if(!v.far.visible||!o.parent.visible||!o.parent.parent.visible)continue;
      const i=batch.count++;
      batch.setMatrixAt(i,o.matrixWorld);
      if(name==='paint')batch.setColorAt(i,v.materials.paint.color);
      if(name==='lamp_brake')batch.setColorAt(i,lamp.set(v.materials.lamp_brake.emissiveIntensity>1?0xff3517:0x620106));
    }
    for(const b of groups.values()){
      b.visible=b.count>0;b.instanceMatrix.needsUpdate=true;
      if(b.instanceColor)b.instanceColor.needsUpdate=true;
    }
  };
}

export function raceView(look,views,quality){
  const {THREE:T,scene,road}=look;
  const batch=batchRivals(look,views);
  const figures=scene.getObjectByName('people')?.userData.figures;
  const group=new T.Group();scene.add(group);
  const pieces=new Map(),people=new Map();
  const smoke=[];
  let vapor;
  function steam(c,time){
    const heat=clamp((c.temp-106)/22,0,1);
    if(!heat||c.tow||!views[c.i].root.visible)return;
    if(!vapor){
      const can=document.createElement('canvas');can.width=can.height=64;
      const ctx=can.getContext('2d'),g=ctx.createRadialGradient(32,32,0,32,32,32);
      g.addColorStop(0,'#ffffff');g.addColorStop(1,'#ffffff00');
      ctx.fillStyle=g;ctx.fillRect(0,0,64,64);vapor=new T.CanvasTexture(can);
    }
    for(let i=0;i<7;i++){
      const age=(time*1.3+i/7)%1;
      let sprite=smoke.find(o=>!o.visible);
      if(!sprite){
        sprite=new T.Sprite(new T.SpriteMaterial({map:vapor,depthWrite:false}));
        group.add(sprite);smoke.push(sprite);
      }
      sprite.visible=true;
      sprite.position.set(.34*Math.sin(i*17+time),.72+age*2.1,-1.8+age*c.speed*.32);
      views[c.i].root.localToWorld(sprite.position);
      sprite.scale.setScalar(.82+age*2);
      sprite.material.opacity=heat*.46*(1-age);
    }
  }
  const shard=new T.Mesh(new T.OctahedronGeometry(.2),new T.MeshStandardMaterial({color:0x686260,metalness:.65}));
  shard.scale.set(1,.24,.49);
  function figure(key,pose,p,yaw,color,tilt,role){
    const source=figures?.getObjectByName(pose);
    if(!source)return;
    const id=key+pose;
    let o=people.get(id);
    if(!o){
      // Fable, turn 7: real human figures share one picture; people.mjs hands out a dressed copy.
      const make=scene.getObjectByName('people')?.userData.makeFigure;
      o=make?make(pose,color,0xffe5b0):source.clone();
      group.add(o);people.set(id,o);
    }
    o.visible=true;o.position.copy(p);o.rotation.set(tilt,yaw,0,'YXZ');
    if(role)scene.getObjectByName('people')?.userData.animateFigure?.(o,role);
  }
  function clear(){
    for(const piece of pieces.values())group.remove(piece);
    pieces.clear();
    for(const o of people.values())o.visible=false;
  }
  function drawPiece(b){
    let obj=pieces.get(b.id);
    if(!obj){
      const original=b.part&&views[b.owner].parts(b.part);
      const mesh=(original||shard).clone();
      mesh.visible=true;
      if(original){
        mesh.position.setScalar(0);mesh.rotation.set(0,0,0);
        const center=new T.Box3().setFromObject(mesh).getCenter(new T.Vector3());
        mesh.position.sub(center);
      }
      obj=new T.Group();obj.add(mesh);group.add(obj);pieces.set(b.id,obj);
    }
    const p=road.sample(b.s,b.l);
    obj.position.set(p.x,p.y+b.h+(b.kind==='tire'?.35:b.kind==='shard'?.05:.24),p.z);
    obj.rotation.set(b.kind==='tire'?-b.spin:b.h*Math.sin(b.spin),p.yaw+(b.kind==='tire'?.2:b.spin),p.bank,'YXZ');
  }
  const corners=['wheel_fl','wheel_fr','wheel_rl','wheel_rr'];
  function dress(c,v,player){
    const off=c.parts||[];
    const signature=off.join(',');
    if(v.missingParts!==signature){
      for(const part of [...corners,'bumper_f','bumper_r','wing'])v.setPartVisible(part,!off.includes(part));
      for(const light of ['lamp_tail','lamp_brake'])v.setPartVisible(light,!off.includes('bumper_r'));
      v.setPartVisible('lamp_head',!off.includes('bumper_f'));
      v.missingParts=signature;
    }
    if(v.flat!==c.flat){
      corners.forEach((name,i)=>{const hub=v.parts(name);if(hub)hub.scale.y=i===c.flat?.73:1});
      v.flat=c.flat;
    }
    v.detailDistance=player?Infinity:signature||c.flat!=null?38:quality==='high'?8.4:7;
  }
  function draw(w){
    batch();
    for(const sprite of smoke)sprite.visible=false;
    if(w.laps)for(const c of w.cars)steam(c,w.time);
    for(const o of people.values())o.visible=false;
    for(const [id,o] of pieces)if(!w.debris?.some(b=>b.id===id)){group.remove(o);pieces.delete(id)}
    for(const b of w.debris||[])drawPiece(b);
    if(w.crew){
      const c=w.crew,p=road.sample(c.s,c.l);
      const b=w.debris[0];
      const angle=b?Math.atan2(c.l-b.l,road.phase(b.s-c.s)):0;
      const stride=Math.sin(w.time*14);
      if(!c.work)p.y+=.05*Math.abs(stride);
      figure('safety',figures?.getObjectByName('marshal_stand')?(c.work?'marshal_kneel':'marshal_stand'):(c.work?'crew_kneel':'crew_stand'),p,p.yaw+angle,0xff6514,-.13+.06*stride);
    }
    for(const c of w.cars){
      if(c.pit!=='service')continue;
      const distance=look.camera.position.distanceTo(views[c.i].root.position);
      if(distance>95)continue;
      for(const role of crewAt(c,road.data.pit.side)){
        const p=road.sample(c.s+role.s,c.l+role.x);
        const kneel=role.phase==='work'&&role.job!=='fuel'&&role.action!=='rise';
        const base=kneel?'crew_kneel':role.job==='fuel'?'crew_fuel':'crew_stand';
        const pose=distance>18&&figures?.getObjectByName(base+'_far')?base+'_far':base;
        figure(c.i+'_'+role.id,pose,p,p.yaw+role.yaw,0x2262a6,0,role);
      }
    }
  }
  return {dress,draw,clear};
}

