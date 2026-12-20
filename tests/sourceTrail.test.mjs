import test from 'node:test'
import assert from 'node:assert/strict'
import {cardCopy} from '../src/mediaCard.js'
import {shotEvidence,proofForEdges} from '../src/shotEvidence.js'
import {readingLink,readings} from '../src/readings.js'

test('腕后双线沿用唯一摘句定位、镜头编号与手部模型，手部漫游分段准确',()=>{
 const key='LU-fork',url=readingLink(readings.find(r=>r.key===key))
 const [step]=proofForEdges(['R03','R04','R05'])
 for(const part of ['hand/2350','hand/2100','lesson/branch','reading/LU-fork/plain','shot/fork/LU/R/500','show/lung-two-fingers/2/840/hands']){
   const copy=cardCopy('#scene/1/'+part)
   assert.equal(copy.review,'shot/fork/LU')
   assert.equal(copy.source[1],url)
   assert.match(copy.brief,/灵枢·经脉.*84/)
   assert.match(copy.note,/主线.*拇指.*支脉.*食指/)
   assert.deepEqual(copy.refs,shotEvidence(step))
   assert(copy.refs.some(r=>r.label.includes('BodyParts3D')&&r.url.startsWith('https://')))
 }
 assert.equal(cardCopy('#scene/1/hand/2099').review,'shot/route/LU')
})
