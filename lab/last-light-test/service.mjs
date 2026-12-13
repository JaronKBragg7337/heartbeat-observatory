// One service schedule for the simulation, renderer and remote seats. Seconds.
// Clock starts at rest, so an arriving client can seek straight to any pose.
const approach=.65, leave=.6, tires=2.9;
const unit=x=>Math.min(1,Math.max(0,x));
const smooth=x=>unit(x)**2*(3-2*unit(x));
export function schedule(c){
  const d=c.damage, all=c.plan===0;
  const fuel=all||c.plan===1?Math.max(1,(100-c.fuel)*.052):0;
  const wheels=all||c.plan===2?tires:0;
  const damage=Object.values(d).reduce((n,v)=>n+v,0)*1.45+
    (c.missing!==null?4:c.flat!==null?1:0);
  const repair=all?damage:c.plan===3?Math.max(1,damage):0;
  const startFix=approach+Math.max(fuel,wheels);
  const wheel=c.missing??c.flat;
  const end=wheel!=null?'wheel':d.rear+d.wing>d.front+d.engine+d.radiator?'rear':'front';
  return {fuel,wheels,repair,startFix,initial:c.fuel,wheel,end,duration:startFix+repair+leave};
}
export function advanceService(c){
  const j=c.job,t=c.duration-c.service;
  if(j.fuel)c.fuel=j.initial+(100-j.initial)*unit((t-approach)/j.fuel);
  if(j.wheels&&t>=approach+2.45){
    c.tires=100;c.flat=null;c.dirt.fill(0);
  }
}
// x is driver-right. s is forward relative to the middle of this box.
// Hand targets are fixed in box space and do not follow the moving feet.
export function crewAt(c,side){
  if(c.pit!=='service'||!c.job)return [];
  const j=c.job, clock=c.duration-c.service, roles=[],m=c.model;
  const axle=m.wheelbase*.5, half=m.length*.5, shoulder=m.width*.5;
  function task(id,job,start,end,x,s,target,fromX,fromS){
    const arrival=start-approach, gone=end+leave;
    if(clock<arrival||clock>=gone)return;
    const t=clock-start;
    const phase=t<0?'walkIn':clock>=end?'walkOut':'work';
    const reach=Math.min(smooth((clock-arrival)/approach),smooth((gone-clock)/leave));
    let action=phase,actionTime=phase==='walkIn'?clock-arrival:clock-end;
    if(phase==='work'){
      const keyframes=job==='tire'?[[0,'kneel'],[.45,'loosen'],[1,'remove'],[1.55,'fit'],[2.05,'tighten'],[2.45,'rise']]
        :job==='fuel'?[[0,'connect'],[.25,'fill'],[end-start-.25,'disconnect']]
        :[[0,'reach'],[(end-start)*.25,'repair'],[(end-start)*.85,'release']];
      for(const [at,name] of keyframes)if(t>=at){action=name;actionTime=t-at}
    }
    roles.push({id,job,phase,action,actionTime,clock,start,end,reach,target,
      x:fromX+(x-fromX)*reach,s:fromS+(s-fromS)*reach,yaw:Math.atan2(x-target.x,target.s-s)});
  }
  const wheelPoint=i=>({x:(i%2?1:-1)*(m.trackWidth+m.tireWidth)/2,s:i<2?axle:-axle,y:m.wheelRadius});
  if(j.wheels)for(let i=0;i<4;i++){
    const dir=i%2?1:-1,p=wheelPoint(i);
    task(['fl','fr','rl','rr'][i],'tire',approach,approach+j.wheels,dir*(shoulder+.49),p.s,p,
      dir*(shoulder+.9),Math.sign(p.s)*(half+.35));
  }
  if(j.fuel){
    const s=-Math.min(half-.16,axle+.83);
    task('filler','fuel',approach,approach+j.fuel,side*(shoulder+.53),s-.22,
      {x:side*shoulder,s,y:m.height*.69},side*(shoulder+1.3),s-1);
  }
  if(j.repair){
    const dir=j.end==='rear'?-1:1;
    if(j.wheel!=null){
      const p=wheelPoint(j.wheel),sign=Math.sign(p.x);
      // Reuse the corner mechanic on a full stop instead of doubling up.
      const existing=roles.find(r=>r.id===['fl','fr','rl','rr'][j.wheel]);
      if(!existing||clock>=j.startFix){
        if(existing)roles.splice(roles.indexOf(existing),1);
        task('fix','repair',j.startFix,j.startFix+j.repair,sign*(shoulder+.49),p.s,p,
          sign*(shoulder+.9),Math.sign(p.s)*(half+.35));
      }
    }else task('fix','repair',j.startFix,j.startFix+j.repair,0,dir*(half+.52),
      {x:0,s:dir*half,y:m.height*.48},side*1.1,dir*(half+.9));
  }
  return roles;
}
