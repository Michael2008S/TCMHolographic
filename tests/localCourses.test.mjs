import test from 'node:test'
import assert from 'node:assert/strict'
import {courseCandidates} from '../tools/course-candidates.mjs'
import {trialScope} from '../src/trialPath.js'
import {parseScene} from '../src/shareLink.js'
import {readingPath,readingPlan,neighborSides} from '../src/relationPath.js'
import {pathReading,comparisonNote,readingLanguages} from '../src/relationLanguage.js'
import {pointLessons} from '../src/pointLessons.js'
import {fromStep,storySteps} from '../src/extensionPacks.js'

const choice={kind:'course',stage:'consider',hash:courseCandidates[0].hash}
test('试读只处理已复查的一组和反向，任意资料缺项均撤下',()=>{
 for(const stage of ['hold','repair','measure','check','observe',''])assert(!trialScope({...choice,stage}))
 assert(!trialScope({...choice,kind:'model'}))
 assert(!trialScope({...choice,hash:'#scene/1/route/LU/LU7/R'}))
 const resolve=trialScope(choice)
 const {root,end}=parseScene(choice.hash)
 const other=parseScene(courseCandidates[1].hash)
 assert(!resolve(other.root,other.end))
 const middle=resolve(root,end).middle[0]
 const record=[...pointLessons.values()].find(p=>p.point===middle)
 try{
   pointLessons.delete(record.id)
   assert(!resolve(root,end)&&!resolve(end,root)&&!trialScope(choice))
 }finally{pointLessons.set(record.id,record)}
})
test('650 组双向试读的中间项、箭头、三语出处和两侧六镜头独立于公开课',()=>{
 let count=0
 for(const {hash} of courseCandidates){
   const {root,end}=parseScene(hash)
   const resolve=trialScope({...choice,hash})
   for(const [from,to] of [[root,end],[end,root]])for(const side of ['R','L']){
     const path=resolve(from,to)
     assert(!readingPath(from,to))
     const sides=neighborSides(path,side)
     const steps=readingPlan(path,side).map(s=>({...s,seconds:10}))
     assert.equal(steps.length,6)
     assert.deepEqual(steps.filter(s=>s.kind==='point').map(s=>[s.id,s.side]),[[from,sides[0]],[to,sides[1]]])
     assert.deepEqual(steps.filter(s=>s.kind==='belongs').map(s=>s.id),path.edges.map(e=>e.id))
     const scenes=steps.map(fromStep)
     assert.equal(storySteps({data:{scenes}}).length,6)
     for(const [lang] of readingLanguages){
       const note=comparisonNote(path,lang)
       let pos=-1
       for(const id of path.middle){
         const next=note.indexOf(id,pos+1)
         assert(next>pos);pos=next
       }
       for(const [i,e] of path.edges.entries()){
         const r=pathReading(path,e,side,lang)
         assert.equal(e.from,[from,to][i])
         assert.equal(e.to,path.pair[0].channel)
         assert.equal(r.id,e.id)
         assert(r.a.includes(e.from)&&r.b&&r.verb&&r.locator&&r.url.startsWith('https://'))
       }
     }
     count++
   }
 }
 assert.equal(count,2600)
})
