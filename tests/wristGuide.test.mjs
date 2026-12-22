import test from 'node:test'
import assert from 'node:assert/strict'
import {wristGlosses} from '../src/wristGuide.js'
import {readingLink} from '../src/readings.js'
import {bridgeLesson} from '../src/bridgeLesson.js'
import {contentGroups} from '../tools/review-catalog.mjs'

test('腕后词义、图与查证项逐字回连原段或对应关系，专业标记不随讲解改变',()=>{
 const group=contentGroups.find(g=>g.id==='413-fingers')
 for(const lang of ['zh-CN','zh-Hant','en']){
   const glosses=wristGlosses(lang)
   assert.equal(glosses.length,7)
   const course=bridgeLesson('R',lang)
   for(const [i,g] of glosses.entries()){
     assert(g.term&&g.question&&g.note&&g.view)
     assert.match(g.source.url,/^https:\/\//)
     if(g.reading){
       assert(g.reading.line.includes(g.term))
       assert.equal(g.reading.review,'pending')
       assert.equal(g.source.url,readingLink(g.reading))
       assert.equal(g.step,undefined)
     }else{
       assert.equal(g.step,i===4?1:3)
       assert.deepEqual(g.source,course.steps[g.step].sources[0])
       assert.match(g.source.label,i===4?/^G78/:/^G31/)
     }
     const facet=group.facets.find(f=>f.key===(lang==='zh-CN'?'script':lang))
     assert(facet.rows.some(([term,text])=>term===g.term&&text.includes(g.question)&&text.includes(g.note)&&text.includes(g.view)))
   }
   assert.equal(glosses[6].reading.kind,'deep')
   assert.equal(glosses[6].reading.point,null)
 }
 for(const k of ['reading/LU-deep','graph/G78','graph/G31'])assert(group.reviews.includes(k))
})
