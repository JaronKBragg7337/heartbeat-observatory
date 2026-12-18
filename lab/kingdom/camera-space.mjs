// Keep the whole near plane clear on either side of thin doors and fences.
// World-space triangle positions come from the rendered geometry, including
// glTF scale/quantization. A grid keeps remote rooms out of the per-frame test.
export function cameraSpace(THREE) {
  const cell = 2, key = (x,z) => x + z*65536;
  const grid = new Map(), large = [], chunks = [];
  const a = new THREE.Vector3(), b = a.clone(), c = a.clone();
  const normal = a.clone(), p = a.clone(), q = a.clone(), edge = a.clone();
  const triangle = new THREE.Triangle(a,b,c);
  let serial=0;

  function add(root) {
    root.updateWorldMatrix(true,true);
    root.traverse(mesh=>{
      if (!mesh.isMesh || mesh.isSkinnedMesh || mesh.isInstancedMesh || mesh.material.transparent) return;
      const geo = mesh.geometry, pos = geo.attributes.position;
      const xyz = new Float32Array(3*pos.count);
      for(let i=0;i<pos.count;i++) p.fromBufferAttribute(pos,i).applyMatrix4(mesh.matrixWorld).toArray(xyz,i*3);
      const idx=geo.index?.array, faces=Math.floor((idx?.length ?? pos.count)/3);
      const chunk={root,mesh,xyz,idx,seen:new Uint32Array(faces)};
      chunks.push(chunk);
      for(let face=0;face<faces;face++){
        const i=face*3;
        a.fromArray(xyz,3*(idx?idx[i]:i));
        b.fromArray(xyz,3*(idx?idx[i+1]:i+1));
        c.fromArray(xyz,3*(idx?idx[i+2]:i+2));
        const left=Math.floor(Math.min(a.x,b.x,c.x)/cell), right=Math.floor(Math.max(a.x,b.x,c.x)/cell);
        const back=Math.floor(Math.min(a.z,b.z,c.z)/cell), front=Math.floor(Math.max(a.z,b.z,c.z)/cell);
        if((right-left+1)*(front-back+1)>128){large.push(chunk,face);continue;}
        for(let z=back;z<=front;z++) for(let x=left;x<=right;x++) {
          const k=key(x,z);
          let list=grid.get(k);
          if(!list)grid.set(k,list=[]);
          list.push(chunk,face);
        }
      }
    });
  }

  // Earliest contact of a moving sphere with a vertex and the following edge.
  // Each edge is a finite cylinder, the three vertex spheres close their ends.
  function edgeLimit(start,dir,u,v,r2,limit) {
    q.subVectors(start,u);
    const along=dir.dot(q), d=q.lengthSq()-r2, h=along*along-d;
    if(d<=0)return 0;
    if(along<0 && h>=0)limit=Math.min(limit,-along-Math.sqrt(h));
    edge.subVectors(v,u);
    const len=edge.lengthSq(), projection=edge.dot(q), velocity=edge.dot(dir);
    const A=len-velocity*velocity, B=len*along-projection*velocity, C=len*d-projection*projection;
    if(projection>=0 && projection<=len && C<=0 && len>0)return 0;
    if(A>1e-12 && B<0) {
      const disc=B*B-A*C;
      if(disc>=0){
        const t=(-B-Math.sqrt(disc))/A, s=projection+t*velocity;
        if(t>=0 && t<limit && s>=0 && s<=len)return t;
      }
    }
    return limit;
  }
  function hit(start,dir,r,limit) {
    triangle.getNormal(normal);
    const side=normal.dot(q.subVectors(start,a)), speed=normal.dot(dir);
    if((side>r && side+speed*limit>r)||(side< -r && side+speed*limit< -r))return limit;
    const t=side>r?(r-side)/speed:side< -r?(-r-side)/speed:0;
    if(t>=0 && t<=limit && triangle.containsPoint(p.copy(start).addScaledVector(dir,t)))return t;
    limit=edgeLimit(start,dir,a,b,r*r,limit);
    limit=edgeLimit(start,dir,b,c,r*r,limit);
    return edgeLimit(start,dir,c,a,r*r,limit);
  }
  // dir is normalized. Only test faces in the swept bounds, once per query.
  function distance(start,dir,length,radius) {
    if(length<=0)return 0;
    if(++serial===0xffffffff){for(const chunk of chunks)chunk.seen.fill(0);serial=1;}
    const endX=start.x+dir.x*length,endY=start.y+dir.y*length,endZ=start.z+dir.z*length;
    const x0=Math.min(start.x,endX)-radius,x1=Math.max(start.x,endX)+radius;
    const y0=Math.min(start.y,endY)-radius,y1=Math.max(start.y,endY)+radius;
    const z0=Math.min(start.z,endZ)-radius,z1=Math.max(start.z,endZ)+radius;
    let limit=length;
    function visit(list) {
      if(!list)return;
      for(let j=0;j<list.length && limit>0;j+=2){
        const chunk=list[j],face=list[j+1];
        if(chunk.seen[face]===serial||!chunk.root.visible||!chunk.mesh.visible)continue;
        chunk.seen[face]=serial;
        const {xyz,idx}=chunk,i=face*3;
        const u=3*(idx?idx[i]:i),v=3*(idx?idx[i+1]:i+1),w=3*(idx?idx[i+2]:i+2);
        if((xyz[u+1]<y0&&xyz[v+1]<y0&&xyz[w+1]<y0)||(xyz[u+1]>y1&&xyz[v+1]>y1&&xyz[w+1]>y1)||
           (xyz[u]<x0&&xyz[v]<x0&&xyz[w]<x0)||(xyz[u]>x1&&xyz[v]>x1&&xyz[w]>x1)||
           (xyz[u+2]<z0&&xyz[v+2]<z0&&xyz[w+2]<z0)||(xyz[u+2]>z1&&xyz[v+2]>z1&&xyz[w+2]>z1))continue;
        a.fromArray(xyz,u);b.fromArray(xyz,v);c.fromArray(xyz,w);
        limit=hit(start,dir,radius,limit);
      }
    }
    visit(large);
    for(let z=Math.floor(z0/cell);z<=Math.floor(z1/cell);z++)
      for(let x=Math.floor(x0/cell);x<=Math.floor(x1/cell);x++) visit(grid.get(key(x,z)));
    return Math.max(0,limit);
  }
  return {add,distance};
}
