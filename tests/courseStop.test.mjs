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

import {dialogueIntent} from '../src/courseDialogue.js'
test('连续询问只读本课与实际对照幅，整句判定动作',()=>{
 for(const q of ['圖上加了什麼','图上加了什么？','What does the diagram add?'])assert.equal(dialogueIntent(q),'art')
 assert.equal(dialogueIntent('换幅再删除'),undefined)
 const lesson=motionLesson('cardiac','zh-CN')
 assert.match(stopAnswer(lesson,2,'原文是什么'),/没有古籍原句/)
 for(const i of [0,3])assert(stopAnswer(lesson,2,'两幅有什么不同',i).includes(lesson.steps[i].text))
})

test('顺读与比较独立，三种语言未识别组合不移动',()=>{
 for(const q of ['下一句','下一幅','Next step','Next'])assert.equal(dialogueIntent(q),'next')
 for(const q of ['对照另一幅','換幅','compare'])assert.equal(dialogueIntent(q),'compare')
 for(const q of ['下一幅再返回','Next and compare'])assert.equal(dialogueIntent(q),undefined)
})
