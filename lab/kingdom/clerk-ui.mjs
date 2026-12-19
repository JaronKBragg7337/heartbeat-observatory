// Mounted by the test build only. The caller owns transport, credentials
// and idempotency. Keep at most one unsent capture in this page's memory.
export function mountClerkUI({capture,send,dragLook}) {
  const root=document.createElement('aside');
  root.id='clerkUI';
  root.setAttribute('aria-label','Royal clerk');
  root.innerHTML=`
    <style>
      #clerkUI { position:fixed; z-index:3; top:calc(146px + env(safe-area-inset-top)); right:calc(12px + env(safe-area-inset-right));
        display:flex; align-items:center; color:#fff0cc; font:14px Georgia,serif; }
      #hud[hidden] ~ #clerkUI, body:has(.panel:not([hidden])) #clerkUI,
      #clerkUI [hidden] { display:none; }
      #clerkUI button, #clerkDrawer { border:1px solid #bda16e; border-radius:10px; background:rgba(32,22,12,.92);
        font:inherit; color:inherit; box-shadow:0 2px 10px #21140644; }
      #clerkUI button { height:44px; padding:0; cursor:pointer; touch-action:manipulation; }
      #clerkUI #clerkBtn { width:86px; border-radius:10px 0 0 10px; }
      #clerkUI #clerkEdit { width:44px; border-radius:0 10px 10px 0; border-left:none; color:#f4ce86; }
      #clerkUI button:active,#clerkUI button[aria-expanded=true] { background:#684a22; }
      #clerkUI[data-state=retry] #clerkBtn { color:#ffceaa; background:#632e1a; }
      #clerkDrawer { position:absolute; right:138px; top:-55px; width:264px; padding:10px; box-sizing:border-box;
        max-height:calc(100dvh - 160px - env(safe-area-inset-top) - env(safe-area-inset-bottom)); overflow:auto;
        font:12px/1.4 system-ui,sans-serif; }
      #clerkNote { width:100%; height:44px; box-sizing:border-box; margin:5px 0; padding:0 8px; font:16px Georgia,serif;
        background:#fff4d9; color:#291e0c; border:1px solid #dfbd7b; border-radius:5px; -webkit-user-select:text; user-select:text; }
      #clerkPreview { display:flex; gap:10px; margin-top:6px; align-items:center; }
      #clerkImage { width:120px; height:66px; object-fit:contain; background:#100c07; }
      #clerkUI #clerkDiscard { padding:0 10px; }
      @media (orientation:portrait) {
        #clerkUI { top:calc(180px + env(safe-area-inset-top)); }
        #clerkDrawer { top:50px; right:0; max-height:calc(100dvh - 435px - env(safe-area-inset-top) - env(safe-area-inset-bottom)); }
      }
    </style>
    <button type="button" id="clerkBtn"><span id="clerkState" role="status">Note this</span></button>
    <button type="button" id="clerkEdit" aria-label="Edit private note or review screenshot" aria-expanded="false" aria-controls="clerkDrawer">
      <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true">
        <path d="M3 21l1-5L17 3q1-1 2 0l2 2q1 1 0 2L8 20zM14 6l4 4M4 16l4 4"/>
      </svg>
    </button>
    <div id="clerkDrawer" hidden>
      <label for="clerkNote">Private note · optional</label>
      <input id="clerkNote" type="text" maxlength="160" autocomplete="off" enterkeyhint="done" placeholder="What did you notice?">
      <div id="clerkHint">Leave out secrets and contact details.</div>
      <div id="clerkPreview" hidden>
        <img id="clerkImage" alt="Last captured game view" hidden>
        <span id="clerkCaption"></span>
        <button type="button" id="clerkDiscard" hidden>Discard</button>
      </div>
    </div>`;
  const get=id=>root.querySelector('#clerk'+id);
  const button=get('Btn'),edit=get('Edit'),drawer=get('Drawer'),note=get('Note'),hint=get('Hint');
  const image=get('Image'),preview=get('Preview'),discard=get('Discard'),caption=get('Caption');
  const help=hint.textContent;
  let pending=null,busy=false,disposed=false,timer;
  function status(state,label) {
    root.dataset.state=state;
    get('State').textContent=label;
    button.disabled=busy;
    note.readOnly=busy||!!pending;
    discard.hidden=busy||!pending;
    hint.textContent=pending?'Retry sends the original capture and note.':help;
  }
  function expand(open) {
    drawer.hidden=!open;
    edit.setAttribute('aria-expanded',String(open));
    if(open && !note.readOnly && preview.hidden)note.focus({preventScroll:true});
    else note.blur();
  }
  // A right-thumb sweep can start on a button. Preserve the same camera
  // gesture as the canvas, and never turn the end of that drag into a note.
  if(dragLook)for(const target of [button,edit]){
    let origin=null,dragged=false;
    target.style.touchAction='none';
    target.addEventListener('pointerdown',e=>{
      if(origin!==null)return;
      origin={id:e.pointerId,x:e.clientX,y:e.clientY};dragged=false;
      try{target.setPointerCapture(e.pointerId);}catch{}
    });
    function move(e){
      if(e.pointerId!==origin?.id)return;
      const dx=e.clientX-origin.x,dy=e.clientY-origin.y;
      if(!dragged&&Math.hypot(dx,dy)<8)return;
      dragged=true;dragLook(dx,dy);origin.x=e.clientX;origin.y=e.clientY;
    }
    target.addEventListener('pointermove',move);
    target.addEventListener('pointerup',e=>{if(origin?.id===e.pointerId){move(e);origin=null;}});
    target.addEventListener('pointercancel',()=>{origin=null;dragged=true;});
    target.addEventListener('click',e=>{
      if(dragged&&e.detail!==0){e.preventDefault();e.stopImmediatePropagation();}
    },true);
  }
  edit.onclick=()=>expand(drawer.hidden);
  note.onkeydown=e=>{
    // The game binds letters such as C and M on window.
    e.stopPropagation();
    if(!e.isComposing && (e.key==='Enter'||e.key==='Escape')) {
      e.preventDefault();expand(false);
    }
  };
  discard.onclick=()=>{
    if(busy)return;
    pending=null;note.value='';preview.hidden=true;
    image.removeAttribute('src');
    status('ready','Note this');expand(false);
  };
  button.onclick=async()=>{
    if(busy||disposed)return;
    const text=note.value.trim();
    busy=true;
    try {
      // Invoke capture synchronously on the tap, before changing the HUD.
      const frame=pending?null:capture();
      status('sending','Sending…');
      expand(false);
      if(!pending) {
        const captured=await frame;
        if(disposed)return;
        if(!captured || typeof captured!=='object')throw new Error('Capture unavailable');
        pending={captured,text};
        const src=captured.image;
        image.hidden=typeof src!=='string'||!/^data:image\/(jpeg|png|webp);base64,/i.test(src);
        if(image.hidden)image.removeAttribute('src');else image.src=src;
        preview.hidden=false;
      }
      caption.textContent='Sending…';
      const receipt=await send(pending.captured,pending.text);
      if(disposed)return;
      if(!receipt?.id)throw new Error('Missing receipt');
      pending=null;note.value='';caption.textContent='Last sent';
      preview.hidden=image.hidden;
      status('sent','Sent ✓');
      timer=setTimeout(()=>{busy=false;status('ready','Note this')},1000);
    } catch (error) {
      if(disposed)return;
      busy=false;
      const why={'invalid-invite':'Use a current private test link.','private-text':'Discard and remove private details.','wait-ten':'Allow ten seconds between notes.'}[error?.message];
      if(pending) {
        caption.textContent='Unsent';
        status('retry','Retry');
        if(why){hint.textContent=why;expand(true);}
      } else {
        status('missed','Try again');
        hint.textContent='Capture failed. Tap to try again.';
      }
    }
  };
  status('ready','Note this');
  document.body.append(root);
  return {root,destroy(){
    disposed=true;clearTimeout(timer);pending=null;
    note.value='';image.removeAttribute('src');root.remove();
  }};
}
