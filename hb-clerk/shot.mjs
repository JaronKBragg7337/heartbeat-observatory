import {privateText,privateRoots as hidden} from './record.mjs';
import render from './html2canvas-pro-2.6.8.mjs';

const field='input,textarea,select,option,datalist';
const outside='iframe,video,object,embed,audio';
const cache=new WeakMap();
function tile(w,h){
  const c=document.createElement('canvas');
  c.width=Math.max(1,Math.floor(w));c.height=Math.max(1,Math.floor(h));
  return c;
}
function placeholder(w,h,msg) {
  const c=tile(w,h),p=c.getContext('2d');
  p.fillStyle='#16222c';p.fillRect(0,0,c.width,c.height);
  p.font='16px system-ui';p.textAlign='center';p.fillStyle='#fff';
  p.fillText(msg,c.width/2,c.height/2,c.width*.9);return c;
}
function jpeg(canvas) {
  let c=canvas;
  for(const q of [.85,.67,.50,.4]) {
    const image=c.toDataURL('image/jpeg',q);
    if(image.startsWith('data:image/jpeg;base64,')&&image.length<=2097152)return image;
    const small=tile(c.width*.72,c.height*.72);
    small.getContext('2d').drawImage(c,0,0,small.width,small.height);c=small;
  }
  throw Error('size');
}
export async function photograph({device,page},masked) {
  const [width,height]=device.viewport,[scrollX,scrollY]=page.scroll;
  const scale=Math.min(device.pixelRatio,2,2048/Math.max(width,height),Math.sqrt(2500000/(width*height)));
  if(masked)return {photo:'masked',image:jpeg(placeholder(width*scale,height*scale,'Private screen hidden'))};
  const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),9500);
  let partial=false;
  const canvases=[];
  try {
    // Read before yielding, particularly for games that clear their back
    // buffer after a frame. The application supplies its own synchronous draw.
    let remaining=6000000;
    for(const c of document.querySelectorAll('canvas')) {
      if(c.closest(hidden)||c.closest('#hb-site-clerk')||!c.width||!c.height)continue;
      const r=c.getBoundingClientRect();
      if(!r.width||!r.height||r.bottom<=0||r.right<=0||r.top>=height||r.left>=width)continue;
      if(canvases.length>=8||remaining<65536){partial=true;break}
      const k=Math.min(1,Math.sqrt(remaining/(c.width*c.height)),2048/Math.max(c.width,c.height));
      const copy=tile(c.width*k,c.height*k),p=copy.getContext('2d');
      try{
        p.drawImage(c,0,0,copy.width,copy.height);
        p.getImageData(0,0,1,1);
        remaining-=copy.width*copy.height;
        const tag='data-hb-clerk-frame';
        cache.set(c,c.getAttribute(tag));c.setAttribute(tag,String(canvases.length));
        canvases.push({c,copy});
      }catch{partial=true}
    }
    const image=await render(document.documentElement,{
      width,height,x:scrollX,y:scrollY,scrollX,scrollY,windowWidth:innerWidth,windowHeight:innerHeight,
      scale,logging:false,allowTaint:false,useCORS:false,removeContainer:true,imageTimeout:2500,
      signal:controller.signal,
      ignoreElements:el=>{
        if(el.id==='hb-site-clerk')return true;
        if(el.matches(outside)||el.matches(hidden)||el.tagName==='CANVAS'&&!cache.has(el)){partial=true;return true}
        if(el.tagName==='IMG'){
          try{
            const u=new URL(el.currentSrc||el.src,location.href);
            if(!['data:','blob:'].includes(u.protocol)&&u.origin!==location.origin){partial=true;return true}
          }catch{return true}
        }
        return false;
      },
      onclone(doc) {
        // Fixed-position games can have a zero-height html box.
        doc.documentElement.style.minHeight=height+'px';
        // The clone's drop-shadow clips the right-hand score in Tidemark.
        if(page.path.startsWith('/games/tidemark-72/'))doc.querySelector('#scoreline')?.style.setProperty('filter','none');
        for(const el of doc.querySelectorAll(field+','+hidden)){
          el.style.setProperty('visibility','hidden','important');
          if('value' in el)try{el.value=''}catch{}
          el.removeAttribute('value');el.removeAttribute('placeholder');partial=true;
        }
        for(const el of doc.querySelectorAll('p,li,td,dd,address,dt,label,pre,code,a,span,small,output')){
          if(privateText(el.textContent.trim().replace(/\s+/g,' '))){
            el.style.setProperty('visibility','hidden','important');partial=true;
          }
        }
        const nodes=doc.createTreeWalker(doc.body,4);
        while(nodes.nextNode()){
          const node=nodes.currentNode;
          if(!node.parentElement?.closest('style,script,noscript')&&privateText(node.data.trim().replace(/\s+/g,' '))){
            node.data='[hidden]';partial=true;
          }
        }
        for(const screen of doc.querySelectorAll('canvas[data-hb-clerk-frame]')){
          const frame=canvases[Number(screen.getAttribute('data-hb-clerk-frame'))]?.copy;
          if(!frame)continue;
          const ctx=screen.getContext('2d');
          ctx.clearRect(0,0,screen.width,screen.height);
          ctx.drawImage(frame,0,0,screen.width,screen.height);
        }
      }
    });
    return {photo:partial?'partial':'viewport',image:jpeg(image)};
  }catch{
    return {photo:'unavailable',image:jpeg(placeholder(width*scale,height*scale,'Viewport unavailable'))};
  }finally{
    clearTimeout(timeout);
    for(const {c,copy} of canvases){
      const old=cache.get(c);cache.delete(c);
      if(old===null)c.removeAttribute('data-hb-clerk-frame');else c.setAttribute('data-hb-clerk-frame',old);
      copy.width=copy.height=1;
    }
  }
}
