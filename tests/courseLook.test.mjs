import test from 'node:test'
import assert from 'node:assert/strict'
import {courseLook} from '../src/courseLook.js'
import {motionKeys,motionLesson} from '../src/motionLesson.js'
import {bridgeLesson} from '../src/bridgeLesson.js'
import {parseScene} from '../src/shareLink.js'

test('逐幅提问与已有定格和来源一致，对照幅必须有所变化且可回看',()=>{
 for(const lang of ['zh-CN','zh-Hant','en']){
   const lessons=motionKeys.map(k=>motionLesson(k,lang))
   for(const side of ['L','R'])lessons.push(bridgeLesson(side,lang),bridgeLesson(side,lang,true))
   for(const l of lessons)for(const [i,s] of l.steps.entries()){
     const q=courseLook(l,i),other=l.steps[q.to]
     assert.notEqual(i,q.to)
     assert.notEqual(s.hash,other.hash)
     assert(parseScene(other.hash))
     assert(s.reviews.length&&s.sources.length&&s.sources.every(r=>r.url&&r.label))
     assert(q.question&&q.hint&&q.choices[q.answer]&&q.choices[0]!==q.choices[1])
     if(l.kind==='motion'){
       assert.equal(s.scene.focus,other.scene.focus)
       assert.notEqual(s.phase.id,other.phase.id)
     }else{
       const opposite=bridgeLesson(l.side,lang,!l.reverse)
       const j=l.steps.length-1-i
       const reversed=courseLook(opposite,j)
       assert.deepEqual(s.arrows,opposite.steps[j].arrows)
       assert.deepEqual({...q,to:l.steps.length-1-q.to},reversed)
       if(s.hash.includes('LU7'))assert(opposite.steps[reversed.to].quote)
     }
   }
 }
})
