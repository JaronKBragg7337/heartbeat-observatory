import {save,scope} from './storage.mjs';
import {round} from './season.mjs';
import {circuit} from './events.mjs';

const $=id=>document.getElementById(id);
// Reuse each course's centerline. A route preview never loads a second world.
function trace(svg,points){
  const x=points.map(p=>p[0]),y=points.map(p=>p[2]);
  const width=Math.max(...x)-Math.min(...x),height=Math.max(...y)-Math.min(...y);
  const cx=Math.min(...x)+width/2,cy=Math.min(...y)+height/2;
  const scale=Math.min(150/Math.max(width,height),64/Math.min(width,height));
  const route=points.filter((_,i)=>i%6===0).map(([a,,b])=>{
    const u=a-cx,v=b-cy;
    return [(85+scale*(width>height?u:v)).toFixed(1),(42+scale*(width>height?v:-u)).toFixed(1)];
  });
  const add=(name,attrs)=>{
    const o=document.createElementNS(svg.namespaceURI,name);
    for(const [k,v] of Object.entries(attrs))o.setAttribute(k,v);
    svg.appendChild(o);
  };
  for(const stroke of ['#020a12','currentColor'])
    add('path',{d:'M'+route.join(' L')+' Z',stroke,'stroke-width':stroke==='currentColor'?4:9});
  add('circle',{cx:route[0][0],cy:route[0][1],r:5,fill:'white',stroke:'#131924'});
}

export function bindSetup(road,options){
  const modal=$('choose'),guide=$('guide');
  let selected,mode,rain=!!options.wet;
  const tracks=[...document.querySelectorAll('[data-track]')];
  const formats=[...document.querySelectorAll('[data-format]')];
  function reflect(){
    const career=mode==='season',s=options.season;
    $('courses').hidden=career;$('seasonCard').hidden=!career;
    if(career){
      const r=round(s);
      $('roundTitle').textContent='Season '+r.season+'   /   Round '+r.number+' of 6';
      $('roundName').textContent=r.title+' · '+circuit(r.id).name;
      $('seasonProgress').textContent=s.points+' pts   ·   '+s.credits+' CR   ·   '+(100-s.wear)+'% condition';
      $('seasonGoal').textContent=scope('season')==='page'?'Enable browser storage to carry progress between tracks.':scope('season')==='tab'?'Temporary season · Keep this tab open.':'Bronze 45   /   Silver 75   /   Gold 105'+(s.best?'   ·   Best '+s.best:'');
    }
    for(const b of tracks)b.setAttribute('aria-pressed',String(b.dataset.track===selected));
    for(const b of formats)b.setAttribute('aria-pressed',String(b.dataset.format===mode));
    $('weather').hidden=career||mode==='online';
    $('weather').setAttribute('aria-pressed',String(rain));$('weather').textContent=rain?'Rain night':'Dry day';
    $('go').disabled=career&&scope('season')==='page'&&round(s).id!==road.data.id;
    $('go').textContent=$('go').disabled?'Storage required':career?'Start round '+round(s).number:mode==='solo'?'Start solo lap':mode==='online'?'Join live race':'Race '+circuit(selected).laps+' laps';
  }
  for(const b of tracks)b.onclick=()=>{selected=b.dataset.track;reflect()};
  for(const b of formats)b.onclick=()=>{mode=b.dataset.format;reflect()};
  $('weather').onclick=()=>{rain=!rain;reflect()};
  function open(){
    if(!options.canOpen())return;
    selected=road.data.id;mode=options.mode();
    $('garageButton').disabled=!options.canInspect();
    reflect();modal.showModal();
    for(const b of tracks){
      const svg=b.querySelector('svg'),id=b.dataset.track;
      if(svg.childElementCount)continue;
      if(id===road.data.id)trace(svg,road.data.points);
      else fetch('./tracks/'+id+'.json').then(r=>r.json()).then(data=>{
        if(!svg.childElementCount)trace(svg,data.points);
      }).catch(()=>{}); // the labels remain usable without a preview
    }
  }
  $('setup').onclick=$('change').onclick=open;
  $('exitSetup').onclick=()=>modal.close();
  $('garageButton').onclick=()=>{modal.close();options.inspect(()=>{reflect();modal.showModal()})};
  $('instructions').onclick=()=>guide.showModal();
  $('guideBack').onclick=()=>guide.close();
  // Turn 12 stamp (P-0225): Credits opens from Pause, Results and How to play.
  for(const b of document.querySelectorAll('.openCredits'))b.onclick=()=>$('credits').showModal();
  $('creditsBack').onclick=()=>$('credits').close();
  function start(){
    if(mode==='season'&&scope('season')==='page'&&round(options.season).id!==road.data.id){
      open();mode='season';reflect();return;
    }
    if(mode==='season')selected=round(options.season).id;
    const url=new URL(location.href);
    for(const id of ['duel','solo','online','season','profile','weather'])url.searchParams.delete(id);
    url.searchParams.set('track',selected);
    if(mode!=='race')url.searchParams.set(mode,'1');
    const wet=rain&&(mode==='race'||mode==='solo');
    if(wet)url.searchParams.set('weather','rain');
    save('track',selected);
    modal.close();
    if(selected===road.data.id&&!options.duel&&!options.preview&&wet===!!options.wet){
      history.replaceState(null,'',url);options.restart(mode);
    }else location.assign(url);
  }
  $('go').onclick=start;
  return {next:()=>{mode='season';start()},switchMode:format=>{
    selected=road.data.id;mode=format;start();
  }};
}
