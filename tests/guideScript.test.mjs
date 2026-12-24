import test from 'node:test'
import assert from 'node:assert/strict'
import {parseTask} from '../src/guideTask.js'
import {runGuide} from '../src/guideRunner.js'
import {scriptMaterials} from '../src/guideScript.js'
import {prepareDelivery,guideReader,importGuide} from '../src/guideDelivery.js'
import {verifyGuide} from '../src/guideVerify.js'
import {reviseGuide} from '../src/guidePlayback.js'
import {planner} from '../tools/planner.mjs'

const task=parseTask('用60秒讲解右腕后两线')
const decide=x=>x.pending.length?{tools:x.pending}:{durations:[13,13,14,20],focus:'contrast'}
const choose=({narrate})=>({script:scriptMaterials(importGuide(narrate)).map(m=>m.choices[0]).join('')})

test('动态讲稿随镜更新，三语回读及离线读本保留依据，老编号不变',async()=>{
 for(const lang of ['zh-CN','zh-Hant','en'])for(const text of ['讲解右腕后两线','手大指和足大指','小学生呼吸','当前画面']){
   const t=parseTask(text,{lang,hash:'#scene/1/study/cage/L/31/0~hold.inhale'})
   const base=await runGuide(t)
   assert.doesNotMatch(prepareDelivery(base).code,/s1-/)
   const d=await runGuide(t,{decide:x=>x.pending.length?{tools:x.pending}:{durations:base.rows.map(r=>r.seconds),focus:'contrast'},write:choose})
   assert.ok(d.rows.every(r=>r.basis&&r.origin.includes('AI')))
   assert.notDeepEqual(d.rows.map(r=>r.cues),base.rows.map(r=>r.cues))
   const {code,received}=prepareDelivery(d)
   assert.match(guideReader(code),/AI/)
   assert.equal(received.script,d.script)
   assert.throws(()=>importGuide(code.replace('s1-','s1-9')))
   assert.throws(()=>importGuide(code.replace('s1-','s2-')))
   if(t.topic==='wrist'){
     const left=await reviseGuide(d,{side:'L'})
     assert.equal(prepareDelivery(left).received.script,d.script)
     assert.equal(left.rows[0].basis,'route:LU:L')
   }
   d.rows[0].cues[0][1]='伪造的文字'
   assert.throws(()=>verifyGuide(d),/讲稿/)
 }
})
test('服务只接收规范的公开目录，本机重建引文供模型使用，不接受自报证据或额外文本',async()=>{
 const {code}=prepareDelivery(await runGuide({...task,secret:'PRIVATE'}))
 let calls=0
 const service=planner({DEEPSEEK_API_KEY:'fixture'},async(_,init)=>{
   calls++
   const {messages}=JSON.parse(init.body)
   const {shots}=JSON.parse(messages[1].content)
   assert.equal(shots.S4.evidence.quote,'從腕後直出次指內廉')
   assert.equal(messages[1].content.includes('PRIVATE'),false)
   const data=calls===1?{S1:'A',S2:'A',S3:'A',S4:'A'}:{S1:'A',S2:'A',S3:'A',S4:'A',text:'other'}
   return Response.json({choices:[{message:{content:JSON.stringify(data)}}]})
 })
 const send=context=>service.step({provider:'deepseek',consent:true,context})
 await assert.rejects(send({narrate:code,evidence:'PRIVATE'}))
 await assert.rejects(send({narrate:code+'PRIVATE'}))
 assert.equal(calls,0)
 assert.equal((await send({narrate:code})).script.length,12)
 assert.deepEqual(await send({narrate:code}),{invalid:'script'})
})
test('拒绝非法组稿时保留有效规划，最多修正一次，取消时不回退',async()=>{
 let attempts=0
 const d=await runGuide(task,{decide,write:()=>{attempts++;return {invalid:'script'}}})
 assert.equal(attempts,2)
 assert.equal(d.mode,'model')
 assert.ok(!d.script&&d.trace.some(r=>r.tool==='write_script'&&r.state==='local'))
 const ctrl=new AbortController()
 await assert.rejects(runGuide(task,{decide,signal:ctrl.signal,write:()=>ctrl.abort()}),{name:'AbortError'})
})
