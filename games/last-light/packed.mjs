// Lossless transport for the exported Highline GLB. The decoded bytes go
// directly to the normal Three loader. See experiments/t11_pack.py.
export async function unpack(response){
  if(!response.ok)throw Error('Track download failed '+response.status);
  const stream=response.body.pipeThrough(new DecompressionStream('deflate'));
  const source=new Uint8Array(await new Response(stream).arrayBuffer());
  const header=new DataView(source.buffer);
  const size=header.getUint32(0,true);
  if(size>source.length)throw Error('Invalid track length');
  const out=new Uint8Array(size);
  let p=4,at=0;
  while(p<source.length){
    const n=header.getUint32(p,true),width=source[p+4],lag=source[p+5];
    p+=6;
    if(p+n>source.length||at+n>size||![0,2,4].includes(width)||width&&n%width)
      throw Error('Invalid track block');
    if(!width)out.set(source.subarray(p,p+n),at);
    else{
      let cursor=p;
      for(let i=0;i<width;i++)
        for(let j=at+i;j<at+n;j+=width)out[j]=source[cursor++];
      if(lag){
        const view=new DataView(out.buffer,at,n);
        const stride=lag*width;
        if(width===4){
          for(let i=stride;i<n;i+=4)view.setUint32(i,view.getUint32(i,true)+view.getUint32(i-stride,true),true);
        }else{
          for(let i=stride;i<n;i+=2)view.setUint16(i,view.getUint16(i,true)+view.getUint16(i-stride,true),true);
        }
      }
    }
    p+=n;at+=n;
  }
  if(at!==size)throw Error('Truncated track');
  return out.buffer;
}
export async function packedTrack(gltf,folder){
  const data=await unpack(await fetch(folder+'eight.bin'));
  return gltf.parseAsync(data,folder);
}
