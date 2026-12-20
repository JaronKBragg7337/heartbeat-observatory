// Keep the public page location. Never copy search strings, fragments, DOM
// text, console payloads or browser storage into the event recorder.
export const privateText=s=>/[\x00-\x1f]|@|https?:|(?:\d[ -]?){11}\d|[a-zA-Z0-9_-]{32,}|\b\d+\s+[\w .]{1,36}\s+(street|st|road|rd|avenue|ave|drive|dr|lane|ln|blvd)\b/i.test(s);
export function pathOf(value) {
  if(typeof value!=='string'||!/^\/[A-Za-z0-9._~/-]{0,255}$/.test(value)||
     /\/\/|\.\.|\/\.(?:\/|$)/.test(value)||privateText(value))return '/';
  return value;
}
export function privatePage(path) {
  return /(?:^|\/)(admin|control-room|login|sign-?in|auth|oauth|profile|account|settings|billing|checkout|inbox|messages|mailbox|keys|chat-neighborhood|shell|private|remote|wallet|payment|reset|invite)(?:[/.]|$)/i.test(path);
}
export const privateRoots='[data-hb-private],[data-private],[data-sensitive],[data-secret],[contenteditable]:not([contenteditable=false]),[role=textbox],[autocomplete^="cc-"],#hb-editor,#hb-phone,#hb-bubble,[data-hb-editor],#myname,#theirname,#crew,#rooms,#toasts,#labels,#editbar,#editinfo,[id*="chat" i],[class*="chat-" i],[id*="profile" i],[id*="invite" i],[id*="account" i],[id*="mailbox" i],[id*="message" i],[id*="roster" i],[id*="contacts" i],[id*="leaderboard" i],.hb-shell,.hb-phone';
export function currentPath() {
  const raw=location.pathname;
  const game=raw.match(/^\/games\/(tidemark-72|prism-court|corner-cafe|last-light)\/(?:play|room|join|invite)\//i);
  return game?'/games/'+game[1]+'/':pathOf(raw);
}
export function protectedView() {
  const path=currentPath();
  return path==='/'&&location.pathname!=='/'||privatePage(path)||!!document.querySelector('input[type=password],meta[name="hb:private"]');
}
export function safeState(data) {
  let count=0;
  function walk(x,level) {
    if(++count>20000||level>16)throw Error('size');
    if(typeof x==='number'&&Number.isFinite(x)||x===null||typeof x==='boolean')return x;
    if(typeof x==='string'&&x.length<=128&&!privateText(x))return x;
    if(Array.isArray(x)&&x.length<=2048)return x.map(v=>walk(v,level+1));
    if(!x||typeof x!=='object'||Array.isArray(x)||
      ![null,Object.prototype].includes(Object.getPrototypeOf(x)))throw Error('data');
    const out={};
    for(const k of Object.keys(x)) {
      if(!/^[A-Za-z0-9_.:-]{1,48}$/.test(k)||
        /^(?:__proto__|prototype|constructor|auth|email|address|password|invite|identity|phone|session|chat|cookie|userId|account|playerName|nickname|fullName|accessToken|token|apiKey|secret|credentials|payment|cardNumber|url)$/i.test(k))
        throw Error('private');
      out[k]=walk(x[k],level+1);
    }
    return out;
  }
  const copy=walk(data,0);
  if(!copy||Array.isArray(copy)||typeof copy!=='object'||new TextEncoder().encode(JSON.stringify(copy)).length>65536)throw Error('size');
  return copy;
}

export function recorder() {
  const controller=new AbortController(),trail=[],errors=[];
  const now=()=>Math.round(performance.now());
  const listen=(type,fn)=>addEventListener(type,fn,{signal:controller.signal,capture:true,passive:true});
  function blocked(){
    if(!protectedView())return false;
    trail.length=errors.length=0;return true;
  }
  function add(kind,fields={}) {
    if(blocked())return;
    const t=now();
    if(kind==='scroll'&&trail.at(-1)?.kind===kind&&t-trail.at(-1).t<140)trail.pop();
    trail.push({t,kind,...fields});
    if(trail.length>128)trail.shift();
  }
  const route=()=>add('route',{path:currentPath()});
  route();
  const originals=[];
  for(const method of ['pushState','replaceState']) {
    const original=history[method];
    function track(...args) {
      const result=original.apply(this,args);
      route();
      return result;
    }
    try{history[method]=track;originals.push(()=>{if(history[method]===track)history[method]=original})}catch{}
  }
  listen('popstate',route);listen('hashchange',route);
  listen('pointerdown',e=>{
    if(!e.isTrusted||e.target?.closest?.('input,select,textarea,[contenteditable],#hb-site-clerk,'+privateRoots))return;
    add('tap',{x:Math.round(e.clientX),y:Math.round(e.clientY)});
  });
  listen('scroll',e=>{
    if(e.target===document)add('scroll',{x:Math.round(scrollX),y:Math.round(scrollY)});
  });
  // Recognize common failures without retaining the actual message, which
  // can contain a request URL, game chat, a token, or an entire object.
  function problem(type,msg,file='',line=0) {
    if(blocked())return;
    const label=typeof msg==='string'?msg.match(/\b(TypeError|RangeError|SyntaxError|ReferenceError|SecurityError|NetworkError|WebGL|CORS|AbortError|failed to fetch|not defined|not a function|cannot read|timeout|undefined|null)\b/i)?.[0]:'';
    let source='';
    try{const u=new URL(file);if(u.origin===location.origin)source=pathOf(u.pathname)}catch{}
    errors.push({t:now(),type,category:label||'other',source,line:Number.isInteger(line)?line:0});
    if(errors.length>12)errors.shift();
  }
  listen('error',e=>problem(e.message?'exception':'resource',e.message,e.filename||e.target?.currentSrc,e.lineno));
  listen('unhandledrejection',()=>problem('rejection'));
  const original=console.error;
  function track(...args){problem('console',args[0]);return original.apply(this,args)}
  try{console.error=track;originals.push(()=>{if(console.error===track)console.error=original})}catch{}
  return {
    snapshot(){
      if(blocked())return {trail:[],errors:[]};
      const t=now();
      const recent=rows=>rows.filter(r=>t-r.t<=30000).map(r=>({...r,t:r.t-t}));
      return {trail:recent(trail),errors:recent(errors)};
    },
    destroy(){controller.abort();for(const undo of originals)undo();trail.length=errors.length=0}
  };
}
