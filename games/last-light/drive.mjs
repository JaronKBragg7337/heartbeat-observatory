import {restoreSeason,round,setupSeason,finishRound} from './season.mjs';
import {paint,showroom} from './garage.mjs';
import {conditions,weatherFrame} from './weather.mjs';
import {circuit} from './events.mjs';
import {bindSetup} from './setup.mjs';
import {save,saved,saveNotice} from './storage.mjs';
import {DT,clamp} from './physics.mjs';
import {start,advance,position,recover} from './duel.mjs';
import {createMotor,dash} from './motor.mjs';
import {createTurf} from './turf.mjs';
import {race,rank,tick,order,plans,colors,towSeconds} from './race.mjs';
import {raceView} from './race-view.mjs';
import {connect,canRejoin} from './net.mjs';
import {encode,decode} from './wire.mjs';

const $=id=>document.getElementById(id);
const params=new URLSearchParams(location.search);
const replay=window.__HB_CLERK_REPLAY__===true;
const receipt=replay?window.__HB_CLERK_STATE__:null;
let baseline=saved('season');
const season=restoreSeason(baseline);
function changedElsewhere(){
  const latest=saved('season');
  if(latest===baseline)return false;
  baseline=latest;
  Object.assign(season,restoreSeason(latest));
  return true;
}
function commit(){
  if(changedElsewhere())return 'Season changed in another tab. Kept that save instead.';
  baseline=JSON.stringify(season);
  return save('season',baseline)?'':saveNotice('season');
}
let career=params.has('season')&&!['solo','online','duel','profile','weather'].some(k=>params.has(k));
const venue=circuit(receipt?.track??(career?round(season).id:params.get('track')??saved('track')));
document.title='Last Light Circuit • '+venue.name+' • Heartbeat Observatory';
$('venue').textContent=$('menuVenue').textContent=venue.short.toUpperCase();
$('track').setAttribute('aria-label',venue.name);
$('status').textContent='Loading '+venue.name+'…';
const touch=matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints>0;
const time=t=>{
  const ms=Math.floor(1000*t);
  return Math.floor(ms/60000)+':'+String(Math.floor(ms/1000)%60).padStart(2,'0')+'.'+String(ms%1000).padStart(3,'0');
};
$('retry').onclick=()=>location.reload();
main().catch(err=>{
  console.error(err);
  $('loading').hidden=false;
  $('status').textContent='Could not load the track. Check the connection and WebGL.';
  $('retry').hidden=false;
});

async function main(){
  const {createLook}=await import('./render/look.mjs');
  const quality=(receipt?.quality??params.get('q'))==='high'?'high':'low';
  const look=await createLook($('track'),{quality,pixelRatio:Math.min(devicePixelRatio,quality==='high'?2:1.5)});
  const [road,models]=await Promise.all([look.loadTrack(venue.id),fetch('./cars.json').then(r=>r.json())]);
  const testing=params.has('test');
  const sky=conditions(road,receipt?receipt.wet===true:params.get('weather')==='rain'); // Turn 12: rain night is a Race setup choice.
  const profile=receipt?.model??(testing?params.get('profile'):null);
  const model=models.find(m=>m.id===profile)??models[0];
  const preview=model.id!=='coupe';
  let weather;
  const views=[];
  for(const color of colors)views.push(await look.addCar('coupe',{color}));
  const fieldView=raceView(look,views,quality);
  const turf=createTurf(look,views);
  let solo=params.has('solo'),w,previous,phase,pausedFrom,assist=saved('assist')!=='0',muted=saved('mute')==='1',motor;
  let full,me=0,player=views[0],net=null,driver='',message='',messageUntil=0;
  const input=()=>({gas:+pressed('gas'),brake:+pressed('brake'),steer:+pressed('right')-pressed('left'),assist});
  function notify(text){
    message=text;messageUntil=performance.now()+3000;
  }
  function command(type,value){
    if(net)net.send({type,value});
    else order(w,road,me,type,value);
    dirty=true;
  }
  function leaveGrid(){
    $('setup').hidden=$('prompt').hidden=$('online').hidden=true;
    save('learned','1');phase='run';last=performance.now();
  }
  function join(){
    if(replay||net||!full||phase!=='grid'||preview||career||sky.wet)return;
    views[0].setPaint(colors[0]);
    $('online').textContent='Connecting…';
    net=connect(venue.id,packet=>{
      if(packet.seat!==undefined){
        me=packet.seat;driver=packet.name;player=views[me];return;
      }
      const first=phase==='grid';
      if(first){
        leaveGrid();
        notify(driver+' · Seat '+(me+1)+' · Hold gas');
      }
      previous=w.cars.map(snapshot);
      w=decode(packet,w,road);
      if(first)previous=w.cars.map(snapshot);
      acc=0;dirty=true;
      turf.update(w.cars,1/15);
      if(w.finish[me]){net.stop();net=null;phase='finished';menu(true)}
    },reason=>{
      net=null;
      if(phase==='grid'){grid();$('hint').textContent=reason+' · Hold gas to race offline'}
      else notify(reason+' · Continuing offline');
    });
  }
  let last=0,acc=0,dirty=true,stalledAt=null;
  const cameras=['chase','bumper','hood'];
  let camera=cameras.includes(params.get('cam'))?params.get('cam'):'chase';
  const held=new Map();
  const buttons=Array.from(document.querySelectorAll('[data-input]'));
  const pressed=name=>Array.from(held.values()).includes(name);
  function release(){
    held.clear(); buttons.forEach(b=>b.classList.remove('down'));
  }
  function controls(){
    buttons.forEach(b=>b.classList.toggle('down',pressed(b.dataset.input)));
    if(net){net.input(input());return}
    if(phase==='grid' && pressed('gas')){
      leaveGrid();
    }
  }
  function unlock(){
    if(muted || !window.AudioContext) return;
    if(!motor) motor=createMotor();
    if(!document.hidden) motor.unlock();
  }
  // Keep a single landscape drawing buffer on touch devices. Reallocating
  // it during a WebKit rotation can leave a blank canvas despite valid GL
  // draws. CSS scales it to the viewport. Projection follows the real size.
  let bufferSet=false;
  function resize(){
    if(!touch||!bufferSet){
      look.resize(Math.max(innerWidth,innerHeight),Math.min(innerWidth,innerHeight));
      bufferSet=true;
    }
    look.camera.aspect=innerWidth/innerHeight;
    look.camera.updateProjectionMatrix();
    dirty=true;
    if(innerWidth<innerHeight && phase==='run') pause();
  }
  function snapshot(c){
    return {s:c.s,l:c.l,heading:c.heading,steer:c.steer,pitch:c.pitch,roll:c.roll,
      heave:c.heave,spin:[...c.spin],travel:[...c.travel]};
  }
  function grid(){
    net?.stop();net=null;me=0;player=views[0];messageUntil=0;driver='';
    turf.clear();fieldView.clear();stalledAt=null;
    full=!solo&&!(receipt?receipt.mode==='duel':params.has('duel'));
    w=full?race(road,model):start(road,model,solo); w.assist=assist;
    views[0].setPaint(paint(season));
    if(career)setupSeason(w,season);
    previous=w.cars.map(snapshot);
    views.forEach((v,i)=>v.root.visible=i<w.cars.length);
    $('cockpit').classList.toggle('field',full);
    $('pit').hidden=$('online').hidden=$('telemetry').hidden=!full;
    $('radio').hidden=$('strategy').hidden=true;
    $('online').textContent='Join live';
    if(preview||career||sky.wet)$('online').hidden=true;
    $('setup').hidden=false;
    phase='grid'; release(); acc=0; dirty=true;
    $('overlay').hidden=true; $('prompt').hidden=false;
    $('field').textContent='/ '+w.cars.length;
    $('event').textContent=solo?'TIME TRIAL':'SPRINT';
    $('hint').textContent=(touch?'Hold GAS':'Hold ↑ or W')+(assist?(solo?'  ·  Steering assist on':'  ·  Steer left for the inside line'):'  ·  Manual steering');
    if(full)$('hint').textContent=(touch?'Hold GAS':'Hold ↑ or W')+'  ·  '+w.laps+' laps  ·  Pits '+(road.data.pit.side>0?'right':'left')+(sky.wet?'  ·  Rain':'');
    if(full&&saved('learned')!=='1')$('hint').textContent=(touch?'Hold GAS · Arrows steer':'Hold W · A/D steer')+' · PIT for fuel';
    if(career)$('hint').textContent='Round '+round(season).number+'/6 · '+round(season).title+' · Hold '+(touch?'GAS':'W');
    if(preview)$('hint').textContent='TEST · '+model.name+' · Coupe body'+(sky.wet?' · Wet grip':'');
    $('alerts').hidden=true; motor?.mute();
  }
  function menu(finish=false){
    release(); motor?.mute();
    $('overlay').hidden=false;
    $('prompt').hidden=true;
    $('change').textContent='Race setup';
    $('reset').hidden=finish || pausedFrom==='grid';
    $('assist').hidden=finish;
    $('restart').hidden=finish;
    $('resume').textContent=finish?(career?'Next round':'Race again'):'Resume';
    $('mode').textContent=solo?'Race again with rivals':'Time trial';
    $('assist').textContent=assist?'Assist on':'Assist off';
    const pos=full?rank(w,me):position(w);
    $('heading').textContent=finish?(solo?'Lap complete':pos===1?'First place':'Finished P'+pos):'Paused';
    $('note').textContent=finish?time(w.finish[me]):model.name+'  ·  '+(full?w.laps+' laps':'One lap')+'  ·  '+time(w.time);
    $('reset').disabled=!!(w.cars[me].pit||w.cars[me].tow);
    const wait=full?towSeconds(w.cars[me]):0;
    $('reset').textContent=wait?'Tow car · '+wait+' s':'Reset car';
    $('help').textContent=touch?'Use the arrows to steer. Hold GAS to accelerate and BRAKE to slow down.':'WASD or arrows to drive  ·  C camera  ·  R reset  ·  Esc pause';
    if(finish&&career){
      const result=finishRound(season,w.cars[0],pos);
      const warning=commit();
      $('note').textContent=time(w.finish[0])+'   ·   +'+result.points+' pts   ·   +'+result.credits+' CR';
      $('help').textContent=warning||((result.award||season.points+' season pts')+'   ·   '+(100-season.wear)+'% condition   ·   '+season.credits+' CR');
      $('change').textContent='Garage & setup';
    }else if(finish){
      const key=venue.id+'-'+(full?'field':solo?'solo':'duel')+(assist?'-assist':'')+(sky.wet?'-rain':'');
      const resetUsed=full?w.cars[me].recoveries:w.recoveries;
      const previousBest=Number(saved(key));
      const best=previousBest>0?Math.min(previousBest,w.finish[me]):w.finish[me];
      $('help').textContent=preview?'Test session · Unranked':driver?driver+' · Live entry':resetUsed?'Reset used · Time unranked':
        save(key,best)?'Personal best  '+time(best):saveNotice(key);
    }
  }
  function pause(hold=false){
    if(phase==='finished'||phase==='paused') return;
    const live=!!net;
    net?.stop(hold===true);net=null;
    $('strategy').hidden=true;
    pausedFrom=phase; phase='paused'; menu();
    if(live)$('help').textContent='An NPC took your seat. Resume offline or restart to join live again.';
  }
  function resume(){
    if(phase==='finished'){if(career)setup.next();else grid();return}
    if(phase!=='paused') return;
    if(pausedFrom==='grid'){grid();return}
    $('overlay').hidden=true; phase=pausedFrom; last=performance.now();
    unlock();
  }
  function reset(){
    if(phase==='paused') resume();
    if(phase!=='run')return;
    if(full)command('reset');else recover(w,road);
    previous[me]=snapshot(w.cars[me]);
  }
  $('pause').onclick=pause; $('resume').onclick=resume;
  $('camera').onclick=()=>{camera=cameras[(cameras.indexOf(camera)+1)%cameras.length]; dirty=true};
  $('sound').onclick=()=>{
    muted=!muted;save('mute',muted?'1':'0');
    $('waves').setAttribute('d',muted?'M16 9l6 6m-6 0 6-6':'M16 8q4 4 0 8M19 5q7 7 0 14');
    if(muted)motor?.mute(); else unlock();
  };
  $('assist').onclick=()=>{
    w.assist=assist=!assist;save('assist',assist?'1':'0');
    $('assist').textContent=assist?'Assist on':'Assist off';
    $('help').textContent=assist?'Aim for a lane. Assistance steers through turns and helps brake.':'Full control. Release the gas and brake before the turn.';
  };
  $('reset').onclick=reset;
  $('restart').onclick=grid;
  if(muted)$('waves').setAttribute('d','M16 9l6 6m-6 0 6-6');
  let beforeGarage,back;
  const garage=showroom(look,views,fieldView,models[0],season,commit,()=>{
    phase=beforeGarage;
    if(phase==='grid')grid();
    else {views.forEach((v,i)=>v.root.visible=i<w.cars.length);dirty=true}
    back();
  });
  const setup=bindSetup(road,{preview,season,wet:sky.wet,duel:params.has('duel'),canOpen:()=>!net&&phase!=='run',
    mode:()=>career?'season':solo?'solo':'race',
    canInspect:()=>phase!=='paused'||pausedFrom==='grid',
    inspect(done){back=done;beforeGarage=phase;phase='garage';release();garage.open()},
    restart(mode){career=mode==='season';solo=mode==='solo';grid();if(mode==='online'){unlock();join()}}});
  $('mode').onclick=()=>setup.switchMode(solo?'race':'solo');
  $('online').onclick=()=>{unlock();join()};
  $('pit').onclick=()=>{
    if(!full||w.cars[me].pit||w.cars[me].tow)return;
    $('strategy').hidden=!$('strategy').hidden;
  };
  for(const b of document.querySelectorAll('[data-plan]'))b.onclick=()=>{
    command('pit',Number(b.dataset.plan));$('strategy').hidden=true;
  };
  function suspend(){
    release();
    if(phase==='run'||net)pause(true);
  }
  addEventListener('pagehide',suspend);
  addEventListener('pageshow',e=>{
    if(!e.persisted)return;
    if(changedElsewhere()){location.reload();return}
    release();resize();
  });
  for(const b of buttons){
    b.onpointerdown=e=>{
      e.preventDefault();
      if(phase!=='grid' && phase!=='run')return;
      b.setPointerCapture(e.pointerId);
      held.set(e.pointerId,b.dataset.input); controls(); unlock();
    };
    b.onlostpointercapture=b.onpointerup=b.onpointercancel=e=>{held.delete(e.pointerId);controls()};
  }
  const keys={ArrowUp:'gas',KeyW:'gas',ArrowDown:'brake',KeyS:'brake',ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right'};
  addEventListener('keydown',e=>{
    if(phase==='garage'){if(e.code==='Escape')garage.close();return}
    if(document.querySelector('dialog[open]')||e.repeat || e.ctrlKey || e.metaKey || e.altKey)return;
    if(e.code==='Escape'){phase==='paused'?resume():pause();return}
    if(phase==='finished'||phase==='paused')return;
    if(e.code==='KeyC') $('camera').click();
    if(e.code==='KeyM') $('sound').click();
    if(e.code==='KeyR') reset();
    if(e.code==='KeyP') $('pit').click();
    if(keys[e.code]){
      e.preventDefault(); held.set(e.code,keys[e.code]);controls();unlock();
    }
  });
  addEventListener('keyup',e=>{held.delete(e.code); controls()});
  addEventListener('blur',suspend);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend()});
  addEventListener('contextmenu',e=>e.preventDefault());
  addEventListener('resize',resize);
  const T=look.THREE;
  const target=new T.Vector3(),eye=new T.Vector3();
  let displayed=1;
  function display(f){
    displayed=f;
    weather=weatherFrame(road,sky,w,me);
    look.setWeather?.(weather);
    for(const [i,c] of w.cars.entries()){
      const view=views[i], old=previous[i];
      view.root.visible=!c.tow&&(!w.finish[i]||i===me);
      fieldView.dress(c,view,i===me||!full);
      const mix=k=>old[k]+f*(c[k]-old[k]);
      const four=k=>old[k].map((v,j)=>v+f*(c[k][j]-v));
      const s=mix('s'),l=mix('l'),p=road.sample(s,l);
      view.placeOnRoad(s,l,-mix('heading')-p.yaw);
      view.setBody(mix('pitch'),mix('roll'),mix('heave'));
      view.setWheels(mix('steer'),four('spin'),four('travel'));
      view.setLights({head:weather.head,tail:weather.tail,brake:c.brake>0.1?3:0});
    }
    const c=w.cars[me], fast=clamp(c.speed/55,0,1);
    look.setCamera(camera,player);
    if(c.pit==='service'){
      eye.set(road.data.pit.side*4.9,3,4.4);
      target.set(0,.55,0);
      look.camera.position.copy(player.root.localToWorld(eye));
      look.camera.lookAt(player.root.localToWorld(target));look.camera.fov=38;
    }else if(camera==='chase'){
      // Leave room for instruments. Yaw the view toward the exit in a bend.
      const yaw=clamp(c.rate*0.44,-0.24,0.24)*fast;
      eye.set(-yaw*5,2.48+fast*0.25,7.45+fast*0.7);
      target.set(yaw*3,0.42,-4.2);
      player.root.localToWorld(eye);player.root.localToWorld(target);
      look.camera.position.copy(eye);look.camera.lookAt(target);
      look.camera.fov=39+fast*7;
    }else{
      look.camera.fov+=fast*9;
    }
    look.camera.updateProjectionMatrix();
    fieldView.draw(w);
    look.render();
    $('place').textContent=full?rank(w,me):position(w);
    $('speed').textContent=Math.round(c.speed*2.23694);
    const {rpm,gear}=dash(c.speed,c.gas);
    $('gear').textContent=gear;
    $('revs').firstElementChild.style.transform='scaleX('+rpm/7500+')';
    $('timer').textContent=time(w.finish[me]||w.time);
    const fraction=w.finish[me]?1:(Math.max(0,c.s)%road.length)/road.length;
    $('progress').style.transform='scaleX('+fraction+')';
    const wrong=Math.cos(c.heading+road.sample(c.s).yaw)<0;
    let alert=wrong?'Wrong way · Reset from pause':c.impact>0.1?'Impact':'';
    $('alerts').classList.toggle('yellow',!!w.crew);
    if(full){
      const flag=w.finish[me]?'finish':w.crew?'yellow':phase==='grid'?'grid':'green';
      $('event').dataset.flag=flag;
      $('event').textContent='LAP '+clamp(Math.floor(c.s/road.length)+1,1,w.laps)+' / '+w.laps;
      for(const [key,value,warn] of [['fuel',c.fuel,c.fuel<22],['tires',c.tires,c.tires<40],['heat',c.temp,c.temp>110]]){
        $(key).textContent=Math.ceil(value)+(key==='heat'?'°C':'%');
        $(key).classList.toggle('warn',warn);
      }
      $('pit').classList.toggle('booked',c.plan>=0||!!c.pit);
      const pitClosed=c.s>=(w.laps-1)*road.length-160&&!c.pit;
      $('pit').disabled=pitClosed;
      if(c.pit||c.tow||pitClosed)$('strategy').hidden=true;
      const event=w.events.filter(e=>e.i===me).at(-1);
      // An already serviced car can have plenty of fuel for the last lap.
      const needsFuel=c.fuel<(w.laps*road.length-c.s)*.025*(c.model.mass/1380)**.23+2;
      if(phase==='run'&&!c.pit&&!c.tow&&pressed('gas')&&!pressed('brake')&&c.speed<1.5)
        stalledAt??=w.time;
      else stalledAt=null;
      if(c.tow)alert='Tow · '+Math.ceil(c.tow)+' s';
      else if(c.pit)alert=c.pit==='service'?plans[c.plan]+' · '+c.service.toFixed(1)+' s':c.pit==='in'?'Pit entry · Box '+(me+1):'Pit exit';
      else if(!c.fuel)alert='Out of fuel · Pause for tow';
      else if(c.missing!==null)alert='Wheel lost · Pause for tow';
      else if(c.temp>125&&c.speed<2)alert='Overheating · Pause for tow';
      else if(stalledAt!==null&&w.time-stalledAt>2)alert=towSeconds(c)?'Stalled · Pause for tow':'Stalled · Pause to reset';
      else if(c.temp>120)alert=pitClosed?'Overheating · Ease off':'Overheating · Pit for repairs';
      else if(c.flat!==null)alert=pitClosed?'Puncture · Grip reduced':'Puncture · Pit for tires';
      else if(w.crew)alert='YELLOW · Debris cleanup';
      else if(event)alert=event.text;
      // A cleanup can occupy the entire last pit window. Preserve the
      // yellow/incident banner and put the fuel call just below PIT.
      let radio=c.plan>=0&&!c.pit?'PIT · '+plans[c.plan]:net&&w.seats?driver+' · '+w.seats.length+' live':'';
      let fuelCall='';
      if(needsFuel&&!pitClosed&&!c.pit&&!c.tow&&c.fuel>0&&c.missing===null){
        if(c.plan>=2)fuelCall='No fuel in stop · Tap PIT';
        else if(c.plan<0&&(c.fuel<25||c.s>(w.laps-1)*road.length-680))
          fuelCall='Book fuel · PIT on '+(road.data.pit.side>0?'right':'left');
      }
      if(fuelCall&&alert)radio=fuelCall;
      else if(fuelCall)alert=fuelCall;
      else if(!alert&&performance.now()<messageUntil)alert=message;
      $('radio').hidden=!radio||phase==='grid'||!$('strategy').hidden;
      $('radio').classList.toggle('warn',!!fuelCall&&radio===fuelCall);
      $('radio').textContent=radio;
    }
    $('alerts').hidden=!alert;
    $('alerts').textContent=alert;
    if(phase==='run'&&!muted)motor?.update(c,rpm);
  }
  function simulate(){
    previous=w.cars.map(snapshot);
    if(full)tick(w,road,{[me]:input()});else advance(w,road,input());
    turf.update(w.cars,DT);
    if(w.finish[me]){phase='finished';menu(true)}
  }
  function frame(t){
    const dt=Math.max(0,Math.min(0.15,(t-last)/1000)); last=t;
    if(phase==='garage'){if(dirty){garage.render();dirty=false}}else if(phase==='run'&&net){
      net.input(input());acc+=dt;display(clamp(acc*15,0,1));
    }else if(phase==='run'){
      acc+=dt;
      while(acc>=DT && phase==='run'){simulate(); acc-=DT}
      display(phase==='finished'?1:acc/DT);
    }else if(dirty){display(1); dirty=false}
    requestAnimationFrame(frame);
  }
  grid(); resize();
  // TextureLoader queues maps while the world loads. Redraw the parked grid
  // when those images arrive, even if the player hasn't pressed gas.
  look.THREE.DefaultLoadingManager.onLoad=()=>{dirty=true};
  display(1);
  $('cockpit').hidden=false; $('loading').hidden=true;
  if(!replay&&(params.has('online')||canRejoin(venue.id)))join();
  if(params.has('test')){
    window.sprint={look,read:()=>({w,phase,camera,me,weather,turf:turf.stats()}),step(ticks){
      while(ticks-->0 && phase==='run'&&!net) simulate();
      if(phase==='garage')garage.render();else display(1);last=performance.now();
    }};
  }
  // Freeze a local copy of the rendered field. The wire codec projects just
  // race physics, never a driver's name, live seats or stored career data.
  function capture(){
    look.render();
    const packet=JSON.parse(encode({...w,events:[]}));
    return {v:1,track:venue.id,mode:full?'field':solo?'solo':'duel',model:model.id,
      quality,wet:sky.wet,phase,camera,me,assist,paint:views[0].materials.paint.color.getHex(),
      previous,displayed,packet};
  }
  async function restore(state){
    if(!replay||state?.v!==1||state.track!==venue.id||state.model!==model.id||
      !['field','solo','duel'].includes(state.mode)||!cameras.includes(state.camera)||
      !Number.isInteger(state.me)||state.me<0||state.me>=state.packet.cars.length||
      !Number.isFinite(state.displayed))throw new Error('Invalid race replay');
    solo=state.mode==='solo';career=false;assist=state.assist===true;
    grid();
    if(state.packet.cars.length!==w.cars.length||state.previous.length!==w.cars.length)
      throw new Error('Wrong race grid');
    w=decode({...state.packet,events:[]},w,road);
    previous=state.previous;camera=state.camera;me=state.me;player=views[me];
    if(Number.isInteger(state.paint))views[0].setPaint(state.paint);
    phase=state.phase==='grid'?'grid':'run';
    $('online').hidden=true;
    $('setup').hidden=$('prompt').hidden=phase!=='grid';
    if(state.phase==='paused'){pausedFrom=phase;phase='paused';menu()}
    const render=()=>display(clamp(state.displayed,0,1));
    look.THREE.DefaultLoadingManager.onLoad=render;
    render();
  }
  const register=()=>window.hbClerk?.register({id:'last-light',capture,restore});
  if(window.hbClerk)register();else addEventListener('hb-clerk-ready',register,{once:true});
  if(!replay)requestAnimationFrame(frame);
}
