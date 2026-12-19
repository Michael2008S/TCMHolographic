import test from 'node:test'
import assert from 'node:assert/strict'
import {topicBook} from '../src/topicBook.js'
import {terms} from '../src/solarTerms.js'
import {timeFor} from '../src/topicShots.js'
import {lecturePlan} from '../src/lecture.js'
import {checkedLocalPlan,shotKey} from '../src/shotOptions.js'
import {shotEvidence} from '../src/shotEvidence.js'
import {title,cues} from '../src/storyboard.js'
import {describeShare,parseScene} from '../src/shareLink.js'

test('节气、四季、人生阶段逐个生成，沿用原有资料，专题镜头和机位能回放',()=>{
 for(const topic of topicBook.values()){
   if(topic.kind==='clock')continue
   for(const seconds of [20,25,60,180]){
     const steps=lecturePlan('用'+seconds+'秒讲解当前画面',{topic,anatomy:{selected:topic.ids}})
     assert.equal(timeFor(steps[0]),topic)
     assert.equal(timeFor(steps.at(-1)),topic)
     assert.equal(steps.reduce((sum,s)=>sum+s.seconds,0),seconds)
     assert.deepEqual(checkedLocalPlan(steps.map(shotKey),steps.map((s,index)=>({...s,index}))),steps)
     steps.forEach((step,index)=>{
       assert(!title(step).includes('undefined'))
       assert(cues(step).every(([,text])=>!!text))
       assert(shotEvidence(step).some(r=>r.url?.startsWith('https://')),shotKey(step))
       const {hash}=describeShare({kind:'projection',plan:{steps,index,t:.12}})
       const shot=parseScene(hash).steps[0]
       assert.equal(shotKey(shot),shotKey(step))
       assert.equal(shot.view,step.view)
     })
   }
 }
 for(const t of terms)assert.equal(timeFor(lecturePlan('讲讲'+t.name)[0]).index,t.index)
 assert(lecturePlan('用一分钟讲解膈肌').every(s=>s.id==='diaphragm'))
 assert.deepEqual(lecturePlan('讲解秋分怎么调理'),[])
 assert.deepEqual(lecturePlan('用一分钟讲解春季治病'),[])
 assert.equal(parseScene('#scene/1/shot/topic/term.50.0/auto/1'),null)
})
