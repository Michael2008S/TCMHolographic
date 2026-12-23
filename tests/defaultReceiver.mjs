import assert from 'node:assert/strict'
import jsQR from 'jsqr'
import {preview} from './preview.mjs'
import {publicAtlas} from '../src/shareLink.js'

const prefix='#scene/1/'
const cases=[
 ['shot/belongs/G78/R/500','route/LU/LU7/R'],
 ['shot/fork/LU.hands/R/840','shot/fork/LU/R/840'],
 ['shot/frame/cardiac.4.eject.solo/auto/500','study/cardiac/L/4/1~hold.eject'],
 ['shot/point/LU7/R/456','shot/point/LU7/R/456']
]
async function decode(p,selector){
 const [width,data]=await p.locator(selector).evaluate(async el=>{
   let c=el
   if(el.tagName==='IMG'){
     await el.decode()
     c=document.createElement('canvas')
     c.width=c.height=248
     c.getContext('2d').drawImage(el,783,1072,248,248,0,0,248,248)
   }
   return [c.width,Array.from(c.getContext('2d').getImageData(0,0,c.width,c.height).data)]
 })
 return jsQR(Uint8ClampedArray.from(data),width,width)?.data
}
for(const same of [false,true])await preview(async({p,tap,wait,shot})=>{
 for(const [source,old] of cases){
   const url=publicAtlas+prefix+source
   await p.evaluate(hash=>location.hash=hash,prefix+source)
   await p.waitForSelector('#projectSeek')
   await wait(740)
   await tap('#shareScene')
   assert.equal(await p.inputValue('#sceneURL'),url)
   assert.equal(await p.inputValue('#exactScene'),prefix+source)
   assert.equal(await p.inputValue('#shareReceiver'),'exact')
   assert.match(await p.innerText('#shareScope'),same?/本站版本/:/公开站记录/)
   assert.equal(await decode(p,'#shareQR'),url)
   if(source.includes('belongs')){
     await shot('default-receiver-'+Number(same))
     await tap('#makePoster')
     await p.waitForSelector('#posterView:visible')
     assert.equal(await decode(p,'#posterView'),url)
   }
   if(old!==source){
     await p.selectOption('#shareReceiver','v40')
     assert.equal(await p.inputValue('#sceneURL'),publicAtlas+prefix+old)
   }
   await tap('#closeShare')
   await tap('#projectStop')
 }
},same?{url:publicAtlas,offline:true,setup:p=>p.route(/^https?:/,r=>
 r.request().url()===publicAtlas?r.fulfill({path:'dist/index.html',contentType:'text/html'}):r.abort())}:{})
