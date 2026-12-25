// A rigid, axisymmetric container over a deformable height field. Units are SI.
// Contact is an impulse approximation; the granular bed is a plastic Winkler
// foundation, not a discrete-grain simulation. Its material constants live in
// physics-library.js. Water contributes mass, while the fluid solver handles
// the moving wall separately.
import { m4, v3 } from './mesh.js';

const add = v3.add, sub = v3.sub, mul = v3.scale, cross = v3.cross, dot = v3.dot;
const unit = v3.norm;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

function quaternionFromMatrix(m) {
  const tr = m[0] + m[5] + m[10];
  let x, y, z, w;
  if (tr > 0) { const s = Math.sqrt(tr + 1) * 2; w = s / 4; x = (m[6] - m[9]) / s; y = (m[8] - m[2]) / s; z = (m[1] - m[4]) / s; }
  else if (m[0] > m[5] && m[0] > m[10]) { const s = Math.sqrt(1 + m[0] - m[5] - m[10]) * 2; w = (m[6] - m[9]) / s; x = s / 4; y = (m[4] + m[1]) / s; z = (m[8] + m[2]) / s; }
  else if (m[5] > m[10]) { const s = Math.sqrt(1 + m[5] - m[0] - m[10]) * 2; w = (m[8] - m[2]) / s; x = (m[4] + m[1]) / s; y = s / 4; z = (m[9] + m[6]) / s; }
  else { const s = Math.sqrt(1 + m[10] - m[0] - m[5]) * 2; w = (m[1] - m[4]) / s; x = (m[8] + m[2]) / s; y = (m[9] + m[6]) / s; z = s / 4; }
  return [x, y, z, w];
}
function rotation(q) {
  const [x, y, z, w] = q;
  return [1 - 2 * (y*y + z*z), 2 * (x*y + z*w), 2 * (x*z - y*w), 0,
    2 * (x*y - z*w), 1 - 2 * (x*x + z*z), 2 * (y*z + x*w), 0,
    2 * (x*z + y*w), 2 * (y*z - x*w), 1 - 2 * (x*x + y*y), 0, 0, 0, 0, 1];
}
function integrateQ(q, w, dt) {
  const [x, y, z, a] = q, [wx, wy, wz] = w, h = dt * 0.5;
  const p = [x + h*(wx*a + wy*z - wz*y), y + h*(-wx*z + wy*a + wz*x), z + h*(wx*y - wy*x + wz*a), a - h*(wx*x + wy*y + wz*z)];
  const n = Math.hypot(...p); return p.map((v) => v / n);
}

// A conservative height field: plastic compression removes a volume of sand;
// the same volume is distributed in a narrow annulus around the footprint.
export class SandBed {
  constructor({ origin, size, res, ground, material }) {
    Object.assign(this, { origin, size, res, ground, material });
    this.cell = size / res; this.height = new Float32Array(res * res);
    this.revision = 0; this.removedM3 = 0; this.rimM3 = 0;
  }
  sample(x, z) {
    const fx = (x - this.origin[0]) / this.cell - 0.5, fz = (z - this.origin[1]) / this.cell - 0.5;
    if (fx < 0 || fz < 0 || fx >= this.res - 1 || fz >= this.res - 1) return 0;
    const ix = Math.floor(fx), iz = Math.floor(fz), tx = fx - ix, tz = fz - iz, n = this.res, h = this.height;
    return (h[ix+n*iz]*(1-tx)+h[ix+1+n*iz]*tx)*(1-tz) + (h[ix+n*(iz+1)]*(1-tx)+h[ix+1+n*(iz+1)]*tx)*tz;
  }
  groundHeight(x, z) { return this.ground(x, z) + this.sample(x, z); }
  stamp({ a, b, width, depth }) {
    if (!(depth > 0) || !(width > 0)) return false;
    const r = width, rimWidth = Math.max(0.035, r * 4), reach = r + rimWidth;
    const x0 = Math.max(0, Math.floor((Math.min(a[0], b[0])-reach-this.origin[0])/this.cell));
    const x1 = Math.min(this.res-1, Math.ceil((Math.max(a[0], b[0])+reach-this.origin[0])/this.cell));
    const z0 = Math.max(0, Math.floor((Math.min(a[1], b[1])-reach-this.origin[1])/this.cell));
    const z1 = Math.min(this.res-1, Math.ceil((Math.max(a[1], b[1])+reach-this.origin[1])/this.cell));
    const dx = b[0]-a[0], dz = b[1]-a[1], len2 = dx*dx+dz*dz;
    let removed = 0; const ring = [];
    for (let z=z0; z<=z1; z++) for (let x=x0; x<=x1; x++) {
      const px=this.origin[0]+(x+0.5)*this.cell, pz=this.origin[1]+(z+0.5)*this.cell;
      const t = len2 > 1e-12 ? clamp(((px-a[0])*dx+(pz-a[1])*dz)/len2, 0, 1) : 0;
      const d = Math.hypot(px-(a[0]+t*dx), pz-(a[1]+t*dz)), i=x+z*this.res;
      if (d < r) {
        const target = -depth * Math.sqrt(Math.max(0, 1-(d/r)**2));
        if (target < this.height[i]) { removed += this.height[i]-target; this.height[i]=target; }
      } else if (d < reach) { const w = Math.sin(Math.PI*(d-r)/rimWidth); if (w > 0) ring.push([i,w]); }
    }
    if (removed <= 1e-12 || !ring.length) return false;
    // A broad, shallow rim prevents repeated contacts from building a vertical wall.
    // Unplaced volume, if the map is too small, goes into the available ring rather
    // than silently disappearing; the resulting tall rim is exposed in stats.
    this.rimLimit=Math.max(this.rimLimit || 0,depth*0.22);
    let left=removed, active=ring;
    for(let pass=0;pass<12 && left>1e-10 && active.length;pass++) {
      const weight=active.reduce((s,c)=>s+c[1],0), next=[]; let placed=0;
      for(const [i,w] of active) {
        const cap=Math.max(0,this.rimLimit-this.height[i]), add=Math.min(cap,left*w/weight);
        this.height[i]+=add; placed+=add;
        if(cap-add>1e-10) next.push([i,w]);
      }
      left-=placed; active=next;
    }
    if(left>1e-10) { const share=left/ring.length; for(const [i] of ring) this.height[i]+=share; }
    const volume = removed*this.cell*this.cell;
    this.removedM3 += volume; this.rimM3 += volume; this.revision++;
    return true;
  }
  stats() {
    let lo=0, hi=0, sum=0;
    for (const h of this.height) { lo=Math.min(lo,h); hi=Math.max(hi,h); sum+=h; }
    return { maxDentM: Math.max(0,-lo), maxRimM: hi, displacedM3: this.removedM3, rimM3: this.rimM3, netVolumeM3: sum*this.cell*this.cell };
  }
}

export class RigidBottle {
  constructor({ container, event, bed, waterMass, emptyMass, waterLocalCenter = null, onEvent = () => {} }) {
    this.container=container; this.event=event; this.bed=bed; this.onEvent=onEvent;
    this.emptyMass=emptyMass ?? 0.023; this.waterMass=Math.max(0,waterMass);
    const H=container.height, R=container.radius;
    const wc=waterLocalCenter || [0,H*0.36,0];
    this.centerLocal=mul(add(mul([0,H*0.5,0],this.emptyMass),mul(wc,this.waterMass)),1/(this.emptyMass+this.waterMass));
    this.mass=this.emptyMass+this.waterMass;
    this.q=quaternionFromMatrix(container.matrix);
    this.position=m4.xformPoint(container.matrix,this.centerLocal);
    this.velocity=(event.speed || [0,0,0]).slice();
    this.omega=(event.spin || [0,0,0]).slice();
    this.initialSpeed=Math.hypot(...this.velocity); this.peakSpeed=this.initialSpeed;
    this.impact=null; this.impacts=[]; this.elapsed=0; this.lastStamp=-1; this.lastImpact=-1;
    this.impactDepth=0; this.latestContact=null; this.contactArea=0; this.pressurePa=0;
    this.profile=container.profileOuter.filter((_,i)=>i%8===0).concat(container.profileOuter.slice(0,6),container.profileOuter.slice(-2));
    this.updateInertia();
    this.onEvent({t:0,id:'BOTTLE',e:event.kind === 'knock' ? 'placed' : 'released',p:this.position.slice(),v:this.velocity.slice(),spin:this.omega.slice(),cause:event.kind});
    if (event.kind === 'knock') this.onEvent({t:0,id:'BOTTLE',e:'knocked',p:this.position.slice(),v:this.velocity.slice(),spin:this.omega.slice()});
  }
  setWaterMass(m) { this.waterMass=Math.max(0,m); this.mass=this.emptyMass+this.waterMass; this.updateInertia(); }
  updateInertia() {
    const R=this.container.radius, H=this.container.height, m=this.mass;
    this.inertia=[m*(3*R*R+H*H)/12, m*R*R/2, m*(3*R*R+H*H)/12];
  }
  matrix() {
    const M=rotation(this.q), c=m4.xformDir(M,this.centerLocal);
    M[12]=this.position[0]-c[0]; M[13]=this.position[1]-c[1]; M[14]=this.position[2]-c[2]; return M;
  }
  invInertia(v) {
    const M=rotation(this.q), local=[dot([M[0],M[1],M[2]],v),dot([M[4],M[5],M[6]],v),dot([M[8],M[9],M[10]],v)];
    return m4.xformDir(M,local.map((x,i)=>x/this.inertia[i]));
  }
  velocityAt(p) { return add(this.velocity,cross(this.omega,sub(p,this.position))); }
  applyImpulse(p,j) { this.velocity=add(this.velocity,mul(j,1/this.mass)); this.omega=add(this.omega,this.invInertia(cross(sub(p,this.position),j))); }
  contacts() {
    const M=this.matrix(), out=[];
    for (const [r,y] of this.profile) for (let k=0;k<8;k++) {
      const a=k*Math.PI/4, p=m4.xformPoint(M,[r*Math.cos(a),y,r*Math.sin(a)]);
      const gap=p[1]-this.bed.groundHeight(p[0],p[2]);
      if (gap<0.001) out.push({p,gap});
    }
    return out.sort((a,b)=>a.gap-b.gap);
  }
  footprint(depth, contact) {
    const M=this.matrix(), axis=[M[4],M[5],M[6]], R=this.container.radius;
    const side=Math.abs(axis[1])<0.45;
    if (!side) return {a:[contact[0],contact[2]],b:[contact[0],contact[2]],width:R,area:Math.PI*R*R};
    const base=m4.xformPoint(M,[0,0.012,0]), end=m4.xformPoint(M,[0,this.container.bodyTop-0.004,0]);
    const width=Math.max(this.bed.cell*1.5,Math.sqrt(Math.max(0,2*R*depth-depth*depth)));
    const len=Math.hypot(end[0]-base[0],end[2]-base[2]);
    return {a:[base[0],base[2]],b:[end[0],end[2]],width,area:2*width*len+Math.PI*width*width};
  }
  compression(impactSpeed, contact) {
    const mat=this.bed.material, k=mat.bearingStiffness;
    if (!Number.isFinite(k) || k<=0) return {depth:0, area:this.footprint(0.001,contact).area};
    // Solve the pressure foundation with the footprint recomputed at each trial depth.
    const maxDepth=Math.min(this.container.radius*0.8,mat.activeDepth*0.8);
    let lo=0,hi=maxDepth;
    for(let i=0;i<30;i++) { const d=(lo+hi)/2, A=this.footprint(d,contact).area; if(k*d*A<this.mass*9.81) lo=d; else hi=d; }
    const staticDepth=hi;
    const energy=0.5*this.mass*impactSpeed*impactSpeed*(mat.compactionEnergyFraction || 0);
    lo=staticDepth; hi=maxDepth;
    for(let i=0;i<30;i++) { const d=(lo+hi)/2, A=this.footprint(d,contact).area; if(0.5*k*A*(d*d-staticDepth*staticDepth)<energy) lo=d; else hi=d; }
    return {depth:energy>0?hi:staticDepth,area:this.footprint(energy>0?hi:staticDepth,contact).area,staticDepth};
  }
  step(dt) {
    this.elapsed+=dt; this.velocity[1]-=9.81*dt;
    this.position=add(this.position,mul(this.velocity,dt)); this.q=integrateQ(this.q,this.omega,dt);
    const preImpactLinear=Math.hypot(...this.velocity);
    let maxImpact=0, hit=null; this.latestContact=null;
    for(let it=0;it<5;it++) {
      const cs=this.contacts(); if(!cs.length) break;
      const c=cs[0], n=[0,1,0], r=sub(c.p,this.position), vc=this.velocityAt(c.p), vn=dot(vc,n);
      if(c.gap<0) this.position[1]-=c.gap;
      if(vn<0) {
        const denom=1/this.mass+dot(cross(this.invInertia(cross(r,n)),r),n);
        const e=vn < -0.2 ? (this.bed.material.restitution ?? 0.05) : 0;
        const j=-(1+e)*vn/Math.max(denom,1e-9);
        this.applyImpulse(c.p,mul(n,j));
        const vt=this.velocityAt(c.p), tangent=[vt[0],0,vt[2]], speed=Math.hypot(...tangent);
        if(speed>1e-8) {
          const t=mul(tangent,1/speed), td=1/this.mass+dot(cross(this.invInertia(cross(r,t)),r),t);
          this.applyImpulse(c.p,mul(t,-Math.min(speed/Math.max(td,1e-9),j*(this.bed.material.bodyFriction ?? 0.5))));
        }
        if(-vn>maxImpact) {maxImpact=-vn;hit=c.p.slice();}
      }
      this.latestContact=c.p.slice();
    }
    this.peakSpeed=Math.max(this.peakSpeed,Math.hypot(...this.velocity));
    if(hit && maxImpact>0.2 && this.elapsed-this.lastImpact>0.06) {
      const comp=this.compression(maxImpact,hit); this.impactDepth=Math.max(this.impactDepth,comp.depth);
      const up=this.matrix()[5];
      const kind=this.event.kind==='knock' && Math.abs(up)>0.65 ? 'support_contact' : 'impact';
      const ev={t:this.elapsed,id:'BOTTLE',e:kind,p:hit,speed_m_s:maxImpact,linear_speed_m_s:preImpactLinear,mass_kg:this.mass,depth_m:comp.depth};
      if(kind==='impact') {if(!this.impact) this.impact=ev; this.impacts.push(ev);}
      this.onEvent(ev); this.lastImpact=this.elapsed;
    }
    if(this.latestContact && this.elapsed-this.lastStamp>=0.04) {
      const c=this.compression(0,this.latestContact), d=Math.max(c.depth,this.impactDepth);
      const fp=this.footprint(d,this.latestContact); this.contactArea=fp.area; this.pressurePa=this.mass*9.81/Math.max(fp.area,1e-9);
      this.bed.stamp({...fp,depth:d}); this.lastStamp=this.elapsed;
      this.impactDepth=0;
    }
  }
  stats() { return {kind:this.event.kind,initialSpeedMps:this.initialSpeed,peakSpeedMps:this.peakSpeed,impact:this.impact,impacts:this.impacts,
    finalPosition:this.position.slice(),finalSpeedMps:Math.hypot(...this.velocity),finalSpinRadS:this.omega.slice(),massKg:this.mass,waterMassKg:this.waterMass,
    contactAreaM2:this.contactArea,pressurePa:this.pressurePa,supportGapM:this.contacts()[0]?.gap ?? null,bed:this.bed.stats()}; }
}
