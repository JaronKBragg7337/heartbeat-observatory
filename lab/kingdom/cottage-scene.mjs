import {makeCottageStock} from './cottage-stock.mjs';
import {makeCottageBeds} from './cottage-beds.mjs';

const DAY=86400000, x0=-5.85,y0=74.6;
const lane=[[-5,54.75],[-4.94,55.2],[-1.15,55.2],[-1.15,69.5],[-1.5,74.76]];
const swing=[-3.46,74.76],hen=[x0+1.67,y0-.86],goat=[x0+1.76,y0+.88];
const clamp=t=>Math.min(1,Math.max(0,t));

// Replace just the old crop cones and thirty canes. The fence, soil,
// spade, barn and its shared timber batch stay exactly where they were.
function changePlot(room,T) {
  room.updateWorldMatrix(true,true);
  const v=new T.Vector3(),changes=[];
  room.traverse(m=>{
    if(!m.isMesh||!m.userData.oldPlot)return;
    const geo=m.geometry,attr=geo.getAttribute('position'),ix=geo.index,kept=[];
    const remove=i=>{
      v.fromBufferAttribute(attr,i).applyMatrix4(m.matrixWorld);
      return v.x>-7.22&&v.x<-2.60&&v.z< -77.55&&v.z> -83.56;
    };
    for(let i=0;i<ix.count;i+=3){
      const a=ix.getX(i),b=ix.getX(i+1),c=ix.getX(i+2);
      if(!remove(a)||!remove(b)||!remove(c))kept.push(a,b,c);
    }
    if(kept.length<ix.count)changes.push([geo,ix,kept]);
  });
  if(changes.length<2)throw Error('The farm plot has moved');
  for(const [geo,,kept] of changes)geo.setIndex(kept);
  return changes.reduce((n,[,ix,kept])=>n+(ix.count-kept.length)/3,0);
}

function follow(points,u) {
  const distance=i=>Math.hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1]);
  let len=0;
  for(let i=1;i<points.length;i++)len+=distance(i);
  let pos=len*clamp(u);
  for(let i=1;i<points.length;i++){
    const segment=distance(i);
    if(pos>segment&&i<points.length-1){pos-=segment;continue;}
    const [x,y]=points[i-1],dx=points[i][0]-x,dy=points[i][1]-y;
    return {x:x+dx*pos/segment,y:y+dy*pos/segment,yaw:Math.atan2(dx,-dy),walk:true};
  }
}

// Recover the exact route from game minutes even after an absence.
// Work strokes run on wall seconds so they still read at normal speed.
export function maudPlace(job,minute){
  const bed=[-2.04,78+job.bed*1.5];
  const there=point=>({x:point[0],y:point[1],walk:false,yaw:-Math.PI/2});
  if(minute<859)return follow([...lane,bed],(minute-841)/18);
  if(minute<880)return there(bed);
  if(minute<888)return follow([bed,lane.at(-1),swing,hen],(minute-880)/8);
  if(minute<910)return there(hen);
  if(minute<912)return follow([hen,goat],(minute-910)/2);
  if(minute<940)return there(goat);
  return follow([goat,swing,...lane.slice().reverse()],(minute-940)/18);
}

// The baked-in ladle belongs at the hearth. Leave the shared cook and
// reaper geometry alone. The low detail spoon and its handle are detached
// islands beyond the fingers of the right hand in the rest pose.
function fieldKit(f){
  const replace=new Map(),slots=[];
  for(const lv of f.lv){
    for(const m of lv?.meshes??[]){
      const g=m.geometry,{position:p,kit}=g.attributes;
      const remove=new Set();
      if(kit){
        for(let i=0;i<p.count;i++)if(kit.getX(i)===5&&kit.getY(i)===.5)remove.add(i);
      }else{
        for(let i=0;i<p.count;i++)if(p.getZ(i)>.40)remove.add(i);
        if(!remove.size)continue;
        let count=0;
        while(count!==remove.size){
          count=remove.size;
          for(let i=0;i<g.index.count;i+=3){
            const a=g.index.getX(i),b=g.index.getX(i+1),c=g.index.getX(i+2);
            if(remove.has(a)||remove.has(b)||remove.has(c)){remove.add(a);remove.add(b);remove.add(c);}
          }
        }
      }
      if(!remove.size||remove.size>100)continue;
      const work=g.clone();
      work.setIndex(Array.from(g.index.array).filter(i=>!remove.has(i)));
      replace.set(g,work);slots.push([m,g,work]);
    }
  }
  for(const m of f.shadows)if(replace.has(m.geometry))slots.push([m,m.geometry,replace.get(m.geometry)]);
  return out=>{for(const [m,g,work] of slots)m.geometry=out?work:g;};
}

// A folded linen cloth ties over Maud's existing close white wimple.
// Work in head-bone space so the knot turns with her as she stoops.
function linen({THREE:T,people,env},f){
  const pos=[],color=[],index=[],n=32,c=new T.Color();
  const ring=(j,fn)=>{
    for(let i=0;i<n;i++){
      const a=2*Math.PI*i/n,[x,y,z,tint,k]=fn(a);
      pos.push(x,y,z);
      c.setHex(tint).multiplyScalar(k);color.push(c.r,c.g,c.b);
      if(j&&j!==10){
        const u=(j-1)*n+i,v=(j-1)*n+(i+1)%n;
        index.push(u,v,u+n,v,v+n,u+n);
      }
    }
  };
  for(let j=0;j<10;j++)ring(j,a=>{
    const ahead=Math.cos(a),side=Math.sin(a),back=(1-ahead)/2;
    const h=[.079,.088,.096,.107,.119,.144,.163,.181,.192,.196][j];
    const r=[1,1.04,1.05,1.045,1.06,.988,.85,.66,.39,.001][j];
    const ripple=Math.sin(a*8+.1*j)+.5*Math.cos(a*13);
    const fold=1+.023*ripple;
    return [.104*side*r*fold,h-back*(.129*(1-j/9))+.004*ripple,
      .122*ahead*r*fold-.013-back*.048*(1-j/9),
      j<=1?0x82442d:j<=3?0xc08148:0xc9b389,.86+.10*ripple+.05*ahead];
  });
  // Gathered fabric down the nape, with one tail folded over the other.
  for(let j=0;j<8;j++)ring(j+10,a=>{
    const s=j/7,k=Math.sin(a*6+j*.14);
    return [.018*Math.sin(s*Math.PI)+Math.sin(a)*(.088-.067*s),
      -.133+s*.108+.006*k,-.144+.033*s+Math.cos(a)*(.05-.022*s)+.007*k,
      j>5?0x8c4d32:0xbca47d,.80+.16*k];
  });
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('color',new T.Float32BufferAttribute(color,3));
  g.setIndex(index);g.computeVertexNormals();
  const mat=people.lit(new T.MeshStandardMaterial({roughness:1,envMap:env.out,vertexColors:true,side:T.DoubleSide}),{value:1},null,'cottage-kerchief');
  const mesh=new T.Mesh(g,mat);
  mesh.name='Outdoor kerchief';f.bones.head.add(mesh);mesh.visible=false;
  return mesh;
}

function workBasket({THREE:T,merge,people,env}){
  const parts=[];
  const add=(g,col)=>{
    const a=g.index?g.toNonIndexed():g;
    const rgb=new T.Color(col),array=new Float32Array(a.attributes.position.count*3);
    for(let i=0;i<array.length;i+=3)rgb.toArray(array,i);
    a.setAttribute('color',new T.BufferAttribute(array,3));parts.push(a);
  };
  for(let i=0;i<7;i++){
    const r=.125+i*.007;
    add(new T.CylinderGeometry(r+.007,r,.028,14,1,true).translate(0,-.337+i*.025,0),i%2?0x996338:0xb78447);
  }
  add(new T.CylinderGeometry(.129,.12,.021,14).translate(0,-.35,0),0x754c2b);
  add(new T.TorusGeometry(.175,.012,5,14,Math.PI).translate(0,-.175,0),0x825432);
  const mat=people.lit(new T.MeshStandardMaterial({vertexColors:true,envMap:env.out,roughness:.95,side:T.DoubleSide}),{value:1},null,'market-basket');
  const group=new T.Group();group.add(new T.Mesh(merge(parts),mat));parts.length=0;
  for(let i=0;i<9;i++){
    const a=i*2.4;
    add(new T.SphereGeometry(.065,7,5).scale(.67,1.38,.8).rotateZ(.8).rotateY(a).translate(Math.sin(a)*.092,-.19,Math.cos(a)*.092),[0x5b7935,0x9baa50,0x405e28][i%3]);
  }
  const leaves=new T.Mesh(merge(parts),mat);group.add(leaves);
  parts.length=0;
  for(let i=-1;i<=1;i++)add(new T.SphereGeometry(.036,8,6).scale(.9,1.32,.9).translate(.072*i,-.135,.058),i===0?0xcfa375:0xf1dcb7);
  const eggs=new T.Mesh(merge(parts),mat);group.add(eggs);
  return {group,leaves,eggs};
}

export function makeCottageScene(ctx){
  const {THREE:T,people,ROOMS,WALK,animals,env,groups}=ctx;
  const maud=people.figs.goodwife,beds=makeCottageBeds(ctx),stock=makeCottageStock(ctx);
  const basket=workBasket(ctx),kit=fieldKit(maud),cloth=linen(ctx,maud);
  beds.group.position.set(-4.9,0,-81);
  stock.group.position.set(x0,.008,-y0);
  const start=maud.root.position.clone(),yaw0=maud.yaw0;
  const axis=new T.Vector3(),left=new T.Vector3(),right=new T.Vector3(),offset=new T.Vector3();
  const state={active:false,walk:false,task:'',handError:0,positions:null};
  const cleared=changePlot(ROOMS.farm,T);
  WALK.blocks=[...WALK.blocks,['r',x0-2.25,x0+1.48,y0-1.7,y0+1.7,0]];
  groups.world.add(stock.group,beds.group,basket.group);
  function pose(f,dt,t){
    if(f.level>1||f.level<0)return;
    const j=state.job,walking=state.walk,milking=j.task==='goat'&&!walking;
    const pulse=.5+.5*Math.sin(t*(milking?4.8:2.25));
    const reach=walking?0:milking?1.49:j.task==='hens'?.89+.48*pulse:.72+.40*pulse;
    const q=f.root.quaternion,p=f.root.position;
    axis.set(1,0,0).applyQuaternion(q);
    if(milking){
      // Lower the hips and fit both legs back to their footprints.
      const drop=.35;
      f.root.children[0].position.y-=drop;
      people.protoWorld.call(f.root,true);
      for(const side of ['l','r']){
        const ankle=f.bones['foot_'+side];
        people.fitLeg(f.bones['thigh_'+side],ankle.parent,ankle,offset.set(0,drop,0));
      }
    }
    people.worldTwist(f.bones.spine_01,axis,reach*.64);
    people.worldTwist(f.bones.spine_02,axis,reach*.36);
    people.worldTwist(f.bones.neck_01,axis,-reach*.42);
    left.set(.39,walking?.89:milking?.42:.82,.15+.13*reach).applyQuaternion(q);
    left.x+=p.x;left.z+=p.z;
    if(walking){
      right.set(-.29,.81,.03+.15*Math.sin(f.cyc*Math.PI*2)).applyQuaternion(q);
      right.x+=p.x;right.z+=p.z;
    }else if(milking){
      right.set(x0+1.17,.41-.063*pulse,-y0-.79);
    }else if(j.task==='hens'){
      right.set(x0+1.36-.16*pulse,.88-.26*pulse,-y0+.9-.09*(1-pulse));
    }else{
      right.set(-2.42-.37*pulse,1.16-.15*pulse,p.z-.16+.10*Math.sin(t*1.12));
    }
    animals.reach(f,'l',left);
    state.handError=animals.reach(f,'r',right);
    basket.group.position.set(0,.085,0).applyMatrix4(f.bones.hand_l.matrixWorld);
    basket.group.rotation.y=f.root.rotation.y+Math.PI/2;
    basket.leaves.visible=!!j.bowls;
    basket.eggs.visible=!!j.eggs;
    basket.eggs.geometry.setDrawRange(0,Math.floor(basket.eggs.geometry.attributes.position.count/3)*j.eggs);
    basket.eggs.position.y=j.bowls?0:-.155;
  }
  function update(view,K,t){
    const c=view?.cottage,j=c?.job,minute=(view?.tickMs%DAY)/60000;
    const land=ROOMS.farm.visible;
    basket.group.visible=false;
    stock.group.visible=beds.group.visible=!!c&&land&&Math.hypot(K.x+5,K.y-78)<43;
    if(beds.group.visible){
      const day=Math.floor(view.tickMs/DAY);
      beds.update(c.beds.map(b=>clamp(1-(b.due-day)/b.interval)),t);
      const eggs=j?.nest??0;
      const milk=j?.task==='goat'?j.dairy*clamp((minute-912)/28):0;
      stock.update({eggs,milk,task:j?.task??''},t);
    }
    state.job=j;state.task=j?.task??'';
    if(!j){
      if(state.active){
        kit(false);maud.root.position.copy(start);maud.root.rotation.y=yaw0;maud.nod=0;maud.look=0;
        maud.outdoors=null;maud.post=null;maud.force=3;maud.armsOwn=true;
        maud.set.setEnv(env.cot);maud.set.M.wool.color.setScalar(2.3);
        state.active=false;state.walk=false;
      }
      return;
    }
    if(!state.active){
      kit(true);state.active=true;maud.force=3;maud.outdoors=pose;
      maud.set.setEnv(env.out);maud.set.M.wool.color.setScalar(1.36);
    }
    const at=maudPlace(j,minute);
    state.positions=at;state.walk=at.walk;
    maud.root.position.set(at.x,.012-maud.feet,-at.y);maud.root.rotation.y=at.yaw;
    maud.look=0;maud.nod=at.walk?0:.28;maud.bowT=9;maud.walking=at.walk;
  }
  function finish(){
    cloth.visible=basket.group.visible=!!(state.active&&maud.root.visible&&maud.level>=0&&maud.level<=1);
  }
  return {beds,stock,basket,cleared,state,update,finish};
}
