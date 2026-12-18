import assert from 'node:assert/strict'
import {preview} from './preview.mjs'
import {codes} from '../src/routes.js'
await preview(async({p,tap,wait,shot})=>{
 await tap('#pulse');await tap('#layerBtn');await tap('#xraySwitch')
 const choose=async (id,n)=>{
   await p.selectOption('#pathLayer',id)
   assert.equal(await p.locator('.layerLegend span').count(),n)
 }
 for(const id of codes)await choose(id,1)
 await choose('twelve',12);await choose('all',14);await shot('legend')
 assert(await p.evaluate(()=>document.querySelector('#layers').getBoundingClientRect().bottom<=document.querySelector('#viewer').getBoundingClientRect().bottom))
 await tap('[data-preset="骨骼肌肉"]')
 assert.equal(await p.inputValue('#pathLayer'),'all')
 const frame=async()=>{
   await tap('#layerBtn');await wait(380)
   const image=await p.screenshot()
   await tap('#layerBtn')
   return image
 }
 const full=await frame()
 await choose('none',0)
 const empty=await frame()
 assert(!full.equals(empty))
 await choose('KI',1)
 assert(!empty.equals(await frame()))
 await tap('#xraySwitch');await tap('#layerBtn')
 await tap('#pins [data-region=chest]')
 await tap('#layerBtn');await tap('#xraySwitch')
 await choose('LU',1);await tap('#layerBtn');await wait(800);await shot('chestLayers')
})
