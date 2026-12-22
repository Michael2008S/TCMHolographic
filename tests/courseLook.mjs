import assert from 'node:assert/strict'
import {courseLook} from '../src/courseLook.js'
import {bridgeLesson} from '../src/bridgeLesson.js'
import {motionLesson} from '../src/motionLesson.js'
import {wristHash} from '../src/wristLink.js'
import {courseKey} from '../src/coursePlaces.js'
import {comparePixels} from './pixels.mjs'
import {preview} from './preview.mjs'

await preview(async({p,tap,shot,wait})=>{
 const open=async()=>{
   if(!await p.locator('#courseLook').evaluate(el=>el.open))await tap('#courseLook summary')
 }
 const picture=async()=>{
   await p.waitForSelector('#meshStatus',{state:'hidden'})
   await wait(700)
   return p.locator('#atlas').screenshot()
 }
 const checks=async(lesson,i)=>{
   const q=courseLook(lesson,i)
   await p.selectOption('#courseSelect',String(i))
   await open()
   assert.equal(await p.innerText('#lookQuestion'),q.question)
   const before=await picture()
   await tap('#lookChoice'+(1-q.answer))
   assert.match(await p.innerText('#lookReply'),/再看一眼/)
   await tap('#lookChoice'+q.answer)
   assert.match(await p.innerText('#lookReply'),/和本幅一致/)
   await tap('#lookSource')
   assert(await p.locator('#courseRefs').evaluate(el=>el.open))
   await tap('#lookPair')
   assert.equal(await p.inputValue('#courseSelect'),String(q.to))
   assert.equal(await p.innerText('#lookReply'),'')
   assert.match(await p.innerText('#lookPair'),/回到/)
   const other=await picture()
   const result=await comparePixels(p,before,other)
   assert(result.changed>40&&result.peak>2,JSON.stringify(result))
   await tap('#lookPair')
   assert.equal(await p.inputValue('#courseSelect'),String(i))
   assert.equal(await p.innerText('#lookReply'),'')
   assert.equal(await p.evaluate(k=>localStorage.getItem(k),courseKey),null)
   assert(await p.locator('#coursePage').evaluate(e=>e.scrollWidth<=e.clientWidth+1))
 }
 await p.evaluate(()=>location.hash='#scene/1/study/cage/L/0/0~hold.inhale')
 await tap('#motionLesson')
 await checks(motionLesson('cage','zh-CN'),1)
 const slide=n=>p.locator('#courseSlider').evaluate((el,n)=>{el.value=n;el.dispatchEvent(new Event('input'))},String(n))
 await slide(1350)
 await open()
 assert.equal(await p.locator('#lookChoice0').count(),0)
 assert.equal(await p.locator('#stopCode').count(),0)
 await tap('#lookStop')
 assert.equal(await p.inputValue('#courseSlider'),'1000')
 const code=await p.inputValue('#stopCode')
 await tap('[data-stop-query="不能说明什么"]')
 assert.match(await p.innerText('#stopReply'),/教学设定/)
 await tap('#courseExit')
 await p.evaluate(h=>location.hash=h,code)
 await p.waitForSelector('#stopReceived')
 assert.equal(await p.inputValue('#courseSlider'),'1000')
 assert.equal(await p.inputValue('#stopCode'),code)
 assert.equal(await p.evaluate(k=>localStorage.getItem(k),courseKey),null)
 await tap('#courseExit')
 await p.evaluate(h=>location.hash=h,wristHash({side:'R',step:2,reverse:true}))
 await p.waitForSelector('#wristReceived')
 await checks(bridgeLesson('R','zh-CN',true),2)
 assert.match(await p.innerText('#lookDirection'),/G31.*肺.*→.*大肠/)
 await shot('look-back')
 assert.equal(await p.locator('#courseSpace').count(),0)
 await p.selectOption('#courseSelect','5')
 await tap('#courseRefs > summary')
 await tap('#courseSpace > summary')
 assert.match(await p.innerText('#courseSpace'),/右腕[\s\S]*wrist-R-2/)
 assert.doesNotMatch(await p.innerText('#courseSpace'),/wrist-L-/)
 await p.keyboard.press('Escape')
 assert(!await p.isVisible('#courseRoom'))
},{viewport:{width:360,height:758}})
