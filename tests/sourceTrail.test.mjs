import test from 'node:test'
import assert from 'node:assert/strict'
import {cardCopy} from '../src/mediaCard.js'
import {shotEvidence,proofForEdges,shotReviewKey,anatomyURL} from '../src/shotEvidence.js'
import {seriesShots} from '../src/seriesCard.js'
import {availableShots,shotKey} from '../src/shotOptions.js'
import {parseScene} from '../src/shareLink.js'
import {reviewCatalog} from '../tools/review-catalog.mjs'
import {readingLink,readings} from '../src/readings.js'

test('全部公开分镜经分享、连续卡还原后，讲稿与导出的复核号和逐条资料一致',()=>{
 const catalog=new Set(reviewCatalog({},'a'.repeat(64)).rows.map(r=>r.key))
 const variants=availableShots().flatMap(s=>s.kind==='slice'?['x','y','z'].map(axis=>({...s,axis})):
   ['part','organ'].includes(s.kind)?['auto','front','side','rear'].map(view=>({...s,view})):[s])
 for(const step of variants){
   const review=shotReviewKey(step)
   assert(catalog.has(review),review)
   const [shot]=seriesShots([step,{kind:'route',id:'HT'}])
   const replay=parseScene(shot.hash).steps[0]
   assert.equal(shotKey(replay),shotKey(step))
   if(step.axis)assert.equal(replay.axis,step.axis)
   if(step.view)assert.equal(replay.view||'auto',step.view)
   assert.equal(shot.copy.review,review)
   const refs=shotEvidence(step)
   assert(refs.some(r=>r.url===anatomyURL),review)
   assert.deepEqual(shot.copy.refs,refs,review)
   assert.doesNotMatch(JSON.stringify(shot),/undefined|NaN/)
 }
})

test('腕后双线沿用唯一摘句定位、镜头编号与手部模型，手部漫游分段准确',()=>{
 const key='LU-fork',url=readingLink(readings.find(r=>r.key===key))
 const [step]=proofForEdges(['R03','R04','R05'])
 for(const part of ['hand/2350','hand/2100','lesson/branch','reading/LU-fork/plain','shot/fork/LU/R/500','show/lung-two-fingers/2/840/hands']){
   const copy=cardCopy('#scene/1/'+part)
   assert.equal(copy.review,part.endsWith('/hands')?'shot/fork/LU.hands':'shot/fork/LU')
   assert.equal(copy.source[1],url)
   assert.match(copy.brief,/灵枢·经脉.*84/)
   assert.match(copy.note,/主线.*拇指.*支脉.*食指/)
   assert.deepEqual(copy.refs,shotEvidence(step))
   assert(copy.refs.some(r=>r.label.includes('BodyParts3D')&&r.url.startsWith('https://')))
 }
 assert.equal(cardCopy('#scene/1/hand/2099').review,'shot/route/LU')
})
