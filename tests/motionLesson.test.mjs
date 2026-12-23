import test from 'node:test'
import assert from 'node:assert/strict'
import {motionKeys,motionLesson,lessonPose} from '../src/motionLesson.js'
import {rhythm} from '../src/rhythm.js'
import {valvePhase} from '../src/valveCycle.js'
import {studyView} from '../src/studyViews.js'
test('三语呼吸和心动试读绑定现有部件、阶段、出处和复核号',()=>{
 for(const name of motionKeys){
   const hashes=motionLesson(name).steps.map(s=>s.hash)
   for(const lang of ['zh-CN','zh-Hant','en']){
     const lesson=motionLesson(name,lang)
     assert.match(lesson.limit,/待[复複]核|await review/)
     assert.equal(lesson.steps.at(-1).hash,hashes[0])
     for(const [i,s] of lesson.steps.entries()){
       const view=studyView(hashes[i])
       assert.equal(s.hash,view.hash)
       assert.deepEqual(s.reviews,view.reviews)
       assert.deepEqual(s.sources,view.sources)
       assert(s.models.length&&s.sources.some(r=>r.url===s.phase.source.url))
       const pose=lessonPose(lesson,i)
       assert.equal(pose.time,s.phase.time)
       assert.equal(pose.label,s.label)
       if(lang==='en'){
         assert(!/[\u3400-\u9fff]/.test(lesson.title+lesson.limit+s.text+s.cue+s.part+s.label))
         if(i<lesson.steps.length-1)assert(!/[\u3400-\u9fff]/.test(lessonPose(lesson,i+.5).label))
       }
     }
   }
 }
 assert.equal(motionLesson('wrist'),undefined)
 assert.equal(motionLesson('__proto__'),undefined)
})
test('每千分之一步核对相位，跨周期时继续前进，起止处完全一致',()=>{
 for(const key of motionKeys){
   const lesson=motionLesson(key),heart=key==='cardiac',last=lesson.steps.length-1
   let prev
   for(let i=0;i<=last*1000;i++){
     const pos=i/1000,pose=lessonPose(lesson,pos)
     const sample=rhythm(pose.time,pose)
     assert(pose.paused&&pose.beating!==pose.breathing)
     if(heart)assert.equal(pose.label,valvePhase(sample.cardiac).label)
     if(prev){
       if(heart){
         const advance=(sample.cardiac-prev.cardiac+1)%1
         assert(advance>0&&advance<.005,'Clock reversal at '+pos)
       }else{
         assert(pos<=1?sample.breath>prev.breath:sample.breath<prev.breath)
         assert(Math.abs(sample.breath-prev.breath)<.002)
       }
     }
     prev=sample
   }
   assert.equal(lessonPose(lesson,last).time,lessonPose(lesson,0).time)
   for(const p of [-.1,NaN,Infinity,null,'1',last+1])assert.throws(()=>lessonPose(lesson,p))
 }
})

import {motionWindow} from '../src/motionLesson.js'
test('三门课的每段五帧均与既有动画时钟、双端出处和暂停一致',()=>{
 for(const lang of ['zh-CN','zh-Hant','en'])for(const id of motionKeys){
   const lesson=motionLesson(id,lang)
   for(let i=0;i<lesson.steps.length-1;i++){
     const {a,b,frames}=motionWindow(lesson,i+.25)
     assert(a.sources[0].url&&b.sources[0].url)
     assert.deepEqual(frames.map(v=>v.at),[i,i+.25,i+.5,i+.75,i+1])
     assert(frames[1].selected)
     for(const v of frames){
       const actual=lessonPose(lesson,v.at)
       assert.equal(v.label,actual.label)
       assert(actual.paused)
     }
   }
 }
})
