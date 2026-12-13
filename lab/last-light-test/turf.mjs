// Visual history is disposable. The simulation owns grip and the dirt load
// on each tire. Feed this once per physics step to avoid frame-rate gaps.
export function createTurf(look,views){
  const {THREE:T,road,scene}=look;
  const tireMats=views.map(view=>['fl','fr','rl','rr'].map(key=>{
    const rubber=view.materials.rubber;
    if(!rubber) return null;
    const copy=rubber.clone();
    view.parts('wheel_'+key+'_spin')?.traverse(o=>{
      if(o.material===rubber)o.material=copy;
    });
    return copy;
  }));
  const soil=new T.Color(0x655039);
  const temp=new T.Matrix4();
  const tufts=new Map(),flattened=new Set();
  const cell=(x,z)=>Math.floor(x)+','+Math.floor(z);
  scene.traverse(mesh=>{
    if(!mesh.isInstancedMesh || !mesh.userData.vergeTufts) return;
    for(let i=0;i<mesh.count;i++){
      mesh.getMatrixAt(i,temp);
      const x=temp.elements[12],z=temp.elements[14],key=cell(x,z);
      if(!tufts.has(key))tufts.set(key,[]);
      tufts.get(key).push({x,z,mesh,i});
    }
  });
  function crush(p){
    for(let u=-1;u<=1;u++)for(let v=-1;v<=1;v++){
      const group=tufts.get(cell(p.x+u,p.z+v));
      if(!group)continue;
      for(const t of group){
        if(flattened.has(t)||Math.hypot(p.x-t.x,p.z-t.z)>0.32)continue;
        t.mesh.getMatrixAt(t.i,temp);t.rest=temp.clone();
        temp.scale(new T.Vector3(1.18,0.09,1.18));
        t.mesh.setMatrixAt(t.i,temp);t.mesh.instanceMatrix.needsUpdate=true;
        flattened.add(t);
      }
    }
  }

  // One bounded ribbon buffer for all four wheels of every car. The shader
  // breaks the edges into patches of crushed vegetation and exposed soil.
  const size=4096;
  const geometry=new T.BufferGeometry();
  const pos=new T.BufferAttribute(new Float32Array(size*12),3).setUsage(T.DynamicDrawUsage);
  const uv=new T.BufferAttribute(new Float32Array(size*8),2).setUsage(T.DynamicDrawUsage);
  const tone=new T.BufferAttribute(new Float32Array(size*4),1).setUsage(T.DynamicDrawUsage);
  const indices=[];
  for(let i=0;i<size*4;i+=4)indices.push(i,i+1,i+2,i+2,i+1,i+3);
  geometry.setAttribute('position',pos);geometry.setAttribute('uv',uv);
  geometry.setAttribute('tone',tone);
  geometry.setIndex(indices);geometry.setDrawRange(0,0);
  const ruts=new T.Mesh(geometry,new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-3,
    vertexShader:`
      attribute float tone;
      varying float shade;
      varying vec2 st;
      void main(){shade=tone;st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
    `,
    fragmentShader:`
      varying float shade;
      varying vec2 st;
      float hash(vec2 p){
        vec3 t=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
        t+=dot(t,t.yzx+33.33);
        return fract((t.x+t.y)*t.z);
      }
      void main(){
        float grain=hash(floor(st*vec2(32.,74.)));
        float clump=hash(floor(st*vec2(7.,12.)));
        float width=abs(st.x)+grain*.20+clump*.25;
        float torn=1.-smoothstep(.63,1.18,width);
        float tread=step(.54,fract(st.y*10.+abs(st.x)*.9));
        vec3 dirt=mix(vec3(.044,.024,.011),vec3(.18,.11,.052),grain*.48+clump*.34+tread*.18);
        gl_FragColor=vec4(dirt*vec3(1.75,1.32,.95)*shade,torn*(.63+.23*grain));
        #include <colorspace_fragment>
      }
    `
  }));
  ruts.frustumCulled=false;ruts.visible=false;scene.add(ruts);
  const debris=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshStandardMaterial({roughness:1}),128);
  debris.frustumCulled=false;debris.visible=false;scene.add(debris);
  const chips=[],last=new Map();
  let written=0,seed=634;
  const random=()=> (seed=seed*16807%2147483647)/2147483647;
  function cut(prev,p,half){
    const j=written++%size,base=j*4;
    for(const [i,q] of [[0,prev],[2,p]]){
      const wear=Math.max(0,1-Math.min(Math.abs(q.l)-road.data.surface.curbEnd,road.data.walls.offset-Math.abs(q.l)));
      const patch=look.ground.zones(q.x,q.z,wear,q.l);
      for(const side of [-1,1]){
        const k=base+i+(side+1)/2;
        pos.setXYZ(k,q.x+q.rx*side*half,q.y+0.009+Math.tan(q.bank)*side*half,q.z+q.rz*side*half);
        uv.setXY(k,side,q.s);
        tone.setX(k,.74+.32*patch.dry+.16*patch.bare-.12*patch.health);
      }
    }
    tone.needsUpdate=pos.needsUpdate=uv.needsUpdate=true;
    geometry.setDrawRange(0,Math.min(size,written)*6);ruts.visible=true;
  }
  function update(cars,dt){
    cars.forEach((c,j)=>c.turf.forEach((contact,i)=>{
      const key=4*j+i;
      const mat=tireMats[j][i];
      if(mat) mat.color.copy(views[j].materials.rubber.color).lerp(soil,c.dirt[i]*0.65);
      if(!contact || c.speed<0.6){ last.delete(key);return }
      const p=road.sample(contact.s,contact.l), prev=last.get(key);
      const dist=prev?Math.hypot(p.x-prev.x,p.z-prev.z):0;
      if(prev && dist<0.075)return;
      last.set(key,p);
      crush(p);
      if(prev && dist<2){
        cut(prev,p,c.model.tireWidth*0.69);
        if(dist>0.4)crush(road.sample((p.s+prev.s)/2,(p.l+prev.l)/2));
      }
      if(c.speed<4 || chips.length>=128 || random()>Math.min(0.91,c.speed/33))return;
      const scatter=random()*3-1.5, kick=random()*0.20;
      chips.push({x:p.x,y:p.y+0.07,z:p.z,ground:p.y,
        vx:p.rx*scatter-c.vx*kick,vz:p.rz*scatter-c.vz*kick,vy:1+random()*Math.min(4,c.speed*0.15),
        size:0.009+random()*0.024,angle:random()*6.28,color:new T.Color(random()<0.28?0x687431:0x593414)});
    }));
    for(let i=chips.length-1;i>=0;i--){
      const q=chips[i];
      q.x+=q.vx*dt;q.z+=q.vz*dt;q.vy-=9.81*dt;q.y+=q.vy*dt;q.angle+=12*dt;
      if(q.y<q.ground)chips.splice(i,1);
    }
    debris.visible=chips.length>0;debris.count=chips.length;
    if(!chips.length)return;
    chips.forEach((q,i)=>{
      temp.makeRotationX(q.angle).scale(new T.Vector3(q.size,q.size*0.62,q.size*1.55));
      temp.setPosition(q.x,q.y,q.z);
      debris.setMatrixAt(i,temp);debris.setColorAt(i,q.color);
    });
    debris.instanceMatrix.needsUpdate=true;debris.instanceColor.needsUpdate=true;
  }
  function clear(){
    for(const t of flattened){
      t.mesh.setMatrixAt(t.i,t.rest); t.mesh.instanceMatrix.needsUpdate=true;
    }
    flattened.clear();last.clear();chips.length=written=0;
    ruts.visible=debris.visible=false;
    for(const [j,group] of tireMats.entries())for(const mat of group)if(mat)mat.color.copy(views[j].materials.rubber.color);
  }
  return {update,clear,stats:()=>({cuts:written,tufts:flattened.size,chips:chips.length})};
}
