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

test('编号和对象都要匹配同一幅，表里问题不能靠本幅编号覆盖',()=>{
 for(const side of ['L','R'])for(const reverse of [false,true]){
   for(const s of bridgeLesson(side,'zh-CN',reverse).steps){
     const key=s.reviews[0][1].split('/')[1]
     for(const q of ['肺和大肠为什么放在一起','表里','表裏','Pairing','Why are Lung and Large Intestine shown together?']){
       assert.equal(wristIntent(q,s),key==='G31'?'together':undefined)
       if(key.startsWith('G'))assert.equal(wristIntent(key+' '+q,s),key==='G31'?'together':undefined)
     }
     assert.equal(wristIntent('原文出自哪里',s),'source')
     assert.equal(wristIntent('侧别',s),'side')
     assert.equal(wristIntent('G999 表里',s),undefined)
   }
 }
})

import {wristMove} from '../src/wristQuestion.js'
test('正反读均按引文回看，只允许明确的移动，不把复合自由指令拆开执行',()=>{
 for(const reverse of [false,true]){
   const l=bridgeLesson('R','zh-CN',reverse)
   assert.equal(wristMove('回到原句',l,2).at,reverse?5:0)
   assert.equal(wristMove('换到另一侧',l,2).side,'L')
   assert.equal(wristMove('换到左侧，再删除收藏',l,2),undefined)
 }
})

test('完整换侧与视角短句才可执行，拒绝不明的后续动作',()=>{
 const l=bridgeLesson('R','zh-CN',true)
 for(const q of ['换到左侧，再从背面看','換到左側，再從背面看','Switch to left and view from the back'])
   assert.deepEqual(wristMove(q,l,2),{side:'L',view:'rear'})
 assert.deepEqual(wristMove('换到右侧，再看原句',l,2),{side:'R',at:5})
 for(const q of ['换到左侧，再从背面看并保存','换到左侧，再从背面','切换到右侧再'])assert.equal(wristMove(q,l,2),undefined)
})
