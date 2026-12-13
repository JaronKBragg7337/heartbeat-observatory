// Synthetic six-cylinder exhaust, driveline whine, tire scrub and wind.
const shifts=[15,25,36,49,64];
export function dash(speed,gas) {
  let i=0;
  while(speed>shifts[i]) i++;
  const rpm=Math.max(920+gas*1700, speed*7300/(shifts[i]||82));
  return {rpm,gear:speed<0.25 && !gas?'N':i+1};
}

export function createMotor(){
  const ctx=new AudioContext(), main=ctx.createGain();
  main.gain.value=0; main.connect(ctx.destination);
  const gain=()=>{const g=ctx.createGain();g.gain.value=0;g.connect(main);return g};
  const tone=(type)=>{
    const osc=ctx.createOscillator(), amp=gain();
    osc.type=type; osc.connect(amp); osc.start();
    return [osc,amp];
  };
  const bass=tone('triangle'),motor=tone('triangle'),whine=tone('sine');
  const noise=ctx.createBufferSource();
  noise.buffer=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);
  const data=noise.buffer.getChannelData(0);
  for(let i=0;i<data.length;i++) data[i]=2*Math.random()-1;
  noise.loop=true; noise.start();
  function filtered(hz,q){
    const band=ctx.createBiquadFilter(),out=gain();
    band.type='bandpass'; band.frequency.value=hz; band.Q.value=q;
    noise.connect(band); band.connect(out);
    return out.gain;
  }
  const tire=filtered(1400,6), wind=filtered(510,0.8), hit=filtered(130,0.55);
  const set=(p,v)=>p.setTargetAtTime(v,ctx.currentTime,0.04);
  return {
    unlock:()=>ctx.resume(),
    mute:()=>set(main.gain,0),
    update(c,rpm){
      set(main.gain,0.62);
      const rev=rpm/60;
      for(const [[o,a],mult,vol] of [[bass,1.5,0.19],[motor,3,0.12],[whine,6.01,0.027]]){
        set(o.frequency,rev*mult);
        set(a.gain,vol*(0.32+c.gas));
      }
      set(tire,Math.min(1,c.speed/12)*Math.max(...c.slip)*0.65);
      set(wind,Math.min(0.18,c.speed*c.speed/21000));
      set(hit,c.impact*1.4);
    }
  };
}
