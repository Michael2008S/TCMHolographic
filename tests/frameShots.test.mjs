import assert from 'node:assert/strict'
import test from 'node:test'
import {frameShots,frameShot,soloFrames} from '../src/frameShots.js'
import {lecturePlan} from '../src/lecture.js'
import {checkedLocalPlan,shotKey} from '../src/shotOptions.js'
import {shotEvidence} from '../src/shotEvidence.js'
import {describeShare,parseScene} from '../src/shareLink.js'
import {receiverPolicy,shareTarget} from '../src/shareTarget.js'
import {frameFor} from '../src/teachingFrames.js'

test('逐一还原方向、瓣膜与呼吸讲解，接收范围与分镜对应',()=>{
 assert.equal(frameShots.length,34)
 for(const s of frameShots){
   const info=frameShot(s)
   const {hash}=describeShare({kind:'projection',plan:{steps:[s],index:0,t:.5}})
   assert.equal(parseScene(hash).steps[0].id,s.id)
   assert.equal(shotEvidence(s)[0].url,info.frame.source.url)
   const fallback=shareTarget(hash,receiverPolicy('','v38'))
   assert(fallback.withoutFrame)
   const scene=parseScene(new URL(fallback.url).hash)
   assert.equal(frameFor(scene,info.frame.id),info.frame)
   if(info.study)assert.equal(scene.focus,info.focus)
   else assert.equal(scene.symbol,'qi')
 }
 for(const s of ['qi.0','qi.fill','cardiac.04.eject','pulmonary.25.out','qi.__proto__'])assert(!parseScene('#scene/1/shot/frame/'+s+'/auto/500'))
})
test('方向图例独立讲解，瓣膜与肺叶可接原位观察，时长受限',()=>{
 for(const q of ['气机升降出入','气机图例','主动脉瓣的开合','二尖瓣','呼吸两端','右肺中叶的呼吸变化'])for(const n of [20,25,60,121,180]){
   const steps=lecturePlan('用'+n+'秒讲解'+q)
   assert(steps.some(s=>s.kind==='frame'),q)
   assert.equal(steps.reduce((total,s)=>total+s.seconds,0),n)
   assert.deepEqual(checkedLocalPlan(steps.map(shotKey),steps.map((s,index)=>({...s,index}))),steps)
 }
 const state={layers:{xray:{symbol:'qi'}}}
 assert.deepEqual(lecturePlan('用一分钟讲解当前画面',state).map(s=>s.id),['qi.rise','qi.fall','qi.out','qi.in'])
 for(const q of ['我胸痛','气机升降出入怎么治','左肺中叶的呼吸','气机图例<script>','二尖瓣用药'])assert.deepEqual(lecturePlan('用一分钟讲解'+q),[])
})

test('30 个单看定格只允许已验证部件，兼容 4.0 保留单看和阶段，3.8 保留单看',()=>{
 assert.equal(soloFrames.length,30)
 for(const s of soloFrames){
   const info=frameShot(s)
   assert(info.solo&&info.study)
   const {hash}=describeShare({kind:'projection',plan:{steps:[s],index:0,t:.7}})
   const get=choice=>shareTarget(hash,receiverPolicy('',choice))
   assert.equal(parseScene(hash).steps[0].id,s.id)
   assert.equal(shotEvidence(s)[0].url,info.frame.source.url)
   assert.equal(get('exact').minimum,info.study==='cage'&&[9,23].includes(info.focus)?'4.26':info.study==='pulmonary'&&info.focus===19?'4.20':'4.1')
   for(const choice of ['v40','v38']){
     const out=get(choice)
     const view=parseScene(new URL(out.url).hash)
     assert.equal(out.original,hash)
     assert(out.reduced&&view.solo)
     assert.equal(view.id,info.study)
     assert.equal(view.focus,info.focus)
     assert.equal(out.withoutFrame,choice==='v38')
     assert.equal(view.frame,choice==='v38'?undefined:info.frame.id)
   }
 }
 for(const id of ['qi.in.solo','cardiac.0.fill.solo','cage.31.inhale.solo.solo','pulmonary.25.exhale.any','pulmonary.25.inhale.solo?memo'])assert(!parseScene('#scene/1/shot/frame/'+id+'/auto/0'))
})
