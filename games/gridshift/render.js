'use strict';
const canvas=document.querySelector('#view'),renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
renderer.setClearColor(0x10151c);
const camera=new T.PerspectiveCamera(52,1,.055,1400);
let scene,garage,hero,reflection,raceView,angle=-.85,tilt=.202,zoom=1,lightOn=true,orbiting=false,resolution=1;
const white=basic(0xf5fcff),warm=basic(0xff5915);
function floorTexture(){
 let t=texture(512,512,(c,w,h)=>{
  let a=c.createImageData(w,h);
  for(let i=0;i<a.data.length;i+=4){let s=103+Math.random()*29;a.data.set([s,s+3,s+6,255],i)}
  c.putImageData(a,0,0);
  for(let i=0;i<500;i++){c.fillStyle=Math.random()<.5?'#171a2307':'#ffffff04';c.beginPath();c.ellipse(Math.random()*w,Math.random()*h,Math.random()*42,Math.random()*16,0,0,PI*2);c.fill()}
  for(let i=0;i<65;i++){c.fillStyle='#1617191c';c.fillRect(Math.random()*512,Math.random()*512,Math.random()*92,.8)}
  c.strokeStyle='#191b2090';c.lineWidth=3;c.strokeRect(0,0,w,h)
 });t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(8,8);t.anisotropy=4;return t
}
function environment(s,night=false,outside=false){
 let tex=texture(1024,512,(c,w,h)=>{
  let g=c.createLinearGradient(0,0,0,h);
  let stops=outside?(night?['#020925','#314563','#5d6081','#101629','#05080d']:['#2176ac','#91c9fc','#ffedd4','#787778','#22272e']):['#364354','#101828','#a6b5c5','#494c50','#090a0c'];
  [0,.36,.492,.52,1].forEach((t,i)=>g.addColorStop(t,stops[i]));c.fillStyle=g;c.fillRect(0,0,w,h);
  if(!outside){
   for(let i=0;i<8;i++){
    c.fillStyle=i%2?'#293444':'#07090f';c.fillRect(i*128,120,85,135);
    c.fillStyle='#ffffff';
    c.fillRect(i*128+5,80,113,13);c.fillRect(i*128+5,98,113,6);
    c.fillRect(i*128+21,174,89,8);c.fillRect(i*128+21,186,89,4);
    if(i%2)c.fillRect(i*128+104,150,14,92)
   }
  }else for(let i=0;i<125;i++){let x=Math.random()*1024,y=248-Math.random()*42;c.fillStyle=night?'#0b0e1c':'#47504a';c.fillRect(x,y,14,268-y);if(night){c.fillStyle=i%3?'white':'orange';c.fillRect(x,y,2,29)}}
 });tex.mapping=T.EquirectangularReflectionMapping;s.environment=tex;
}
function lighting(s,night=false,inside=false){
 s.add(new T.HemisphereLight(night?0xb8d5ff:0xf3f8ff,night?0x404676:0xa6a1a0,night?.87:inside?1.02:1.53));
 let sun=new T.DirectionalLight(inside?0xe8f2ff:night?0xaacaff:0xffe4bd,night?1:inside?3.16:2.47);sun.position.set(-5,8,-3);s.add(sun);
 if(inside){let fill=new T.DirectionalLight(0xfff5ec,1.72);fill.position.set(-3,3,3);s.add(fill)}
}
// Sample the lit set once for physically based paint and glass reflections.
function captureSet(s,point){
 let target=new T.WebGLCubeRenderTarget(128,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});
 let probe=new T.CubeCamera(.12,700,target);probe.position.copy(point);
 probe.update(renderer,s);
 s.userData.probe=target;
 return target.texture
}
function wallArt(text,sub){
 return texture(1024,512,(c,w,h)=>{
  c.fillStyle='#252b34';c.fillRect(0,0,w,h);c.fillStyle='#f65618';c.transform(1,0,-.32,1,140,0);
  for(let i=0;i<3;i++)c.fillRect(i*71,80,44,345);
  c.fillStyle='#aeb7bc';c.font='1000 433px Arial';c.fillText(text,245,409);c.font='bold 38px Arial';c.fillStyle='white';c.fillText(sub,268,463)
 })
}
function makeGarage(){
 let s=garage=new T.Scene();s.background=new T.Color(0x131820);s.fog=new T.FogExp2(0x141a22,.036);lighting(s,false,true);environment(s);
 let p=group(s),panel=standard(0x242a33,.4,.53),steel=standard(0x373f48,.6,.4),dark=standard(0x0c1016,.4,.48);
 let floor=standard(0x767f88,.22,.62,{map:floorTexture(),transparent:true,opacity:.815,depthWrite:false});
 let base=mesh(s,new T.PlaneGeometry(40,40),floor);base.rotation.x=-PI/2;base.renderOrder=1;
 box(p,dark,0,6.1,0,30,.15,30);
 for(let j=0;j<4;j++){
  let side=group(p);side.rotation.y=j*PI/2;
  box(side,panel,0,3,-7.8,16,6,.2);box(side,dark,0,.42,-7.62,16,.84,.16);
  for(let x of [-7,0,7]){
   box(side,dark,x,3,-7.41,.22,6,.4);
   box(side,steel,x,2.7,-7.18,.075,5.4,.072);
   box(side,warm,x,.61,-7.09,.126,.09,.04);
  }
  box(side,dark,-2.93,2.4,-7.16,5.6,4.8,.18);
  for(let i=0;i<33;i++)box(side,steel,-2.93,.15+i*.133,-7.045,5.3,.106,.06);
  for(let x of [-5.78,-.087]){
   box(side,white,x,2.58,-6.99,.049,3.74,.07);
   box(side,white,x+.125,2.58,-6.99,.024,3.74,.07)
  }
  for(let i=0;i<11;i++)box(side,i%4===0?dark:steel,3.5,1.1+i*.31,-7.568,6.68,.298,.05);
  mesh(side,new T.PlaneGeometry(5.52,2.76),basic(0xffffff,{map:wallArt('0'+(j+5),'PIT   /   MOTORSPORT')}),3.55,3.01,-7.32);
  box(side,warm,3.55,.874,-7.26,6.69,.072,.05);
  for(let x of [1.76,3.27,5.18]){
   box(side,dark,x,.62,-6.36,1.33,1.11,.71);
   for(let y=0;y<6;y++)box(side,steel,x,.25+y*.15,-5.99,1.23,.034,.036);
   box(side,steel,x,1.21,-6.36,1.39,.068,.8);
   for(let a of [-.49,.49])cyl(side,rubber,x+a,.116,-6.12,.111,.14,12,'z')
  }
  for(let x of [-6.52,6.51])for(let i=0;i<4;i++)cyl(side,rubber,x,.141+i*.29,-5.71,.416,.28,24,'y');
  for(let x=-6;x<7;x+=2.45){
   box(side,white,x,4.91,-6.16,2.095,.076,.165);box(side,steel,x,5.06,-6.16,2.33,.134,.27)
  }
  box(side,steel,0,5.5,-5.7,16,.25,.175);
  box(side,dark,0,4.8,-6.15,16,.08,.28);
  box(side,warm,0,.006,-3.74,7.5,.005,.049);box(side,dark,0,.005,-3.88,7.5,.004,.137)
 }
 for(let x=-5;x<=5;x+=2){
  box(p,steel,x,5.69,0,.3,.235,14);
  for(let j of [-.18,.18])box(p,white,x+j,5.47,0,.098,.055,10)
 }
 for(let i=0;i<4;i++){
  let a=i*PI/2;
  for(let j=0;j<9;j++)box(p,warm,Math.sin(a+j*.036)*3.01,.009,Math.cos(a+j*.036)*3.01,.072,.01,.019,a+j*.036)
 }
 batch(p);
 for(let i of [-1,1]){
  let pool=mesh(s,new T.PlaneGeometry(6,9),basic(0xb9dfff,{map:glowTex,transparent:true,opacity:.23,depthWrite:false,blending:T.AdditiveBlending}),i*3.5,.012,0);pool.rotation.x=-PI/2;pool.renderOrder=2
 }
}
function disposeTree(p){
 let mats=new Set();p.traverse(o=>{if(o.geometry&&o.geometry!==cube&&o.geometry!==unitBall&&!o.isSprite)o.geometry.dispose();if(o.material)mats.add(o.material)});
 for(let m of mats){if(m.map&&m.map!==glowTex&&m.map!==shadowTex)m.map.dispose();m.dispose()}
 if(p.environment)p.environment.dispose();if(p.userData.probe)p.userData.probe.dispose();p.removeFromParent()
}
function showVehicle(id,color){
 if(!garage)makeGarage();
 scene=garage;
 if(hero){disposeTree(hero.car);reflection.removeFromParent()}
 if(!garage.userData.probe)captureSet(garage,new T.Vector3(0,1.15,0));
 hero=vehicle(id,color,true);scene.add(hero.car);hero.lights(lightOn);
 hero.coat.envMap=garage.userData.probe.texture;hero.coat.envMapIntensity=1.85;
 reflection=hero.car.clone();reflection.scale.y=-1;reflection.traverse(o=>{if(o.isSprite||o.material===shadowMat)o.visible=false});
 scene.add(reflection);
 hero.car.traverse(o=>{if(o.material===shadowMat)o.renderOrder=3})
}
function resize(){
 let w=innerWidth,h=innerHeight;renderer.setPixelRatio(Math.min(devicePixelRatio,1.65,Math.sqrt(1720000/(w*h)))*resolution);renderer.setSize(w,h,false);
 camera.aspect=w/h;camera.updateProjectionMatrix()
}
function garageFrame(){
 let W=innerWidth,H=innerHeight,portrait=W/H<.99;
 let space=portrait?W*.902:Math.min(W*.62,W-document.querySelector('#panel').offsetWidth-W*.105);
 let width=Math.max(236,Math.min(space,H*1.235)),ideal=G.models[selection].len*1.158/width*H*1.61/zoom;
 let d=Math.min(ideal,6.18);
 camera.fov=2*Math.atan(Math.tan(34.5*PI/360)*ideal/d)*180/PI;camera.clearViewOffset();
 let target=.667;camera.position.set(Math.sin(angle)*d,target+d*tilt,-Math.cos(angle)*d);
 camera.lookAt(0,target,0);
 camera.setViewOffset(W,H,portrait?0:W*.187,portrait?H*.211:H*(W/H>2.38?.084:W/H>1.92?.067:.038),W,H);
 hero.lights(lightOn);renderer.render(scene,camera)
}
resize();addEventListener('resize',resize);
