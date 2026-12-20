import {currentPath,protectedView,privateText,safeState,recorder} from './record.mjs';
import {mount} from './control.mjs';

// A write grant is confined to this page. Never store it on window, in a
// replay, in a URL query, or in persistent storage.
export async function start(grant) {
  if(window!==top||window.hbClerk||location.pathname.startsWith('/lab/kingdom/'))return;
  if(grant!==null&&!/^[a-f0-9]{64}$/.test(grant))return;
  async function bounded(op){
    let timeout;
    try{return await Promise.race([op,new Promise((_,reject)=>{timeout=setTimeout(()=>reject(Error('timeout')),15000)})])}
    finally{clearTimeout(timeout)}
  }
  const {getSupabase}=await import('/hb-supabase.js');
  const client=await getSupabase();
  if(grant===null) {
    const paired=await bounded(client.rpc('kingdom_clerk_pair'));
    if(paired.error||!paired.data)return;
    grant=paired.data;
  }
  if(!/^[a-f0-9]{64}$/.test(grant))return;
  async function submit(entry) {
    const {data,error}=await bounded(client.rpc('hb_clerk_submit',{ticket:grant,entry}));
    if(error?.code==='42501')throw Error('expired');
    if(error?.message==='Clerk rate limit')throw Error('rate');
    if(error?.message==='Capture expired')throw Error('stale');
    if(error?.message==='Invalid site note')throw Error('private');
    if(error||!data||entry.id&&data.id!==entry.id)throw Error('store');
    return data;
  }
  const check=await submit({probe:true});
  const expires=Date.parse(check.expires);
  if(check.valid!==true||!Number.isFinite(expires)||expires<=Date.now())return;
  let hook,dispose,closed=false;
  const api=Object.freeze({
    register(h){
      if(!h||!/^[a-z][a-z0-9-]{0,39}$/.test(h.id)||typeof h.capture!=='function'||typeof h.restore!=='function')throw TypeError('Invalid clerk hook');
      hook=h;
      return ()=>{if(hook===h)hook=null};
    }
  });
  const log=recorder();
  window.hbClerk=api;
  dispatchEvent(new Event('hb-clerk-ready'));
  function stop(){
    closed=true;dispose?.();log.destroy();hook=null;grant=null;
    if(window.hbClerk===api)delete window.hbClerk;
    clearTimeout(timer);
  }
  const timer=setTimeout(stop,Math.min(86400000,expires-Date.now()));
  window.addEventListener('pagehide',e=>{if(!e.persisted)stop()},{once:false});
  window.addEventListener('pageshow',()=>{if(Date.now()>=expires)stop()});
  const {photograph}=await import('./shot.mjs');
  if(document.readyState==='loading')await new Promise(r=>document.addEventListener('DOMContentLoaded',r,{once:true}));
  if(closed||!document.body)return;
  function capture() {
    if(Date.now()>=expires)throw Error('expired');
    const masked=protectedView(),path=masked?'/':currentPath();
    const title=document.title.trim().replace(/\s+/g,' ');
    const data={
      id:crypto.randomUUID(),version:2,
      page:{path,title:masked||privateText(title)?'':title.slice(0,120),scroll:masked?[0,0]:[Math.round(scrollX),Math.round(scrollY)]},
      device:{viewport:[innerWidth,innerHeight],screen:[screen.width,screen.height],pixelRatio:devicePixelRatio,
        orientation:innerWidth>innerHeight?'landscape':'portrait',touch:navigator.maxTouchPoints>0,
        browser:/Firefox|FxiOS/.test(navigator.userAgent)?'Firefox':/Chrome|CriOS/.test(navigator.userAgent)?'Chromium':/Safari/.test(navigator.userAgent)?'WebKit':'other'},
      ...(masked?{trail:[],errors:[]}:log.snapshot()),game:null
    };
    if(!masked&&hook)try{
      data.game={id:hook.id,state:safeState(hook.capture())};
    }catch{
      data.errors=data.errors.slice(-11).concat({t:0,type:'game capture',category:'unavailable'});
    }
    return photograph(data,masked).then(photo=>({...data,...photo}));
  }

  async function send(frame,note) {
    const {image,...fields}=frame;
    const ack=await submit({...fields,note});
    if(ack.sent)return;
    if(!/^[0-9a-f-]{36}\.jpg$/.test(ack.upload))throw Error('path');
    const bytes=Uint8Array.from(atob(image.split(',')[1]),x=>x.charCodeAt(0));
    if(bytes.length>1572864||bytes[0]!==255||bytes[1]!==216)throw Error('image');
    await bounded(client.storage.from('kingdom-clerk').upload(ack.upload,bytes,
      {contentType:'image/jpeg',cacheControl:'0',upsert:false}));
    // The object may already exist after a lost acknowledgment. Only the
    // server can mark it delivered and queue the receipt once.
    if(!(await submit({id:fields.id})).sent)throw Error('upload');
  }
  dispose=mount(capture,send);
}
