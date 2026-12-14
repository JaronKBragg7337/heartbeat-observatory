// Entrances are public. A browser keeps its private return pass outside the URL.
export const slugs=['close-quarters','deathmatch','conquest','royale']
export const rooms=['BEACON','MARKET','PIERS','TIDE']
export const sides=['west','east'],stops=['quay','basin','harbour'],flags=['ferry','works','dish']
export const playable=4
export const codeOK=s=>typeof s==='string'&&/^[A-Z0-9]{4,9}$/.test(s)
export function parseRoute(input){
 const a=input.split('/').filter(Boolean)
 if(!a.length)return {view:'menu'}
 if(a[0]==='solo')return {view:'solo'}
 if(sides.includes(a[0]))return {view:'door',mode:0,room:rooms[0],side:a[0]}
 if(a[0]==='s'&&a.length===1)return {view:'all'}
 const alias=a[0]==='s'
 if(!alias&&a[0]!=='play')return {view:'menu'}
 if(!alias&&a.length===1)return {view:'modes'}
 const mode=alias?0:slugs.indexOf(a[1])
 if(mode<0||mode>=playable)return {view:'modes'}
 const room=(a[alias?1:2]||'').toUpperCase()
 if(!codeOK(room))return {view:'list',mode}
 const side=a[alias?2:3]
 if(!(mode===3?stops:sides).includes(side))return {view:'team',mode,room}
 return {view:'door',mode,room,side,flag:mode===2&&flags.includes(a[4])?a[4]:''}
}
export function roomLink(mode,room,side='',flag=''){
 return 'play/'+slugs[mode]+'/'+room+'/'+(side?side+'/':'')+(flag?flag+'/':'')
}
