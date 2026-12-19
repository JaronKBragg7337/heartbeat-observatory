// Dev companion. Map coordinates are (x,y,h), Three coordinates (x,h,-y).
// No input, inventory, simulation or collision ownership belongs to him.
const {sin,cos,PI,hypot,atan2}=Math;
const distance=(a,b)=>hypot(b.x-a.x,b.y-a.y);
const wrap=a=>atan2(sin(a),cos(a));
const passage=n=>/door|^gate$|^stair$|^nstair|^g(up|down|pass)$|^(pantry|buttery|larder|barn|cell|ch|gu|g|k)d$/.test(n);

// The leader's footsteps give a way back through corners and narrow stairs.
// Side positions are preferred wherever there is room for the pair.
export function clerkTrail({K,cam,regionAt,regH,blocked}) {
  const path=[],here={x:0,y:0,h:0,yaw:0,pitch:0};
  let last=null,target=null,clock=0,side=1;
  function floor(x,y,h) {
    const region=regionAt(x,y,h,0,.34);
    if(!region)return null;
    const height=regH(region,x,y);
    if(blocked(x,y,.235,height))return null;
    return {x,y,h:height,n:region.n};
  }
  function clear(a,b) {
    const steps=Math.max(1,Math.ceil(distance(a,b)/.18));
    let p=a;
    for(let i=1;i<=steps;i++) {
      p=floor(a.x+(b.x-a.x)*i/steps,a.y+(b.y-a.y)*i/steps,p.h);
      if(!p)return false;
    }
    return Math.abs(p.h-b.h)<.22;
  }
  function destination(leader,initial) {
    const heading=K.yaw-PI,c=cos(heading),s=sin(heading);
    const offsets=K.mode==='sit'?[[1.85,.65],[-1.85,.65],[1.65,1.1]]:
      [[1.22,-1.44],[-1.22,-1.44],[1.72,-.65],[-1.72,-.65],[.58,-1.76],[-.58,-1.76],[0,-1.94],[1.18,1.2],[-1.18,1.2],[0,1.82]];
    if(!initial) {
      // When the king doubles back let him pass rather than crossing in front.
      const dx=here.x-leader.x,dy=here.y-leader.y;
      if(side*(dx*c+dy*s)<-.65)side*=-1;
      if(dy*c-dx*s>.2)offsets.unshift([1.84,-.22]);
    }
    for(const [l,f] of offsets) {
      const x=leader.x+side*l*c-f*s, y=leader.y+side*l*s+f*c;
      const p=floor(x,y,leader.h);
      // The throne itself is solid. Test the clerk's destination beside it
      // without asking him to walk through the seated king's chair.
      if(!p||passage(p.n)||(K.mode!=='sit'&&!clear(leader,p)))continue;
      if(initial||clear(here,p)) {
        if(l<0)side=-side;
        return p;
      }
    }
    // When the king stops in a doorway wait on the wider landing.
    for(let i=path.length-1;i>=0;i--) {
      const p=path[i],d=distance(leader,p);
      if(d<1.52 || (passage(p.n)&&leader.still) || distance(here,p)>3.4)continue;
      if(clear(here,p))return p;
    }
    return null;
  }
  function advance(dt) {
    const lead={x:K.x,y:K.y,h:K.floor??K.h,n:K.region,still:K.speed<.05};
    const reset=!last||distance(last,lead)>2.6||Math.abs(last.h-lead.h)>1.2;
    if(reset) {
      path.length=0;side=1;
      const spot=destination(lead,true);
      Object.assign(here,spot??lead,{yaw:K.yaw-PI,pitch:cam.pitch});
      last=lead;path.push(lead);target=null;clock=0;
    }
    if(K.mode!=='free')return 0;
    if(distance(last,lead)>.14) {
      path.push(lead);last=lead;
      if(path.length>52)path.shift();
    }
    clock-=dt;
    const d=distance(here,lead);
    if(clock<=0) {
      clock=.17;
      if(lead.still && d>=1.48 && d<=2.5 && !passage(here.n))target=null;
      else target=destination(lead,false);
    }
    let speed=0,desired=cam.yaw;
    if(target && distance(here,target)>.05) {
      const r=distance(here,target),dx=(target.x-here.x)/r,dy=(target.y-here.y)/r;
      const step=Math.min(r,dt*Math.min(4.05,Math.max(.55,K.speed+.6)+Math.max(0,d-2.05)*1.8));
      const next=floor(here.x+dx*step,here.y+dy*step,here.h);
      if(next && (distance(next,lead)>.83||distance(next,lead)>d)) {
        Object.assign(here,next);
        speed=dt>0?step/dt:0;
        desired=atan2(-dx,dy);
      } else target=null;
    }
    if(speed<.05) {
      const look=((lead.x-here.x)*sin(cam.yaw)+(here.y-lead.y)*cos(cam.yaw))/Math.max(d,.1);
      const focus=look>.80?0:4;
      const dx=lead.x-focus*sin(cam.yaw)-here.x,dy=lead.y+focus*cos(cam.yaw)-here.y;
      desired=atan2(-dx,dy);
    }
    here.yaw=wrap(here.yaw+wrap(desired-here.yaw)*Math.min(1,9*dt));
    here.pitch+= (cam.pitch-here.pitch)*Math.min(1,7*dt);
    return speed;
  }
  return {here,advance,reset(){last=null;}};
}

// A hinged pair of oak leaves, dark wax, incised notes and a bone stylus.
// Merge the little pieces into one material and draw.
function tablet({THREE:T,tex,people},set) {
  const p=[],uv=[],rgb=[],indices=[];
  function box(x,y,z,w,h,d,tint,slant=0,tilt=0) {
    const g=new T.BoxGeometry(w,h,d);
    g.rotateX(tilt);g.rotateY(slant); g.translate(x,y,z);
    const a=g.attributes.position,base=p.length/3;
    for(let i=0;i<a.count;i++) {
      p.push(a.getX(i),a.getY(i),a.getZ(i));
      uv.push(g.attributes.uv.getX(i)*.23,g.attributes.uv.getY(i)*.22);
      rgb.push(...tint);
    }
    for(const i of g.index.array)indices.push(base+i);
    g.dispose();
  }
  const oak=[1.56,1,.48],wax=[.26,.18,.13],brass=[2.55,1.53,.54];
  for(const s of [-1,1]) {
    box(s*.079,0,0,.154,.022,.201,oak);
    box(s*.079,.012,0,.131,.004,.178,wax);
    for(let i=0;i<5;i++)
      box(s*.079,.014,-.064+i*.025,.104-.008*(i%3),.0015,.0023,[.90,.65,.28]);
    box(0,.002,s*.064,.027,.027,.024,brass);
  }
  box(-.093,.047,-.015,.009,.009,.157,[2.5,2.3,1.75],.57,.43);
  const g=new T.BufferGeometry();
  for(const [key,values,n] of [['position',p,3],['color',rgb,3],['uv',uv,2]])
    g.setAttribute(key,new T.Float32BufferAttribute(values,n));
  g.setIndex(indices); g.computeVertexNormals();
  const m=people.lit(new T.MeshStandardMaterial({map:tex('tex/rough_wood.webp'),
    roughness:.79,vertexColors:true}),set.sunOn,null,'royal-tablet');
  const o=new T.Mesh(g,m);
  o.name='Wax diptych';
  o.rotation.x=-.16;
  return o;
}

// The court clerk carries a parchment and hanging seal baked into both
// low-detail rigs. Exclude those detached pieces only on this instance.
function withoutPetition(T,geo) {
  const out=new T.BufferGeometry(),p=geo.attributes.position,indices=[];
  const paper=i=>Math.abs(p.getX(i))<.12 && p.getY(i)>.95 && p.getY(i)<1.3 && p.getZ(i)>.19;
  for(const [key,attr] of Object.entries(geo.attributes))out.setAttribute(key,attr);
  const raw=geo.index.array;
  for(let i=0;i<raw.length;i+=3) {
    const a=raw[i],b=raw[i+1],c=raw[i+2];
    if(!(paper(a)&&paper(b)&&paper(c)))indices.push(a,b,c);
  }
  out.setIndex(indices);return out;
}

export async function makeClerkPerson(ctx) {
  const {THREE:T,people,K,camera,env,U}=ctx;
  const set=people.matSet(1),f=await people.load('clerk',set,'royalClerk',{armsOwn:true,shadow:true});
  // This one has its own updates and visibility, free of court-room culling.
  f.ghost=true;
  const index=people.all.indexOf(f);
  if(index>=0)people.all.splice(index,1);
  const root=new T.Group();root.name='Royal clerk';
  people.holder.add(root);root.add(f.root,f.blob);
  set.M.wool.color.setRGB(.74,1.25,1.48);
  f.level=f.lv[1]?1:0;
  f.act=f.lv[f.level].act;
  for(const [i,level] of f.lv.entries()) for(const m of level.meshes)m.visible=i===f.level;
  if(f.lv[1]) {
    const body=f.lv[1].meshes[0];
    body.geometry=withoutPetition(T,body.geometry);
  }
  for(const shadow of f.shadows) shadow.visible=false;
  if(f.lv[2] && f.shadows.length) {
    const low=f.lv[2].meshes[0],shadow=new T.SkinnedMesh(withoutPetition(T,low.geometry),f.shadows[0].material);
    shadow.bind(low.skeleton,low.bindMatrix);
    shadow.renderOrder=1;shadow.frustumCulled=false;
    low.parent.add(shadow);
  }
  const book=tablet(ctx,set),left=new T.Vector3(),right=new T.Vector3();
  const grip=new T.Vector3(0,.085,0),eye=new T.Vector3(),trail=clerkTrail(ctx),p=trail.here;
  const frustum=new T.Frustum(),viewProjection=new T.Matrix4(),bounds=new T.Box3();
  f.root.add(book);
  let frozen=null,lastZone;
  function update(dt) {
    if(frozen) { cull();return; }
    const speed=trail.advance(dt);
    const t=U.time.value;
    f.root.position.set(p.x,p.h-f.feet,-p.y);
    f.root.rotation.y=p.yaw+PI;
    f.blob.position.set(p.x,p.h+.017,-p.y);
    f.shadowU.uFloor.value=p.h;
    if(lastZone!==K.zone) {
      lastZone=K.zone;
      const outside=K.zone==='farm'||K.zone==='out';
      const light=env?.[outside?'out':K.zone]??env?.hall;
      set.setEnv(light);book.material.envMap=light;
      set.sunOn.value=f.shadowU.uSunOn.value=outside||K.zone==='hall'?1:0;
    }
    people.walkWeights(f,0,Math.min(1,speed/.8));
    people.pose(f,dt,t,.36);
    book.position.set(.012,1.135+.009*sin(f.cyc*4*PI)*f.goS,.317);
    book.updateMatrixWorld(true);
    left.set(.134,-.012,0).applyMatrix4(book.matrixWorld);
    right.set(-.116,.043,-.053).applyMatrix4(book.matrixWorld);
    people.reach(f,'l',left,1,grip);
    people.reach(f,'r',right,1,grip);
    f.bones.head.getWorldPosition(eye);eye.y+=.105;
    cull();
  }
  function cull() {
    // The skinned meshes bypass Three's static bounds. Check the whole
    // moving figure, tablet and feet together, also on replay camera cuts.
    camera.updateMatrixWorld();
    viewProjection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
    frustum.setFromProjectionMatrix(viewProjection);
    bounds.min.set(p.x-.65,p.h-.08,-p.y-.65);
    bounds.max.set(p.x+.65,p.h+1.86,-p.y+.65);
    // Hide the model on a camera sweep through the companion, including the
    // segment from third-person camera to the player's shoulders.
    const dx=camera.position.x-K.x,dy=-camera.position.z-K.y;
    const u=Math.max(0,Math.min(1,((p.x-K.x)*dx+(p.y-K.y)*dy)/(dx*dx+dy*dy+.0001)));
    const clear=hypot(K.x+dx*u-p.x,K.y+dy*u-p.y)>.63;
    // Leave root.visible under the replay viewer's control in clerk-eye mode.
    f.root.visible=f.blob.visible=clear && frustum.intersectsBox(bounds);
  }
  function snapshot() {
    return {x:p.x,y:p.y,h:p.h,yaw:p.yaw,pitch:p.pitch,eye:eye.toArray()};
  }
  function restore(state) {
    if(!state) { frozen=null;trail.reset();return; }
    if(!Array.isArray(state.eye)||state.eye.length!==3||
        ![state.x,state.y,state.h,state.yaw,state.pitch,...state.eye].every(Number.isFinite))
      throw new TypeError('Invalid clerk pose');
    frozen=state;
    const {x,y,h,yaw,pitch}=state;
    Object.assign(p,{x,y,h,yaw,pitch});
    f.root.position.set(p.x,p.h-f.feet,-p.y);
    f.root.rotation.y=p.yaw+PI;
    f.blob.position.set(p.x,p.h+.017,-p.y);
    f.shadowU.uFloor.value=p.h;
    people.protoWorld.call(f.root,true);
    eye.fromArray(state.eye);
    cull();
  }
  update(0);
  return {root,update,snapshot,restore,cull};
}
