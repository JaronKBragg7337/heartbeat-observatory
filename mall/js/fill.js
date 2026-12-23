// The empty shop. Say what should go here and it fills up: real things from the other shops, kept on this phone until you empty it.
const D2=Math.PI/180;
const KINDS={
 plants:['A plant room',[['fiddle-leaf-tree',-2.5,9.7],['olive-tree',2.5,9.7],['planter-box',0,10.2],['monstera',-3,6.6],['snake-plant',3,6.9],['poinsettia',3,5.6],['fern',-2.9,3.4],['fiddle-leaf-tree',2.9,3.2],['succulent-bowl',-.40,6.4,0,1],['cactus-bowl',.05,6.4,0,1],['watering-can',.46,6.4,30,1]]],
 room:['A living room',[['long-sofa',0,9.6],['mid-century-lounge-chair',-2.8,7.4,55],['mid-century-lounge-chair',2.8,7.4,-55],['painted-nightstand',-2.3,9.9],['round-wooden-table',2.5,3.6],['white-oak-chair',1.6,3.6,90],['white-oak-chair',3.35,3.6,-90],['olive-tree',3.1,10.1],['desk-lamp',-.42,6.4,20,1],['latte',0,6.35,0,1],['old-cash-register',.42,6.4,0,1]]],
 throne:['A throne room',[['kingdom-chair',0,9.7],['kingdom-candlestand',-1.3,9.7],['kingdom-candlestand',1.3,9.7],['kingdom-treasury-chest',-2.9,8.6,60],['kingdom-supper-table',2.6,3.9,90],['kingdom-cart-horse',-2.6,4.0,30],['kingdom-bucket',-1.4,3.1],['kingdom-crown',0,6.4,0,1]]],
 farm:['A little farm',[['summit-farm-tractor',-1.9,9.0,25],['holiday-hay-bale',2.5,9.9],['holiday-hay-bale',2.9,8.7,80],['holiday-farm-dog',1.4,8.2,-20],['holiday-turkey',2.8,6.6,-60],['kingdom-farm-cart',-2.4,3.8,80],['kingdom-cart-horse',2.6,3.6,-40],['holiday-pumpkin',-.42,6.4,0,1],['apple',0,6.4,0,1],['holiday-pumpkin',.42,6.4,40,1]]],
 garage:['A garage',[['summit-sports-coupe',0,3.6,62],['track-tyre-stack',-3,9.9],['track-tyre-stack',-2.1,10.1],['track-pit-cart',2.4,9.6,-20],['track-jack',.2,9.3,30],['track-cone',-3.2,6.4],['track-cone',3.2,6.4],['track-helmet',-.40,6.4,0,1],['track-oil',.05,6.4,0,1],['track-gloves',.45,6.4,0,1]]],
 games:['A game room',[['arcade-midnight',-2.9,10.1],['arcade-sunrise',-1.9,10.1],['arcade-midnight',-.9,10.1],['claw-machine',2.6,9.9],['pool-table',0,3.7,90],['skateboard-tree',3.2,6.6,80],['popcorn',-.42,6.4,0,1],['milkshake',0,6.4,0,1],['cheeseburger',.42,6.4,0,1]]],
 wheels:['A ride shop',[['city-bike',-2.6,9.4,40],['road-bike',-.9,9.8,40],['kid-bmx',.9,9.8,-40],['scooter-ember',2.4,9.6,-30],['scooter-night',3.2,8.6,-50],['skateboard-heartbeat',-2.8,4.2,70],['cruiser-pentagon',2.8,4.2,-70],['skate-helmet',-.42,6.4,0,1],['bike-pump',0,6.4,0,1],['bike-lock',.42,6.4,0,1]]]};
export default function(M){
 const z=M.info.zones.find(q=>q.id==='open'),spot=M.info.spots.open;if(!z||!spot)return null;const a=spot[3]*D2,ca=Math.cos(a),sa=Math.sin(a),me=M.me;
 const at=(u,v)=>[z.cx+ca*v+sa*u,z.cy+sa*v-ca*u],sign=M.info.signs.find(s=>s.s==='open'&&s.t==='open'),mine=()=>M.mineList().filter(m=>m.f);let busy=0;
 const inside=()=>M.place.zone(me.x,me.y,me.z)?.id==='open';
 const empty=()=>{for(const m of mine())M.unstand(m);};
 async function fill(k){const my=++busy;M.close();empty();const[name,L]=KINDS[k];M.hint(name+', coming up.');
  await Promise.all(L.map(([id])=>M.model(id)?.p));if(my!==busy)return;
  for(const[id,u,v,t=0,up]of L){if(my!==busy)return;const it=M.items[id];if(!it)continue;const[x,y]=at(u,v);M.standAt({id,x:+x.toFixed(2),y:+y.toFixed(2),z:up?z.z+.8:z.z,h:a-Math.PI/2+t*D2+(it.turn||0)*D2,f:1});M.sfx?.('take',.5);await new Promise(r=>setTimeout(r,130));}
  M.hint(name+'. It stays like this on your phone. Take or add whatever you like.',7000);M.hud();}
 const ask=()=>{const n=mine().length;M.card({title:'What should go here?',sub:'The empty shop',text:'Pick one and it fills up with real things from the other shops. Or carry your own in and set them down. It stays that way on your phone.',acts:[...Object.keys(KINDS).map(k=>[KINDS[k][0],()=>fill(k),'soft']),['Surprise me',()=>{const K=Object.keys(KINDS);fill(K[Math.floor(Math.random()*K.length)]);}],...(n?[['Empty it',()=>{busy++;empty();M.close();M.hint('Empty again.');M.hud();},'soft']]:[])]});};
 M.fillShop=fill;M.fillAsk=ask;
 return{
  acts(){if(me.ride||me.sit||M.holding?.()||!inside())return[];return[[mine().length?'Change this shop':'Fill this shop',ask,5]];},
  things(){return sign&&inside()?[{x:sign.x,y:sign.y,z:sign.z,r:1.3,tap:ask}]:[];}};
}
