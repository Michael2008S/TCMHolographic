import {preview} from './preview.mjs'
import assert from 'node:assert/strict'
await preview(async({p,tap,ask,shot,wait})=>{
 await tap('#openPocket')
 await ask('肺经经过哪里？')
 assert.match(await p.innerText('.pocketReply'),/胸前.*拇指/)
 await ask('给我演示肺经')
 assert.match(await p.innerText('.planCard'),/肺经联动/)
 await shot('nav')
 await ask('给我演示肺经如何针刺')
 assert.match(await p.innerText('#pocketAnswer'),/不能/)
 assert.equal(await p.locator('#playPlan').count(),0)
 await tap('#pocketClose')
 for(const q of ['带我看看心经','暂停','把手骨显示出来']){
   await tap('#commandBtn');await p.fill('#commandText',q);await tap('#cmdForm button')
   await wait(300)
   assert(!await p.isVisible('#commands'))
   if(q==='带我看看心经')assert.match(await p.innerText('#headline'),/心经/)
 }
 assert.match(await p.innerText('#headline'),/手骨/)
})
