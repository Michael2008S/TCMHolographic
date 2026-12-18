const prefix='guanluo:'+self.registration.scope+':'
const current=prefix+revision
const asset=name=>new URL(name,self.registration.scope).href
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(current)
 try{
  await cache.addAll(files.map(name=>new Request(asset(name),{cache:'reload'})))
 }catch(error){
  await caches.delete(current)
  throw error
 }
 await self.skipWaiting()
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 const stale=(await caches.keys()).filter(key=>key.startsWith(prefix)&&key!==current)
 // Pre-auto-update pages have no controllerchange listener. Migrate only
 // existing app windows, never the GA bridge or other pages under this scope.
 let legacy=false
 for(const key of stale){
  const page=await caches.match(asset('index.html'),{cacheName:key})
  if(page&&(await page.text()).includes('新版已下载，关闭所有观络窗口再打开即可更新。')){
   legacy=true
   break
  }
 }
 const windows=legacy?await self.clients.matchAll({type:'window',includeUncontrolled:true}):[]
 await self.clients.claim()
 await Promise.allSettled(stale.map(key=>caches.delete(key)))
 for(const win of windows){
  const url=new URL(win.url)
  url.hash=url.search=''
  if([self.registration.scope,asset('index.html'),asset('atlas.html')].includes(url.href)){
   // A navigation fetch waits for activation. Never await it here.
   win.navigate(win.url).catch(()=>{})
  }
 }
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
 if(event.data==='activate')event.waitUntil(self.skipWaiting())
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
