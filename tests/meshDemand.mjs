import {serve} from '../tools/pwa-server.mjs'
import {chromium} from 'playwright'
import {once} from 'node:events'
import {stat} from 'node:fs/promises'
import assert from 'node:assert/strict'
const server=serve(new URL('../release/pwa/',import.meta.url),0)
await once(server,'listening')
const url='http://127.0.0.1:'+server.address().port+'/'
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--mute-audio']})
try{
 const p=await browser.newPage({serviceWorkers:'block'})
 p.setDefaultTimeout(16000)
 const requests=[],errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 let fail=true,release
 const delayed=new Promise(resolve=>{release=resolve})
 await p.route('**/mesh-*.bin',async route=>{
  const name=new URL(route.request().url()).pathname.slice(1)
  requests.push(name)
  if(name.startsWith('mesh-hand-'))await delayed
  if(name.startsWith('mesh-foot-')&&fail){fail=false;return route.fulfill({body:'corrupt model'})}
  await route.continue()
 })
 await p.goto(url)
 await p.waitForSelector('#loading',{state:'hidden'})
 assert.deepEqual(requests.map(r=>r.split('-')[1]).sort(),['body','chest'])
 let size=0
 for(const name of ['index.html',...requests])size+=(await stat('release/pwa/'+name)).size
 console.log('首屏文件合计',size,'字节，未下载四肢和头面')
 const withinBudget=size<5*1024*1024
 await p.click('#pins [data-region=hand]')
 await p.waitForSelector('#meshStatus')
 await p.click('[data-study=wrist]')
 assert.equal(await p.innerText('#headline'),'左手舟骨')
 assert(await p.isHidden('#studyLabel'))
 await p.click('#home')
 await p.click('#pins [data-region=foot]')
 await p.waitForSelector('#meshStatus button')
 await p.click('#meshStatus button')
 await p.waitForSelector('#meshStatus',{state:'hidden'})
 await p.waitForTimeout(800)
 const caption=await p.innerText('#headline')
 assert.match(caption,/足部/)
 const zoom=await p.innerText('#scale')
 release()
 await p.waitForTimeout(1000)
 assert.equal(await p.innerText('#headline'),caption)
 assert.equal(await p.innerText('#scale'),zoom)
 await p.click('#home')
 await p.click('#pins [data-region=hand]')
 await p.click('#plateBtn')
 await p.waitForSelector('#meshStatus',{state:'hidden'})
 assert((await p.locator('[data-part]').count())>0)
 await p.click('#plateBtn')
 await p.click('[data-study=wrist]')
 await p.waitForSelector('#studyLabel')
 assert.equal(await p.innerText('#studyLabel'),'左手舟骨')
 assert.equal(requests.filter(name=>name.includes('-foot-')).length,2)
 assert.equal(requests.filter(name=>name.includes('-hand-')).length,1)
 assert.equal(requests.filter(name=>name.startsWith('mesh-wrist-')).length,1)
 assert(!requests.some(name=>name.startsWith('mesh-reference-')))
 await p.evaluate(()=>location.hash='#scene/1/route/LU/LU7/R')
 await p.waitForFunction(()=>document.querySelector('#content')?.textContent.includes('右侧'))
 await p.waitForSelector('#meshStatus',{state:'hidden'})
 assert.equal(requests.filter(name=>name.startsWith('mesh-reference-')).length,1)
 await p.evaluate(()=>location.hash='#scene/1/parts/spine,vessels,digestive/-/L/-')
 await p.waitForSelector('.atlasTabs')
 await p.waitForSelector('#meshStatus',{state:'hidden'})
 assert.equal(requests.filter(name=>name.startsWith('mesh-reference-')).length,1)
 assert(!requests.some(name=>name.startsWith('mesh-lobes-')))
 await p.evaluate(()=>location.hash='#scene/1/study/pulmonary/L/24/0')
 await p.waitForFunction(()=>document.querySelector('#studyLabel')?.innerText==='右肺下叶')
 assert.equal(requests.filter(name=>name.startsWith('mesh-lobes-')).length,1)
 await p.click('[data-lobe="25"]')
 await p.waitForFunction(()=>document.querySelector('#studyLabel')?.innerText==='左肺上叶')
 assert.equal(requests.filter(name=>name.startsWith('mesh-lobes-')).length,1)
 assert.deepEqual(errors,[])
 console.log('延迟返回、损坏拒绝、重试、复用、参照图层及拆解通过')
 assert(withinBudget,'首屏须小于 5 MiB，实际 '+size+' 字节')
}finally{server.close();server.closeAllConnections();await browser.close()}
