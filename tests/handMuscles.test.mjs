import test from 'node:test'
import assert from 'node:assert/strict'
import {studyPieces,partHint} from '../src/detailAtlas.js'
import {lecturePlan} from '../src/lecture.js'
import {shotEvidence} from '../src/shotEvidence.js'
import {parseScene} from '../src/shareLink.js'
import {cardCopy} from '../src/mediaCard.js'
import {usesZa} from '../src/zaParts.js'
import {detailTarget} from '../src/detailShots.js'

test('前臂和手内肌按源编号合并肌头，保持手内肌集合和侧别',()=>{
 const seen=new Set()
 for(const side of ['L','R']){
   const list=studyPieces('wrist',side)
   assert.deepEqual(list.slice(65).map(p=>p.items.length),[2,2,1,2,1,1,1])
   assert.equal(list.filter(p=>p.group==='前臂肌').length,20)
   assert.equal(list.filter(p=>p.group==='手内肌').length,10)
   for(const [i,p] of list.entries())if(p.id==='handMuscles'){
     assert.equal(p.items.length,new Set(p.items.map(it=>it.fma)).size)
     if(p.label.endsWith('组'))assert.match(partHint('wrist',p),/按组/)
     const q=(side==='R'?'右':'左')+p.label.replace(/组$/,'')
     assert.equal(detailTarget(q).focus,i)
     const plan=lecturePlan('用一分钟讲解'+q)
     assert(plan.every(s=>s.side===side))
     assert.equal(plan[0].id,'wrist.'+i)
     assert(shotEvidence(plan[0]).some(r=>r.url===p.source.url))
     const hash='#scene/1/study/wrist/'+side+'/'+i+'/1'
     assert.equal(parseScene(hash).focus,i)
     assert.equal(usesZa(cardCopy(hash)),false)
     for(const item of p.items){
       assert.match(item.fma,/^FMA\d+$/)
       assert.equal(item.source.endsWith('M'),side==='L')
       assert(!seen.has(item.source));seen.add(item.source)
     }
   }
 }
 assert.equal(seen.size,20)
})
