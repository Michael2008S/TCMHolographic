import test from 'node:test'
import assert from 'node:assert/strict'
import {alignOrigin} from '../src/storyOrigin.js'
test('replacement clears generated sources but preserves author text',()=>{
 for(const source of ['对读顺序 · G78 · G80','Reading order · G78','我的说明']){
  const p={source,data:{scenes:[{key:'detail:cardiac.4'}]}}
  alignOrigin(p,'逐镜',true)
  assert.equal(p.source,source==='我的说明'?source:'逐镜')
 }
})
test('partial edits retain trial status without stale identifiers',()=>{
 const p={source:'本机试读 · 未公开 · G99 · G102',data:{scenes:[{key:'belongs:G102:R'}]}}
 alignOrigin(p,'逐镜')
 assert.equal(p.source,'本机试读 · 未公开 · 逐镜')
 alignOrigin(p,'逐镜',true)
 assert.equal(p.source,'逐镜')
})
import {candidates} from '../tools/field-candidates.mjs'
import {studyView} from '../src/studyViews.js'
import {newDeck,checkedDeck} from '../src/viewDeck.js'
test('all selected pairs retain origin and order',()=>{
 let count=0
 for(const {hash} of Object.values(candidates).flat())for(const b of studyView(hash).comparisons){
  assert.deepEqual(checkedDeck(newDeck(hash,b.hash)).views,[hash,b.hash])
  count++
 }
 assert.equal(count,1051)
})
import {resolveLesson} from '../src/lecture.js'
import {findEntries} from '../src/atlasIndex.js'
test('short pair input keeps both source IDs',()=>{
 for(const q of ['LU7 LU9','比较列缺和太渊','LU7到LU9','LU7、LU9','列缺和太渊']){
 assert.equal(findEntries(q).matches[0].key,'LU7')
 assert.deepEqual(resolveLesson(q).steps.filter(s=>s.kind==='belongs').map(s=>s.id),['G78','G80'])
 }
})
import {editQuery} from '../src/lessonEdits.js'
test('spoken edits reuse only the selected candidate and preserve duration',()=>{
 const q='用25秒讲解左肺的吸气末',choices=resolveLesson(q).clarification.choices
 for(const phrase of ['下叶','第二个'])assert.equal(editQuery(phrase,q,choices),choices[1])
 const original='讲解右侧列缺和太渊的关系'
 assert.equal(resolveLesson(editQuery('改成30秒',original).query).steps.reduce((n,x)=>n+x.seconds,0),30)
 assert.equal(resolveLesson(editQuery('倒过来讲',original).query).steps[0].id,'LU9')
 assert.equal(editQuery('换成呼气末','只看左肺上叶的吸气末').query,'只看左肺上叶的呼气末')
})
test('body aliases and held view entry',()=>{
 assert.equal(findEntries('右脚脚踝').matches.length,findEntries('右脚踝').matches.length)
 assert.equal(findEntries('只看胸骨柄的吸气末').matches[0].still.solo,true)
 assert.equal(resolveLesson('二尖瓣的开合').steps.length,6)
 assert.equal(findEntries('用一分钟讲解二尖瓣的开合').matches[0].key,'cardiac')
})
import {checkedWorks} from '../src/works.js'
test('archive names cannot bypass view validation',()=>{
 const item=newDeck(candidates.motion[0].hash)
 const row={name:'我的对照',item}
 assert.deepEqual(checkedWorks([row]),[row])
 assert.throws(()=>checkedWorks([{...row,item:{...item,views:[]}}]))
 assert.throws(()=>checkedWorks(Array(97).fill(row)))
})
import {mergeWorks} from '../src/works.js'
test('archive merge preserves conflicting names and deduplicates repeats',()=>{
 const rows=[0,1].map(i=>({name:'同名',item:newDeck(candidates.motion[i].hash)}))
 const data={format:'guanluo-library/1',rows}
 assert.deepEqual(mergeWorks(rows.slice(0,1),data),rows)
 assert.deepEqual(mergeWorks(rows,data),rows)
 assert.throws(()=>mergeWorks(rows,{...data,token:'bad'}))
})
import {viewGuide} from '../src/viewGuide.js'
test('observation guide uses the actual held phase and keeps references',()=>{
 for(const {hash} of candidates.motion){
  const v=studyView(hash)
  assert.ok(viewGuide(v).includes(v.phase.label)&&v.sources.length)
 }
 assert.equal(viewGuide(studyView(candidates.model[0].hash)),'')
})
import {reviewSlip} from '../src/reviewSlip.js'
import {courseCandidates} from '../tools/course-candidates.mjs'
test('observation receipt is limited to eligible catalogue content',()=>{
 for(const row of courseCandidates){
  const item={hash:row.hash,kind:'course',stage:'consider'}
  assert.match(reviewSlip(item,'4.10','test'),/原方向/)
  assert.equal(reviewSlip({...item,stage:'observe'}),undefined)
 }
})
import {supports} from './compatCatalog.mjs'
test('4.10 compares higher than 4.2 and 4.9',()=>{
 assert.ok(supports('4.10.0-preview.1','4.2'))
 assert.ok(!supports('4.9.0','4.10'))
})
import {sceneConversation} from '../src/sceneContext.js'
import {answer} from '../src/pocket.js'
test('linked question replaces the single focus, comparative phases support a follow-up',()=>{
 const c=sceneConversation({capture:()=>({kind:'route',path:{id:'LU',side:'R',point:6}})})
 c.mention(answer('右侧列缺'))
 c.mention(answer('右侧列缺和太渊有什么关系'),true)
 assert.equal(c.lesson('讲解后者').steps[0].id,'LU9')
 assert.equal(c.lesson('换到左边').steps[0].side,'L')
 c.lesson('二尖瓣的射血和充盈有什么区别')
 assert.match(c.lesson('只看第二个阶段').steps[0].id,/fill/)
})
test('removing an endpoint invalidates the reading order even when both edge shots remain',()=>{
 const item={source:'对读顺序 · G78 · G80',data:{scenes:[{key:'belongs:G78:L'},{key:'belongs:G80:L'}]}}
 alignOrigin(item,'逐镜',false,'point:LU7:L|belongs:G78:L|belongs:G80:L')
 assert.equal(item.source,'逐镜')
})
test('expanding a named focus preserves it for pronouns but permits explicit second',()=>{
 const c=sceneConversation({capture:()=>({kind:'route',path:{id:'ST',side:'L',point:2}})})
 c.mention(answer('右侧中府属于哪条经'))
 c.mention(answer('右侧中府和鱼际的关系'),true)
 assert.equal(c.lesson('用25秒讲解它和肺经的关系').steps[0].id,'LU1')
 assert.equal(c.lesson('用25秒讲解后者').steps[0].id,'LU10')
})
