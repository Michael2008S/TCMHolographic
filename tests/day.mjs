import assert from 'node:assert/strict'
import {preview} from './preview.mjs'
import {minuteText,moment} from '../src/hours.js'
for(const phone of [true,false])await preview(async({p,tap,wait,shot})=>{
 await tap('#journeys');await tap('[data-journey=clock]');await tap('[data-hour="10"]')
 const slider=p.locator('#dayTime')
 const handle=await slider.elementHandle()
 for(const n of [1380,1439,0,59,60,180,300,420,540,660,780,900,1020,1140,1260]){
   await slider.fill(String(n))
   const {item,phase}=moment(n)
   assert.equal(await handle.inputValue(),String(n))
   assert.equal(await p.textContent('#wallTime'),minuteText(n))
   assert((await p.getAttribute('#eyebrow','data-hour')).includes(minuteText(n)))
   assert.equal(await p.innerText('#headline'),item.name)
   assert.equal(await p.innerText('#hourGuide'),item.guide)
   assert.equal(await p.inputValue('#seek'),String(Math.round(phase*1000)))
 }
 await slider.fill('1439');await tap('#timeFlow')
 await p.waitForFunction(()=>+document.getElementById('dayTime').value<120)
 await tap('#timeFlow')
 await tap('#followNow')
 assert.equal(await p.getAttribute('#followNow','aria-pressed'),'true')
 await slider.fill('720');await wait(710)
 await shot('noon'+Number(phone))
 const rect=await slider.boundingBox()
 await p.mouse.move(rect.x+24,rect.y+6)
 await p.mouse.down();await p.mouse.move(rect.x+rect.width-18,rect.y+6,{steps:30})
 await p.mouse.up()
 assert(+await handle.inputValue()>1310)
 assert.equal(await p.getAttribute('#followNow','aria-pressed'),'false')
 await wait(630);await shot('midnight'+Number(phone))
 await tap('#closeTime');assert(!await p.isVisible('#reading'))
 assert(!await p.locator('#viewer.showTime').count())
},{phone})
