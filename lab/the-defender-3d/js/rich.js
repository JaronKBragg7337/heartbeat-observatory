// What the top steps of the picture add: real shadows, sun coming through the windows with dust in it, and a polished floor that shows the room.
// Nothing here is made until a step asks for it, and the starting step (Sharp) asks for none of it.   R = rich(W, sunlight on people);  R.set(settings);  R.frame(dt, cam)
export const STEPS = [
  { id: 'light', name: 'Lightest', dpr: 1, shadow: 1, extra: 0 }, { id: 'fair', name: 'Light', dpr: 1.3, shadow: 1, extra: 0 }, { id: 'good', name: 'Good', dpr: 1.7, shadow: 1, extra: 0 },
  { id: 'sharp', name: 'Sharp', dpr: 2.2, shadow: 1, extra: 0 }, { id: 'best', name: 'Sharpest', dpr: 3, shadow: 2, extra: 2 }, { id: 'show', name: 'Showpiece', dpr: 3, shadow: 3, extra: 3 }];
// windows the morning sun comes through. side: the wall is at x (west) or at y (south). a = along the wall, w = width, z0 z1 = bottom and top, cols = panes across, deep = how far the light may reach
const WIN = [...[-6.85, -3.75, -.65, 2.45].map(a => ({ room: 'court', side: 'x', at: -6.6, a, w: 1.5, z0: 1.5, z1: 4.72, cols: 2, deep: 11 })), ...[-3.9, 3.9].map(a => ({ room: 'hall', side: 'y', at: -22, a, w: 1.3, z0: 1.39, z1: 3.75, cols: 2, deep: 7.3 })), { room: 'hall', side: 'x', at: -12.85, a: -12.1, w: 1.9, z0: 1.39, z1: 3.6, cols: 3, deep: 9 }];
export function rich(W, sun) {
  const { THREE, S, R } = W, V = (...a) => new THREE.Vector3(...a); let q = { shadow: 1, extra: 0 }, sh = null, air = null, glass = null, t = 0;
  const inC = () => W.me.y > -9.6 && W.me.x < 6.55, inH = () => W.me.y <= -9.6 && W.me.y > -22.1, inside = () => W.me.y > -22.1 && W.me.x > -16, up = () => W.house?.rk > .3;

  // ---- real shadows. People throw them; the floor and the people catch them. The room's own shadows are already painted
  // [x0 x1 y0 y1 height]: flat places somebody's shadow can land on, tables too
  const FLAT = [[-6.5, 4.02, -9.5, 6.4, .004], [-2.3, 2.3, 7.5, 9.4, .604], [4.09, 5.2, 0, 5.75, .154], [5.2, 6.5, 0, 5.75, .354], [-13, 13, -14.5, -9.7, .004], [-6.5, 6.5, -22, -14.5, .004], [6.8, 13.2, 4.6, 11.4, .004], [-30, 24, -31.45, -26, -.956], [-48, 24, -41, -31.55, -1.106], ...[0, 1, 2, 3, 4].map(i => [-5, 5, -26 + i * .46667, -26 + (i + 1) * .46667, -.796 + i * .16]), [-5, 5, -23.67, -22.25, .004]];
  function shadows() {
    const g = new THREE.BufferGeometry(), P = [], N = [], I = []; for (const [x0, x1, y0, y1, z] of FLAT) { const n = P.length / 3; P.push(x0, z, -y0, x1, z, -y0, x1, z, -y1, x0, z, -y1); for (let i = 0; i < 4; i++) N.push(0, 1, 0); I.push(n, n + 1, n + 2, n, n + 2, n + 3); }
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I);
    const m = new THREE.Mesh(g, new THREE.ShadowMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2, color: 0x0a0705 })); m.receiveShadow = true; m.frustumCulled = false; m.renderOrder = 1; m.name = 'real shade'; S.add(m);
    const c = sun.shadow.camera; c.near = 1; c.far = 26; sun.shadow.autoUpdate = false; sun.shadow.normalBias = .012; sun.shadow.bias = -.0004; return { m, size: 0, at: V(), x: V(), y: V(), z: V() };
  }
  function shade(cam) {
    const on = q.shadow > 1, blob = blobs(); if (blob) { blob.material.visible = q.shadow > 0; } if (!on) { if (sh) { sh.m.visible = false; if (sun.castShadow) { sun.castShadow = false; R.shadowMap.enabled = false; } } return; }
    sh ??= shadows(); const big = q.shadow > 2, size = big ? 3072 : 2048, L = sun.shadow; if (sh.size !== size) { sh.size = size; L.map?.dispose(); L.map = null; L.mapSize.set(size, size); L.radius = big ? 5 : 3; L.blurSamples = 12; R.shadowMap.type = THREE.PCFSoftShadowMap; }
    if (!sun.castShadow) { R.shadowMap.enabled = true; sun.castShadow = true; }
    // on Canal Street at night there is no sun to throw one
    const live = sun.intensity > .02 && sun.position.y > sun.target.position.y + 1; sh.m.visible = live; L.intensity = live ? 1 : 0; if (!live) return;
    // the shadow picture covers what's in front of you, and moves in whole dots so edges don't crawl
    const half = up() ? 11 : 7.5, c = L.camera, d = sh.z.subVectors(sun.position, sun.target.position).normalize(), fw = up() ? 0 : 5; if (c.right !== half) { c.left = c.bottom = -half; c.right = c.top = half; c.updateProjectionMatrix(); }
    const p = sh.at.set(W.me.x + Math.cos(W.me.h) * fw, W.me.z + .8, -(W.me.y + Math.sin(W.me.h) * fw)); if (up()) p.set(cam.position.x, .8, cam.position.z - 1); const X = sh.x.set(0, 1, 0).cross(d).normalize(), Y = sh.y.crossVectors(d, X), dot = half * 2 / size, sx = p.dot(X), sy = p.dot(Y);
    p.addScaledVector(X, Math.round(sx / dot) * dot - sx).addScaledVector(Y, Math.round(sy / dot) * dot - sy); sun.target.position.copy(p); sun.position.copy(p).addScaledVector(d, 12); sun.target.updateMatrixWorld(); sun.updateMatrixWorld(); L.needsUpdate = true;
    // how dark: as much as the sun is of all the light here. Inside, most light comes from everywhere, so shadows are faint
    const hemi = W.softlight?.intensity || 2, k = sun.intensity / (sun.intensity + hemi * (inside() ? 1.15 : .55)); sh.m.material.opacity += (Math.min(.62, k * (inside() ? .62 : .8)) - sh.m.material.opacity) * .1;
  }
  let bm = null; const blobs = () => bm?.parent ? bm : bm = S.getObjectByName('people shade') || null;

  // ---- sun in the windows. Each row of panes throws one slanted shaft; the shader knows how much of it you are looking through
  function shafts() {
    const s0 = W.house.sky?.material.uniforms.s.value, U = { uS: { value: V(-.55, .67, .5) }, uC: { value: new THREE.Color(1, .9, .7) }, uK: { value: 0 }, uT: { value: 0 }, uP: { value: 2 } }, meshes = { court: [], hall: [] }, seeds = { court: [], hall: [] };
    const s = s0 ? s0.clone() : V(-.55, .67, .5).normalize();
    for (const w of WIN) { const gap = .07, pw = (w.w - gap * (w.cols - 1)) / w.cols; for (let i = 0; i < w.cols; i++) { const a0 = w.a - w.w / 2 + i * (pw + gap); meshes[w.room].push([w, a0, a0 + pw]); } }
    // a box in "window space": along the wall, up the glass, and into the room. Turned into the room it leans the way the sun does
    const box = new THREE.BoxGeometry(1, 1, 1).translate(.5, .5, .5), G = {}; for (const r in meshes) { const g = new THREE.InstancedBufferGeometry(); g.index = box.index; g.setAttribute('position', box.attributes.position); const A = [], B = []; for (const [w, a0, a1] of meshes[r]) { A.push(w.side === 'x' ? 1 : 0, w.at, a0, a1); B.push(w.z0, w.z1, w.deep, w.room === 'court' ? 1 : .8); } g.setAttribute('aA', new THREE.InstancedBufferAttribute(new Float32Array(A), 4)); g.setAttribute('aB', new THREE.InstancedBufferAttribute(new Float32Array(B), 4)); g.instanceCount = meshes[r].length; G[r] = g; }
    // from window space to the room and back. S = toward the sun (three's axes). n = how far in, measured straight from the wall
    const MAP = `uniform vec3 uS;vec3 room(vec3 w,vec4 A){float n=w.z;vec3 p;if(A.x>.5){float k=n/-uS.x;p=vec3(A.y,w.y,-w.x)-uS*k;}else{float k=n/uS.z;p=vec3(w.x,w.y,-A.y)-uS*k;}return p;}
      vec3 pane(vec3 p,vec4 A){if(A.x>.5){float n=p.x-A.y,k=n/-uS.x;vec3 q=p+uS*k;return vec3(-q.z,q.y,n);}float n=-A.y-p.z,k=n/uS.z;vec3 q=p+uS*k;return vec3(q.x,q.y,n);}`;
    const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: U, vertexShader: `attribute vec4 aA,aB;varying vec3 vP;varying vec4 vA,vB;${MAP}void main(){vA=aA;vB=aB;vec3 w=vec3(mix(aA.z,aA.w,position.x),mix(aB.x,aB.y,position.y),position.z*aB.z);vP=room(w,aA);gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`,
      fragmentShader: `varying vec3 vP;varying vec4 vA,vB;uniform vec3 uC;uniform float uK,uT;${MAP}
      void main(){vec3 o=pane(cameraPosition,vA),e=pane(vP,vA),d=e-o;vec3 lo=vec3(vA.z,vB.x,0.),hi=vec3(vA.w,vB.y,vB.z);
        bool in0=all(greaterThan(o,lo))&&all(lessThan(o,hi));if(gl_FrontFacing==in0&&!in0)discard;if(!in0&&!gl_FrontFacing)discard;
        vec3 q=1./(d+vec3(1e-5)),a=(lo-o)*q,b=(hi-o)*q,m=min(a,b),x=max(a,b);float t0=max(max(max(m.x,m.y),m.z),0.),t1=min(min(x.x,x.y),x.z);
        float fy=vP.y-cameraPosition.y;if(fy<-1e-4)t1=min(t1,-cameraPosition.y/fy);float far1=length(vP-cameraPosition);t0=max(t0,1.4/far1);if(t1<=t0)discard;
        float L=far1*(t1-t0),mid=(t0+t1)*.5;vec3 c=o+d*mid;vec2 f=(c.xy-lo.xy)/(hi.xy-lo.xy);
        float edge=smoothstep(0.,.16,f.x)*smoothstep(0.,.16,1.-f.x)*smoothstep(0.,.05,f.y)*smoothstep(0.,.10,1.-f.y),far=1.-smoothstep(vB.z*.25,vB.z,c.z);
        float drift=.86+.14*sin(c.x*3.1+c.z*1.7+uT*.11)*sin(c.y*2.3-c.z*1.1-uT*.07);
        float v=uK*vB.w*(1.-exp(-L*1.1))*edge*far*drift;gl_FragColor=vec4(uC*v,1.);}` });
    const out = { U, G: {}, D: {} }; for (const r in G) { const m = new THREE.Mesh(G[r], mat); m.frustumCulled = false; m.renderOrder = 7; m.name = 'sun shafts ' + r; m.visible = false; S.add(m); out.G[r] = m; }
    // dust: every speck lives inside a shaft, so it only shows where the sun is
    const dm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: U, vertexShader: `attribute vec4 aA,aB,aR;uniform float uT,uP;varying float vK;${MAP}void main(){vec3 r=vec3(aR.xyz);r.z=fract(r.z+uT*.0045*(.4+aR.w));r.x=fract(r.x+.05*sin(uT*.21+aR.w*40.)+uT*.004*(aR.w-.5));r.y=fract(r.y-uT*.0035*(.3+aR.w)+.02*sin(uT*.33+aR.x*30.));
      vec3 w=vec3(mix(aA.z,aA.w,r.x),mix(aB.x,aB.y,r.y),r.z*aB.z*.62);vec3 p=room(w,aA);vec4 v=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;float d=max(.25,-v.z);float e=smoothstep(0.,.12,r.x)*smoothstep(0.,.12,1.-r.x)*smoothstep(0.,.1,r.y)*smoothstep(0.,.1,1.-r.y)*smoothstep(0.,.05,r.z)*smoothstep(0.,.25,1.-r.z);
      float tw=.55+.45*sin(uT*(.7+aR.w*1.6)+aR.x*50.);vK=p.y<.03?0.:e*tw*smoothstep(.3,.9,d)*clamp(3.6/d,.12,1.);gl_PointSize=uP*clamp((.6+aR.w*aR.w*1.1)*4.2/d,1.,4.2);}`, fragmentShader: 'varying float vK;uniform vec3 uC;uniform float uK;void main(){vec2 c=gl_PointCoord*2.-1.;float r=1.-dot(c,c);if(r<=0.||vK<=.004)discard;gl_FragColor=vec4(mix(uC,vec3(1.),.45)*vK*r*1.5,1.);}' });
    let sd = 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647; for (const r in meshes) { const g = new THREE.BufferGeometry(), per = r === 'court' ? 60 : 44, A = [], B = [], C = [], P = []; for (const [w, a0, a1] of meshes[r]) for (let i = 0; i < per; i++) { A.push(w.side === 'x' ? 1 : 0, w.at, a0, a1); B.push(w.z0, w.z1, w.deep, 1); C.push(rnd(), rnd(), rnd(), rnd()); P.push(0, 0, 0); } g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aA', new THREE.Float32BufferAttribute(A, 4)); g.setAttribute('aB', new THREE.Float32BufferAttribute(B, 4)); g.setAttribute('aR', new THREE.Float32BufferAttribute(C, 4)); const m = new THREE.Points(g, dm); m.frustumCulled = false; m.renderOrder = 8; m.name = 'sun dust ' + r; m.visible = false; S.add(m); out.D[r] = m; }
    return out;
  }
  function sunny(dt) {
    const day = W.house && !W.house.standin && W.house.sky, on = q.extra > 0 && day && inside() && !up() && W.house.day > .5; if (!on) { if (air) for (const k of ['G', 'D']) for (const r in air[k]) air[k][r].visible = false; return; }
    air ??= shafts(); const su = W.house.sky.material.uniforms, U = air.U; U.uS.value.copy(su.s.value); const c = su.su.value, m = Math.max(c.x, c.y, c.z, .001); U.uC.value.setRGB(c.x / m, c.y / m * .97, c.z / m * .9); U.uK.value = .29 * W.house.day; U.uT.value = t; U.uP.value = W.qual.now.dpr; const C = inC(), H = inH(), pub = W.house.doors?.public?.a > .01; for (const r in air.G) { const v = r === 'court' ? C || pub : H || pub; air.G[r].visible = v && q.extra > 1; air.D[r].visible = v; }
  }

  // ---- the polished floor in the hall and lobby: the room drawn once more from under the floor, smaller and soft, laid on faintly. Stronger the flatter you look at it
  function mirror() {
    const rt = new THREE.WebGLRenderTarget(4, 4, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, type: THREE.HalfFloatType }), cam = new THREE.PerspectiveCamera(), U = { uM: { value: rt.texture }, uV: { value: new THREE.Matrix4() } }, g = new THREE.BufferGeometry(), P = [], I = []; for (const [x0, x1, y0, y1] of [[-13, 13, -14.5, -9.72], [-6.5, 6.5, -22, -14.5]]) { const n = P.length / 3; P.push(x0, .003, -y0, x1, .003, -y0, x1, .003, -y1, x0, .003, -y1); I.push(n, n + 1, n + 2, n, n + 2, n + 3); } g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I);
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1, uniforms: U, vertexShader: 'uniform mat4 uV;varying vec4 vC;varying vec3 vP;void main(){vP=position;vC=uV*vec4(position,1.);gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
      fragmentShader: `uniform sampler2D uM;varying vec4 vC;varying vec3 vP;void main(){vec2 u=vC.xy/vC.w;vec3 d=normalize(cameraPosition-vP);float f=.05+.62*pow(1.-clamp(d.y,0.,1.),4.);vec3 c=texture2D(uM,u,1.6).rgb*.4+(texture2D(uM,u+vec2(.006,.0),2.4).rgb+texture2D(uM,u-vec2(.006,0.),2.4).rgb+texture2D(uM,u+vec2(0.,.009),2.4).rgb)*.2;
        gl_FragColor=vec4(c,f);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}` })); m.frustumCulled = false; m.renderOrder = .5; m.name = 'polished floor'; S.add(m); return { m, rt, cam, U, pl: new THREE.Vector4(), q: new THREE.Vector4(), look: V(), b: new THREE.Matrix4().set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1) };
  }
  function floor(cam) {
    const on = q.extra > 2 && W.house && inside() && inH() && !up() && cam.position.y > .1; if (!on) { if (glass) glass.m.visible = false; return; }
    glass ??= mirror(); const g = glass, k = .5 * W.qual.now.dpr / Math.max(1, W.qual.now.dpr / 2), w = Math.round(innerWidth * k), h = Math.round(innerHeight * k); if (g.rt.width !== w || g.rt.height !== h) g.rt.setSize(w, h);
    const c = g.cam; cam.updateMatrixWorld(); c.fov = cam.fov; c.aspect = cam.aspect; c.near = cam.near; c.far = 60; c.position.copy(cam.position); c.position.y *= -1; cam.getWorldDirection(g.look); g.look.y *= -1; const up1 = V(0, 1, 0).applyQuaternion(cam.quaternion); up1.y *= -1; c.up.copy(up1); c.lookAt(g.look.add(c.position)); c.updateMatrixWorld(); c.updateProjectionMatrix();
    g.U.uV.value.copy(g.b).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse);
    // only what is above the floor
    const P = new THREE.Plane(V(0, 1, 0), -.002).applyMatrix4(c.matrixWorldInverse), e = c.projectionMatrix.elements; g.pl.set(P.normal.x, P.normal.y, P.normal.z, P.constant); g.q.set((Math.sign(g.pl.x) + e[8]) / e[0], (Math.sign(g.pl.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]); g.pl.multiplyScalar(2 / g.pl.dot(g.q)); e[2] = g.pl.x; e[6] = g.pl.y; e[10] = g.pl.z + 1; e[14] = g.pl.w; c.projectionMatrixInverse.copy(c.projectionMatrix).invert();
    const hide = [g.m, sh?.m, blobs(), air?.G.hall, air?.G.court, air?.D.hall, air?.D.court].filter(o => o?.visible); hide.forEach(o => o.visible = false); const old = R.getRenderTarget(), au = R.shadowMap.autoUpdate, tm = R.toneMapping; R.shadowMap.autoUpdate = false; R.toneMapping = THREE.NoToneMapping; R.setRenderTarget(g.rt); R.clear(); R.render(S, c); R.setRenderTarget(old); R.toneMapping = tm; R.shadowMap.autoUpdate = au; hide.forEach(o => o.visible = true); g.m.visible = true;
  }
  return { set(n) { q = { shadow: n.shadow ?? 1, extra: n.extra ?? 0 }; }, get q() { return q; }, frame(dt, cam) { t += dt; shade(cam); sunny(dt); floor(cam); }, get parts() { return { sh, air, glass }; } };
}
