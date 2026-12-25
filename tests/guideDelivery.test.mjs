import test from 'node:test'
import assert from 'node:assert/strict'
import {runGuide} from '../src/guideRunner.js'
import {prepareDelivery,importGuide,guideReader,publicGuide} from '../src/guideDelivery.js'
import {parseTask} from '../src/guideTask.js'
import {publicAtlas} from '../src/shareLink.js'
import {reviseGuide} from '../src/guidePlayback.js'

test('四类导览往返，不公开镜号、用户文字、暂停点、模型配置或答案记录',async()=>{
 for(const lang of ['zh-CN','zh-Hant','en'])for(const q of ['用30秒讲解左腕后两线','两个大指','小学生呼吸','当前画面']){
   const d=await runGuide(parseTask(q,{lang,hash:'#scene/1/study/cage/L/31/0~hold.inhale'}))
   d.rows[0].note='PRIVATE'
   d.rows[0].pauseAt=556
   d.task.input='PRIVATE'
   d.task.secret='PRIVATE'
   const {code,received,url}=prepareDelivery(d,'http://127.0.0.1/')
   assert.equal(url,publicGuide+code)
   assert.equal(importGuide(url).task.lang,lang)
   assert.throws(()=>importGuide(url.replace('michael2008s.github.io','invalid.example')))
   assert.throws(()=>importGuide(url.replace('#','?tracking=1#')))
   assert.equal(received.task.lang,lang)
   assert.deepEqual(received.trace.map(e=>e.tool),['verify_evidence'])
   assert.match(received.trace[0].detail,/重新核对/)
   assert.equal(received.rows[0].uid===d.rows[0].uid,false)
   assert.equal(received.quiz?.prompt,d.quiz?.prompt)
   const reader=guideReader(code)
   assert.ok(!reader.includes(d.rows[0].uid)&&!reader.includes('PRIVATE'))
   assert.ok(!reader.includes('<script'))
   if(d.quiz)assert.match(reader,/href="#step-/)
   assert.equal(prepareDelivery(d,publicAtlas).url,publicGuide+code)
 }
})
test('旧端不承诺完整接收，非法引用、重复参数和改写字幕阻止分享',async()=>{
 const d=await runGuide(parseTask('用60秒讲解右腕后两线'))
 const {code}=prepareDelivery(d)
 for(const invalid of [code+'?extra=1',code.replace('w0','w1'),code.replace('/2/1/','/2/4/'),code.replace('zh-CN','script'),code.replace('LU10','LU1')]){
   assert.throws(()=>importGuide(invalid))
 }
 const tail=await reviseGuide(d,{lang:'en',seconds:30},2)
 assert.equal(prepareDelivery(tail).received.rows.length,2)
 const shortTail=await reviseGuide(d,{lang:'en',seconds:12},2)
 const shortCode=prepareDelivery(shortTail)
 assert.deepEqual(shortCode.received.rows.map(r=>r.seconds),[6,6])
 assert.throws(()=>importGuide(shortCode.code.replace(',6,-,-,w0',',3,-,-,w0')))
 assert.throws(()=>importGuide(shortCode.code.replace(',6,-,-,w0',',21,-,-,w0')))
 d.rows[0].cues=[[0,'手动修改']]
 assert.throws(()=>prepareDelivery(d),err=>err.code==='TAMPERED_SCRIPT'&&/讲稿/.test(err.message))
})
test('C2: 历史 v1 分享编号继续正确解码',()=>{
 const legacy='#guide/2/1/wrist/en/visitor/contrast/s1-210210210011/0/route%3ALU%3AL,5,-,-,-/point%3ALU10%3AL,6,-,-,w0/point%3ALU11%3AL,5,-,-,w0/fork%3ALU.hands%3AL,14,-,-,w1'
 const decoded=importGuide(legacy)
 assert.deepEqual(decoded.task,{topic:'wrist',lang:'en',audience:'visitor',seconds:30,side:'L'})
 assert.deepEqual(decoded.rows.map(r=>[r.key,r.seconds]),[
  ['route:LU:L',5],['point:LU10:L',6],['point:LU11:L',5],['fork:LU.hands:L',14]
 ])
})
