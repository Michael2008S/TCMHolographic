import test from 'node:test'
import assert from 'node:assert/strict'
import {creatorChoice,diaphragmPeer} from '../src/creatorClip.js'
import {creatorSequence} from '../src/pathSequence.js'
import {parseScene} from '../src/shareLink.js'
import {resolveLesson} from '../src/lecture.js'
import {studyPieces} from '../src/detailAtlas.js'

test('仅允许已确认的膈肌对照，往返保留阶段、侧别、单看和原链接',()=>{
 for(const side of ['L','R'])for(const solo of [0,1])for(const phase of ['inhale','exhale']){
   const hash='#scene/1/study/pulmonary/'+side+'/19/'+solo+'~hold.'+phase
   const peer=diaphragmPeer(hash)
   assert.equal(peer.scene.id,'cage')
   assert.equal(diaphragmPeer(peer.hash).hash,hash)
   const key='cage.31.'+phase+(solo?'.solo':'')
   assert.equal(creatorChoice(peer.hash).clip.id,key)
   const pulmonary='pulmonary.19.'+phase+(solo?'.solo':'')
   assert.equal(creatorChoice(hash).clip.id,pulmonary)
   assert.equal(resolveLesson('讲这一帧',parseScene(hash)).steps[0].id,pulmonary)
   for(const lang of ['zh-CN','zh-Hant','en']){
     assert.deepEqual(creatorSequence(hash,lang).steps.map(s=>s.id),[pulmonary,key])
     assert.deepEqual(creatorSequence(peer.hash,lang).steps.map(s=>s.id),[key,pulmonary])
   }
 }
 for(const id of ['cage','pulmonary'])for(const [i,p] of studyPieces(id).entries()){
   const hash='#scene/1/study/'+id+'/L/'+i+'/0'
   assert(!diaphragmPeer(hash))
   if(p.id!=='diaphragm')assert(!diaphragmPeer(hash+'~hold.inhale'))
 }
 assert(!diaphragmPeer('#scene/1/study/pulmonary/L/19/0~hold.eject'))
})
