import test from 'node:test'
import assert from 'node:assert/strict'
import {topics} from '../src/observationTopics.js'
import {describeShare,parseScene} from '../src/shareLink.js'

test('肩颈对读把模型位置与工位姿势分开，题目回指相应出处',()=>{
 const t=topics.find(t=>t.id==='shoulders')
 assert.deepEqual(t.sources.map(s=>new URL(s.url).hostname),['dbarchive.biosciencedbc.jp','www.osha.gov'])
 assert.equal(t.quiz.answer,'position')
 assert.match(t.sources[1].text,/双肩放松/)
 assert.match(t.quiz.right,/不能给出个人诊断/)
})

test('消化题和三维顺序对齐，三组题目与出处都可离线阅读',()=>{
 const t=topics.find(t=>t.id==='digestion')
 assert.equal(t.quiz.answer,'small')
 assert.match(t.steps[1][0],/parts\/small/)
 assert.equal(new URL(t.sources[1].url).hostname,'www.niddk.nih.gov')
 assert.match(t.sources[1].text,/口腔.*食管.*胃.*小肠.*大肠/)
 for(const item of topics){
   assert(item.sources.length>=2&&item.sources.every(s=>s.name&&s.text&&s.url.startsWith('https://')))
   assert.equal(item.quiz.choices.filter(([k])=>k===item.quiz.answer).length,1)
 }
})

test('观察的每一镜可定位，公开链接只接受主题白名单',()=>{
 for(const t of topics){
   assert.equal(t.steps.length,3)
   assert.equal(t.steps.at(-1)[0],t.scene)
   for(const [target] of t.steps)assert(['hour','route','parts'].includes(parseScene('#scene/1/'+target)?.kind),target)
   const item=describeShare({kind:'observe',id:t.id,quiz:'path',entry:'有点困',query:'姓名'})
   assert.equal(item.hash,'#scene/1/observe/'+t.id)
   assert.equal(item.linkOnly,true)
   assert.equal(parseScene(item.hash).id,t.id)
 }
 for(const raw of ['__proto__','unknown','noon/1','01','noon/','noon~bad','noon?answer=1']){
   assert.equal(parseScene('#scene/1/observe/'+raw),null)
   assert.equal(describeShare({kind:'observe',id:raw}),null)
 }
})
