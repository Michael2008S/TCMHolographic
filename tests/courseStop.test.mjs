import test from 'node:test'
import assert from 'node:assert/strict'
import {stopCode,stopAnswer,parseStop} from '../src/courseStop.js'
import {readPublicInput} from '../src/deckLink.js'
import {motionKeys,motionLesson} from '../src/motionLesson.js'
import {courseLook} from '../src/courseLook.js'
test('十个定格交接后按本地目录恢复问题、阶段与对照，不携带自由输入',()=>{
 const codes=new Set()
 for(const lang of ['zh-CN','zh-Hant','en'])for(const id of motionKeys){
   const l=motionLesson(id,lang)
   for(const [i,s] of l.steps.entries()){
     const code=stopCode(id,i);codes.add(code)
     assert.deepEqual(readPublicInput(code),{kind:'motionStop',id,step:i})
     assert(l.steps[courseLook(l,i).to])
     for(const q of ['变化','不能說明什麼','Sources'])assert(stopAnswer(l,i,q))
     assert(!stopAnswer(l,i,'PRIVATE'))
     assert.equal(parseStop(code+'/other'),null)
     assert.equal(parseStop(code.replace(s.phase.id,'other')),null)
   }
 }
 assert.equal(codes.size,10)
 assert.equal(stopCode('cage',1.5),undefined)
})

test('10 个定格双向交接，拒绝同幅、越界、跨阶段与未编对照',()=>{
 for(const id of motionKeys){
   const l=motionLesson(id,'zh-CN')
   for(const [i] of l.steps.entries()){
     const j=courseLook(l,i).to
     for(const [step,companion] of [[i,j],[j,i]]){
       const code=stopCode(id,step,companion)
       assert.deepEqual(readPublicInput(code),{kind:'motionStop',id,step,companion})
       assert.equal(parseStop(code.replace(/\w+$/,'other')),null)
     }
     assert.equal(stopCode(id,i,i),undefined)
     assert.equal(stopCode(id,i,99),undefined)
   }
 }
 assert.equal(parseStop('#scene/1/lesson/2/cage/0/exhale/2/exhale'),null)
})
