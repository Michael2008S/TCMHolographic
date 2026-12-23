import assert from 'node:assert/strict'
import test from 'node:test'
import {lecturePlan,resolveLesson} from '../src/lecture.js'
import {sceneConversation} from '../src/sceneContext.js'
import {components} from '../src/detailProgress.js'
import {frameGroups,frameGroup,framePose} from '../src/teachingFrames.js'
import {heldChoices} from '../src/heldLesson.js'
import {frameShot} from '../src/frameShots.js'
import {checkedLocalPlan,shotKey} from '../src/shotOptions.js'
import {shotEvidence} from '../src/shotEvidence.js'

function check(plan,seconds){
 assert.equal(plan.reduce((n,s)=>n+s.seconds,0),seconds)
 assert.deepEqual(checkedLocalPlan(plan.map(shotKey),plan.map((s,index)=>({...s,index}))),plan)
}
const body=(r,f,solo)=>({kind:'anatomy',anatomy:{closeSide:r.side,plate:{study:r.id,focus:r.focus,solo:solo?r.focus:-1}},pose:framePose({},f)})
test('从任意登记定格开讲，先读这一帧，再比较另一帧；没有动作镜头时给出可执行选项',()=>{
 let holds=0,other=0
 for(const {scene:r} of components.values())for(const solo of [false,true]){
   for(const f of frameGroups[frameGroup({...r,solo})]||[]){
     const state=body(r,f,solo)
     const id=r.id+'.'+r.focus
     const current=resolveLesson('用一分钟讲解当前画面',state)
     const structure=lecturePlan('讲这个结构',state)
     assert.equal(structure[0].id,id)
     assert.equal(structure[0].kind,solo?'solo':'detail')
     check(structure,60)
     if(current.clarification){
       other++
       assert(current.clarification.text.includes(f.label))
       assert.equal(current.steps.length,0)
       for(const {query} of current.clarification.choices)check(lecturePlan(query,state),60)
       assert.deepEqual(heldChoices(state,'zh-CN'),['讲这个结构'])
       continue
     }
     holds++
     const first=current.steps[0]
     assert.equal(frameShot(first).frame,f)
     assert(current.steps.filter(s=>s.kind==='frame').every(s=>!!frameShot(s).solo===solo))
     assert.equal(frameShot(first).study,r.id)
     assert.equal(frameShot(first).focus,r.focus)
     assert.notEqual(frameShot(current.steps[1]).frame,f)
     assert(shotEvidence(first).some(t=>t.url===f.source.url))
     assert.deepEqual(lecturePlan('讲这一帧',state),current.steps)
     assert.deepEqual(heldChoices(state,'zh-CN'),['讲这一帧','讲这个结构'])
     const c=sceneConversation({capture:()=>state})
     assert.deepEqual(c.lesson('講這一幀').steps,current.steps)
     assert.deepEqual(c.lesson('Explain this frame').steps,current.steps)
     assert.deepEqual(c.lesson('Explain this structure').steps,structure)
     for(const d of [20,25,60,121,180])check(lecturePlan('用'+d+'秒讲解这一帧',state),d)
   }
 }
 assert.equal(holds,52)
 assert.equal(other,267)
})
test('气机四向以选中方向为首镜，演示中不读取随机时刻，无效和个人指令不触发',()=>{
 for(const f of frameGroups.qi){
   const state={kind:'all',layers:{xray:{symbol:'qi',phase:f.phase,moving:false}}}
   for(const seconds of [20,60,121,180]){
     const plan=lecturePlan('用'+seconds+'秒讲解当前画面',state)
     check(plan,seconds)
     assert.equal(plan[0].id,'qi.'+f.id)
     assert.equal(new Set(plan.map(s=>s.id)).size,4)
   }
   assert.deepEqual(heldChoices(state,'en'),['Explain this frame'])
   state.layers.xray.moving=true
   assert(!lecturePlan('讲这一帧',state).length)
 }
 const s=body({id:'cardiac',side:'L',focus:4},frameGroups.heart[1],false)
 for(const change of [{vitals:true},{pose:{...s.pose,paused:false}},{pose:{...s.pose,time:.26}},{pose:{...s.pose,beating:false}},{topic:{kind:'term'}}]){
   assert(!lecturePlan('讲这一帧',{...s,...change}).length)
 }
 for(const q of ['用19秒讲解这一帧','不要讲这一帧','讲这一帧怎么治疗','讲这个结构吃什么药','讲这一帧和我的病','用181秒讲解当前画面','给我讲这一帧<script>']){
   assert.deepEqual(lecturePlan(q,s),[],q)
 }
 assert(resolveLesson('讲这一帧').clarification.choices.length)
})
