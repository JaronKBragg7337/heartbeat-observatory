// Hugh broadcasts the next sowing after the last furrow. This scene shows
// the work. Inventory and the dated harvest remain owned by the farm sim.
import { createSowPath } from './sow-path.mjs';
import { makeSeedBag } from './seed-bag.mjs';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const smooth=u=>u*u*(3-2*u);
const period=1.25, release=.55, count=24, gravity=9.81;

// Position the midpoint of his palm, in metres from his feet. Scoop into
// the falling heap, clear the rim, swing out, then open up and recover.
const keys=[
  [0,.037,1.162,.318],[.14,.074,1.066,.31],[.29,.034,1.171,.328],
  [.405,-.205,1.035,.31],[release,-.403,1.245,.475],
  [.68,-.685,1.31,.244],[.81,-.455,1.113,.24],[1,.014,1.13,.33]
];
function palm(v,u,fill) {
  let i=1;
  while(i<keys.length-1 && u>keys[i][0]) i++;
  const a=keys[i-1],b=keys[i],t=(u-a[0])/(b[0]-a[0]);
  // Hermite tangents give the hand real outgoing speed at release.
  function interp(d) {
    const l=keys[Math.max(0,i-2)], r=keys[Math.min(keys.length-1,i+1)];
    const value=k=>k[d]-(d===2 && k===keys[1] ? .045*(1-fill):0);
    const m=i===1?0:(value(b)-value(l))/(b[0]-l[0]);
    const n=i===keys.length-1?0:(value(r)-value(a))/(r[0]-a[0]);
    return value(a)+(value(b)-value(a))*smooth(t)+(b[0]-a[0])*t*(1-t)*((1-t)*m-t*n);
  }
  return v.set(interp(1),interp(2),interp(3));
}
export function makeSowing(ctx,holder,lit,land,plot,soil,animals,reach) {
  const { THREE,people,Q }=ctx, path=createSowPath(plot,land);
  const bag=makeSeedBag(ctx,lit);
  const grain=new THREE.InstancedMesh(new THREE.OctahedronGeometry(1),
    lit(new THREE.MeshStandardMaterial({color:0xe1ab4f,roughness:.84})),count*3);
  grain.name='Broadcast seed'; grain.frustumCulled=false;
  grain.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  grain.visible=bag.root.visible=false;
  holder.add(bag.root,grain);
  const L=new THREE.Vector3(),R=L.clone(),p=L.clone(),model=new THREE.Object3D();
  const api={path,bag,grain,active:false,previewing:false,elapsed:0,phase:0,
    handErr:[0,0],flights:[],casts:0,landed:0,preview,seek,step,pose,post};
  const tm=animals.TM;
  let saved=null,last=-1,btn=null,at=path.sample(0),handful=false,live=false;
  if(Q.get('hud')!=='0') {
    btn=document.createElement('button');
    btn.id='sowBtn'; btn.type='button';btn.hidden=true;
    btn.setAttribute('aria-label','Preview Hugh sowing the ploughed strip');
    btn.textContent='Sowing';btn.setAttribute('aria-pressed','false');
    btn.onclick=()=>preview(saved?null:-people.figs.king.root.position.z);
    document.getElementById('keys').append(btn);
  }
  function clear() {
    last=-1;api.casts=api.landed=0;api.flights.length=0;grain.count=0;grain.visible=false;
  }
  function seek(t) {
    if(!Number.isFinite(t))throw new RangeError('Sowing needs elapsed seconds');
    api.elapsed=clamp(t,0,path.duration); clear();
    at=api.at=path.sample(api.elapsed);
  }
  // A reversible look ahead. Restore even a partially sown strip exactly
  // where the player left it. The cart and the court keep their own time.
  function preview(y=null) {
    if(y!==null && ctx.living?.view)return;
    if(y===null) {
      if(!saved)return;
      const {s,v,phase,elapsed}=saved;
      saved=null;tm.s=s;tm.v=v;tm.manPhase=phase;seek(elapsed);
    } else {
      if(!Number.isFinite(y))throw new RangeError('Sowing needs a field position');
      saved??={s:tm.s,v:tm.v,phase:tm.manPhase,elapsed:api.elapsed};
      tm.s=land.length;
      const row=path.lanes[6];
      seek(row.start+(row.from-clamp(y+1.4,116,300))/.8);
      document.getElementById('hintWalk')?.classList.add('gone');
    }
    api.previewing=!!saved;
    tm.init=false;tm.lastMan=null;tm.lane=land.sample(tm.s).lane;
    for(const ox of [animals.ox1,animals.ox2])for(const foot of ox.legs) {
      foot.locked=false;foot.mark=null;foot.off.set(0,0,0);
    }
    if(btn) {
      btn.textContent=saved?'End sowing':'Sowing';btn.setAttribute('aria-pressed',String(!!saved));
      btn.setAttribute('aria-label',saved?'End sowing preview':'Preview Hugh sowing the ploughed strip');
    }
  }
  function step(dt,field=null) {
    if(field) {
      if(btn)btn.hidden=true;
      const next=field.sow;
      if(!live || !next || at.job!==next.job || next.elapsed<api.elapsed || next.elapsed-api.elapsed>1) {
        if(!live || api.active || next)clear();
        handful=false;
      }
      live=true;
      api.active=!!next;
      bag.root.visible=grain.visible=false;
      api.elapsed=next?.elapsed??0;
      if(next)at=api.at=next;
      return;
    }
    if(live){live=false;seek(0);}
    if(btn) {
      const {x,z}=people.figs.king.root.position;
      const near=x>=-15 && x<=1.5 && -z>=108 && -z<=306;
      if(near===btn.hidden)btn.hidden=!near;
      if(!near && saved)preview(null);
    }
    api.active=tm.s>=land.length;
    bag.root.visible=grain.visible=false;
    if(!api.active) {
      if(api.elapsed || api.flights.length)seek(0);
      return;
    }
    api.elapsed=Math.min(path.duration,api.elapsed+dt);
    if(api.elapsed===path.duration)for(const f of api.flights)f.born-=dt;
    at=api.at=path.sample(api.elapsed);
  }
  function pose(man,walk) {
    const {x,y,yaw,sowing,lane,done}=at;
    man.root.position.set(x,.03-man.feet,-y);
    man.root.rotation.y=Math.atan2(Math.cos(yaw),-Math.sin(yaw));
    walk(man,0,!done && api.elapsed>2?1:0);
    const row=path.lanes[lane], cycles=live?at.seconds/period:(api.elapsed-row.start)/period;
    api.cycle=Math.floor(cycles);
    api.phase=sowing?cycles-api.cycle:0;
    api.fill=live?at.fill:Math.max(0,1-api.elapsed/path.duration);
    if(man.level<0 || man.level>2 || man.hidden)return;
    bag.root.visible=true;
    bag.root.position.set(x,.03,-y);
    bag.root.rotation.y=man.root.rotation.y;
    bag.root.updateMatrixWorld(true);
    bag.update(api.fill,sowing?Math.sin(cycles*Math.PI*2):0);
  }
  function broadcast(origin,row,id) {
    let seed=id+321;
    const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    const dir=Math.sign(row.to-row.from);
    const start=origin.clone();
    for(let i=0;i<count;i++) {
      const x=row.x+(.5-random())*.67;
      const y=clamp(at.y+dir*(.32+1.12*(i+random())/count),Math.min(row.from,row.to),Math.max(row.from,row.to));
      const ground=soil.heightAt(x,y);
      const vy=.58+random()*.97;
      const duration=(vy+Math.sqrt(vy*vy+2*gravity*(start.y-ground-.005)))/gravity;
      api.flights.push({start,x,y,ground,vy,duration,born:api.elapsed,spin:random()*6.28,down:false});
    }
    api.casts++;
  }
  function draw(hand) {
    let n=0;
    // A few kernels show above the cupped palm all the way from the
    // mouth of the bag to release, in the same draw as the flying grain.
    if(handful)for(let i=0;i<12;i++) {
      model.position.set(Math.sin(i*2.4)*.021,.098+(i%4)*.009,-.017+Math.cos(i*2.4)*.009).applyMatrix4(hand);
      model.rotation.set(i*.42,i*2.4,0);
      model.scale.set(.009,.0048,.005);
      model.updateMatrix();grain.setMatrixAt(n++,model.matrix);
    }
    while(api.flights.length && api.elapsed-api.flights[0].born>3)api.flights.shift();
    for(const f of api.flights) {
      const t=api.elapsed-f.born,dt=Math.min(f.duration,t),u=dt/f.duration;
      if(u>=1 && !f.down) {api.landed++;f.down=true;}
      const settle=clamp(t-f.duration-1.3,0,.7)/.7;
      if(settle===1)continue;
      const h=f.down?f.ground+.005:f.start.y+dt*(f.vy-.5*gravity*dt);
      model.position.set(f.start.x+(f.x-f.start.x)*u,h,f.start.z+(-f.y-f.start.z)*u);
      model.rotation.set(0,f.spin+dt*4,f.down?0:dt*18+f.spin);
      model.scale.set(.011,.0048,.0055).multiplyScalar(1-settle);
      model.updateMatrix(); grain.setMatrixAt(n++,model.matrix);
    }
    grain.count=n; grain.visible=n>0; if(n)grain.instanceMatrix.needsUpdate=true;
  }
  function post(man) {
    if(!bag.root.visible)return;
    const m=bag.root.matrixWorld;
    // Walking clips leave the fingers splayed. Turn the left palm inwards
    // round the rolled rim and cup the right until he broadcasts the handful.
    const b=man.bones;
    b.hand_l.rotateY(Math.PI*.93);
    if(man.level===0 || man.prev===0)for(const side of ['l','r']) {
      const index=b['index_01_'+side], pinky=b['pinky_01_'+side];
      if(!index || !pinky)continue;
      const curl=side==='l'?1:at.sowing?1-smooth(clamp((api.phase-.48)/.11,0,1)):.3;
      const axis=p.copy(pinky.position).sub(index.position).normalize().multiplyScalar(side==='l'?1:-1);
      for(const name of ['index','middle','ring','pinky']) {
        b[name+'_01_'+side].rotateOnWorldAxis(axis,.18*curl);
        b[name+'_02_'+side].rotateX(.32*curl);
      }
    }
    L.set(.239,1.063,.30).applyMatrix4(m);
    if(at.sowing)palm(R,api.phase,api.fill);
    else R.set(-.16,.94,.17);
    R.applyMatrix4(m);
    if(api.elapsed<2) {
      const grab=smooth(clamp(api.elapsed/1.25,0,1));
      L.lerp(tm.hands[0],1-grab);R.lerp(tm.hands[1],1-grab);
    }
    api.handErr[0]=reach(man,'l',L);api.handErr[1]=reach(man,'r',R);
    const id=at.lane*1000+api.cycle;
    // Only release from a posed hand, never on a headland or a skipped frame.
    if(at.sowing && api.phase>=release && api.phase<.68 && id!==last) {
      last=id;
      if(man.dist<18)broadcast(p.set(0,.085,0).applyMatrix4(man.bones.hand_r.matrixWorld),at.row??path.lanes[at.lane],id);
    }
    handful=at.sowing && api.phase>.14 && api.phase<release && man.dist<18;
    draw(b.hand_r.matrixWorld);
  }
  return api;
}
