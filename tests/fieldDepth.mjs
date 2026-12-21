import {preview} from './preview.mjs'
import assert from 'node:assert/strict'

for(const phone of [true,false])await preview(async({p,tap,shot,wait})=>{
 await p.evaluate(()=>location.hash='#scene/1/study/wrist/L/0/0')
 await tap('#fieldOpen')
 await p.waitForSelector('#fieldCanvas')
 await tap('#fieldPin')
 await tap('#fieldOther')
 assert.match(await p.innerText('#fieldPair'),/已固定/)
 assert.match(await p.innerText('#fieldName'),/^右/)
 await tap('#fieldPin')
 await tap('#fieldDepth summary')
 async function check(which,dir,side){
   await p.waitForFunction(s=>document.querySelector('#fieldDepth:not([aria-busy]) #depthTitle')?.innerText.includes(s)&&document.querySelector('#depthFaces').innerText.includes('ZA-'),dir)
   const title=await p.innerText('#depthTitle')
   const names=which==='hip'?['坐骨神经','梨状肌']:['正中神经','月骨']
   for(const n of names)assert(title.includes(side+n),title)
   assert.equal((await p.innerText('#depthFaces')).match(/ZA-\d+/g).length,2)
   assert.match(await p.innerText('#depthReport'),/重叠采样点 [1-9]/)
   assert(await p.isVisible('#fieldRay'))
   const metrics=await p.evaluate(()=>{
     const box=id=>document.getElementById(id).getBoundingClientRect()
     const r=box('fieldRay'),c=box('fieldCanvas')
     return {inside:r.left+r.width/2>c.left&&r.right-r.width/2<c.right&&r.top+r.height/2>c.top&&r.bottom-r.height/2<c.bottom,
       sizes:['#dialog','.fieldMenu','#fieldDepth'].map(s=>{const d=document.querySelector(s);return [s,d.scrollWidth,d.clientWidth]})}
   })
   assert(metrics.inside&&metrics.sizes.every(([,scroll,width])=>scroll<=width+1),JSON.stringify(metrics))
 }
 await tap('#nearWrist')
 await check('wrist','正面','右')
 await tap('#depthPick')
 await shot('depth-wrist-'+phone)
 await tap('#nearTurn')
 await check('wrist','背面','右')
 await tap('#nearSwap')
 await check('wrist','背面','左')
 await tap('#nearHip')
 await check('hip','背面','左')
 await tap('#nearSwap')
 await check('hip','背面','右')
 await tap('#depthPick')
 await shot('depth-hip-'+phone)
 await tap('#nearTurn')
 await check('hip','正面','右')
 await tap('#fieldPin')
 await p.waitForFunction(()=>document.querySelector('#depthReport').innerText.includes('先选'))
 assert(await p.isHidden('#fieldRay'))
 assert(await p.isHidden('#depthPick'))
 await tap('#nearWrist')
 await check('wrist','正面','右')
 if(phone){
   await p.setViewportSize({width:702,height:360});await wait(450)
   await check('wrist','正面','右')
 }
 await tap('#fieldDepth summary')
 await p.locator('#fieldRay').waitFor({state:'hidden'})
 await tap('#close')
},{phone,viewport:phone?{width:320,height:640}:{width:1330,height:820}})
