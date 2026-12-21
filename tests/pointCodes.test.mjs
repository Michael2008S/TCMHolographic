import test from 'node:test'
import assert from 'node:assert/strict'
import {pointCodeQuery} from '../src/navigation.js'
import {channels} from '../src/routes.js'
import {answer,respond} from '../src/pocket.js'
import {pathBetween,graphQuery} from '../src/graph.js'
import {guard} from '../src/chatKnowledge.js'
import {resolveLesson} from '../src/lecture.js'
import {findEntries} from '../src/atlasIndex.js'
import {storyboard} from '../src/storyboard.js'
import {spacedExamples} from '../src/relationPath.js'

test('同经双向三种输入的搜索、问答、讲解和创作都保留原指向及两份依据',()=>{
 const pairs=Object.values(channels).flatMap(r=>r.points.slice(1).map((p,i)=>[r.points[i].id,p.id]))
 pairs.push(...spacedExamples())
 const items=new Map(Object.values(channels).flatMap(r=>r.points.map(p=>[p.id,p.name])))
 let checked=0
 for(const pair of pairs)for(const [x,y] of [pair,pair.slice().reverse()]){
   const via=pathBetween(x,y).map(e=>e.id)
   assert.equal(via.length,2)
   for(const text of [items.get(x)+'和'+items.get(y),x+'和'+y,x+' '+y]){
     const hit=findEntries(text).matches[0]
     assert.deepEqual([hit.key,hit.end,hit.via],[x,y,via],text)
     const q=text+'有什么关系'
     const a=answer(q)
     assert.deepEqual([a.id,a.end,a.list?.map(e=>e.id)],[x,y,via],text)
     const make='讲解'+text+'的关系'
     assert(!guard(make),make)
     for(const steps of [resolveLesson(make).steps,storyboard(make)]){
       assert.deepEqual(steps.filter(s=>s.kind==='point').map(s=>s.id),[x,y],text)
       assert.deepEqual(steps.filter(s=>s.kind==='belongs').map(s=>s.id),via,text)
     }
     checked++
   }
 }
 assert.equal(checked,pairs.length*6)
})
test('双编号允许空格、别称和完整的方向，保留计时和按需展示依据',()=>{
 for(const [a,b] of [['ＧＶ２０ ＤＵ－２２','GV20和GV22'],['SJ22 SJ23','TE22和TE23'],['GB-01 GB002','GB1和GB2'],['GV24+ GV25','GV24+和GV25']])assert.equal(pointCodeQuery(a),b)
 assert.deepEqual(graphQuery('ＧＶ２０ ＤＵ２２有什么关系'),{id:'GV20',end:'GV22'})
 assert.equal(respond('GV20 GV22有什么关系',answer('中府')).end,'GV22')
 const script=resolveLesson('用25秒讲解右侧LI18 LI20的关系').steps
 assert.deepEqual(script.filter(x=>x.kind==='point').map(x=>x.side),['R','L'])
 assert.equal(script.reduce((n,s)=>n+s.seconds,0),25)
 assert.deepEqual(resolveLesson('讲解LU7 LU10的关系').review.list.map(e=>e.id),['G78','G81'])
})
test('拒绝混合用量、矛盾位置、拼接代码、敏感内容和多余说明',()=>{
 for(const q of ['GV1 1mg','GB1 GB2 5g','GV1 GV2 怎么针刺','GB1 5g','GB1 GB2 用量','GV1 GV2 10克']){
   assert.equal(pointCodeQuery(q),q)
   assert(guard(q),q)
   assert(answer(q).notice,q)
   assert(findEntries(q).blocked,q)
 }
 for(const q of ['LU7 LU7','LU7 LU999','GV1GV2','右LI19 右LI20','右侧GV20 GV22','LU7 LU9 LU10','GB1 5g','LU7 LU9不要讲解','<LU7 LU9>','GV20 GV22怎么治']){
   const make='讲解'+q+'的关系'
   assert.deepEqual(storyboard(make),[],q)
   assert.equal(resolveLesson(make).review,undefined,q)
   assert(!answer(q+'有什么关系').id,q)
 }
})
