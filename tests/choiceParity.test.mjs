import test from 'node:test'
import assert from 'node:assert/strict'
import {resolveLesson} from '../src/lecture.js'
import {findEntries} from '../src/atlasIndex.js'
import {creatorChoices} from '../src/creatorLanguages.js'
import {frameShot} from '../src/frameShots.js'
import {fromStep,storySteps} from '../src/extensionPacks.js'
import {resultLabel} from '../src/atlasNames.js'

test('选肺叶、瓣膜或其他可用阶段时，搜索、筛选、创作和问答使用同一组候选',()=>{
 for(const [raw,count] of [['左肺的吸气末',2],['单看右肺的呼气末',3],['肺部的呼气末',5],['瓣膜的射血期',4],['心脏的充盈期',4],['只看吸气末的左肺',2],['左肺中叶的吸气末',0]]){
   const q='用25秒讲解'+raw
   const {choices}=resolveLesson(q).clarification
   assert.equal(choices.length,count,raw)
   const expected=choices.map(c=>c.step.id)
   for(const input of [raw,q]){
     const entries=findEntries(input).matches
     assert.deepEqual(entries.map(x=>x.key),expected,input)
     assert.deepEqual(creatorChoices(input).map(x=>x.step.id),expected,input)
     for(const hit of entries){
       if(input===raw){assert(!hit.lesson);continue}
       assert.equal(hit.total,25)
       assert.match(resultLabel(hit,'en')[1],/25 s/)
       const {steps}=resolveLesson(hit.lesson)
       assert.equal(steps[0].id,hit.key)
       assert.equal(frameShot(steps[0]).label,hit.title)
       const plan=storySteps({data:{scenes:steps.map(fromStep)}})
       assert.equal(plan.reduce((n,s)=>n+s.seconds,0),25)
     }
   }
 }
})
test('医疗询问、否定、时长越界和非法文本不提供可执行候选',()=>{
 for(const raw of ['二尖瓣的吸气末','仅看左肺上叶的充盈期']){
   const {clarification,steps}=resolveLesson(raw)
   assert.equal(steps.length,0)
   assert(clarification.mismatch)
   assert.match(clarification.text,/请确认/)
   assert.match(findEntries(raw).issue,/没有这个部件/)
   assert(!creatorChoices(raw).length)
 }
 for(const q of ['用1秒讲解左肺的吸气末','不要讲解左肺的吸气末','左肺的吸气末怎么治疗','<左肺的吸气末>','讲解不了解的部件']){
   assert(!findEntries(q).matches.some(e=>e.kind==='frame'),q)
   assert(!creatorChoices(q).length,q)
 }
})
