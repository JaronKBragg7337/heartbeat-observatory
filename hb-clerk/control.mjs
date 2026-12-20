import {privateText} from './record.mjs';
// Keep the entire control out of page CSS, touch handlers and pictures.
export function mount(capture,send) {
  const host=document.createElement('aside');
  host.id='hb-site-clerk';host.setAttribute('data-html2canvas-ignore','');
  const root=host.attachShadow({mode:'closed'});
  root.innerHTML=`<style>
    :host{all:initial!important;position:fixed!important;top:var(--clerk-y,max(calc(8px + env(safe-area-inset-top)),clamp(72px,24vh,120px)))!important;right:var(--clerk-right,max(60px,calc(env(safe-area-inset-right) + 8px)))!important;left:var(--clerk-x,auto)!important;transform:var(--clerk-transform,none)!important;z-index:2147483646!important;color:#fff!important;pointer-events:auto!important}
    *{box-sizing:border-box;font:600 13px/1.3 system-ui,sans-serif}
    [hidden]{display:none!important}
    #bar{touch-action:none;display:flex;align-items:center;width:max-content;margin:auto;gap:1px;background:#525957;box-shadow:0 2px 10px #06101266;border-radius:22px;overflow:hidden}
    button{appearance:none;border:0;min-height:40px;padding:0 12px;color:#fff;background:#15242b;cursor:pointer;touch-action:manipulation}
    button:focus-visible, input:focus-visible{outline:2px solid #76dbc7;outline-offset:-3px}
    button:active,button[aria-expanded=true]{background:#2e5159}
    button:disabled{color:#bbdbd7;cursor:wait}
    #send{padding-left:16px}
    #pen{color:#84ebd4;display:grid;place-items:center;width:43px}
    section{color:#fff;background:#14232bf7;border:1px solid #68808a;border-radius:14px;margin:5px auto 0;padding:10px;width:min(294px,89vw);box-shadow:0 5px 24px #05121459;overflow:auto;overscroll-behavior:contain}
    input{padding:8px 10px;height:44px;width:100%;border:1px solid #526972;border-radius:8px;background:#fff;color:#172329;font:400 16px system-ui;pointer-events:auto;touch-action:auto;user-select:text;-webkit-user-select:text;-webkit-touch-callout:default}
    p{margin:6px 2px 0;color:#c3dadc;font-size:12px;font-weight:400}
    #clear{margin-top:6px;border:1px solid #526972;border-radius:8px}
    @media(max-height:270px){section{margin-top:1px;padding:4px}}
    </style>
    <div id="bar"><button type="button" id="send" aria-live="polite">Note this</button>
    <button type="button" id="pen" aria-expanded="false" aria-controls="panel" aria-label="Edit private note">
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M3 21l1-5L17 3q1-1 2 0l2 2q1 1 0 2L8 20zM14 6l4 4M4 16l4 4"/></svg></button></div>
    <section id="panel" hidden><input type="text" inputmode="text" enterkeyhint="done" autocomplete="off" autocapitalize="sentences" placeholder="What did you notice?" aria-label="Private note" maxlength="160">
    <p role="status"></p><button id="clear" type="button" hidden>Discard</button></section>`;
  const find=s=>root.querySelector(s);
  const button=find('#send'),pen=find('#pen'),panel=find('section'),field=find('input'),hint=find('p'),clear=find('#clear');
  let pending=null,busy=false,dead=false,timer,stamp=-Infinity;
  const help='Optional · Leave out personal details and secrets.';
  hint.textContent=help;
  const vp=window.visualViewport;
  // A swipe moves the tool, never the report. The compact bar can be
  // parked against any edge when a particular game uses this corner.
  let drag=null,moved=false,point=null;
  const bar=find('#bar');
  function place(){
    for(const k of ['--clerk-x','--clerk-right','--clerk-y','--clerk-transform'])host.style.removeProperty(k);
    if(!point)return;
    const width=bar.offsetWidth,height=bar.offsetHeight;
    const x=Math.max(4,Math.min(innerWidth-width-4,point.x));
    const y=Math.max(4,Math.min(innerHeight-height-4,point.y));
    host.style.setProperty('--clerk-right','auto','important');
    host.style.setProperty('--clerk-x',x+'px','important');
    host.style.setProperty('--clerk-y',y+'px','important');
  }
  bar.onpointerdown=e=>{
    if(!e.isPrimary)return;
    moved=false;
    if(!panel.hidden)return;
    const r=bar.getBoundingClientRect();
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,left:r.left,top:r.top};
    try{e.target.closest('button').setPointerCapture(e.pointerId)}catch{}
  };
  bar.onpointermove=e=>{
    if(e.pointerId!==drag?.id)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(!moved&&Math.hypot(dx,dy)<8)return;
    moved=true;point={x:drag.left+dx,y:drag.top+dy};place();
  };
  bar.onpointerup=()=>{drag=null};
  bar.onpointercancel=()=>{drag=null;moved=true};
  bar.addEventListener('click',e=>{
    if(moved&&e.detail!==0){e.preventDefault();e.stopImmediatePropagation()}
  },true);
  const resize=()=>panel.hidden?place():fit();
  window.addEventListener('resize',resize);
  function fit(){
    if(panel.hidden)return;
    const h=vp?.height??innerHeight;
    host.style.setProperty('--clerk-y','calc('+Math.round((vp?.offsetTop||0)+4)+'px + '+(h<225?'0px':'env(safe-area-inset-top)')+')','important');
    host.style.setProperty('--clerk-right','auto','important');
    host.style.setProperty('--clerk-transform','translateX(-50%)','important');
    host.style.setProperty('--clerk-x',((vp?.offsetLeft||0)+(vp?.width??innerWidth)/2)+'px','important');
    panel.style.maxHeight=Math.max(57,h-56-(h<225?0:44))+'px';
  }
  function open(show){
    panel.hidden=!show;pen.setAttribute('aria-expanded',String(show));
    if(show){panel.scrollTop=0;fit();if(!field.readOnly)field.focus()}
    else{field.blur();place()}
  }
  for(const kind of ['pointerdown','pointerup','pointermove','touchstart','touchmove','touchend','keydown','keyup','keypress','input','beforeinput','click','wheel'])
    host.addEventListener(kind,e=>e.stopPropagation());
  pen.addEventListener('touchend',e=>{
    if(e.touches.length||moved)return;
    if(e.cancelable)e.preventDefault();
    stamp=performance.now();open(panel.hidden);
  },{passive:false});
  pen.onclick=e=>{if(!e.detail||performance.now()-stamp>550)open(panel.hidden)};
  field.onkeydown=e=>{if(!e.isComposing&&['Enter','Escape'].includes(e.key)){e.preventDefault();open(false)}};
  field.oninput=()=>{hint.textContent=help};
  clear.onclick=()=>{
    if(busy)return;
    pending=null;field.value='';field.readOnly=false;hint.textContent=help;
    clear.hidden=true;button.textContent='Note this';open(false);
  };
  button.onclick=async e=>{
    if(!e.isTrusted||busy||dead)return;
    const text=field.value.trim();
    if(!pending&&privateText(text)){
      hint.textContent='Remove contact details or private numbers.';open(true);return;
    }
    busy=true;button.disabled=true;field.readOnly=true;
    try{
      const frame=pending?null:capture();
      open(false);button.textContent='Sending…';
      if(!pending)pending={frame:await frame,text};
      if(dead)return;
      await send(pending.frame,pending.text);
      if(dead)return;
      const status=pending.frame.photo;
      button.textContent='Sent ✓';
      hint.textContent=status==='unavailable'?'Sent without a picture.':
        status==='masked'?'Sent with private screen hidden.':status==='partial'?'Sent with some content hidden.':help;
      pending=null;field.value='';field.readOnly=false;clear.hidden=true;
      timer=setTimeout(()=>{busy=button.disabled=false;button.textContent='Note this'},1200);
    }catch(error){
      if(dead)return;
      busy=button.disabled=false;
      const reason={'rate':'Wait ten seconds, then retry.','expired':'Access expired. Use a current private link.',
        'private':'Discard and remove personal details.','stale':'This capture expired. Discard it and try again.'}[error.message];
      button.textContent=pending?'Retry':'Try again';
      field.readOnly=!!pending;clear.hidden=!pending;
      hint.textContent=reason||(pending?'Retry keeps the original view and note.':'Capture failed. Try again.');
      open(true);
    }
  };
  document.body.append(host);
  vp?.addEventListener('resize',fit);vp?.addEventListener('scroll',fit);
  return ()=>{dead=true;pending=null;clearTimeout(timer);field.value='';host.remove();
    window.removeEventListener('resize',resize);
    vp?.removeEventListener('resize',fit);vp?.removeEventListener('scroll',fit)};
}
