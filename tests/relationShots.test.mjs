import test from 'node:test'
import assert from 'node:assert/strict'
import {lecturePlan} from '../src/lecture.js'
import {checkedLocalPlan,shotKey,options} from '../src/shotOptions.js'
import {shotEvidence} from '../src/shotEvidence.js'
import {turnAnswer} from '../src/interlude.js'
import {sources} from '../src/graph.js'
import {describeShare,parseScene} from '../src/shareLink.js'
import {relationShots} from '../src/relationShots.js'
import {cardCopy} from '../src/mediaCard.js'

test('每条双结构关系都沿用图谱方向、展示直接证据并支持回顾和静音单镜转发',()=>{
 assert.equal(relationShots.size,15)
 for(const [id,{edge,ref}] of relationShots){
   for(const duration of [20,25,60,180]){
     const steps=lecturePlan('用'+duration+'秒讲解'+edge.to+'和'+edge.from+'的'+edge.relation+'关系')
     assert.deepEqual(steps.slice(0,2).map(s=>s.id),ref.ids.slice().reverse())
     assert.equal(steps.reduce((sum,s)=>sum+s.seconds,0),duration)
     assert.deepEqual(checkedLocalPlan(steps.map(shotKey),steps.map((s,index)=>({...s,index}))),steps)
     const step=steps[2]
     assert.equal(step.id,id)
     assert.equal(shotEvidence(step)[0].url,sources[edge.source].url)
     assert.equal(turnAnswer('有什么依据',step).list[0],edge)
     const link=describeShare({kind:'projection',plan:{steps,index:2,t:.5}})
     assert.equal(parseScene(link.hash).steps[0].id,id)
     assert.match(cardCopy(link.hash).note,/不表示解剖连接/)
     if(duration===60)assert.equal(steps.at(-1).kind,'recap')
   }
 }
})
test('对比与传统关系分开，禁止猜测关联、强行指定关系或通过不受支持的图谱边扩展镜头',()=>{
 assert.equal(lecturePlan('讲讲大肠与肺的表里关系')[2].id,'G31')
 assert(!lecturePlan('用一分钟讲解肺和大肠的区别').some(s=>s.kind==='relation'))
 for(const q of ['用一分钟讲解肺和胆的关系','讲解肺与大肠的相克关系','用一分钟讲解咳嗽和肺的关系','帮我讲讲心脏疼和胃的关系'])assert.deepEqual(lecturePlan(q),[])
 for(const key of ['relation:G29','recap:R03','relation:G31:L','relation:constructor'])assert.throws(()=>options([key]))
})
