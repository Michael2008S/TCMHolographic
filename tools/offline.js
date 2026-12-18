const prefix='guanluo:'+self.registration.scope+':'
const current=prefix+revision
const asset=name=>new URL(name,self.registration.scope).href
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
 const url=new URL(event.request.url)
 url.hash=url.search=''
 const file=url.href===self.registration.scope?'index.html':files.find(name=>asset(name)===url.href)
 if(file&&event.request.method==='GET')event.respondWith((async()=>{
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
