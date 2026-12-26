// Scope to the mobile directory, never evict atlas/PWA entries or other sites.
const cachesInUse=new Map()
const queues=new Map()
export function mobileCache(kind,limit){
 const open=()=>{
   const name='guanluo-mobile-'+kind+':'+new URL('./',location.href).href
   if(!cachesInUse.has(name)){
     cachesInUse.set(name,caches.open(name).catch(error=>{cachesInUse.delete(name);throw error}))
   }
   return cachesInUse.get(name)
 }
 function write(url,data){
   const prior=queues.get(kind)||Promise.resolve()
   const task=prior.then(async()=>{
     if(data.byteLength>limit)return
     const cache=await open()
     await cache.put(url,new Response(data,{headers:{'Content-Length':String(data.byteLength)}}))
     let used=0
     for(const req of (await cache.keys()).reverse()){
       const size=Number((await cache.match(req))?.headers.get('Content-Length'))
       if(!size||used+size>limit)await cache.delete(req)
       else used+=size
     }
   }).catch(()=>{})
   queues.set(kind,task)
   return task
 }
 async function read(url,digest,size){
   try{
     const cache=await open()
     const hit=await cache.match(url)
     if(!hit)return
     const data=await hit.arrayBuffer()
     if((size==null||data.byteLength===size)&&await matches(data,digest))return data
     await cache.delete(url)
   }catch{/* Storage denial or eviction must not block the network. */}
 }
 return {read,write}
}
export async function matches(bytes,digest){
 const hash=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))
 const hex=Array.from(hash,n=>n.toString(16).padStart(2,'0')).join('')
 return (digest.length===64||digest.length===16)&&hex.startsWith(digest)
}
