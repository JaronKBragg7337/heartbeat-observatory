// Alice and the first dated wheat strip. Positions on the survey are
// (east,north). Three uses (east,height,-north). The same person changes
// stations. A preview never adds grain to the permanent store.
import { harvestClock, livingHarvest } from './harvest-clock.mjs';
import { makeHarvestGear } from './harvest-gear.mjs';
import { makeClothSack } from './cloth-sacks.mjs';
import { SACK } from './sim/grain.mjs';
const clip=x=>Math.max(0,Math.min(1,x));
const ease=x=>clip(x)**2*(3-2*clip(x));
const mix=(a,b,w)=>a+(b-a)*w;
const pi=Math.PI;

export function makeHarvest(ctx) {
  const {THREE:T,people,animals,crops,Q}=ctx;
  const demo=harvestClock(crops.plots[0]), alice=people.figs.alice, lit=animals.lit;
  const project=livingHarvest(crops.survey);
  let clock=demo;
  const group=new T.Group();group.name='Alice and the harvest'; animals.holder.add(group);
  const gear=makeHarvestGear(ctx,lit), {sickle,staff,beater,scoop,sheaf}=gear;
  // Match the cut straw to the golden stand under the outdoor sun.
  sheaf.material.color.setRGB(.40,.285,.16);
  const sacks=clock.lots.map((_,i)=>makeClothSack(ctx,lit,i));
  const pile=new T.InstancedMesh(sheaf.geometry,sheaf.material,24);
  // Standing sheaves in the stack keep the knot. The one in Alice's
  // hand starts loose, with a separate band she draws tight before laying.
  sheaf.geometry=sheaf.geometry.clone();
  sheaf.geometry.setDrawRange(0,sheaf.geometry.userData.looseEnd);
  const cord=new T.Mesh(new T.TorusGeometry(.095,.009,5,22),
    lit(new T.MeshStandardMaterial({color:0x8a562a,roughness:1})));
  const kernels=new T.InstancedMesh(new T.OctahedronGeometry(1),
    lit(new T.MeshStandardMaterial({color:0xe5ad54,roughness:.93})),56);
  for(const part of [kernels,pile]){
    part.frustumCulled=false;part.count=0;part.instanceMatrix.setUsage(T.DynamicDrawUsage);
  }
  const parts=[...Object.values(gear),pile,cord,kernels,...sacks.map(s=>s.root)];
  for(const obj of parts){obj.visible=false;group.add(obj);}
  const model=new T.Object3D(), base=new T.Object3D(), V=T.Vector3;
  const L=new V(),R=new V(),v=new V(),a=new V(),b=new V(),c=new V(),axis=new V(),up=new V(0,1,0);
  let elapsed=clock.jump('cut',96),view=null,pose,hide=false;
  const api={clock:demo,survey:crops.survey,preview,seek,manual:false,pending:0,mode:null,group,gear,sacks,kernels,pile,handErr:[0,0],
    get elapsed(){return view??elapsed;},get state(){return pose;}};
  const controls=Q.get('hud')==='0'||ctx.living?.view?null:harvestControls(api,people);
  function preview(name=null,y=96) {
    view=name===null?null:name==='full'?demo.stops.fill+143:demo.jump(name,y);
    api.mode=name;
  }
  function seek(t) {
    if(!Number.isFinite(t))throw new RangeError('Bad harvest time');
    if(view===null)elapsed=t;else view=t;
  }
  function point(out,x,h,z) { return out.set(x,h,z).applyMatrix4(base.matrix); }
  function place(x,y,yaw) {
    base.position.set(x,.008,-y);base.rotation.y=yaw;base.updateMatrix();
    alice.root.position.copy(base.position);alice.root.position.y-=alice.feet;alice.root.rotation.y=yaw;
  }
  function stack(i,row=clock) {
    // Leave each bundle lying between two rows after it is tied.
    const j=i%100,n=Math.floor(i/100),dir=row.direction(n);
    const x=row.left(n)+.35-dir*.38, y=row.start(n)+dir*(2*j+1.46);
    model.position.set(x,.13,-y);model.rotation.set(-dir*pi/2,.12*Math.sin(i*13),0,'YXZ');
    model.scale.setScalar(1);model.updateMatrix();
  }
  function stacks(s,k,live) {
    let n=0;
    const inBarn=live?live.barn&&Math.hypot(k.x+12.6,k.y-84.5)<14:s.phase==='thresh'||s.phase==='sort';
    if(live){
      // Keep the closest stacks across all outstanding batches in the same
      // draw call. The cart owns them from the first fork to the last unload.
      const visible=[];
      for(const field of live.fields){
        const row=field.clock;
        if(Math.abs(k.x-row.left(3))>14)continue;
        for(let lane=0;lane<7;lane++){
          const dir=row.direction(lane), dy=(k.y-row.start(lane))*dir;
          const dx=k.x-(row.left(lane)+.35-dir*.38);
          const last=Math.min(99,field.bundles-1-lane*100,Math.floor((dy+10)/2));
          for(let j=Math.max(0,Math.floor((dy-12)/2));j<=last;j++){
            const d=dx*dx+(dy-2*j-1.46)**2;
            if(d<100)visible.push({d,i:lane*100+j,row});
          }
        }
      }
      visible.sort((a,b)=>a.d-b.d);
      for(const bundle of visible){
        if(n>=(inBarn?19:24))break;
        stack(bundle.i,bundle.row);pile.setMatrixAt(n++,model.matrix);
      }
    }else if(s.phase==='cut'||s.phase==='dry') {
      for(let i=Math.min(s.bundles-1,699);i>=0 && n<24;i--){
        const lane=Math.floor(i/100), fraction=(k.y-clock.start(lane))*clock.direction(lane);
        if(Math.abs(i%100*2+1.46-fraction)>10)continue;
        if(Math.abs(k.x-clock.left(lane))>13)continue;
        stack(i);pile.setMatrixAt(n++,model.matrix);
      }
    }
    if(inBarn){
      for(let i=0;i<5;i++) {
        model.position.set(-12.98+.19*i,.095,-84.47+(i%2)*.11);
        model.rotation.set(pi*.5,.11*(i-2),0,'YXZ');model.scale.set(.93,.94,.72);
        model.updateMatrix();pile.setMatrixAt(n++,model.matrix);
      }
    }
    pile.count=n;pile.visible=n>0;if(n)pile.instanceMatrix.needsUpdate=true;
  }
  function drive(f,dt,t,walk) {
    const k=people.figs.king.root.position, king={x:k.x,y:-k.z};
    controls?.(king);
    const live=ctx.living?.view?project(ctx.living.view):null;
    if(live){
      pose=live.pose;clock=live.clock??demo;elapsed=pose.t;
      view=null;api.mode=null;
    }else{
      clock=demo;
      const step=api.manual?api.pending:dt;
      if(view===null)elapsed+=step;else view+=step;
      pose=demo.sample(view??elapsed);
    }
    api.pending=0;
    const s=pose, field=s.phase==='cut', dry=s.phase==='dry';
    hide=!live && (crops.mode!==null || !!api.transferred);
    for(const p of parts)p.visible=false;
    kernels.count=0;
    group.visible=!hide;
    f.lean=0;
    if(!live){
      if(field)crops.cut(s.lane,s.edge,s.dir);
      else crops.cut(7);
    }
    if(!hide)stacks(s,king,live);
    if(field) {
      place(s.x,s.y,s.yaw);
      f.lean=s.work?1.16+.29*Math.sin(pi*s.swing):1.25-.64*Math.sin(s.bind*pi);
      if(s.walking)walk(f,0,s.turn>0?1:.60);
      f.w[f.i('stand')]=1;
    } else if(dry || s.phase==='idle') {
      place(2.16,78,.84);
      f.w[f.i('stand')]=1;
    } else if(s.phase==='thresh'||s.phase==='sort') {
      place(-12.66,85.41,0);
      f.w[f.i('stand')]=1;
      f.lean=s.phase==='thresh'? .26+.53*Math.sin(pi*s.u)**4:.88+.42*Math.cos(2*pi*s.u);
    } else {
      // The east bay's planks are 22 cm above the threshing floor.
      const y0=84.05;
      const sidestep=s.i<clock.lots.length-1?ease((s.tie-.73)/.27):0;
      place(-11.315,y0+.58*(s.i+sidestep)+.04,pi/2);
      if(sidestep>0)walk(f,0,1);
      f.w[f.i('stand')]=1;
      f.lean=s.phase==='packed'? .22:1.05+.20*Math.cos(s.u*2*pi);
      for(let i=0;i<=s.i;i++){
        if(!sacks[i]){
          const next=makeClothSack(ctx,lit,i);
          sacks.push(next);parts.push(next.root);group.add(next.root);
        }
        const sack=sacks[i];
        sack.root.visible=!hide;
        sack.root.position.set(-10.696,.221,-y0-.58*i);
        sack.root.rotation.y=.4*Math.sin(i*7);
        sack.update(i===s.i?s.fill:clock.lots[i]/SACK,i===s.i?s.tie:1,0);
        sack.root.updateMatrixWorld(true);
      }
    }
    if(hide){f.root.position.set(1,-8,0);f.footprints=null;return;}
    if(f.level>=0 && f.level<=2)f.force=Math.max(f.force||0,1);
  }
  function hands(f,left,right) {
    api.handErr[0]=animals.reach(f,'l',left);api.handErr[1]=animals.reach(f,'r',right);
    left.set(0,.085,0).applyMatrix4(f.bones.hand_l.matrixWorld);
    right.set(0,.085,0).applyMatrix4(f.bones.hand_r.matrixWorld);
    if(f.level===0 || f.prev===0)for(const side of ['l','r']){
      const B=f.bones,i=B['index_01_'+side],j=B['pinky_01_'+side];if(!i||!j)continue;
      axis.copy(j.position).sub(i.position).normalize().multiplyScalar(side==='l'?1:-1);
      for(const name of ['index','middle','ring','pinky']){
        B[name+'_01_'+side].rotateOnWorldAxis(axis,.32);
        B[name+'_02_'+side].rotateX(.32);
      }
    }
  }
  function bend(f,amount) {
    axis.set(1,0,0).applyQuaternion(base.quaternion);
    people.worldTwist(f.bones.spine_01,axis,amount);
    people.worldTwist(f.bones.neck_01,axis,-amount*.41);
  }
  function cut(f,s) {
    const u=s.swing,stroke=Math.sin(pi*u),gather=ease((u-.20)/.50);
    const bind=s.bind, knot=ease(bind/.58),lay=ease((bind-.60)/.39);
    bend(f,s.work? .86+.43*stroke:.77+.56*lay);
    point(L,.22+.13*lay,s.work? .68-.06*stroke:.76-.21*lay,.53-.056*gather-.19*lay);
    if(s.work)point(R,-.33+.28*gather,.56-.09*stroke,.41+.15*stroke-.11*gather);
    else point(R,mix(-.31,.055,Math.sin(pi*knot)),.62+.133*Math.sin(knot*pi),.30+.152*Math.sin(knot*pi));
    hands(f,L,R);
    sickle.visible=true;sickle.position.copy(R);
    sickle.rotation.set(s.work? .38+.53*stroke:1.05,s.yaw+(s.work?-.67+1.32*gather:-1.75),-.12,'YXZ');
    if(s.hold<.001 || bind>=1)return;
    sheaf.visible=true;
    const radius=.27+.73*Math.sqrt(s.hold);
    sheaf.position.copy(L);sheaf.position.y+=.032;
    sheaf.quaternion.copy(base.quaternion);
    sheaf.rotateX(.43);sheaf.rotateZ(-.37);
    sheaf.scale.set(radius,1,radius);
    if(lay>0) {
      stack(s.lane*100+s.j);
      sheaf.position.lerp(model.position,lay);
      sheaf.quaternion.slerp(model.quaternion,lay);
    }
    if(knot>=.99)sheaf.geometry.setDrawRange(0,Infinity);
    else sheaf.geometry.setDrawRange(0,sheaf.geometry.userData.looseEnd);
    if(bind>0 && knot<.99) {
      cord.visible=true;cord.position.copy(sheaf.position);
      cord.quaternion.copy(sheaf.quaternion);cord.rotateX(pi/2);
      cord.scale.setScalar(1.17-.51*knot);
    }
  }
  function flail(f,s) {
    const down=ease((s.u-.12)/.38)*(1-ease((s.u-.56)/.44));
    const angle=-.94+1.96*down;
    const h=1.24-.38*down, yaw=.16;
    bend(f,.17+.53*down);
    point(R,-.05,h,.24+.135*down);
    point(L,-.05+.152*Math.sin(yaw)*Math.cos(angle),h-.152*Math.sin(angle),
      .24+.135*down+.152*Math.cos(yaw)*Math.cos(angle));
    hands(f,L,R);
    staff.visible=beater.visible=true;
    staff.position.copy(R);
    staff.rotation.set(angle,yaw,0,'YXZ');
    beater.position.set(0,0,.77).applyQuaternion(staff.quaternion).add(R);
    const hit=Math.asin(clip((beater.position.y-.14)/.52));
    const lag=Math.min(hit,1.48*Math.cos((s.u-.06)*pi*2)+.50);
    beater.rotation.set(mix(lag,hit,down),yaw,.05,'YXZ');
    if(s.u>.49 && s.u<.78) {
      const q=(s.u-.49)/.29;
      v.set(0,0,.35).applyQuaternion(beater.quaternion).add(beater.position);
      v.y=.15;v.z+=.33*q;
      stream(v,v,q,.33,1.05*q*(1-q),Math.round(34*(1-q)));
    }
  }
  function stream(from,to,u,spread,lift,n) {
    kernels.count=n;kernels.visible=n>0;
    for(let i=0;i<n;i++){
      const w=(i*.618034+u*3)%1;
      model.position.copy(from).lerp(to,w);
      model.position.y=mix(from.y,to.y,w*w)+lift*4*w*(1-w);
      model.position.x+=spread*Math.sin(i*47)*w;
      model.position.z+=spread*Math.sin(i*82)*w;
      model.rotation.set(i+u*9,i*.6,u*23);model.scale.set(.012,.005,.006);
      model.updateMatrix();kernels.setMatrixAt(i,model.matrix);
    }
    if(n)kernels.instanceMatrix.needsUpdate=true;
  }
  function winnow(f,s) {
    const u=s.u,lift=.5-.5*Math.cos(u*pi*2);
    bend(f,.61-.40*lift);
    point(R,-.13,.65+.38*lift,.36);point(L,.14,.61+.42*lift,.49);
    hands(f,L,R);
    scoop.visible=true;scoop.position.copy(R);
    scoop.geometry.setDrawRange(0,Infinity);
    scoop.rotation.set(-.25*lift,.41,0,'YXZ');
    v.set(0,.03,.21).applyQuaternion(scoop.quaternion).add(R);
    stream(v,v,u,.115,.35*lift,Math.round(48*lift));
  }
  function fill(f,s) {
    const bag=sacks[s.i];
    v.copy(bag.mouth).applyMatrix4(bag.root.matrixWorld);
    const pour=ease((s.u-.15)/.31)*(1-ease((s.u-.80)/.19));
    bend(f,s.tie>0 || s.phase==='packed' ? 1.14 : .89+.29*(1-s.fill));
    L.copy(v);L.z-=.10;L.x-=.11;L.y+=.025;
    if(s.tie>0 || s.phase==='packed'){
      R.copy(v);R.z+=.055;R.x-=.04;
      hands(f,L,R);return;
    }
    point(R,-.31,.64,.22);
    a.copy(v);a.x-=.137;a.y+=.509-.102*s.fill;a.z+=.036;R.lerp(a,pour);
    hands(f,L,R);
    scoop.visible=true;scoop.position.copy(R);
    const tip=1.32*ease((s.u-.41)/.12)*(1-ease((s.u-.76)/.12));
    scoop.geometry.setDrawRange(0,s.u>.68 || s.u<.095?scoop.geometry.userData.emptyEnd:Infinity);
    scoop.rotation.set(tip,pi/2-.28,0,'YXZ');
    a.set(0,.05,.344).applyQuaternion(scoop.quaternion).add(R);
    b.copy(v);b.y-=.105;
    stream(a,b,s.u,.045,0,Math.round(44*ease((tip-.58)/.48)));
  }
  function post(f) {
    const s=pose;
    if(hide||!s||f.level<0 || f.level>2)return;
    if(s.phase==='cut')cut(f,s);
    else if(s.phase==='thresh')flail(f,s);
    else if(s.phase==='sort')winnow(f,s);
    else if(s.phase==='fill' && (s.tie<.73 || s.i===clock.lots.length-1))fill(f,s);
  }
  alice.drive=drive;alice.post=post;alice.waitForGear=false;
  return api;
}

function harvestControls(api,people) {
  const launch=document.createElement('button'),book=document.createElement('aside');
  launch.type='button';launch.hidden=true;launch.id='reapBtn';
  launch.textContent='Harvest';launch.setAttribute('aria-label','Preview the harvest');
  book.id='reapBook';book.hidden=true;book.setAttribute('aria-label','Harvest preview');
  book.innerHTML='<button type="button" aria-label="Earlier work">‹</button>'+
    '<div aria-live="polite"><small>Harvest preview</small><strong></strong></div>'+
    '<button type="button" aria-label="Later work">›</button>'+
    '<button type="button" aria-label="End harvest preview">Done</button>';
  document.getElementById('keys').append(launch);document.body.append(book);
  const [back,next,close]=book.querySelectorAll('button'),label=book.querySelector('strong');
  const field=[['cut','Cut and bind'],['dry','Dry for a day']];
  const inside=[['thresh','Thresh'],['sort','Winnow'],['full','Full sack'],['fill','Part sack'],['packed','Tied sacks']];
  const transport=[['lift','First sack'],['short','Short sack'],['load','Load cart'],['drive','On the road'],['hoist','Hoist'],['pour','Into the bin'],['return','Empty return']];
  const barn=inside.concat(transport);
  let pages=null,index=0,home=null,station=null;
  // These are temporary, walkable viewpoints. Return to the player's
  // previous position on Done. Walking out of the preview keeps the walk.
  function show(i){
    if(!pages)return;
    const {K,cam}=window.KINGDOM;
    home??={x:K.x,y:K.y,yaw:K.yaw,cam:{yaw:cam.yaw,pitch:cam.pitch,first:cam.first}};
    index=(i+pages.length)%pages.length;
    const [name,line]=pages[index];
    const y=Math.floor((Math.max(76,Math.min(274,home.y))-76)/2)*2+76;
    const delivery=window.KINGDOM.walter?.views[name];
    const [x0,y0,x1,y1,pitch]=delivery?delivery:pages===field?[.91,y-.17,3.25,y+.43,-.39]:
      name==='thresh'||name==='sort'?[-14.68,84.14,-12.60,85.02,name==='thresh'?-.46:-.32]:
      name==='full'?[-12.72,82.72,-11.18,84.20,-.43]:
      name==='fill'?[-11.83,84.16,-11.02,85.74,-.51]:[-12.76,83.85,-10.86,85.13,-.45];
    const yaw=Math.atan2(x0-x1,y1-y0);
    station=[x0,y0];
    Object.assign(K,{x:x0,y:y0,yaw:yaw+pi});
    Object.assign(cam,{first:true,yaw,pitch});
    window.KINGDOM.walter?.preview(delivery?name:null);
    api.preview(delivery?'packed':name,y);
    label.textContent=line;book.hidden=false;
    document.getElementById('hintWalk')?.classList.add('gone');
    const wheat=document.getElementById('wheatBook');
    if(wheat && !wheat.hidden)wheat.querySelector('button:last-child').click();
  }
  function exit() {
    if(book.hidden)return;
    const {K,cam}=window.KINGDOM;
    if(Math.hypot(K.x-station[0],K.y-station[1])<.38) {
      Object.assign(K,{x:home.x,y:home.y,yaw:home.yaw});
      Object.assign(cam,home.cam);
    } else cam.first=home.cam.first;
    home=station=null;book.hidden=true;api.preview(null);window.KINGDOM.walter?.preview(null);
  }
  launch.onclick=()=>book.hidden?show(0):exit();
  back.onclick=()=>show(index-1);next.onclick=()=>show(index+1);close.onclick=exit;
  document.getElementById('wheatBtn')?.addEventListener('click',exit);
  return k=>{
    if(station && Math.hypot(k.x-station[0],k.y-station[1])>.38)exit();
    if(station){launch.hidden=true;return;}
    const near=k.x>=-17 && k.x<=-10 && k.y>=81 && k.y<=88.9?barn:
      k.x>=-46 && k.x< -18 && k.y>=77 && k.y<=108?transport:
      k.x>=-.15 && k.x<10 && k.y>=74 && k.y<=278?field:null;
    if(near!==pages){exit();pages=near;}
    const hidden=!pages||!book.hidden;
    if(launch.hidden!==hidden)launch.hidden=hidden;
  };
}
