// A sack stands on its local origin. Its cloth, twine and kernels share one
// indexed mesh. Only positions and normals move when the load changes.
const materials=new WeakMap();
const {sin,cos,PI}=Math;
const N=20, turn=2*PI;
const linen=[1.04,1.00,.90], seam=[.68,.51,.34], cord=[.39,.24,.115], corn=[1.69,1.12,.39];
// The grain line divides the loaded belly (0..1) from the slack neck
// (1..2). Width, gathered width, crease amplitude and baked fold shade.
const rings=[
  [0,.61,.61,.20,.44],[.04,.83,.83,.58,.67],[.17,.97,.97,.55,.90],
  [.33,1,1,.30,.96],[.405,.98,.98,.80,.75],[.46,1,1,.52,1],
  [.68,.99,.99,.39,.98],[.81,.97,.97,.73,.86],[1,.89,.89,.87,.97],
  [1.20,.85,.65,1,.79],[1.39,.85,.31,1,.66],[1.48,.86,.19,1,.52],
  [1.57,.88,.245,1,.86],[1.86,.93,.43,1,1.08],[1.97,.93,.45,1,1.16],
  [2,.88,.405,.93,1.25],[1.94,.835,.355,.85,.75],[1.49,.81,.004,.5,.30]
];
const grainRow=8, neck=11, rim=15;
const clamp=x=>Math.max(0,Math.min(1,x));

export function makeClothSack({THREE,tex},lit,variant=0) {
  let mat=materials.get(lit);
  if(!mat) {
    mat=lit(new THREE.MeshStandardMaterial({
      map:tex('tex/hessian_230.webp'),normalMap:tex('tex/hessian_230_nor.webp',{srgb:false}),
      vertexColors:true,side:THREE.DoubleSide,roughness:.94
    }));
    materials.set(lit,mat);
  }
  const phase=variant*2.39996+.37, hand=variant%2?-1:1;
  const mouth=new THREE.Vector3(), geo=new THREE.BufferGeometry();
  const root=new THREE.Mesh(geo,mat);
  root.name='Cloth sack '+variant;
  const uv=[],rgb=[],faces=[];
  const count=()=>uv.length/2;
  function vertex(u,v,color,k=1) {
    uv.push(u,v);
    rgb.push(color[0]*k,color[1]*k,color[2]*k);
  }
  function stitch(i,j,n) {
    for(let k=0;k<n;k++) faces.push(i+k,j+k,j+k+1,i+k,j+k+1,i+k+1);
  }
  const at=(i,j)=>i*(N+1)+j;
  const angles=Array.from({length:N+1},(_,j)=>{
    const a=j*turn/N;
    return {a,x:cos(a),z:sin(a),fold:sin(6*a+phase)+.48*cos(9*a-2*phase),
      sag:.013*sin(3*a+phase)-.008*sin(a)+.004*cos(7*a-phase)};
  });
  const high=Math.max(...angles.map(v=>v.sag));
  for(let i=0;i<rings.length;i++) {
    const [t,,,wrinkle,shade]=rings[i];
    for(let j=0;j<=N;j++) {
      const f=angles[j];
      vertex(3*j/N+variant*.31,.12+(t<=1?t*1.05:1.05+(t-1)*.39),linen,
        shade*(1+.114*f.fold*wrinkle)*(j%(N/2)===0?.76:1));
    }
    if(i) stitch(at(i-1,0),at(i,0),N);
  }
  const floor=count();
  vertex(.5,.5,linen,.36);
  for(let j=0;j<N;j++) faces.push(floor,j,j+1);
  // Narrow folded seams run up the two gussets and disappear under the tie.
  const seams=count();
  for(let side=0;side<2;side++) for(let i=0;i<=neck;i++) {
    if(i) stitch(count()-2,count(),1);
    vertex(.31,i*.12,seam,1.45);vertex(.33,i*.12,seam,.81);
  }
  const band=count();
  for(let j=0;j<=N;j++) {
    if(j) stitch(count(),count()-5,4);
    for(let k=0;k<=4;k++) vertex(j*.082,k*.014,cord,.95+.25*cos(3*j+k));
  }
  // A loop and two uneven tails tied at the front of the sack.
  const knot=count();
  const strings=[
    [[0,0,0],[-.022,.018,.009],[-.040,.012,.014],[-.032,-.003,.013],[0,0,.004]],
    [[-.004,.002,0],[.010,-.010,.009],[.033,-.047,.012],[.043,-.069,.018]],
    [[.005,0,.004],[-.007,-.012,.013],[-.018,-.039,.015],[-.011,-.086,.024]]
  ];
  for(const line of strings) for(let i=0;i<line.length;i++) {
    if(i) stitch(count()-4,count(),3);
    for(let k=0;k<=3;k++) vertex(k*.016,i*.08,cord,1.14);
  }
  // The tiny cinched aperture is plugged by folded cloth when tied.
  // Keep these triangles first so an open sack can skip them in one draw.
  const plug=count(),seal=[];
  vertex(.5,.5,seam,.25);
  for(let j=0;j<N;j++) seal.push(plug,at(rings.length-1,j+1),at(rings.length-1,j));
  faces.unshift(...seal);
  const solid=faces.length, heap=count();
  vertex(.5,.5,corn,1.06);
  for(let j=0;j<N;j++) {
    vertex(.5+.38*angles[j].x,.5+.34*angles[j].z,corn,.7+.12*sin(j*5));
    faces.push(heap,heap+1+(j+1)%N,heap+1+j);
  }
  const kernels=Array.from({length:34},(_,i)=>{
    const a=i*2.39996+phase,r=.74*Math.sqrt((i+.5)/34),start=count();
    for(let k=0;k<6;k++) vertex(.46+cos(k)*.01,.57+sin(k)*.01,corn,1.16+.24*sin(i));
    for(let j=0;j<4;j++) {
      const m=start+j,n=start+(j+1)%4;
      faces.push(start+4,n,m,start+5,m,n);
    }
    return {start,r,x:r*cos(a),z:r*sin(a),c:cos(a*1.35),s:sin(a*1.35)};
  });
  const p=new THREE.BufferAttribute(new Float32Array(3*count()),3);
  geo.setAttribute('position',p.setUsage(THREE.DynamicDrawUsage));
  geo.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
  geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  geo.setIndex(faces);
  // Conservative through all poses, including a slumped empty sack.
  geo.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,.31,0),.49);
  let oldFill,oldTie,oldLift;
  function update(fill=1,tie=1,lift=0) {
    fill=clamp(fill); tie=clamp(tie); lift=clamp(lift);
    if(fill===oldFill && tie===oldTie && lift===oldLift) return;
    oldFill=fill; oldTie=tie; oldLift=lift;
    const slack=1-fill, spread=slack*(1-lift);
    const lean=hand*(.009+.119*spread)*(.89+.11*cos(phase));
    const grain=.043+.393*fill+.012*lift;
    const top=.60-.36*slack+.026*lift-high;
    const width=.205+.06*spread-.016*lift, depth=.183+.026*spread-.014*lift;
    const cx=lean*.38, cz=.012*sin(phase);
    mouth.set(lean,top,.021*sin(phase)+spread*.032);
    for(let i=0;i<rings.length;i++) {
      const [t,open,closed,wrinkle]=rings[i], h=Math.max(t-1,0);
      const y=t<=1?grain*t:grain+(top-grain)*h;
      const x=t<=1?cx*t:cx+(mouth.x-cx)*h;
      const z=t<=1?cz*t:cz+(mouth.z-cz)*h;
      // The bottom rounds under load. The upper belly pulls in under
      // the grip, while an unsupported bag buckles towards one side.
      const hanging=lift*(-.23*Math.max(0,1-t*3)+.06*sin(t*PI*1.8)*(1-h));
      const radius=open+(closed-open)*tie+hanging*(t<=1?1:0);
      for(let j=0;j<=N;j++) {
        const {a,x:dx,z:dz,fold,sag}=angles[j];
        const pleats=wrinkle*(.047*fold+.033*sin(a*4+t*6+phase))*(1+tie*h*2);
        const gusset=Math.pow(Math.abs(dx),18)*(.027+slack*.115);
        const r=radius*(1+pleats-gusset);
        const ripple=(.006+.018*spread)*sin(2*a+phase+t*7);
        const hem=t>=1?Math.min(1,h*h)*sag:0;
        const wave=t<=1?Math.min(1,grain*9)*sin(PI*t)*ripple:(1-h)*h*ripple;
        p.setXYZ(at(i,j),x+width*r*dx,y+hem+wave,z+depth*r*dz);
      }
    }
    p.setXYZ(floor,0,0,0);
    let k=seams;
    for(const j of [0,N/2]) for(let i=0;i<=neck;i++) {
      const id=at(i,j),x=p.getX(id)+(j?-.002:.002);
      for(const side of [-1,1]) p.setXYZ(k++,x,p.getY(id),p.getZ(id)+(j?-1:1)*side*.004);
    }
    for(let j=0;j<=N;j++) {
      const id=at(neck,j),{x,z}=angles[j];
      for(let l=0;l<=4;l++) {
        const a=l*PI/2,d=.003+.005*cos(a);
        p.setXYZ(band+5*j+l,p.getX(id)+x*d,p.getY(id)+.005*sin(a),p.getZ(id)+z*d);
      }
    }
    const anchor=at(neck,N/4);
    k=knot;
    for(const line of strings) for(const [x,y,z] of line) {
      // Tails lie out over the sloping full shoulder after it is cinched.
      const drape=Math.max(0,-y)*tie;
      for(let l=0;l<4;l++) {
        const a=l*turn/3;
        p.setXYZ(k++,p.getX(anchor)+x+.004*cos(a),p.getY(anchor)+y*.65+.002*sin(a),
          p.getZ(anchor)+.006+z+1.67*drape+.004*sin(a));
      }
    }
    p.setXYZ(plug,cx+(mouth.x-cx)*.49,grain+(top-grain)*.49-.003,cz+(mouth.z-cz)*.49);
    const mound=.017*Math.min(1,fill*8);
    p.setXYZ(heap,cx,grain+mound,cz);
    for(let j=0;j<N;j++) p.copyAt(heap+1+j,p,at(grainRow,j));
    for(const {start,r,x,z,c,s} of kernels) {
      const mx=cx+width*.89*x,mz=cz+depth*.89*z,my=grain+mound*(1-r)+.001;
      p.setXYZ(start,mx+.005*c,my,mz+.005*s);
      p.setXYZ(start+1,mx-.0025*s,my,mz+.0025*c);
      p.setXYZ(start+2,mx-.005*c,my,mz-.005*s);
      p.setXYZ(start+3,mx+.0025*s,my,mz-.0025*c);
      p.setXYZ(start+4,mx,my+.0025,mz);
      p.setXYZ(start+5,mx,my-.0025,mz);
    }
    const first=tie===1?0:seal.length;
    geo.setDrawRange(first,(fill===0||tie===1?solid:faces.length)-first);
    p.needsUpdate=true;
    geo.computeVertexNormals();
    if(geo.boundingBox) geo.computeBoundingBox();
  }
  update();
  return {root,update,mouth};
}
