// The renderer owns the sky, rain, lights and spray. All distances in metres.
// During development the wet preset is accessible only with ?test&weather=rain.
import {clamp} from './physics.mjs';
export function conditions(road,wet){
  road.data.wet=!!wet;
  return wet?{wet:true,rain:.83,night:true,visibility:168}:{wet:false,rain:0,night:false,visibility:1100};
}

export function weatherFrame(road,sky,w,me){
  const eye=w.cars[me],bridge=road.data.bridge;
  const cover=bridge?clamp((22-Math.abs(road.phase(eye.s-bridge.lower)))/6,0,1):0;
  const spray=[];
  let mist=0;
  if(sky.wet)for(const c of w.cars){
    if(c.tow||w.finish[c.i])continue;
    const strength=clamp((c.speed-6)/40,0,1)*sky.rain*(1-c.turf.filter(Boolean).length/4);
    if(!strength)continue;
    spray.push({owner:c.i??w.cars.indexOf(c),s:c.s-c.model.wheelbase/2,l:c.l,strength,speed:c.speed});
    const gap=road.phase(c.s-eye.s);
    if(gap>0&&gap<42)mist=Math.max(mist,strength*(1-gap/42)*clamp(1-Math.abs(c.l-eye.l)/3,0,1));
  }
  return {...sky,visibility:sky.visibility*(1-.62*mist),mist,spray,time:w.time,cover,
    cameraRain:sky.rain*(1-cover),head:sky.night?3:.5,tail:sky.night?1.5:.5};
}
