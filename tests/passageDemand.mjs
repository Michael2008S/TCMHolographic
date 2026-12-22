import {serve} from '../tools/pwa-server.mjs'
import {chromium,devices} from './chrome.mjs'
import {once} from 'node:events'
import assert from 'node:assert/strict'

const server=process.argv[2]?null:serve(new URL('../release/pwa/',import.meta.url),0)
if(server)await once(server,'listening')
const url=process.argv[2]||'http://127.0.0.1:'+server.address().port+'/'
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--mute-audio']})
let resume
try{
 const p=await browser.newPage({...devices['iPhone 13'],viewport:{width:360,height:640},deviceScaleFactor:1,serviceWorkers:'block'})
 p.setDefaultTimeout(18000)
 const errors=[],requests=[]
 p.on('pageerror',e=>errors.push(e.message))
 const blocked=new Promise(resolve=>{resume=resolve})
 let ribs=0
 await p.route('**/*',async route=>{
   const u=new URL(route.request().url())
   if(/^https?:$/.test(u.protocol)&&u.origin!==new URL(url).origin)return route.abort()
   if(u.pathname.includes('mesh-')){
     const id=u.pathname.split('mesh-')[1].split('-')[0]
     requests.push(id)
     if(id==='cage'){
       ribs++
       if(ribs===1)return route.fulfill({body:'damaged'})
       if(ribs===2)await blocked
     }
   }
   return route.continue()
 })
 await p.goto(url)
 await p.waitForSelector('#loading',{state:'hidden'})
 assert.deepEqual([...requests].sort(),['body','chest'])
 await p.tap('#journeys')
 await p.tap('[data-journey=inside]')
 await p.waitForSelector('#retryTube')
 assert.match(await p.innerText('#tubeStatus'),/左支气管.*未载入/)
 assert(await p.isHidden('#saveTube'))
 assert(await p.isHidden('#tubeControl'))
 const cageDone=p.waitForResponse(r=>r.url().includes('mesh-cage-'))
 await p.tap('#retryTube')
 await p.tap('[data-tube=right]')
 await p.waitForSelector('[data-tube=right][aria-pressed=true]')
 assert.match(await p.innerText('#tubeStatus'),/右支气管/)
 const coreDone=p.waitForResponse(r=>r.url().includes('mesh-core-'))
 await p.tap('[data-tube=aorta]')
 await coreDone
 assert.match(await p.innerText('#tubeStatus'),/主动脉/)
 await p.tap('#leaveInside')
 await p.waitForSelector('#passage',{state:'hidden'})
 resume()
 await (await cageDone).finished()
 const jump=h=>p.evaluate(hash=>location.hash='#scene/1/'+hash,h)
 await jump('study/cage/L/0/0~hold.inhale')
 await p.waitForFunction(()=>document.querySelector('#studyLabel')?.innerText==='胸骨柄')
 assert(!await p.isVisible('#passage'),'已退出时不能重新打开漫游')
 await p.context().setOffline(true)
 await jump('tube/aorta/721/1')
 await p.waitForSelector('#passage[open]:not([data-loading]) #tubePlay')
 assert.equal(await p.inputValue('#tubeTime'),'721')
 assert.equal(await p.getAttribute('#tubePlay','aria-pressed'),'false')
 assert.equal(await p.getAttribute('#tubeMap','aria-pressed'),'true')
 assert.match(await p.innerText('#tubeNow'),/腹主动脉段/)
 await p.tap('#leaveInside')
 await jump('tube/left/662/0')
 await p.waitForSelector('#passage[open] [data-tube=left][aria-pressed=true]')
 await p.tap('[data-tube=right]')
 assert.equal(await p.inputValue('#tubeTime'),'662')
 assert.equal(await p.getAttribute('#tubeMap','aria-pressed'),'false')
 assert.equal(await p.getAttribute('#tubePlay','aria-pressed'),'false')
 assert.match(await p.innerText('#tubeNow'),/右主支气管/)
 assert.deepEqual(requests.filter(id=>['cage','core'].includes(id)),['cage','cage','core'])
 assert.deepEqual(errors,[])
 console.log('按需漫游参照、损坏重试、途中换路、退出、断网恢复与换侧进度通过')
}finally{resume?.();server?.close();server?.closeAllConnections();await browser.close()}
