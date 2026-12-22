import {serve} from '../tools/pwa-server.mjs'
import {chromium,devices} from './chrome.mjs'
import {once} from 'node:events'
import assert from 'node:assert/strict'

const local=process.argv[2]?null:serve(new URL('../release/pwa/',import.meta.url),0)
if(local)await once(local,'listening')
const url=process.argv[2]||'http://127.0.0.1:'+local.address().port+'/'
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--mute-audio']})
let resume
try{
 const p=await browser.newPage({...devices['iPhone 13'],viewport:{width:375,height:715},deviceScaleFactor:1,serviceWorkers:'block'})
 p.setDefaultTimeout(18000)
 const errors=[],requests=[]
 p.on('pageerror',e=>errors.push(e.message))
 const blocked=new Promise(resolve=>{resume=resolve})
 let feet=0
 await p.route('**/*',async route=>{
   const u=new URL(route.request().url())
   if(/^https?:$/.test(u.protocol)&&u.origin!==new URL(url).origin)return route.abort()
   if(u.pathname.includes('mesh-')){
     const id=u.pathname.split('mesh-')[1].split('-')[0]
     requests.push(id)
     if(id==='foot'){
       feet++
       if(feet===1)return route.fulfill({body:'damaged'})
       if(feet===2)await blocked
     }
   }
   return route.continue()
 })
 await p.goto(url)
 await p.waitForSelector('#loading',{state:'hidden'})
 await p.tap('#localeSwitch');await p.tap('[data-locale="zh-Hant"]')
 await p.evaluate(()=>location.hash='#scene/1/study/wrist/R/0/0')
 await p.tap('#fieldOpen')
 await p.waitForSelector('#fieldCanvas')
 assert(!requests.includes('foot'))
 const open='#boneCheck > summary'
 await p.tap(open)
 await p.waitForSelector('#boneShow:enabled')
 assert.match(await p.innerText('#boneScore'),/塊參照/)
 await p.selectOption('#boneGroup','feet/R')
 await p.waitForSelector('#boneRetry:visible')
 assert((await p.isDisabled('#boneShow'))&&!await p.isVisible('#bonePreview canvas'))
 assert.equal(feet,1)
 const pending=p.waitForRequest(r=>r.url().includes('mesh-foot-'))
 await p.tap('#boneRetry');await pending
 await p.selectOption('#boneGroup','hands/R')
 await p.waitForSelector('#boneShow:enabled')
 await p.selectOption('#boneItem','2')
 const name=await p.innerText('#boneTitle')
 assert.match(name,/右三角骨/)
 const done=p.waitForResponse(r=>r.url().includes('mesh-foot-'))
 resume();await done;await p.waitForTimeout(500)
 assert.equal(await p.innerText('#boneTitle'),name)
 assert.equal(await p.inputValue('#boneGroup'),'hands/R')
 await p.context().setOffline(true)
 await p.selectOption('#boneGroup','feet/R')
 await p.waitForSelector('#boneShow:enabled')
 assert.match(await p.innerText('#boneTitle'),/右距骨/)
 assert.equal(feet,2)
 assert.deepEqual(errors,[])
 await p.tap('#boneClose');await p.tap('#close')
 console.log('手足配准按需载入，繁体、损坏重试、异步换组和离线重开通过')
}finally{
 resume?.()
 await browser.close()
 local?.close()
}
