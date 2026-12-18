import assert from 'node:assert/strict'
import {preview} from './preview.mjs'
import {readings} from '../src/readings.js'
for(const phone of [false,true])await preview(async({p,tap,shot,wait})=>{
 await tap('#journeys')
 await tap('[data-verse="0"]')
 await wait(660)
 await shot('reader'+Number(phone))
 for(let i=0;i<(phone?1:12);i++){
   const r=readings[i]
   if(i)await tap('#nextVerse')
   assert.equal(await p.innerText('#reading h3'),r.line)
   await tap('[data-reading=plain]')
   assert.equal(await p.innerText('#readingText p'),r.plain)
   await tap('[data-reading=sketch]')
   assert.equal(await p.locator('#readingPath li').count(),r.span[1]-r.span[0]+1)
   await tap('#readMotion')
   await p.waitForFunction(()=>document.getElementById('lineProgress')?.value>0)
   if(!i){
     await tap('#readMotion')
     const pos=await p.inputValue('#seek')
     await wait(250)
     assert.equal(await p.inputValue('#seek'),pos)
     await shot('readingMove'+Number(phone))
     await tap('#readMotion')
     await p.waitForFunction(()=>document.getElementById('readMotion').textContent.includes('重播'))
     assert(+await p.locator('#lineProgress').evaluate(e=>e.value)>.99)
     await tap('.witness summary')
     assert.match(await p.innerText('.witness'),/第 70 字/)
     await tap('.witness summary')
   }
 }
 await tap('#allVerses')
 await tap('[data-note-index="12"]')
 await tap('[data-reading=sketch]')
 assert.equal(await p.locator('#labels button:visible').count(),0)
 assert.equal(await p.locator('#readMotion').count(),0)
 assert.match(await p.innerText('#readingText'),/无深部路径/)
 await tap('#nextVerse')
 await wait(670);await shot('branchNote'+Number(phone))
 await tap('#pairVerse')
 assert.equal(await p.innerText('#reading h3'),readings[0].line)
 await tap('#endReading')
 assert(!await p.isVisible('#reading'))
},{phone})
