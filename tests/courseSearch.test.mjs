import test from 'node:test'
import assert from 'node:assert/strict'
import {findEntries} from '../src/atlasIndex.js'
import {resultLabel} from '../src/atlasNames.js'
import {motionKeys,motionLesson} from '../src/motionLesson.js'
import {bridgeLesson} from '../src/bridgeLesson.js'
import {versePair,pairCount} from '../src/verseCatalog.js'

const hits=(q,section)=>findEntries(q,section).matches
test('三语试读课名能回到正确方向与侧别，原典对读标题不被占用',()=>{
 let lessons=0,pairs=0
 for(const lang of ['zh-CN','zh-Hant','en']){
   for(const id of motionKeys){
     const {title}=motionLesson(id,lang)
     assert(title.length<=80)
     const [hit]=hits(title)
     assert.equal(hit.kind,'course',title)
     assert.equal(hit.key,id)
     assert.equal(resultLabel(hit,lang)[0],title)
     assert.deepEqual(hits(title,'知识'),[])
     lessons++
   }
   for(const reverse of [false,true]){
     const {title}=bridgeLesson('R',lang,reverse)
     assert(title.length<=80)
     const rows=hits(title)
     assert.deepEqual(rows.map(r=>r.side),['L','R'])
     for(const row of rows){
       assert.equal(row.reverse,reverse)
       assert.equal(row.key,'wrist-bridge')
       assert.equal(resultLabel(row,lang)[0],title)
       assert(row.choose)
     }
     lessons++
   }
   for(const side of ['L','R'])for(const reverse of [false,true]){
     const {title}=bridgeLesson(side,lang,reverse)
     const q=(lang==='en'?(side==='R'?'Right side: ':'Left side: '):(side==='R'?'右側':'左側'))+title
     assert(q.length<=96)
     assert.deepEqual(hits(q).map(r=>[r.kind,r.side,r.reverse]),[['course',side,reverse]],q)
   }
   for(let i=0;i<pairCount;i++){
     const [hit]=hits(versePair(i,lang).title)
     assert.equal(hit.kind,'verse')
     assert.equal(hit.key,i)
     pairs++
   }
 }
 assert.equal(lessons,15)
 assert.equal(pairs,21)
})
test('日常说法能指向原句、两句或全部六组表里关系，保留来源及搜索安全边界',()=>{
 for(const q of ['腕后两句','腕後兩句','two lines at the wrist','次指是哪个手指','大指和次指有什么区别','大指和次指']){
   assert(hits(q).some(e=>e.kind==='verse'&&e.key===0),q)
 }
 for(const [q,key] of [['次指是哪个手指',13],['請問，次指是哪根手指？',13],['哪一根是次指',13],['大指指的是哪一根手指',0],['Which finger is 大指?',0]]){
   const rows=hits(q)
   assert(rows.some(e=>e.kind==='reading'&&e.key===key),q)
   assert(rows.some(e=>e.kind==='verse'&&e.key===0),q)
   assert(!rows.some(e=>e.kind==='reading'&&e.key!==key),q)
 }
 for(const q of ['表里','表裏','interior and exterior']){
   const rows=hits(q,'知识')
   assert.deepEqual(rows.flatMap(r=>r.via),['G22','G25','G28','G31','G34','G37'])
 }
 assert.deepEqual(hits('肺和大肠为什么相表里','知识')[0].via,['G31'])
 assert.deepEqual(hits('右側從腕後讀到大腸經').map(r=>r.side),['R'])
 assert.deepEqual(hits('从腕后读到大肠经').map(r=>r.side),['L','R'])
 assert.equal(hits('扎针次指是哪个手指').length,0)
 assert(!hits('原典对读').some(r=>r.kind==='course'))
 assert.equal(hits('表里','方药').length,0)
})

import {wristGlosses} from '../src/wristGuide.js'
import {courseLook} from '../src/courseLook.js'
import {terms} from '../src/solarTerms.js'
test('用三语词解和看图题找回对应位置，手腕不能静默选侧，结果不含答案',()=>{
 for(const lang of ['zh-CN','zh-Hant','en']){
   for(const [i,g] of wristGlosses(lang).entries())assert.equal(hits(g.question)[0]?.gloss,i,g.question)
   for(const l of [...motionKeys.map(k=>motionLesson(k,lang)),bridgeLesson('R',lang)]){
     for(const [i] of l.steps.entries()){
       const q=courseLook(l,i).question,rows=hits(q)
       assert.equal(rows.length,l.side?2:1,q)
       for(const r of rows){
         assert.equal(r.key,l.id);assert.equal(r.step,i);assert.equal(r.look,true)
         if(l.side)assert(r.choose)
         assert(!('answer' in r))
       }
     }
   }
 }
 for(const t of terms)assert(hits(t.name+'是什么意思').some(e=>e.kind==='term'&&e.key===t.index),t.name)
 for(const [q,g] of [['Lieque',4],['Pairing',5],['手腕为什么有两条线',3]])assert.equal(hits(q)[0].gloss,g)
 assert.deepEqual(hits('手腕为什么有两条线','方药'),[])
})
