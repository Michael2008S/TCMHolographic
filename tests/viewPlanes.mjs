import assert from 'node:assert/strict'
import {preview} from './preview.mjs'

await preview(async({p,tap,wait,shot})=>{
 for(const [i,part] of ['cage/L/0/0~hold.inhale','wrist/R/0/0','ankle/L/0/1','pulmonary/L/25/0~hold.exhale','cardiac/L/0/0~hold.eject','cage/L/31/1~hold.inhale','cardiac/L/4/1~hold.fill'].entries()){
   await p.evaluate(h=>location.hash='#scene/1/study/'+h,part)
   await p.waitForSelector('#studyLabel');await wait(600)
   await tap('#shareScene');await tap('#compareStudy');await tap('#viewPlanes summary')
   await p.waitForSelector('#viewPlanes figure')
   const count=await p.locator('#viewPlanes canvas').evaluateAll(nodes=>nodes.map(c=>{
     const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data
     let n=0
     for(let j=0;j<d.length;j+=4)if(d[j]>171&&d[j]>d[j+2])n++
     return n
   }))
   assert.equal(count.length,3);assert(count.every(n=>n>=20),part)
   if([0,4,5,6].includes(i)){
     await tap('#planeRest')
     assert.match(await p.innerText('.planeKey'),/紫色/)
     if(i===5)await shot('dome-original')
     await tap('#planeRest')
     assert.doesNotMatch(await p.innerText('.planeKey'),/紫色/)
   }else assert.equal(await p.locator('#planeRest').count(),0)
   if(part.endsWith('/1')||i>4)assert(!await p.isVisible('#viewPlanes select'))
   else{
     const select=p.locator('#viewPlanes select')
     assert(await select.isVisible(),part)
     await select.selectOption({index:1})
   }
   await p.locator('#viewPlanes').scrollIntoViewIfNeeded()
   assert(await p.evaluate(()=>{const d=document.querySelector('#dialog');return d.scrollWidth<=d.clientWidth+1}))
   if(!i||i===1){await wait(420);await shot('model-planes-'+i)}
   await tap('#close')
 }
},{viewport:{width:390,height:762}})
