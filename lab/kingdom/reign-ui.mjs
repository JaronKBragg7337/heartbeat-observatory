import {solo,DAY,SLOT,PLAY} from './reign.mjs';
import {farmView} from './sim/world.mjs';
import {catalog} from './sim/catalog.mjs';
import {BUSHEL,PORTION} from './sim/grain.mjs';

const $=id=>document.getElementById(id);
const number=n=>n.toLocaleString('en-US');
const unit=(n,one,many=one+'s')=>number(n)+' '+(n===1?one:many);
const months=['July','August','September','October','November','December','January','February','March','April','May','June'];
const pad=n=>String(n).padStart(2,'0');
export function dateAt(ms) {
  const day=Math.floor(ms/DAY),minute=Math.floor(ms/60000);
  return {year:1+Math.floor(day/360),date:1+day%30+' '+months[Math.floor(day/30)%12],
    clock:pad(Math.floor(minute/60)%24)+':'+pad(minute%60)};
}
const supplyNotes={
  held:'The guard held the cart, so grain couldn’t reach the mill.',
  late:'The cart missed the morning grain run.',
  grain:'There was too little wheat or rye left for bread.',
  road:'The road was closed to grain deliveries.',
  broken:'The broken cart couldn’t carry grain to the mill.',
  other:'Too little bread reached the homes.'
};
function breadNote(s,brief) {
  if(!s.missed)return '';
  const b=s.bread;
  if(!b)return unit(s.missed,'bread request')+' unfilled.';
  const lines=[],short=s.missed-b.opening;
  if(short){
    const people=unit(b.people,'person','people'),nights=unit(b.nights,'supper');
    lines.push(b.people*b.nights===short ?
      people+' missed bread at '+nights+' ('+unit(short,'portion')+').' :
      unit(short,'bread portion')+' short across '+nights+'.');
    const reasons=Object.entries(b.causes).sort((a,b)=>b[1]-a[1]);
    for(const [why,count] of reasons){
      lines.push((reasons.length>1?unit(count,'portion')+' · ':'')+supplyNotes[why]);
      if(brief)break;
    }
  }
  if(b.opening&&(!brief||!short)){
    lines.push(unit(b.opening,'opening order')+' went unfilled.'+(b.sackAtMill?' A sack of flour stayed at the mill.':''));
  }
  return lines.join(' ');
}
function dated(ms) {
  const {year,date,clock}=dateAt(ms);
  return date+', Year '+year+' at '+clock;
}
const receiptLine=b=>'Gilbert received '+b.amount+'d on '+dated(b.paidMs)+'.';
export function report(s,brief=false) {
  if(!s)return '';
  const duration=ms=>ms>=DAY?unit(Math.floor(ms/DAY),'day'):ms>=3600000?unit(Math.floor(ms/3600000),'hour'):
    ms>=60000?unit(Math.floor(ms/60000),'minute'):'Less than a minute';
  const elapsed=s.heldMs?'The kingdom advanced one season. Your advisers held it steady after that.'+(brief?'':' Major decisions await you.'):
    duration(s.ms)+(brief?' passed.':' passed in the kingdom.');
  const lines=[elapsed];
  if(s.receipt&&brief)lines.push(receiptLine(s.receipt));
  if(s.harvest)lines.push(brief?'New harvest · '+unit(s.harvest,'measure')+'.':unit(s.harvest,'measure')+' harvested in that time.');
  if(!brief&&s.received)lines.push(unit(s.received,'measure')+' delivered to the granary.');
  if(s.meals)lines.push('Bread · '+unit(s.meals,'portion')+' eaten.');
  if(s.missed)lines.push(breadNote(s,brief));
  if(s.team&&(!brief||!s.missed))lines.push('The cart and horses returned.');
  if(s.arrivals.length)lines.push(unit(s.arrivals.length,'new arrival')+'.');
  else if(!brief)lines.push('No newcomers.');
  return lines.join(' ');
}
const plot=id=>id.replace('plot-','').replace(/-0?(\d+)$/,' strip $1');
export function elsewhere(v,id) {
  if(v.employed[id]?.role==='collect')return 'Taking bread home';
  const minute=Math.floor((v.tickMs%DAY)/60000);
  if(catalog.shifts.some(s=>s.personId===id&&s.duty==='watch'&&s.startMin<=minute&&minute<s.endMin))return 'On watch';
  if(v.repair?.workerId===id)return 'Mending equipment';
  return null;
}
export function jobs(v) {
  const hugh=v.plough?(v.fields.find(p=>p.id===v.plough.plotId)?.stage==='sowing'?'Sowing ':'Ploughing ')+plot(v.plough.plotId):'Off field duty';
  const alice=v.reaper?'Cutting '+plot(v.reaper.plotId):
    v.barn?({flail:'Threshing',basket:'Winnowing',measure:'Filling sacks'})[v.barn.tool]:
    v.repair?'Mending equipment':'Off harvest duty';
  const walter=v.haul?.workerId?({fork:'Gathering sheaves',load:'Loading sacks',drive:v.haul.kind==='sheaves'?'Driving to the barn':'Driving to the store',
    return:'Bringing the cart back',hoist:'Hoisting sacks',unload:'Unloading sheaves'})[v.haul.phase]:
    v.trip?.workerId==='carter'?(v.trip.phase==='return'?'Returning empty':v.trip.phase==='to-mill'?'Taking grain to the mill':'Taking flour to the oven'):
    v.recall?'Awaiting the cart':v.team[0].holderId==='guard'?'Cart held at the crossing':'Off cart duty';
  const duty=(id,job)=>elsewhere(v,id)??job;
  return [duty('field2',hugh),duty('field1',alice),duty('carter',walter)];
}
function put(id,value) {
  const el=$(id);if(el.textContent!==value)el.textContent=value;
}
function mount({W,Q,input,openPanel,getPose,restore,setTreasury}) {
  // Local replays and the explicit animation study never open the device save.
  if(Q.has('study')||Q.has('team')||Q.has('cart')||Q.has('ptest'))return null;
  if(Q.has('replay'))return {view:null,restore(world){this.view=world?farmView(world):null;}};
  let storage;
  const isolated=Q.has('at')||Q.has('look')||Q.get('hud')==='0'||Q.has('treasury');
  if(isolated){
    const shadow=new Map();
    storage={getItem:k=>shadow.get(k)??null,setItem:(k,v)=>shadow.set(k,v)};
  }else try{storage=window.localStorage;}catch{}
  const clock=solo({strips:W.farm.strips,storage});
  const hud=Q.get('hud')!=='0';
  let pose=clock.pose,canSavePose=false,seen=null,lastDraw=-Infinity,notice='',lastRate=0;
  const position=()=>canSavePose?getPose():pose;
  let shownPayment=null;
  function syncPayment(){
    const bill=clock.payment;
    if(!bill||bill===shownPayment)return false;
    if(!Q.has('treasury')&&shownPayment?.vault!==bill.vault)(setTreasury??window.KINGDOM?.setTreasury)?.(bill.vault);
    shownPayment=bill;
    return true;
  }
  const api={clock,get view(){return clock.view;},get savedPosition(){return pose;},
    get fast(){return clock.rate>PLAY;},snapshot:()=>clock.snapshot(),frame,ready(){
      if(pose)restore(pose);canSavePose=true;pose=null;syncPayment();
      if(hud)draw();
    }};
  function sleep(hidden) {
    clock.visibility(hidden,position());syncPayment();
    input.keys.clear();input.sx=input.sy=0;
    if(!hidden&&hud)draw();
  }
  window.addEventListener('pagehide',()=>sleep(true));
  window.addEventListener('pageshow',()=>sleep(document.hidden));
  document.addEventListener('visibilitychange',()=>sleep(document.hidden));
  if(document.hidden)sleep(true);
  if(!isolated)window.addEventListener('storage',e=>{
    if(e.key===SLOT||e.key===null){clock.changed();if(hud)draw();}
  });
  function frame() {
    clock.frame(position());
    const paymentChanged=syncPayment();
    if(hud&&(paymentChanged || clock.rate!==lastRate || clock.wall-lastDraw>=200 || clock.error!==notice || clock.summary!==seen))draw();
  }
  if(!hud)return api;
  if(!isolated&&!clock.summary&&!clock.error)$('hintWalk').textContent='Tap the date for the daybook · Left thumb to walk · Drag to look';
  const chip=document.createElement('button');
  chip.id='reignBtn';chip.type='button';chip.setAttribute('aria-label','Time and the clerk’s ledger');
  chip.innerHTML='<span id="reignDate"></span><b id="reignTime"></b>';
  $('hud').insertBefore(chip,$('purse'));
  const panel=document.createElement('dialog');
  panel.id='reign';panel.setAttribute('aria-labelledby','reignTitle');
  panel.innerHTML=`
  <header><div><small>THE ROYAL CLERK</small><h2 id="reignTitle">The daybook</h2></div>
    <button type="button" id="reignClose" autofocus>Close</button></header>
  <div class="leaves">
    <div class="leaf">
      <h3 id="reignDay"></h3>
      <div class="rates" aria-label="Clock speed">
        <button data-rate="72">Play <b>20 min/day</b></button>
        <button data-rate="120">Watch <b>12 min/day</b></button>
        <button data-rate="7200">Wait <b>12 sec/day</b></button>
      </div>
      <button id="tillBell">Wait until 09:00</button>
      <p class="instruction">A day takes 20 minutes, even away. After 90 days your advisers hold steady. Tap the clock to end a wait.</p>
      <section aria-labelledby="hireTitle">
        <h3 id="hireTitle"></h3>
        <p id="hireNote" role="status"></p>
        <button type="button" id="payGilbert" aria-describedby="hireNote"><b id="payLabel"></b></button>
      </section>
      <div id="reignAway" hidden><h3>While you were away</h3><p id="reignReport"></p><p id="reignRemedy" hidden>You can return the team on credit under “On the farm”.</p></div>
      <p id="reignSave" role="status"></p>
      <details id="chooseReign"><summary>New reign</summary><p>Keep this reign in the archive and start again on 1 July.</p>
        <button id="beginReign">Start a new reign</button></details>
    </div>
    <div class="leaf">
      <h3>On the farm</h3>
      <dl><dt>Hugh</dt><dd id="reignHugh"></dd><dt>Alice</dt><dd id="reignAlice"></dd><dt>Walter</dt><dd id="reignWalter"></dd></dl>
      <p id="teamNote"></p><button id="recallCart">Return the cart and horses</button>
      <h3 id="inStore"></h3><p id="breadStore"></p>
    </div>
  </div>`;
  const toast=document.createElement('button');
  toast.type='button';toast.id='clerkReturn';toast.hidden=true;
  toast.innerHTML='<b>While you were away</b><span></span>';
  document.body.append(panel,toast);
  function show() {
    if(panel.open)return;
    openPanel(null);$('hintWalk').classList.add('gone');input.keys.clear();
    toast.hidden=true;panel.showModal();panel.scrollTop=0;draw();
  }
  function close(){panel.close();chip.focus({preventScroll:true});}
  panel.addEventListener('keydown',e=>e.stopPropagation());
  panel.addEventListener('close',()=>{$('chooseReign').open=false;if(clock.error)toast.hidden=false;});
  panel.addEventListener('click',e=>{
    const r=panel.getBoundingClientRect();
    if(e.target===panel&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))close();
  });
  chip.onclick=()=>clock.rate!==PLAY?choose(PLAY):show();
  toast.onclick=show;$('reignClose').onclick=close;
  function choose(order){
    if(clock.order(order,position())){
      if(order==='new') {restore(null);toast.hidden=true;}
      if(order!=='recall'&&order!=='pay'&&panel.open)close();
    }
    syncPayment();draw();
  }
  const speeds=panel.querySelectorAll('[data-rate]');
  for(const button of speeds)button.onclick=()=>choose(Number(button.dataset.rate));
  $('tillBell').onclick=()=>choose('morning');
  $('recallCart').onclick=()=>choose('recall');
  $('payGilbert').onclick=()=>choose('pay');
  $('beginReign').onclick=()=>choose('new');
  let dismiss=0;
  function draw() {
    const v=clock.view,{date,year,clock:hm}=dateAt(v.tickMs),fast=clock.rate!==PLAY;
    lastDraw=clock.wall;lastRate=clock.rate;
    put('reignDate',fast?'Stop · '+(clock.rate===120?'Watch':'Wait'):date);
    put('reignTime',hm);
    chip.classList.toggle('fast',fast);
    chip.setAttribute('aria-label',fast?'Return to walking speed':'Time and the clerk’s ledger');
    if(clock.summary!==seen||clock.error!==notice){
      seen=clock.summary;notice=clock.error;
      const inBook=seen&&(seen.awayMs>=60000||seen.meals||seen.missed||seen.harvest||seen.received||seen.team||seen.arrivals.length);
      const meaningful=inBook||seen?.receipt;
      clearTimeout(dismiss);
      toast.hidden=panel.open||(!notice&&!meaningful);
      if(!toast.hidden)$('hintWalk').classList.add('gone');
      toast.firstElementChild.textContent=notice?'Clerk’s warning':'While you were away · Tap for daybook';
      toast.lastElementChild.textContent=notice||report(seen,true);
      if(!notice)dismiss=setTimeout(()=>{toast.hidden=true;},10000);
      $('reignAway').hidden=!inBook;put('reignReport',report(seen));
    }
    if(!panel.open)return;
    put('reignDay',date+' · Year '+year+' · '+hm);
    for(const b of speeds)b.setAttribute('aria-pressed',String(Number(b.dataset.rate)===clock.rate));
    put('reignSave',notice||(isolated?'Practice view · no device save':'Saved in this browser on this device'));
    const [h,a,w]=jobs(v);put('reignHugh',h);put('reignAlice',a);put('reignWalter',w);
    const held=v.team[0].holderId==='guard';
    const b=clock.payment,paid=b?.phase==='paid';
    if(b){
      put('hireTitle',paid?'Receipt · Cart hire':'Cart hire · '+b.owed+'d owed');
      const balance=b.vault+'d in the treasury.';
      const timing=clock.nextDeparture===v.tickMs?'Martin can leave now.':'Martin can leave on '+dated(clock.nextDeparture)+'.';
      put('hireNote',paid?receiptLine(b)+' 0d owed. '+balance:
        b.phase==='carrying'?'Martin is carrying '+b.amount+'d to Gilbert. '+balance:
        b.phase==='queued'?'Martin will take '+b.amount+'d to Gilbert on '+dated(b.departMs)+'. '+balance:
        balance+' Paying the miller leaves '+(b.vault-b.owed)+'d. '+timing+(held&&!v.recall?' Return the cart separately.':''));
      $('payGilbert').hidden=b.phase!=='owed';
      put('payLabel','Pay Gilbert '+b.amount+'d');
    }else{
      put('hireNote','Reload to see the miller’s account.');
      $('payGilbert').hidden=true;
    }
    $('recallCart').hidden=!held||!!v.recall;
    $('reignRemedy').hidden=!seen?.bread?.causes.held||!held||!!v.recall||clock.blocked;
    put('reignRemedy','You can return the team'+(paid?'':' on credit')+' under “On the farm”.');
    const debt=paid||!b?'':' The crown still owes the miller '+b.owed+'d for cart hire.';
    put('teamNote',(v.recall?'The team is on its way back from the crossing.':
      held?'Return the cart and horses'+(paid?'':' on credit')+' for the next grain run.':'The miller has his team.')+debt);
    put('inStore','Granary · '+(v.stored/BUSHEL).toFixed(2)+' bushels');
    const grain=v.stores.reduce((n,l)=>n+(['wheat','rye'].includes(l.crop)?l.units:0),0);
    put('breadStore',number(v.stored)+' measures'+(grain===v.stored?' of bread grain':', '+number(grain)+' for bread')+'. '+number(v.seed)+' held for seed. '+unit(v.consumed/PORTION,'bread portion')+' eaten in all.');
    for(const b of panel.querySelectorAll('button:not(#reignClose)'))b.disabled=clock.blocked;
  }
  return api;
}
export {mount as bindReign};
