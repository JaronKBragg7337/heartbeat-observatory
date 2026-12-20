// Wheat, from the dated field ledger. This view reads the planting dates.
// Looking back in time does not issue an order or change food or seed stocks.
import { openingTickMs, openingSownMs, wheatAt } from './sim/crop-dates.mjs';
import { cropSurvey, cropDates } from './living-crops.mjs';
const DAY=86400000;
const clamp=(a,l,h)=>Math.max(l,Math.min(h,a));
const demonstration=[3,14,97,225,262,270,5,19,165,268];
function random(n) {
  let h=Math.imul(n^(n>>>16),0x45d9f3b);
  h=Math.imul(h^(h>>>16),0x45d9f3b);
  return ((h^(h>>>16))>>>0)/4294967296;
}

export function wheatDates(plots,nowMs,preview=null) {
  if (!Number.isSafeInteger(nowMs)) throw new RangeError('Expected a date in whole milliseconds');
  if (preview!==null && preview!=='stages' && !Number.isSafeInteger(preview))
    throw new RangeError('Expected a whole day from the opening');
  return plots.map((p,i)=>{
    const sownMs=p.sownMs ?? openingSownMs(p.field,p.acre);
    const at=preview===null ? nowMs : preview==='stages' ? sownMs+demonstration[i]*DAY : openingTickMs+preview*DAY;
    return {acre:p.acre,sownMs,at,...wheatAt(sownMs,at)};
  });
}

// A fixed strip surface, a stand of background stems, and individual plants
// near the eye. All share the same wind, sowing clock and colour transitions.
function fieldMaterial({THREE,tex,U},stages,parcels) {
  return new THREE.ShaderMaterial({
    side:THREE.DoubleSide,
    uniforms:{clock:U.time,exposure:U.exposure,ages:{value:stages},
      parcels:{value:parcels},
      stalks:{value:tex('tex/stalks.png')},grain:{value:tex('tex/crop.jpg')},
      mud:{value:tex('tex/brown_mud_dry.webp')},earth:{value:tex('tex/dirt_floor.webp')}},
    vertexShader:`
    uniform vec4 ages[39],parcels[39];
    uniform float clock;
    attribute vec3 field;
    attribute vec2 foot;
    varying vec3 info;
    varying vec2 st;
    varying vec3 pos;
    varying vec4 stage;
    varying vec4 parcel;
    varying float light;
    void main(){
      stage=ages[int(field.x+.5)];
      parcel=parcels[int(field.x+.5)];
      float part=field.y;
      float h=stage.x;
      float r=field.z;
      vec3 p=position;
      vec2 bed=part>3.5 ? foot : p.xz;
      if(part>3.5) p.xz=bed+(p.xz-bed)*(.48+.52*smoothstep(.03,.85,h));
      if(parcel.w>3.5){
        // Pea leaves spread out below short, hanging pods.
        if(part>4.5 && part<5.5)p.xz=bed+(p.xz-bed)*1.45;
        if(part>5.5){p.xz=bed+(p.xz-bed)*1.23;p.y=1.73-p.y;}
      }
      float d=length(cameraPosition.xz-bed);
      float wave=sin(2.48*bed.x+.82*bed.y+clock*1.54);
      float eddy=sin(-1.9*bed.x+1.9*bed.y+clock*2.28);
      float noise=.55*wave+.45*eddy;
      float bend=.09*wave+.036*eddy+.028*sin(clock*3.11+r*8.);
      float base=p.y;
      p.y=.016;
      if(part>.5){
        float size=1.;
        if(part<2.5) size=.88+.115*noise-.30*(1.-smoothstep(4.,12.,d));
        if(part>2.5 && part<3.5) size=(.96+.04*r)*(1.-.39*smoothstep(5.1,7.2,d));
        if(part>3.5) size=(.85+.19*r)*(1.-.27*smoothstep(2.3,3.35,d));
        p.y+=h*base*size;
        p.x+=h*bend*base*base;
        p.z+=h*base*base*(.025*eddy+.015*wave);
      }
      light=.95+noise*.075;
      info=field;st=uv;pos=p;
      gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
    }`,
    fragmentShader:`
    uniform sampler2D stalks,grain,mud,earth;
    uniform float exposure;
    varying vec3 info;
    varying vec2 st;
    varying vec3 pos;
    varying vec4 stage;
    varying vec4 parcel;
    varying float light;
    void main(){
      float part=info.y;
      float r=info.z;
      vec2 p=pos.xz;
      float d=length(p-cameraPosition.xz);
      float h=stage.x;
      float amber=stage.y;
      float head=stage.z;
      float age=stage.w;
      // The steel passes across successive 70 cm swaths. Clip the planted
      // stems at a ragged knee-low line. Keep the roots and let light in.
      bool reaped=false;
      if(parcel.z>0.) {
        float swath=clamp(floor((p.x-parcel.x)/.70),0.,6.);
        float north=clamp(-p.y-parcel.y,0.,200.);
        float progress=swath*200.+(mod(swath,2.)<.5?north:200.-north);
        reaped=progress<=parcel.z;
        if(reaped && (pos.y>.224+.042*sin(p.x*81.+p.y*31.) || (part>.5 && part<1.5)))discard;
        if(reaped && part<.5)h=.25;
      }
      if(part>.5 && (h<.001 || (part<2.5 && d<3.4) || (part>5.5 && head<.01))) discard;
      if(part>1.5 && part<3.5 && h<.23) discard;
      vec3 c;
      if(part<.5){
        vec2 rot=mat2(.8,.6,-.6,.8)*p;
        float drill=sin(6.28318*(st.x/.175+.045*sin(p.y*3.4+info.x)));
        vec3 a=texture2D(mud,p*.53+.05*sin(rot)).rgb;
        vec3 b=texture2D(earth,rot*1.19).rgb;
        c=(a*.84+b*.16)*vec3(2.16,1.57,1.11);
        c*=.80+.22*drill+.12*sin(st.x*8.98);
        c*=1.-.71*smoothstep(.02,.7,h);
        if(reaped)c+=vec3(.17,.095,.028)*smoothstep(.42,.97,drill)*(.6+.4*sin(p.y*61.));
        if(age>=0. && age<7.) c*=.95+.23*smoothstep(.4,.93,drill);
      } else {
        float vari=.043*sin(p.x*3.+p.y*.9)+.06*sin(p.y*1.62-p.x*.48);
        float g=clamp(amber+vari+.15*(r-.5),0.,1.);
        vec3 straw=mix(vec3(.246,.343,.086),vec3(.79,.41,.108),g);
        vec3 ear=mix(vec3(.37,.50,.122),vec3(1.13,.64,.192),g);
        if(parcel.w>.5 && parcel.w<1.5){straw*=vec3(.80,.91,1.16);ear*=vec3(.84,.98,1.21);}
        if(parcel.w>1.5 && parcel.w<2.5){straw*=vec3(.92,1.08,.78);ear*=vec3(1.05,.98,.79);}
        if(parcel.w>2.5 && parcel.w<3.5){straw*=vec3(.83,.94,1.14);ear*=vec3(.98,1.15,1.48);}
        if(parcel.w>3.5){straw*=vec3(.57,.78,.58);ear*=vec3(.69,.87,.57);}
        if(part<1.5){
          vec2 uv=p*vec2(.73,.55);
          float tex=texture2D(grain,uv+.04*sin(uv.yx*2.4)).r;
          float gust=texture2D(grain,mat2(.21,.17,-.17,.21)*p).r;
          float row=sin(6.28318*((p.x-parcel.x)/.175+.04*sin(p.y*2.4)));
          float cover=smoothstep(.06,.55,h);
          float seedRow=cos(6.28318*((p.x-parcel.x)/.175));
          if (seedRow>.8+cover || abs(row*.5+tex-.5)>.15+.87*cover+.27*smoothstep(18.,80.,d)) discard;
          c=mix(straw,ear,.56*head)*(.35+1.33*tex+.65*gust);
          c*=.53+.36*smoothstep(4.6,11.,d)+.09*row;
        }else if(part<3.5){
          vec2 q=vec2(st.x,1.-st.y*(.61+.38*head));
          vec4 t=texture2D(stalks,q);
          if(t.a<.43 || (part>2.5 && d>6.95)) discard;
          // At arm's length light can pass between the lower stems too.
          if (part>2.5 && st.y<.56 && d<5.) {
            float stem=fract(st.x*26.0+.19*sin(st.y*4.+r*19.));
            if (stem>(.12+st.y*.93+.25*r+.58*smoothstep(3.,5.,d))) discard;
          }
          if(head<.1 && st.y>.72+.23*sin(st.x*167.+r*14.)) discard;
          c=mix(straw,ear,smoothstep(.60,.82,st.y)*head)*(.15+1.27*t.r);
          c*=(.41+.62*st.y)*(.73+.34*r);
          if(head<.1) c=mix(c,straw*(.44+.58*st.y),.54);
        }else if(part<5.5){
          c=straw*(.42+.93*st.y)*(.68+.48*r)*(1.0+.4*(1.-head));
          if(part>4.5) c*=.61+.56*st.x;
        }else{
          // Two staggered ranks of kernels, with a pale ridge down the ear.
          float x=2.*st.x-1., y=st.y;
          float glume=fract(parcel.w>3.5 ? y*4. : y*8.5-abs(x)*.43+step(.0,x)*.5);
          float width=(.36+.63*sqrt(max(0.,4.*y*(1.-y))))*(.77+.23*sin(3.14159*glume));
          if(abs(x)>width) discard;
          c=ear*(.40+.39*sin(glume*3.14159)+.25*(1.-abs(x)))*(.49+.58*r)*(.78+.29*y);
          c+=.08*ear*pow(max(0.,1.-abs(x)),8.);
        }
        c*=light;
      }
      c=mix(c,vec3(.92,.80,.62)*1.9,smoothstep(40.,230.,d));
      gl_FragColor=vec4(c*exposure,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`
  });
}

// Fixed-size geometry. A step across a half-metre cell changes only the
// nearby plants. Seeds use survey coordinates, keeping individual stems still.
function bed(THREE,material,triangles,name) {
  const g=new THREE.BufferGeometry();
  const pos=new Float32Array(triangles*6),uv=new Float32Array(triangles*4);
  const root=new Float32Array(triangles*4);
  const data=new Float32Array(triangles*6),ix=new Uint16Array(triangles*3);
  const attr=(a,n)=>new THREE.BufferAttribute(a,n).setUsage(THREE.DynamicDrawUsage);
  g.setAttribute('foot',attr(root,2));
  g.setAttribute('position',attr(pos,3)); g.setAttribute('field',attr(data,3));
  g.setAttribute('uv',attr(uv,2)); g.setIndex(attr(ix,1));
  const mesh=new THREE.Mesh(g,material);
  mesh.userData.cropBatch=true; mesh.name=name;
  let n=0,t=0,id=0,part=0,r=0,fx=0,fy=0;
  function v(x,h,y,u,z) {
    root[n*2]=fx; root[n*2+1]=-fy;
    pos[n*3]=x; pos[n*3+1]=h; pos[n*3+2]=-y;
    uv[n*2]=u; uv[n*2+1]=z;
    data[n*3]=id; data[n*3+1]=part; data[n*3+2]=r; n++;
  }
  function face() {
    ix[t++]=n-4; ix[t++]=n-3; ix[t++]=n-2; ix[t++]=n-2; ix[t++]=n-3; ix[t++]=n-1;
  }
  function flat(x,y,b,c,h,k=1) {
    v(x,h,y,0,0); v(b,h,y,b-x,0); v(x,h,c,0,k); v(b,h,c,b-x,k); face();
  }
  function blade(x,y,b,c,h,u,w) {
    v(x,0,y,u,.01); v(b,0,c,u+w,.01); v(x,h,y,u,.99); v(b,h,c,u+w,.99); face();
  }
  function finish() {
    if (t>ix.length || n*3>pos.length) throw new RangeError('Wheat batch overflow');
    g.setDrawRange(0,t);
    for (const [a,c] of [[g.attributes.foot,n*2],[g.attributes.position,n*3],[g.attributes.uv,n*2],[g.attributes.field,n*3],[g.index,t]]) {
      a.clearUpdateRanges();
      if (c) {a.addUpdateRange(0,c); a.needsUpdate=true;}
    }
    mesh.visible=!!t;
    if(n){
      const box=g.boundingBox??=new THREE.Box3();
      box.makeEmpty();
      const point=new THREE.Vector3();
      for(let i=0;i<n;i++)box.expandByPoint(point.fromArray(pos,i*3));
      box.max.y=1.6; box.expandByScalar(.28);
      box.getBoundingSphere(g.boundingSphere??=new THREE.Sphere());
    }
  }
  function distant(plots,dates) {
    n=t=0;
    for (const [i,plot] of plots.entries()) {
      if(dates[i].kind<0)continue;
      id=i; r=random(i);
      const [x,b]=plot.x,[a,end]=plot.y;
      part=0; flat(x,a,b,end,0);
      part=2;
      for(const y of [a,end]) blade(x,y,b,y,1,0,3.4);
      const step=plots.length>10 ? 6.25 : 3.125;
      for(let y=a;y<end;y+=step) {
        part=2;
        for(const edge of [x,b]) blade(edge,y,edge,y+step,1,y/1.6,step/1.6);
        part=1;
        for(let j=0;j<4;j++) {
          const p=x+(b-x)*j/4, q=x+(b-x)*(j+1)/4;
          const l=j===0?.86:1, m=j===3?.86:1;
          v(p,l,y,0,0);v(q,m,y,1,0);v(p,l,y+step,0,1);v(q,m,y+step,1,1);face();
        }
      }
    }
    finish();
  }
  function stalk(x,y,seed) {
    fx=x;fy=y;
    const angle=random(seed+117)*Math.PI*2, s=Math.sin(angle), c=Math.cos(angle);
    const dx=.126*random(seed+97)*c, dy=.126*random(seed+97)*s;
    // Thin green culm, a pair of folded leaves, then the ear.
    part=4;
    v(x-.008*s,0,y-.008*c,0,0);v(x+.008*s,0,y+.008*c,1,0);
    v(x+dx-.004*s,.956,y+dy-.004*c,0,1);v(x+dx+.004*s,.956,y+dy+.004*c,1,1);face();
    part=5;
    for(const sign of [-1,1]) {
      const b=sign===1?.16:.415, l=sign*(.085+.075*r);
      const u=x+b*dx,z=y+b*dy;
      v(u,b,z,0,b);v(u+.021*s,b+.04,z-.021*c,1,b+.04);
      v(u+l*c-.013*s,b+.29,z+l*s+.013*c,0,b+.29);
      v(u+1.07*l*c,b+.34,z+1.07*l*s,1,b+.34);face();
    }
    part=6;
    for(let i=0;i<2;i++){
      const w=.014+.008*r, u=(i?s:c)*w, z=(i?-c:s)*w;
      v(x+dx-u,.855,y+dy-z,0,0);v(x+dx+u,.855,y+dy+z,1,0);
      v(x+dx*1.48-u,1,y+dy*1.48-z,0,1);v(x+dx*1.48+u,1,y+dy*1.48+z,1,1);face();
    }
  }
  function close(plots,x,y,dates) {
    n=t=0;
    for (const [i,plot] of plots.entries()) {
      if(dates[i].kind<0)continue;
      id=i;
      const [a,b]=plot.x,[lo,hi]=plot.y;
      if(x<a-7.6 || x>b+7.6 || y<lo-7.6 || y>hi+7.6) continue;
      part=3;
      // Small crosses of stems fill the spaces between individual plants.
      for(let k=0;k<13;k++) for(let m=Math.max(0,Math.floor((y-lo-7.6)*2));m<Math.min(400,(y-lo+7.6)*2);m++) {
        const key=id*370013+k*10459+m*277;
        const p=a+(k+.5)*(b-a)/13, q=lo+.5*(m+.19+.62*random(key+91));
        if ((p-x)**2+(q-y)**2>56) continue;
        r=random(key+3);
        const o=(random(key+23)-.5)*.28, h=.87+.145*random(key+77),u=random(key+11);
        blade(Math.max(a,p-.18),clamp(q-o,lo,hi),Math.min(b,p+.18),clamp(q+o,lo,hi),h,u,.28);
        blade(p-o,Math.min(hi,q+.33),p+o,Math.max(lo,q-.33),h,u+.26,.43);
      }
      for(let k=0;k<28;k++) {
        const row=a+.175*(k+.5);
        if(Math.abs(row-x)>3.7) continue;
        for(let m=Math.max(0,Math.floor((y-lo-3.8)*8));m<Math.min(1600,(y-lo+3.8)*8);m++){
          const key=i*100000007+k*527123+m*281;
          const p=row+.07*(random(key)-.5), q=lo+(m+random(key+79))*.125;
          if((p-x)**2+(q-y)**2>13) continue;
          r=random(key+31);
          stalk(p,q,key);
        }
      }
    }
    finish();
  }
  return {mesh,distant,close};
}

export function makeCrops(ctx,ground) {
  const {THREE,W}=ctx;
  const plots=W.farm.strips.filter(p=>p.crop==='wheat').sort((a,b)=>a.acre-b.acre);
  if (plots.length!==10) throw new Error('Expected the opening ten wheat strips');
  const survey=cropSurvey(W.farm.strips);
  const ages=survey.map(()=>new THREE.Vector4()), parcels=survey.map(()=>new THREE.Vector4());
  const material=fieldMaterial(ctx,ages,parcels);
  const far=bed(THREE,material,15300,'Dated field strips'), near=bed(THREE,material,24500,'Crops at hand');
  let current=openingTickMs, mode=null, lastX=NaN,lastY=NaN;
  let layout='',active=plots,tick=null;
  const view={plots,survey,far:far.mesh,near:near.mesh,preview,update,at,dates:[],mode};
  const sheets=[];
  ground.traverse(o=>{
    if(o.userData.wheatSheet)o.visible=false;
    if(o.userData.cropSheet)sheets.push(o);
  });
  view.cut=(lane=-1,edge=0,dir=0)=>{
    if(ctx.living?.view || mode!==null)return;
    const [lo,hi]=plots[0].y;
    parcels[0].z=lane<0?0:lane>=7?1400:lane*200+clamp(dir>0?edge-lo:hi-edge,0,200);
  };
  const controls=ctx.Q.get('hud')==='0'||ctx.living?.view?null:wheatControls(view);
  function at(ms) {
    const live=ctx.living?.view;
    const dates=live?cropDates(survey,live):wheatDates(plots,ms,mode);
    active=live?survey:plots;
    current=ms;tick=live?.tickMs??null;
    view.dates=dates;
    for(let i=0;i<dates.length;i++){
      const d=dates[i], headed=d.headed??clamp((d.ageDays-210)/6,0,1);
      ages[i].set(d.height,d.gold,headed,d.ageDays);
      parcels[i].set(active[i].x[0],active[i].y[0],(d.harvestedCm||0)/100,d.kind??0);
    }
    const key=dates.map(d=>d.kind<0?'0':'1').join('');
    if(key!==layout){
      layout=key;lastX=NaN;
      for(const o of sheets)o.visible=!live;
      far.distant(active,dates);
    }
    return dates;
  }
  function preview(value=null) {
    mode=value; view.mode=mode;
    return at(current);
  }
  function update(x,y) {
    const now=ctx.living?.view?.tickMs??null;
    if(tick!==now)at(now??openingTickMs);
    x=Math.round(x*2)*.5;y=Math.round(y*2)*.5;
    if(x===lastX && y===lastY)return;
    lastX=x;lastY=y;
    controls?.(x,y);
    near.close(active,x,y,view.dates);
  }
  at(current); update(0,0);
  ground.add(far.mesh,near.mesh);
  return view;
}

// This is a read-only field study. Leave the preview for the actual date.
function wheatControls(view) {
  const book=document.createElement('aside');
  book.id='wheatBook';
  book.hidden=true;
  book.setAttribute('aria-label','Wheat preview');
  book.innerHTML='<button type="button" aria-label="Earlier stage">‹</button>'+
    '<div aria-live="polite"><small>Wheat preview</small><strong></strong></div>'+
    '<button type="button" aria-label="Later stage">›</button>'+
    '<button type="button" aria-label="End preview">Done</button>';
  const launch=document.createElement('button');
  launch.id='wheatBtn'; launch.textContent='Wheat'; launch.hidden=true;
  launch.setAttribute('aria-label','Preview wheat growth');
  launch.setAttribute('aria-controls',book.id); launch.setAttribute('aria-expanded','false');
  document.getElementById('keys').append(launch);
  document.body.append(book);
  const [left,right,done]=book.querySelectorAll('button'), line=book.querySelector('strong');
  const pages=[['stages','All stages'],[-267,'Seeded'],[-255,'Shoots'],[-100,'Growing'],[-30,'In ear'],[-9,'Ripening'],[0,'Ripe']];
  let index=0;
  function show(i) {
    index=(i+pages.length)%pages.length;
    const [at,title]=pages[index];
    const [first]=view.preview(at);
    line.textContent=title+(at==='stages'?'':' · Day '+Math.floor(first.ageDays));
    book.hidden=false;
    launch.setAttribute('aria-expanded','true');
    document.getElementById('hintWalk').classList.add('gone');
  }
  function close() {
    if(book.hidden)return;
    book.hidden=true;
    launch.setAttribute('aria-expanded','false'); view.preview(null);
  }
  launch.onclick=()=>book.hidden?show(0):close();
  left.onclick=()=>show(index-1);right.onclick=()=>show(index+1);done.onclick=close;
  return (x,y)=>{
    const nearby=y>70 && y<283 && x>-3.5 && x<63;
    if(launch.hidden===nearby) launch.hidden=!nearby;
    if(!nearby) close();
  };
}

