import test from 'node:test'
import {strict as assert} from 'node:assert'
import {channelFor,channelLessons,channelPath,channelPlan} from '../src/channelLessons.js'
import {lecturePlan,resolveLesson} from '../src/lecture.js'
import {checkedLocalPlan,options,shotKey} from '../src/shotOptions.js'
import {turnAnswer} from '../src/interlude.js'
import {cardCopy} from '../src/mediaCard.js'
import {nodes,pathBetween,sources} from '../src/graph.js'
import {shareTarget,receiverPolicy} from '../src/shareTarget.js'
import {parseScene} from '../src/shareLink.js'
import {shotEvidence,proofForEdges} from '../src/shotEvidence.js'

test('12 条归属、6 组三步表里均能双向生成原方向讲稿，保留全部出处及范围',()=>{
 assert.equal(channelLessons.size,18)
 assert.equal([...channelLessons.values()].filter(r=>r.channel).length,12)
 for(const [id,c] of channelLessons){
   const {from,to,edges}=c
   assert.deepEqual(pathBetween(from,to),edges)
   assert.equal(channelPath(to,from),c)
   const step={kind:'chain',id}
   assert(proofForEdges(edges.map(e=>e.id)).some(s=>s.kind==='chain'&&s.id===id))
   if(!c.channel)assert(!proofForEdges([id]).some(s=>s.kind==='chain'))
   assert.deepEqual(turnAnswer('有什么依据',step).list,edges)
   assert.deepEqual(shotEvidence(step).slice(0,edges.length).map(r=>[r.key,r.url]),edges.map(e=>['graph/'+e.id,sources[e.source].url]))
   const hash='#scene/1/shot/chain/'+id+'/auto/250'
   assert.equal(channelFor(parseScene(hash).steps[0]),c)
   const copy=cardCopy(hash)
   assert.equal(copy.review,'shot/chain/'+id)
   if(['G35','G36','G37'].includes(id))assert.match(copy.note,/没有心包、三焦的独立解剖模型/)
   else assert.match(copy.note,/不表示解剖连接/)
   for(const mode of ['v38','legacy']){
     const target=new URL(shareTarget(hash,receiverPolicy('',mode)).url).hash
     const network=parseScene(target)
     assert.deepEqual([network.kind,network.root,network.end],['net',from,to])
   }
   for(const [a,b] of [[from,to],[to,from]])for(const seconds of [20,25,60,180]){
     const q='用'+seconds+'秒讲解'+nodes.get(a).name+'和'+nodes.get(b).name+'的'+(c.channel?'':'表里')+'关系'
     const plan=lecturePlan(q)
     assert.equal(plan.reduce((n,s)=>n+s.seconds,0),seconds,q)
     assert(plan.some(s=>s.kind==='chain'&&s.id===id),q)
     if(!c.channel){
       const keys=plan.filter(s=>s.kind==='chain').slice(0,3).map(s=>s.id)
       assert.deepEqual(keys,pathBetween(a,b).map(e=>e.id),q)
     }
     assert.deepEqual(checkedLocalPlan(plan.map(shotKey),plan.map((s,index)=>({...s,index}))),plan,q)
   }
   assert.equal(channelPlan(c).length,6)
 }
})
test('两经关系先澄清，拒绝任意图谱边、症状药物和方向错误的推演',()=>{
 for(const q of ['肺经和大肠经','三焦经和心包经','胆经与肝经','脾经和胃经','心经与小肠经','肾经和膀胱经']){
   const {clarification,steps}=resolveLesson('讲解'+q+'的关系')
   assert.equal(steps.length,0)
   assert(clarification.choices.length>=2)
   for(const c of clarification.choices)assert(lecturePlan(c.query).length,c.query)
 }
 for(const q of ['讲解从肺经到大肠经的关系链','讲解肺经与大肠经的表里','讲解肺经的归属','讲解肺经所属脏腑'])assert(lecturePlan(q).some(s=>s.id==='G29'),q)
 for(const q of ['讲解心包经和肺经的表里关系','讲解肝经和胆经的相克关系','讲解肺经和心的关系','讲解从肺经到肝经的关系链','讲解咳嗽和桔梗的关系','讲解肺经的归属怎么治疗'])assert.deepEqual(lecturePlan(q),[],q)
 for(const key of ['chain:R01','chain:G41','chain:G31:R','chain:constructor'])assert.throws(()=>options([key]))
 assert.equal(channelPath('LU','HT'),undefined)
 assert.deepEqual(channelPlan({...channelLessons.get('G29')}),[])
})
