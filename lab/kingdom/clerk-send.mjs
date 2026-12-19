// Only the explicit Note this gesture reaches this module. The public site
// client owns its own configuration. Our invitation can write but never read.
export function makeSender(invite) {
  let client, ticket=invite;
  invite=null;
  return async function send(capture,text='') {
    const {image,...data}=capture;
    const note=text.trim();
    if(note.length>160 || /[\x00-\x1f]|@|https?:|\d(?:[ -]?\d){11}|[a-zA-Z0-9_-]{32,}|\b\d+\s+[\w ]{1,36}\s+(street|st|road|rd|avenue|ave|drive|dr|lane|ln|blvd)\b/i.test(note))
      throw new Error('private-text');
    if(!client) {
      const {getSupabase}=await import('/hb-supabase.js');
      client=await getSupabase();
    }
    // An already authenticated site administrator can test directly. No
    // sign-in flow is launched for the ordinary private-link recipient.
    if(!ticket){
      const {data}=await client.rpc('kingdom_clerk_pair');
      ticket=data;
    }
    if(!/^[a-f0-9]{64}$/.test(ticket))throw new Error('invalid-invite');
    async function submit(entry){
      const {data:result,error}=await client.rpc('kingdom_clerk_submit',{ticket,entry});
      if(error?.code==='42501')throw new Error('invalid-invite');
      if(error?.message==='Clerk rate limit')throw new Error('wait-ten');
      if(error || result?.id!==capture.id)throw new Error('store');
      return result;
    }
    const result=await submit({...data,note});
    if(result.sent)return {id:result.id};
    if(!/^[0-9a-f-]{36}\.jpg$/.test(result.upload))throw new Error('path');
    const bytes=Uint8Array.from(atob(image.split(',')[1]),x=>x.charCodeAt(0));
    const {error}=await client.storage.from('kingdom-clerk').upload(result.upload,bytes,
      {contentType:'image/jpeg',cacheControl:'0',upsert:false});
    // A lost acknowledgement can mean the file is already there. The
    // database checks it and enqueues the notification just once.
    const done=await submit({id:result.id});
    if(!done.sent)throw new Error(error?'upload':'receipt');
    return {id:done.id};
  };
}
