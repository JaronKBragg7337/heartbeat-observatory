// Kitchen plot in metres, +Y up. One fixed batch for soil and hurdles, then
// one batch per crop. Growth and breeze move vertices without rebuilding it.
export function makeCottageBeds({THREE:T,tex,DIR,U}) {
  const group=new T.Group();
  group.name='Cottage kitchen plot';
  const {sin,cos,PI}=Math, tau=2*PI, V=(x,y,z)=>new T.Vector3(x,y,z);
  let seed=1729;
  const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const jitter=n=>(rnd()*2-1)*n;
  const along=(o,a,r,h,w=0)=>V(o.x+r*cos(a)-w*sin(a),o.y+h,o.z+r*sin(a)+w*cos(a));
  const blend=(a,b,t)=>a.clone().lerp(b,t);
  const clock={value:0}, growth=Array.from({length:5},()=>({value:1}));
  const sun={value:DIR??V(.44,-.8,.4).normalize()};
  const earth={value:tex('tex/brown_mud_dry.webp')};
  const names=['Peas','Broad beans','Onions','Leeks','Cabbages'];
  const tint=new T.Color();
  let pos=[],rgb=[],roots=[],buds=[],index=[],root=V(0,0,0),pivot=root,birth=-1;
  function grow(point,delay=-1) { pivot=point;birth=delay; }
  function vertex(p,colour,shade=1) {
    tint.setHex(colour);
    pos.push(p.x,p.y,p.z);rgb.push(tint.r*shade,tint.g*shade,tint.b*shade);
    roots.push(root.x,root.y,root.z);buds.push(pivot.x,pivot.y,pivot.z,birth);
    return pos.length/3-1;
  }
  function quad(a,b,c,d) { index.push(a,b,c,a,c,d); }
  function finish(row) {
    const geo=new T.BufferGeometry();
    const attr=(name,data,size=3)=>geo.setAttribute(name,new T.Float32BufferAttribute(data,size));
    attr('position',pos);attr('color',rgb);attr('bedRoot',roots);attr('bud',buds,4);
    geo.setIndex(index);geo.computeVertexNormals();
    geo.computeBoundingSphere();geo.boundingSphere.radius+=.06;
    // Diffuse light through thin leaves. Directional shading at each vertex
    // keeps specular pinpoints off the moving foliage on small screens.
    const mat=new T.ShaderMaterial({vertexColors:true,side:T.DoubleSide,
      uniforms:{bedAge:growth[row]??{value:1},bedClock:clock,bedSun:sun,earth,exposure:U?.exposure??{value:.58}},
      defines:row<0?{HURDLES:1}:{},
      vertexShader:`
        uniform vec3 bedSun;
        attribute vec3 bedRoot;
        attribute vec4 bud;
        uniform float bedAge,bedClock;
        varying vec3 tone;
        #ifdef HURDLES
          varying vec3 soil;
        #endif
        void main(){
          vec3 transformed=position;
          float light=dot(mat3(modelMatrix)*normal,-bedSun);
          #ifdef HURDLES
          soil=vec3(mat2(.77,.42,-.42,.77)*position.xz,bedRoot.y);
          tone=color*(vec3(.59,.64,.71)+vec3(1.25,1.01,.78)*max(light,0.));
          #else
          float unfold=smoothstep(bud.w,bud.w+.22,bedAge);
          vec3 p=mix(bud.xyz,position,unfold)-bedRoot;
          float stage=bedAge*(1.46-.46*bedAge);
          float width=.5+.5*stage;
          p*=vec3(width,.22+.78*stage,width);
          float breeze=sin(bedClock*1.8+(bedRoot.z+p.z)*2.+bedRoot.x*1.15)+.36*sin(bedClock*3.5+(bedRoot.x+p.x)*3.);
          p.xz+=vec2(.010,.006)*p.y*breeze;
          transformed=bedRoot+p;
          tone=color*(vec3(.79,.89,.94)+vec3(1.82,1.50,1.14)*abs(light));
          tone*=.58+.42*smoothstep(.0,.43,p.y);
          #endif
          gl_Position=projectionMatrix*modelViewMatrix*vec4(transformed,1.);
        }`,
      fragmentShader:`
        uniform float exposure;
        varying vec3 tone;
        #ifdef HURDLES
          uniform sampler2D earth;
          varying vec3 soil;
        #endif
        void main(){
          vec3 c=tone;
          #ifdef HURDLES
          if(soil.z<0.) c*=texture2D(earth,soil.xy).rgb;
          #endif
          gl_FragColor=vec4(c*exposure,1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`});
    const mesh=new T.Mesh(geo,mat);
    mesh.name=names[row]??'Earth, hazel rods and flax ties';
    group.add(mesh);
    pos=[];rgb=[];roots=[];buds=[];index=[];
  }

  // Tapered stems, stakes and ties. Leave the buried end open.
  function rod(a,b,r,q,colour,n=3,cap=false) {
    const d=b.clone().sub(a).normalize();
    const u=V(0,0,1).cross(d).normalize(),v=d.clone().cross(u);
    const base=pos.length/3;
    for(let j=0;j<2;j++)for(let k=0;k<n;k++) {
      const angle=tau*k/n,R=j?q:r;
      vertex((j?b:a).clone().addScaledVector(u,R*cos(angle)).addScaledVector(v,R*sin(angle)),
        colour,(j?1:.78)*(1+jitter(.11)));
    }
    for(let k=0;k<n;k++) {
      const i=base+k,l=base+(k+1)%n;
      quad(i,l,l+n,i+n);
    }
    if(cap)for(let k=1;k<n-1;k++)index.push(base+n,base+n+k,base+n+k+1);
  }
  // Negative root height marks textured earth in the fixed batch.
  root.y=-1;
  for(let row=0;row<5;row++) {
    const z=3-row*1.5,base=pos.length/3;
    // Two sloping shoulders, dark moist centres, and broken earth at the edge.
    for(let x=0;x<=18;x++)for(let j=0;j<7;j++){
      const edge=Math.abs(j-3),end=x===0||x===18;
      const h=end?.018:[.099,.121,.069,.016][edge]+jitter(.015);
      const i=vertex(V((x-9)*.254+jitter(.023),h,z+(j-3)*.17+jitter(.028)),
        0xead3b2,[.48,.81,1.04,.72][edge]*(1+jitter(.32)));
      if(x&&j)quad(i-8,i-7,i,i-1);
    }
    for(let k=0;k<14;k++){
      const p=V(jitter(2.16),.028,z+(k%2?1:-1)*(.49+jitter(.04)));
      const c=k%5?0xe6c698:0xffefd1,r=.026+rnd()*.04;
      const o=vertex(along(p,0,0,r*.85),c,1.21);
      for(let j=0;j<4;j++)vertex(along(p,j*PI/2,r*(1+jitter(.3)),-.012),c,.59);
      for(let j=0;j<4;j++)index.push(o,o+1+j,o+1+(j+1)%4);
    }
  }
  root.y=0;
  for(let i=0;i<9;i++){
    const x=(i-4)*.49;
    rod(V(x,.04,3.03),V(x+jitter(.022),1.48+jitter(.065),3.05),.025,.015,0x966139,5,true);
    rod(V(x-.036,1.292,3.03),V(x+.036,1.354,3.05),.013,.011,0xdab579);
    if(i%2===0)rod(V(x,.03,1.51),V(x+jitter(.044),.99+jitter(.043),1.53),.023,.012,0x835638,4,true);
  }
  for(const [z,h] of [[3.04,.48],[3.04,.9],[3.04,1.32],[1.52,.44],[1.52,.85]])
    rod(V(-2.05,h,z),V(2.05,h+.012,z),h>1?.018:.008,h>1?.014:.008,h>1?0x966238:0xc29865);
  for(const sign of [-1,1])rod(V(sign*1.95,.11,3.04),V(sign*1.47,1.34,3.04),.018,.012,0x825435,4);
  finish(-1);

  // Broad leaves are cupped along a paler midrib. Cabbage blades curve
  // back over the heart while the outer leaves open toward the earth.
  function leaf(p,a,len,w,rise,c,cabbage=false,inner=false) {
    let prior=[vertex(p,c,.53)];
    const sections=cabbage?4:3, bend=jitter(.23);
    for(let i=1;i<=sections;i++) {
      const t=i/sections, end=i===sections, curve=sin(PI*t);
      const y=rise*t+curve*len*(inner?-.12:cabbage?.09:.19);
      const dist=len*t+(inner?.086*curve:0);
      const m=along(p,a,dist,y,len*bend*t*t);
      if(end) {
        const tip=vertex(m,c,1.18);
        index.push(prior[0],tip,prior[1],prior[1],tip,prior[2]);
        break;
      }
      const next=[-1,0,1].map(side=>{
        const edge=side!==0;
        const lift=edge?w*(cabbage?.27:-.18)+jitter(w*.15):0;
        return vertex(along(m,a,edge?jitter(.01):0,lift,side*w*curve),c,
          edge?.79+jitter(.12)+.18*t:1.18+.25*t);
      });
      if(i===1)index.push(prior[0],next[0],next[1],prior[0],next[1],next[2]);
      else for(let j=0;j<2;j++)quad(prior[j],next[j],next[j+1],prior[j+1]);
      prior=next;
    }
  }
  function pod(p,a,pea) {
    const c=pea?0xa7ba54:0x91a452, len=(pea?.18:.224)+jitter(.025),r=pea?.023:.032;
    grow(p,.56+jitter(.09));
    const base=vertex(p,c,.55);
    for(const t of [.2,.55,.83])for(let j=0;j<3;j++){
      const angle=tau*j/3,bump=r*(t===.55?1.15:.83);
      vertex(along(p,a,t*.07+.04*sin(t*PI)+bump*cos(angle),-len*t,bump*sin(angle)),c,[1.37,.96,.75][j]);
    }
    const tip=vertex(along(p,a,.056,-len),c,.75);
    for(let j=0;j<3;j++) {
      const l=base+1+j,h=base+1+(j+1)%3;
      index.push(base,h,l,tip,l+6,h+6);
      quad(l,h,h+3,l+3);quad(l+3,h+3,h+6,l+6);
    }
  }
  function blossom(p,pea) {
    grow(p,.34+jitter(.06));
    const centre=vertex(p,pea?0xfac86b:0x633e50);
    for(let j=0;j<6;j++){
      const a=tau*j/6;
      vertex(V(p.x-.015+jitter(.01),p.y+.038*cos(a),p.z+.046*sin(a)),j===3&&pea?0xdf96b8:0xfff6da);
    }
    for(let j=0;j<6;j++)index.push(centre,centre+1+j,centre+1+(j+1)%6);
  }
  function climber(pea) {
    const n=pea?9:8,h=(pea?1.36:1.08)+jitter(.09);
    let p=root;
    const spin=rnd()*tau;
    for(let j=1;j<=n;j++){
      const a=spin+2.4*j;
      const q=along(root,a,pea?.035:.056,h*j/n);
      grow(root);rod(p,q,.014,.01,0x607a3c);p=q;
      // Keep a leafy tip on the new shoot as side branches fill out.
      const delay=j<=2||j===n?-1:(j-2)/n*.72-.08;
      const fork=along(p,a,.117,.05);
      grow(p,delay);rod(p,fork,.01,.006,0x77904f);
      for(const s of [-1,0,1]){
        const c=pea?(j%2?0x587d39:0x708f45):(j%2?0x42653c:0x527b47);
        const len=(pea?.203:.238)+jitter(.026);
        leaf(fork,a+s*1.09,len,pea?.088:.107,jitter(.083)+(s?.008:.082),c);
      }
      if(j===n-1 || j===n)blossom(fork,pea);
      if(j===4 || j===7 || (!pea&&j===5))pod(fork,a,pea);
    }
  }
  function bulb(p,r,h,col,n,neck) {
    const base=pos.length/3;
    for(const [w,y,k] of [[.55,0,.59],[1,.51,1],[neck,1,1.31]])
      for(let i=0;i<n;i++)vertex(along(p,tau*i/n,r*w,h*y),col,k+jitter(.08));
    for(let j=0;j<2;j++)for(let i=0;i<n;i++) {
      const b=base+j*n;
      quad(b+i,b+(i+1)%n,b+n+(i+1)%n,b+n+i);
    }
    if(neck>.5)for(let i=1;i<n-1;i++)index.push(base+2*n,base+2*n+i,base+2*n+i+1);
  }
  function allium(leek) {
    const h=leek?.224:.12;
    if(leek)rod(root,along(root,0,0,h),.043,.035,0xd2de9b,5);
    else bulb(root,.078+jitter(.008),h,rnd()<.22?0xb66a48:0xe1aa5e,6,.26);
    const start=along(root,0,0,h-.014),axis=rnd()*PI;
    for(let i=0;i<(leek?6:5);i++) {
      const a=axis+(leek?i*PI+jitter(.26):i*2.4);
      const w=leek?.046:.021, reach=.079+.046*i;
      const size=(leek?.684:.533)+jitter(.065),n=leek?4:3;
      const c=leek?(i%2?0x3c6855:0x597e60):(i%2?0x587339:0x738d47);
      grow(start,i<3?-1:i*.064);
      let k;
      for(let j=0;j<=n;j++){
        const t=j/n,y=size*(t-i*.137*t*t*t),d=reach*t*t;
        if(j===n){index.push(k,k+1,vertex(along(start,a,d,y),c,1.22));break;}
        const side=w*(.6+.48*sin(PI*t));
        k=vertex(along(start,a,d,y,-side),c,.75+.26*t);
        vertex(along(start,a,d,y,side),c,1.06+.26*t);
        if(j)quad(k-2,k-1,k+1,k);
      }
    }
  }
  function cabbage() {
    const a=rnd()*tau;
    for(let j=0;j<7;j++) {
      grow(root,j<4?-1:.1+j*.026);
      leaf(root,a+j*tau/7,.354+jitter(.035),.167,.166+jitter(.071),
        j%2?0x517b48:0x3d7157,true);
    }
    grow(root,.225);
    bulb(root,.166,.38,0x99b65e,7,.57);
    for(let j=0;j<5;j++){
      grow(root,.17+j*.052);
      leaf(root,a+j*tau/5,.108,.139,.39+jitter(.027),j%2?0x789453:0x669252,true,true);
    }
  }
  for(let row=0;row<5;row++) {
    const count=[9,9,24,20,8][row];
    for(let i=0;i<count;i++) {
      const paired=row===2||row===3,side=i%2?1:-1;
      const x=paired?-1.95+3.9*i/(count-1)+jitter(.028):row===4?-1.66+i*.51:-1.96+i*.49;
      const z=3-1.5*row+(paired?side*.208+jitter(.026):row===4?(i===0?.18:side*.157):side*(row?.126:.064)+jitter(.026));
      root=V(x,row===4?.103:.094,z);grow(root);
      if(row<2)climber(row===0);
      else if(row<4)allium(row===3);
      else cabbage();
    }
    finish(row);
  }
  function update(values,t) {
    clock.value=Number.isFinite(t)?t:0;
    for(let i=0;i<5;i++)growth[i].value=Number.isFinite(values?.[i])?Math.max(0,Math.min(1,values[i])):0;
  }
  return {group,update};
}
