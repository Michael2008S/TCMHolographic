import {execFileSync,spawnSync} from 'node:child_process'
import {serve} from '../tools/pwa-server.mjs'
import {chromium} from './chrome.mjs'
import {once} from 'node:events'
import assert from 'node:assert/strict'
import {mkdir,mkdtemp,readdir,rm} from 'node:fs/promises'
const root=new URL('../release/pwa/',import.meta.url)
const expected=(await readdir(root)).filter(name=>/^mesh-[a-z]+-[0-9a-f]{16}\.bin$/.test(name)).map(name=>'/'+name).sort()
assert.deepEqual(expected.map(f=>f.split('-')[1]).sort(),['abdomen','body','cage','chest','core','face','field','foot','hand','head','lobes','reference','torso','wrist'])
if(process.platform==='darwin'&&spawnSync('/usr/bin/ruby',['-rwebrick','-e','exit']).status===0){
 const log=execFileSync('/bin/zsh',['tools/start-pwa.command','--check-ruby'],{timeout:45000,encoding:'utf8'})
 assert(log.includes((expected.length+7)+' 个文件，'+expected.length+' 个模型块'),log)
 console.log(log.trim())
}
const server=serve(root,0)
await once(server,'listening')
const chunks=[]
server.on('request',req=>{if(req.url.startsWith('/mesh-'))chunks.push(req.url)})
const url='http://127.0.0.1:'+server.address().port+'/'
await mkdir('.work/next',{recursive:true})
const profile=await mkdtemp('.work/pwa-')
const launch=()=>chromium.launchPersistentContext(profile,{channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--disable-background-networking']})
let context,firstBuild
// The help paragraph also says “离线就绪” while chunks are still downloading.
async function waitForCache(page){
 await page.locator('#cacheState').filter({hasText:/^离线就绪 ·/}).waitFor({timeout:15000})
 await page.waitForFunction(()=>!!navigator.serviceWorker.controller)
}
try{
 for(const offline of [false,true]){
  context=await launch()
  if(offline)await context.setOffline(true)
  const page=context.pages()[0]
  const errors=[]
  page.on('pageerror',e=>{console.log(e.message.slice(0,200));errors.push(e.message)})
  const response=await page.goto(url)
  assert.equal(response?.status(),200,offline?'离线重启应返回缓存页面':'首次加载应返回安装页面')
  if(offline)assert(response.fromServiceWorker())
  // A busy first render can delay DOM reads even after the load event.
  // Use the actual startup signal. waitForCache checks the visible dialog.
  await page.waitForSelector('#loading[hidden]',{state:'attached'})
  if(!offline)assert.deepEqual(chunks.map(f=>f.split('-')[1]).sort(),['body','chest'])
  await page.click('#installAtlas',{timeout:10000})
  await waitForCache(page)
  await page.click('#closeInstall')
  if(!offline){
   assert.deepEqual([...chunks].sort(),expected,'首次缓存逐块下载且不重复请求首屏资源')
   for(const part of ['hand','wrist','lobes','field','cage','core']){
    const target=expected.find(name=>name.startsWith('/mesh-'+part+'-'))
    const before=chunks.length
    await page.evaluate(async path=>{
     const cache=await caches.open('guanluo-mesh:'+new URL('./',location.href).href)
     if(!await cache.match(path))throw Error('缺少缓存 '+path)
     await cache.put(path,new Response('damaged'))
    },target)
    await page.click('#installAtlas')
    await waitForCache(page)
    await page.click('#closeInstall')
    assert.deepEqual(chunks.slice(before),[target],'只应重取已损坏的文件 '+target)
   }
  }
  const version=await page.getAttribute('meta[name=guanluo-build]','content')
  assert.equal(await page.evaluate(async()=> (await (await fetch('./review-progress.json')).json()).build),version)
  assert(await page.evaluate(()=>!!document.querySelector('#atlas').getContext('webgl2')))
  if(!offline)firstBuild=version
  else{
   assert(firstBuild)
   assert.equal(version,firstBuild)
   assert.equal(await page.evaluate(()=>navigator.onLine),false)
   await page.screenshot({path:'.work/next/pwa-offline.png'})
  }
  await page.click('#pins [data-region=hand]')
  await page.waitForSelector('.atlasTabs')
  await page.waitForSelector('#meshStatus',{state:'hidden'})
  if(offline){
   await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))))
   await page.screenshot({path:'.work/next/pwa-hand.png'})
   console.log('离线构建与首次一致，WebGL 2 和手部模型已就绪',version)
  }
  await page.click('#plateBtn')
  await page.waitForSelector('[data-part]')
  for(const [key,name] of [['ankle/R/1/1','右跟骨'],['wrist/R/54/1','右正中神经'],['pulmonary/L/25/0','左肺上叶']]){
   await page.evaluate(key=>location.hash='#scene/1/study/'+key,key)
   await page.waitForFunction(name=>document.querySelector('#studyLabel')?.innerText===name,name)
   await page.waitForSelector('#studyLabel')
   await page.waitForSelector('#meshStatus',{state:'hidden'})
   assert.equal(await page.innerText('#headline'),name)
  }
  await page.click('[data-respire="2.4"]')
  await page.waitForFunction(()=>document.querySelector('#airPhase')?.innerText==='吸气末')
  await page.click('#fieldOpen')
  await page.waitForSelector('#fieldCanvas')
  await page.fill('#fieldQuery','左坐骨神经')
  assert.equal(await page.innerText('#fieldName'),'左坐骨神经')
  await page.click('#close')
  await page.click('#journeys')
  await page.click('[data-journey=inside]')
  await page.waitForSelector('#tubePlay')
  await page.click('[data-tube=aorta]')
  await page.waitForFunction(()=>document.querySelector('#tubeNow strong')?.textContent.includes('升主动脉'))
  assert(await page.isVisible('#saveTube'))
  await page.click('#leaveInside')
  if(!offline){
   const cdp=await context.newCDPSession(page)
   const {installabilityErrors:errors}=await cdp.send('Page.getInstallabilityErrors')
   console.log('Chrome 安装检查',errors)
   assert.deepEqual(errors,[])
  }
  assert.deepEqual(errors,[])
  console.log(offline?'关闭服务并断网，重启 Chrome 后复核进度、右跟骨、手部、腕部神经、肺叶、呼吸定格、分层与内部漫游通过':'首次缓存、六类分块独立修复与安装引导通过')
  await context.close()
  if(!offline){server.close();server.closeAllConnections()}
 }
}finally{server.close();await context?.close();await rm(profile,{recursive:true,force:true})}
