import test from 'node:test'
import assert from 'node:assert/strict'
import {courseCandidates} from '../tools/course-candidates.mjs'
import {sheet,checked,reviewNeeds} from '../tools/field-study.mjs'
import {reviewFile,openStudy} from '../tools/field-review.mjs'
import {trialPath} from '../src/trialPath.js'
import {nodes,sources} from '../src/graph.js'
import {readingPath,neighborSides} from '../src/relationPath.js'
import {parseScene} from '../src/shareLink.js'
import {creatorSequence} from '../src/pathSequence.js'
import {trialIntake} from '../src/trialIntake.js'
import {syntheticStudy,syntheticReview} from './trialFixture.mjs'
test('650 组候选分别保留正反端点和中间项，只有确实复现的双端记录才列出',()=>{
 assert.equal(courseCandidates.length,650)
 assert.equal(new Set(courseCandidates.map(c=>c.hash)).size,650)
 for(const c of courseCandidates){
   const scene=parseScene(c.hash)
   const {root,end,side}=scene
   const a=trialPath(root,end),b=trialPath(end,root)
   assert(a.trial&&b.trial)
   assert(!readingPath(root,end)&&!creatorSequence(c.hash))
   assert.deepEqual(a.edges,b.edges.slice().reverse())
   assert.deepEqual(a.middle,b.middle.slice().reverse())
   assert(a.middle.length===1||a.middle.length===2)
   assert(a.middle.every(id=>c.middle.includes(nodes.get(id).name+' '+id)))
   const rev=parseScene(c.comparisons[0].hash)
   assert.deepEqual([rev.root,rev.end],[end,root])
   assert.deepEqual(neighborSides(a,side),neighborSides(b,rev.side).reverse())
   assert.deepEqual(c.sources.map(s=>s.url),a.edges.map(e=>sources[e.source].url))
   assert(c.sources.every((s,i)=>s.label.includes(a.edges[i].id)))
   assert.equal(c.reviews.length,a.middle.length+4)
 }
 for(const [a,b] of [['LU1','LU2'],['LU7','LU9'],['LU7','LI10'],['LU7','LU11'],['LU7','LU7'],['unknown','LU8'],['asthma','herb']])assert(!trialPath(a,b))
})
test('五人每人一项，至多两组重复。平铺排序、设备遇阻和旧版记录不能开启未核实候选',async()=>{
 const d=syntheticStudy('test','blank',{course:1})
 for(const [i,p] of d.people.entries())p.course=[4,4,1,1,2][i]
 assert.deepEqual(reviewNeeds(d).items.map(i=>i.count),[2,2,1])
 const ok=await trialIntake(await syntheticReview(d),'test','blank')
 assert.equal(ok.items.length,2)
 assert(ok.items.every(c=>c.stage==='consider'&&c.kind==='course'))
 d.phones.android.rotate=2
 assert((await trialIntake(await syntheticReview(d),'test','blank')).items.every(c=>c.stage==='repair'))
 for(const invalid of [-2,651,.5,'1',null]){
   const bad=structuredClone(d);bad.people[0].course=invalid
   assert.throws(()=>checked(bad,'test','blank'))
 }
 const old=sheet('test','blank')
 old.format='guanluo-study/2'
 for(const p of old.people)delete p.course
 old.people[0].motion=old.people[1].motion=1
 const reset=checked(old,'test','blank')
 assert.equal(reset.format,'guanluo-study/3')
 assert(reset.people.every(p=>p.course===0))
 const v2=await reviewFile(old,[{key:'motion:1',feedback:1,ios:0,android:0,source:1,spatial:0}],'test','blank')
 const opened=await openStudy(v2,'test','blank')
 assert.deepEqual(opened.study,reset)
 assert.equal(opened.rows[0].key,'motion:1')
})
