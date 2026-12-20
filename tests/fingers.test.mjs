import test from 'node:test'
import assert from 'node:assert/strict'
import {lecturePlan} from '../src/lecture.js'
import {knowledge} from '../src/knowledgeCard.js'
import {shotEvidence} from '../src/shotEvidence.js'
import {detailTarget} from '../src/detailShots.js'
import {parseScene} from '../src/shareLink.js'
import {studyPieces,fingerSource} from '../src/detailAtlas.js'

test('两手指骨可逐一讲解，前 40 项保持原编号，问答、出处与分享一致',()=>{
 for(const side of ['L','R']){
   const prefix=side==='R'?'右':'左'
   const list=studyPieces('wrist',side)
   assert.deepEqual([list[0].label,list[39].label],['手舟骨','小指对掌肌'])
   for(const [i,p] of list.entries())if(p.finger){
     const q=prefix+'手'+p.label
     const plan=lecturePlan('用一分钟讲解'+q)
     assert.equal(plan[0].id,'wrist.'+i)
     assert(plan.every(s=>s.side===side))
     assert(shotEvidence(plan[0]).some(r=>r.url===fingerSource.url))
     const shared=parseScene('#scene/1/study/wrist/'+side+'/'+i+'/0')
     assert.equal(shared.label,prefix+'手腕'+' · '+p.label)
     assert(knowledge(shared).note.includes(p.finger))
   }
 }
 assert.deepEqual(detailTarget('右示指末节'),{study:'wrist',focus:44,side:'R'})
 assert.equal(detailTarget('左拇指中节指骨'),undefined)
 assert.equal(parseScene('#scene/1/study/wrist/R/65/1'),null)
})
