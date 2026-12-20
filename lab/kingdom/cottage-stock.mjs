// Local metres, +X towards the lane. All fixed parts share a single draw.
// Only the articulated pieces and the two stock indicators move.
export function makeCottageStock(ctx) {
  const {THREE:T}=ctx, {sin,cos,PI}=Math, tau=2*PI;
  const group=new T.Group(); group.name='Cottage yard';
  // One small tile, stretched along the grain on each timber and much finer
  // on the coats. Mipmaps keep the flecks from crawling at lane distance.
  function grainTile(){
    const n=128, pixels=new Uint8Array(n*n*4);
    let seed=3671;
    const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)-.5;
    function noise(size){
      const field=Float32Array.from({length:size*size},rand),m=size-1;
      const at=(a,b)=>field[(a&m)+(b&m)*size];
      return (u,v)=>{
        const x=u*size,y=v*size,i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j;
        return (1-b)*((1-a)*at(i,j)+a*at(i+1,j))+b*((1-a)*at(i,j+1)+a*at(i+1,j+1));
      };
    }
    const bend=noise(4),bark=noise(8),fibre=noise(32),speck=noise(64);
    for(let y=0;y<n;y++)for(let x=0;x<n;x++){
      const u=x/n,v=y/n,w=v+.077*bend(u,v),grain=sin(tau*(w*13+.52*bark(u,w)));
      const k=.76+.35*bark(u,w)+.42*fibre(u,w)+.24*speck(u,v)+.25*rand()
        -.23*Math.max(0,grain)**6;
      const i=4*(x+n*y);
      pixels[i]=pixels[i+1]=pixels[i+2]=Math.max(52,Math.min(255,k*255));
      pixels[i+3]=255;
    }
    const map=new T.DataTexture(pixels,n,n);
    map.wrapS=map.wrapT=T.RepeatWrapping;map.generateMipmaps=true;
    map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;
    map.needsUpdate=true;return map;
  }
  const paint=new T.MeshStandardMaterial({vertexColors:true,map:grainTile(),roughness:.98,metalness:0,
    side:T.DoubleSide,envMap:ctx.env.out,envMapIntensity:.72});
  // The enclosure is outdoors, beyond the castle shadow. Use the same
  // warm wrap light and ray direction as the working team.
  paint.onBeforeCompile=sh=>{
    sh.uniforms.stockSun={value:ctx.DIR??new T.Vector3(-.8315,-.5197,.1963)};
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>',
      '#include <common>\nuniform vec3 stockSun;').replace('#include <lights_fragment_end>',
      `#include <lights_fragment_end>
      vec3 day=normalize((viewMatrix*vec4(-stockSun,0.)).xyz);
      float edge=clamp((dot(normal,day)+.25)/1.25,0.,1.);
      reflectedLight.directDiffuse+=vec3(4.6,3.2,1.94)*edge*material.diffuseColor*RECIPROCAL_PI;`);
  };
  const V=(x,y,z)=>new T.Vector3(x,y,z);
  const up=V(0,1,0),ink=new T.Color(),origin=new T.Matrix4();
  const frame=(p,r)=>new T.Matrix4().makeRotationFromEuler(new T.Euler(...r)).setPosition(...p);
  let basis=origin;
  // Copy the primitives into compact, indexed position/normal/colour buffers.
  // Shade creases and lower surfaces in the paint before transforming them.
  function batch(name,parent=group,p=[0,0,0]){
    const positions=[],normals=[],colors=[],uv=[],indices=[];
    let wood=false;
    function add(g,col,axis=1) {
      const offset=positions.length/3;
      g.applyMatrix4(basis);
      const {position,normal}=g.attributes;
      const shift=offset*.03833;
      for(let i=0;i<position.count;i++){
        const x=position.getX(i), y=position.getY(i), z=position.getZ(i);
        positions.push(x,y,z);
        normals.push(normal.getX(i),normal.getY(i),normal.getZ(i));
        ink.setHex(typeof col==='function'?col(i):col);
        // Keep broad weather stains and fine fibres aligned with each plank.
        const u=axis===0?x:axis===1?y:z,v=axis===0?y+z:axis===1?x+z:x+y;
        if(wood)uv.push(u*.89+shift,v*4.5+shift*.78);
        else uv.push((x+z)*5.3+y*.8+shift,y*3.8+(x-z)*.87);
        let k=.9+.19*normal.getY(i)+.044*sin(x*24+y*28+z*19);
        if(wood){
          const wall=x<-.68&&z>.25&&y<1.475-.64*Math.abs(z-.865);
          const eave=wall?Math.max(0,Math.min(1,(y+.64*Math.abs(z-.865)-.9)*1.92)):0;
          k*=.69*(1-.4*eave)*(.65+.35*Math.min(1,y*4));
          ink.r+=.23*(ink.g-ink.r);ink.b+=.23*(ink.g-ink.b);
        }
        colors.push(ink.r*k,ink.g*k,ink.b*k);
      }
      for(const j of g.index.array)indices.push(offset+j);
      g.dispose();
    }
    function ball(p,r,col,angle=[0,0,0],sides=7,bands=4) {
      const g=new T.SphereGeometry(1,sides,bands);
      g.scale(...r).applyMatrix4(frame(p,angle));
      add(g,col);
    }
    function board(p,size,col,angle=[0,0,0]){
      add(new T.BoxGeometry(...size).applyMatrix4(frame(p,angle)),col,size.indexOf(Math.max(...size)));
    }
    function rod(a,b,r,end,col,n=6,cap=false) {
      const v=V(...b).sub(V(...a)),length=v.length();
      const m=new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(up,v.normalize()));
      m.setPosition(V(...a).lerp(V(...b),.5));
      add(new T.CylinderGeometry(end,r,length,n,1,!cap).applyMatrix4(m),col);
    }
    // Transverse rings [centre x,y,z, radius u,v] give the silhouettes
    // of the animals, with a separate painted coat at each vertex.
    function loft(axis,rows,col,n=10) {
      const pos=[],ix=[],hues=[],u=(axis+1)%3,v=(axis+2)%3;
      rows.forEach((row,j)=>{
        for(let i=0;i<n;i++){
          const a=i*tau/n,c=cos(a),s=sin(a),q=row.slice(0,3);
          q[u]+=row[3]*c;q[v]+=row[4]*s;
          pos.push(...q);hues.push(typeof col==='function'?col(j,c,s):col);
          if(j){
            const k=(j-1)*n+i,l=(j-1)*n+(i+1)%n;
            ix.push(k,l,k+n,l,l+n,k+n);
          }
        }
      });
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(ix);
      g.computeVertexNormals();add(g,i=>hues[i]);
    }
    function hoop(x,y,z,r,tube,col,n=16) {
      add(new T.TorusGeometry(r,tube,4,n).rotateX(PI/2).translate(x,y,z),col);
    }
    function done(){
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
      g.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
      g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
      g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(indices);
      const m=new T.Mesh(g,paint);m.name=name;m.position.set(...p);parent.add(m);
      return m;
    }
    return {ball,board,rod,loft,hoop,done,timber(value){wood=value;}};
  }
  const fixed=batch('Henhouse, rails and stock'), {ball,board,rod,loft,hoop}=fixed;
  fixed.timber(true);
  const oak=[0x93623c,0xac7649,0x946441,0x855734,0xa37350],cut=0xbf955d,rail=0x795138;
  const straw=[0xe6b96b,0xb88a41,0xd7a859],iron=0x494443;
  const taupe=0x876444,dark=0x3d3029,cream=0xf6dfb4;
  const sides=[-1,1];
  // One soft, layered contact pass under feet, eaves and resting objects.
  const floor=[],shade=[],faces=[];
  function shadow(x,z,rx,rz,opacity,core=0){
    const start=floor.length/3,n=12;
    floor.push(x,.019,z);shade.push(.025,.014,.007,opacity);
    for(let i=0;i<n;i++){
      const a=i*tau/n,k=start+1+i,l=start+1+(i+1)%n;
      floor.push(x+rx*cos(a),.019,z+rz*sin(a));shade.push(.025,.014,.007,0);
      if(core)faces.push(start,k+n,l+n,k,l,k+n,k+n,l,l+n);
      else faces.push(start,k,l);
    }
    if(core)for(let i=0;i<n;i++){
      const a=i*tau/n;
      floor.push(x+rx*core*cos(a),.019,z+rz*core*sin(a));
      shade.push(.025,.014,.007,opacity*.89);
    }
  }
  // Raised oak coop, a dark open hatch and weathered overlapping shakes.
  shadow(-1.27,.86,.94,.81,.86,.66);
  shadow(-.48,.866,.61,.32,.67,.46);
  for(const x of [-1.89,-.83])for(const z of [.37,1.36]){
    board([x,.55,z],[.085,1.09,.084],rail);
    shadow(x,z,.18,.145,.82,.35);
  }
  board([-1.36,.302,.865],[1.18,.09,1.11],oak[2]);
  board([-1.87,.682,.865],[.05,.71,1.05],0x36251e);
  for(const s of sides){
    for(let j=0;j<6;j++)
      board([-1.36,.405+j*.12,.865+s*.51],[1.11,.118,.042],oak[(j+1)%5],[0,0,.005*sin(j*17)]);
    board([-.78,.704,.865+s*.24],[.069,.78,.068],cut);
    for(let i=0;i<3;i++){
      const z=.865+s*(.283+i*.095),h=.78-i*.04;
      board([-.817,.333+h*.5,z],[.052,h,.091],oak[(3+i)%5]);
    }
    // The canted gable boards frame the entrance.
    board([-.74,1.286,.865+s*.335],[.068,.069,.816],oak[1],[s*.573,0,0]);
    for(let j=0;j<4;j++)for(let i=0;i<7;i++){
      const d=.096+.171*j;
      const y=1.505-.64*d+.003*sin(i*7+j*3);
      board([-1.93+.198*i,y,.865+s*d],[.194,.041,.245+.014*cos(i*2-j)],
        [0x73513c,0x685143,0x826349,0x896247,0x836a50][(j*7+i*3)%5],[s*.574,.009*sin(i*11+j),0]);
    }
  }
  for(let i=-5;i<=5;i++){
    const h=.55-.058*Math.abs(i);
    board([-.81,.907+h*.5,.865+.094*i],[.048,h,.092],oak[(i+6)%5]);
  }
  board([-1.34,1.53,.865],[1.44,.066,.105],oak[1]);
  board([-.75,.916,.865],[.064,.083,1.12],rail);
  board([-.837,.625,.865],[.025,.537,.45],0x201814);
  for(const z of [.763,.969])board([-.412,.181,z],[.839,.041,.196],oak[1],[0,0,-.388]);
  for(let i=0;i<6;i++)board([-.73+i*.134,.34-i*.055,.865],[.035,.034,.411],cut,[0,0,-.388]);
  // A slack hemp rope between hand-cut stakes. Keep the lane face open.
  const posts=[[-2.09,1.54],[-2.09,.04],[-2.09,-1.53],[-.82,-1.53],[.18,-1.53]];
  posts.forEach(([x,z],i)=>{
    rod([x,0,z],[x,.823,z],.061,.049,oak[i],7,true);
    shadow(x-.023,z,.126,.12,.76,.42);
    hoop(x,.661,z,.055,.012,cut,7);
    if(!i)return;
    const [a,b]=posts[i-1];
    for(let j=0;j<4;j++){
      const knot=u=>[a+(x-a)*u,.66-.094*sin(PI*u),b+(z-b)*u];
      rod(knot(j/4),knot((j+1)/4),.011,.011,0xb99b68,5);
    }
  });

  // A shallow woven laying basket at the worker's hand height.
  shadow(1.11,.9,.435,.325,.61,.29);
  for(const x of [1.085,1.315])for(const z of [.79,1.01]){
    rod([x+(x-1.2)*.34,0,z+(z-.9)*.44],[x,.476,z],.026,.021,rail,6);
    shadow(x+(x-1.2)*.34,z+(z-.9)*.44,.084,.074,.83);
  }
  for(const z of [.777,.9,1.023])board([1.2,.475,z],[.39,.044,.12],oak[2]);
  loft(1,[[1.2,.49,.9,.123,.123],[1.2,.535,.9,.16,.16],[1.2,.594,.9,.183,.183]],0x9e693b,18);
  for(let i=0;i<3;i++)hoop(1.2,.521+.034*i,.9,.15+i*.016,.012,i===2?0xd9aa64:0xbe8745,18);
  for(let j=0;j<12;j++){
    const a=tau*j/12;
    rod([1.2+.142*cos(a),.506,.9+.142*sin(a)],[1.2+.185*cos(a),.598,.9+.185*sin(a)],.006,.007,cut,4);
  }
  ball([1.2,.562,.9],[.175,.032,.175],0xc08c4a,undefined,12,4);
  for(let i=0;i<34;i++){
    const a=i*2.4,r=.104+.047*sin(i*83)**2;
    board([1.2+r*cos(a),.594+.011*cos(a*8),.9+r*sin(a)],[.11,.005,.01],straw[i%3],
      [.07*sin(i),PI/2-a+.26*cos(i*17),.22*sin(i*7)]);
  }
  const clutch=batch('Eggs in the basket');
  for(const [x,z,tilt,col] of [[1.24,.889,-.3,0xffedc4],[1.155,.83,.38,0xf0ca94],[1.163,.96,.48,0xffe2ac]])
    clutch.ball([x,.615,z],[.035,.046,.035],col,[tilt,.1,-.58],10,6);
  const eggs=clutch.done(),perEgg=eggs.geometry.index.count/3;

  // Individual stave colours, an open dark interior and two hoops. The
  // contents have their own transform, leaving the wooden rim stationary.
  const px=1.23,pz=-.84;
  shadow(px-.022,pz,.228,.2,.84,.5);
  loft(1,[[px,.018,pz,.099,.099],[px,.246,pz,.129,.129],[px,.246,pz,.116,.116],
    [px,.022,pz,.086,.086]],(i,c,s)=>i===2?cut:i===3?dark:oak[Math.round((Math.atan2(s,c)+PI)*16/tau)%5],16);
  for(let j=0;j<16;j++){
    const a=j*tau/16;
    rod([px+.1*cos(a),.019,pz+.1*sin(a)],[px+.13*cos(a),.243,pz+.13*sin(a)],.0019,.0024,dark,3);
  }
  hoop(px,.056,pz,.105,.008,iron);hoop(px,.214,pz,.126,.009,iron);
  rod([px,.018,pz],[px,.036,pz],.093,.093,dark,16,true);
  const bail=a=>[px+.128*sin(a),.186-.107*sin(a),pz+.13*cos(a)];
  for(let i=0;i<9;i++)rod(bail(i*PI/9),bail((i+1)*PI/9),.005,.005,iron,5);
  const fill=batch('Milk in the pail');
  fill.rod([0,-.008,0],[0,0,0],1,1,0xfff1ce,20,true);
  const milk=fill.done();
  fixed.timber(false);

  // A full dairy doe. The barrel narrows into a chest and a higher rump.
  // The forward knees bend opposite the hind hocks. Hooves are split.
  shadow(.84,-.82,.526,.774,.63,.39);
  loft(2,[[.94,.636,-1.23,.015,.04],[.94,.643,-1.19,.113,.151],
    [.94,.637,-1.087,.169,.208],[.94,.615,-.98,.18,.223],[.94,.59,-.82,.207,.248],
    [.94,.606,-.674,.208,.245],[.94,.655,-.535,.176,.21],
    [.94,.659,-.427,.144,.176],[.94,.648,-.363,.075,.109],[.94,.656,-.346,.008,.031]],
    (j,c,s)=>s>.93?0x53392a:s<-.56?cream:j===4||j===5&&s<.53?0xf0d8ba:j<2?0x8a5b37:0xb07843,16);
  for(const sign of sides)for(const rear of [false,true]){
    const x=.94+.117*sign,z=(rear?-.54:-1.092)+sign*.038;
    const line=rear?[[x,.638,z,.085],[x,.467,z-.057,.079],[x,.277,z+.074,.043],
      [x,.144,z+.036,.027],[x,.073,z+.029,.026]] :
      [[x,.604,z,.069],[x,.44,z+.01,.056],[x,.282,z-.025,.041],
        [x,.131,z-.014,.025],[x,.069,z-.028,.024]];
    const point=i=>line[i].slice(0,3);
    for(let j=0;j<4;j++)rod(point(j),point(j+1),line[j][3],line[j+1][3],j===0?0xa67549:j===1?0xdec3a1:j===2?0xb79a79:dark,8);
    ball(point(2),[.042,.057,.046],0xb79168,undefined,6,3);
    const foot=line[4][2];
    for(const toe of sides)ball([x+.017*toe,.05,foot-.015],[.021,.037,.054],0x352b24,[.26,0,0],6,3);
    shadow(x-.012,foot-.012,.117,.136,.92,.41);
  }
  ball([1.028,.422,-.715],[.112,.093,.124],0xd3a289,undefined,10,5);
  for(const s of sides)rod([1.027+s*.081,.389,-.747],[1.035+s*.126,.327,-.794],.022,.012,0xbf826b,7,true);
  const brush=batch('Doe tail');
  brush.ball([0,.067,.048],[.045,.099,.039],0xc09666,[.48,0,0]);
  brush.ball([0,.135,.085],[.036,.063,.033],cream,[.64,0,0]);
  const tail=brush.done();tail.position.set(.94,.775,-.396);
  const doe=batch('Doe head and neck',group,[.94,.718,-1.075]);
  doe.loft(1,[[0,-.095,-.011,.124,.141],[0,.016,-.055,.141,.138],
    [0,.118,-.099,.122,.113],[0,.237,-.154,.095,.085],[0,.322,-.172,.088,.08]],
    (j,c,s)=>s<-.6?cream:s>.7?0x67462e:j<2?0xa2663b:0xbb824d,12);
  doe.loft(2,[[0,.247,-.401,.028,.027],[0,.244,-.388,.054,.043],
    [0,.264,-.346,.06,.052],[0,.306,-.278,.077,.083],[0,.333,-.212,.094,.107],
    [0,.348,-.143,.085,.095],[0,.334,-.093,.037,.06],[0,.326,-.087,.01,.02]],
    (j,c,s)=>j<2?0x3d3532:s<-.54?0xf2dab6:Math.abs(c)>.91?0x765032:s>.88?cream:0xb17c49,14);
  doe.ball([0,.218,-.347],[.052,.028,.059],0xe2c399,[-.28,0,0]);
  doe.rod([0,.216,-.306],[.006,.104,-.291],.035,.003,0xe0c5a0,7);
  for(const s of sides){
    doe.ball([s*.035,.254,-.396],[.011,.007,.007],0x211c1a,undefined,5,3);
    doe.ball([s*.082,.34,-.244],[.014,.016,.019],0xe2a345,undefined,7,4);
    doe.ball([s*.094,.341,-.246],[.005,.007,.015],0x150f0a,undefined,6,3);
    doe.ball([s*.098,.346,-.25],[.003,.003,.004],0xfff5dd,undefined,4,2);
    doe.rod([s*.069,.392,-.171],[s*.080,.497,-.12],.029,.021,0x655241,7);
    doe.rod([s*.080,.497,-.12],[s*.083,.564,-.038],.021,.01,0x998668,7);
    doe.rod([s*.083,.564,-.038],[s*.086,.579,.012],.01,.001,0xbca783,7);
  }
  doe.rod([0,.154,-.118],[0,.182,-.13],.118,.111,0x734127,14);
  doe.rod([.091,.113,-.188],[.09,.163,-.182],.031,.014,0xd39436,7,true);
  const head=doe.done();
  const ears=sides.map(s=>{
    const ear=batch('Doe ear',head,[s*.071,.372,-.167]);
    ear.ball([s*.065,.005,0],[.091,.033,.025],0xc39763,[0,s*.21,s*.13],7,4);
    ear.ball([s*.076,.005,-.024],[.063,.018,.013],0x975d45,[0,s*.21,s*.13],6,3);
    return ear.done();
  });

  // Three distinct plumages. The neck pivots within the breast, allowing
  // a complete peck while both feet and the folded wings stay planted.
  const birds=[];
  function hen(x,z,yaw,body,bib,wing,tip){
    const base=frame([x,0,z],[0,yaw,0]);
    basis=base;
    shadow(x-.037,z,.325,.205,.68,.35);
    const claw=0xd79537, red=0xc13020;
    loft(0,[[-.234,.268,0,.027,.034],[-.179,.224,0,.087,.085],
      [-.103,.224,0,.121,.122],[-.014,.207,0,.126,.121],
      [.079,.218,0,.104,.09],[.126,.245,0,.061,.053],[.14,.259,0,.016,.024]],
      (i,c,s)=>i>=4?bib:c<-.6?wing:body,12);
    for(const s of sides){
      const h=.047*s;
      const ankle=V(-.045,0,h).applyMatrix4(base);
      shadow(ankle.x,ankle.z,.076,.046,.66);
      rod([-.032,.168,h],[-.06,.093,h],.029,.012,wing,6);
      rod([-.06,.098,h],[-.047,.031,h],.009,.007,claw,5);
      for(const d of [-1,0,1])rod([-.047,.03,h],[.018-.019*Math.abs(d),.019,h+d*.035],.006,.003,claw,4);
      rod([-.047,.03,h],[-.088,.022,h],.006,.002,claw,4);
      ball([-.06,.233,.098*s],[.128,.073,.041],wing,[0,.083*s,-.12],8,4);
      for(let j=0;j<3;j++){
        const angle=.34-j*.18;
        ball([-.112+j*.018,.202+j*.022,.123*s],[.083,.016,.014],j===0?tip:body,[0,.12*s,angle],6,3);
      }
    }
    for(let j=-2;j<=2;j++)
      ball([-.216,.317-.016*Math.abs(j),j*.027],[.048,.101,.022],j%2?wing:tip,[j*.10,0,.64+.08*Math.abs(j)],6,3);
    basis=origin;
    const neck=batch('Pecking hen');
    neck.loft(1,[[-.022,-.044,0,.079,.071],[.016,.025,0,.076,.074],
      [.039,.087,0,.056,.055],[.067,.15,0,.044,.051]],(j,c,s)=>j<1?body:bib,9);
    neck.ball([.101,.144,0],[.072,.065,.059],bib,undefined,9,5);
    for(const s of sides){
      neck.ball([.129,.153,.052*s],[.012,.012,.007],0x241b17,undefined,6,3);
      neck.ball([.134,.158,.057*s],[.003,.003,.003],0xfff6ce,undefined,4,2);
      neck.ball([.15,.093,.012*s],[.015,.032,.013],red,[0,0,.29],5,3);
    }
    for(let j=0;j<3;j++)neck.ball([.055+.032*j,.199,j*.001],[.024,.035+.009*sin(j*2),.012],
      red,[0,0,.33],5,3);
    neck.rod([.147,.137,0],[.222,.119,0],.027,.002,0xecac34,6);
    const mesh=neck.done();mesh.position.set(.063,.226,0).applyMatrix4(base);
    birds.push({mesh,yaw});
    for(let j=0;j<7;j++){
      const p=V(.215+.057*cos(j*21),.021,.08*sin(j*8)).applyMatrix4(base);
      ball(p.toArray(),[.009,.005,.006],straw[j%3],[0,j,0],4,2);
    }
  }
  hen(.59,.49,-.26,0xa54824,0xe48a32,0x783823,0x354444);
  hen(.28,1.237,.48,0xdac59e,0xffeac5,0xe8d5b1,0x3c3935);
  hen(-.33,.242,.32,0x3f494b,0xba6933,0x2e3738,0x263b40);
  fixed.done();
  const contact=new T.BufferGeometry();
  contact.setAttribute('position',new T.Float32BufferAttribute(floor,3));
  contact.setAttribute('color',new T.Float32BufferAttribute(shade,4));contact.setIndex(faces);
  const shadowMesh=new T.Mesh(contact,new T.MeshBasicMaterial({vertexColors:true,transparent:true,
    depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}));
  shadowMesh.material.forceSinglePass=true;
  shadowMesh.name='Yard contact shadows';group.add(shadowMesh);

  const pulse=(angle,sharp)=>Math.max(0,cos(angle))**sharp;
  function update(c,t){
    const count=Math.max(0,Math.min(3,Math.floor(c.eggs)));
    eggs.visible=count>0;eggs.geometry.setDrawRange(0,count*perEgg);
    const level=Math.max(0,Math.min(2,c.milk))/2;
    milk.visible=level>0;
    milk.position.set(px,.043+.179*level,pz);
    milk.scale.set(.091+.024*level,1,.091+.024*level);
    birds.forEach(({mesh,yaw},i)=>{
      const a=t*(2.65+i*.51)+i*2.39+.48*sin(t*1.67+i);
      const peck=Math.max(pulse(a,8),pulse(a-1.13,13)*(.86+.14*sin(a*.32)));
      const look=.3*sin(t*1.65+i*4)+.13*sin(t*3.02+i);
      mesh.rotation.set(0,yaw+look+(c.task==='hens'?-.24:0),.055*sin(a*2)-1.52*peck,'YXZ');
    });
    const milking=c.task==='goat', flick=pulse(2.18*t,9);
    head.rotation.set((milking?-.24:-.08)+.051*sin(1.72*t)-.18*pulse(.84*t+.5,4),
      -.68+.18*sin(.86*t)+.08*sin(2.31*t),.03*cos(1.6*t),'YXZ');
    tail.rotation.set(-.09*flick,0,.11*sin(t*3.8)+.42*flick*sin(t*15));
    ears.forEach((e,i)=>{
      const q=t*1.97+i*.5,s=sides[i];
      e.rotation.set(.12*sin(q),s*.12*cos(q),s*(.05-.5*pulse(q,17)));
    });
  }
  update({eggs:0,milk:0,task:''},0);
  return {group,update};
}
