import test from 'node:test'
import assert from 'node:assert/strict'
import {readingPath,readingPlan} from '../src/relationPath.js'
import {channels,routeSide} from '../src/routes.js'
import {checkedLocalPlan,shotKey} from '../src/shotOptions.js'
import {lecturePlan} from '../src/lecture.js'
import {sceneWords} from '../src/sceneLanguages.js'
import {shotEvidence} from '../src/shotEvidence.js'
import {courseText} from '../src/relationLanguage.js'

test('14 条经脉 348 对相邻位置正反开讲，保留两个原始箭头、出处和各自侧别',()=>{
 let count=0,midline=0
 for(const r of Object.values(channels))for(let i=1;i<r.points.length;i++){
   count++
   if(r.midline)midline++
   for(const [a,b] of [[i-1,i],[i,i-1]]){
     const from=r.points[a].id,to=r.points[b].id
     const path=readingPath(from,to)
     assert.equal(path.kind,'neighbors')
     assert.deepEqual(path.edges.map(e=>[e.from,e.to]),[[from,r.id],[to,r.id]])
     for(const lang of ['zh-CN','zh-Hant','en'])assert(courseText(path,lang))
     for(const side of ['L','R'])for(const n of [4,5,6]){
       const plan=readingPlan(path,side,n)
       const places=plan.filter(s=>s.kind==='point')
       const records=plan.filter(s=>s.kind==='belongs')
       assert.equal(plan.length,n)
       assert.deepEqual(places.map(s=>s.id),[from,to])
       assert.deepEqual(records.map(s=>s.id),path.edges.map(e=>e.id))
       for(const [j,where] of [a,b].entries()){
         assert.equal(places[j].side,routeSide(r,side,a,where))
         assert.equal(places[j].side,records[j].side)
         assert(shotEvidence(records[j]).some(e=>e.key==='graph/'+records[j].id&&e.url))
       }
       for(const s of plan.filter(s=>s.kind==='route'))assert.equal(s.side,routeSide(r,side,a))
       assert.deepEqual(checkedLocalPlan(plan.map(shotKey),plan.map((_,index)=>({index,seconds:10}))).map(shotKey),plan.map(shotKey))
     }
     const cmd=sceneWords('Explain the link between '+from+' and '+to)
     assert.deepEqual(lecturePlan(cmd.cn).map(shotKey),readingPlan(path).map(shotKey),from+to)
   }
 }
 assert.equal(count,348)
 assert.equal(midline,51)
})
test('列缺与经渠、跨侧与正中，单端或双端指定侧别，拒绝矛盾与越界',()=>{
 for(const [text,expected] of [
   ['右侧列缺和经渠的关系',['LU7:R','LU8:R']],['从经渠到右侧列缺的关系链',['LU8:R','LU7:R']],
   ['左侧LI19与右侧LI20的关系',['LI19:L','LI20:R']],['迎香与右侧口禾髎的关系',['LI20:L','LI19:R']],
   ['GV1与GV2的关系',['GV1:M','GV2:M']]]){
   for(const seconds of [20,25,180]){
     const steps=lecturePlan('用'+seconds+'秒讲解'+text)
     assert.deepEqual(steps.filter(s=>s.kind==='point').map(s=>s.id+':'+s.side),expected,text)
     assert.equal(steps.reduce((n,s)=>n+s.seconds,0),seconds)
   }
 }
 for(const text of ['左列缺与右经渠','右LI19与右LI20','列缺与鱼际','列缺与合谷','左GV1与GV2','列缺与列缺'])assert.deepEqual(lecturePlan('讲解'+text+'的关系'),[],text)
 for(const id of ['LU7','LU10','LI4','GV1'])assert(!readingPath('LU7',id))
})
