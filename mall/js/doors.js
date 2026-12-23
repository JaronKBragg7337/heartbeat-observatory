// Three giant doors, two floors tall. Each one looks into a world of ours. The picture was taken standing in that world, and it is laid out around you so it moves the way a real view does.
import {THREE,A,U,big,slim,clamp} from './stage.js';
import {UP} from './place.js';
const PI=Math.PI,D2=PI/180,URL_={town:'/engine/hub/',world2:'/world2/',ashgrove:'/world3/'},TEXT={town:'Our first world. A town square you can walk around, with a school, streets and people.',world2:'The second world. Wide open land, water and weather.',ashgrove:'The third world. A small town with houses, roofs and neighbors.'};
// Town Square's day lasts an hour and World 2's lasts five minutes, the same moment for everybody. So the doors show the time it really is over there. Ashgrove is always daytime.
const DAY={town:3600,world2:300},sunIn=id=>DAY[id]?Math.sin((Date.now()/1000%DAY[id])/DAY[id]*2*Math.PI):1,over=id=>{const e=sunIn(id);return e>.2?'It is daytime over there right now.':e<-.2?'It is night over there right now.':(Math.cos((Date.now()/1000%DAY[id])/DAY[id]*2*Math.PI)>0?'The sun is coming up':'The sun is going down')+' over there right now.';};
export default async function(M){
 const{st,me}=M,L=[];let going=null;const BR=new THREE.MeshStandardMaterial({color:0xb98a45,metalness:.85,roughness:.34}),GLS=new THREE.MeshStandardMaterial({color:0xcfe6e0,transparent:true,opacity:.13,roughness:.05,metalness:.1,depthWrite:false});
 const veil=document.createElement('div');veil.id='veil';document.body.append(veil);
 const vs='varying vec3 p;varying vec2 u;varying vec3 c;void main(){p=position;u=uv;c=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
 const fs=`varying vec3 p;varying vec2 u;varying vec3 c;uniform sampler2D t,nt;uniform float on,tm,open,nk,dk;uniform vec2 S;uniform vec3 mist;uniform vec4 uv0;
 const float R=17.,E=1.7;
 // standing off to one side, the view is drawn from closer to the middle than you are. Otherwise near things bend where the ground meets the round wall
 void main(){vec3 c0=c;vec3 c=vec3(c0.x*.45,mix(E,c0.y,.35),mix(1.85,c0.z,.55));vec3 d=normalize(p-c);
  // far things sit on a round wall 17 metres away, the ground sits at your feet
  vec2 o=c.xz-vec2(0.,1.85);float a=dot(d.xz,d.xz),b=dot(o,d.xz),q=b*b-a*(dot(o,o)-R*R);float tc=(-b+sqrt(max(q,0.)))/max(a,1e-5);vec3 h=c+d*tc;/* one round wall for all of it: with a separate floor, whatever stood on that floor broke at the edge */vec3 w=h-vec3(0.,E,1.85);float yaw=atan(w.x,-w.z),el=w.y/max(length(w.xz),.05);
  vec2 s=vec2(.5+yaw/3.4906585,(el+1.)/(1.4281480+1.));float e=min(min(u.x,1.-u.x)*S.x,(1.-u.y)*S.y);float g=smoothstep(.34,0.,e);
  s.x+=sin(p.y*7.+tm*2.)*g*.006;s=clamp(s,vec2(.002),vec2(.998));vec3 v=texture2D(t,vec2(s.x,1.-s.y)).rgb;if(nk>0.)v=mix(v,texture2D(nt,vec2(s.x,1.-s.y)).rgb,nk);v*=mix(vec3(1.),vec3(1.16,.84,.66),dk*(.55+.45*smoothstep(.25,.6,s.y)));
  // a skin of light on the surface, brightest at the edge, so you can tell it is a door and not a window
  float sh=pow(max(0.,sin((p.x*.55+p.y*.8)-tm*.35)),24.);v=mix(mist*(.55+.2*sin(p.y*1.4+tm)),v,on);v+=mist*(sh*.07+g*g*(.55+.25*sin(p.y*5.-tm*3.)+.2*sin(p.x*7.+tm*2.)));v=mix(v,vec3(1.),open*.0);gl_FragColor=vec4(v,1.);}`;
 const gfs='varying vec2 u;uniform vec3 mist;uniform float tm;void main(){vec2 q=u*2.-1.;float d=length(vec2(max(abs(q.x)-.5,0.)/.5,(1.-u.y)));gl_FragColor=vec4(mist*pow(max(0.,1.-d),2.4)*.20,1.);}';
 for(const d of M.info.doors){const k=((d.r%360)+360)%360*D2,H=d.t-.02,g=new THREE.Group(),mist=new THREE.Color({town:0xffd08a,world2:0x7fd3ff,ashgrove:0xa7e0a0}[d.id]).convertLinearToSRGB(),m=new THREE.ShaderMaterial({uniforms:{t:{value:null},nt:{value:null},nk:{value:0},dk:{value:0},on:{value:0},open:{value:0},tm:U.time,S:{value:new THREE.Vector2(d.w,H)},mist:{value:mist},uv0:{value:new THREE.Vector4()}},vertexShader:vs,fragmentShader:fs}),q=new THREE.Mesh(new THREE.PlaneGeometry(d.w,H).translate(0,H/2,0),m);
  const gm=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{mist:{value:mist},tm:U.time},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:gfs}),f=new THREE.Mesh(new THREE.PlaneGeometry(d.w*1.5,4.4).rotateX(-PI/2).translate(0,.016,2.2),gm);f.renderOrder=1;
  g.add(q,f);g.position.set(d.x,0,-d.y);g.rotation.y=k;g.updateMatrixWorld(true);st.loose(g);st.s.add(g);
  // which way you walk to go in
  const hd=k+PI/2;L.push({d,g,m,hd,x:d.x,y:d.y});
  // upstairs the same opening is a window: a glass rail with a brass top, and you stop there
  const X=d.x-Math.cos(hd)*.55,Y=d.y-Math.sin(hd)*.55;M.place.box([X+Math.cos(hd)*.75,Y+Math.sin(hd)*.75,d.w/2+.5,.8,hd+PI/2,UP,UP+3.6]);const rail=new THREE.Group(),bar=(w,h,t,y,mt)=>{const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,t),mt);b.position.y=y;rail.add(b);return b;};bar(d.w+.9,.055,.075,1.08,BR);bar(d.w+.9,.05,.05,.04,BR);const gl=bar(d.w+.9,.96,.014,.56,GLS);gl.renderOrder=6;for(const s of[-1,1])bar(.05,1.08,.06,.54,BR).position.x=s*(d.w/2+.42);rail.position.set(X,UP,-Y);rail.rotation.y=k;st.loose(rail);rail.updateMatrixWorld(true);st.s.add(rail);}
 const pic=(name,then)=>big(A+'doors/'+name+(M.phone?'-m':'')+'.webp').then(slim).then(t=>{t.colorSpace=THREE.NoColorSpace;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.anisotropy=4;t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;return st.soon([t]).then(()=>then(t));}).catch(()=>{});
 const load=o=>{if(o.want)return;o.want=1;pic(o.d.id,t=>{o.m.uniforms.t.value=t;if(!DAY[o.d.id])o.ready=1;else pic(o.d.id+'-night',n=>{o.m.uniforms.nt.value=n;o.night=1;}).then(()=>{o.ready=1;});});};
 const go=o=>{if(going)return;going=o;M.hold=true;M.sfx?.('door',1);try{sessionStorage.setItem('mall.back',o.d.id);}catch{}M.toast(o.d.name);veil.style.background='radial-gradient(circle at 50% 48%,#'+o.m.uniforms.mist.value.getHexString(THREE.LinearSRGBColorSpace)+' 0,#17352b 62%,#0c1b16 100%)';veil.classList.add('on');setTimeout(()=>{location.href=URL_[o.d.id];},380);};
 const back=()=>{let id=null;try{id=sessionStorage.getItem('mall.back');sessionStorage.removeItem('mall.back');}catch{}const s=id&&M.info.spots['door-'+id];if(!s)return;const h=s[3]*D2+PI;let X=s[0]+Math.cos(h)*1.6,Y=s[1]+Math.sin(h)*1.6;/* a desk or a table in the way: come out next to it */for(const o of[0,2.4,-2.4,3.4,-3.4]){const x=X-Math.sin(h)*o,y=Y+Math.cos(h)*o,[u,v]=M.place.free(x,y,0);if(Math.hypot(u-x,v-y)<.05&&M.place.open([x,y,0],[x+Math.cos(h)*7,y+Math.sin(h)*7,0],.35)){X=x;Y=y;break;}}M.put(X,Y,0,h);M.snapEye();};
 if(M.seam.current.id==='hall')back();addEventListener('pageshow',e=>{if(e.persisted){going=null;M.hold=false;veil.classList.remove('on');back();}});
 const ahead=o=>(o.x-me.x)*Math.cos(o.hd)+(o.y-me.y)*Math.sin(o.hd),side=o=>Math.abs(-(me.x-o.x)*Math.sin(o.hd)+(me.y-o.y)*Math.cos(o.hd));
 const card=o=>M.card({title:o.d.name,sub:'World door',text:TEXT[o.d.id]+(DAY[o.d.id]?' '+over(o.d.id):'')+' Walk through the door to go. Your browser opens that world as its own page, and Back brings you to this door again.',acts:[['Walk me to the door',()=>M.guide('door-'+o.d.id,o.d.name)],['Go now',()=>{M.close();go(o);},'soft']]});
 let n=0,warm=0;return{
  frame(dt){warm+=dt;for(const o of L){if(o.night){const e=sunIn(o.d.id),k=clamp((.14-e)/.34,0,1);o.m.uniforms.nk.value=k*k*(3-2*k);o.m.uniforms.dk.value=Math.exp(-((e/.17)**2));}const a=ahead(o),dist=Math.hypot(o.x-me.x,o.y-me.y);if(dist<30||warm>1+L.indexOf(o)*1.1)load(o);if(o.ready)o.m.uniforms.on.value=Math.min(1,o.m.uniforms.on.value+dt*1.4);if(!o.pre&&dist<7){o.pre=1;const l=document.createElement('link');l.rel='prefetch';l.href=URL_[o.d.id];document.head.append(l);}
    // you go in by walking at it, not by backing into it
    const to=Math.cos(me.h-o.hd);if(M.started()&&!me.sit&&me.z<1&&side(o)<o.d.w/2&&a<.42&&a>-1){if(to>.25)go(o);else if(!going){me.x-=Math.cos(o.hd)*(.42-a);me.y-=Math.sin(o.hd)*(.42-a);}}
    if(dist<(me.z>1?8:6)&&!o.told&&M.started()&&to>.6&&side(o)<o.d.w*.8&&M.seam.current.id==='hall'){o.told=1;M.hint(me.z>1?'The way into '+o.d.name+' is downstairs, right below you.':'Keep walking to step into '+o.d.name+'.');}else if(dist>14)o.told=0;}
   if(going&&ahead(going)>.30){me.x+=Math.cos(going.hd)*dt*.5;me.y+=Math.sin(going.hd)*dt*.5;}else if(going){const a=ahead(going);me.x-=Math.cos(going.hd)*(.30-a);me.y-=Math.sin(going.hd)*(.30-a);}},
  things(){return L.map(o=>({x:o.x,y:o.y,z:2.4,r:2.6,far:26,tap:()=>card(o)}));},
  acts(){return[];}};
}
