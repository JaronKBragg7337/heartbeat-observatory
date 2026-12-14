// Positive z is the blue end. A player's controls are local to that end.
export const W=5.65, END=8.45, GOAL=2.4, R=.46, DT=1/90;
export const clamp=(a,b,c)=>Math.max(b,Math.min(c,a));
export const dir=i=>i?-1:1;
export const empty=()=>({x:0,z:0,down:false});
const pad=(i)=>({x:0,z:10.9*dir(i),vx:0,vz:0,charge:0,down:false,cd:0,pulse:0});
export function fresh(delay=1.7){
 return {t:0,b:{x:0,z:0,vx:0,vz:0,spin:0},p:[pad(0),pad(1)],score:[0,0],count:delay,
  win:-1,serve:0,round:0,event:0,last:null,flight:0};
}
export function input(a={}){
 return {x:clamp(Number.isFinite(a.x)?a.x:0,-1,1),z:clamp(Number.isFinite(a.z)?a.z:0,-1,1),down:a.down===true};
}
export const reach=(s,i)=>s.b.z*dir(i)>=-1.26 && s.count<=0 && s.win<0;
const event=(s,kind,i,x,z,power=0)=>{s.event++;s.last={kind,i,x,z,power,t:s.t}};
export function direction(s,i){
 const {b}=s,p=s.p[i],d=dir(i),dist=Math.max(2.8,Math.abs(p.z-b.z))
 const bank=clamp((b.x-p.x)*1.25/dist,-1.75,1.75),z=-d/Math.hypot(1,bank)
 return [Math.abs(z)*bank,z]
}
function pulse(s,i){
 const p=s.p[i],b=s.b,d=dir(i),q=p.charge;
 p.down=false;p.charge=0;
 if(p.cd>0||!reach(s,i))return;
 const [vx,vz]=direction(s,i);
 const speed=9.7+q*7+Math.min(s.flight*.17,2.5);
 b.vz=vz*speed;b.vx=vx*speed;
 b.spin=p.vx*.23;
 p.cd=.72+.18*q;p.pulse=s.t;event(s,'pulse',i,b.x,b.z,q);
}
export function tick(s,inputs,h=DT){
 if(s.win>=0)return;
 s.t+=h;
 const releasing=[];
 for(let i=0;i<2;i++){
  let p=s.p[i],a=inputs[i],d=dir(i);
  const blend=1-Math.exp(-14*h);
  p.vx+=(a.x*d*7.3-p.vx)*blend;p.vz+=(-a.z*d*3.2-p.vz)*blend;
  p.x=clamp(p.x+p.vx*h,-4.95,4.95);p.z=d*clamp(d*(p.z+p.vz*h),9.9,11.85);
  p.cd=Math.max(0,p.cd-h);
  if(a.down&&p.cd<=0){p.down=true;p.charge=Math.min(1,p.charge+h*1.53)}
  if(!a.down&&p.down)releasing.push(i);
 }
 const b=s.b;
 // A tied release in the overlap region goes to the receiving side.
 if(releasing.length===2&&reach(s,0)&&reach(s,1)){
  const receiver=s.b.vz>0?0:s.b.vz<0?1:s.serve,other=1-receiver;
  s.p[other].down=false;s.p[other].charge=0;s.p[other].cd=.23
  pulse(s,receiver)
 }else for(let i of releasing)pulse(s,i)
 if(s.count>0){
  s.count=Math.max(0,s.count-h);
  if(!s.count){b.vz=dir(s.serve)*5.25;b.vx=Math.sin(s.round*8.1)*2.9;event(s,'serve',s.serve,0,0)}
  return;
 }
 s.flight+=h;
 b.vx+=b.spin*h;b.spin*=Math.exp(-h*1.9);
 b.x+=b.vx*h;b.z+=b.vz*h;
 if(Math.abs(b.x)>=W-R&&b.vx*b.x>0){
  b.x=Math.sign(b.x)*(W-R);b.vx*=-1;b.spin*=-.65;event(s,'wall',-1,b.x,b.z);
 }
 if(Math.abs(b.z)>=END-R&&b.vz*b.z>0){
  if(Math.abs(b.x)<GOAL-R*.55){
   const i=b.z<0?0:1;
   s.score[i]++;event(s,'goal',i,b.x,b.z);
   if(s.score[i]===3){s.win=i;return}
   s.round++;s.serve=1-i;s.count=2.15;s.flight=0;
   Object.assign(b,{x:0,z:0,vx:0,vz:0,spin:0});
   for(const p of s.p){p.charge=0;p.cd=.4;p.down=false}
  }else{
   b.z=Math.sign(b.z)*(END-R);b.vz*=-1;b.vx=b.vx*.93-b.x*.19;
   event(s,'wall',-1,b.x,b.z);
  }
 }
}
// A practice partner with the same speed, cooldown, charge and reach as a player.
export function brain(s,i,level=0){
 let d=dir(i),p=s.p[i],b=s.b;
 let jitter=Math.sin(s.t*2.25+3*i)*(.95-level*.49);
 let tx=clamp(b.x*1.22+b.vx*(.28+level*.05)+jitter,-4.75,4.75);
 let own=b.z*d, incoming=b.vz*d>0;
 let ready=incoming&&own>-.45&&s.count<=0;
 let misread=Math.sin(s.flight*0.18+s.round*3.3+i*2+Math.floor(s.t*.35)*1.77)>(level?.91:.55);
 let threshold=misread?8.8:4.1-level*.94+jitter*.68;
 let release=ready&&own>threshold;
 return {x:clamp((tx-p.x)*1.3*d,-1,1),z:0,down:incoming&&!release};
}
