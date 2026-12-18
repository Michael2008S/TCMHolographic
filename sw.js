const files=["index.html","atlas.html","credits.txt","icon-192.png","icon-512.png","app.webmanifest","ga.html"], revision="a951b5d707edbe11cde4893ddef44afae3170d21e78e4ab96b28cc43b8750e1f"
const prefix='guanluo:'+self.registration.scope+':'
const current=prefix+revision
const asset=name=>new URL(name,self.registration.scope).href
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(current)
 await cache.addAll(files.map(name=>new Request(asset(name),{cache:'reload'})))
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==current)await caches.delete(key)
 await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
 const url=new URL(event.request.url)
 url.hash=url.search=''
 const file=url.href===self.registration.scope?'index.html':files.find(name=>asset(name)===url.href)
 if(file&&event.request.method==='GET')event.respondWith((async()=>{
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
 if(['check','repair'].includes(event.data))event.waitUntil((async()=>{
  const cache=await caches.open(current)
  const entries=await cache.keys()
  const missing=files.filter(f=>!entries.some(r=>r.url===asset(f)))
  if(missing.length&&event.data==='repair'){
   try{
    await cache.addAll(missing.map(name=>new Request(asset(name),{cache:'reload'})))
    return event.ports[0].postMessage(true)
   }catch{}
  }
  event.ports[0].postMessage(!missing.length)
 })())
})
