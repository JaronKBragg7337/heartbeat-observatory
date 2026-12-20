// Durable storage first. A tab-local copy can carry a round across track
// loads when local storage is full. Never shadow a newer durable save.
const memory=new Map();
const replay=globalThis.window?.__HB_CLERK_REPLAY__===true;
function read(area,key){
  try{return window[area].getItem(key)}catch{return undefined}
}
function write(area,key,value){
  try{window[area].setItem(key,value);return read(area,key)===value}catch{return false}
}
function record(key){
  if(replay)return memory.get(key)??{scope:'page'};
  const base=read('localStorage','llc-'+key);
  const current=memory.get(key);
  if(current&&current.base===base)return current;
  try{
    const copy=JSON.parse(read('sessionStorage','llc-tab-'+key));
    if(copy?.base===base&&typeof copy?.value==='string')return {...copy,scope:'tab'};
  }catch{}
  return {value:base,scope:'local'};
}
export const saved=(key,otherwise=null)=>record(key).value??otherwise;
export const scope=key=>record(key).scope;
export function save(key,value){
  value=String(value);
  if(replay){memory.set(key,{value,scope:'page'});return true}
  const base=read('localStorage','llc-'+key),temp='llc-tab-'+key;
  memory.delete(key);
  if(base!==undefined&&write('localStorage','llc-'+key,value)){
    try{window.sessionStorage.removeItem(temp)}catch{}
    return true;
  }
  const copy={base,value};
  if(!write('sessionStorage',temp,JSON.stringify(copy)))memory.set(key,{...copy,scope:'page'});
  return false;
}
export function saveNotice(key){
  return scope(key)==='tab'?'Temporary · Keep this tab open.':'Storage blocked · Changes last until you leave this page.';
}
