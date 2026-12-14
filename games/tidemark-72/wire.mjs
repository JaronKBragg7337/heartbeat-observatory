import {DT,fresh,clamp} from './rules.mjs'
// Millimetre-independent game snapshots. Every packet can stand on its own.
export const version=1
const enc=new TextEncoder(),dec=new TextDecoder(),q=Math.round
const events=['tag','send','print','move','warn','change','collect','platform','drop','back','bank','end','flag','loot','tide']
export function pack(g){
 const a=new Uint8Array(16384),v=new DataView(a.buffer)
 let i=0
 const b=n=>a[i++]=n,w=n=>{v.setUint16(i,n,true);i+=2},f=n=>{v.setInt16(i,q(n*100),true);i+=2}
 const ticks=t=>w(clamp(q((t||0)*30),0,65535))
 b(version);w(g.k);w(g.score[0]);w(g.score[1]);b(g.owner+1);b(g.relay);b(g.contested|g.overtime<<1)
 ticks(g.hold);ticks(g.openUntil);b(g.console[0]+4*g.console[1]);w(g.seq)
 b(g.players.length)
 for(const p of g.players){
  f(p.x);f(p.y);f(p.z);w(q(p.yaw*8000)+32768);w(q(p.pitch*8000)+32768)
  b(128+q(p.vx*6));b(128+q(p.vz*6));b(Math.ceil(p.hp))
  b(p.bot|p.out<<1|!!p.riding<<2|p.kit.move<<3|p.kit.skill<<4|p.kit.perk<<5|p.kit.stop<<6)
  b(p.tags);b(p.downs);b(Math.floor(p.banks));b(p.gifts);b(p.pocket+4*p.repair);b(p.used+1);b(q(p.dash*100));b(Math.ceil(p.tide))
  ticks(p.cd);ticks(p.until);ticks(p.guard);ticks(p.print);ticks(p.lastFire+10);ticks(p.hit+10);ticks(p.confirm+10);w(p.shots)
 }
 const recent=g.calls.filter(e=>e.t>g.time-.265)
 b(recent.length)
 for(const e of recent){w(e.seq);ticks(e.t);b(events.indexOf(e.type));b((e.id??-1)+1);b((e.by??-1)+1);b((e.team??-1)+1)}
 b(g.flashes.length)
 for(const s of g.flashes){b(s.i);b(s.j+1);ticks(s.t);f(s.x);f(s.y);f(s.z);f(s.a);f(s.b);f(s.c)}
 b(g.drones.length)
 for(const d of g.drones){b(d.id);f(d.x);f(d.y);f(d.z);f(d.a);f(d.b);ticks(d.t)}
 for(const list of [g.items,g.spools]){
  b(list.length)
  for(const o of list){f(o.x);f(o.z);ticks(o.until)}
 }
 const extra={end:g.end}
 if(g.boarding>0)extra.boarding=g.boarding
 if(g.mode===2)extra.flags=g.flags
 if(g.mode===3)extra.loot=g.loot
 const tail=enc.encode(JSON.stringify(extra));a.set(tail,i)
 return a.subarray(0,i+tail.length)
}
export function unpack(g,buf){
 const a=new Uint8Array(buf),v=new DataView(a.buffer,a.byteOffset,a.byteLength)
 let i=0
 const b=()=>a[i++],w=()=>{const n=v.getUint16(i,true);i+=2;return n},f=()=>{const n=v.getInt16(i,true);i+=2;return n/100},t=()=>w()*DT
 if(b()!==version)throw Error('Version mismatch')
 g.k=w();g.time=g.k*DT;g.cycle=Math.floor(g.time/72)
 g.score=[w(),w()];g.owner=b()-1;g.relay=b()
 const flags=b();g.contested=!!(flags&1);g.overtime=!!(flags&2)
 g.hold=t();g.openUntil=t()
 const sw=b();g.console=[sw&3,sw>>2];g.seq=w()
 if(g.players.length!==b())throw Error('Seat count changed')
 for(let p of g.players){
  p.x=f();p.y=f();p.z=f();p.yaw=(w()-32768)/8000;p.pitch=(w()-32768)/8000
  p.vx=(b()-128)/6;p.vz=(b()-128)/6;p.hp=b()
  const opt=b()
  p.bot=!!(opt&1);p.out=!!(opt&2);p.riding=!!(opt&4);p.kit={move:(opt>>3)&1,skill:(opt>>4)&1,perk:(opt>>5)&1,stop:opt>>6}
  p.tags=b();p.downs=b();p.banks=b();p.gifts=b()
  const ch=b();p.pocket=ch%4;p.repair=ch>>2;p.used=b()-1;p.dash=b()/100;p.tide=b()
  p.cd=t();p.until=t();p.guard=t();p.print=t();p.lastFire=t()-10;p.hit=t()-10;p.confirm=t()-10;p.shots=w()
 }
 const arr=fn=>Array.from({length:b()},fn)
 g.calls=arr(()=>({seq:w(),t:t(),type:events[b()],id:b()-1,by:b()-1,team:b()-1}))
 g.flashes=arr(()=>({i:b(),j:b()-1,t:t(),x:f(),y:f(),z:f(),a:f(),b:f(),c:f()}))
 g.drones=arr(()=>({id:b(),x:f(),y:f(),z:f(),a:f(),b:f(),t:t()}))
 for(let k of ['items','spools'])g[k]=arr(()=>({x:f(),z:f(),until:t()}))
 const extra=JSON.parse(dec.decode(a.subarray(i)))
 g.end=extra.end;g.boarding=extra.boarding||0
 if(extra.flags)g.flags=extra.flags
 if(extra.loot)g.loot=extra.loot
 return g
}
