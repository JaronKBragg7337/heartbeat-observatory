import {makeClerkPerson} from './clerk-person.mjs';
import {makeRecorder} from './clerk-recorder.mjs';
import {mountClerkUI} from './clerk-ui.mjs';
import {makeSender} from './clerk-send.mjs';
import {createWorld,makeOrder,applyOrder,validateWorld} from './sim/world.mjs';
import {encodeSave,decodeSave} from './sim/save.mjs';

// Capture the exact settled world. The standalone animation study and
// notes from earlier builds keep their own demonstration clocks.
function saveSource({game,W,U}) {
  let opening;
  return ()=>{
    const active=game.living?.snapshot?.()??game.world??game.sim?.world;
    if(active)return {world:active,source:'campaign'};
    opening??=createWorld({profile:'slice',farm:{strips:W.farm.strips}});
    const ms=Math.max(0,Math.round(U.time.value*1000));
    return {world:ms?applyOrder(opening,makeOrder(opening,'lab-time','advance',ms)):opening,source:'lab'};
  };
}
const pick=(obj,keys)=>Object.fromEntries(keys.split(' ').map(key=>[key,obj[key]]));
const kingFields='x y h yaw phase sit speed t floor mode zone region hideHead hideBody';
function device(renderer) {
  const ua=navigator.userAgent;
  const kind=/iPhone/.test(ua)?'iPhone':/iPad/.test(ua)?'iPad':/Android/.test(ua)?'Android':
    /Windows/.test(ua)?'Windows':/Macintosh/.test(ua)?'Mac':'Other';
  return {kind,engine:/Chrome|Chromium/.test(ua)?'Chromium':/Firefox/.test(ua)?'Gecko':/AppleWebKit/.test(ua)?'WebKit':'Other',
    screen:[screen.width,screen.height],viewport:[innerWidth,innerHeight],
    canvas:[renderer.domElement.width,renderer.domElement.height],pixelRatio:devicePixelRatio,touch:navigator.maxTouchPoints>0};
}
function photo(renderer) {
  // A game's WebGL drawing buffer is normally discarded after presentation.
  // The caller draws the very same pose synchronously, without another tick.
  const canvas=renderer.domElement;
  for(const q of [.9,.73,.52,.32]){
    const image=canvas.toDataURL('image/jpeg',q);
    if(image.startsWith('data:image/jpeg;base64,')&&image.length<2097152)return image;
  }
  throw new Error('Frame unavailable');
}
// A stopped animation clock alone cannot recover the foot that was in the air.
// Copy the nearest articulated poses on the tap only, never into every trail row.
function localPoses({people,K}){
  const closest=Object.entries(people.figs).filter(([,f])=>f.root.visible&&f.level>=0&&f.level<3)
    .map(([key,f])=>({key,f,d:Math.hypot(f.root.position.x-K.x,f.root.position.z+K.y)}))
    .filter(v=>v.d<16).sort((a,b)=>a.d-b.d).slice(0,8);
  return closest.map(({key,f})=>{
    const a=[];
    for(const b of [f.root,...f.list]){b.position.toArray(a,a.length);b.quaternion.toArray(a,a.length);}
    return [key,a.map(v=>Math.round(v*1e6)/1e6)];
  });
}
function applyPoses(people,poses){
  for(const [key,a] of poses??[]){
    if(!Object.hasOwn(people.figs,key))continue;
    const f=people.figs[key];
    if(a.length!==7*(1+f.list.length)||!a.every(Number.isFinite))continue;
    let i=0;
    for(const b of [f.root,...f.list]){
      b.position.fromArray(a,i);b.quaternion.fromArray(a,i+3);i+=7;
    }
    f.dirty=true;people.protoWorld.call(f.root,true);
  }
}
function theatre({game:g,U,SET}) {
  const a=g.animals,h=g.harvest,w=g.walter;
  return {elapsed:U.time.value,exposure:U.exposure.value,pence:g.pence,quality:SET.quality,
    gate:g.gate?pick(g.gate,'k want'):null,ready:g.ready3,
    wheat:g.crops?.mode??null,plough:a?pick(a.TM,'s v manPhase'):null,
    sow:a?pick(a.sowing,'elapsed previewing'):null,
    harvest:h?pick(h,'elapsed mode'):null,haul:w?pick(w,'elapsed mode'):null};
}
export async function startClerk(ctx) {
  if(ctx.Q.get('dev')!=='1')return null;
  const {K,cam,camera,renderer,scene,U,game,trimField}=ctx;
  const send=makeSender(window.takeClerkInvite?.());
  const person=await makeClerkPerson(ctx),rec=makeRecorder(ctx),source=saveSource(ctx);
  let replay=null;
  function update(dt) {
    if(replay){
      const c=replay.view;
      camera.position.fromArray(c.eye);
      camera.rotation.set(c.pitch,c.yaw,0,'YXZ');
      camera.fov=replay.camera.fov;camera.aspect=replay.camera.aspect;
      camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
      person.root.visible=!replay.clerkEye;
      applyPoses(ctx.people,replay.scene.poses);
      person.cull();
      U.exposure.value=replay.scene.exposure;
      trimField(camera);return;
    }
    person.update(dt);
    rec.sample(dt,person.snapshot());
  }
  function capture() {
    const {x:pitch,y:yaw}=camera.rotation;
    const view={...pick(cam,'first dist'),yaw,pitch,eye:camera.position.toArray(),fov:camera.fov,aspect:camera.aspect};
    const king=pick(K,kingFields);king.from=K.from?pick(K.from,'x y yaw'):null;
    const clerk=person.snapshot();
    const stage=theatre(ctx);
    stage.poses=localPoses(ctx);
    renderer.render(scene,camera);
    const image=photo(renderer), {world,source:kind}=source();
    const tickMs=world.state.tickMs, seconds=Math.floor(tickMs/1000);
    const trail=rec.snapshot();
    const errors=window.kingWatch?.recent?.map(({ms,label})=>({ms,label}))??[];
    return {id:crypto.randomUUID(),version:1,build:{version:'ring1-living.1',baseCommit:'730de434'},
      king,clerk,camera:view,scene:stage,device:device(renderer),clock:{utc:new Date().toISOString(),
        source:kind,tickMs,day:Math.floor(seconds/86400)+1,hour:Math.floor(seconds/3600)%24,minute:Math.floor(seconds/60)%60},
      save:encodeSave(world,validateWorld),trail,errors,image};
  }
  // Private offline replay uses this page's own renderer and validator.
  // Never write an incoming note into the player's checkpoint database.
  function restore(data,eye='king') {
    if(!['127.0.0.1','localhost'].includes(location.hostname)||!ctx.Q.has('replay'))throw Error('Local replay only');
    if(data?.version!==1||!['king','clerk'].includes(eye))throw Error('Unknown replay');
    const {king,clerk,camera:c,scene:s}=data;
    if(![...c.eye,...clerk.eye,c.yaw,c.pitch,c.fov,c.aspect,king.x,king.y,king.h,king.yaw,
        s.elapsed,s.exposure,s.pence].every(Number.isFinite))throw Error('Bad note');
    const world=decodeSave(data.save,validateWorld);
    renderer.setAnimationLoop(null);
    game.world=world;
    ctx.living?.restore?.(data.clock?.source==='campaign'?world:null);
    Object.assign(K,pick(king,kingFields));
    K.from=king.from?pick(king.from,'x y yaw'):null;
    K.reg=ctx.regionAt(K.x,K.y,K.h,.3,.9);
    K.pos.set(K.x,K.h,-K.y);
    Object.assign(cam,pick(c,'first yaw pitch dist'));
    game.input.keys.clear();game.input.sx=game.input.sy=0;
    U.time.value=s.elapsed;U.exposure.value=s.exposure;game.setTreasury(s.pence);
    if(s.gate&&game.gate)Object.assign(game.gate,pick(s.gate,'k want'));
    game.crops?.preview(s.wheat);
    if(s.plough&&game.animals) {
      const a=game.animals;
      a.reset();a.manual=true;a.pending=0;
      Object.assign(a.TM,pick(s.plough,'s v manPhase'));
      a.sowing.seek(s.sow.elapsed);
    }
    for(const [target,pose] of [[game.harvest,s.harvest],[game.walter,s.haul]]){
      if(!target||!pose)continue;
      target.manual=true;target.pending=0;target.preview(pose.mode);target.seek(pose.elapsed);
    }
    const clerkEye=eye==='clerk';
    replay={clerkEye,view:clerkEye?clerk:c,camera:c,scene:s};
    // Establish the king's view before hiding the clerk's own head.
    if(clerkEye){cam.first=false;cam.dist=3;}
    person.restore(clerk);
    for(let i=0;i<3;i++)ctx.paint(0);
    return {eye:camera.position.toArray(),yaw:camera.rotation.y,pitch:camera.rotation.x,
      king:[K.x,K.y,K.h],revision:world.revision,tickMs:world.state.tickMs};
  }
  const ui=ctx.Q.has('replay')?null:mountClerkUI({capture,send,dragLook:ctx.dragLook});
  return {person,update,capture,restore,ui};
}
