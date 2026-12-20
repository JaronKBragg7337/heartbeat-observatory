// One detailed working strip and a low-cost silhouette for finished strips.
// The share's route is the only source of cut length.
const clamp = (x,lo,hi)=>Math.max(lo,Math.min(x,hi));
function noise(n) {
  let i=Math.imul(n ^ (n>>>16),0x45d9f3b);
  i=Math.imul(i ^ (i>>>16),0x45d9f3b);
  return ((i ^ (i>>>16))>>>0)/4294967296;
}

// Remove the old static half-row, retaining the neighbouring strip and all
// its light-map coordinates. The loaded GLB uses quantized, scaled vertices.
function retireRidges(THREE,ground,mud,plot) {
  let removed=0;
  ground.updateMatrixWorld(true);
  const v=new THREE.Vector3();
  ground.traverse(o=>{
    if (!o.isMesh || o.material.uniforms?.map?.value!==mud) return;
    const g=o.geometry, pos=g.attributes.position, ix=g.index;
    if (!ix) return;
    const keep=[];
    for (let i=0;i<ix.count;i+=3) {
      let inside=true;
      for (let j=i;j<i+3;j++) {
        v.fromBufferAttribute(pos,ix.getX(j)).applyMatrix4(o.matrixWorld);
        if (v.x<plot.x[0]-.002 || v.x>plot.x[1]+.002 || -v.z<plot.y[0]-.002 ||
            -v.z>plot.y[1]+.002 || v.y<.01 || v.y>.16) inside=false;
      }
      if (inside) removed++;
      else keep.push(ix.getX(i),ix.getX(i+1),ix.getX(i+2));
    }
    if (keep.length!==ix.count) g.setIndex(keep);
  });
  return removed;
}

// The near meadow has the old ridges' shadows baked into it. Unshare the
// two triangles with their neighbour, then sample the sunlit edge of the
// same parcel for lighting. The ground texture and adjacent UVs stay put.
function relight(THREE,ground,fallow,plot,scale=.35) {
  const v=new THREE.Vector3(), eps=.002;
  let count=0;
  ground.traverse(o=>{
    if (!o.isMesh || o.material.uniforms?.map?.value!==fallow) return;
    const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();
    const {uv1,position}=g.attributes;
    if (!uv1) return;
    const selected=[];
    let right=-Infinity;
    for (let i=0;i<position.count;i+=3) {
      let inside=true;
      for (let k=i;k<i+3;k++) {
        v.fromBufferAttribute(position,k).applyMatrix4(o.matrixWorld);
        if (v.x<plot.x[0]-eps || v.x>plot.x[1]+eps ||
            -v.z<plot.y[0]-eps || -v.z>plot.y[1]+eps) inside=false;
      }
      if (!inside) continue;
      for (let k=i;k<i+3;k++) {
        selected.push(k);
        right=Math.max(right,uv1.getX(k));
      }
    }
    if (!selected.length) return;
    for (const k of selected) uv1.setX(k,right+scale*(uv1.getX(k)-right));
    count+=selected.length/3;
    o.geometry=g;
  });
  return count;
}

export function cutAt(lane,s) {
  const d=clamp((s-lane.startS)/(lane.endS-lane.startS),0,1);
  return lane.from+(lane.to-lane.from)*d;
}

// Both soil pictures already belong to the farm. Rotate and resample them
// at unrelated scales in fixed world space. The material never stretches
// when the oxen advance. Relief and the dark seam are in metres.
export function makeSoil(ctx,holder,plot,route) {
  const demo=route;
  const {THREE,ROOMS,U,tex,DIR}=ctx;
  const mud=tex('tex/brown_mud_dry.webp'), dirt=tex('tex/dirt_floor.webp');
  const material=new THREE.ShaderMaterial({
    uniforms:{mud:{value:mud},dirt:{value:dirt},sun:{value:DIR},exposure:U.exposure},
    side:THREE.DoubleSide,
    vertexShader:`
      attribute float value;
      varying float shade;
      varying vec3 world;
      void main(){
        shade=value; world=position;
        gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      uniform sampler2D mud,dirt;
      uniform vec3 sun;
      uniform float exposure;
      varying vec3 world;
      varying float shade;
      void main(){
        vec2 p=world.xz;
        vec2 rot=mat2(.80,.60,-.60,.80)*p;
        vec3 a=texture2D(mud,p*.61+sin(rot*.97)*.051).rgb;
        vec3 b=texture2D(dirt,rot*1.27).rgb;
        float damp=texture2D(mud,rot*.17).g;
        vec3 N=normalize(cross(dFdx(world),dFdy(world)));
        float wrap=clamp(.19+.81*dot(N,-sun),0.,1.);
        vec3 c=(a*.76+b*.17)*vec3(.94,.69,.54);
        c*=vec3(.39,.45,.53)+vec3(1.08,.96,.81)*wrap;
        c*=(.76+min(.60,2.6*damp))*shade;
        c=mix(c,vec3(.92,.80,.62)*1.9,smoothstep(30.,190.,length(p-cameraPosition.xz)));
        gl_FragColor=vec4(c*exposure,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  // Single bounded draw, adaptive longitudinal density. Long completed
  // rows need only a silhouette in the distance, with detail near the king.
  const geo=new THREE.BufferGeometry(), limit=9700;
  const xyz=new Float32Array(9500*3), shade=new Float32Array(9500), index=new Uint16Array(limit*3);
  const attribute=(arr,n)=>new THREE.BufferAttribute(arr,n).setUsage(THREE.DynamicDrawUsage);
  geo.setAttribute('position',attribute(xyz,3));
  geo.setAttribute('value',attribute(shade,1));
  geo.setIndex(attribute(index,1));
  geo.setDrawRange(0,0);
  const mesh=new THREE.Mesh(geo,material);
  mesh.name='Freshly turned soil';
  mesh.frustumCulled=false;
  const api={mesh,removed:0,fronts:[],tris:0,update};
  const profile=[[-.50,.008,.92],[-.38,.041,1.06],[-.18,.019,.60],[-.06,.012,.43],[.075,.090,.89],[.265,.128,1.30],[.50,.009,.88]];
  let vertices=0, indices=0, lastS=-1, lastZone=NaN;
  function vertex(x,h,y,tone) {
    const i=vertices++;
    xyz[3*i]=x; xyz[3*i+1]=h; xyz[3*i+2]=-y; shade[i]=tone;
    return i;
  }
  function triangle(a,b,c) {index[indices++]=a;index[indices++]=b;index[indices++]=c;}
  function band(lane,i,length,kingY,settled) {
    if (length<=0) return;
    const dir=Math.sign(lane.to-lane.from), focus=dir*(kingY-lane.from);
    const stops=[0,length];
    for (const d of [.12,.40]) if (length>d) stops.push(d);
    // Fixed sample positions keep the soil stable as the cut grows.
    for (let x=8;x<length;x+=8) stops.push(x);
    for (let x=Math.max(.25,focus-5); x<Math.min(length,focus+5); x+=.25) stops.push(x);
    for (const d of [.07,.17,.32,.52,.78,1.15]) if (length>d) stops.push(length-d);
    stops.sort((a,b)=>a-b);
    let prev=-1, distance=-1;
    for (const d of stops) {
      if (d-distance<.01 && d!==length) continue;
      distance=d;
      const y=lane.from+dir*d, id=Math.round(y*100)*617+i*101;
      const tail=Math.min(1,d/.35,(length-d)/.70);
      const taper=.07+.93*Math.min(1,(length-d)/.41,d/.18);
      const wobble=.013*Math.sin(y*3.8+i)+.008*Math.sin(y*8.9);
      const swell=.82+.23*noise(id+2)+.14*Math.sin(y*4.7+i);
      const curl=.12*(1-settled)*Math.sin(Math.PI*clamp((length-d)/1.15,0,1));
      const begin=vertices;
      for (let j=0;j<profile.length;j++) {
        const [a,h,ao]=profile[j];
        const q=noise(id+j*53);
        // Close the seam without disturbing the outside of the strip.
        const outer=j===0 || j===profile.length-1;
        const boundary=(dir*a>0)!==!!route.ascending ? i===0 : i===route.lanes.length-1;
        const side=outer ? a*lane.width+(boundary ? -Math.sign(a)*(.022+wobble) : Math.sign(a)*.002)
          : a*lane.width+(.5-q)*.045;
        const ridge=j===4 || j===5;
        const height=.005+tail*(h*swell*(.80+.39*q)+(ridge?curl:0));
        vertex(lane.x+dir*side*taper,height,y,ao*(.78+noise(id+j*19)*.38));
        if (prev!==-1 && j) {
          triangle(prev+j-1,prev+j,begin+j);
          triangle(prev+j-1,begin+j,begin+j-1);
        }
      }
      prev=begin;
    }
  }

  // Irregular pieces of the slice roll over the mouldboard then settle on
  // the crest. Each one has a permanent position indexed by lane and metre.
  function clod(x,y,h,r,t,angle) {
    const c=Math.cos(angle), s=Math.sin(angle);
    const first=vertices;
    const part=(a,b,z,u)=>vertex(x+r*(a*c-z*s),h+r*(a*s+z*c),y+r*b,u*t);
    part(-1,-.3,.14,.7); part(.13,-1.33,.13,.83); part(.95,-.05,-.2,.90);
    part(-.16,1.18,.1,.95); part(.11,-.21,.88,1.1); part(-.12,.1,-.94,.54);
    for (let k=0;k<4;k++) {
      const j=first+(k+1)%4;
      triangle(first+k,j,first+4); triangle(j,first+k,first+5);
    }
  }
  function chunks(lane,i,length,kingY,settled) {
    if (!length) return;
    const dir=Math.sign(lane.to-lane.from), at=dir*(kingY-lane.from);
    const low=Math.max(0,Math.floor((at-5)*4)), high=Math.ceil(Math.min(at+5,length)*4);
    for (let k=low;k<high && indices+24<=limit*3;k++) {
      const n=i*13397+k*257, d=.25*(k+noise(n)), behind=length-d;
      if (behind<=.03) continue;
      const r=.024+.062*noise(n+13), offset=noise(n+7);
      const age=clamp(behind/.92+settled,0,1), throwUp=Math.sin(Math.PI*age);
      const x=lane.x+dir*Math.min(lane.width*.5-r-.01,.015+(.11+.17*offset)*age);
      const edge=clamp(Math.min(d,Math.abs(lane.to-lane.from)-d)/.38,0,1);
      const h=.006+edge*((.045+.064*(1-Math.abs(offset-.45)))*age+.165*throwUp);
      clod(x,lane.from+dir*d,h,Math.min(.7*behind,edge*r*(.35+.65*age)),.78+.55*noise(n+9),i+dir*age*2.6+offset);
    }
  }
  // A stationary viewer reuses finished rows. On a turn even the new
  // slice is at rest after the first half metre. Rebuild near detail when
  // the king crosses a metre mark, including after a seek or reset.
  let doneRows=-1, baseVertices=0, baseIndices=0, fullUpload=true;
  geo.index.onUpload(()=>{ fullUpload=false; });
  function drawLane(i,zone,y,settled) {
    const lane=route.lanes[i], d=Math.abs(y-lane.from);
    band(lane,i,d,zone,settled);
    chunks(lane,i,d,zone,settled);
  }
  let background=null,previous='';
  function completed(routes) {
    const key=routes.map(p=>p.id).join(',');
    if(key===previous)return;
    previous=key;
    if(!routes.length){background.visible=false;return;}
    if(!background) {
      background=api.completed=new THREE.Mesh(new THREE.BufferGeometry(),material);
      background.name='Settled furrows';
      background.frustumCulled=false;
      holder.add(background);
    }
    // A three-point ridge, one draw shared by all distant strips.
    const pos=[],tone=[],faces=[];
    for(const p of routes)for(const row of p.lanes) {
      const base=tone.length;
      for(const y of [row.from,row.to])for(const [offset,h,shade] of [[-.5,.007,.69],[.19,.084,1.04],[.5,.007,.69]]) {
        pos.push(row.x+offset*row.width,h,-y);
        tone.push(shade);
      }
      for(let j=base;j<base+2;j++)faces.push(j,j+1,j+3,j+1,j+4,j+3);
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    g.setAttribute('value',new THREE.Float32BufferAttribute(tone,1));
    g.setIndex(faces);
    background.geometry.dispose();
    background.geometry=g;
    background.visible=true;
  }
  // The old field asset also bakes a completed strip 2 into the meadow.
  // Keep this only for the original demo. The live world starts unworked.
  let liveGround=false, swaps;
  function switchGround(on) {
    if(on===liveGround)return;
    liveGround=on;
    if(!swaps) {
      swaps=[];
      const ground=ROOMS.farm_ground,fallow=tex('tex/fallow.jpg');
      ground.traverse(mesh=>{
        const map=mesh.material?.uniforms?.map?.value;
        if(mesh.isMesh && (map===mud || map===fallow)) {
          swaps.push({mesh,demo:mesh.geometry});
          if(map===mud)mesh.geometry=mesh.geometry.clone();
        }
      });
      const both={x:[-13.6,plot.x[1]],y:plot.y};
      api.retired=retireRidges(THREE,ground,mud,both);
      relight(THREE,ground,fallow,both,.17);
      for(const s of swaps)s.live=s.mesh.geometry;
    }
    for(const s of swaps)s.mesh.geometry=on?s.live:s.demo;
  }
  function update(s,kingY,live=null) {
    switchGround(!!live);
    const next=live?.detail??demo;
    if(next!==route) {
      route=next;lastS=-1;doneRows=-1;api.fronts.length=0;
    }
    if(live || previous)completed(live?.settled??[]);
    if(live)s=live.pose?.s??live.detail?.length??0;
    const zone=Math.round(kingY);
    if (lastZone===zone && s===lastS) return;
    lastS=s;
    let finished=0;
    for (let i=0;i<route.lanes.length;i++) {
      const l=route.lanes[i];
      api.fronts[i]=cutAt(l,s);
      if (s>=l.endS+.5) finished++;
    }
    const active=route.lanes[finished];
    const rebuild=lastZone!==zone || doneRows!==finished;
    if (rebuild) {
      lastZone=zone; doneRows=finished;
      vertices=indices=0;
      for (let i=0;i<finished;i++) drawLane(i,zone,api.fronts[i],1);
      baseVertices=vertices; baseIndices=indices;
      fullUpload=true;
    }
    const working=active && s>active.startS;
    if (!rebuild && !working && indices===baseIndices) return;
    vertices=baseVertices; indices=baseIndices;
    if (working) drawLane(finished,zone,api.fronts[finished],clamp((s-active.endS)/.5,0,1));
    if (indices>index.length || vertices>shade.length) throw new Error('Soil geometry exceeds phone budget');
    const v=fullUpload?0:baseVertices, ix=fullUpload?0:baseIndices;
    for (const [attr,start,end] of [[geo.attributes.position,3*v,3*vertices],
      [geo.attributes.value,v,vertices],[geo.index,ix,indices]]) {
      attr.clearUpdateRanges();
      if (end>start) {
        attr.addUpdateRange(start,end-start);
        attr.needsUpdate=true;
      }
    }
    api.tris=indices/3;
    geo.setDrawRange(0,indices);
    mesh.visible=!!indices;
  }

  // Cast vertically only when a handful is thrown. Check the actual active
  // triangles, including clods, so grain lands on a crest or in the groove.
  api.heightAt=(x,y)=>{
    const z=-y;
    let top=0;
    for(let t=0;t<indices;t+=3) {
      const a=index[t]*3,b=index[t+1]*3,c=index[t+2]*3;
      const ax=xyz[a],az=xyz[a+2],bx=xyz[b],bz=xyz[b+2],cx=xyz[c],cz=xyz[c+2];
      if(x<Math.min(ax,bx,cx)||x>Math.max(ax,bx,cx)||z<Math.min(az,bz,cz)||z>Math.max(az,bz,cz)) continue;
      const det=(bz-cz)*(ax-cx)+(cx-bx)*(az-cz);
      if(Math.abs(det)<1e-10)continue;
      const u=((bz-cz)*(x-cx)+(cx-bx)*(z-cz))/det;
      const v=((cz-az)*(x-cx)+(ax-cx)*(z-cz))/det;
      if(u>=0 && v>=0 && u+v<=1) top=Math.max(top,u*xyz[a+1]+v*xyz[b+1]+(1-u-v)*xyz[c+1]);
    }
    return top;
  };
  update(ctx.living?.view ? 0 : route.defaultS,route.lanes[0].to);
  api.removed=retireRidges(THREE,ROOMS.farm_ground,mud,plot);
  api.relit=relight(THREE,ROOMS.farm_ground,tex('tex/fallow.jpg'),plot);
  switchGround(!!ctx.living?.view);
  holder.add(mesh);
  return api;
}
