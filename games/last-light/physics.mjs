// Fixed 60 Hz simulation, independent of Three. Heading increases to the right.
// The state tracks the axle midpoint, velocity at the CG, and unwrapped progress.
export const DT = 1/60;
export const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
const {sin,cos,abs,hypot,atan2,sign,min,max,sqrt} = Math;
const four = () => [0,0,0,0];
const gravity = 9.81;
const cg = m => (m.frontLoad - 0.5)*m.wheelbase;
const inertia = m => m.mass*(m.length**2+m.width**2)/12;

export function spawn(road, model, s, l, speed=0) {
  const p=road.sample(s,l);
  return {model, s,l, x:p.x,z:p.z,y:p.y, heading:-p.yaw, rate:0,
    vx:speed*p.rz, vz:-speed*p.rx, speed, forward:speed, steer:0, brake:0, gas:0,
    pitch:0,roll:0,heave:0, spin:four(), travel:four(), load:four(), slip:four(),
    dirt:four(), turf:[null,null,null,null],
    ax:0,ay:0, fuel:100, tires:100, impact:0, damage:{front:0,rear:0,left:0,right:0}};
}
function locate(c,road) {
  const p=road.project(c.x,c.z,c.s);
  c.s=p.s; c.l=p.l; c.y=p.y;
  c.speed=hypot(c.vx,c.vz);
  c.forward=c.vx*sin(c.heading)-c.vz*cos(c.heading);
  return p;
}
function grip(c,road) {
  const wet = road.data.wet ? (c.model.wetGrip??.72) : 1;
  return c.model.grip*wet*(0.62+0.38*min(1,c.tires/83));
}

// Each wheel gets a slip angle, load and shared force budget for braking,
// driving and cornering. The only path information here is the ground itself.
export function stepCar(c,road,input) {
  const m=c.model, half=m.wheelbase/2, track=m.trackWidth, offset=cg(m);
  const p=road.sample(c.s,c.l), h=c.heading, sh=sin(h), ch=cos(h);
  const a=sh*p.rx-ch*p.rz, b=ch*p.rx+sh*p.rz; // heading relative to road
  const v=c.vx*sh-c.vz*ch, side=c.vx*ch+c.vz*sh;
  const mu=grip(c,road), g=gravity*cos(p.bank), d=c.damage;
  c.steer += clamp((clamp(input.steer,-0.53,0.53)-c.steer)*0.27,-0.045,0.045);
  c.gas=c.fuel>0 ? clamp(input.gas,0,1) : 0;
  c.brake=clamp(input.brake,0,1);
  c.impact=max(0,c.impact-DT*2.4);
  const power=1000*m.powerKW*(1-0.42*d.front)*(1-0.64*(d.engine||0));
  const push=min(m.mass*11.8,power/max(8,abs(v)))*c.gas*clamp((m.topSpeed-v)/6,0,1);
  const stop=m.mass*gravity*1.65*c.brake*clamp(v/0.6,-1,1);
  const front=clamp(m.frontLoad-c.ax*m.cgHeight/(m.wheelbase*g),0.2,0.8);
  const transfer=clamp(c.ay*m.cgHeight/(track*g),-0.47,0.47);
  let fx=0, fy=0, torque=0, rough=0, sliding=0;
  for(let i=0;i<4;i++){
    const f=i<2, r=i%2?1:-1, x=r*track/2, z=f?half:-half;
    const l=c.l+x*b+z*a, s=c.s+(z*b-x*a)/(1-p.k*c.l);
    const surface=road.surfaceAt(s,l);
    const dirt=surface==='grass'||surface==='gravel', curb=surface==='curb';
    const terrain=dirt?(m.looseGrip??.48):curb?0.84:1;
    rough+=dirt?0.25:0;
    const load=c.load[i]=m.mass*g*(f?front:1-front)*(0.5-r*transfer);
    // Contamination belongs to this tire. It builds over ~4 m on grass,
    // then scrubs off over 50 m of pavement. Waiting still doesn't clean it.
    const distance=c.speed*DT;
    c.dirt[i]=clamp(c.dirt[i]+distance*(dirt?0.25:-0.02),0,1);
    c.turf[i]=dirt?{s,l}:null;
    const flat=c.flat===i, missing=c.missing===i;
    const cap=mu*terrain*load*(1+((m.braking??1)-1)*c.brake)*(1-0.17*(r>0?d.right:d.left))*(dirt?1:1-0.19*c.dirt[i])
      *(missing?.08:flat?.42:1)*(1-.22*(d.suspension||0)-.12*(d.wing||0));
    const angle=f?c.steer+(d.right-d.left)*0.014:0;
    const cs=cos(angle),sn=sin(angle);
    const u=v-c.rate*x, w=side+c.rate*(z-offset);
    const along=u*cs+w*sn, across=w*cs-u*sn;
    // Regularize at walking speed to keep the lateral integration stable.
    const alpha=atan2(across,max(abs(along),4.5));
    const drive=push*(f?m.frontDrive:1-m.frontDrive)*0.5;
    const brake=stop*(f?0.64:0.36)*0.5;
    const long=clamp(drive-brake,-cap*0.96,cap*0.91);
    const peak=sqrt(max(0,cap*cap-long*long));
    const drop=1-(f?.20:m.rearFalloff??.20)*clamp((abs(alpha)-0.16)/0.36,0,1);
    const lateral=-peak*Math.tanh(alpha*(f?14:17.5))*drop;
    const longitudinal=long*cs-lateral*sn-load*(missing?.68:flat?.23:0)*clamp(along,-1,1), transverse=long*sn+lateral*cs;
    fx+=longitudinal; fy+=transverse;
    torque+=(z-offset)*transverse-x*longitudinal;
    const slip=c.slip[i]=clamp((abs(alpha)-0.06)*4,0,1);
    sliding+=slip*0.25;
    c.spin[i]+=DT*(along+(drive-long-brake)/m.mass*1.4)/m.wheelRadius;
    // The wheel follows the road, including a small curb ripple. Only the
    // unsprung movement belongs here. Chassis lean is applied separately.
    const bump=curb?0.012*(1+sin(s*6)):dirt?0.009*sin(s*4+x):0;
    const roadY=road.sample(s,l).y;
    const residual=roadY-p.y-(l-c.l)*Math.tan(p.bank)-(s-c.s)*p.grade;
    c.travel[i]+=0.48*(clamp(residual+bump,-0.045,0.045)-c.travel[i]);
  }
  fx-=m.mass*(0.17+rough*4.6+(c.fuel<=0?3:0))*clamp(v,-1,1)+power/(m.topSpeed**3)*v*abs(v);
  c.ax+=(fx/m.mass-c.ax)*0.19;
  c.ay+=(fy/m.mass-c.ay)*0.19;
  const slope=-gravity*p.grade, bank=-gravity*sin(p.bank);
  const ax=fx/m.mass+slope*b+bank*a, ay=fy/m.mass+bank*b-slope*a;
  c.vx+=DT*(ax*sh+ay*ch); c.vz+=DT*(-ax*ch+ay*sh);
  c.rate=clamp(c.rate+DT*torque/inertia(m),-4,4);
  if(!c.gas && hypot(c.vx,c.vz)<0.14 && abs(c.rate)<0.12) c.vx=c.vz=c.rate=0;
  c.heading+=c.rate*DT;
  c.x+=DT*c.vx+offset*(sh-sin(c.heading));
  c.z+=DT*c.vz+offset*(cos(c.heading)-ch);
  c.pitch+=0.12*(clamp(-c.ax*m.cgHeight*0.005,-0.038,0.043)-c.pitch);
  c.roll+=0.12*(clamp(-c.ay*m.cgHeight*0.006,-0.055,0.055)-c.roll);
  c.heave+=0.15*(c.travel.reduce((s,h)=>s+h,0)*0.25-0.003*c.speed/60-c.heave);
  const ds=DT*hypot(c.vx,c.vz);
  c.fuel=max(0,c.fuel-ds*(0.012+0.013*c.gas)*(m.mass/1380)**0.23);
  c.tires=max(0,c.tires-ds*(0.0105+0.045*sliding+0.022*c.brake+0.004*rough));
  walls(c,road,locate(c,road));
}

// Resolve an impulse at the contact point, including its yaw moment. The
// same lever arm identifies the struck end/side in local coordinates.
function contact(c,nx,nz,px,pz) {
  const m=c.model, sh=sin(c.heading), ch=cos(c.heading);
  const x=px-c.x, z=pz-c.z, right=ch*x+sh*z, forward=sh*x-ch*z;
  const arm=(forward-cg(m))*(ch*nx+sh*nz)-right*(sh*nx-ch*nz);
  const part=abs(forward/m.length)>abs(right/m.width)?(forward>0?'front':'rear'):(right>0?'right':'left');
  return {inv:1/m.mass+arm*arm/inertia(m), velocity:c.vx*nx+c.vz*nz+c.rate*arm,
    apply(j){
      c.vx+=nx*j/m.mass; c.vz+=nz*j/m.mass; c.rate+=arm*j/inertia(m);
      const loss=clamp((j/m.mass-0.9)*0.036,0,1);
      if(loss>0)c.hitAxle=forward<0?'rear':'front';
      c.impact=max(c.impact,loss);
      c.damage[part]=min(1,c.damage[part]+loss);
    }};
}
function walls(c,road,p) {
  const m=c.model, a=sin(c.heading+p.yaw), b=cos(c.heading+p.yaw);
  const side=abs(b)*m.width/2+abs(a)*m.length/2;
  const fore=abs(a)*m.width/2+abs(b)*m.length/2;
  const limits=road.bounds(c.s);
  let left=limits.left,right=limits.right;
  const [start,end]=road.data.walls.divider;
  const phase=road.phase(c.s), dl=c.l-start[1];
  let nx=0,nz=0,depth=0;
  if(phase+fore>start[0] && phase-fore<end[0] && abs(dl)<side+0.12){
    const ds=min(phase+fore-start[0],end[0]-phase+fore);
    if(ds<side+0.12-abs(dl)){
      depth=ds; nx=sign(phase)*p.rz; nz=-sign(phase)*p.rx;
    }else if(dl>=0) left=start[1]+0.12;
    else right=start[1]-0.12;
  }
  if(c.l-side<left || c.l+side>right){
    const dir=c.l-side<left?1:-1;
    depth=dir>0?left-c.l+side:c.l+side-right;
    nx=dir*p.rx; nz=dir*p.rz;
  }
  if(depth<=0) return;
  // Use the body's support distance, not penetration, for the turning moment.
  const radius=abs(nx*p.rx+nz*p.rz)>0.5?side:fore;
  const edge=contact(c,nx,nz,c.x-nx*radius,c.z-nz*radius);
  if(edge.velocity<0){
    edge.apply(-1.17*edge.velocity/edge.inv);
    c.vx*=0.96; c.vz*=0.96;
  }
  c.x+=nx*depth; c.z+=nz*depth;
  locate(c,road);
}

// Separating axes for two oriented rectangles. The vertical guard keeps the
// bridge decks independent even where the two XZ positions coincide.
export function collide(a,b,road) {
  const dx=b.x-a.x,dz=b.z-a.z;
  if(abs(a.y-b.y)>2.2 || dx*dx+dz*dz>36) return false;
  const axes=[];
  for(const c of [a,b]){
    const margin=c.pit?.14:0;
    axes.push([cos(c.heading),sin(c.heading),c.model.width/2+margin],
      [sin(c.heading),-cos(c.heading),c.model.length/2+margin]);
  }
  let depth=Infinity,nx,nz,ra;
  for(const [x,z] of axes){
    const r=axes.map(([u,v,len])=>abs(u*x+v*z)*len);
    const gap=x*dx+z*dz, overlap=r[0]+r[1]+r[2]+r[3]-abs(gap);
    if(overlap<=0) return false;
    if(overlap<depth){depth=overlap; nx=x*(sign(gap)||1); nz=z*(sign(gap)||1); ra=r[0]+r[1]}
  }
  const px=a.x+nx*(ra-depth/2),pz=a.z+nz*(ra-depth/2);
  // A car under automatic pit control follows a fixed path. Cars still
  // racing can hit it on the shared approach, but cannot push it off path.
  const ca=contact(a,-nx,-nz,px,pz),cb=contact(b,nx,nz,px,pz);
  const inv=(a.pit?0:ca.inv)+(b.pit?0:cb.inv);
  if(!inv)return false;
  const impulse=max(0,-1.19*(ca.velocity+cb.velocity)/inv);
  if(!a.pit)ca.apply(impulse);
  if(!b.pit)cb.apply(impulse);
  const t=a.pit?0:b.pit?1:b.model.mass/(a.model.mass+b.model.mass);
  a.x-=nx*depth*t; a.z-=nz*depth*t;
  b.x+=nx*depth*(1-t); b.z+=nz*depth*(1-t);
  if(!a.pit)locate(a,road);
  if(!b.pit)locate(b,road);
  return true;
}

// Preview a target point and braking distance. Both assistance and NPCs use
// ordinary steering and pedals. Neither can set pose, velocity or lap count.
export function pilot(c,road,lane=0,pace=c.model.id==='muscle'?0.76:0.815) {
  const v=c.speed, ahead=6+v*0.43;
  const goal=road.sample(c.s+ahead,lane), sh=sin(c.heading), ch=cos(c.heading);
  const x=(goal.x-c.x)*ch+(goal.z-c.z)*sh;
  const k=2*x/(ahead*ahead);
  const steer=clamp(k*(c.model.wheelbase+0.00065*v*v)-0.08*(c.rate-v*k),-0.48,0.48);
  const g=gravity*grip(c,road);
  let speed=c.model.topSpeed;
  for(let ds=0;ds<=180;ds+=9){
    const p=road.sample(c.s+ds);
    const limit=(g-sign(p.k)*gravity*sin(p.bank))*pace**2;
    speed=min(speed,sqrt(limit/max(0.0001,abs(p.k))+max(0,ds-9)*g*1.15*(c.model.braking??1)));
  }
  const throttle=clamp(1.04-1.5*abs(c.ay)/g-2*max(c.slip[2],c.slip[3]),0.08,1);
  return {steer,gas:clamp((speed-v)*0.65,0,throttle),brake:clamp((v-speed)*0.36,0,1)};
}
