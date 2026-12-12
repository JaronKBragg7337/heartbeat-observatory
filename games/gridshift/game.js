'use strict';
const SERVER_URL = location.protocol.startsWith('http') ? (location.protocol==='https:'?'wss://':'ws://')+location.host+'/gridshift' : ''; // Multiplayer address
const $=id=>document.getElementById(id),icons={
 left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',go:'M4 5l7 7-7 7m9-14 7 7-7 7',
 sound:'M3 9h4l6-5v16l-6-5H3z M16 8q4 4 0 8m3-11q7 7 0 14',mute:'M3 9h4l6-5v16l-6-5H3z M17 9l5 6m0-6-5 6',
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4 3q-1 0-1 2m0 3v.01',
 lamps:'M13 5Q26 6 21 16q-2 3-8 3Q9 12 13 5ZM2 7h6M1 12h6M2 17h6',
 drag:'M5 7C-3 10 2 17 14 16l-3-3m3 3-3 3m7-4c9-4 2-10-8-8l3 3M10 7l3-3',
 zoom:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0m-2 5 6 6M7 10h6m-3-3v6',
 wrench:'M21 6l-5 5-3-3 5-5a6 6 0 0 0-8 7L3 17a2.8 2.8 0 0 0 4 4l7-7a6 6 0 0 0 7-8z',
 flag:'M4 22V3q4-2 8 0t8 0v11q-4 2-8 0t-8 0M12 3v11M4 9q4-2 8 0t8 0',
 sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',
 rain:'M6 15a5 5 0 1 1 2-10q7-6 10 3a4 4 0 0 1 0 7z M9 18l-2 4m7-4-2 4m7-4-2 4',
 grid:'M3 4h7v6H3zM14 4h7v6h-7zM3 14h7v6H3zM14 14h7v6h-7z',
 online:'M15 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M3 21a8 7 0 0 1 16 0M18 5q5 3 0 6m2 4q3 2 3 5',
 camera:'M2 7h5l2-3h6l2 3h5v13H2z M16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
 pause:'M8 5v14m8-14v14',lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3'
};
const icon=n=>'<svg viewBox="0 0 24 24"><path d="'+icons[n]+'"/></svg>';
function time(s){return s>0?Math.floor(s/60)+':'+(s%60).toFixed(2).padStart(5,'0'):'–:––.––'}
let save={credits:1250,name:G.driver(),up:Array.from({length:6},()=>[0,0,0]),damage:[0,0,0,0,0,0],colors:[0,2,3,1,4,7],stage:0,season:1,stars:0,records:{},sound:true,assist:true,online:true,seen:false,model:0};
try{Object.assign(save,JSON.parse(localStorage.getItem('gridshift1')))}catch{}
function persist(){try{localStorage.setItem('gridshift1',JSON.stringify(save))}catch{}}
let garageKey='',selection=save.model,mode=0,course=0,tuning=false,playing=false,toastTimer;
const calendar=[0,1,2,3,1,0,3,2],cups=['Rookie sprint','Over the pass','Midnight run','Canyon chase','Twin summits','Oval endurance','Copper final','Meridian cup'];
const laps=()=>mode===1?[3,3,3,4,4,5,5,5][save.stage]:mode===2?4:3;
const unlocked=()=>mode!==1||[0,0,2,4,6,9][selection]<=save.stars;
function toast(t){$('toast').textContent=t;$('toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,2500)}
function preview(id){
 let cv=$('art'),ctx=cv.getContext('2d'),w=cv.width,h=cv.height,night=id===2;
 let seed=154,rand=()=>((seed=seed*16807%2147483647)/2147483647);
 function poly(fill,...pts){ctx.fillStyle=fill;ctx.beginPath();for(let i=0;i<pts.length;i+=2)ctx.lineTo(pts[i],pts[i+1]);ctx.closePath();ctx.fill()}
 let sky=ctx.createLinearGradient(0,0,0,h*.67);sky.addColorStop(0,['#4c7597','#365884','#081431','#ae4558'][id]);sky.addColorStop(.8,['#ffb26b','#bedcf2','#444f88','#ff9d54'][id]);sky.addColorStop(1,'#fcd197');ctx.fillStyle=sky;ctx.fillRect(0,0,w,h);
 ctx.shadowColor='#ffc372';ctx.shadowBlur=62;ctx.fillStyle=night?'#b0cfff':'#ffedbf';ctx.beginPath();ctx.arc(565,144,44,0,PI*2);ctx.fill();ctx.shadowBlur=0;
 for(let j=0;j<2;j++){
  let x=-40,y=170;
  for(let i=0;i<45;i++){let f=x+rand()*61+10,g=202-rand()*56+j*31-(id===1?rand()*110:0);
   poly(j?(night?'#1b223f':'#614a48'):(night?'#222c4e':'#a9755f'),x,y,f,g,f,300,x,300);x=f;y=g}
 }
 if(night)for(let i=0;i<38;i++){let x=rand()*w,y=32+rand()*190;ctx.fillStyle='#171c32';ctx.fillRect(x,y,48,256);for(let j=0;j<12;j++){ctx.fillStyle=rand()<.5?'#83c8ef':'#ffc690';ctx.fillRect(x+rand()*39,y+rand()*140,5,3)}}
 poly('#24282f',0,246,w,224,w,h,0,h);poly('#565661',0,350,428,231,538,231,w,340,w,h,0,h);
 poly('#cda991',0,337,431,232,434,232,0,350);poly('#d34527',550,237,w,284,w,304);
 poly('#171d26',0,58,346,213,408,233,0,283);poly('#242428',0,38,322,181,426,227,0,118);poly('#a25b39',0,34,397,205,0,54);
 for(let i=0;i<1200;i++){let x=rand()*362;ctx.fillStyle=['#d78e4c','#777785','#aeb7c5','#383a41'][i%4];ctx.fillRect(x,123+x*.292+rand()*(136-x*.35),4,3)}
 for(let i=0;i<7;i++){let x=790-i*51,y=58+i*24;ctx.fillStyle='#151723';ctx.fillRect(x,y,5,185-i*18);ctx.fillStyle='#ffe5c0';ctx.fillRect(x-25,y,49-i*5,7)}
 let shade=ctx.createLinearGradient(0,0,0,h);shade.addColorStop(0,'#070d191a');shade.addColorStop(.4,'#0b131a20');shade.addColorStop(1,'#070a10ff');ctx.fillStyle=shade;ctx.fillRect(0,0,w,h);
 drawPath(ctx,id,400,148,275,170,true)
}
function drawPath(ctx,id,x,y,width,height,card){
 let tr=G.track(id),turn=id===0?1.21:id===1?-.19:.68,pts=[],minX=1e4,minY=1e4,maxX=-1e4,maxY=-1e4;
 for(let i=0;i<220;i++){let p=tr.pos(i*tr.len/220),u=p.x*Math.cos(turn)-p.z*Math.sin(turn),v=p.z*Math.cos(turn)+p.x*Math.sin(turn);pts.push([u,v]);minX=Math.min(minX,u);maxX=Math.max(maxX,u);minY=Math.min(minY,v);maxY=Math.max(maxY,v)}
 let f=Math.min(width/(maxX-minX),height/(maxY-minY));
 let map=([a,b])=>[x+(a-(minX+maxX)/2)*f,y+(b-(minY+maxY)/2)*f];
 ctx.beginPath();for(let p of pts)ctx.lineTo(...map(p));ctx.closePath();ctx.strokeStyle='#11172393';ctx.lineWidth=card?16:14;ctx.stroke();ctx.lineWidth=card?9:6;ctx.strokeStyle='#fffcf4';ctx.stroke();
 if(card){ctx.fillStyle='#ff5a1a';ctx.beginPath();ctx.arc(...map(pts[0]),11,0,PI*2);ctx.fill()}
 return s=>map(pts[Math.round(mod(s,tr.len)/tr.len*220)%220])
}
function button(id,html,fn){$(id).innerHTML=html;$(id).onclick=fn}
function refresh(change=false){
 let m=G.models[selection],color=save.colors[selection],up=save.up[selection];
 if(change){showVehicle(selection,color);garageKey=''}
 $('wallet').innerHTML='<span class="coin">CR</span>'+save.credits.toLocaleString('en-US');
 $('class').textContent='0'+(selection+1)+' / 06  ·  '+m.type;
 $('model').textContent=m.name;
 $('colors').innerHTML=G.paint.map((p,i)=>'<button aria-label="Paint '+(i+1)+'" style="background-color:#'+p.toString(16).padStart(6,'0')+'" class="'+(color===i?'chosen':'')+'"></button>').join('');
 Array.from($('colors').children).forEach((el,i)=>el.onclick=()=>{save.colors[selection]=i;hero.coat.color.set(G.paint[i]);persist();refresh()});
 button('sound',icon(save.sound?'sound':'mute'),()=>{toggleSound();refresh()});
 button('garageBtn',icon(tuning?'left':'wrench')+(tuning?'Back':'Garage'),()=>{tuning=!tuning;refresh()});
 if(tuning){
  let stats=G.stats({m:selection,up}),fee=Math.ceil(save.damage[selection]*580);
  $('panel').innerHTML='<div class="up"><div class="row"><h2>Workshop</h2><span class="small">'+m.mass+' kg</span></div>'+
  ['Engine','Tires','Brakes'].map((name,i)=>'<div class="row"><div><b>'+name+'</b><small>'+[Math.round(stats.top*3.6)+' km/h rated',stats.grip.toFixed(2)+' g grip',stats.brakes.toFixed(1)+' m/s²'][i]+' · Lv '+up[i]+'</small><span class="bar"><i style="width:'+(up[i]+1)*25+'%"></i></span></div><button id="up'+i+'">'+(up[i]===3?'MAX':'+ '+(800+up[i]*700)+' CR')+'</button></div>').join('')+
  '<div class="row"><div><b>Career condition</b><small>'+Math.round(100-save.damage[selection]*100)+'% · '+(unlocked()?'Ready':'Locked')+'</small></div><button id="repair">'+(fee?'Fix '+fee+' CR':'Healthy')+'</button></div><button class="primary" id="done">Done</button></div>';
  function buy(f,fn){if(save.credits<f)return toast('Earn more credits on track');save.credits-=f;fn();persist();refresh()}
  up.forEach((level,i)=>{$('up'+i).disabled=level===3;$('up'+i).onclick=()=>buy(800+level*700,()=>up[i]++)});
  $('repair').disabled=!fee;$('repair').onclick=()=>buy(fee,()=>save.damage[selection]=0);
  $('done').onclick=()=>{tuning=false;refresh()};return
 }
 if(mode===1)course=calendar[save.stage];
 let track=G.tracks[course],status=mode===0?icon('online')+'<div>Drop-in multiplayer<small>'+(save.online?'Auto-join · Offline fallback':'Solo with NPC drivers')+'</small></div><span class="spacer"></span><button aria-label="Online" class="switch '+(save.online?'on':'')+'" id="join"></button>':mode===1?icon('flag')+'<div>'+cups[save.stage]+' · '+(save.stage+1)+'/8<small>Season '+save.season+' · '+save.stars+' stars · Top 3 to advance</small></div>':icon('flag')+'<div>Personal best<small>'+time(save.records[course])+(save.ghosts?.[course]?' · Race your ghost':' · Flying laps')+'</small></div>';
 $('panel').innerHTML='<div class="tabs">'+['Quick race','Career','Time trial'].map((s,i)=>'<button id="tab'+i+'" class="'+(mode===i?'active':'')+'">'+s+'</button>').join('')+'</div>'+
 '<div class="art"><canvas width="800" height="416" id="art"></canvas><div class="legend"><div class="label">'+track[1]+' &nbsp; / &nbsp; '+(G.track(course).len/1000).toFixed(2)+' KM</div><h2>'+track[0]+'</h2></div>'+(mode===1?'':'<button id="prevTrack" aria-label="Previous track">'+icon('left')+'</button><button id="nextTrack" aria-label="Next track">'+icon('right')+'</button>')+'</div>'+
 '<div class="detail">'+[['Laps','flag',laps()],['Drivers','grid',mode===2?1:8],['Weather',course===2?'rain':'sun',track[2]]].map(([l,i,v])=>'<div><span class="label">'+l+'</span><strong>'+icon(i)+v+'</strong></div>').join('')+'</div><div class="status">'+status+'</div><button class="primary" id="start">'+(unlocked()?(mode===2?'Start trial':'Start race')+icon('go'):icon('lock')+'Unlock at '+[0,0,2,4,6,9][selection]+' stars')+'</button>';
 preview(course);
 for(let i=0;i<3;i++)$('tab'+i).onclick=()=>{mode=i;refresh()};
 if(mode!==1){$('nextTrack').onclick=()=>{course=(course+1)%4;refresh()};$('prevTrack').onclick=()=>{course=(course+3)%4;refresh()}}
 if(!mode)$('join').onclick=()=>{save.online=!save.online;persist();refresh()};
 $('start').onclick=()=>{if(!unlocked())return toast('Earn career stars or choose another car');audioInit();if(!save.seen)help(true);else start()}
}
function cycleCar(d){selection=mod(selection+d,6);save.model=selection;persist();refresh(true)}
button('prevCar',icon('left'),()=>cycleCar(-1));button('nextCar',icon('right'),()=>cycleCar(1));
button('lamps',icon('lamps'),()=>{lightOn=!lightOn;$('lamps').classList.toggle('active',lightOn)});$('lamps').classList.add('active');
button('zoom',icon('zoom'),()=>{zoom=zoom===1?1.32:1;$('zoom').classList.toggle('active',zoom>1)});
button('help',icon('help'),()=>help(false));$('drag').innerHTML=icon('drag')+'Drag to rotate';
canvas.onpointerdown=e=>{if(!playing){canvas.setPointerCapture(e.pointerId);orbiting=[e.clientX,e.clientY]}};
canvas.onpointermove=e=>{if(orbiting){angle-=(e.clientX-orbiting[0])*.009;tilt=clamp(tilt+(e.clientY-orbiting[1])*.004,.054,.79);orbiting=[e.clientX,e.clientY]}};
canvas.onlostpointercapture=()=>orbiting=false;
canvas.onwheel=e=>zoom=clamp(zoom-e.deltaY*.001,.8,1.45);
refresh(true);
function homeLoop(){
 if(!playing){
  let key=[angle,tilt,zoom,lightOn,selection,save.colors[selection],innerWidth,innerHeight,tuning].join('/');
  if(key!==garageKey){garageFrame();garageKey=key}
 }else garageKey='';
 requestAnimationFrame(homeLoop)
}
homeLoop();

let ac,bus,engine,otherMotor,trafficVolume,noiseBand,noiseGain,motorGain,gear=1,lastImpact=0,lastTone=0;
function audioInit(){
 if(!save.sound)return;
 if(ac){ac.resume();return}
 try{
  ac=new (window.AudioContext||window.webkitAudioContext)();
  bus=ac.createGain();bus.gain.value=.35;bus.connect(ac.destination);
  motorGain=ac.createGain();motorGain.gain.value=0;motorGain.connect(bus);
  let filter=ac.createBiquadFilter();filter.type='lowpass';filter.frequency.value=690;filter.connect(motorGain);
  engine=[1,1.006,2,3.01].map((ratio,i)=>{let o=ac.createOscillator(),v=ac.createGain();o.type=i===1?'triangle':'sawtooth';o.frequency.value=49;v.gain.value=[.37,.5,.18,.084][i];o.connect(v);v.connect(filter);o.start();return {o,ratio}});
  otherMotor=ac.createOscillator();otherMotor.type='triangle';
  trafficVolume=ac.createGain();trafficVolume.gain.value=0;otherMotor.connect(trafficVolume);trafficVolume.connect(bus);otherMotor.start();
  let data=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),a=data.getChannelData(0);
  for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;
  let src=ac.createBufferSource();src.buffer=data;src.loop=true;
  noiseBand=ac.createBiquadFilter();noiseBand.type='bandpass';noiseGain=ac.createGain();noiseGain.gain.value=0;src.connect(noiseBand);noiseBand.connect(noiseGain);noiseGain.connect(bus);src.start()
 }catch{ac=null}
}
function tone(hz,len,volume=.2,end=hz,type='sine'){
 if(!ac||!save.sound)return;
 let t=ac.currentTime,o=ac.createOscillator(),v=ac.createGain();o.type=type;o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(end,t+len);v.gain.value=volume;v.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(v);v.connect(bus);o.start();o.stop(t+len)
}
function toggleSound(){save.sound=!save.sound;if(save.sound)audioInit();if(bus)bus.gain.value=save.sound?.35:0;persist();tone(610,.13)}
function quiet(){if(ac){noiseGain.gain.value=0;motorGain.gain.value=0;trafficVolume.gain.value=0}}
function soundRace(c){
 let fraction=c.v/G.stats(c).top,g=Math.min(6,1+Math.floor(fraction*6.4));
 if(g!==gear){gear=g;tone(95,.11,.22,47)}
 if(!ac||!save.sound)return;
 let t=ac.currentTime,rev=41+fraction*89+Math.min(1,fraction*6.4%1)*53+controls.gas*16;
 for(let {o,ratio} of engine)o.frequency.setTargetAtTime(rev*ratio*[1.02,1.19,.75,1.1,.7,1.67][c.m],t,.052);
 motorGain.gain.setTargetAtTime(c.fuel<=0?0:.15+controls.gas*.18+fraction*.069,t,.08);
 let closest=55,other=c,len=G.track(course).len;
 for(let b of world.cars){
  let gap=Math.hypot(G.delta(b.s,c.s,len),b.l-c.l);
  if(b.i!==me&&gap<closest&&!b.done){closest=gap;other=b}
 }
 let crowd=clamp(1-Math.abs(G.delta(c.s,0,len))/93,0,1);
 trafficVolume.gain.setTargetAtTime(.192*(1-closest/55),t,.11);
 otherMotor.frequency.setTargetAtTime(83+other.v*3.28+(other.v-c.v)*Math.sign(c.s-other.s)*.61,t,.067);
 noiseBand.frequency.setTargetAtTime(c.slip>.3?1380:310+fraction*420,t,.052);
 noiseBand.Q.value=c.slip>.3?6:.76;
 noiseGain.gain.setTargetAtTime(.118*crowd+.22*fraction+c.slip*.63+(course===2?.17:0)+c.flash*2,t,.035);
 if(c.flash>.08&&t-lastImpact>.28){tone(119,.39,.9,25,'sawtooth');lastImpact=t}
}
function modal(html){$('modal').innerHTML=html;$('overlay').hidden=false;release()}
function closeModal(){$('overlay').hidden=true}
function help(first){
 modal('<div class="eyebrow">Driver briefing &nbsp; / &nbsp; '+save.name+'</div><h2>How to race</h2>'+
 '<p><b>Hold GAS or ↑ / W.</b> Tap the arrows or A / D to change your line. BRK or ↓ / S slows you down. The wheel follows the bend. Brake assist helps on entry and can be disabled in pause.</p>'+
 '<p><b>Tap PIT or press P.</b> Request service before the final straight. Your crew takes over at pit entry. Watch fuel, tires and heat. Avoid debris under yellow. Pause for a tow.</p>'+
 '<p><b>Tap the camera or press C.</b> Esc pauses solo races. Play sideways on phones. Online, you inherit a live car and menus keep the clock running.</p><button id="understood" class="primary">'+(first?'Go racing':'Got it')+icon('go')+'</button>');
 $('understood').onclick=()=>{closeModal();if(first){save.seen=true;persist();start()}}
}
let trace=[],personalGhost=null,ghostGap='',raceFrame=0,world,me=3,socket=null,connected=false,online=[],pending=false,paused=false,finished=false,cam=0,buffer=0,lastFrame=0,hudTick=0,lastMap=0,lastSend=0,networkTime=0,prevSnap=null,renderSnap=null,replay=[],replayAt=-1,replayDelay=0,recordAt=0,notice='',noticeUntil=0,completedLap=0,oldBest=0;
let controls={gas:0,brake:0,left:0,right:0};
function release(){for(let k in controls)controls[k]=0;document.querySelectorAll('.held').forEach(el=>el.classList.remove('held'))}
function input(){return {gas:controls.gas,brake:controls.brake,steer:controls.right-controls.left,assist:save.assist}}
function send(msg){if(socket&&socket.readyState===1)socket.send(JSON.stringify(msg))}
function action(type,plan=0){if(connected)send({type,plan});else G.command(world,me,type,plan)}
function announce(msg,duration=2){notice=msg;noticeUntil=world.time+duration}
function start(){
 if(pending)return;pending=true;audioInit();lastTone=-9;
 $('start').textContent='Loading grid…';
 let join=!mode&&save.online&&SERVER_URL;
 function solo(){
  if(!pending)return;
  let w=G.setup(course,laps(),selection,save.colors[selection],save.up[selection].slice(),mode===2,mode===1?.94+save.stage*.014+Math.min(.12,(save.season-1)*.025):1);
  let c=w.cars[w.me];c.name=save.name;
  if(mode===1){c.dmg.engine=save.damage[selection]*.76;c.dmg.suspension=save.damage[selection]*.56}
  begin(w,w.me,false)
 }
 if(!join){setTimeout(solo,32);return}
 let ws;
 try{ws=socket=new WebSocket(SERVER_URL)}catch{solo();return}
 let timer=setTimeout(()=>{if(pending&&socket===ws){socket=null;ws.close();solo()}},1800);
 ws.onopen=()=>send({type:'join',id:course,model:selection,color:save.colors[selection],up:save.up[selection]});
 ws.onmessage=e=>{
  if(ws!==socket)return;
  let msg=JSON.parse(e.data);
  if(msg.full){ws.close();return}
  if(msg.seat!==undefined){
   clearTimeout(timer);online=[msg.seat];begin(msg.w,msg.seat,true)
  }else if(connected&&msg.packed){
   prevSnap=world;world=G.unpack(msg.packed);online=msg.online;networkTime=performance.now()
  }
 };
 ws.onclose=()=>{
  clearTimeout(timer);if(ws!==socket)return;socket=null;
  if(pending){solo();return}
  if(connected&&playing){connected=false;prevSnap=null;announce('Offline · NPCs took over',4)}
 }
}
function begin(w,seat,live){
 pending=false;playing=true;finished=paused=false;connected=live;prevSnap=null;world=w;me=seat;notice='';completedLap=w.cars[seat].lap;oldBest=save.records[course]||0;
 trace=[];ghostGap='';personalGhost=mode===2?save.ghosts?.[course]:null;
 replay=[];replayAt=-1;recordAt=w.time;cam=0;buffer=0;hudTick=0;lastFrame=performance.now();
 $('home').hidden=true;$('race').hidden=false;$('hud').hidden=false;closeModal();release();
 raceView=makeCircuit(world,me);
 announce(live?'Live · '+world.cars[me].name+' · '+G.models[world.cars[me].m].name:mode===2?'Time trial · Set your fastest lap':mode===1?cups[save.stage]:'Solo · NPC field',world.time<0?4.45:3);
 if(live)send({type:'input',...input()});
 resize();raceFrame=requestAnimationFrame(tick)
}
function disconnect(){connected=false;if(socket){let ws=socket;socket=null;ws.close()}}
function leave(){
 cancelAnimationFrame(raceFrame);playing=false;pending=false;disconnect();release();quiet();closeModal();paused=false;replayAt=-1;
 $('race').hidden=true;$('home').hidden=false;disposeTree(raceView.s);raceView=null;scene=garage;garageKey='';resolution=1;resize();refresh()
}
function pauseMenu(){
 if(!playing||finished)return;
 paused=!connected;quiet();
 let c=world.cars[me],d=c.dmg;
 modal('<div class="row"><h2>'+(connected?'Race live':'Paused')+'</h2><span class="label">'+c.name+'</span></div><p>'+G.models[c.m].name+' · '+c.fuel.toFixed(0)+'% fuel · '+c.tires.toFixed(0)+'% tires · '+Math.round(c.temp)+'°C</p>'+
 '<small>'+Object.entries(d).map(([k,v])=>k+' '+Math.round(v*100)+'%').join(' · ')+'</small>'+
 '<div class="row"><button id="aid">Brake assist '+(save.assist?'ON':'OFF')+'</button><button id="audioBtn">'+icon(save.sound?'sound':'mute')+' Sound</button></div>'+
 '<div class="row"><button id="tow">Tow to pit</button><button id="quit">Exit race</button></div><button id="resume" class="primary">Resume</button>');
 $('resume').onclick=resume;$('quit').onclick=leave;$('tow').disabled=c.pit>=2||world.time<0;
 $('tow').onclick=()=>{action('tow');resume()};
 $('aid').onclick=()=>{save.assist=!save.assist;persist();pauseMenu()};$('audioBtn').onclick=()=>{toggleSound();pauseMenu()}
}
function resume(){paused=false;lastFrame=performance.now();closeModal();audioInit()}
function pitMenu(){
 if(!playing||finished)return;
 let c=world.cars[me];if(c.pit>=2){announce('Pit limiter active');return}
 if(c.pit===1){action('pit');announce('Pit call canceled');return}
 paused=!connected;quiet();
 let fuel=(1.2+(100-c.fuel)*.052).toFixed(1);
 modal('<h2>Pit strategy</h2><p>Auto-entry 122 m before the line. The pit limiter costs time. Tap PIT again to cancel before entry.</p><div class="row"><button id="plan1">Fuel · ~'+fuel+'s</button><button id="plan2">Tires · 3.8s</button></div><div class="row"><button id="plan3">Repairs only</button><button id="back">Stay out</button></div><button class="primary" id="plan0">Full service</button>');
 for(let i=0;i<4;i++)$('plan'+i).onclick=()=>{action('pit',i);resume();announce('Pit call confirmed')};$('back').onclick=resume
}
function results(){
 if(finished)return;
 finished=true;quiet();disconnect();release();
 let c=world.cars[me];
 if(mode===2&&c.best&&(!save.records[course]||c.best<save.records[course]))save.records[course]=c.best;
 let rank=G.order(world).indexOf(c)+1,reward=mode===2?(c.best<oldBest||!oldBest?550:180):Math.max(170,1200-(rank-1)*142);
 let line=mode===2?'Personal best '+time(save.records[course]):'Finish '+time(c.done)+' · Best lap '+time(c.best);
 if(mode===1){
  let before=save.stars;save.stars+=Math.max(0,4-rank);
  save.damage[selection]=Math.min(.94,save.damage[selection]*.45+Object.values(c.dmg).reduce((a,b)=>a+b,0)*.32);
  if(rank<=3){
   reward+=500;save.stage++;
   if(save.stage===8){save.stage=0;save.season++;reward+=2500;line+=' · Season complete!'}
   else line+=' · Next up '+cups[save.stage]
  }else line+=' · Finish top 3 to advance';
  for(let i of [2,3,4,5])if(before<[0,0,2,4,6,9][i]&&save.stars>=[0,0,2,4,6,9][i])line+=' · Unlocked '+G.models[i].name
 }
 save.credits+=reward;persist();
 modal('<div class="eyebrow">'+G.tracks[world.id][0]+' / '+c.name+'</div><h2>'+(mode===2?'Trial complete':rank===1?'Race won':'Finished P'+rank)+'</h2><p>'+line+'</p><div class="row"><b>+'+reward+' CR</b><span class="small">'+c.stops+' stops · '+Math.round(c.fuel)+'% fuel left</span></div><div class="row"><button id="watch">Replay finish</button><button id="again">Race again</button></div><button id="exit" class="primary">Continue</button>');
 $('exit').onclick=leave;$('again').onclick=()=>{leave();start()};$('watch').onclick=()=>{replayAt=0;replayDelay=0;$('overlay').hidden=true;$('hud').hidden=true;toast('Finish replay · Tap to return')}
}
function exitReplay(){replayAt=-1;$('overlay').hidden=false;$('hud').hidden=false}
$('race').addEventListener('pointerdown',()=>{if(replayAt>=0)exitReplay()});
function switchCamera(){cam=(cam+1)%2;announce(cam?'Bumper camera':'Chase camera',1)}
button('camera',icon('camera'),switchCamera);button('pause',icon('pause'),pauseMenu);$('pit').onclick=pitMenu;
function handle(k,v){
 controls[k]=v?1:0;document.querySelector('[data-control="'+k+'"]').classList.toggle('held',v);
 if(connected)send({type:'input',...input()})
}
for(let el of document.querySelectorAll('[data-control]')){
 let key=el.dataset.control;if(['left','right'].includes(key))el.innerHTML=icon(key);
 el.onpointerdown=e=>{e.preventDefault();el.setPointerCapture(e.pointerId);handle(key,true)};
 el.onlostpointercapture=()=>handle(key,false);el.onpointercancel=()=>handle(key,false)
}
const keymap={ArrowUp:'gas',KeyW:'gas',ArrowDown:'brake',KeyS:'brake',ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',Space:'brake'};
addEventListener('keydown',e=>{
 if(e.repeat)return;
 if(replayAt>=0){exitReplay();return}
 if(!$('overlay').hidden){if(e.code==='Escape'){if(finished)leave();else if(playing)resume();else closeModal()}return}
 if(!playing){if(e.code==='ArrowLeft')cycleCar(-1);if(e.code==='ArrowRight')cycleCar(1);return}
 if(keymap[e.code]){e.preventDefault();handle(keymap[e.code],true)}
 else if(e.code==='Escape')pauseMenu();else if(e.code==='KeyC')switchCamera();else if(e.code==='KeyP')pitMenu()
});
addEventListener('keyup',e=>{if(keymap[e.code])handle(keymap[e.code],false)});
addEventListener('blur',()=>{release();if(playing&&!finished&&!connected&&!paused)pauseMenu()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){release();quiet();if(connected)disconnectOnHide()}});
function disconnectOnHide(){if(socket)socket.close()}
function hud(){
 let c=world.cars[me],sorted=G.order(world),rank=sorted.indexOf(c)+1,t=world.time,tr=G.track(world.id);
 $('standings').innerHTML=(mode===2?'<b>TRIAL</b>':'<b>P'+rank+'</b> / '+world.cars.length)+'<small>'+(connected?'LIVE · '+online.length+' online':c.name)+'</small>'+(mode===2?(ghostGap?'<small>Ghost '+ghostGap+'</small>':''):sorted.slice(0,3).map((b,i)=>'<small style="color:'+(b.i===me?'#ff8c52':'white')+'">'+(i+1)+' &nbsp; '+b.name+(b.pit>=2?' · PIT':'')+'</small>').join(''));
 $('timing').innerHTML='LAP &nbsp; <b>'+Math.min(world.laps,c.lap+1)+'</b> / '+world.laps+'<small>'+time(t-c.lapStart)+' &nbsp; · &nbsp; '+time(c.best||oldBest)+'</small>';
 let count=t<0?Math.ceil(-t):t<.9?'GO':'';
 $('count').textContent=count===4?'':count;
 if(count&&count!==lastTone){tone(count==='GO'?1020:570,.28);lastTone=count}
 let msg=t<noticeUntil?notice:'',event=world.events.slice().reverse().find(e=>e[0]===me&&t-e[2]<1.75);
 if(!msg&&c.fuel<46&&c.lap+1<world.laps)msg='Low fuel · Call pit';
 if(!msg&&!save.assist&&c.v>G.target(c,tr,G.limits(c,tr))*.983)msg='Brake for turn';
 if(!msg&&Math.abs(c.l)>8.7)msg='Dirt · Reduced grip';
 if(!msg&&c.last&&t-c.lapStart<3)msg='Lap '+time(c.last);
 if(c.flat)msg='Tire cut · Pit now';
 if(c.temp>111)msg='Overheating · Repairs needed';
 if(event)msg=event[1];
 if(world.crew)msg='⚑ Yellow · Debris '+Math.floor(mod((world.debris[0]?.s??world.crew.s)-c.s,tr.len))+' m';
 if(c.pit===1)msg='Pit entry in '+Math.ceil(mod(-122-c.s,tr.len))+' m';
 if(c.missing||!c.fuel||c.temp>131)msg=(c.missing?'Wheel lost':c.fuel?'Engine stalled':'Out of fuel')+' · Pause to tow';
 if(c.pit>=2)msg=c.tow>0?'Towing '+Math.ceil(c.tow):c.pit===3?'Service '+c.service.toFixed(1)+' s':c.pit===2?'Pit limiter':'Leaving pits';
 $('alert').textContent=msg;$('alert').style.color=world.crew?'#ffd745':'white';$('pit').classList.toggle('active',!!c.pit);
 let bar=(label,val,color)=>'<div>'+label+' '+Math.ceil(val)+'%<span class="bar"><i style="width:'+val+'%;background:'+(val<26?'#ff5218':color)+'"></i></span></div>';
 $('speed').innerHTML='<em>G'+gear+'</em> &nbsp;<b>'+Math.round(c.v*3.6)+'</b> km/h<div class="row">'+bar('FUEL',c.fuel,'#ffba47')+bar('TIRES',c.tires,'#5ad6cf')+'<div>'+Math.round(c.temp)+'°C<span class="bar"><i style="width:'+Math.min(100,c.temp/1.32)+'%;background:'+(c.temp>111?'red':'white')+'"></i></span></div></div>';
 let map=$('map').getContext('2d');map.clearRect(0,0,360,260);let point=drawPath(map,world.id,180,130,308,208,false);
 function dot(b,color,size){map.beginPath();map.arc(...point(b.s),size,0,Math.PI*2);map.fillStyle=color;map.fill();map.strokeStyle='#111';map.lineWidth=3;map.stroke()}
 for(let b of world.cars)dot(b,connected&&online.includes(b.i)?'#45ddff':'#eee',8);
 for(let b of world.debris)dot(b,'#ffce00',8);if(world.crew)dot(world.crew,'#ffd75b',10);dot(c,'#ff591b',13)
}
// Record a compact trajectory in lap time, distance, lateral offset and yaw.
function timeTrial(c){
 let tr=G.track(world.id),elapsed=world.time-c.lapStart;
 let point=(t,d)=>[Math.round(t*1000),Math.round(d*100),Math.round(c.l*100),Math.round(c.yaw*1000)];
 if(c.lap>completedLap){
  if(trace.length>15&&c.best===c.last&&(!save.records[course]||c.last<save.records[course])){
   trace.push(point(c.last,tr.len));
   if(!save.ghosts)save.ghosts={};
   personalGhost=save.ghosts[course]={m:c.m,samples:trace};
   ghostGap=''
  }
  trace=[]
 }
 if(world.time<0||c.invalid||c.s<0||c.done)return;
 let local=c.s-c.lap*tr.len;
 if(!trace.length)trace.push(point(elapsed,local));
 else if(elapsed*1000-trace[trace.length-1][0]>105&&trace.length<2500)trace.push(point(elapsed,local));
 if(!personalGhost||c.pit>=2)return;
 let rows=personalGhost.samples,t=elapsed*1000;
 function segment(k,x){
  let a=0,b=rows.length-1;
  while(a+1<b){let i=(a+b)>>1;if(rows[i][k]<x)a=i;else b=i}
  return [rows[a],rows[b],clamp((x-rows[a][k])/Math.max(1,rows[b][k]-rows[a][k]),0,1)]
 }
 let [a,b,f]=segment(0,t),[u,v,g]=segment(1,local*100);
 let gap=(t-mix(u[0],v[0],g))/1000;
 ghostGap=(gap>=0?'+':'')+gap.toFixed(2)+' s';
 if(t<rows[0][0]||t>rows[rows.length-1][0])return;
 return {m:personalGhost.m,s:mix(a[1],b[1],f)/100,l:mix(a[2],b[2],f)/100,yaw:mix(a[3],b[3],f)/1000}
}
function interpolate(now){
 if(!connected||!prevSnap)return world;
 let t=clamp((now-networkTime)/66.7,0,1);
 return {...world,cars:world.cars.map((c,i)=>{
  let b={...c},p=prevSnap.cars[i];if(Math.abs(c.s-p.s)<18)for(let k of ['s','l','yaw','roll','pitch','spin'])b[k]=mix(p[k],c[k],t);return b
 })}
}
let smoothFrame=.016,frameCount=0;
function tick(now){
 if(!playing)return;
 raceFrame=requestAnimationFrame(tick);
 let dt=clamp((now-lastFrame)/1000,.001,.2);lastFrame=now;
 if(replayAt>=0){
  replayDelay+=dt;while(replayDelay>.067){replayAt++;replayDelay-=.067}
  if(replayAt>=replay.length)exitReplay();else raceView.frame(replay[replayAt],me,dt,2,true);return
 }
 if(paused||finished)return;
 if(connected){
  if(now-lastSend>48){send({type:'input',...input()});lastSend=now}
 }else{
  buffer+=dt;
  let u={[me]:input()};
  while(buffer>=1/60){G.step(world,u);buffer-=1/60}
 }
 let c=world.cars[me];
 let pacer=mode===2?timeTrial(c):null;
 if(c.lap>completedLap){
  completedLap=c.lap;tone(856,.25);
  if(mode===2&&c.best===c.last&&(!save.records[course]||c.last<save.records[course])){save.records[course]=c.last;persist();announce('New best '+time(c.last))}
 }
 if(world.time>=recordAt){recordAt=world.time+.05;replay.push(JSON.parse(JSON.stringify(world)));if(replay.length>130)replay.shift()}
 if(now-hudTick>65){hud();hudTick=now}
 soundRace(c);raceView.frame(interpolate(now),me,dt,cam,false,pacer);
 if(c.done)results();
 smoothFrame=.94*smoothFrame+.06*dt;
 if(++frameCount%100===0&&smoothFrame>.024&&resolution>.6){resolution-=.1;resize()}
}

