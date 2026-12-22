import {serve} from '../tools/pwa-server.mjs'
import {chromium,devices} from './chrome.mjs'
import {once} from 'node:events'
import {readFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {allViews,deckHash} from '../src/deckLink.js'
const server=process.argv[2]?null:serve(new URL('../release/pwa/',import.meta.url),0)
if(server)await once(server,'listening')
const url=process.argv[2]||'http://127.0.0.1:'+server.address().port+'/'
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--mute-audio']})
try{
 const p=await browser.newPage({...devices['iPhone 13'],viewport:{width:320,height:640},deviceScaleFactor:1,serviceWorkers:'block'})
 p.setDefaultTimeout(22000)
 const errors=[],downloads=[],other=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('download',f=>downloads.push(f))
 let attempts=0,unblock,done
 const blocked=new Promise(resolve=>{unblock=resolve}),requested=new Promise(resolve=>{done=resolve})
 await p.route('**/*',async r=>{
   const u=new URL(r.request().url())
   if(/^https?:$/.test(u.protocol)&&u.origin!==new URL(url).origin){other.push(u.origin);return r.abort()}
   if(u.pathname.includes('mesh-wrist-')){
     attempts++
     if(attempts===1)return r.fulfill({body:'incomplete'})
     if(attempts===2){done();await blocked}
   }
   await r.continue()
 })
 const deck=allViews('#scene/1/study/wrist/R/54/1')
 const hash=deckHash(deck)
 await p.goto(url+hash)
 await p.waitForSelector('#groupPlay')
 assert.equal(attempts,0,'只接收不下载模型')
 await p.tap('#groupSender summary')
 await p.tap('#groupSheet')
 await p.waitForFunction(()=>document.getElementById('groupCopyStatus').textContent.includes('重试'))
 assert.equal(downloads.length,0)
 assert(await p.isEnabled('#groupSheet'))
 assert(await p.isEnabled('#groupMode'))
 await p.tap('#groupSheet')
 await Promise.race([requested,p.waitForFunction(()=>document.querySelector('#groupSheet')?.disabled===false)])
 assert.equal(attempts,2)
 assert(await p.isDisabled('#groupSheet'))
 await p.tap('#close')
 unblock()
 await p.waitForFunction(()=>document.getElementById('groupSheet')?.disabled===false)
 assert.equal(downloads.length,0,'关闭后不得自动保存')
 const second=deckHash({...deck,views:deck.views.slice().reverse()})
 await p.evaluate(h=>location.hash=h,second)
 await p.waitForFunction(h=>document.querySelector('#groupCode textarea').value===h,second)
 await p.context().setOffline(true)
 await p.tap('#groupSender summary')
 const pending=p.waitForEvent('download')
 await p.tap('#groupSheet')
 const page=await readFile(await (await pending).path(),'utf8')
 assert(page.includes(second))
 assert.equal(attempts,2,'重用本机资料')
 assert.equal(downloads.length,1)
 async function confirmSide(side,index){
   const name=side+'正中神经'
   await p.waitForFunction(({name,index})=>{
     const $=id=>document.getElementById(id)
     return $('studyLabel').innerText===name&&$('headline').textContent===name&&
       $('compareBack').innerText.startsWith(index+' / 3')&&$('compareBack').innerText.includes(name)
   },{name,index})
 }
 await p.tap('#groupPlay')
 await confirmSide('右',1)
 await p.tap('#compareNext')
 await confirmSide('左',2)
 await p.setViewportSize({width:640,height:320})
 await p.tap('#compareNext')
 await confirmSide('右',3)
 assert.deepEqual(other,[])
 assert.deepEqual(errors,[])
 console.log('手机模拟接收、损坏重试、取消、离线导出与横竖屏换侧通过')
}finally{server?.close();server?.closeAllConnections();await browser.close()}
