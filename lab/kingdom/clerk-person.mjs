// Dev companion. Map coordinates are (x,y,h), Three coordinates (x,h,-y).
// No input, inventory, simulation or collision ownership belongs to him.
const {sin,cos,PI,hypot,atan2}=Math;
const distance=(a,b)=>hypot(b.x-a.x,b.y-a.y);
const wrap=a=>atan2(sin(a),cos(a));
const passage=n=>/door|^gate$|^stair$|^nstair|^g(up|down|pass)$|^(pantry|buttery|larder|barn|cell|ch|gu|g|k)d$/.test(n);

// The leader's footsteps give a way back through corners and narrow stairs.
// Side positions are preferred wherever there is room for the pair.
export function clerkTrail({K,cam,regionAt,regH,blocked,people}) {
  const path=[],here={x:0,y:0,h:0,yaw:0,pitch:0};
  let last=null,target=null,clock=0,side=1;
  // The normal walk collision leaves only 57.5 cm between centres.
  // Sample the cast once per frame, including newly arrived workers.
  // circles() already excludes the king and this companion.
  const SPACE=.94;
  let crowd=[],unplaced=false;
  function gap(x,y,h) {
    let best=Infinity;
    for(const c of crowd)if(Math.abs(c[3]-h)<1.3) {
      const dx=c[0]-x,dy=c[1]-y;
      best=Math.min(best,dx*dx+dy*dy);
    }
    return Math.sqrt(best);
  }
  function floor(x,y,h,limit=SPACE) {
    const region=regionAt(x,y,h,0,.34);
    if(!region)return null;
    const height=regH(region,x,y);
    if(gap(x,y,height)<limit||blocked(x,y,.235,height))return null;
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
  // If no direct side is free, try a short bend around the nearest
  // person blocking the route. Both legs must have ground and clearance.
  function around(goal,leader) {
    let best=null,cost=Infinity;
    for(const [x,y,,h] of crowd) {
      if(Math.abs(h-here.h)>=1.3||hypot(x-here.x,y-here.y)>3.6)continue;
      for(let j=0;j<12;j++) {
        const a=j*PI/6,px=x+1.27*cos(a),py=y+1.27*sin(a);
        const d=hypot(px-here.x,py-here.y),total=d+hypot(px-goal.x,py-goal.y);
        if(d<.18||total>=cost||hypot(px-leader.x,py-leader.y)<1)continue;
        const p=floor(px,py,here.h);
        if(p&&clear(here,p)&&clear(p,goal)){cost=total;best=p;}
      }
    }
    return best;
  }
  // A person can move into the clerk's space even with the king seated.
  // Take the shortest open way out, never through the other person.
  function giveWay(lead,dt,old) {
    let best=null,score=old;
    for(const r of [Math.max(.02,Math.min(.18,dt*3.9)),.4,.7,1.02,1.32]){
      for(let i=0;i<16;i++) {
        const a=i*PI/8,x=here.x+r*cos(a),y=here.y+r*sin(a);
        if(hypot(x-lead.x,y-lead.y)<.91)continue;
        const p=floor(x,y,here.h,old);
        if(!p)continue;
        const space=gap(x,y,p.h);
        if(space>score+.0001){best=p;score=space;}
      }
      if(best)return best;
      // Longer steps are reserved for an actor placed directly on him.
      if(old>=.575)break;
    }
    return null;
  }
  // A restored king can be just inside the position tolerance of a wall.
  // Start the radial test at the inner edge of that same map tolerance.
  function fromLeader(leader,p,initial) {
    if(clear(leader,p))return true;
    if(!initial||floor(leader.x,leader.y,leader.h,0))return false;
    const s=.3/distance(leader,p);
    const a=floor(leader.x+(p.x-leader.x)*s,leader.y+(p.y-leader.y)*s,leader.h);
    return !!a&&clear(a,p);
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
    let alternative=null;
    if(initial)for(const radius of [1.65,2.14,2.48])for(let i=0;i<16;i++){
      const a=i*PI/8;offsets.push([radius*cos(a),radius*sin(a)]);
    }
    for(const [l,f] of offsets) {
      const x=leader.x+side*l*c-f*s, y=leader.y+side*l*s+f*c;
      const p=floor(x,y,leader.h);
      // The throne itself is solid. Test the clerk's destination beside it
      // without asking him to walk through the seated king's chair.
      if(!p||passage(p.n)||(K.mode!=='sit'&&!fromLeader(leader,p,initial)))continue;
      if(initial||clear(here,p)) {
        if(l<0)side=-side;
        return p;
      }
      alternative??=p;
    }
    if(alternative){
      const detour=around(alternative,leader);
      if(detour)return detour;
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
    crowd=people?.circles?.()??[];
    const lead={x:K.x,y:K.y,h:K.floor??K.h,n:K.region,still:K.speed<.05};
    const reset=!last||distance(last,lead)>2.6||Math.abs(last.h-lead.h)>1.2;
    if(reset||unplaced) {
      path.length=0;side=1;
      const spot=destination(lead,true);
      // At a narrow landing there may be no side position. Look along
      // the passage before falling back to the previous safe landing.
      let landing=spot;
      if(!landing)for(const radius of [1.55,1.22,.98,2.65]) {
        for(let i=0;i<24&&!landing;i++){
          const x=lead.x+radius*cos(i*PI/12),y=lead.y+radius*sin(i*PI/12);
          const p=floor(x,y,lead.h);
          if(p&&fromLeader(lead,p,true))landing=p;
        }
        if(landing)break;
      }
      unplaced=!landing;
      if(landing)Object.assign(here,landing,{yaw:K.yaw-PI,pitch:cam.pitch});
      last=lead;path.push(lead);target=null;clock=0;
    }
    if(unplaced)return 0;
    const space=gap(here.x,here.y,here.h);
    if(space<SPACE) {
      target=null;clock=0;
      const p=giveWay(lead,dt,space);
      if(p){
        const d=distance(here,p);Object.assign(here,p);
        return dt>0?Math.min(4,d/dt):0;
      }
      if(space<.85)unplaced=true;
      return 0;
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
      } else {target=null;clock=0;}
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
  return {here,advance,get present(){return !unplaced&&gap(here.x,here.y,here.h)>=.85;},reset(){last=null;}};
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
    // A scratch is flush in the wax. Keep just its exposed surface.
    for(let i=0;i<5;i++) {
      const x=s*.079,z=-.064+i*.025,w=.052-.004*(i%3),base=p.length/3;
      for(const [u,v] of [[-w,-.0011],[-w,.0011],[w,.0011],[w,-.0011]]) {
        p.push(x+u,.0145,z+v);uv.push(.1+u,.11+v);rgb.push(.90,.65,.28);
      }
      indices.push(base,base+1,base+2,base,base+2,base+3);
    }
    box(0,.002,s*.064,.027,.027,.024,brass);
  }
  // Model the grip in millimetres in the tablet frame. Each section is
  // [x, y, z, half-width, half-depth]. The wrist goes inside the cuff.
  // Transport the section frame around the bends without twisting it.
  const skin=[.314,.164,.106],bone=[.73,.51,.25],bronze=[.47,.22,.057];
  const vec=q=>new T.Vector3(q[0],q[1],q[2]);
  function tube(sections,axis,n=8,color=skin,nail=null) {
    const path=sections.map(vec);
    let u=vec(axis);
    const start=p.length/3;
    for(let j=0;j<path.length;j++) {
      const t=path[Math.min(j+1,path.length-1)].clone().sub(path[Math.max(j-1,0)]).normalize();
      u.addScaledVector(t,-u.dot(t)).normalize();
      const v=t.clone().cross(u);
      const [,,,a,b=a,tone=1]=sections[j];
      for(let k=0;k<n;k++) {
        const ang=2*PI*k/n;
        const q=path[j].clone().addScaledVector(u,a*cos(ang)).addScaledVector(v,b*sin(ang));
        p.push(q.x*.001,q.y*.001,q.z*.001);
        uv.push(-1,0);
        const tint=Array.isArray(tone)?tone:color.map(c=>c*tone);
        // A pale nail bed on the outward side of the final joint.
        if(nail&&j>=path.length-3&&j<path.length-1) {
          const out=q.clone().sub(path[j]).normalize();
          const amount=Math.max(0,out.dot(nail)-.65);
          tint[0]+=.25*amount;tint[1]+=.19*amount;tint[2]+=.17*amount;
        }
        rgb.push(...tint);
        if(!j)continue;
        const i=start+(j-1)*n+k,l=start+(j-1)*n+(k+1)%n;
        indices.push(i,l,i+n,l,l+n,i+n);
      }
    }
    const end=start+(path.length-1)*n;
    for(let k=1;k<n-1;k++)indices.push(start,start+k+1,start+k,end,end+k,end+k+1);
  }
  // A gently rounded fingertip beyond the distal joint. The hidden root
  // of each digit seats inside the palm instead of at its surface.
  function finger(r,points) {
    const end=vec(points.at(-1)),t=end.clone().sub(vec(points.at(-2))).normalize();
    const rows=points.map((q,i)=>[...q,r*[.78,1.13,1.03,.94,.86][i],r*[.72,1.09,1.03,.94,.83][i],i===0?.74:i===2?1.07:1]);
    rows.push([...end.clone().addScaledVector(t,.52*r).toArray(),r*.64,r*.61,1.03],
      [...end.clone().addScaledVector(t,.77*r).toArray(),r*.29,r*.26]);
    tube(rows,[0,1,0],8,skin,points[0][0]<0?vec([0,0,1]):vec([0,-1,0]));
  }

  // Right wrist and metacarpals, with the little finger down on the oak.
  tube([[-185,62,-127,31,26,.54],[-180,62,-84,29,24,.82],[-167,59,-58,33,23],
    [-151,57,-35,39,22],[-136,55,-9,40,18],[-129,55,4,33,13],[-124,54,9,23,8]],
    [.54,.84,-.23],10);
  // Index curls over the shaft, middle supports it. The other fingers
  // tuck back into the palm. The thumb opposes the index across the pen.
  finger(9.6,[[-140,71,-20],[-121,80,10],[-98,79,21],[-85,63,26],[-81,51,25.6]]);
  finger(9.5,[[-139,60,-15],[-125,63,8],[-107,54,30],[-93,40,27],[-83,32,18]]);
  finger(8.8,[[-144,49,-16],[-134,47,8],[-120,36,28],[-105,26,23],[-99,25,11]]);
  finger(7.4,[[-153,36,-22],[-144,33,3],[-137,25,21],[-123,22,16],[-119,23,4]]);
  tube([[-153,57,-58,17,14,.76],[-128,55,-39,18,16],[-106,55,-25,14,13],
    [-85,55,-10,12,11,1.1],[-72,50,6,11,10],[-69,48,11,9,8],[-67,47,14,5,5]],
    [0,1,0],8,skin,vec([1,0,0]));

  // The other palm cups the outside edge. Four fingertips press up
  // against the underside of the leaf. The thumb lies across its rim.
  tube([[191,-9,-115,31,27,.56],[187,-12,-72,32,24,.85],[181,-15,-46,33,21],
    [177,-19,-20,31,18],[176,-21,7,29,18],[174,-24,26,25,17],[170,-25,44,20,13],
    [167,-24,56,13,10]], [0,1,0],10);
  for(let i=0;i<4;i++) {
    const z=48-20*i,r=[9.8,9.9,9.2,7.8][i],x=[101,94,99,113][i];
    finger(r,[[177,-22,z-13],[163,-27,z-4],[146,-25,z+3],[x+17,-22,z+6],[x,-11-r*.84,z+7]]);
  }
  tube([[186,-14,-66,12,12,.76],[182,-4,-53,19,18],[175,10,-39,18,16],[160,23,-25,14,13],
    [140,27,-17,13,11,1.07],[120,24.5,-11,12,11],[112,24,-9,10,9],[107,24,-8,5,5]],
    [0,0,1],10,skin,vec([0,1,0]));

  // Tapered bone point on the wax, grip between the three finger pads,
  // two ferrules and a flattened burnisher at the other end.
  const tip=vec([-54,14,28]),direction=vec([-.61,.74,-.29]).normalize();
  tube([[0,.42,.42,bronze],[9,3,3,bone],[15,3.85,3.85,bone],[18,4.1,4.1,bronze],
    [21,3.9,3.9,bone],[122,4.4,4.4,bone],[124,5.1,5.1,bronze],[127,5.1,5.1,bronze],
    [129,4.2,4.2,bone],[143,5,3,bone],[153,7,1.6,bone]].map(([d,a,b,c])=>
      [...tip.clone().addScaledVector(direction,d).toArray(),a,b,c]),[0,0,1],8,bone);

  const g=new T.BufferGeometry();
  for(const [key,values,n] of [['position',p,3],['color',rgb,3],['uv',uv,2]])
    g.setAttribute(key,new T.Float32BufferAttribute(values,n));
  g.setIndex(indices); g.computeVertexNormals();
  const m=people.lit(new T.MeshStandardMaterial({map:tex('tex/rough_wood.webp'),
    roughness:.79,vertexColors:true}),set.sunOn,sh=>{
      // Negative U marks skin and bone. Only the tablet takes the oak grain.
      sh.fragmentShader=sh.fragmentShader.replace('#include <map_fragment>',
        '#include <map_fragment>\nif(vMapUv.x<0.0)diffuseColor=vec4(diffuse,opacity);');
    },'royal-tablet');
  const o=new T.Mesh(g,m);
  o.name='Wax diptych';
  o.rotation.x=-.16;
  return o;
}

// The original sleeve rims end in open loops. Continue each rim inward
// to a dark lining. Copy the weights so the lining follows the forearm.
function lineCuffs(T,geo,indices) {
  const {position:p,color}=geo.attributes;
  const rim=i=>color.getW(i)>.99&&Math.abs(p.getX(i))>.36&&
    p.getY(i)>.87&&p.getY(i)<1.10&&p.getZ(i)>.10;
  const open=new Map(),n=p.count;
  for(let t=0;t<indices.length;t+=3)for(let k=0;k<3;k++) {
    const a=indices[t+k],b=indices[t+(k+1)%3];
    if(!rim(a)||!rim(b))continue;
    if(!open.delete(b*n+a))open.set(a*n+b,[a,b]);
  }
  const loops=[];
  for(const side of [-1,1]) {
    const next=new Map([...open.values()].filter(([a])=>p.getX(a)*side>0));
    const start=next.keys().next().value,loop=[];
    let i=start;
    while(next.has(i)&&loop.length<next.size) {
      loop.push(i);i=next.get(i);
      if(i===start)break;
    }
    if(i===start&&loop.length>=5)loops.push(loop);
  }
  if(!loops.length)return;
  const extra=loops.flat();
  for(const [key,attr] of Object.entries(geo.attributes)) {
    const {itemSize,normalized,array}=attr;
    const dst=new T.BufferAttribute(new array.constructor((n+extra.length)*itemSize),itemSize,normalized);
    for(let i=0;i<dst.count;i++) {
      const src=i<n?i:extra[i-n];
      for(let k=0;k<itemSize;k++)dst.setComponent(i,k,attr.getComponent(src,k));
    }
    geo.setAttribute(key,dst);
  }
  const inner=geo.attributes.position,dye=geo.attributes.color;
  let off=n;
  for(const loop of loops) {
    const centre=new T.Vector3(),v=new T.Vector3();
    for(const i of loop)centre.add(v.fromBufferAttribute(p,i));
    centre.divideScalar(loop.length);
    for(let j=0;j<loop.length;j++) {
      const k=(j+1)%loop.length,a=loop[j],b=loop[k];
      v.fromBufferAttribute(p,a).lerp(centre,.16);
      inner.setXYZ(off+j,v.x,v.y,v.z);
      dye.setXYZ(off+j,.021,.014,.010);
      indices.push(b,a,off+j,b,off+j,off+k);
    }
    for(let j=1;j<loop.length-1;j++)indices.push(off,off+j+1,off+j);
    off+=loop.length;
  }
}

// The ordinary court clerk shares these buffers. Filter only this
// companion's indices in the bind pose, before the arms move. In the
// simplified rigs the alpha channel selects wool, including the cuffs.
function withoutProps(T,geo,part='body') {
  const out=new T.BufferGeometry(),{position:p,color}=geo.attributes,indices=[];
  const remove=i=>{
    const x=Math.abs(p.getX(i)),y=p.getY(i),z=p.getZ(i);
    const paper=x<.12&&y>.95&&y<1.3&&z>.19;
    const hand=x>.36&&y>.86&&y<1.10&&z>.09&&(part==='skin'||color?.itemSize===4&&color.getW(i)===0);
    return paper||hand;
  };
  for(const [key,attr] of Object.entries(geo.attributes))out.setAttribute(key,attr);
  const raw=geo.index.array;
  for(let i=0;i<raw.length;i+=3) {
    const a=raw[i],b=raw[i+1],c=raw[i+2];
    if(!(remove(a)&&remove(b)&&remove(c)))indices.push(a,b,c);
  }
  if(part==='body'&&color?.itemSize===4)lineCuffs(T,out,indices);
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
    body.geometry=withoutProps(T,body.geometry);
  } else {
    for(const [i,mesh] of f.lv[0].meshes.entries())
      mesh.geometry=withoutProps(T,mesh.geometry,i===0?'skin':'kit');
  }
  for(const shadow of f.shadows) shadow.visible=false;
  if(f.lv[2] && f.shadows.length) {
    const low=f.lv[2].meshes[0],shadow=new T.SkinnedMesh(withoutProps(T,low.geometry,'shadow'),f.shadows[0].material);
    shadow.bind(low.skeleton,low.bindMatrix);
    shadow.renderOrder=1;shadow.frustumCulled=false;
    low.parent.add(shadow);
  }
  const book=tablet(ctx,set),left=new T.Vector3(),right=new T.Vector3();
  const eye=new T.Vector3(),trail=clerkTrail(ctx),p=trail.here;
  const frustum=new T.Frustum(),viewProjection=new T.Matrix4(),bounds=new T.Box3();
  f.root.add(book);
  let frozen=null,lastZone;
  function sleeves(){
    book.updateMatrixWorld(true);
    left.set(.187,-.012,-.072).applyMatrix4(book.matrixWorld);
    right.set(-.180,.062,-.084).applyMatrix4(book.matrixWorld);
    people.reach(f,'l',left);
    people.reach(f,'r',right);
  }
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
    sleeves();
    f.bones.head.getWorldPosition(eye);eye.y+=.105;
    cull();
  }
  function cull() {
    // Older notes restore the former arm pose after the companion. Fit
    // the sleeves again without moving the recorded camera or head.
    if(frozen)sleeves();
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
    f.root.visible=f.blob.visible=!!(frozen||trail.present) && clear && frustum.intersectsBox(bounds);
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
