import {serve} from '../tools/pwa-server.mjs'
import {chromium} from 'playwright'
import {once} from 'node:events'
import assert from 'node:assert/strict'
import {mkdir,mkdtemp,rm} from 'node:fs/promises'
const server=serve(new URL('../release/pwa/',import.meta.url),0)
await once(server,'listening')
const chunks=[]
server.on('request',req=>{if(req.url.startsWith('/mesh-'))chunks.push(req.url)})
const url='http://127.0.0.1:'+server.address().port+'/'
await mkdir('.work',{recursive:true})
const profile=await mkdtemp('.work/pwa-')
const launch=()=>chromium.launchPersistentContext(profile,{channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--disable-background-networking']})
let context
try{
 for(const offline of [false,true]){
  context=await launch()
  if(offline)await context.setOffline(true)
  const page=context.pages()[0]
  const errors=[]
  page.on('pageerror',e=>{console.log(e.message.slice(0,200));errors.push(e.message)})
  const response=await page.goto(url)
  console.log('loaded',offline,response.status(),await page.locator('#cacheState').textContent({timeout:2000}))
  if(offline)assert(response.fromServiceWorker())
  await page.waitForSelector('#loading',{state:'hidden'})
  if(!offline)assert.deepEqual(chunks.map(f=>f.split('-')[1]).sort(),['body','chest'])
  await page.click('#installAtlas',{timeout:10000})
  await page.getByText(/离线就绪 ·/).waitFor({timeout:15000})
  await page.click('#closeInstall')
  if(!offline){
   assert.deepEqual(chunks.map(f=>f.split('-')[1]).sort(),['abdomen','body','chest','face','foot','hand','head','reference','torso'],'首次缓存逐块下载且不重复请求首屏资源')
   const tampered=await page.evaluate(async()=>{
    const cache=await caches.open('guanluo-mesh:'+new URL('./',location.href).href)
    const target=(await cache.keys()).find(r=>r.url.includes('mesh-hand-'))
    await cache.put(target,new Response('damaged'))
    return new URL(target.url).pathname
   })
   await page.click('#installAtlas')
   await page.getByText(/离线就绪 ·/).waitFor()
   await page.click('#closeInstall')
   assert.equal(chunks.length,10)
   assert.equal(chunks.at(-1),tampered,'只应重取已损坏的文件')
  }
  await page.click('#pins [data-region=hand]')
  await page.waitForSelector('.atlasTabs')
  await page.waitForSelector('#meshStatus',{state:'hidden'})
  await page.click('#plateBtn')
  await page.waitForSelector('[data-part]')
  if(!offline){
   const cdp=await context.newCDPSession(page)
   const {installabilityErrors:errors}=await cdp.send('Page.getInstallabilityErrors')
   console.log('Chrome 安装检查',errors)
   assert.deepEqual(errors,[])
  }
  assert.deepEqual(errors,[])
  console.log(offline?'关闭服务并断网，重启 Chrome 后三维手部探索通过':'首次缓存与安装引导通过')
  await context.close()
  if(!offline){server.close();server.closeAllConnections()}
 }
}finally{server.close();await context?.close();await rm(profile,{recursive:true,force:true})}
