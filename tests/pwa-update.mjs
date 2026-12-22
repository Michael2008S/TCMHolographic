// Start with a controlled page and an already waiting legacy release.
import {build} from 'esbuild'
import {createHash} from 'node:crypto'
import {chromium} from './chrome.mjs'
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
let version=1,analytics=''
const payload='verified mesh'
const digest=createHash('sha256').update(payload).digest('hex')
const mesh='mesh-body-'+digest.slice(0,16)+'.bin'
const requests=[]
const files=['ga.html','index.html','atlas.html','model.bin']
const server=createServer((req,res)=>{
 const name=req.url.split('?')[0].slice(1)
 res.setHeader('Cache-Control','no-store')
 if(name==='ga.html'){res.setHeader('Content-Type','text/html');return res.end('<body></body>')}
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
  '新版已下载，关闭所有观络窗口再打开即可更新。<script>navigator.serviceWorker.register("./sw.js")</script>':panel+analytics))
}).listen(0,'127.0.0.1')
await once(server,'listening')
const base='http://127.0.0.1:'+server.address().port+'/'
const config={id:'G-TEST12345',version:'test',bases:[base],deployment:'self_hosted'}
const result=await build({entryPoints:['src/siteAnalytics.js'],define:{GUANLUO_STATS:JSON.stringify(config)},
 bundle:true,write:false,format:'iife'})
analytics='<script>'+result.outputFiles[0].text+'</script>'
let browser
try{
 browser=await chromium.launch({channel:'chrome'})
 const context=await browser.newContext()
 await context.route('**/*',route=>{
  if(route.request().url().startsWith(base))return route.continue()
  if(route.request().url().startsWith('https://www.googletagmanager.com/gtag/js'))return route.fulfill({
   contentType:'application/javascript',body:'window.ready=true'})
  return route.abort()
 })
 const events=async page=>{
  await page.waitForFunction(()=>document.querySelector('iframe')?.contentWindow.ready,null,{timeout:5000})
  return page.evaluate(()=>document.querySelector('iframe').contentWindow.dataLayer.filter(x=>x[0]==='event').map(x=>x[1]))
 }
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
 assert.deepEqual(await events(home),['page_view','home_view'])
 assert.deepEqual(await events(atlas),['page_view','atlas_enter'])
 version=6
 await home.evaluate(()=>dispatchEvent(new Event('online')))
 await switched(6)
 assert.deepEqual(requests,[4,5],'完整模型应被下一版复用')
 assert.deepEqual(await events(home),[])
 assert.deepEqual(await events(atlas),[])
 await home.evaluate(()=>window.dispatchEvent(new Event('guanluo:demo_start')))
 assert.deepEqual(await events(home),['demo_start'])
 assert.deepEqual(count,[3,3])
 await home.reload()
 assert.deepEqual(await events(home),['page_view','home_view'])
 const another=await context.newPage()
 await another.goto(base+'index.html')
 assert.deepEqual(await events(another),['page_view','home_view'])
 await another.close()
 await context.setOffline(true)
 assert((await atlas.reload()).fromServiceWorker())
 assert.equal(await atlas.title(),'v6')
 assert.equal(await atlas.evaluate(async path=>(await fetch(path)).text(),mesh),payload)
 console.log('PASS 旧版等待、页面缺失或模型损坏回退、模型复用、双窗口升级、恢复联网、单次刷新、访问续接与主动刷新计数、本地记录与离线刷新')
}finally{
 await browser?.close()
 server.close()
 server.closeAllConnections()
}
