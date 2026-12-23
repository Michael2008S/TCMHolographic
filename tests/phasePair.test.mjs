import test from 'node:test'
import assert from 'node:assert/strict'
import {frameShot,frameShots,soloFrames} from '../src/frameShots.js'
import {resolveLesson} from '../src/lecture.js'
import {findEntries} from '../src/atlasIndex.js'
import {creatorChoices} from '../src/creatorLanguages.js'
import {fromStep,storySteps} from '../src/extensionPacks.js'
import {storyboard} from '../src/storyboard.js'
import {traditionalText} from '../src/chineseScript.js'
import {resultLabel} from '../src/atlasNames.js'

test('按提问顺序完成同一结构的 84 种双相对照，常规和单看分别往返',()=>{
 let count=0
 for(const shots of [frameShots,soloFrames])for(const start of shots)for(const end of shots){
   const a=frameShot(start),b=frameShot(end)
   if(start===end||!a.study||a.study!==b.study||a.focus!==b.focus)continue
   count++
   const part=a.label.split(' · ')[0]
   const question=(a.solo?'只看':'')+part+'的'+a.frame.label+'和'+b.frame.label+'有什么区别'
   const ids=[start.id,end.id]
   for(const raw of [question,traditionalText(question),'用25秒讲解'+question]){
     const result=resolveLesson(raw)
     assert(result.comparison,raw)
     assert.deepEqual(result.steps.map(s=>s.id),ids)
     assert.deepEqual(result.steps.map(s=>s.seconds),[13,12])
     assert.deepEqual(storySteps({data:{scenes:result.steps.map(fromStep)}}),result.steps)
     const row=findEntries(raw).matches[0]
     assert.match(resultLabel(row,'en')[0],/⇄/)
     assert.deepEqual(resolveLesson(row.lesson).steps,result.steps)
     assert.deepEqual(creatorChoices(raw).map(x=>x.step.id),ids)
   }
 }
 assert.equal(count,84)
})
test('模糊对照保留候选与时长，禁止混用两侧、器官、阶段或越界表达',()=>{
 const q='用45秒讲解左肺的呼气末与吸气末'
 const {clarification}=resolveLesson(q)
 assert.equal(clarification.choices.length,2)
 assert.deepEqual(findEntries(q).matches.map(x=>x.lesson),clarification.choices.map(x=>x.query))
 for(const {query,pair} of clarification.choices){
   const {steps}=resolveLesson(query)
   assert.deepEqual(steps.map(s=>s.id),[...pair,...pair].map(s=>s.id))
   assert.equal(steps.reduce((sum,s)=>sum+s.seconds,0),45)
 }
 for(const q of ['膈肌的吸气末和吸气末','左肺中叶的吸气末与呼气末','讲解左肺上叶的吸气末和射血期','右肺上叶吸气末和左肺上叶呼气末','二尖瓣的呼气末与吸气末','我的左肺上叶吸气末和呼气末痛怎么办','不要对比二尖瓣射血期和充盈期','用8秒讲解左肺上叶的呼气末和吸气末','<左肺上叶吸气末和呼气末>']){
   assert.deepEqual(storyboard(q),[],q)
   assert(!resolveLesson(q).comparison,q)
   assert(!findEntries(q).matches.some(r=>r.lesson),q)
 }
})
