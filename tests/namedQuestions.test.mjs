import assert from 'node:assert/strict'
import test from 'node:test'
import {answer,respond} from '../src/pocket.js'
import {frameShot,frameShots} from '../src/frameShots.js'
import {resolveLesson} from '../src/lecture.js'
import {displayShot} from '../src/storyboard.js'

test('指定穴位关系问句，两种顺序保留明确侧别，冲突不猜测',()=>{
 for(const [q,id,side] of [['右侧列缺和肺有什么关系','LU7','R'],['肺与左侧列缺有什么联系','LU7','L'],
   ['右側合谷與大腸有什麼關係','LI4','R'],['右ST36和胃的关系','ST36','R']]){
   const a=answer(q)
   assert.deepEqual(a.anchor,{id,side},q)
   assert.deepEqual(respond('有什么依据',a).anchor,a.anchor)
   assert(a.list.length>0)
 }
 assert(answer('左列缺和右经渠的关系').notice)
 assert(answer('右百会和督脉的关系').notice)
 assert(answer('右侧列缺和肺有什么关系怎么治').notice)
})
test('指定阶段开讲时第一帧和时长准确，保留安全拦截',()=>{
 for(const step of frameShots.filter(s=>frameShot(s).study)){
   const label=frameShot(step).label.replace(' · ','')
   for(const word of ['看看'+label,'用20秒讲解'+label,displayShot(step,'en').title]){
     const {steps}=resolveLesson(word)
     assert.equal(steps[0]?.id,step.id,word)
     assert.equal(steps.reduce((n,s)=>n+s.seconds,0),word.startsWith('用')?20:60)
   }
 }
 for(const q of ['不要讲解二尖瓣射血','二尖瓣射血怎么办','<二尖瓣射血>','用19秒讲解二尖瓣射血'])assert.deepEqual(resolveLesson(q).steps,[])
})
