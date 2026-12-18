const files=["index.html","atlas.html","credits.txt","icon-192.png","icon-512.png","app.webmanifest"], revision="486a7e7eab8a9b8b46a95ab92b540365e52f40c51b678815625bc1791320d4a6"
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
  return await cache.match(asset(file))||fetch(event.request)
 })())
})
self.addEventListener('message',event=>{
 if(event.data==='check')event.waitUntil((async()=>{
  const cache=await caches.open(current)
  const entries=await cache.keys()
  event.ports[0].postMessage(files.every(f=>entries.some(r=>r.url===asset(f))))
 })())
})
