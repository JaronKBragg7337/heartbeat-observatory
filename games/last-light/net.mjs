// Empty meta retains the original local Node host and /race protocol.
const host=document.querySelector('meta[name="match-host"]')?.content.trim();
const base=new URL(host||location.origin);
base.protocol=base.protocol==='https:'?'wss:':'ws:';
base.pathname=host?'/last-light/race':'/race';
export const SERVER_URL=base.href;
const slot=track=>'last-light:live:'+track;
const valid=value=>typeof value==='string'&&/^[a-f0-9-]{36}$/.test(value);
function stored(track){
  if(!host)return null;
  try{
    const saved=JSON.parse(sessionStorage.getItem(slot(track)));
    if(valid(saved?.id)&&Date.now()<saved.until)return saved.id;
  }catch{}
  return null;
}
export function canRejoin(track){
  const nav=performance.getEntriesByType?.('navigation')?.[0];
  return !!stored(track)&&(nav?.type==='reload'||performance.navigation?.type===1);
}

export function connect(track,receive,closed){
  let socket;
  try{socket=new WebSocket(SERVER_URL)}
  catch{queueMicrotask(()=>closed('Server unavailable'));return null}
  let seated=false,ended=false,last='',seen=performance.now(),resume=stored(track);
  const remember=()=>{
    if(resume)try{sessionStorage.setItem(slot(track),JSON.stringify({id:resume,until:Date.now()+30000}))}catch{}
  };
  const forget=()=>{
    if(!resume)return;
    try{if(stored(track)===resume)sessionStorage.removeItem(slot(track))}catch{}
  };
  function stop(hold=false){
    if(ended)return;
    ended=true;clearInterval(timer);
    if(hold)remember();
    else{
      forget();
      if(host&&seated&&socket.readyState===1)try{socket.send('{"type":"leave"}')}catch{}
    }
    if(socket.readyState<2)socket.close();
  }
  function lost(reason){
    if(ended)return;
    stop(true);
    closed(reason);
  }
  function send(data){
    if(!ended&&socket.readyState===1&&(seated||data.type==='join')){
      try{socket.send(JSON.stringify(data))}catch{lost('Server unavailable')}
    }
  }
  function input(u,force=false){
    if(!seated||ended)return;
    const text=JSON.stringify({type:'input',...u});
    if(socket.readyState!==1||(!force&&text===last))return;
    try{socket.send(text);last=text}catch{lost('Server unavailable')}
  }
  const timer=setInterval(()=>{
    if(performance.now()-seen>4000){lost('Server unavailable');return}
    remember();
    send({type:'ping'});
  },1200);
  socket.onopen=()=>send(resume?{type:'join',track,resume}:{type:'join',track});
  socket.onmessage=e=>{
    if(ended)return;
    seen=performance.now();
    try{
      const packet=JSON.parse(e.data);
      if(packet.full){stop();closed('Field full');return}
      if(!seated){
        if(packet.track!==track||!Number.isInteger(packet.seat)||packet.seat<0||packet.seat>=8)
          throw Error('Track mismatch');
        seated=true;
        if(host&&valid(packet.resume)){
          resume=packet.resume;
          remember();
          delete packet.resume;
        }
      }else if(!Array.isArray(packet.cars)||packet.cars.length!==8)throw Error('Incomplete field');
      receive(packet);
    }catch{lost('Race interrupted')}
  };
  socket.onclose=()=>lost('Server unavailable');
  return {stop,send,input};
}
