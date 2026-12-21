// Every sound is made here from noise and simple waves. Nothing is recorded, nothing is downloaded.
import * as S from './story.js';
const{T,DK}=S,KEY='road.sound';let ctx,out,on=true,get,btn,timer=0;const V={};
const seg=(u,a,b)=>u>=a&&u<b;
function noise(){const n=ctx.sampleRate*3,b=ctx.createBuffer(1,n,ctx.sampleRate),d=b.getChannelData(0);let p=0;for(let i=0;i<n;i++){const w=Math.random()*2-1;p=p*.82+w*.18;d[i]=w*.45+p*1.2;}return b;}
let NB;
function voice(name,{type='noise',f=400,q=.7,ft='lowpass',osc=0,mix=.5}){const g=ctx.createGain(),p=ctx.createStereoPanner?ctx.createStereoPanner():ctx.createGain(),fl=ctx.createBiquadFilter();g.gain.value=0;fl.type=ft;fl.frequency.value=f;fl.Q.value=q;const s=ctx.createBufferSource();s.buffer=NB;s.loop=true;s.connect(fl);s.start(0,Math.random()*2);const o=[];if(osc)for(const k of[1,1.503]){const w=ctx.createOscillator(),wg=ctx.createGain(),lf=ctx.createBiquadFilter();w.type='sawtooth';w.frequency.value=osc*k;wg.gain.value=mix*.5;lf.type='lowpass';lf.frequency.value=f*1.4;w.connect(wg).connect(lf).connect(g);w.start();o.push(w);}fl.connect(g);g.connect(p).connect(out);V[name]={g,p,fl,o,osc,f};}
function set(name,level,pan=0,rate=1){const v=V[name],t=ctx.currentTime;v.g.gain.setTargetAtTime(level,t,.18);if(v.p.pan)v.p.pan.setTargetAtTime(Math.max(-.8,Math.min(.8,pan)),t,.2);v.o.forEach((w,i)=>w.frequency.setTargetAtTime(v.osc*(i?1.503:1)*rate,t,.25));}
function chirp(){const t=ctx.currentTime,o=ctx.createOscillator(),g=ctx.createGain(),b=2500+Math.random()*1500,n=2+(Math.random()*4|0);o.type='sine';g.gain.value=0;for(let i=0;i<n;i++){const a=t+i*.13;o.frequency.setValueAtTime(b,a);o.frequency.exponentialRampToValueAtTime(b*(Math.random()<.5?1.25:.82),a+.08);g.gain.setValueAtTime(0,a);g.gain.linearRampToValueAtTime(.018,a+.02);g.gain.linearRampToValueAtTime(0,a+.1);}o.connect(g).connect(out);o.start(t);o.stop(t+n*.13+.2);}
function knock(l,f=900){const t=ctx.currentTime,o=ctx.createOscillator(),g=ctx.createGain();o.type='triangle';o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*.35,t+.09);g.gain.setValueAtTime(l,t);g.gain.exponentialRampToValueAtTime(.0001,t+.16);o.connect(g).connect(out);o.start(t);o.stop(t+.2);}
let last=0,thud=-1;
function tick(){if(!ctx||ctx.state!=='running')return;const{t,cam,cast}=get();if(!cast)return;const cx=cam.position.x,cy=-cam.position.z,cz=cam.position.y,rx=cam.matrixWorld.elements[0],ry=-cam.matrixWorld.elements[2];
 const at=(x,y,r)=>{const dx=x-cx,dy=y-cy,d=Math.hypot(dx,dy,cz*.3);return[1/(1+(d/r)*(d/r)),(dx*rx+dy*ry)/(d+4)];};
 const inside=(cx>232&&cx<293&&cy>14&&cy<46)||(cx>515&&cx<613&&cy>16&&cy<44)?.5:cx>898&&cx<961&&cy>24&&cy<56?.12:1;
 set('wind',(.035+.022*Math.sin(t*.21)+.014*Math.sin(t*.53))*inside);set('room',inside<1?.02:0);
 const f=S.fellerAt(t),[a,p]=at(f.x,f.y,13);const saw=S.chainsawOn(t);set('chain',saw?a*.15:a*.012,p,saw?1+.06*Math.sin(t*3):.45);
 const u=((t%T)+T)%T;let[fa]=at(f.x,f.y,30);set('fall',seg(u,21.2,24.1)?fa*.32*((u-21.2)/2.9):seg(u,24.1,25)?fa*.4:0);const nt=Math.floor(t/T);if(u>24&&u<24.6&&thud!==nt){thud=nt;knock(Math.min(.5,fa*.6),90);}
 if(seg(u,16.4,20.2)&&t-last>.62){last=t;knock(a*.16,1300);}
 const v=((((t-158.5)%16)+16)%16),[ha,hp]=at(257.6,32.4,12);set('head',ha*(v<12&&v%3<1.9?.16:.03),hp,v%3<1.9?1:.8);
 const db=((((t-149)%16)+16)%16),[ba,bp]=at(239.4,33,9);set('debark',ba*(db<6.4?.17:.03),bp);
 const[ka,kp]=at(440,30,18);set('kiln',ka*.10,kp);const[pa,pp]=at(546,27,11);set('plane',pa*.09,pp);const[ca,cp]=at(561,28,6);const cu=((((t-425)%T)+T)%T);set('cnc',cu<9?ca*.08:0,cp);
 let eb=0,ep=0,es=1;for(const q of cast.things){if(q.kind!=='machine')continue;const k={logtruck:1,semi:1,flatbed:.9,skidder:1,wloader:.9,loader:.7,forklift:.35,traffic:.4,buyercar:.3}[q.key];if(!k)continue;const[l,pn]=at(q.x,q.y,k*13);if(l*k>eb){eb=l*k;ep=pn;es=.8+k*.25;}}set('engine',eb*.15,ep,es*(1+.05*Math.sin(t*1.7)));
 if(inside===1&&cx<140&&Math.random()<.045)chirp();}
export function start(g,b){get=g;btn=b;try{on=localStorage.getItem(KEY)!=='off';}catch{}btn.onclick=()=>{on=!on;try{localStorage.setItem(KEY,on?'on':'off');}catch{}label();if(on)boot();else ctx?.suspend();};label();if(on)boot();document.addEventListener('visibilitychange',()=>{if(!ctx)return;document.hidden?ctx.suspend():on&&ctx.resume();});}
const label=()=>{btn.textContent=on?'Sound is on':'Sound is off';};
function boot(){const C=window.AudioContext||window.webkitAudioContext;if(!C)return;if(!ctx){ctx=new C();out=ctx.createGain();out.gain.value=.75;const c=ctx.createDynamicsCompressor();out.connect(c).connect(ctx.destination);NB=noise();voice('wind',{f:420,q:.4});voice('room',{f:170,q:.5});voice('chain',{f:1500,osc:104,mix:.8});voice('fall',{f:900,q:.3});voice('head',{f:2300,q:2.2,ft:'bandpass',osc:310,mix:.12});voice('debark',{f:560,q:.6,osc:47,mix:.4});voice('kiln',{f:240,q:.6});voice('plane',{f:1200,q:1.2,ft:'bandpass',osc:176,mix:.10});voice('cnc',{f:3100,q:3,ft:'bandpass',osc:420,mix:.05});voice('engine',{f:190,q:.7,osc:38,mix:1.1});timer=setInterval(tick,140);}ctx.resume();}
