import {mods,price,purchase,tune} from './season.mjs';
import {saved,save} from './setup.mjs';
const $=id=>document.getElementById(id);
const paints=[
  ['Coast',0x186396],['Ember',0x9f1818],['Pearl',0xe5e6e2],['Pine',0x116344],
  ['Copper',0xc26925,'First podium'],['Violet',0x563388,'Two wins']
];
function available(i,s){return i<4||i===4&&s.podiums>0||i===5&&s.wins>=2}
export function paint(s){
  const i=Number(saved('paint',0));
  return paints[i]&&available(i,s)?paints[i][1]:paints[0][1];
}

// Inspect the actual playable model in the same track light. No extra GLB,
// second renderer, staging scene or baked beauty shot.
export function showroom(look,views,field,model,season,commit,returnToSetup){
  const {camera,THREE:T}=look,car=views[0],root=$('garage'),pad=$('orbit');
  const eye=new T.Vector3(),target=new T.Vector3();
  let azimuth=-2.4,elevation=.23,lit=false,zoom=false,pointer;
  function render(){
    const width=innerWidth,height=innerHeight,panel=$('workshop').offsetWidth;
    const usable=Math.max(1,(width-panel)/height);
    const radius=(zoom?4.1:6.3)*Math.max(1,1.45/usable);
    const arm=radius*Math.cos(elevation);
    car.placeOnRoad(22,0);
    car.setLights({head:lit?3:0,tail:lit?2.5:0,brake:0});
    look.setCamera('close',car);
    eye.set(arm*Math.sin(azimuth),.63+radius*Math.sin(elevation),arm*Math.cos(azimuth));
    target.set(0,.62,0);
    camera.position.copy(car.root.localToWorld(eye));
    camera.lookAt(car.root.localToWorld(target));
    camera.fov=34;
    camera.setViewOffset(width,height,panel/2,0,width,height);
    field.draw({cars:[]});look.render();
  }
  function refresh(){
    const spec=tune(model,season);
    $('spec').textContent=model.mass+' kg   /   '+Math.round(spec.powerKW)+' kW   /   RWD';
    $('wallet').textContent=season.credits+' CR  ·  '+(100-season.wear)+'% condition';
    for(const [id,title,perk] of mods){
      const b=$('mod-'+id),amount=price(season,id);
      b.firstChild.textContent=title+'  '+season.mods[id]+'/3';
      b.lastChild.textContent=amount?amount+' CR':'MAX';
      b.title=perk;
      b.disabled=!amount;
    }
    $('repair').textContent=season.wear?'Repair   ·   '+price(season,'repair')+' CR':'Ready to race';
    $('repair').disabled=!season.wear;
    for(const [i,b] of Array.from($('swatches').children).entries()){
      b.setAttribute('aria-pressed',String(paint(season)===paints[i][1]));
      b.classList.toggle('locked',!available(i,season));
    }
    car.setPaint(paint(season));render();
  }
  function buy(id){
    const key=mods.find(([k])=>k===id);
    if(!purchase(season,id)){
      $('garageNote').textContent=(key?key[2]+' · ':'')+'Earn '+(price(season,id)-season.credits)+' more CR in Season.';
      return;
    }
    $('garageNote').textContent=commit()?(key?key[1]+' fitted · '+key[2]:'Repairs complete'):'Storage unavailable. Changes last this session.';
    refresh();
  }
  paints.forEach(([name,color,unlock],i)=>{
    const b=document.createElement('button');
    b.setAttribute('aria-label',name);b.style.backgroundColor='#'+color.toString(16).padStart(6,'0');
    b.onclick=()=>{
      if(!available(i,season)){$('garageNote').textContent=unlock+' unlocks '+name+'.';return}
      $('garageNote').textContent=save('paint',i)?name+' · Paint saved':'Paint needs browser storage.';
      refresh();
    };
    $('swatches').appendChild(b);
  });
  for(const [id] of mods){
    const b=document.createElement('button');b.id='mod-'+id;b.onclick=()=>buy(id);
    b.append(document.createElement('span'),document.createElement('strong'));
    $('parts').appendChild(b);
  }
  $('repair').onclick=()=>buy('repair');
  $('lamps').onclick=()=>{lit=!lit;$('lamps').setAttribute('aria-pressed',lit);render()};
  $('near').onclick=()=>{zoom=!zoom;$('near').setAttribute('aria-pressed',zoom);render()};
  $('orbitLeft').onclick=()=>{azimuth-=Math.PI/4;render()};
  $('orbitRight').onclick=()=>{azimuth+=Math.PI/4;render()};
  pad.onpointerdown=e=>{
    pointer={id:e.pointerId,x:e.clientX,y:e.clientY};pad.setPointerCapture(e.pointerId);
  };
  pad.onpointermove=e=>{
    if(pointer?.id!==e.pointerId)return;
    azimuth-=(e.clientX-pointer.x)*.012;
    elevation=Math.min(.75,Math.max(.035,elevation+(e.clientY-pointer.y)*.005));
    pointer.x=e.clientX;pointer.y=e.clientY;render();
  };
  pad.onlostpointercapture=()=>{pointer=null};
  function close(){
    root.hidden=true;camera.clearViewOffset();car.setPartVisible('driver',true);
    returnToSetup();
  }
  $('exitGarage').onclick=close;
  function open(){
    root.hidden=false;zoom=false;$('near').setAttribute('aria-pressed',false);
    views.forEach((v,i)=>v.root.visible=i===0);
    field.clear();field.dress({parts:[],flat:null},car,true);
    car.setPartVisible('driver',false);
    car.setBody();car.setWheels();
    $('garageNote').textContent='Drag to turn. Upgrades apply in Season.';
    refresh();
  }
  return {open,close,render};
}
