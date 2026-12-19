// Hugh faces +Z. Distances are in metres from his feet. The grip on the
// folded edge stays fixed while the weight below it swings with his stride.
export function makeSeedBag({THREE,tex},lit) {
  const root=new THREE.Group();
  root.name='Seed bag';
  const cloth=batch(), leather=batch();
  function batch(){ return {p:[],uv:[],rgb:[],faces:[]}; }
  function vertex(b,x,y,z,u,v,tint,k=1) {
    b.uv.push(u,v);
    b.rgb.push(tint[0]*k,tint[1]*k,tint[2]*k);
    return b.p.push(x,y,z)/3-1;
  }
  function join(b,a,c,n) {
    for(let i=0;i<n;i++) b.faces.push(a+i,c+i,c+i+1,a+i,c+i+1,a+i+1);
  }
  const flax=[1.28,1.29,1.21], bark=[.82,.69,.54], woad=[.29,.54,.72];
  const N=24, tau=2*Math.PI, {sin,cos}=Math;
  const angle=i=>tau*(i-1)/N;
  // The front sags beneath the two tied ends. Leave a level, clear well
  // below the fold so the grain can settle as the sower empties the bag.
  const lip=a=>.009*cos(a)-.018*Math.max(0,sin(a))+.004*sin(3*a+.4);
  const pleat=a=>.005*sin(5*a+.2)+.003*cos(9*a)-.002*sin(3*a);
  const profile=[
    // height, half-width, half-depth, drape, crease, shading
    [.803,.064,.047,0,.5,.45],[.817,.110,.082,.12,1,.65],
    [.860,.143,.106,.2,.8,.81],[.922,.151,.113,.23,.5,.96],
    [.978,.147,.108,.50,1,.84],[1.016,.139,.099,.93,1,.68],
    [1.012,.149,.108,1,.6,.79],[1.018,.149,.109,1,.6,1.09],
    [1.038,.144,.104,1,.65,1.01],[1.047,.142,.102,1,.5,1.14],
    [1.050,.135,.097,1,.35,1.20],[1.044,.127,.091,1,.3,.82],
    [1.028,.122,.087,1,.15,.54],[.878,.122,.087,0,.15,.29],
    [.840,.078,.059,0,.2,.27]
  ];
  let previous;
  for(const [j,[y,w,d,sag,fold,shade]] of profile.entries()) {
    const row=cloth.p.length/3;
    for(let i=0;i<=N;i++) {
      const a=angle(i), f=fold*pleat(a);
      let x=.09+(w+f)*cos(a), h=y+sag*lip(a), z=.325+(d+f)*sin(a);
      if(j===10 && (i===0||i===N)) { x=.22; h=1.06; z=.30; }
      vertex(cloth,x,h,z,i/N*2,(.26-Math.abs(y-1.05))/.42,flax,shade*(1+f*19));
    }
    if(j) join(cloth,previous,row,N);
    previous=row;
  }
  const bottom=vertex(cloth,.09,.8,.325,.5,.5,flax,.45);
  const floor=vertex(cloth,.09,.836,.325,.5,.5,flax,.21);
  for(let i=0;i<N;i++) cloth.faces.push(bottom,i,i+1,floor,previous+i+1,previous+i);

  // A narrow hide cord runs around the turned hem.
  for(let i=0;i<=N;i++) {
    const a=angle(i),row=leather.p.length/3, f=.63*pleat(a);
    for(let k=0;k<=4;k++) {
      const b=k*tau/4, r=.0035*cos(b);
      vertex(leather,.09+(.147+f+r)*cos(a),1.027+lip(a)+.0035*sin(b),
        .325+(.107+f+r)*sin(a),i/N*2,k*.014,bark,1+.18*cos(i*2));
    }
    if(i) join(leather,row-5,row,4);
  }
  // The woven sling runs up his chest, over the right shoulder and around
  // his back to the left hip. Width vectors turn with the wearer's body.
  const path=[
    [.016,.98,.234,1,0,-.6],[.013,1.027,.23,1,0,-.55],
    [.002,1.078,.192,1,.35,-.3],[-.04,1.17,.166,1,.44,0],
    // Follow the lowered working shoulder, including the slope to his arm.
    [-.092,1.277,.151,1,.32,0],[-.119,1.334,.12,1,.23,0],
    [-.131,1.369,.083,1,.23,0],[-.134,1.382,.043,1,.28,0],
    [-.133,1.373,.002,1,.27,0],[-.121,1.35,-.038,1,.39,0],
    [-.073,1.299,-.081,1,.77,0],[.025,1.219,-.10,1,.86,0],
    [.143,1.100,-.075,.9,1,.35],[.182,1.059,-.017,.31,1,.35],
    [.199,1.036,.07,.12,1,.2],[.209,1.019,.161,0,1,.16],
    [.202,1.008,.253,-.25,1,.08],[.206,.995,.275,-.42,1,.3]
  ];
  let length=0;
  for(let i=0;i<path.length;i++) {
    const [x,y,z,dx,dy,dz]=path[i], axis=.026/Math.hypot(dx,dy,dz);
    if(i) {
      const [a,b,c]=path[i-1];
      length+=Math.hypot(x-a,y-b,z-c);
    }
    const first=cloth.p.length/3;
    for(const u of [-.84,-.59,-.50,.50,.59,.84]) {
      const edge=Math.abs(u), color=edge===.59?woad:flax;
      vertex(cloth,x+axis*dx*u,y+axis*dy*u,z+axis*dz*u,u*.065,length*2.5,color,.94+.04*sin(i*2));
    }
    if(i) join(cloth,first-6,first,5);
    const trim=leather.p.length/3;
    for(const u of [-1,-.84,.84,1])
      vertex(leather,x+axis*dx*u,y+axis*dy*u,z+axis*dz*u,u*.06,length*2,bark);
    if(i) for(const j of [0,2]) join(leather,trim-4+j,trim+j,1);
  }
  // Two leather keepers fold back through the mouth at the sling ends.
  for(const a of [-tau/3,-tau/8]) {
    let last;
    for(const [h,w,d,half] of [[.98,.146,.107,.012],[.993,.16,.122,.018],
        [1.024,.16,.12,.016],[1.05,.149,.109,.017],[1.054,.132,.095,.016],
        [1.046,.121,.086,.015],[1.026,.123,.089,.011]]) {
      const row=leather.p.length/3;
      for(const u of [-half,half]) vertex(leather,.09+w*cos(a)-u*sin(a),h+lip(a),
        .325+d*sin(a)+u*cos(a),u*3,h*2,bark,1.25);
      if(last!=null) join(leather,last,row,1);
      last=row;
    }
  }

  // A slightly heaped surface plus individual kernels from the same draw.
  // The kernel positions are deterministic so the heap can sink intact.
  const firstGrain=cloth.p.length/3, solid=cloth.faces.length, wheat=[1.52,1.04,.395];
  const centre=vertex(cloth,.09,1.019,.325,.5,.5,wheat);
  for(let i=0;i<N;i++) {
    const a=angle(i);
    vertex(cloth,.09+.125*cos(a),.999,.325+.090*sin(a),
      .5+.42*cos(a),.5+.32*sin(a),wheat,.65+.10*sin(3*a));
    cloth.faces.push(centre,centre+1+(i+1)%N,centre+1+i);
  }
  for(let i=0;i<82;i++) {
    const a=i*2.39996, r=.925*Math.sqrt((i+.5)/82);
    const x=.09+.12*r*cos(a), z=.325+.085*r*sin(a), y=1.019-.02*r+.001;
    const ca=cos(i*1.37),sa=sin(i*1.37), start=cloth.p.length/3;
    for(const [u,v,h] of [[1,0,0],[0,1,0],[-1,0,0],[0,-1,0],[0,0,1],[0,0,-1]]) {
      vertex(cloth,x+.0047*u*ca-.0022*v*sa,y+.002*h,z+.0047*u*sa+.0022*v*ca,
        .46+u*.01,.5+v*.005,wheat,(1.15+.16*cos(i))*(1+.16*h));
    }
    for(let j=0;j<4;j++) {
      const m=start+j,n=start+(j+1)%4;
      cloth.faces.push(start+4,n,m,start+5,m,n);
    }
  }
  function draw(b,name,map,roughness) {
    const geo=new THREE.BufferGeometry();
    for(const [key,values,size] of [['position',b.p,3],['uv',b.uv,2],['color',b.rgb,3]])
      geo.setAttribute(key,new THREE.Float32BufferAttribute(values,size));
    geo.setIndex(b.faces);
    geo.computeVertexNormals();
    const mat=lit(new THREE.MeshStandardMaterial({
      map:tex('tex/'+map+'.webp'),normalMap:tex('tex/'+map+'_nor.webp',{srgb:false}),
      roughness,vertexColors:true,side:THREE.DoubleSide
    }));
    const mesh=new THREE.Mesh(geo,mat);
    mesh.name=name;
    root.add(mesh);
    return geo;
  }
  const body=draw(cloth,'Linen and seed','hessian_230',.94);
  draw(leather,'Hide edging','brown_leather',.66);
  const position=body.attributes.position;
  position.setUsage(THREE.DynamicDrawUsage);
  let depth=0,swing=0;
  function update(fill=1,sway=0) {
    // Keep the last handful within reach over the folded lip.
    const drop=(1-Math.max(0,Math.min(fill,1)))*.05;
    const dx=Math.max(-1,Math.min(1,sway))*.016;
    if(drop===depth && dx===swing) return;
    depth=drop; swing=dx;
    body.setDrawRange(0,fill<=0?solid:cloth.faces.length);
    for(let i=0;i<position.count;i++) {
      const y=cloth.p[3*i+1]-(i>=firstGrain?drop:0);
      const weight=Math.max(0,(.972-y)/.172);
      position.setXYZ(i,cloth.p[3*i]+weight*dx,y,cloth.p[3*i+2]+weight*Math.abs(dx)*.32);
    }
    position.needsUpdate=true;
  }
  return {root,update};
}
