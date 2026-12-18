import assert from 'node:assert/strict'
import {preview} from './preview.mjs'
await preview(async({p,tap,wait,shot})=>{
 await tap('#journeys');await tap('[data-journey=inside]')
 await p.waitForSelector('#passage[open]')
 const scrub=async n=>{
   await p.locator('#tubeTime').evaluate((e,n)=>{e.value=n;e.dispatchEvent(new Event('input'))},n)
   await wait(180)
   assert.equal(await p.getAttribute('#tubePlay','aria-pressed'),'false')
 }
 for(const id of ['left','right','aorta']){
   await tap('[data-tube='+id+']')
   for(const t of [0,90,148,275,580,770,980]){
     await scrub(t)
     assert.equal(await p.locator('#tubeStops [aria-current=step]').count(),1)
     await shot('tube'+id+t)
   }
   await tap('#tubeMap')
   await wait(180)
   await shot('map'+id)
   await tap('#tubeMap');await tap('#tubePlay')
   await p.waitForFunction(()=>+document.querySelector('#tubeTime').value>980)
   await tap('#tubeStops button:last-child')
   await tap('#tubeInfo summary')
   assert.match(await p.innerText('#tubeInfo'),/FMA/)
   await tap('#tubeInfo summary')
   if(id==='left')await p.setViewportSize({width:844,height:390})
   if(id==='right')await p.setViewportSize({width:1300,height:780})
 }
 await tap('#leaveInside');await tap('#pins [data-region=chest]')
 await p.emulateMedia({reducedMotion:'reduce'})
 await tap('#enterTube')
 await wait(700)
 assert.equal(await p.inputValue('#tubeTime'),'0')
 await tap('#tubePlay');await wait(600)
 assert(+await p.inputValue('#tubeTime')>0)
 await p.keyboard.press('Escape')
 await p.waitForSelector('#passage',{state:'hidden'})
})
