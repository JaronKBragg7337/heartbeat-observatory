// The two bin centres are (-42.15,90.65) and (-42.15,92.05) in the survey.
// Work locally in Three axes. The loading face is east, along +X.
import { BUSHEL } from './sim/grain.mjs';
const X=-42.5,Z=-91.35, bins=[.70,-.70];
const oak=[1.09,.78,.57], ash=[1.57,1.27,.94], end=[.61,.46,.35];
const stone=[1.02,1.08,1.13], iron=[.30,.38,.43], peg=[2.06,1.38,.68];
const straw=[2.22,1.54,.84], flax=[2.19,1.79,1.24], seed=[1.32,.72,.218];
const {sin,cos,PI}=Math, tau=2*PI;

export function makeGranary({THREE:T,tex,DIR},lit) {
  const root=new T.Group();
  root.name='Raised granary';
  const vec=(...p)=>new T.Vector3(...p);
  function batch() {
    const p=[],uv=[],rgb=[],index=[];
    const count=()=>p.length/3;
    function point(v,u,w,tint,k=1) {
      p.push(v.x,v.y,v.z);
      uv.push(u,w);
      rgb.push(tint[0]*k,tint[1]*k,tint[2]*k);
      return count()-1;
    }
    function object(name,texture,roughness=.88) {
      const geo=new T.BufferGeometry();
      for(const [key,values,n] of [['position',p,3],['uv',uv,2],['color',rgb,3]])
        geo.setAttribute(key,new T.Float32BufferAttribute(values,n));
      geo.setIndex(index);
      geo.computeVertexNormals();
      const mat=lit(new T.MeshStandardMaterial({
        map:tex('tex/'+texture),side:T.DoubleSide,vertexColors:true,roughness
      }));
      const mesh=new T.Mesh(geo,mat);
      mesh.name=name; mesh.position.set(X,0,Z);
      root.add(mesh);
      return mesh;
    }
    // Rectangular beams and tapered round stock share the same sweep. Wood
    // grain runs the long way, with separate darker end cuts.
    function span(a,b,width,depth,tint,k=1,n=0,caps=true) {
      const v=vec(...a),w=vec(...b),axis=w.clone().sub(v),length=axis.length();
      axis.normalize();
      const u=vec().crossVectors(axis,Math.abs(axis.y)>.98?vec(0,0,1):vec(0,1,0)).normalize();
      const h=vec().crossVectors(axis,u);
      const corners=[[-1,-1],[1,-1],[1,1],[-1,1]];
      const ring=(o,r)=>Array.from({length:n||4},(_,i)=>{
        const [dx,dy]=n?[r*cos(i*tau/n),r*sin(i*tau/n)]:[corners[i][0]*width/2,corners[i][1]*depth/2];
        return o.clone().addScaledVector(u,dx).addScaledVector(h,dy);
      });
      const low=ring(v,width), high=ring(w,depth);
      const du=(count()*.0781)%1,dv=(count()*.137)%1;
      for(let i=0;i<low.length;i++) {
        const j=(i+1)%low.length,s=low[i].distanceTo(low[j]),m=count();
        const shade=k*(.97+.03*cos(i*3));
        point(low[i],du,dv,tint,shade);point(low[j],du+s,dv,tint,shade);
        point(high[j],du+s,dv+length,tint,shade);point(high[i],du,dv+length,tint,shade);
        index.push(m,m+1,m+2,m,m+2,m+3);
      }
      if(caps) for(const face of [low,high]) {
        const m=count();
        for(const q of face) point(q,du+q.dot(u),dv+q.dot(h),tint,k*.81);
        for(let j=1;j<face.length-1;j++) {
          if(face===low) index.push(m,m+j+1,m+j); else index.push(m,m+j,m+j+1);
        }
      }
    }
    return {p,index,count,point,span,object};
  }
  const timber=batch(), roof=batch(), tackle=batch(), grain=batch();
  const beam=timber.span;
  // Staddle stones keep the floor off damp grass. Wide capstones support
  // the sills at the corners. The rear is boarded to keep rain off the bins.
  for(const z of [-1.30,1.30]) {
    for(const x of [-.97,.77]) {
      beam([x,0,z],[x,.45,z],.19,.125,stone,.88,7);
      beam([x,.45,z],[x,.54,z],.207,.188,stone,1.23,8);
      beam([x,.54,z],[x,3.39,z],.154,.17,oak);
      beam([x,.54,z],[x,.595,z],.17,.184,end);
    }
    beam([-1.11,.64,z],[.922,.64,z],.156,.18,oak);
    beam([-1.08,3.36,z],[1.76,3.36,z],.13,.15,oak);
    beam([.77,2.47,z],[1.61,3.303,z],.105,.117,ash,.9);
    beam([-.94,2.48,z],[-.17,3.36,z],.12,.115,oak);
    for(let i=0;i<4;i++) {
      const y=1.007+i*.156;
      beam([-.931,y,z*1.05],[.754,y,z*1.05],.071,.154,ash,.72+.08*sin(i*3.2+z));
    }
    // Pins through the housed braces and a cleat below the return line.
    for(const [x,y] of [[.812,2.52],[1.56,3.34],[-.92,2.53],[-.2,3.36]])
      beam([x,y,z-.087],[x,y,z+.087],.021,.021,peg,1,6);
    const out=z*1.055;
    beam([.77,1.94,out],[.90,1.94,out],.058,.056,ash);
    beam([.895,1.78,out],[.895,2.102,out],.046,.052,oak);
    for(let j=0;j<3;j++) {
      const y=1.915+j*.018;
      beam([.895,y,out],[.895,y+.015,out],.046,.046,flax,.79+.11*j,7,false);
    }
    beam([.89,1.97,out],[.89,3.217,out],.012,.012,flax,1,6,false);
    beam([.842,3.202,out],[.937,3.202,out],.057,.057,iron,1,8);
  }
  for(const x of [-.94,-.07,.78])beam([x,.788,-1.42],[x,.788,1.42],.128,.168,oak);
  for(let i=0;i<12;i++) {
    const x=-1.058+i*.171;
    beam([x,.901,-1.429],[x,.901,1.429],.170,.058,ash,.78+.16*sin(i*9));
  }
  for(let j=0;j<13;j++) {
    const z=(j-6)*.19;
    beam([-1.015,.93,z],[-1.015,3.344,z],.069,.189,ash,.45+.1*cos(j*4));
  }
  for(const h of [1.11,2.17,3.32])beam([-.935,h,-1.329],[-.935,h,1.329],.084,.123,oak,.83);
  for(const s of [-1,1])beam([-.87,1.24,1.18*s],[-.87,2.993,0],.077,.105,oak,.79);
  for(const x of [.77,-.97])beam([x,3.40,-1.56],[x,3.40,1.56],.16,.172,oak);
  // Oak boxes, each with a separate rolled cap rail, dark iron bindings
  // at the corners and a small tally of one or two incisions in the front.
  for(const [b,z] of bins.entries()) {
    for(let i=0;i<4;i++) {
      const y=1.003+i*.145;
      for(const s of [-1,1]) {
        const x=.35+s*.472;
        beam([x,y,z-.572],[x,y,z+.572],.053,.1445,ash,(s>0?1.02:.74)+.12*sin(3*i+z));
        beam([-.147,y,z+.597*s],[.848,y,z+.597*s],.052,.1445,ash,.84+.1*cos(i+z));
      }
      if(i) beam([.849,y-.072,z-.525],[.849,y-.072,z+.525],.004,.005,end,.54);
    }
    for(const s of [-1,1]) {
      const x=.35+s*.476;
      beam([x,1.539,z-.65],[x,1.539,z+.65],.108,.062,ash,1.13);
      beam([-.078,1.539,z+.598*s],[.778,1.539,z+.598*s],.105,.062,ash,1.1);
      for(const side of [-1,1]) {
        const post=.35+.52*side;
        beam([post,.93,z+s*.565],[post,1.508,z+s*.565],.055,.088,oak);
      }
      beam([.884,.936,z+s*.537],[.884,1.512,z+s*.537],.021,.061,iron);
      for(const y of [1.001,1.441])
        beam([.89,y,z+s*.537],[.905,y,z+s*.537],.018,.013,peg,1,5);
    }
    for(let i=0;i<=b;i++) {
      const t=z+.038*(i-b/2);
      beam([.853,1.28,t-.012],[.853,1.344,t+.012],.012,.014,end);
    }
  }

  // High gable, deep straw eaves, and a bound ridge. Both hoist rails
  // continue under the eaves past the eastern face of the roof.
  beam([-.16,4.235,-1.62],[-.16,4.235,1.62],.139,.153,oak);
  for(const s of [-1,1]) {
    const eave=-.16+1.33*s;
    for(const z of [-1.465,-.71,0,.71,1.465])
      beam([eave,3.413,z],[-.16,4.31,z],.107,.123,oak);
    roof.span([eave+s*.024,3.50,0],[-.16-s*.055,4.426,0],3.25,.238,straw);
    roof.span([eave+s*.031,3.50,0],[eave-s*.07,3.565,0],3.29,.273,straw,.82);
    roof.span([-.16+s*.35,4.39,0],[-.16-s*.04,4.611,0],3.31,.12,straw,.85);
    for(const z of [-1.632,1.632])
      beam([eave+s*.052,3.49,z],[-.16,4.427,z],.06,.098,ash,.81);
    for(let i=0;i<7;i++) {
      const z=-1.51+i*.505;
      beam([-.16+s*.36,4.446,z],[-.16,4.657,z],.034,.042,oak);
    }
  }
  beam([-.16,4.651,-1.724],[-.16,4.651,1.724],.078,.068,oak);
  // An iron-cheeked pulley runs on each oak rail. The moving block feeds
  // a fixed return block at the nose, above the carter's two hands.
  const rigs=bins.map((z,i)=>{
    const s=i?-1:1,x=1.5,a=z+s*.093, start=tackle.count(), line=tackle.span;
    beam([-.82,3.352,a],[1.828,3.352,a],.115,.128,ash);
    line([x-.115,3.272,a],[x+.115,3.272,a],.166,.049,end);
    for(const side of [-1,1]) {
      const q=x+.06*side;
      line([q,3.071,a],[q,3.282,a],.023,.073,iron);
    }
    line([x-.046,3.12,a],[x+.046,3.12,a],.098,.098,ash,1.18,12);
    line([x-.088,3.12,a],[x+.088,3.12,a],.031,.031,iron,1.1,8);
    line([x+.088,3.12,a],[x+.098,3.12,a],.021,.019,peg,1,7);
    for(let j=0;j<4;j++) {
      const arc=k=>[x,3.12+.098*sin(k*PI/8),a-s*.098*cos(k*PI/8)];
      line(arc(j),arc(j+1),.012,.012,flax,.92,5,false);
    }
    const drop=tackle.count();
    line([x,3.12,z],[x,2.78,z],.012,.012,flax,1,7,false);
    const knot=tackle.count();
    line([x,2.78,z],[x,2.833,z],.025,.018,flax,.8,7);
    const tail=tackle.count();
    line([x,3.218,a],[1.67,3.218,a],.011,.011,flax,.86,6,false);
    const guide=tackle.count();
    beam([1.66,3.12,a],[1.748,3.12,a],.095,.095,oak,1.13,12);
    beam([1.707,3.12,a],[1.707,3.294,a],.025,.069,iron);
    beam([1.636,3.12,a],[1.77,3.12,a],.021,.021,peg,1,7);
    for(let j=0;j<4;j++) {
      const arc=k=>[1.67,3.12+.098*sin(k*PI/8),a-s*.098*cos(k*PI/8)];
      beam(arc(j),arc(j+1),.012,.012,flax,.92,5,false);
    }
    line([1.67,3.12,z],[1.67,2.57,z],.013,.013,flax,1.12,7,false);
    line([1.67,2.57,z],[1.67,2.615,z],.022,.019,flax,.86,7);
    return {start,drop,knot,tail,guide,end:tackle.count(),z};
  });
  timber.object('Granary timber','rough_wood.webp');
  roof.object('Bound rye thatch','thatch_roof_angled.webp');
  const pulley=tackle.object('Twin lifting blocks','rough_wood.webp');

  // The surface meets all four inner boards. Each bin fills independently.
  const beds=bins.map(z=>{
    const start=grain.count();
    const heap=(u,v)=>.145*Math.max(0,1-Math.hypot(u,v))*(1+.096*sin(6*u+v)*cos(5*v+z));
    for(let j=0;j<=6;j++) for(let i=0;i<=6;i++) {
      const u=i/3-1,v=j/3-1;
      const m=grain.point(vec(.35+.45*u,heap(u,v),z+.575*v),.5+.63*u,.5+.805*v,seed,
        1.06-.18*(u*u+v*v)+.064*cos(i*7+j*3+z));
      if(i&&j) grain.index.push(m-8,m-1,m,m-8,m,m-7);
    }
    for(let j=0;j<108;j++) {
      const a=j*2.39996+z,r=.91*Math.sqrt((j+.5)/108),u=cos(a)*r,v=sin(a)*r;
      // Interpolate the same triangle as the pile, so kernels rest on it.
      const tx=3*u+3,tz=3*v+3,i=Math.floor(tx),k=Math.floor(tz);
      const du=tx-i,dv=tz-k,h0=start+7*k+i;
      const h=grain.p[3*h0+1]*(1-Math.max(du,dv))+grain.p[3*(h0+8)+1]*Math.min(du,dv)
        +grain.p[3*(h0+(du>dv?1:7))+1]*Math.abs(du-dv);
      const x=.35+.45*u,w=z+.575*v;
      const first=grain.count();
      for(let k=0;k<4;k++) {
        const b=k*PI/2,dx=.006*cos(b),dz=.003*sin(b);
        grain.point(vec(x+dx*cos(j)-dz*sin(j),h-.001,w+dx*sin(j)+dz*cos(j)),.25+k*.004,.4,seed,1+.3*cos(j));
        grain.index.push(first+4,first+(k+1)%4,first+k);
      }
      grain.point(vec(x,h+.003,w),.257,.405,seed,1.6);
    }
    return {start,end:grain.count(),fill:-1};
  });
  const wheat=grain.object('Wheat in store','crop.jpg');
  for(const mesh of [wheat,pulley]) {
    mesh.geometry.attributes.position.setUsage(T.DynamicDrawUsage);
    mesh.geometry.boundingSphere=new T.Sphere(vec(.85,1.8,0),2.65);
  }

  // A few projected polygons, using the same stencil as the people and oxen,
  // ground the building without redrawing every board in the shadow pass.
  const shade=[],sun=DIR??vec(-.8315,-.5197,.1963);
  function shadow(...points) {
    for(let i=1;i<points.length-1;i++) for(const [x,y,z] of [points[0],points[i],points[i+1]])
      shade.push(x-y*sun.x/sun.y,.012,z-y*sun.z/sun.y);
  }
  for(const [x,y,r] of [[-.12,.8,1.42],[.35,1.54,1.3],[-.16,4.48,1.61]]) {
    const w=y<1?1:y<2?.55:1.22;
    shadow([x-w,y,-r],[x+w,y,-r],[x+w,y,r],[x-w,y,r]);
  }
  for(const z of [-1.3,1.3]) {
    shadow([.77,0,z],[.77,3.38,z],[-.98,3.38,z],[-.98,0,z]);
    shadow([1.79,3.3,z-.075],[1.79,3.3,z+.075],[-1,3.3,z+.075],[-1,3.3,z-.075]);
  }
  shadow([-.97,0,-1.32],[-.97,0,1.32],[-.97,3.43,1.32],[-.97,3.43,-1.32]);
  const sh=new T.BufferGeometry();
  sh.setAttribute('position',new T.Float32BufferAttribute(shade,3));
  const shadowMesh=new T.Mesh(sh,new T.MeshBasicMaterial({
    color:0x30251f,transparent:true,opacity:.7,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
    stencilWrite:true,stencilFunc:T.NotEqualStencilFunc,stencilRef:1,stencilZPass:T.ReplaceStencilOp
  }));
  shadowMesh.position.set(X,0,Z);shadowMesh.name='Granary shadow';shadowMesh.renderOrder=1;root.add(shadowMesh);

  let lastX,lastY,lastZ,handX,handY,handZ;
  function update(fills,hook=null,grip=null) {
    const surface=wheat.geometry.attributes.position;
    for(let i=0;i<2;i++) {
      const bed=beds[i],f=Math.max(0,Math.min(1,fills[i]));
      if(f===bed.fill)continue;
      bed.fill=f;
      for(let j=bed.start;j<bed.end;j++) {
        const y=f===0?.892:.931+f*.539+grain.p[j*3+1]*Math.min(1,f*6);
        surface.setY(j,y);
      }
      surface.needsUpdate=true;
    }
    wheat.visible=beds[0].fill>0||beds[1].fill>0;
    if(lastX===hook?.x && lastY===hook?.y && lastZ===hook?.z &&
      handX===grip?.x && handY===grip?.y && handZ===grip?.z)return;
    lastX=hook?.x;lastY=hook?.y;lastZ=hook?.z;
    handX=grip?.x;handY=grip?.y;handZ=grip?.z;
    const pos=pulley.geometry.attributes.position,p=tackle.p;
    for(const b of rigs) {
      const active=hook && (hook.z>=Z)===(b.z>0);
      const dx=active?hook.x-X-1.5:0,dz=active?hook.z-Z-b.z:0,dy=active?hook.y-2.78:0;
      for(let j=b.start;j<b.end;j++) {
        const x=p[3*j],y=p[3*j+1],z=p[3*j+2];
        if(j>=b.guide) {
          // Extend another 27 cm below his lower grip so both hands have
          // a continuous live length to pull on through a stroke.
          const pull=active && grip && y<3;
          pos.setXYZ(j,x+(pull?grip.x-X-1.67:0),y+(pull?grip.y-.50-2.57:0),z+(pull?grip.z-Z-b.z:0));
          continue;
        }
        const fixed=j>=b.tail && x>1.62, lower=j>=b.drop && j<b.tail && (j>=b.knot||y<3);
        pos.setXYZ(j,x+(fixed?0:dx),y+(lower?dy:0),z+(fixed?0:dz));
      }
    }
    pos.needsUpdate=true;
  }
  // A chalk tally on the east boards makes one sack readable even though
  // that deposit raises the surface of a 360-bushel store by less than 1 mm.
  let tally,canvas,lastUnits,lastCapacity;
  function showStock(units,capacity,near) {
    if(!near){ if(tally)tally.visible=false;return; }
    if(!tally){
      canvas=document.createElement('canvas');
      canvas.width=512;canvas.height=220;
      const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
      const material=new T.MeshBasicMaterial({map,toneMapped:false});
      tally=new T.Mesh(new T.PlaneGeometry(.94,.404),material);
      tally.name='Granary chalk tally';
      tally.position.set(X+.864,1.22,Z+bins[0]);tally.rotation.y=PI/2;
      root.add(tally);
    }
    tally.visible=true;
    if(units===lastUnits&&capacity===lastCapacity)return;
    lastUnits=units;lastCapacity=capacity;
    const c=canvas.getContext('2d');
    c.fillStyle='#362419';c.fillRect(0,0,512,220);
    c.strokeStyle='#986835';c.lineWidth=5;c.strokeRect(7,7,498,206);
    c.fillStyle='#ecd19d';c.font='bold 38px Georgia, serif';c.textAlign='center';
    c.fillText('GRAIN IN STORE',256,54);
    c.fillStyle='#fff2cf';c.font='bold 54px Georgia, serif';
    c.fillText((units/BUSHEL).toFixed(2)+' bushels',256,117,460);
    c.font='36px Georgia, serif';
    c.fillText(units.toLocaleString('en-US')+' measures',256,164,458);
    c.fillStyle='#725337';c.fillRect(30,182,452,10);
    c.fillStyle='#deb46d';c.fillRect(30,182,452*units/capacity,10);
    tally.material.map.needsUpdate=true;
  }
  update([0,0]);
  return {root,update,showStock,get fills(){ return beds.map(b=>b.fill); }};
}
