import {preview} from './preview.mjs'
import assert from 'node:assert/strict'
for(const phone of [false,true])await preview(async({p,tap,ask,wait,shot})=>{
 const q='给我演示肺经和大肠经'
 await tap('#openPocket')
 await ask(q)
 assert.match(await p.innerText('.planCard'),/肺经联动.*大肠经联动/)
 assert.match(await p.innerText('.pocketReply'),/表里/)
 await tap('#playPlan')
 for(let j=0;j<3;j++){
   if(j===1){
     await tap('#commandBtn');await p.fill('#commandText',q);await tap('#cmdForm button')
   }
   if(j===2){
     await tap('#teacherBtn');await p.fill('#query',q);await p.press('#query','Enter')
   }
   await p.waitForSelector('#projection')
   await tap('#projectPause')
   assert.match(await p.innerText('#projectTitle'),/1 . 2.*肺经/)
   await tap('#projectNext')
   assert.match(await p.innerText('#projectTitle'),/2 . 2.*大肠经/)
   await wait(340)
   if(j===2)await shot('multi'+Number(phone))
   await tap('#projectStop')
 }
 await tap('#openPocket');await ask('给我演示肺经和大肠经怎么治疗')
 assert.equal(await p.locator('#playPlan').count(),0)
 assert.match(await p.innerText('#pocketAnswer'),/不能/)
},{phone})
