import {spawn, stepCar, pilot, collide, DT, clamp} from './physics.mjs';

// A standing-start sprint. Control values are normalized, including touch.
export function start(road, model, solo=false) {
  const grid=road.data.grid;
  const cars=[spawn(road,model,...grid[solo?0:2])];
  if(!solo) cars.push(spawn(road,model,...grid[1]));
  return {cars,time:0,finish:[],lane:grid[0][1],assist:true,recoveries:0};
}

export function recover(w,road,i=0) {
  const c=w.cars[i];
  if(w.finish[i]) return;
  const lane=w.cars.some(b=>b!==c && Math.abs(road.phase(b.s-c.s))<8 && b.l<0)?3:-3;
  const fresh=spawn(road,c.model,c.s,lane);
  for(const field of ['damage','fuel','tires','dirt']) fresh[field]=c[field];
  w.cars[i]=fresh;
  if(i===0){ w.lane=lane; w.recoveries++ }
}

export function advance(w,road,input) {
  if(w.finish[0]) return;
  const [c,rival]=w.cars;
  const brake=input.brake, gas=brake?0:input.gas;
  const old=w.cars.map(b=>b.s);
  if(w.assist) {
    const edge=input.steer*w.lane>5.6;
    w.lane=clamp(w.lane+input.steer*DT*Math.min(edge?1.75:7,c.speed*0.42),-8.25,8.25);
    const u=pilot(c,road,w.lane,0.849);
    stepCar(c,road,{steer:u.steer,gas:gas*u.gas,brake:Math.max(brake,u.brake)});
  }else{
    const lock=0.035+0.43/(1+c.speed*c.speed/95);
    stepCar(c,road,{steer:input.steer*lock,gas,brake});
    w.lane=clamp(c.l,-5,5);
  }
  if(rival){
    const gap=c.s-rival.s;
    let line=2.25-Math.min(1,Math.abs(road.sample(rival.s+22).k)*100)*0.85;
    if(gap>-6 && gap<28 && Math.abs(c.l-line)<2.7)
      line=clamp(c.l+(c.l>1?-3.4:3.4),-5,5);
    const u=pilot(rival,road,line,0.856);
    if(gap>0 && gap<9 && Math.abs(rival.l-c.l)<2.4 && rival.speed>c.speed){
      u.gas=0; u.brake=0.72;
    }
    stepCar(rival,road,u);
    if(!w.finish[1]) collide(c,rival,road);
    rival.stuck=rival.forward<2 && w.time>2?(rival.stuck||0)+DT:0;
    if(rival.stuck>2) recover(w,road,1);
  }
  w.cars.forEach((b,i)=>{
    if(!w.finish[i] && old[i]<road.length && b.s>=road.length)
      w.finish[i]=w.time+DT*(road.length-old[i])/(b.s-old[i]);
  });
  w.time+=DT;
}
export function position(w) {
  if(w.cars.length===1) return 1;
  if(w.finish[1]) return w.finish[0] && w.finish[0]<w.finish[1]?1:2;
  return w.finish[0] || w.cars[0].s>w.cars[1].s?1:2;
}
