// Air/water surface above the independently shaded damp substrate. Film mass
// is converted from moisture units to metres. The boundary is interpolated
// between cells rather than drawn as square tiles.
import { makeMesh } from './mesh.js';

export function filmMesh({ film, res, origin, size, particleVolume, deposit, ground, minDepth = 0.00005, meshClearance = 0.00015 }) {
  const cs=size/res, scale=particleVolume/(deposit*cs*cs), N=res*res;
  const heights=new Float32Array(N), depths=new Float32Array(N);
  const pos=[], nrm=[], uv=[], idx=[]; let maximum=0, minX=res, minZ=res, maxX=-1, maxZ=-1;
  for(let z=0;z<res;z++) for(let x=0;x<res;x++) {
    const i=x+z*res, px=origin[0]+(x+0.5)*cs, pz=origin[1]+(z+0.5)*cs;
    const d=Math.max(0,film[i]*scale); depths[i]=d; maximum=Math.max(maximum,d);
    if(d>=minDepth) {minX=Math.min(minX,x);maxX=Math.max(maxX,x);minZ=Math.min(minZ,z);maxZ=Math.max(maxZ,z);}
    heights[i]=ground(px,pz)+d+meshClearance;
    pos.push(px,heights[i],pz); uv.push(x/(res-1),z/(res-1));
  }
  if(maximum<minDepth) return null;
  // Smooth the shading normal over adjacent wet cells while keeping the
  // geometric height and mass-derived depth unchanged.
  const smooth=heights.slice();
  for(let z=Math.max(0,minZ-3);z<=Math.min(res-1,maxZ+3);z++) for(let x=Math.max(0,minX-3);x<=Math.min(res-1,maxX+3);x++) {
    let sum=0,weight=0;
    for(let dz=-2;dz<=2;dz++) for(let dx=-2;dx<=2;dx++) {
      const qx=x+dx,qz=z+dz;if(qx<0||qz<0||qx>=res||qz>=res) continue;
      const j=qx+qz*res;if(depths[j]<minDepth) continue;
      const w=1/(1+dx*dx+dz*dz);sum+=heights[j]*w;weight+=w;
    }
    smooth[x+z*res]=weight?sum/weight:heights[x+z*res];
  }
  for(let z=0;z<res;z++) for(let x=0;x<res;x++) {
    const xm=Math.max(0,x-1),xp=Math.min(res-1,x+1),zm=Math.max(0,z-1),zp=Math.min(res-1,z+1);
    const nx=-(smooth[xp+z*res]-smooth[xm+z*res])/((xp-xm)*cs), nz=-(smooth[x+zp*res]-smooth[x+zm*res])/((zp-zm)*cs);
    const len=Math.hypot(nx,1,nz);nrm.push(nx/len,1/len,nz/len);
  }
  const edge=(a,b)=>{
    const t=(minDepth-depths[a])/(depths[b]-depths[a]), k=pos.length/3;
    for(let j=0;j<3;j++) {pos.push(pos[a*3+j]+t*(pos[b*3+j]-pos[a*3+j]));nrm.push(nrm[a*3+j]+t*(nrm[b*3+j]-nrm[a*3+j]));}
    for(let j=0;j<2;j++) uv.push(uv[a*2+j]+t*(uv[b*2+j]-uv[a*2+j]));
    return k;
  };
  const triangle=(a,b,c)=>{
    const old=[a,b,c], polygon=[];
    for(let k=0;k<3;k++) {
      const u=old[k],v=old[(k+1)%3],inside=depths[u]>=minDepth,next=depths[v]>=minDepth;
      if(inside) polygon.push(u);
      if(inside!==next) polygon.push(edge(u,v));
    }
    for(let k=1;k+1<polygon.length;k++) idx.push(polygon[0],polygon[k],polygon[k+1]);
  };
  for(let z=0;z<res-1;z++) for(let x=0;x<res-1;x++) {
    const a=x+z*res,b=a+1,c=a+res,d=c+1;
    if(Math.max(depths[a],depths[b],depths[c],depths[d])>=minDepth) {triangle(a,c,b);triangle(b,c,d);}
  }
  return idx.length ? makeMesh(pos,nrm,uv,idx) : null;
}
