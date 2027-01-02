const files=["index.html","seminar-2c355795a8a7a2c9.js","atlas.html","credits.txt","progress.html","review-progress.json","icon-192.png","icon-512.png","app.webmanifest","ga.html"], meshes={"mesh-abdomen-2f4b06814b220382.bin":"2f4b06814b220382c826e00618d2298655d2c16b071efa731fe2a3a1db26b1e1","mesh-body-20423fafb4ac1398.bin":"20423fafb4ac139871bd01c47aa27fb9a17c8b92858b482ba044aae409c36edd","mesh-cage-607d83bb8dab81b6.bin":"607d83bb8dab81b6c0d3138e7d41ed357363aec2dd986738993ccf27b7ad784c","mesh-chest-75096e145768a40a.bin":"75096e145768a40abe34e851218b78177eba515ecdd3d457584c45460e7f5336","mesh-core-e239d12db0b01e6c.bin":"e239d12db0b01e6c9e7f84660aa2c8124904fb5b63c8513e80161ab97a6cebfa","mesh-face-ef3a39770390824b.bin":"ef3a39770390824b618faa0c5b2f6213607c67ba87828b6fd854ddae69579804","mesh-field-f7f6f37484e7b49e.bin":"f7f6f37484e7b49e5f64a9dcdb9b3cc3f6dada84245e8e0f37c598fff38e97b7","mesh-foot-8256bf9f039656e0.bin":"8256bf9f039656e0273858e0a8be3d917845ce220ffa0abb32ac533899f34d48","mesh-hand-3759eeef3425e8bf.bin":"3759eeef3425e8bfe580f397bb1e7f29c3e3897a49dd7a853daee92e5ba63fc0","mesh-head-0cd1947096a12ddd.bin":"0cd1947096a12ddd52c7829b1d50f3bd1b520df1cdf3d97875e1f3600265b71c","mesh-lobes-9d040d2ea1c643d9.bin":"9d040d2ea1c643d9fb5540d2dbff3b97c6bd4381e9c6baf531dd70fc9f5d4365","mesh-reference-caccd97907fca9a7.bin":"caccd97907fca9a7d9b040d96db1e8cd1aa9861f2559d072146df74919ed0762","mesh-torso-79921e67e3513638.bin":"79921e67e35136380c81603898c56adb5160363b2200f9069cbe400b2f0526d3","mesh-wrist-182f164f1783eaa9.bin":"182f164f1783eaa98ff515b6ad7b806a28c3b541cf6e333e94cdae5e10c9f5b2"}, revision="8018503153bf8ad30955230fde8a7caff543799f4fac127a74bcf0aa054c1e01"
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
// Only clients that existed before takeover can be upgrade navigations.
// Never persist client IDs, URLs or the continuation signal in the cache.
const transfers=new Map()
const pageFile=url=>url===self.registration.scope||url===asset('index.html')?'index.html':
 url===asset('atlas.html')&&files.includes('atlas.html')?'atlas.html':null
function pageOf(href){
 const url=new URL(href)
 url.hash=url.search=''
 return pageFile(url.href)
}
let legacy=false
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const existing=await caches.has(current)
 const cache=await caches.open(current)
 try{
  await cache.addAll(files.map(name=>new Request(asset(name),{cache:'reload'})))
  // Upgrading a previously cached site is atomic. A broken revision cannot
  // evict its working predecessor. Reuse unchanged content-addressed meshes.
  if(self.registration.active)await fillMeshes()
 }catch(error){
  if(!existing)await caches.delete(current)
  throw error
 }
 if(self.registration.active&&!existing){
  // A waiting worker or a failed upgrade can leave another cache behind.
  // A legacy cache alone must not trigger a second navigation on newer pages.
  let previous=0,oldPanel=true,usesSignal=false
  for(const key of await caches.keys()){
   if(!key.startsWith(prefix)||key===current)continue
   const page=await caches.match(asset('index.html'),{cacheName:key})
   if(!page)continue
   const html=await page.text()
   previous++
   oldPanel&&=html.includes('新版已下载，关闭所有观络窗口再打开即可更新。')
   usesSignal||=html.includes('guanluo:upgrade-reload')
  }
  legacy=previous>0&&oldPanel
  const windows=await self.clients.matchAll({type:'window',includeUncontrolled:true})
  // Only pre-signal versions need a navigation header as a fallback.
  const tracking=!usesSignal&&windows.some(w=>w.url===asset('ga.html')&&w.frameType==='nested')
  for(const w of windows){
   const file=pageOf(w.url)
   if(file&&w.frameType!=='nested')transfers.set(w.id,{file,tracking,until:Date.now()+60000})
  }
 }
 await self.skipWaiting()
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 await self.clients.claim()
 const stale=(await caches.keys()).filter(key=>key.startsWith(prefix)&&key!==current)
 await Promise.allSettled(stale.map(key=>caches.delete(key)))
 // Only retire old resources once the replacement was fully verified.
 const cache=await caches.open(meshCache)
 const keep=new Set(meshFiles.map(asset))
 for(const req of await cache.keys())if(!keep.has(req.url))await cache.delete(req)
 for(const win of await self.clients.matchAll({type:'window'})){
  if(!transfers.has(win.id))continue
  // Legacy pages need navigation. The intermediate release already reloads
  // on controllerchange. Current pages listen only for this targeted message.
  if(legacy)win.navigate(win.url).catch(()=>{})
  else win.postMessage({type:'guanluo-update',revision})
 }
})()))
function navigationResponse(event,hit,file){
 if(event.request.mode!=='navigate')return hit
 const id=event.replacesClientId||event.clientId
 const before=transfers.get(id)
 transfers.delete(id)
 if(!before?.tracking||before.file!==file||Date.now()>before.until)return hit
 const headers=new Headers(hit.headers)
 headers.append('Server-Timing','guanluo_update')
 return new Response(hit.body,{headers,status:hit.status,statusText:hit.statusText})
}
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET')return
 const url=new URL(event.request.url)
 url.hash=url.search=''
 const mesh=meshFiles.find(name=>asset(name)===url.href)
 if(mesh){event.respondWith(model(mesh).catch(()=>Response.error()));return}
 if(url.href.startsWith(self.registration.scope)){
  const rel=url.href.slice(self.registration.scope.length)
  const audioMatch=/^tts-([0-9a-f]{16})\.mp3$/.exec(rel)
  if(audioMatch){
   const expectedSha16=audioMatch[1]
   event.respondWith((async()=>{
    const cacheName='guanluo-audio:'+self.registration.scope
    const matchesAudio=async resp=>{
     if(!resp?.ok||resp.redirected)return false
     const digest=await crypto.subtle.digest('SHA-256',await resp.clone().arrayBuffer())
     return Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join('').slice(0,16)===expectedSha16
    }
    const cache=await caches.open(cacheName)
    const hit=await cache.match(url.href)
    if(await matchesAudio(hit))return hit
    if(hit)await cache.delete(url.href)
    try{
     const response=await fetch(event.request)
     if(await matchesAudio(response))await cache.put(url.href,response.clone()).catch(()=>{})
     return response
    }catch{
     return Response.error()
    }
   })())
   return
  }
 }
 const file=url.href===self.registration.scope?'index.html':files.find(name=>asset(name)===url.href)
 if(file)event.respondWith((async()=>{
  const cache=await caches.open(current)
  const hit=await cache.match(asset(file))
  if(hit)return navigationResponse(event,hit,file)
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
 if(event.data==='activate'){event.waitUntil(self.skipWaiting());return}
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
