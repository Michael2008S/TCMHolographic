import {preview} from './preview.mjs'
import assert from 'node:assert/strict'
await preview(async({p,tap,wait,ask,shot})=>{
 await tap('#startAsk')
 await ask('肺经为什么分开')
 await p.getByText('逐条出处',{exact:true}).click()
 assert.match(await p.textContent('#pocketAnswer .shotProof'),/shot\/fork\/LU.*腕後.*BodyParts3D/)
 await tap('#playPlan');await tap('#projectNext')
 await p.locator('#projectSeek').fill('841')
 await wait(860)
 await tap('#shareScene')
 await tap('#mediaProof summary')
 assert.match(await p.innerText('#mediaProof'),/灵枢·经脉/)
 assert.match(await p.innerText('#mediaProof'),/BodyParts3D/)
 await tap('#mediaProof summary')
 for(const action of ['makePoster','makeVideo','makePortrait','makeBook']){
   await p.evaluate(()=>window.labels.length=0)
   await tap('#'+action)
   await p.waitForFunction(()=>document.querySelector('#cancelMedia').hidden,null,{timeout:50000})
   assert(await p.isVisible('#saveMedia'),await p.innerText('#mediaStatus'))
   if(action==='makeBook'){
     const article=p.frameLocator('#bookView').locator('article')
     assert.match(await article.textContent(),/shot\/fork\/LU.*腕後.*BodyParts3D/)
     assert(await article.locator('a').count()>=2)
   }else{
     const labels=await p.evaluate(()=>window.labels.join(' '))
     assert.match(labels,/灵枢·经脉.*腕后段/)
     assert.match(labels,/shot\/fork\/LU/)
     assert.match(labels,/BodyParts3D/)
     if(action==='makePoster')await shot('source-trail')
   }
 }
},{phone:false,init:()=>{
 const draw=CanvasRenderingContext2D.prototype.fillText
 window.labels=[]
 CanvasRenderingContext2D.prototype.fillText=function(text,...rest){
   window.labels.push(text)
   return draw.call(this,text,...rest)
 }
}})
