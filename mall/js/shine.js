// The polished floor: the hall drawn once more from under the floor, smaller and soft, and laid faintly on the stone. Stronger the flatter you look at it.
// Only the richer picture steps ask for it (Menu > Picture). Nothing here is even loaded until then.
import * as THREE from 'three';
const SIZE=[0,.3,.42,.6],R=21.42,PI=Math.PI;   // how big the second picture is, by step; and how far the stone goes from the middle to each of its five sides
export default function(M){
 const{st}=M,r=st.r,V=(...a)=>new THREE.Vector3(...a);let level=0,n=0,fade=0;/* it comes up gently, never with a pop */
 const rt=new THREE.WebGLRenderTarget(4,4,{generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter,type:THREE.HalfFloatType}),c=new THREE.PerspectiveCamera(),U={uM:{value:rt.texture},uV:{value:new THREE.Matrix4()},uK:{value:0}};
 const P=[],I=[];for(let k=0;k<5;k++){const a=(-54+72*k)*PI/180,d=R/Math.cos(PI/5);P.push(Math.cos(a)*d,.004,-Math.sin(a)*d);}for(let k=1;k<4;k++)I.push(0,k,k+1);
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);
 const m=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,uniforms:U,
  vertexShader:'uniform mat4 uV;varying vec4 vC;varying vec3 vP;void main(){vP=position;vC=uV*vec4(position,1.);gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform sampler2D uM;uniform float uK;varying vec4 vC;varying vec3 vP;void main(){vec2 u=vC.xy/vC.w;vec3 d=normalize(cameraPosition-vP);float e=clamp(d.y,0.,1.),f=(.04+.62*pow(1.-e,4.))*uK,o=1.+e*3.2,w=.004+e*.010;/* looking down, what you see mirrored is far above, so the stone blurs it more */
   vec3 k=texture2D(uM,u,o+.3).rgb*.28+(texture2D(uM,u+vec2(w,0.),o+1.).rgb+texture2D(uM,u-vec2(w,0.),o+1.).rgb+texture2D(uM,u+vec2(0.,w*1.3),o+1.).rgb+texture2D(uM,u-vec2(0.,w*1.3),o+1.).rgb)*.18;gl_FragColor=vec4(min(k,vec3(6.)),f);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`}));m.frustumCulled=false;m.renderOrder=.5;m.visible=false;m.name='polished floor';st.s.add(m);
 const half=new THREE.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),pl=new THREE.Vector4(),q=new THREE.Vector4(),look=V(),up=V(),plane=new THREE.Plane(),vp=new THREE.Vector4();
 // is any of the stone in front of you? Out in the lot, deep in a shop or in the warehouse this costs nothing
 const ball=new THREE.Sphere(V(0,0,0),R/Math.cos(PI/5)),fr=new THREE.Frustum(),fm=new THREE.Matrix4();
 return{set(v){level=v;if(!v)fade=0;},get on(){return m.visible;},m,rt,frame(cam,dt=0){if(level>0)fade=Math.min(1,fade+dt/1.8);
  const p=cam.position,near=Math.hypot(p.x,p.z)<44&&p.y>.12&&p.y<13;let on=level>0&&near&&!M.shot2d;if(on){cam.updateMatrixWorld();fr.setFromProjectionMatrix(fm.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));on=fr.intersectsSphere(ball);}
  U.uK.value=on?fade*fade*(3-2*fade):0;if(!on){m.visible=false;return;}if(level<2&&n++%2&&m.visible)return;
  const k=SIZE[level]*Math.min(2,Math.max(1,M.dpr||1)),w=Math.round(innerWidth*k),h=Math.round(innerHeight*k);if(rt.width!==w||rt.height!==h)rt.setSize(w,h);
  c.fov=cam.fov;c.aspect=cam.aspect;c.near=cam.near;c.far=90;c.layers.mask=cam.layers.mask;c.position.copy(p);c.position.y*=-1;cam.getWorldDirection(look);look.y*=-1;up.set(0,1,0).applyQuaternion(cam.quaternion);up.y*=-1;c.up.copy(up);c.lookAt(look.add(c.position));c.updateMatrixWorld();c.updateProjectionMatrix();
  U.uV.value.copy(half).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse);
  // draw only what stands above the floor
  plane.set(V(0,1,0),-.004).applyMatrix4(c.matrixWorldInverse);const e=c.projectionMatrix.elements;pl.set(plane.normal.x,plane.normal.y,plane.normal.z,plane.constant);q.set((Math.sign(pl.x)+e[8])/e[0],(Math.sign(pl.y)+e[9])/e[5],-1,(1+e[10])/e[14]);pl.multiplyScalar(2/pl.dot(q));e[2]=pl.x;e[6]=pl.y;e[10]=pl.z+1;e[14]=pl.w;c.projectionMatrixInverse.copy(c.projectionMatrix).invert();
  m.visible=false;const old=r.getRenderTarget(),tm=r.toneMapping;r.toneMapping=THREE.NoToneMapping;r.setRenderTarget(rt);r.clear();r.render(st.s,c);r.setRenderTarget(old);r.toneMapping=tm;m.visible=true;}};
}
