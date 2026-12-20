import test from 'node:test'
import assert from 'node:assert/strict'
import {readingPath,readingPlan} from '../src/relationPath.js'
import {pointLessons} from '../src/pointLessons.js'
import {channelLessons,channelFor} from '../src/channelLessons.js'
import {relationShots} from '../src/relationShots.js'
import {nodes,pathBetween} from '../src/graph.js'
import {channels,routeSide} from '../src/routes.js'
import {lecturePlan} from '../src/lecture.js'
import {shotKey,checkedLocalPlan} from '../src/shotOptions.js'
import {shotEvidence} from '../src/shotEvidence.js'
import {shotMinimum} from '../src/packCatalog.js'

test('309 个双侧经穴只能沿归属、属两条已收录关系进入对应传统脏腑，倒读保持原方向',()=>{
 let n=0
 for(const item of pointLessons.values()){
   const owner=[...channelLessons.values()].find(c=>c.channel===item.to)
   if(!owner)continue
   n++
   for(const side of ['L','R']){
     const name=(side==='L'?'左侧':'右侧')+nodes.get(item.from).name
     const origin=routeSide(channels[item.channel],side,item.index)
     for(const reverse of [false,true]){
       const path=reverse?readingPath(owner.to,item.point):readingPath(item.point,owner.to)
       assert.equal(path.kind,'two')
       assert.deepEqual(path.edges,reverse?[owner.edges[0],item.edges[0]]:[item.edges[0],owner.edges[0]])
       for(const seconds of [20,25,180]){
         const q='用'+seconds+'秒讲解'+(reverse?'从'+owner.to+'到'+name+'的关系链':name+'和'+owner.to+'的关系')
         const steps=lecturePlan(q)
         assert.equal(steps.reduce((t,s)=>t+s.seconds,0),seconds,q)
         const plan=readingPlan(path,side,steps.length)
         assert.deepEqual(steps.map(shotKey),plan.map(shotKey),q)
         assert.deepEqual(checkedLocalPlan(steps.map(shotKey),steps.map((s,index)=>({...s,index}))),steps)
         const point=steps.find(s=>s.kind==='belongs'),link=steps.find(s=>s.kind==='chain')
         assert.equal(channelFor(point),item)
         assert.equal(channelFor(link),owner)
         assert.equal(point.side,side)
         assert.equal(link.side,origin)
         assert.equal(shotMinimum(shotKey(link)),'4.2')
         assert.equal(steps.find(s=>s.kind==='route').side,origin)
         if(!channels[owner.channel].organ)assert(!steps.some(s=>s.kind==='organ'))
         for(const step of [point,link])assert(shotEvidence(step).some(r=>r.key==='graph/'+step.id&&r.url))
       }
     }
   }
 }
 assert.equal(n,309)
})
test('只对白名单路径开讲，逐段保持图谱原向，未配属、病证及药物不外推',()=>{
 for(const {from,to} of [...channelLessons.values(),...[...relationShots.values()].map(c=>c.edge),{from:'心包',to:'三焦'},{from:'LU',to:'index'},{from:'thumb',to:'index'}]){
   for(const [a,b] of [[from,to],[to,from]]){
     const path=readingPath(a,b)
     assert.deepEqual(path.edges,pathBetween(a,b))
     for(const n of [4,5,6]){
       const plan=readingPlan(path,'R',n)
       assert.equal(plan.length,n)
       assert.deepEqual(checkedLocalPlan(plan.map(shotKey),plan.map((s,index)=>({index,seconds:10,view:s.view}))).map(shotKey),plan.map(shotKey))
       if(path.kind==='wrist')assert(plan[0].hands&&plan.at(-1).hands)
       if(path.kind==='concepts')assert(plan.some(s=>s.id===path.edges[0].id))
     }
   }
 }
 for(const [a,b] of [['LU7','心'],['LU7','LI4'],['LU7','LU7'],['GV24+','肺'],['herb','LU'],['heartCase','心'],['asthma','cough'],['肺','LU0'],['constructor','LU']])assert(!readingPath(a,b))
 for(const q of ['列缺与心的关系','列缺与肺的相克关系','右侧印堂与肺的关系','我的肺痛和列缺的关系','从咳嗽到桔梗的关系链','肺和药物的关系','LU7与肺的关系怎么治疗'])assert.deepEqual(lecturePlan('讲解'+q),[],q)
})
