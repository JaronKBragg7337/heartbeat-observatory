// The old farm was light-baked in a single GLB. Keep the shaded planks,
// scoop, measure and every other rope. Only remove the sacks on this deck.
import {makeClothSack} from './cloth-sacks.mjs';

export function storedSacks(ctx) {
  const {THREE:T,ROOMS,animals}=ctx, stock=new T.Group(),pt=new T.Vector3();
  stock.name='Earlier harvest on the raised boards';
  const removed={hessian:0,rope:0};
  ROOMS.farm.updateWorldMatrix(true,true);
  ROOMS.farm.traverse(mesh=>{
    const part=mesh.userData.storePart;
    if(!part)return;
    const g=mesh.geometry,idx=g.index,p=g.attributes.position,keep=[];
    for(let j=0;j<idx.count;j+=3) {
      const a=idx.getX(j),b=idx.getX(j+1),c=idx.getX(j+2);
      pt.fromBufferAttribute(p,a).applyMatrix4(mesh.matrixWorld);
      if(pt.x>=-11 && pt.x<=-7.4 && pt.z<=-81.4 && pt.z>=-88 && pt.y>.19 && pt.y<1.25)
        removed[part]++;
      else keep.push(a,b,c);
    }
    if(keep.length!==idx.count)g.setIndex(keep);
  });
  // Two instanced cloth shapes for the 21 standing and 8 stacked sacks.
  // Leave the near edge of the boards clear for this day's four sacks.
  const upright=[],slumped=[],model=new T.Object3D(),shade=new T.Color();
  for(let row=0;row<4;row++)for(let col=0;col<(row===3?3:5);col++) {
    const x=-7.95-row*.50,y=82+col*.52,t=row*5+col;
    const short=row>1 && t%3===0;
    (short?slumped:upright).push([x+.024*Math.sin(t),y,.221,.77*t,1+.06*Math.sin(t*4),false]);
    if(row<2 && col<4)upright.push([x-.02,y+.24,.912,(t%2?Math.PI:0)+ .12*Math.sin(t*3),.85,true]);
  }
  upright.push([-10.4,87.30,.221,-1.2,.99,false],[-9.90,87.05,.221,.3,1.04,false]);
  slumped.push([-10.50,86.75,.221,-2.3,1,false]);
  for(const [variant,locations,fill] of [[5,upright,1],[8,slumped,.55]]) {
    // On test walks reserve geometry for the clerk. Only the fixed back pile changes.
    const sides=ctx.Q?.get('dev')==='1'?12:20;
    const sack=makeClothSack(ctx,animals.lit,variant,sides);sack.update(fill,1,0);
    // No direct sun in the back of the barn. Keep the same weave and
    // normal map, with a separate material so daylight cargo is unchanged.
    const mesh=new T.InstancedMesh(sack.root.geometry,sack.root.material.clone(),locations.length);
    mesh.name=fill===1?'Stored full sacks':'Stored part sacks';
    locations.forEach(([x,y,h,yaw,scale,side],i)=>{
      model.position.set(x,h,-y);
      model.rotation.set(side?Math.PI/2:0,yaw,0,'YXZ');
      model.scale.set(1,scale,side ? .84 : 1);
      if(side)model.translateY(-.25);
      model.updateMatrix();mesh.setMatrixAt(i,model.matrix);
      const k=(x < -10 ? .36 : side ? .31 : .24)*(1+.16*Math.sin(4*i));
      mesh.setColorAt(i,shade.setRGB(k,k*.95,k*.88));
    });
    mesh.computeBoundingSphere();stock.add(mesh);
  }
  stock.userData={count:upright.length+slumped.length,removed};
  return stock;
}
