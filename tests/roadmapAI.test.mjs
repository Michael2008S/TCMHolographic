import test from 'node:test'
import assert from 'node:assert/strict'
import {Vector3,PerspectiveCamera} from 'three'
import {lecturePlan} from '../src/lecture.js'
import {choices} from '../src/director.js'
import {channels} from '../src/routes.js'
import {sceneIntent,sceneReply} from '../src/sceneContext.js'
import {betweenRows,projectedRows} from '../src/visibleClues.js'
import {checkedLocalPlan,checkedPlan,shotKey} from '../src/shotOptions.js'
import {shotEvidence} from '../src/shotEvidence.js'

test('本机一句话编排可回放，每一个讲解镜头能追溯',()=>{
 for(const text of ['用三分钟讲讲心脏','用一分钟带我认识肺和呼吸','生成一段关于肺经的三维讲解','用半分钟介绍一下肺与大肠的关系','用45秒讲解合谷']){
   const plan=lecturePlan(text)
   assert.equal(plan.length,6,text)
   assert.deepEqual(checkedLocalPlan(plan.map(shotKey),plan.map((s,index)=>({...s,index}))),plan)
   assert.equal(choices(text)[0].op,'plan')
 }
 assert.equal(lecturePlan('用三分钟讲讲心脏').reduce((n,s)=>n+s.seconds,0),180)
 assert.equal(lecturePlan('用半分钟讲解当前画面',{path:{id:'LU',point:0}})[0].id,'LU1')
 assert.equal(lecturePlan('用一分钟讲讲它',{anatomy:{selected:['liver']}})[0].id,'liver')
 for(const r of Object.values(channels)){
   const plan=lecturePlan('用一分钟讲讲'+r.name)
   assert.equal(plan[0].id,r.id)
   for(const step of plan){
     const refs=shotEvidence(step)
     assert(refs.some(ref=>ref.url?.startsWith('https://')),shotKey(step))
     assert(refs.some(ref=>ref.type==='创作演示'))
   }
 }
 assert(shotEvidence({kind:'fork',id:'LU'}).some(r=>r.label.includes('腕後')))
 for(const q of ['用一分钟讲讲我心脏疼怎么办','不要生成肺经讲解','用九分钟讲解心脏','生成一段关于肺经和任意脚本的讲解','用10秒讲讲心脏','用三分钟讲讲这里'])assert.deepEqual(lecturePlan(q),[])
 assert.throws(()=>checkedPlan(['organ:heart'],[{index:0,seconds:30}]))
})

test('可见候选由实时投影、颜色与采样区间决定，排除远离线段的样本',()=>{
 const camera=new PerspectiveCamera(60,1,.01,10)
 camera.position.z=1;camera.updateMatrixWorld()
 const row=(id,x,y)=>({id,points:[0,.002,-.002].map(t=>new Vector3(x+t,y,0))})
 const rows=[row('lungs',-.25,0),row('ribs',.25,0),row('heart',0,0),row('liver',.01,-.2)]
 assert.deepEqual(betweenRows(rows,['lungs','ribs']).choices.map(r=>r.id),['heart'])
 assert.equal(projectedRows(rows,camera,sceneIntent('画面中央是什么')).choices[0].id,'heart')
 assert.deepEqual(projectedRows(rows,camera,sceneIntent('那个蓝色的是什么')).choices,[])
 assert.deepEqual(sceneIntent('心脏和膈肌之间有什么').ids,['heart','diaphragm'])
 assert.match(sceneReply(sceneIntent('红色的是什么'),{anatomy:{selected:['heart']},ink:true},()=>{}).text,/水墨/)
 assert.equal(sceneIntent('画面中央是什么病'),null)
 assert.equal(sceneIntent('心脏和心脏之间是什么'),null)
})
