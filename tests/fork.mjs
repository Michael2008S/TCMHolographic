import {preview} from './preview.mjs'
import assert from 'node:assert/strict'
import {comparePixels} from './pixels.mjs'
for(const phone of [true,false])await preview(async({p,ask,tap,wait,shot})=>{
 await tap('#openPocket');await ask('一条肺经，为何画到两指？')
 assert.match(await p.innerText('.pocketReply'),/拇指.*腕后.*食指/)
 assert.equal(await p.locator('.relationLine').count(),3)
 await tap('#playPlan');await tap('#projectNext');await tap('#projectPause')
 assert.match(await p.innerText('#projectTitle'),/拇指与食指/)
 await wait(810)
 const frame=async value=>{
   await p.locator('#projectSeek').fill(String(value))
   await wait(240)
   await shot('dual'+value+Number(phone))
   return p.locator('#atlas').screenshot()
 }
 await frame(380)
 const a=await frame(560),b=await frame(810)
 const diff=await comparePixels(p,a,b)
 assert(diff.changed>50&&diff.peak>40,JSON.stringify(diff))
 assert.match(await p.innerText('#projectLine'),/青色虚线/)
 await tap('#saveScene')
 await p.reload()
 await p.waitForSelector('#loading',{state:'hidden'});await tap('#resumeVisit')
 await wait(710)
 assert.equal(await p.inputValue('#projectSeek'),'810')
 assert.match(await p.innerText('#projectTitle'),/腕后/)
 await tap('#turnAsk');await p.fill('#turnText','这里为什么分开');await tap('#turnForm button:last-child')
 assert.match(await p.innerText('#turnReply'),/食指/)
 await tap('#turnAsk')
 await tap('#projectStop')
 assert(!await p.isVisible('#projection'))
},{phone})
