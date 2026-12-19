// Tool coordinates are metres at the grip (the beater starts at its hinge).
// All the parts of a moving piece share one opaque, indexed draw.
const {sin, cos, PI} = Math, TAU = 2*PI;
const ash = [1.65,1.17,.73], hide = [.54,.29,.16], iron = [.48,.58,.7];
const steel = [1.02,1.9,3.33], edge = [3.9,5.9,8.2], brass = [2.45,1.43,.44];
const straw = [3.15,2.06,.78], grain = [4.22,2.68,.87];

function batch() {
  const p=[],uv=[],rgb=[],index=[];
  function point(x,y,z,u,v,col,k=1) {
    uv.push(u,v);
    rgb.push(col[0]*k,col[1]*k,col[2]*k);
    p.push(x,y,z);
    return p.length/3-1;
  }
  function join(a,b,n) {
    for(let i=0;i<n;i++,a++,b++) index.push(a,a+1,b, a+1,b+1,b);
  }
  // A swept profile with a UV seam. The separate end rings keep the end
  // grain flat and prevent a rounded highlight on a flat cut.
  function shaft(profile,col,n=10) {
    const ring=(z,r,k)=> {
      const row=p.length/3;
      for(let i=0;i<=n;i++) {
        const a=i*TAU/n;
        point(r*cos(a),r*sin(a),z,.18+i*.33/n,.2+z*.82,col,k*(1+.06*sin(3*a)));
      }
      return row;
    };
    let last;
    for(const [z,r,k=1] of profile) {
      const row=ring(z,r,k);
      if(last!==undefined) join(last,row,n);
      last=row;
    }
    for(const top of [false,true]) {
      const [z,r]=profile[top?profile.length-1:0];
      const c=point(0,0,z,.33,.2+z*.82,col,.63), row=ring(z,r,.78);
      for(let i=row;i<row+n;i++) {
        if(top) index.push(c,i,i+1);
        else index.push(c,i+1,i);
      }
    }
  }
  // Small faceted kernels, peened pins and the long ears of the sheaf.
  function seed(x,y,z,rx,ry,rz,angle,col,k=1) {
    const c=cos(angle),s=sin(angle), a=p.length/3;
    for(const [i,j] of [[1,0],[0,1],[-1,0],[0,-1]])
      point(x+rx*i*c-rz*j*s,y,z+rx*i*s+rz*j*c,.46+.015*i,.55+.013*j,col,k);
    const h=point(x,y+ry,z,.46,.58,col,k*1.35);
    const l=point(x,y-ry,z,.46,.51,col,k*.55);
    for(let i=0;i<4;i++) {
      const m=a+i,n=a+(i+1)%4;
      index.push(h,n,m,l,m,n);
    }
  }
  return {p,uv,rgb,index,point,join,shaft,seed};
}

function sickle(b) {
  b.shaft([[-.104,.014],[-.099,.019],[-.083,.019],[-.069,.016],[-.03,.014],
    [.019,.0155],[.065,.014],[.081,.015]],ash);
  b.shaft([[.068,.015],[.071,.017],[.075,.017],[.077,.016],[.092,.016],[.095,.011]],iron);
  b.shaft([[-.099,.019],[-.096,.0198],[-.091,.0198],[-.09,.019]],brass);
  b.shaft([[-.108,.003],[-.106,.007],[-.103,.007]],iron,8);
  for(const z of [-.062,.048])for(const s of [-1,1])b.seed(0,s*.015,z,.004,.002,.004,0,brass);

  // The blunt outer spine transitions to blue steel, then a narrow bright
  // grind on the inside of the hook. Keep a stout tang inside the ferrule.
  const profile=[[-.5,-1,iron],[-.21,-.9,steel],[.31,-.48,steel],[.5,0,edge],
    [.31,.48,steel],[-.21,.9,steel],[-.5,1,iron],[-.5,-1,iron]];
  let last;
  for(let i=0;i<=24;i++) {
    const f=i/24,a=f*3.46, c=cos(a),s=sin(a);
    const x=.15*(1-c),z=.134+.15*s;
    const w=.012*(1-f)+.031*sin(PI*f)**.82+.002;
    const row=b.p.length/3;
    for(const [u,v,col] of profile)
      b.point(x+w*u*c,.0032*v*(1-.68*f),z-w*u*s,.38+u*.055,.31+f*.12,col);
    if(last!==undefined)b.join(last,row,7);
    else {
      const neck=b.p.length/3;
      for(const [u,v,col] of profile)b.point(.014*u,.0032*v,.089,.38+u*.055,.27,col);
      b.join(neck,row,7);
    }
    last=row;
  }
  const tip=b.point(.289,0,.076,.41,.44,edge);
  for(let i=0;i<7;i++)b.index.push(last+i,last+i+1,tip);
}

function flail(b,beater) {
  // The short, heavier piece is thicker towards the striking end.
  if(beater) {
    b.shaft([[.046,.016],[.07,.019],[.14,.016],[.29,.023],[.43,.026],
      [.493,.027],[.515,.024,.8],[.52,.018,.65]],ash);
    b.shaft([[.044,.017],[.049,.021],[.082,.021],[.086,.018]],hide);
    b.shaft([[.454,.026],[.457,.0275],[.467,.0275],[.47,.026]],iron);
  } else {
    b.shaft([[-.22,.014],[-.215,.018],[-.20,.018],[-.184,.015],[-.08,.014],
      [.02,.0155],[.16,.014],[.48,.017],[.624,.015],[.703,.017],[.723,.014]],ash);
    b.shaft([[-.068,.015],[-.063,.0165],[-.053,.0165],[.052,.016,.72],[.061,.017],[.065,.015]],hide);
    b.shaft([[.669,.016],[.672,.019],[.719,.019],[.727,.013]],hide);
  }
  const collar=beater ? .064 : .697;
  for(const z of [collar-.011,collar+.011]) b.shaft([[z-.002,.022],[z+.002,.022]],brass,8);
  // Leather eyes in perpendicular planes. The outer edges meet at the
  // hinge so both pieces can rotate about their agreed joint.
  const mid=beater ? .027 : .743;
  for(let i=0;i<=16;i++) {
    const a=i*TAU/16, row=b.p.length/3;
    for(let j=0;j<=6;j++) {
      const d=j*TAU/6,r=.02+.007*cos(d);
      const x=sin(a)*r,y=.009*sin(d);
      b.point(beater?-y:x,beater?x:y,mid+r*cos(a),.18+i*.012,.5+j*.012,hide,1.2+.33*cos(d));
    }
    if(i)b.join(row-7,row,6);
  }
}

function scoop(b) {
  b.shaft([[-.092,.013],[-.087,.019],[-.071,.018],[-.054,.015],[.036,.016],[.066,.023],[.088,.022]],ash);
  const n=20;
  let last;
  // Steam-bent wall, rolled lip, shadow inside the rim, and the grain
  // piled up from the inner wall. Run the timber grain around the hoop.
  for(const [y,r,col,k] of [[-.059,.11,ash,.6],[-.054,.12,ash,.82],
    [.049,.138,ash,1],[.065,.14,ash,.87],[.07,.138,ash,1.38],
    [.07,.13,ash,1.33],[.065,.129,ash,.82],[.027,.122,ash,.48],[.03,.121,grain,.68]]) {
    const row=b.p.length/3;
    for(let i=0;i<=n;i++) {
      const a=TAU*i/n;
      const u=col===grain ? .44+.012*cos(a) : .44+1.3*y;
      const v=col===grain ? .46+.015*sin(a) : i/n;
      b.point(cos(a)*r,y,.21-sin(a)*r,u,v,col,k*(1+.09*sin(a*4)));
    }
    if(col===grain){
      const floor=b.point(0,-.025,.21,.2,.5,ash,.44);
      for(let i=0;i<n;i++)b.index.push(floor,last+i,last+i+1);
    }
    else if(last!==undefined)b.join(last,row,n);
    else {
      const base=b.point(0,y,.21,.2,.5,ash,.45);
      for(let i=0;i<n;i++)b.index.push(base,row+i+1,row+i);
    }
    last=row;
  }
  for(const y of [-.038,.041]) {
    const row=b.p.length/3;
    for(const dy of [-.004,.004])for(let i=0;i<=n;i++) {
      const a=TAU*i/n,r=.121+(.054+y+dy)*.175;
      b.point(cos(a)*r,y+dy,.21-sin(a)*r,.2+i/n,.38+dy,hide);
    }
    b.join(row,row+n+1,n);
  }
  b.emptyEnd=b.index.length;
  const centre=b.point(0,.054,.21,.44,.46,grain);
  for(let i=0;i<n;i++)b.index.push(centre,last+i,last+i+1);
  for(let i=0;i<36;i++) {
    const a=i*2.39996, f=Math.sqrt((i+.3)/36);
    b.seed(.114*f*cos(a),.055-.0225*f,.21+.114*f*sin(a),.006,.003,.003,
      i*1.7,grain,1.05+.22*cos(i*1.3));
  }
}

function sheaf(b) {
  const n=12;
  let last;
  for(const [y,r,k] of [[-.366,.099,.82],[-.25,.084,.9],[-.012,.053,.75],
    [.016,.054,.77],[.24,.089,1],[.294,.094,.94]]) {
    const row=b.p.length/3;
    for(let i=0;i<=n;i++) {
      const a=i*TAU/n, radius=r*(1+.075*sin(5*a));
      const h=y+(y<-.3 ? .014*cos(5*a) : y>.29 ? .018*cos(5*a) : 0);
      b.point(radius*cos(a),h,-radius*sin(a),i/n,.70-y*.45,straw,k*(1+.19*sin(a*5)));
    }
    if(last!==undefined) b.join(last,row,n);
    else {
      const base=b.point(0,-.364,0,.5,.3,straw,.92);
      for(let i=0;i<n;i++)b.index.push(base,row+i+1,row+i);
    }
    last=row;
  }
  const centre=b.point(0,.317,0,.5,.26,straw);
  for(let i=0;i<n;i++)b.index.push(centre,last+i,last+i+1);
  // Loose stems flare from the binding towards the cut ends.
  for(let i=0;i<12;i++) {
    const a=i*2.39996,c=cos(a),s=sin(a);
    const v=b.point(.051*c,.007,.051*s,.17,.28,straw,.8);
    for(const d of [-.009,.009])b.point(.096*c-d*s,-.29,.096*s+d*c,.18+d,.12,straw);
    b.point(.13*c,-.348+.027*cos(i),.13*s,.18,.04,straw);
    b.index.push(v,v+1,v+2,v+1,v+3,v+2);
  }
  // Cross small sprays of the field's stalk texture amongst solid ears.
  // Use v=0 at the tips, like the standing crop.
  for(let i=0;i<16;i++) {
    const a=i*2.39996,r=.084*Math.sqrt(i/15),x=r*cos(a),z=r*sin(a);
    const h=.406+.024*cos(i*1.31);
    for(const tilt of [a+.45,a+2.02]) {
      const v=b.p.length/3;
      for(const top of [false,true])for(const side of [-1,1]) {
        const d=side*(top ? .038 : .023), f=top ? 1.06 : .66;
        b.point(x*f+d*cos(tilt),top?h:.208,z*f+d*sin(tilt),
          (i*7%21)/26+(side+1)*.083,top? .015:.67,straw,top ? 1.1 : .93);
      }
      b.index.push(v,v+1,v+2,v+2,v+1,v+3);
    }
    if(i%2===0)b.seed(x,h-.061,z,.006,.032,.006,a,grain,.46);
  }
  // Binding straw and knot.
  b.looseEnd=b.index.length;
  for(const [j,y] of [-.024,-.014,.012,.022].entries()) {
    const row=b.p.length/3,r=(j===1||j===2) ? .062 : .059;
    for(let i=0;i<=n;i++) {
      const a=TAU*i/n;
      b.point(r*cos(a),y+.007*sin(a),-r*sin(a),i/n,.22+j*.018,hide,j===2?1.8:1);
    }
    if(j)b.join(row-n-1,row,n);
  }
  b.seed(0,-.008,.063,.017,.019,.012,0,brass);
}

export function makeHarvestGear({THREE,tex},lit) {
  function mesh(name,build,map='rough_wood.webp',roughness=.8) {
    const b=batch();
    build(b);
    const geo=new THREE.BufferGeometry();
    for(const [key,data,size] of [['position',b.p,3],['uv',b.uv,2],['color',b.rgb,3]])
      geo.setAttribute(key,new THREE.Float32BufferAttribute(data,size));
    geo.setIndex(b.index);
    if(b.looseEnd)geo.userData.looseEnd=b.looseEnd;
    if(b.emptyEnd)geo.userData.emptyEnd=b.emptyEnd;
    geo.computeVertexNormals();
    const mat=lit(new THREE.MeshStandardMaterial({map:tex('tex/'+map),
      alphaTest:build===sheaf ? .35 : 0,vertexColors:true,roughness,side:THREE.DoubleSide}));
    const o=new THREE.Mesh(geo,mat);
    o.name=name;
    return o;
  }
  return {
    sickle:mesh('Harvest sickle',sickle,'rough_wood.webp',.53),
    staff:mesh('Flail staff',b=>flail(b,false)),
    beater:mesh('Flail beater',b=>flail(b,true)),
    scoop:mesh('Bentwood measure',scoop),
    sheaf:mesh('Bound wheat',sheaf,'stalks.png',.95),
  };
}
