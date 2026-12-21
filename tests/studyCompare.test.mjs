import test from 'node:test'
import assert from 'node:assert/strict'
import {candidates} from '../tools/field-candidates.mjs'
import {studyView} from '../src/studyViews.js'
import {creatorChoice} from '../src/creatorClip.js'
test('271 个待补定格和 315 个位置与验收表共用原图、单项对照和部件来源',()=>{
 let n=0
 for(const item of [...candidates.motion,...candidates.model]){
   const view=studyView(item.hash)
   assert(view.sources.length&&view.part.items.length,item.name)
   assert.deepEqual(view.sources,item.sources)
   assert.deepEqual(view.comparisons,item.comparisons)
   assert(view.comparisons.length)
   if(view.phase)assert(creatorChoice(item.hash).structureOnly)
   for(const other of view.comparisons){
     const peer=studyView(other.hash)
     const changes=['side','focus','solo','id','frame'].filter(k=>view.scene[k]!==peer.scene[k])
     assert.equal(changes.length,1,other.hash)
     assert(!changes.includes('focus')&&!changes.includes('id'))
     assert(peer.comparisons.some(r=>r.hash===item.hash),item.hash+' → '+other.hash)
   }
   n++
 }
 assert.equal(n,586)
})
test('单看对侧保留原模式，非法组合、家族视图和非目录内容不得进入',()=>{
 const hash='#scene/1/study/wrist/R/0/1'
 assert(studyView(hash).comparisons.some(r=>r.hash==='#scene/1/study/wrist/L/0/1'))
 for(const item of [null,hash+'?secret',hash+'~hold.inhale',hash.slice(0,-1)+'2','#scene/1/route/LU/LU7/L','#scene/1/study/cage/L/00/0','#scene/1/study/cardiac/L/2/0~hold.exhale'])assert(!studyView(item))
})
