// Fixed seat rows avoid sending the same keys and coupe spec eight times.
const fields='s l heading rate speed forward steer brake gas pitch roll heave spin travel slip dirt turf fuel tires impact damage temp flat missing parts plan service pit stops tow recoveries duration lane entry pitStart ax ay cool stuck hitAxle job vx vz'.split(' ');
export function encode(w,seats){
  const cars=w.cars.map(c=>fields.map(k=>c[k]));
  return JSON.stringify({time:w.time,laps:w.laps,cars,finish:w.finish,debris:w.debris,
    crew:w.crew,events:w.events,serial:w.serial,seats},(_,v)=>typeof v==='number'?Math.round(v*10000)/10000:v);
}
export function decode(packet,base,road){
  const cars=packet.cars.map((row,i)=>{
    const c={...base.cars[i]};
    fields.forEach((key,j)=>c[key]=row[j]);
    const p=road.sample(c.s,c.l);
    Object.assign(c,{x:p.x,y:p.y,z:p.z});
    return c;
  });
  return {...packet,cars};
}
