import assert from 'node:assert/strict'
import {preview} from './preview.mjs'
import {wristLines} from '../src/wristQuiz.js'
import {comparePixels} from './pixels.mjs'

// Opening a source pauses the film. A return keeps the camera and time,
// even if the reader changed tabs in the meantime.
for(const phone of [true,false])await preview(async({p,tap,wait,shot})=>{
 const base='#handTour '
 await tap('#handPreview')
 await p.waitForSelector(base+'#saveHand:enabled')
 assert.match(await p.innerText(base+'#step'),/观察中医的文化脉络/)
 for(const item of wristLines){
   const seconds=item.kind==='fork'?'25.6':'18.5'
   await p.locator(base+'#bar').fill(seconds)
   const canvas=p.locator(base+'#art')
   const {x,y,width:w,height:h}=await canvas.boundingBox()
   await p.mouse.move(x+w*.5,y+h*.52)
   await p.mouse.down()
   await p.mouse.move(x+w*.58,y+h*.54,{steps:5})
   await p.mouse.up()
   await wait(540)
   const left=Math.floor(x+w*.2),top=Math.floor(y+h*.24)
   const area={x:left,y:top,width:Math.ceil(x+w*.8)-left,height:Math.ceil(y+h*.65)-top}
   const tag=item.kind+'-'+phone
   const before=await shot('short-film-'+tag)
   await tap(base+'#more')
   const source=base+'[data-wrist-read="'+item.index+'"]'
   assert.equal(await p.innerText(source+' span'),item.line)
   assert(await p.locator(base+'#notes').evaluate(el=>el.scrollWidth<=el.clientWidth+1))
   if(phone){
     const notes=p.locator(base+'#notes')
     await notes.evaluate(el=>el.scrollTop=el.scrollHeight)
     const top=await p.locator(base+'#noteExit').boundingBox()
     assert(top.y>=0&&top.y<100&&top.height>=44)
     await tap(base+'#noteExit')
     await tap(base+'#more')
     assert.equal(await notes.evaluate(el=>el.scrollTop),0)
   }
   await shot('short-film-sources-'+tag)
   await tap(source)
   await p.waitForSelector('#returnHand')
   assert.equal(await p.innerText('#reading h3'),item.line)
   assert.equal(await p.getAttribute('[data-reading=plain]','aria-pressed'),'true')
   await tap('[data-reading=original]')
   await tap('#returnHand')
   await p.waitForSelector(base+'#start')
   await wait(550)
   assert.equal(await p.inputValue(base+'#bar'),seconds)
   assert.equal(await p.innerText(base+'#start'),'继续演示')
   const after=await shot('return-film-'+tag)
   const result=await comparePixels(p,before,after,area)
   assert(result.changed<w*h*.002,JSON.stringify(result))
   console.log('film',tag,result)
 }
},{phone,viewport:phone?{width:320,height:568}:undefined})
