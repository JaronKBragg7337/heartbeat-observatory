'use strict';
const T=THREE, G=Grid, PI=Math.PI, {clamp,mix,mod}=G;
function group(parent){let g=new T.Group();if(parent)parent.add(g);return g}
function mesh(parent,geo,mat,x=0,y=0,z=0){
 let p=new T.Mesh(geo,mat);p.position.set(x,y,z);parent.add(p);return p
}
const cube=new T.BoxGeometry(),unitBall=new T.SphereGeometry(1,16,10);
function box(p,m,x,y,z,w,h,d,rot=0){
 let o=mesh(p,cube,m,x,y,z);o.scale.set(w,h,d);o.rotation.y=rot;return o
}
function oval(p,m,x,y,z,w,h,d){let o=mesh(p,unitBall,m,x,y,z);o.scale.set(w,h,d);return o}
function cyl(p,m,x,y,z,r,h,n=24,ax='x',r2=r){
 let o=mesh(p,new T.CylinderGeometry(r,r2,h,n),m,x,y,z);
 if(ax==='x')o.rotation.z=PI/2;if(ax==='z')o.rotation.x=PI/2;return o
}
function bar(p,m,a,b,r,n=6){
 let u=new T.Vector3(...a),v=new T.Vector3(...b),o=cyl(p,m,0,0,0,r,u.distanceTo(v),n,'y');o.position.lerpVectors(u,v,.5);
 o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.sub(u).normalize());return o
}
function patch(p,m,rows,smooth=true){
 let pos=[],ix=[],k=rows[0].length;
 for(let j=0;j<rows.length;j++)for(let i=0;i<k;i++){
  pos.push(...rows[j][i]);let a=j*k+i;if(i&&j)ix.push(a-k-1,a-k,a,a-k-1,a,a-1)
 }
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(ix);
 if(!smooth)g=g.toNonIndexed();g.computeVertexNormals();return mesh(p,g,m)
}
function surface(p,m,...v){return patch(p,m,[[v[0],v[1]],[v[3],v[2]]])}
function standard(color,metalness=.1,roughness=.45,params={}){return new T.MeshStandardMaterial({color,metalness,roughness,side:T.DoubleSide,...params})}
function basic(color,params={}){return new T.MeshBasicMaterial({color,side:T.DoubleSide,...params})}
function texture(w,h,draw){
 let c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);
 let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t
}
// Bake rigid details by material to keep the draw count small.
function batch(p){
 p.updateWorldMatrix(true,true);let inv=p.matrixWorld.clone().invert(),sets=new Map();
 p.traverse(o=>{if(!o.isMesh)return;let m=o.material;
  if(!sets.has(m))sets.set(m,{ps:[],ns:[],uv:[],ix:[]});
  let {ps,ns,uv,ix}=sets.get(m),mat=new T.Matrix4().multiplyMatrices(inv,o.matrixWorld),norm=new T.Matrix3().getNormalMatrix(mat);
  let g=o.geometry,a=g.attributes,off=ps.length/3,v=new T.Vector3(),flip=mat.determinant()<0;
  for(let i=0;i<a.position.count;i++){
   v.fromBufferAttribute(a.position,i).applyMatrix4(mat);ps.push(v.x,v.y,v.z);
   v.fromBufferAttribute(a.normal,i).applyMatrix3(norm).normalize();ns.push(v.x,v.y,v.z);
   if(a.uv)uv.push(a.uv.getX(i),a.uv.getY(i));else uv.push(0,0)
  }
  for(let i=0;i<(g.index?g.index.count:a.position.count);i+=3){
   let idx=j=>off+(g.index?g.index.getX(i+j):i+j);
   ix.push(idx(0),idx(flip?2:1),idx(flip?1:2))
  }
 });
 p.clear();for(let [m,{ps,ns,uv,ix}] of sets){
  let geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(ps,3));geo.setAttribute('normal',new T.Float32BufferAttribute(ns,3));if(m.map)geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(ix);
  mesh(p,geo,m)
 }return p
}
const rubber=standard(0x101115,0,.77),trim=standard(0x10131a,.45,.34),black=standard(0x030507,0,.86),silver=standard(0x959da3,.86,.23),rim=standard(0x363b44,.83,.24),seat=standard(0x1a1b20,0,.86),red=standard(0x980504,.42,.21,{emissive:0x5b0000}),caliper=standard(0xff6214,.27),glass=standard(0x496277,.48,.095,{transparent:true,opacity:.54,depthWrite:false,envMapIntensity:1.4});
const shadowTex=texture(128,128,(c,w,h)=>{
 for(let i=0;i<48;i++){c.fillStyle='rgba(0,0,0,.065)';let inset=i*.69;c.beginPath();if(c.roundRect)c.roundRect(inset,inset,w-2*inset,h-2*inset,22);else c.rect(inset,inset,w-2*inset,h-2*inset);c.fill()}
}),shadowMat=basic(0xffffff,{map:shadowTex,transparent:true,opacity:.95,depthWrite:false});
function shade(p,w,d,y=.024){let o=mesh(p,new T.PlaneGeometry(w,d),shadowMat,0,y,0);o.rotation.x=-PI/2;return o}
const glowTex=texture(128,128,c=>{let g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'white');g.addColorStop(.14,'#ffffff60');g.addColorStop(.44,'#ffffff18');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(0,0,128,128)});
function glow(p,col,x,y,z,w,h,op=.7){
 let s=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:col,blending:T.AdditiveBlending,depthWrite:false,transparent:true,opacity:op}));s.position.set(x,y,z);s.scale.set(w,h,1);p.add(s);return s
}
function wheel(p,r,width,side,id,detail){
 let g=group(p),n=detail?48:20,rr=r*(id===4?.62:id===5?.57:.728);
 let rows=[];
 for(let i=0;i<=n;i++){
  let a=i*2*PI/n;rows.push([[-.5,.68],[-.53,.85],[-.48,.96],[-.36,1],[.36,1],[.48,.96],[.53,.85],[.51,.68]].map(([x,f])=>[x*width,Math.cos(a)*r*f,Math.sin(a)*r*f]))
 }
 patch(g,rubber,rows);
 cyl(g,black,0,0,0,rr,width*.92,n);
 let out=side*width*.52;
 function ring(rad,x,t,mat){let tor=mesh(g,new T.TorusGeometry(rad,t,6,n),mat,x);tor.rotation.y=PI/2}
 ring(rr,out,.012,rim);
 if(detail){
  for(let i of [-.31,-.1,.1,.31])ring(r,width*i,.003,black);
  ring(r*.892,out,.003,rubber);ring(rr*.965,out+side*.006,.004,silver);
  cyl(g,rim,out*.91,0,0,rr*.84,.012,n);
  for(let i=0;i<32;i++)cyl(g,black,out*.968,Math.sin(i*PI/16)*rr*.7,Math.cos(i*PI/16)*rr*.7,.006,.005,5);
  box(g,caliper,out*.97,0,rr*.66,.032,rr*.84,rr*.27)
 }
 let count=[5,6,5,8,6,5][id];
 for(let i=0;i<count;i++)for(let sign of (detail&&id!==4?[-1,1]:[0])){
  let a=i*PI*2/count+sign*.14;
  let q=group(g);q.rotation.x=a;
  let spoke=box(q,id===3?silver:rim,out,rr*.55,0,.043,rr*.88,detail?.033:.054);
  spoke.rotation.x=sign*.18;spoke.rotation.z=-side*.096;
  if(detail)box(q,silver,out+side*.021,rr*.69,.006,.004,rr*.54,.008).rotation.x=sign*.18
 }
 cyl(g,rim,out,0,0,rr*.27,.054,16);cyl(g,silver,out*1.22,0,0,rr*.106,.012,16);
 if(detail)for(let i=0;i<5;i++)cyl(g,silver,out*1.23,rr*.19*Math.sin(i*1.257),rr*.19*Math.cos(i*1.257),.009,.009,6);
 return batch(g)
}
function vehicle(id,color,detail=false){
 const m=G.models[id],w=m.w/2,L=m.len/2,H=m.h,r=m.r,open=id===5,truck=id===4,hatch=id===1||id===3,muscle=id===2;
 const car=group(),body=group(car),shell=group(body),front=group(body),rear=group(body),wing=group(body),wheels=[],flares=[];
 let coat=standard(G.paint[color],.53,.179,{envMapIntensity:1.15}),led=basic(0xeaffff),tail=basic(0xff2412);
 let zf=-L*(open?.665:.61),zb=L*(open?.638:.62),belt=H*(truck?.6:hatch?.587:.63),cabin=w*.874;
 shade(car,w*2.94,L*2.62);box(shell,black,0,.21,0,w*(open?.57:1.52),.17,L*(open?1.24:1.76));
 function head(x,y,z){
  let f=glow(body,0xb9e9ff,x,y,z-.058,1.34,.65,.93);flares.push(f)
 }
 if(!open){
 // Cross sections run from splitter to tail, with independent wheel openings and shoulder crowns.
 let steps=detail?104:52,profiles=[[],[]],hood=[],roof=[],windowLines=[];
 let shape=t=>{
  let taper=(Math.max(0,Math.abs(t)-.72)/.28)**2;
  let width=w*(.969-.102*taper+.031*Math.cos((Math.abs(t)-.61)*5));
  let y=belt-(t<0?(muscle?.08:.223)*(Math.max(0,-t-.25)/.75)**1.48:.047*t*t);
  let swell=Math.exp(-(((Math.abs(t)-.615)*6)**2))*(hatch?.033:.089);
  return {width,y,swell}
 };
 for(let i=0;i<=steps;i++){
  let t=i*2/steps-1,z=t*L,{width:b,y,swell:f}=shape(t);
  let dist=Math.min(Math.abs(z-zf),Math.abs(z-zb)),arc=r+.045;
  let low=dist<arc?r+Math.sqrt(arc*arc-dist*dist):.152;
  let yt=Math.max(y+f,low+.046);
  let half=side=>[[b*.45*side,y+.016,z],[b*.7*side,y+f*.63,z],[b*.84*side,yt+.007,z],[b*.918*side,yt-.018,z],[b*.978*side,yt-.068,z]];
  hood.push([...half(-1).reverse(),[0,y+.023,z],...half(1)]);
  for(let j=0;j<2;j++){
   let s=j?1:-1,k=half(s)[4],q=Math.max(0,k[1]-low);
   profiles[j].push([k,[s*b,low+q*.82,z],[s*b*.998,low+q*.7,z],[s*b*.983,low+q*.64,z],[s*b*.96,low+q*.32,z],[s*b*.98,low+q*.12,z],[s*b*.97,low,z],[s*b*.88,low-.005,z]])
  }
 }
 patch(shell,coat,hood);
 box(shell,black,0,belt+.013,0,cabin*1.9,.064,L*.729);
 for(let rows of profiles)patch(shell,coat,rows);
 for(let side of [-1,1]){
  for(let az of [zf,zb]){
   let a=[];
   for(let i=0;i<=24;i++){
    let t=i*PI/24,y=r+Math.sin(t)*(r+.043),z=az+Math.cos(t)*(r+.043),x=shape(z/L).width*side;
    a.push([[x*.995,y,z],[x*.86,y,z],[x*.82,r,z]])
   }
   patch(shell,truck||id===3?trim:coat,a);
  }
  box(shell,trim,side*w*.931,.154,0,.111,.09,zb-zf-2*r);
  box(shell,coat,side*w*.96,.21,0,.06,.058,zb-zf-2*r);
 }
 let a=[-.405,-.53,-.38,-.49,-.53][id]*L,b=[-.058,-.21,-.09,-.174,-.27][id]*L,
     c=[.337,.624,.341,.48,.147][id]*L,d=[.695,.839,.714,.791,.21][id]*L;
 let top=cabin*(hatch?.89:.829);
 function cap(z,x,y,f=.036){return [-1,-.89,-.6,0,.6,.89,1].map(t=>[x*t,y-f*t*t,z+Math.sign(z)*.074*(1-t*t)])}
 let A=cap(a,cabin,belt+.011),B=cap(b,top,H-.023),C=cap(c,top,H-.032),D=cap(d,cabin,belt+.025);
 patch(shell,glass,[A,B]);patch(shell,glass,[C,D]);
 patch(shell,coat,[B,cap(mix(b,c,.18),top*1.015,H),cap(mix(b,c,.75),top,H),C]);
 box(shell,seat,0,H-.089,(b+c)*.5,top*1.88,.044,c-b);
 for(let side of [-1,1]){
  let j=side===1?6:0,aa=A[j],bb=B[j],cc=C[j],dd=D[j],base=[side*cabin,belt-.034,c+.045];
  surface(shell,glass,aa,bb,cc,base);surface(shell,coat,base,cc,dd,[side*cabin*.86,belt-.095,d]);
  for(let [u,v,rad,mat] of [[aa,bb,.041,coat],[bb,cc,.038,coat],[cc,dd,.081,coat],[aa,base,.024,trim],[cc,base,.032,trim]])bar(shell,mat,u,v,rad,10);
  let sep=mix(b,c,hatch||truck?.49:.79);
  bar(shell,trim,[side*top,H-.064,sep],[side*cabin,belt-.02,sep+.035],.035);
  for(let z of hatch||truck?[a+.1,sep+.035,Math.min(c,zb-r-.07)]:[a+.1,Math.min(c+.03,zb-r-.07)]){
   let path=[[.983,belt-.064],[1,belt-.162],[.977,.39],[.977,.25]];
   for(let k=1;k<path.length;k++)bar(shell,black,[side*shape(z/L).width*path[k-1][0],path[k-1][1],z],[side*shape(z/L).width*path[k][0],path[k][1],z-.012],.005)
  }
  box(shell,trim,side*shape(sep/L).width*.998,belt-.136,sep-.112,.022,.03,.17);
  bar(shell,trim,[side*cabin,belt,a+.23],[side*w*1.09,belt+.112,a+.26],.032);
  oval(shell,coat,side*w*1.095,belt+.127,a+.27,.13,.066,.099);
  oval(shell,silver,side*w*1.095,belt+.127,a+.341,.107,.05,.026);
  if(id===0){
   surface(shell,trim,[side*.97,.31,.22],[side*.991,.61,.819],[side*.981,.618,.931],[side*.96,.27,.86]);
   bar(shell,coat,[side*.961,.302,.13],[side*.99,.626,.82],.018)
  }
  box(shell,seat,side*.37,belt-.28,.043,.54,.16,.64);
  box(shell,seat,side*.37,belt-.034,.29,.51,.55,.19).rotation.x=.18;
  box(shell,trim,side*.37,belt+.204,.335,.28,.185,.164).rotation.x=.18;
  if(detail){
   for(let s of [-1,1])bar(shell,coat,[side*.37+s*.19,belt-.26,.17],[side*.37+s*.193,belt+.127,.232],.021);
   bar(shell,trim,[side*.77,belt+.031,a],[side*.08,belt+.045,a-.037],.012)
  }
 }
 box(shell,trim,0,belt-.044,a+.2,1.63,.17,.414);box(shell,seat,0,belt+.049,c,top*2,.175,.19);
 let steer=mesh(shell,new T.TorusGeometry(.148,.019,6,22),rubber,-.39,belt-.002,a+.42);steer.rotation.x=-.3;
 if(truck){box(shell,black,0,belt+.008,1.51,1.65,.055,1.77);for(let s of [-1,1])box(shell,trim,s*.871,belt+.034,1.51,.082,.07,1.91)}
 let fy=shape(-1).y,back=shape(1).y,fw=shape(-1).width;
 for(let [s,h] of [[-1,fy],[1,back]]){
  let z=s*L,p=s<0?front:rear;
  box(p,coat,0,(h+.16)/2,z-s*.119,fw*1.95,h-.149,.234);
  box(p,trim,0,.148,z-s*.081,fw*2.014,.075,.313);
  box(p,trim,0,.24,z+s*.007,fw*.99,.165,.041)
 }
 box(front,black,0,fy*.565,-L-.019,fw*1.03,fy*.49,.054);
 for(let j=0;j<5;j++)box(front,rim,0,fy*.367+j*fy*.093,-L-.049,fw*.99,.009,.012);
 for(let s of [-1,1]){
  let x=s*fw*.752;
  box(front,trim,x,fy*.514,-L-.008,fw*.375,fy*.36,.053);
  for(let i=0;i<3;i++)box(front,rim,x,fy*.407+fy*.102*i,-L-.041,fw*.352,.012,.019);
  let lamp=group(front);lamp.position.set(x*.935,fy*.866,-L-.013);lamp.rotation.z=s*.081;
  box(lamp,trim,0,0,0,fw*.493,.128,.068);
  if(muscle||id===3){
   for(let j of [-1,1]){cyl(lamp,rim,j*.092,0,-.037,.086,.038,20,'z');cyl(lamp,led,j*.092,0,-.058,.063,.014,20,'z')}
  }else{
   box(lamp,led,0,.036,-.039,fw*.45,.021,.014);
   for(let j of [-1,0,1])box(lamp,led,j*.104,-.014,-.039,.076,.029,.016).rotation.z=s*.22;
   box(lamp,led,s*fw*.214,-.005,-.039,.021,.073,.016)
  }
  head(x,fy*.89,-L-.092);
  let z=L+.012;
  if(s===1)box(rear,trim,0,back-.137,z,fw*1.91,.168,.063);
  if(detail){
   for(let k=0;k<8;k++)box(rear,rim,s*(.194+k*.042),.296,z+.018,.012,.134,.024);
   for(let k=0;k<11;k++)box(front,black,s*(.04+k*.036),fy*.562,-L-.043,.009,fy*.45,.018)
  }
  box(rear,trim,x*.94,.343,z+.02,.32,.065,.024);
  box(rear,red,x*.94,.348,z+.034,.234,.024,.014);
  box(rear,tail,x*.919,back-.11,z+.039,fw*.532,.035,.019);
  box(rear,red,x*.919,back-.17,z+.039,fw*.532,.021,.019);
  box(rear,tail,x*1.235,back-.14,z+.044,.03,.098,.012);
  cyl(rear,silver,x*.95,.245,z,.078,.16,20,'z');cyl(rear,black,x*.95,.245,z+.084,.061,.02,20,'z');
  for(let j=1;j<4;j++)box(rear,rim,s*j*.142,.171,z,.017,.103,.125);
  if(id===0||muscle||id===3){
   for(let j=0;j<5;j++){let t=-.67+j*.025;let {y,swell}=shape(t);box(shell,trim,s*.53,y+.021+swell*.23,t*L,.224,.014,.026).rotation.x=-.14}
  }
 }
 box(rear,tail,0,back-.118,L+.054,fw*.873,.016,.016);
 box(rear,trim,0,back*.5,L+.031,.446,.126,.03);
 if(detail){
  box(rear,silver,0,back*.5,L+.048,.412,.103,.014);
  for(let j=-3;j<=3;j++)box(rear,black,j*.046,back*.5,L+.057,.021,.068,.008)
 }
 if(!truck){
  let z=L*(hatch?.779:.914),y=hatch?H-.06:back+(id===0?.132:.095);
  if(id===3)y=H+.075;
  for(let s of [-1,1])bar(wing,trim,[s*.59,y-(id===3?.44:.12),z-.058],[s*.59,y,z],.028);
  box(wing,id===1?coat:trim,0,y,z,w*1.794,.04,.196).rotation.x=-.106;
  if(id===3)for(let s of [-1,1])box(wing,coat,s*.836,y,z,.026,.136,.27)
 }
 if(id===3){
  box(shell,trim,0,H+.02,.08,.64,.098,.343);
  for(let i=-1;i<=1;i++)cyl(front,led,i*.203,fy*.79,-L-.13,.094,.082,20,'z')
 }
 }else{
  box(shell,trim,0,.141,0,1.54,.084,L*1.21);
  for(let a of [-1,1]){
   box(shell,rim,a*.735,.17,.097,.094,.065,2.54);
   bar(shell,trim,[a*.46,.64,.044],[a*.247,1.024,.228],.034);
   bar(shell,trim,[a*.247,1.024,.228],[0,.984,-.586],.029);
   box(shell,trim,a*.622,.76,-.48,.172,.084,.105);
   bar(shell,rim,[a*.622,.73,-.48],[a*.272,.655,-.46],.021);
   for(let j=0;j<3;j++)box(front,rim,a*.628,.19+j*.064,-2.257+j*.121,.561,.029,.144).rotation.x=.22;
   box(rear,trim,a*.589,.208,1.834,.048,.237,.761);
   bar(shell,trim,[a*.34,.738,.226],[a*.69,.538,1.285],.052)
  }
  box(shell,trim,0,.684,1.37,.172,.269,.788);
  oval(shell,coat,0,.478,.15,.47,.401,1.75);oval(shell,black,0,.805,-.23,.31,.128,.522);
  oval(shell,caliper,0,.914,-.18,.194,.217,.224);oval(shell,trim,0,.944,-.275,.201,.086,.159);
  oval(shell,coat,0,.817,.61,.218,.363,.453);
  patch(front,coat,[[.31,.62,-.51],[.195,.542,-1.34],[.14,.388,-2.22],[.107,.32,-2.395]].map(([x,y,z])=>[[-x,.222,z],[-x,y-.064,z],[0,y,z],[x,y-.064,z],[x,.222,z]]));
  bar(front,trim,[0,.616,-.61],[0,.411,-2.14],.025)
  box(front,trim,0,.164,-2.228,1.965,.083,.424);
  for(let s of [-1,1]){
   box(front,coat,s*.947,.247,-2.235,.041,.242,.477);
   box(front,led,s*.729,.233,-2.418,.365,.033,.038);head(s*.729,.25,-2.46);
   oval(shell,coat,s*.496,.405,.231,.355,.265,1.058);
   box(shell,trim,s*.553,.44,-.556,.444,.24,.194);
   for(let z of [zf,zb])for(let j of [-1,1])bar(shell,rim,[s*.178,.32,z+j*.41],[s*.944,.383,z],.033);
   box(wing,trim,s*.707,.832,2.06,.045,.396,.513)
  }
  box(wing,coat,0,.99,2.06,1.44,.126,.377);box(wing,trim,0,.55,2.06,.15,.814,.211);
  box(rear,tail,0,.446,2.097,.229,.153,.081)
 }
 for(let p of [shell,front,rear,wing])batch(p);
 for(let z of [zf,zb])for(let side of [-1,1]){
  let width=open?.412:truck?.319:.284;
  let spin=wheel(car,r,width,side,id,detail);spin.position.set((w-width*.49)*side,r,z);wheels.push(spin)
 }
 function lights(on,brake=false){
  led.color.set(on?0xeaffff:0x64707c);tail.color.set(brake?0xff5432:on?0xff1510:0xb60b03);
  for(let s of flares)s.visible=on&&front.visible
 }
 let tails=[-1,1].map(a=>glow(body,0xff2612,a*(open?.08:w*.584),open?.45:belt-.147,open?2.16:L+.13,1.16,.526,.72));
 tails.forEach(o=>o.visible=false);
 return {car,body,wheels,coat,lights,front,rear,wing,trim:shell,update(c,night){
  body.rotation.set(c.pitch,0,c.roll);body.position.y=c.missing?-.086:0;
  front.position.z=c.dmg.front*.19;rear.position.z=-c.dmg.rear*.18;
  front.rotation.z=c.dmg.front*.102;rear.rotation.z=-c.dmg.rear*.08;
  wing.visible=c.dmg.rear<.82;front.visible=c.dmg.front<.48;rear.visible=c.dmg.rear<.48;
  wheels.forEach((o,i)=>{let side=i%2?1:-1;o.visible=i>=2||c.missing!==side;o.rotation.order='YXZ';o.rotation.y=i<2?-c.steer*.29:0;o.rotation.x=-c.spin;o.scale.y=o.scale.z=i<2&&c.flat===side?.73:1});
  lights(night||c.i===3,c.brake>.2);for(let f of tails){f.visible=rear.visible&&(night||c.brake>.2);f.material.opacity=c.brake>.2?.97:.54}
 }}
}
