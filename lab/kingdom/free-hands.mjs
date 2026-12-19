// The goodwife's ladle is baked into her skinned clothes. Alice, the cook
// and the cottage resident share the original buffer, including at low LOD.
function withoutLadle(THREE, mesh) {
  const g=mesh.geometry, {position,skinIndex,skinWeight,kit}=g.attributes;
  const right=mesh.skeleton.bones.findIndex(b=>b.name==='hand_r');
  if (right<0 || !g.index || !skinIndex || !skinWeight) return g;

  // In the bind pose only the bowl and shaft project past Z=.40 (the
  // fingertips end by .31). At near LOD the separate shaft end cap also
  // carries build_people.py's wax material, encoded by people.mjs as 5,.5.
  const remove=new Uint8Array(position.count);
  let found=false;
  for(let i=0;i<position.count;i++) {
    if (skinIndex.getX(i)!==right || skinWeight.getX(i)!==1) continue;
    if (position.getZ(i)>.4 || (kit && kit.getX(i)===5 && kit.getY(i)===.5)) {
      remove[i]=1;
      found=true;
    }
  }
  if(!found) return g;

  // The two simplified models keep the shaft and bowl as disconnected
  // islands. Follow their indices back through the grip, never by distance:
  // the hand occupies the same space but shares no vertices with the tool.
  const ix=g.index.array;
  let changed;
  do {
    changed=false;
    for(let t=0;t<ix.length;t+=3) {
      const a=ix[t],b=ix[t+1],c=ix[t+2];
      const n=remove[a]+remove[b]+remove[c];
      if(n===0 || n===3) continue;
      remove[a]=remove[b]=remove[c]=1;
      changed=true;
    }
  } while(changed);

  // Compact even the unreferenced positions so future bounds and mesh
  // queries cannot see the old ladle. Preserve raw, normalized skin data.
  const out=new THREE.BufferGeometry(), remap=new Uint32Array(position.count);
  let count=0;
  for(let i=0;i<position.count;i++) if(!remove[i]) remap[i]=count++;
  for(const [key,attr] of Object.entries(g.attributes)) {
    const {array,itemSize,normalized}=attr;
    const target=new array.constructor(count*itemSize);
    const stride=attr.isInterleavedBufferAttribute?attr.data.stride:itemSize;
    const offset=attr.isInterleavedBufferAttribute?attr.offset:0;
    for(let i=0;i<position.count;i++) if(!remove[i]) {
      for(let j=0;j<itemSize;j++) target[remap[i]*itemSize+j]=array[i*stride+offset+j];
    }
    out.setAttribute(key,new THREE.BufferAttribute(target,itemSize,normalized));
  }
  const indices=[];
  for(const i of ix) if(!remove[i]) indices.push(remap[i]);
  out.setIndex(indices);
  return out;
}

export function freeHands(THREE,alice) {
  const replacements=new Map();
  for(const level of alice.lv) for(const mesh of level?.meshes??[]) {
    const source=mesh.geometry;
    if(!replacements.has(source)) replacements.set(source,withoutLadle(THREE,mesh));
    mesh.geometry=replacements.get(source);
  }
  for(const shadow of alice.shadows)
    shadow.geometry=replacements.get(shadow.geometry)??shadow.geometry;
}
