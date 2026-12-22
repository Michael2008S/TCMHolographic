import assert from 'node:assert/strict'
import test from 'node:test'
import {wristIntent,wristAnswers} from '../src/wristQuestion.js'
import {bridgeLesson} from '../src/bridgeLesson.js'
import {checkedPlaces} from '../src/versePlaces.js'
import {pairIds} from '../src/verseCatalog.js'

test('逐幅问答只引用本幅编号，回看时箭头方向不变，三语提问均可手动输入',()=>{
 for(const lang of ['zh-CN','zh-Hant','en'])for(const side of ['L','R'])for(const reverse of [false,true]){
   const lesson=bridgeLesson(side,lang,reverse)
   for(const [i,step] of lesson.steps.entries()){
     const rows=wristAnswers(lesson,i)
     for(const row of rows){
       assert.equal(wristIntent(row.label,step),row.id,row.label)
       if(row.id!=='side')for(const arrow of step.arrows)assert(row.answer.includes(arrow))
       if(row.id==='literal'&&step.quote)assert(row.answer.includes(step.quote))
     }
     const pair=step.reviews.some(([,k])=>k==='graph/G31')
     for(const q of ['G31 为什么放在一起','肺和大肠为什么放在一起'])assert.equal(wristIntent(q,step),pair?'together':undefined,q)
     if(!pair)assert(!rows.some(r=>r.answer.includes('G31')))
   }
 }
 for(const q of ['换一幅，为什么','给我诊断','它治什么病','G333','<img src=secret>','',null])assert.equal(wristIntent(q),undefined)
 assert(!wristAnswers({id:'cage'},1))
})
test('对读侧别只随手动保存的腕后对读保留，旧书签不补写侧别',()=>{
 const standard={pair:pairIds[0],plain:false,sources:0}
 for(const item of [standard,{...standard,side:'R',mode:'diagram'}])assert.deepEqual(checkedPlaces([item]),[item])
 for(const patch of [{side:'M'},{side:'R',pair:pairIds[1]},{side:'R',query:'secret'}])assert.throws(()=>checkedPlaces([{...standard,...patch}]))
})
