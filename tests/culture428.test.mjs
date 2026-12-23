import test from 'node:test'
import assert from 'node:assert/strict'
import {wristTransition} from '../src/courseRoom.js'
import {wristPartners} from '../src/coursePrompts.js'
import {wristHash,parseWrist} from '../src/wristLink.js'
const pairs=[]
for(const side of ['L','R'])for(const reverse of [true,false])for(let step=0;step<6;step++)
 for(let companion=0;companion<6;companion++)if(wristPartners(reverse,step,companion))pairs.push({side,reverse,step,companion})
test('32 组腕后换侧转向后仍保留两端和依据，换站或返回不污染历史',()=>{
 assert.equal(pairs.length,32)
 for(const p of pairs){
   const now={step:p.step,peer:p.companion,refs:true}
   for(const view of [undefined,'rear','front','side']){
     const side=p.side==='L'?'R':'L'
     const next=wristTransition(now,{side,view},p.reverse)
     assert.deepEqual(next,{at:p.step,peer:p.companion,refs:true})
     assert.equal(parseWrist(wristHash({...p,side,companion:next.peer})).companion,p.companion)
   }
   assert.equal(wristTransition(now,{at:p.companion},p.reverse).peer,undefined)
   assert.equal(wristTransition(now,{at:p.step},p.reverse,true).peer,undefined)
 }
})
