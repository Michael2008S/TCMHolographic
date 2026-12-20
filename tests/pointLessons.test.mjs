import test from 'node:test'
import assert from 'node:assert/strict'
import {channels,routeSide} from '../src/routes.js'
import {pointLessons,pointPlan,pointPath} from '../src/pointLessons.js'
import {channelFor} from '../src/channelLessons.js'
import {nodes,edges,sources} from '../src/graph.js'
import {lecturePlan} from '../src/lecture.js'
import {shotEvidence,proofForEdges} from '../src/shotEvidence.js'
import {checkedLocalPlan,shotKey} from '../src/shotOptions.js'
import {describeShare,parseScene} from '../src/shareLink.js'
import {receiverPolicy,shareTarget} from '../src/shareTarget.js'
import {cardCopy} from '../src/mediaCard.js'
import {shotMinimum} from '../src/packCatalog.js'
import {displayShot} from '../src/storyboard.js'
import {progressOf} from '../src/atlasProgress.js'

test('362 条经穴归属逐一回查标准、正反入口、位置、字幕、制作与同侧旧版接收',()=>{
 const links=edges.filter(e=>e.relation==='归属')
 assert.equal(links.length,362)
 assert.equal(pointLessons.size,links.length)
 let count=0
 for(const edge of links){
   const {id,from,to}=edge
   const item=pointLessons.get(id),route=channels[to]
   assert(item&&item.edges.length===1&&item.edges[0]===edge)
   assert.equal(item,pointPath(from,to))
   assert.equal(item,pointPath(to,from))
   assert.equal(edge.source,'STD')
   assert.equal(edge.review,'pending')
   assert.equal(route.points[item.index].id,from)
   assert.equal(route.points[item.index].name,nodes.get(from).name)
   const point=nodes.get(from).name
   for(const name of [from+'的归属',point+'属于哪条经',point+'穴的经脉归属',point+'和'+route.name+'的关系',route.name+'和'+from+'的关系']){
     const plan=lecturePlan('讲解'+name)
     assert.equal(plan.at(-1)?.id,id,name)
     assert.equal(plan[0].id,name.startsWith(route.name)?to:from,name)
   }
   assert(proofForEdges([id]).some(s=>s.kind==='belongs'&&s.id===id))
   for(const side of route.midline?['M']:['L','R']){
     count++
     const plan=pointPlan(item,from,side)
     assert.equal(plan.length,6)
     const [target,path]=plan
     assert.deepEqual(target,{kind:'point',id:from,side})
     assert.equal(path.side,routeSide(route,side,item.index))
     assert.equal(pointPlan(item,to,side)[0].id,to)
     for(const p of plan.filter(s=>s.kind==='point')){
       const [,routeID,i]=nodes.get(p.id).action
       assert.equal(routeID,to)
       assert.equal(p.side,routeSide(route,side,item.index,i))
     }
     const step=plan.at(-1)
     assert.equal(channelFor(step),item)
     assert.equal(shotMinimum(shotKey(step)),'4.2')
     const refs=shotEvidence(step)
     assert(refs.some(r=>r.key==='graph/'+id&&r.url===sources.STD.url))
     for(const language of ['en','zh-Hant','zh-CN']){
       const copy=displayShot(step,language)
       assert(copy.title.includes(from)&&copy.title.includes(id))
       assert.equal(copy.cues.length,2)
     }
     const scene={kind:'projection',plan:{steps:plan,index:plan.length-1,t:.5}}
     const {hash}=describeShare(scene)
     const view=progressOf({saved:[{scene}],recent:[]})
     assert(view.points.has(from)&&view.routes.has(to))
     assert.equal(cardCopy(hash).review,'shot/belongs/'+id)
     const old=shareTarget(hash,receiverPolicy('','v40'))
     const s=parseScene(new URL(old.url).hash)
     assert(old.reduced&&s.kind==='route'&&s.point===item.index&&s.id===to&&s.side===side)
   }
 }
 assert.equal(count,671)
})
test('20 至 180 秒保留所选穴号，跨侧和正中不串位；不推断错误归属和个人问题',()=>{
 for(const [input,code,side,origin] of [['右侧列缺','LU7','R','R'],['右侧迎香','LI20','R','L'],['左LI20','LI20','L','R'],['GV24+','GV24+','M','M'],['气穴','KI13','L','L'],['耳和髎','TE22','L','L']]){
   for(const seconds of [20,25,30,60,121,180]){
     const list=lecturePlan('用'+seconds+'秒讲解'+input+'的归属')
     assert.equal(list[0]?.id,code,input)
     assert.equal(list[0].side,side)
     assert.equal(list[1].side,origin)
     assert.equal(list.at(-1).side,side)
     assert.equal(list.reduce((n,s)=>n+s.seconds,0),seconds)
     assert.deepEqual(checkedLocalPlan(list.map(shotKey),list.map((s,index)=>({...s,index}))),list)
   }
 }
 for(const subject of ['右侧印堂的归属','右侧迎香和右侧大肠经的关系','列缺和心经的关系','列缺和肺经的相克关系','列缺的归属怎么治疗','假的归属','G78','LU7的归属<script>','如何针刺列缺','我的列缺疼属于哪条经']){
   assert.deepEqual(lecturePlan('讲解'+subject),[],subject)
 }
 for(const bad of ['G78/M','G429/L','G72/LL','G71/R','G434/auto','LU7/L'])assert(!parseScene('#scene/1/shot/belongs/'+bad+'/200'))
})
