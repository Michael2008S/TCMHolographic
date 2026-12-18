// Mesh records are delta-coded along each coordinate axis and in index order.
// Values are the original int16 coordinates and uint32 indices, without LOD.
export function decodeMeshes(bytes,records){
 let offset=0
 function unpack(array,step){
  for(let i=0;i<array.length;i++){
   let word=0,shift=0,c
   do{
    if(offset===bytes.length||shift>28)throw Error('三维文件不完整')
    c=bytes[offset++]
    word|=(c&127)<<shift
    shift+=7
   }while(c&128)
   array[i]=(i<step?0:array[i-step])+((word>>>1)^-(word&1))
  }
  return array
 }
 const result={}
 for(const [key,vertices,indices] of records){
  result[key]={positions:unpack(new Int16Array(vertices*3),3),indices:unpack(new Uint32Array(indices),1)}
 }
 if(offset!==bytes.length)throw Error('三维文件长度不匹配')
 return result
}

export async function getChunk({file,sha256}){
 const url=new URL(file,location.href)
 const uncontrolled=!navigator.serviceWorker?.controller
 const integrity='sha256-'+btoa(String.fromCharCode(...sha256.match(/../g).map(x=>parseInt(x,16))))
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),45000)
 let raw
 try{
  const response=await fetch(url,{redirect:'error',credentials:'same-origin',integrity,signal:controller.signal})
  if(!response.ok)throw Error('三维文件不可用')
  raw=await response.arrayBuffer()
 }finally{clearTimeout(timer)}
 // Before a worker controls the first visit, retain the verified response
 // so the offline download does not fetch the initial 3D files twice.
 if(uncontrolled&&globalThis.caches){
  try{
   const cache=await caches.open('guanluo-mesh:'+new URL('./',location.href).href)
   await cache.put(url,new Response(raw))
  }catch{/* Browsing still works when storage is unavailable. */}
 }
 const inflated=new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))
 return new Uint8Array(await new Response(inflated).arrayBuffer())
}

export async function openChunks({model,regions,boxes},fetchChunk=getChunk,body=fetchChunk(model)){
 const requests=new Map(),ready=new Map(),byId=new Map()
 for(const group of regions)for(const [id] of group.records)byId.set(id,group)
 function loadGroup(group){
  if(!requests.has(group)){
   const promise=fetchChunk(group).then(bytes=>{
    const decoded=decodeMeshes(bytes,group.records)
    for(const [key,value] of Object.entries(decoded))ready.set(key,value)
   }).catch(error=>{requests.delete(group);throw error})
   requests.set(group,promise)
  }
  return requests.get(group)
 }
 const [glb]=await Promise.all([body,loadGroup(regions[0])])
 return {glb,get:id=>ready.get(id),boxes,load:ids=>Promise.all([...new Set(ids.map(id=>byId.get(id)))].map(loadGroup))}
}
