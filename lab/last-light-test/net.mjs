// MULTIPLAYER ADDRESS — reverse proxy this WebSocket path to server.mjs
export const SERVER_URL = (location.protocol==='https:'?'wss://':'ws://')+location.host+'/race';

export function connect(track,receive,closed){
  let socket;
  try{socket=new WebSocket(SERVER_URL)}
  catch{queueMicrotask(()=>closed('Server unavailable'));return null}
  let seated=false;
  socket.onopen=()=>send({type:'join',track});
  let last='', seen=performance.now(), ended=false;
  const stop=()=>{
    ended=true;clearInterval(timer);
    if(socket.readyState<2)socket.close();
  };
  function send(data){
    if(!ended&&socket.readyState===1&&(seated||data.type==='join')){
      try{socket.send(JSON.stringify(data))}catch{stop();closed('Server unavailable')}
    }
  }
  function input(u,force=false){
    if(!seated||ended)return;
    const text=JSON.stringify({type:'input',...u});
    if(socket.readyState!==1 || (!force&&text===last))return;
    try{socket.send(text);last=text}catch{stop();closed('Server unavailable')}
  }
  const timer=setInterval(()=>{
    if(performance.now()-seen>4000){stop();closed('Server unavailable');return}
    send({type:'ping'});
  },1200);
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
      }else if(!Array.isArray(packet.cars)||packet.cars.length!==8)throw Error('Incomplete field');
      receive(packet);
    }catch{stop();closed('Race interrupted')}
  };
  socket.onclose=()=>{if(!ended){stop();closed('Server unavailable')}};
  return {stop,send,input};
}
