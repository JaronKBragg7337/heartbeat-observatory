// A name tag and a speech bubble that float over somebody's head.
import {THREE,clamp} from './stage.js';
export function bubble(st,name,sub){
 const cv=document.createElement('canvas');cv.width=1024;cv.height=400;const tx=new THREE.CanvasTexture(cv);tx.colorSpace=THREE.SRGBColorSpace;tx.generateMipmaps=false;tx.minFilter=THREE.LinearFilter;
 const tag=new THREE.Sprite(new THREE.SpriteMaterial({map:tx,transparent:true,depthWrite:false,toneMapped:false,fog:false}));tag.center.set(.5,0);tag.layers.set(1);tag.renderOrder=20;tag.visible=false;st.s.add(tag);
 let drawn=null;
 const draw=say=>{if(drawn===say)return;drawn=say;const g=cv.getContext('2d');g.clearRect(0,0,1024,400);g.textBaseline='middle';const box=(x,y,w,h,r,c)=>{g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill();};
  g.font='700 54px Barlow, sans-serif';const a=g.measureText(name).width;g.font='500 46px Barlow, sans-serif';const b=g.measureText(sub).width,w=a+b+30+88,x=512-w/2;box(x,308,w,86,43,'rgba(31,61,51,.94)');g.textAlign='left';g.fillStyle='#fff8ea';g.font='700 54px Barlow, sans-serif';g.fillText(name,x+44,353);g.fillStyle='#ffd9a0';g.font='500 46px Barlow, sans-serif';g.fillText(sub,x+44+a+30,354);
  if(say){g.font='600 58px Barlow, sans-serif';const W=say.split(' '),R=[''];for(const q of W){const n=R.at(-1)?R.at(-1)+' '+q:q;if(g.measureText(n).width>820&&R.at(-1))R.push(q);else R[R.length-1]=n;}const m=Math.max(...R.map(r=>g.measureText(r).width)),h=R.length*68+48,y=288-h;box(512-m/2-44,y,m+88,h,36,'rgba(255,250,240,.96)');g.fillStyle='#1d2b26';g.textAlign='center';R.forEach((r,i)=>g.fillText(r,512,y+24+34+i*68));}
  tx.needsUpdate=true;};
 return{tag,draw,hide(){tag.visible=false;},at(x,y,z,d,say){draw(say||'');tag.visible=true;const w=clamp(d*.5,1.05,3.6);tag.scale.set(w,w*400/1024,1);tag.position.set(x,z,-y);}};}
