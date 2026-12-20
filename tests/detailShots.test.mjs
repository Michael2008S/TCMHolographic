import test from 'node:test'
import assert from 'node:assert/strict'
import {detailShots,detailFor,detailTarget} from '../src/detailShots.js'
import {studies,studyPieces} from '../src/detailAtlas.js'
import {lecturePlan} from '../src/lecture.js'
import {shotKey,checkedLocalPlan} from '../src/shotOptions.js'
import {shotEvidence} from '../src/shotEvidence.js'
import {sceneIntent,sceneReply} from '../src/sceneContext.js'
import {describeShare,parseScene} from '../src/shareLink.js'

test('每一个局部部件的当前画面都可生成讲解，保留侧别、焦点和单独观察状态',()=>{
 for(const s of detailShots){
   const {study,focus,solo}=detailFor(s)
   const state={anatomy:{plate:{study,focus,solo:solo?focus:-1},closeSide:'R'}}
   const plan=lecturePlan('用一分钟讲解当前画面',state)
   assert.equal(plan.length,6)
   assert.equal(plan[0].id,s.id)
   assert.equal(plan[0].kind,s.kind)
   if(studies[study].bilateral)assert(plan.every(v=>v.side==='R'))
   assert.deepEqual(checkedLocalPlan(plan.map(shotKey),plan.map((s,index)=>({...s,index}))),plan)
   const share=describeShare({kind:'projection',plan:{steps:plan,index:0,t:.1}})
   assert.equal(shotKey(parseScene(share.hash).steps[0]),shotKey(plan[0]))
   assert(shotEvidence(plan[0]).some(r=>r.url?.startsWith('https://')))
 }
})
test('局部目录完整名称、示指别名和口语侧别可复现原结构',()=>{
 for(const [key,{title}] of Object.entries(studies))for(const [i,part] of studyPieces(key).entries()){
   const q='用一分钟讲解'+title+part.label
   assert.equal(lecturePlan(q)[0]?.id,key+'.'+i,q)
   if(/^[左右]/.test(part.label)){
     const spoken=part.label.replace(/^([左右])/,'$1侧的')
     assert.equal(lecturePlan('讲解'+spoken)[0]?.id,key+'.'+i,spoken)
   }
 }
 assert.deepEqual(detailTarget('右边的手腕示指伸肌'),detailTarget('右手食指伸肌'))
 assert.equal(detailTarget('右手食指伸肌')?.side,'R')
 for(const q of ['右侧的左主支气管','右手二尖瓣','右侧的右锁骨'])assert.equal(detailTarget(q),undefined)
})
test('自然表达、局部提示和拒绝范围',()=>{
 for(const q of ['给我讲讲右手腕','讲解左手舟骨','用一分钟讲解右腕','用一分钟讲解左侧手腕','用一分钟讲解左第一肋骨','用一分钟讲解二尖瓣','用一分钟讲解右主支气管'])assert.equal(lecturePlan(q)[0].kind,'detail',q)
 assert.equal(detailTarget('右手的舟骨').side,'R')
 assert.equal(sceneReply(sceneIntent('看看右侧月骨'),{}).action.side,'R')
 assert.equal(sceneIntent('刚才那个白色的是什么').op,'pastClue')
 for(const q of ['给我讲解手腕怎么治疗','用一分钟讲解手腕疼','讲讲右手腕吃什么药','用一分钟讲解右腕植入物'])assert.deepEqual(lecturePlan(q),[])
})
