import test from 'node:test'
import assert from 'node:assert/strict'
import {turnAnswer} from '../src/interlude.js'
import {channels} from '../src/routes.js'
import {lecturePlan} from '../src/lecture.js'
import {storyboard} from '../src/storyboard.js'
import {checkedLocalPlan,checkedPlan,shotKey,options} from '../src/shotOptions.js'
import {describeShare,parseScene} from '../src/shareLink.js'
import {sceneIntent,sceneReply} from '../src/sceneContext.js'

test('左右侧别和正中线从当前画面到播放、校验及单镜分享逐一保留',()=>{
 for(const [id,r] of Object.entries(channels))for(const side of r.midline?['M']:['L','R']){
   for(const [point,p] of r.points.entries()){
     const plan=lecturePlan('用一分钟讲解当前画面',{path:{id,point,side}})
     assert.equal(plan[0].id,p.id)
     assert.equal(plan[0].side,side)
     assert.deepEqual(checkedLocalPlan(plan.map(shotKey),plan.map((s,index)=>({...s,index}))),plan)
     const share=describeShare({kind:'projection',plan:{steps:plan,index:0,t:.412}})
     assert.equal(parseScene(share.hash).steps[0].side,side)
     assert.equal(parseScene(share.hash).steps[0].id,p.id)
   }
 }
})
test('口语中的侧别与手足限定词在定位和讲解时含义一致',()=>{
 for(const [text,id,side] of [['左边的列缺','LU7','L'],['右侧的合谷穴','LI4','R'],['左足的三阴交','SP6','L'],['右侧的手太阴肺经','LU','R']]){
   const intent=sceneIntent('看看'+text)
   assert.deepEqual([intent?.op,intent?.id,intent?.side],['locate',id,side],text)
   const first=lecturePlan('用一分钟讲解'+text)[0]
   assert.deepEqual([first?.id,first?.side],[id,side],text)
 }
 for(const text of ['左侧的足列缺','右边的手三阴交','右边的任脉','左边的右合谷'])assert.deepEqual(lecturePlan('用一分钟讲解'+text),[])
})
test('显式侧别覆盖当前侧别，跨侧遵循大肠经编号，模型只能选许可镜头',()=>{
 const state={path:{id:'LU',side:'L',point:6}}
 assert(lecturePlan('用一分钟讲解右侧列缺',state).every(step=>step.side==='R'))
 assert.deepEqual(storyboard('演示右侧列缺和左侧列缺').map(s=>s.side),['R','L'])
 assert.equal(lecturePlan('用一分钟讲解列缺',state)[0].side,'L')
 const plan=lecturePlan('用一分钟讲解右侧迎香')
 assert.deepEqual(plan.slice(0,3).map(s=>[s.id,s.side]),[['LI20','R'],['LI','L'],['LI19','L']])
 const keys=['point:LI20:R']
 assert.match(options(keys)[1].name,/左侧/)
 assert.equal(checkedPlan(keys,[{index:0,seconds:6,side:'L'}])[0].side,'R')
 assert.equal(sceneReply(sceneIntent('看看右侧列缺'),state).action.side,'R')
 assert.match(turnAnswer('这是哪里',plan[0]).text,/右侧迎香/)
 assert.match(turnAnswer('这是哪里',plan[0],'LU7',0,'L').text,/左侧列缺/)
 for(const key of ['point:LU7:M','organ:heart:R','route:GV:L','fork:LU:Z','point:LU7:R:L'])assert.throws(()=>options([key]))
 for(const text of ['用一分钟讲解右侧任脉','用一分钟讲解右侧列缺怎么针刺','不要生成右侧列缺讲解'])assert.deepEqual(lecturePlan(text),[])
 assert.equal(parseScene('#scene/1/shot/route/LU/auto/5').steps[0].id,'LU')
})
