// Start with a controlled page and an already waiting legacy release.
import {createHash} from 'node:crypto'
import {chromium} from 'playwright'
import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {once} from 'node:events'
import assert from 'node:assert/strict'
const worker=await readFile('tools/offline.js','utf8')
const panel=await readFile('src/install.html','utf8')
const legacy=`
self.oninstall=e=>e.waitUntil(caches.open('guanluo:'+self.registration.scope+':'+revision).then(c=>c.addAll(files)))
self.onactivate=e=>e.waitUntil(self.clients.claim())
self.onfetch=e=>e.respondWith(caches.open('guanluo:'+self.registration.scope+':'+revision).then(c=>c.match(e.request)).then(r=>r||fetch(e.request)))
`
let version=1
const payload='verified mesh'
const digest=createHash('sha256').update(payload).digest('hex')
const mesh='mesh-body-'+digest.slice(0,16)+'.bin'
const requests=[]
const files=['index.html','atlas.html','model.bin']
const server=createServer((req,res)=>{
 const name=req.url.split('?')[0].slice(1)
 res.setHeader('Cache-Control','no-store')
 if(name==='sw.js'){
  res.setHeader('Content-Type','text/javascript')
  return res.end('const files='+JSON.stringify(files)+',meshes='+JSON.stringify({[mesh]:digest})+',revision="'+version+'"\n'+(version<3?legacy:worker))
 }
 if(name===mesh){
  requests.push(version)
  return res.end(version===4?'broken mesh':payload)
 }
 if(name==='model.bin'){
  if(version===3)res.statusCode=503
  return res.end('model')
 }
 res.setHeader('Content-Type','text/html; charset=utf-8')
 res.end('<title>v'+version+'</title><button id="installAtlas"></button>'+(version<3?
  '新版已下载，关闭所有观络窗口再打开即可更新。<script>navigator.serviceWorker.register("./sw.js")</script>':panel))
}).listen(0,'127.0.0.1')
await once(server,'listening')
const base='http://127.0.0.1:'+server.address().port+'/'
let browser
try{
 browser=await chromium.launch({channel:'chrome'})
 const context=await browser.newContext()
 const pages=await Promise.all([context.newPage(),context.newPage()])
 const [home,atlas]=pages
 const count=[0,0]
 pages.forEach((page,i)=>page.on('framenavigated',frame=>{if(frame===page.mainFrame())count[i]++}))
 await home.goto(base+'index.html')
 await home.waitForFunction(()=>!!navigator.serviceWorker.controller)
 await home.evaluate(async()=>{localStorage.setItem('favorite','saved');await caches.open('guanluo:other:1')})
 await atlas.goto(base+'atlas.html#hand')
 const upgrade=async n=>{
  version=n
  return home.evaluate(async()=>{
   const reg=await navigator.serviceWorker.ready
   const complete=new Promise(resolve=>reg.addEventListener('updatefound',()=>{
    const w=reg.installing
    w.addEventListener('statechange',()=>{if(['installed','redundant'].includes(w.state))resolve(w.state)})
   },{once:true}))
   await reg.update()
   return complete
  })
 }
 await upgrade(2)
 await home.waitForFunction(async()=>!!(await navigator.serviceWorker.ready).waiting)
 assert.equal(await upgrade(3),'redundant')
 await home.waitForFunction(async()=>!(await navigator.serviceWorker.ready).installing)
 assert.equal(await home.title(),'v1')
 assert(await home.evaluate(()=>caches.has('guanluo:'+location.origin+'/:1')))
 const switched=async n=>{
  await Promise.all(pages.map(page=>page.waitForFunction(n=>document.title==='v'+n,n,{timeout:12000})))
  assert.equal(await atlas.evaluate(()=>location.hash),'#hand')
  assert.equal(await home.evaluate(()=>localStorage.favorite),'saved')
  const keys=await home.evaluate(()=>caches.keys())
  assert.deepEqual(keys.sort(),['guanluo:other:1','guanluo:'+base+':'+n,'guanluo-mesh:'+base].sort())
 }
 assert.equal(await upgrade(4),'redundant')
 await home.waitForFunction(async()=>!(await navigator.serviceWorker.ready).installing)
 assert.equal(await home.title(),'v1')
 assert(await home.evaluate(()=>caches.has('guanluo:'+location.origin+'/:1')))
 assert.deepEqual(requests,[4])
 await upgrade(5)
 await switched(5)
 await home.waitForFunction(()=>document.querySelector('#cacheState')?.textContent.includes('离线就绪'),null,{timeout:6000})
 version=6
 await home.evaluate(()=>dispatchEvent(new Event('online')))
 await switched(6)
 assert.deepEqual(requests,[4,5],'完整模型应被下一版复用')
 assert.deepEqual(count,[3,3])
 await context.setOffline(true)
 assert((await atlas.reload()).fromServiceWorker())
 assert.equal(await atlas.title(),'v6')
 assert.equal(await atlas.evaluate(async path=>(await fetch(path)).text(),mesh),payload)
 console.log('PASS 旧版等待、页面缺失或模型损坏回退、模型复用、双窗口升级、恢复联网、单次刷新、本地记录与离线刷新')
}finally{
 await browser?.close()
 server.close()
 server.closeAllConnections()
}
