const prefix='guanluo:'+self.registration.scope+':'
const current=prefix+revision
const asset=name=>new URL(name,self.registration.scope).href
const meshCache='guanluo-mesh:'+self.registration.scope
const meshFiles=Object.keys(meshes)
const pending=new Map()
async function matches(response,file){
 if(!response?.ok||response.redirected)return false
 const hash=await crypto.subtle.digest('SHA-256',await response.clone().arrayBuffer())
 return Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,'0')).join('')===meshes[file]
}
function model(file){
 if(!pending.has(file)){
  const promise=(async()=>{
   const url=asset(file)
   const cache=await caches.open(meshCache)
   const hit=await cache.match(url)
   if(await matches(hit,file))return hit
   if(hit)await cache.delete(url)
   const response=await fetch(url,{cache:'reload',redirect:'error'})
   if(!await matches(response,file))throw Error('模型校验失败')
   await cache.put(url,response.clone()).catch(()=>{})
   return response
  })().finally(()=>pending.delete(file))
  pending.set(file,promise)
 }
 return pending.get(file).then(response=>response.clone())
}
async function fillMeshes(port){
 let count=0
 const queue=meshFiles.slice()
 async function next(){
  while(queue.length){
   await model(queue.shift())
   port?.postMessage({progress:++count,total:meshFiles.length})
  }
 }
 // Keep bandwidth and peak memory available for the interactive view.
 await Promise.all([next(),next()])
 const stored=await (await caches.open(meshCache)).keys()
 if(meshFiles.some(file=>!stored.some(entry=>entry.url===asset(file))))throw Error('存储空间不足')
}
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(current)
 try{
  await cache.addAll(files.map(name=>new Request(asset(name),{cache:'reload'})))
  // Upgrading a previously cached site is atomic. A broken revision cannot
  // evict its working predecessor. Reuse unchanged content-addressed meshes.
  if(self.registration.active)await fillMeshes()
 }catch(error){await caches.delete(current);throw error}
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==current)await caches.delete(key)
 const cache=await caches.open(meshCache)
 const keep=new Set(meshFiles.map(asset))
 for(const req of await cache.keys())if(!keep.has(req.url))await cache.delete(req)
 await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET')return
 const url=new URL(event.request.url)
 url.hash=url.search=''
 const mesh=meshFiles.find(name=>asset(name)===url.href)
 if(mesh){event.respondWith(model(mesh).catch(()=>Response.error()));return}
 const file=url.href===self.registration.scope?'index.html':files.find(name=>asset(name)===url.href)
 if(file)event.respondWith((async()=>{
  const cache=await caches.open(current)
  const hit=await cache.match(asset(file))
  if(hit)return hit
  try{
   const response=await fetch(event.request)
   if(response.ok&&!response.redirected)await cache.put(asset(file),response.clone()).catch(()=>{})
   return response
  }catch{
   if(event.request.mode!=='navigate')return Response.error()
   return new Response('<meta charset="utf-8"><meta name="viewport" content="width=device-width"><h2>观络 · 离线资源不完整</h2><p>请联网后刷新，打开安装面板修复缓存。</p><a href="./">返回首页</a>',{headers:{'Content-Type':'text/html; charset=utf-8'},status:503})
  }
 })())
})
self.addEventListener('message',event=>{
 const [port]=event.ports
 if(!port||!['check','prepare','repair'].includes(event.data))return
 event.waitUntil((async()=>{
  try{
   const cache=await caches.open(current)
   const entries=await cache.keys()
   const missing=files.filter(f=>!entries.some(r=>r.url===asset(f)))
   if(missing.length){
    if(event.data!=='repair')return port.postMessage(false)
    await cache.addAll(missing.map(name=>new Request(asset(name),{cache:'reload'})))
   }
   if(event.data==='check'){
    const data=await caches.open(meshCache)
    for(const file of meshFiles){
     if(!await matches(await data.match(asset(file)),file))return port.postMessage('partial')
    }
   }else await fillMeshes(port)
   port.postMessage(true)
  }catch{port.postMessage(false)}
 })())
})
