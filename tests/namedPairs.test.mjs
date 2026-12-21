import assert from 'node:assert/strict'
import test from 'node:test'
import {answer} from '../src/pocket.js'
import {lecturePlan} from '../src/lecture.js'
import {channels} from '../src/routes.js'
import {graphQuery,adj,pathBetween} from '../src/graph.js'
import {traditionalText} from '../src/chineseScript.js'

test('696 条相邻位置双向问答和讲解按中文全名恢复端点及原始归属编号',()=>{
 let count=0
 for(const r of Object.values(channels))for(let i=1;i<r.points.length;i++){
   for(const [x,y] of [[i-1,i],[i,i-1]]){
     const pair=[r.points[x],r.points[y]]
     const [id,end]=pair.map(p=>p.id)
     const expected=pair.map(p=>adj.get(p.id).find(e=>e.from===p.id&&e.to===r.id&&e.relation==='归属'&&e.source==='STD').id)
     assert.deepEqual(pathBetween(id,end).map(e=>e.id),expected)
     const names=pair.map(p=>p.name).join('和')
     for(const convert of [s=>s,traditionalText]){
       const query=convert(names+'有什么关系')
       const a=answer(query)
       assert.deepEqual([a.id,a.end],[id,end],query)
       assert.deepEqual(a.list.map(e=>e.id),expected,query)
       assert.deepEqual(graphQuery(query),{id,end},query)
       const steps=lecturePlan(convert('讲解'+names+'的关系'))
       assert.deepEqual(steps.filter(s=>s.kind==='point').map(s=>s.id),[id,end],query)
       assert.deepEqual(steps.filter(s=>s.kind==='belongs').map(s=>s.id),expected,query)
     }
     count++
   }
 }
 assert.equal(count,696)
})
test('词内和、会、穴与语法分开处理，未知词和受限问题不能替换成看似相近的节点',()=>{
 assert.equal(answer('耳和髎属于哪条经脉').id,'TE22')
 assert.equal(answer('看看耳和髎').id,'TE22')
 for(const q of ['上关和听会会有什么关系','右侧耳和髎穴与耳门穴的关系','足临泣与地五会有什么关联']){
   const a=answer(q)
   assert.equal(a.list?.length,2,q)
   assert.equal(lecturePlan('讲解'+q).filter(s=>s.kind==='belongs').length,2,q)
 }
 for(const q of ['前顶和百','上关和听','耳和髎和未知点','右百会与前顶','左侧列缺与右侧经渠','左LI19和左LI20','失眠和桔梗','列缺和列缺','右耳和髎和左耳门','耳和髎与耳门怎么针刺']){
   const text=q+'的关系'
   assert(answer(text).notice,text)
   assert.deepEqual(lecturePlan('讲解'+text),[],text)
 }
 assert.deepEqual(graphQuery('右侧列缺和经渠的关系'),{id:'LU7',end:'LU8',side:'R'})
 assert(graphQuery('右侧列缺和左侧经渠的关系').unmatched)
})
