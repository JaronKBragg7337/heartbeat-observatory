// The carter. Every sack has exactly one holder, including the part sack.
// The live projection follows the shared farm clock. Only isolated art
// previews use the free-running choreography and the earlier harvest.
import { deliveryPlan, platform, bay } from './delivery.mjs';
import { livingWalter } from './living-walter.mjs';
import { makeClothSack } from './cloth-sacks.mjs';
import { storedSacks } from './stored-sacks.mjs';
import { makeGranary } from './granary.mjs';
import { CART, SACK } from './sim/grain.mjs';
const pi=Math.PI,clip=x=>Math.max(0,Math.min(1,x)),ease=x=>clip(x)**2*(3-2*clip(x));
const mix=(a,b,t)=>a+(b-a)*t;

export function makeWalter(ctx) {
  const {THREE:T,WORK,WALK,ROOMS,animals:a,people,harvest}=ctx;
  const f=people.figs.farmhand,plan=deliveryPlan(a.haul,harvest.clock.lots);
  const liveJob=livingWalter(a.haul,plan);
  const granary=makeGranary(ctx,a.lit);
  const group=new T.Group();group.name='Walter and the grain store';
  const stock=storedSacks(ctx);
  group.add(granary.root,stock);ctx.groups.world.add(group);
  const sacks=plan.lots.map((n,i)=>makeClothSack(ctx,a.lit,i));
  for(const sack of sacks){sack.update(1,1,0);group.add(sack.root);}
  const bundles=new T.InstancedMesh(harvest.pile.geometry,harvest.pile.material,7);
  bundles.visible=false;bundles.frustumCulled=false;bundles.name='Tied lanes on the wagon';group.add(bundles);
  const grain=new T.InstancedMesh(new T.OctahedronGeometry(1),
    a.lit(new T.MeshStandardMaterial({color:0xd9a14f,roughness:1})),60);
  grain.frustumCulled=false;grain.visible=false;group.add(grain);
  const model=new T.Object3D(),V=T.Vector3,source=new V(),target=new V(),hand=new V(),L=new V(),R=new V(),
    jaw=new V(),axis=new V(),hook=new V(),grip=new V(),cord=new V();
  // One reference per slot. The same transforms feed both collision and
  // the yard motion observer, including during a lift and at the hoist.
  ROOMS.sacks=group;
  const slots=group.instanceMatrix=new T.InstancedBufferAttribute(new Float32Array(CART*16),16);
  group.count=sacks.length;
  const pile=ctx.W.farm.work.pile;
  WALK.blocks=WALK.blocks.filter(b=>!(b.length===5 && b[0]==='c' && b[1]===pile[0] && b[2]===pile[1] && b[3]===.8 && !b[4]));
  WALK.blocks.push(['r',-43.70,-41.5,89.83,92.87,0]);
  WORK.blocksSack=(x,y,r,h)=>{
    if(!group.visible)return false;
    for(let i=0;i<group.count;i++) {
      const root=sacks[i].root;if(!root.visible)continue;
      const p=i*16,m=slots.array;
      for(const height of [.08,.26,.44]) {
        const z=m[p+13]+height*m[p+5];
        if(h>z+.21 || h+1.75<z-.21)continue;
        const dx=x-m[p+12]-height*m[p+4],dy=y+m[p+14]+height*m[p+6];
        if(dx*dx+dy*dy<(r+.224)**2)return true;
      }
    }
    return false;
  };
  const views={
    lift:[-12.27,82.54,-11.12,84.19,-.48],short:[-11.94,84.13,-11.07,85.77,-.50],
    load:[-26.35,89.95,-23.58,88.55,-.27],drive:[-21.62,101.95,-23.32,97.05,-.15],
    hoist:[-38.35,94.85,-41.30,91.65,-.16],pour:[-39.89,94.55,-41.75,91.85,-.06],
    return:[-42.6,81.6,-39.5,87.4,-.17]
  };
  let elapsed=0,view=null,job=plan.sample(0),hide=false,newCrop=false;
  const api={plan,sacks,granary,stock,group,grain,bundles,views,preview,seek,step,mode:null,manual:false,pending:0,
    handErr:[0,0],get state(){return job;},get elapsed(){return view??elapsed;}};
  function preview(name=null) {
    if(name!==null&&!Object.hasOwn(plan.pages,name))throw RangeError('Unknown haul stop');
    view=name===null?null:plan.pages[name];api.mode=name;
  }
  function seek(t) {
    if(!Number.isFinite(t))throw RangeError('Expected finite time');
    if(view===null)elapsed=t;else view=t;
  }
  function step(dt) {
    const eye=people.figs.king.root.position;
    stock.visible=Math.abs(eye.x+9.5)<15 && Math.abs(eye.z+84.7)<18;
    const live=ctx.living?.view;
    if(live) {
      job=liveJob(live,harvest.survey);
      hide=false;
      a.journey=WORK.job=job;
      f.waitForGear=!job.active;
      f.root.visible=group.visible&&job.active;
      if(!f.root.visible&&f.blob)f.blob.visible=false;
      stock.setWaiting(job.spare);
      granary.showStock(job.stored,job.capacity,group.visible&&Math.hypot(eye.x+42,eye.z+91)<14);
      while(sacks.length<job.ids.length) {
        const bag=makeClothSack(ctx,a.lit,sacks.length);
        group.add(bag.root);sacks.push(bag);
      }
      group.count=job.ids.length;
      if(!group.visible){
        bundles.visible=grain.visible=false;
        for(const sack of sacks)sack.root.visible=false;
        granary.update(job.bins.map(v=>v/job.binCapacity));
      }
      return;
    }
    if(job.live){
      f.waitForGear=false;f.root.visible=group.visible;
      granary.showStock(0,0,false);
      stock.setWaiting(null);group.count=plan.lots.length;
      bundles.visible=false;
    }
    const adv=api.manual?api.pending:dt;api.pending=0;
    const fromCrop=harvest.elapsed>=harvest.clock.stops.packed && !harvest.mode;
    if(fromCrop && !newCrop){elapsed=0;newCrop=true;}
    harvest.transferred=view!==null || (newCrop && !harvest.mode);
    hide=view===null && !!harvest.mode;
    if(view!==null)view+=adv;else if(!hide&&f.root.visible)elapsed+=adv;
    job=plan.sample(view??elapsed);a.journey=job;
    WORK.job=job;
  }
  function dock(i,out) {
    if(job.wide)return out.set((i%4<2?1:-1)*(i>=4?.207:.621),.151,i%2?-.28:.28)
      .applyMatrix4(a.tip.matrixWorld);
    return out.set(i%2?-.54:.54,.151,i<2? .30:-.30).applyMatrix4(a.tip.matrixWorld);
  }
  function board(i,out) {
    const [x,y]=platform(i);
    return out.set(x,.221,-y);
  }
  function drive(fig,dt,t,walk) {
    const {worker:w,go,phase,u}=job;
    if(hide){fig.root.position.set(-13,-8,-85);return;}
    fig.root.position.set(w.x,.008-fig.feet,-w.y);fig.root.rotation.y=w.yaw;
    const carrying=!!job.handling||['lift','carry','set','take','toHoist','hang'].includes(phase);
    fig.w[fig.i(carrying?'carry':'stand')]=1;
    if(go)walk(fig,0,go,carrying?['carry']:undefined);
    fig.lean=job.handling?1.2*(1-ease(job.swing/.35)):
      phase==='lift'?1.47*(1-ease((u-.48)/.43)):
      phase==='hang'?1.37*ease(u):carrying? .14:0;
  }
  function pour(endpoint,s) {
    const q=clip((s.t-plan.stops['pour'+(s.i%4)]-.52)/1.58);
    const n=q<=0||q>=1?0:Math.round((s.live?60*s.units[s.i]/SACK:s.i===3?42:60)*Math.sin(q*pi));
    grain.visible=n>0;grain.count=n;
    for(let i=0;i<n;i++){
      const t=(i*.618034+q*5)%1;
      model.position.copy(endpoint);
      model.position.x+=(-42.15-endpoint.x)*t+.065*Math.sin(i*7.3);
      model.position.z+=.078*Math.sin(i*11.7);
      model.position.y=mix(endpoint.y,1.02+.51*s.bins[Math.floor((s.i%4)/2)]/(s.binCapacity??(2*SACK)),t*t);
      model.scale.set(.018,.009,.009);
      model.rotation.set(i*1.27+t*6,t*9,i*.6);
      model.updateMatrix();grain.setMatrixAt(i,model.matrix);
    }
    grain.instanceMatrix.needsUpdate=true;
  }
  function sheafCargo(s) {
    bundles.visible=!!s.sheaves&&s.available;
    bundles.count=0;
    if(!bundles.visible)return;
    // Each tied bundle represents a cut lane. Only one can be between the
    // stack and cart, and it uses the same transforms as the carter's hands.
    for(let i=0;i<s.sheaves;i++){
      const lifting=i===s.onBoard&&s.handling&&s.worker;
      const row=i<4?0:1;
      model.position.set(row?(i-5)*.32:(i-1.5)*.32,.28+row*.235,0).applyMatrix4(a.tip.matrixWorld);
      model.rotation.set(pi/2,0,0);
      model.quaternion.premultiply(a.tip.quaternion).premultiply(a.cart.quaternion);
      if(i>=s.onBoard){
        const w=s.staging,along=(i%4-1.5)*.29;
        const dx=Math.sin(w.yaw),dz=Math.cos(w.yaw);
        const layer=Math.floor((s.sheaves-1-i)/4);
        target.set(w.x-.65*dx+along*dz,.13+layer*.24,-w.y-.65*dz-along*dx);
        if(lifting){
          const yaw=s.worker.yaw;
          source.set(w.x+Math.sin(yaw)*.35,.95+.25*Math.sin(s.swing*pi),-w.y+Math.cos(yaw)*.35);
          target.lerp(source,ease(s.swing/.43));
          model.position.lerp(target,1-ease((s.swing-.52)/.48));
          hand.copy(model.position);
        }else model.position.copy(target);
      }
      model.scale.setScalar(1);model.updateMatrix();
      bundles.setMatrixAt(bundles.count++,model.matrix);
    }
    bundles.instanceMatrix.needsUpdate=true;
  }
  function positionCargo() {
    grain.visible=false;grain.count=0;
    const s=job,{phase,u,worker:w}=s;
    sheafCargo(s);
    let attached=null;
    grip.set(-40.83,1.14+.14*Math.sin(8*pi*u),-bay(s.i));
    const hold=['lift','carry','set','take','toHoist','hang'].includes(phase);
    for(let i=0;i<sacks.length;i++){
      const bag=sacks[i],o=bag.root,h=s.holders[i];
      o.visible=!hide&&!!h&&h!=='empty';
      o.userData.lotId=s.ids?.[i]??null;
      if(!o.visible){slots.array.fill(0,i*16,i*16+16);continue;}
      const fill=(s.units[i]-(s.i===i?s.poured??0:0))/SACK;
      let tie=1,lift=0;
      o.rotation.set(0,.4*Math.sin(i*7),0);o.scale.setScalar(1);
      if(h==='barn')board(i,o.position);
      if(h==='cart'){dock(i,o.position);o.quaternion.copy(a.tip.quaternion).premultiply(a.cart.quaternion);}
      if(h==='arms'){
        // The part bag sits higher against the chest. Its weight pulls
        // the cloth down between the wrists as he crosses the yard.
        const bounce=.017*s.go*Math.sin((f.cyc||0)*4*pi);
        target.set(w.x+Math.sin(w.yaw)*.37,.68+.12*(1-fill)+bounce,-w.y+Math.cos(w.yaw)*.37);
        o.position.copy(target);o.rotation.y=w.yaw;lift=1;
        if(phase==='lift'){
          const n=ease((u-.36)/.52);
          o.position.lerp(board(i,source),1-n);lift=n;
          o.rotation.y=mix(.4*Math.sin(i*7),w.yaw,n);
        } else if(phase==='set'||phase==='take'){
          // Lift vertically before crossing the top rail, then lower to
          // the tilted boards. Follow the same arc in reverse at the store.
          const n=phase==='set'?clip(u/.733333):1-clip((u-.55/1.8)/.694444);
          dock(i,source);
          const high=1.294,over=ease((n-.23)/.41);
          target.set(w.x+Math.sin(w.yaw)*.148,high,-w.y+Math.cos(w.yaw)*.148);
          o.position.copy(target).lerp(source,over);
          o.position.y=mix(high,source.y,ease((n-.66)/.34));
          lift=1-ease((n-.78)/.22);
        } else if(phase==='carry'||phase==='toHoist'){
          const near=phase==='carry'?ease((u-.919)/.081):1-ease(u/.52);
          target.set(w.x+Math.sin(w.yaw)*.148,1.294,-w.y+Math.cos(w.yaw)*.148);
          o.position.lerp(target,near);
        } else if(phase==='hang') {
          const n=ease(u/.8);
          o.position.lerp(source.set(-41,.24,-bay(i)),n);
        }
      }
      if(h==='rope'){
        const raise=ease((s.t-plan.stops['hoist'+(i%4)])/2.28);
        const slide=ease((s.t-plan.stops['hoist'+(i%4)]-2.2)/1.05);
        const tilt=ease((s.t-plan.stops['pour'+(i%4)])/.63);
        const down=ease((s.t-plan.stops['lower'+(i%4)])/2.84);
        const angle=tilt*(1-ease(down/.55))*2.06;
        o.position.set(-41-.81*slide*(1-ease(down/.53)),mix(.24,2.11,raise*(1-down))+.14*tilt*(1-down),-bay(i));
        o.rotation.z=angle;
        lift=1;tie=1-tilt;
        bag.update(fill,tie,lift);
        o.updateMatrixWorld(true);
        jaw.copy(bag.mouth).applyMatrix4(o.matrixWorld);
        hook.copy(jaw).lerp(o.position,tilt*.95);
        hook.y+=.03+.14*tilt;attached=hook;
        if(phase==='pour')pour(jaw,s);
      } else bag.update(fill,tie,lift);
      o.updateMatrix();o.matrix.toArray(slots.array,i*16);
      if(hold && i===s.i) {
        hand.copy(o.position);
        hand.y+=.242-.097*(1-fill);
      }
    }
    const hauling=['hoist','lower','pour'].includes(phase);
    granary.update(s.bins.map(v=>v/(s.binCapacity??(2*SACK))),attached,hauling?grip:null);
    if((hold||s.handling&&s.onBoard<s.sheaves)&&w&&!hide && f.level>=0&&f.level<=2)hands(w,phase,u);
  }
  function hands(w,phase,u) {
    if(phase==='lift'||phase==='hang'){
      const bend=phase==='lift'?1-ease((u-.49)/.39):ease(u);
      people.worldTwist(f.bones.spine_01,axis.set(Math.cos(w.yaw),0,-Math.sin(w.yaw)),1.22*bend);
      people.worldTwist(f.bones.neck_01,axis,-.30*bend);
    }
    axis.set(Math.cos(w.yaw),0,-Math.sin(w.yaw));
    const width=job.handling? .155:job.i===3? .215:.19;
    L.copy(hand).addScaledVector(axis,width);R.copy(hand).addScaledVector(axis,-width);
    api.handErr[0]=a.reach(f,'l',L);api.handErr[1]=a.reach(f,'r',R);
  }
  function haulHands(fig) {
    if(hide || !['hoist','lower','pour'].includes(job.phase))return;
    const y=bay(job.i),swing=.14*Math.sin(8*pi*job.u);
    grip.set(-40.83,1.14+swing,-y);
    L.copy(grip);R.copy(grip);R.y-=.23;
    a.reach(fig,'l',L);a.reach(fig,'r',R);
  }
  f.drive=drive;f.post=haulHands;
  people.hooks.push(()=>{if(job.live?group.visible:f.root.visible)positionCargo();});
  f.waitForGear=false;
  return api;
}
