import test from 'node:test'
import assert from 'node:assert/strict'
import {parseTask} from '../src/guideTask.js'
import {runGuide} from '../src/guideRunner.js'
import {planner} from '../tools/planner.mjs'

const task={...parseTask('用60秒讲解右腕后两线'),hash:'PRIVATE',secret:'PRIVATE'}
const pick={pace:'P1',focus:'overview'}
const good={durations:[13,13,14,20],focus:'overview'}
test('模型可先选原文，再根据已得记录调其他工具，错误时长触发一次修正',async()=>{
 const history=[]
 const service=planner({DEEPSEEK_API_KEY:'fixture'},async(_,init)=>{
   const payload=JSON.parse(init.body)
   assert.ok(!init.body.includes('PRIVATE'))
   const x=JSON.parse(payload.messages[1].content)
   history.push(x)
   const data=x.sources===0?{tools:['search_classics']}:x.pending.length?{tools:x.pending}:
     x.repair==='timing'?pick:{...pick,pace:'P99'}
   return Response.json({choices:[{message:{content:JSON.stringify(data)}}]})
 })
 const d=await runGuide(task,{decide:context=>service.step({consent:true,provider:'deepseek',context})})
 assert.equal(d.mode,'model')
 assert.deepEqual(history.map(h=>h.sources),[0,2,2,2])
 assert.equal(history[2].edges,3)
 assert.equal(history[3].repair,'timing')
 assert.deepEqual(d.rows.map(s=>s.seconds),good.durations)
 assert.equal(d.rows[3].citationData.id,'w1')
 assert.equal(d.rows[1].uid,d.quiz.target)
 assert.equal(d.trace.filter(e=>e.tool==='revise_plan').length,1)
})
test('无同意、越界或私人字段不得送入模型',async()=>{
 let calls=0
 const service=planner({DEEPSEEK_API_KEY:'fixture'},()=>calls++)
 const ctx={topic:'digits',lang:'en',seconds:30,audience:'visitor',pending:['search_classics'],sources:0,edges:0,kinds:[],repair:'none'}
 for(const [context,consent] of [[ctx,false],[{...ctx,text:'private'},true],[{...ctx,kinds:['untrusted']},true]]){
   await assert.rejects(service.step({provider:'deepseek',consent,context}))
 }
 assert.equal(calls,0)
})
test('重复非法选择、繁忙及断网均安全回退，取消不回退',async()=>{
 for(const decide of [()=>({tools:['eval']}),()=>{throw Error('busy')},()=>{throw Error('offline')}]){
   const d=await runGuide(task,{decide})
   assert.equal(d.mode,'local')
   assert.ok(d.trace.some(e=>e.tool==='fallback'))
   assert.ok(d.trace.filter(e=>e.tool==='revise_plan').length<=2)
 }
 const ctrl=new AbortController()
 await assert.rejects(runGuide(task,{signal:ctrl.signal,decide:async()=>{ctrl.abort();return {tools:['search_classics']}}}),{name:'AbortError'})
})
import {Readable} from 'node:stream'
import {EventEmitter} from 'node:events'
test('受限 agent/step 使用现有本地来源与令牌校验，错误请求不访问服务商',async()=>{
 let calls=0
 const service=planner({DEEPSEEK_API_KEY:'fixture'},async()=>{
   calls++
   return Response.json({choices:[{message:{content:JSON.stringify(pick)}}]})
 })
 async function send(origin,token){
   const body=JSON.stringify({provider:'deepseek',consent:true,context:{topic:'wrist',audience:'visitor',lang:'zh-CN',seconds:60,
     sources:2,edges:3,kinds:['route','point','point','fork'],pending:[],repair:'none'}})
   const req=Object.assign(Readable.from([body]),{url:'/agent/step',method:'POST',headers:{
     'content-length':Buffer.byteLength(body),'content-type':'application/json','x-guanluo':token,origin}})
   const res=Object.assign(new EventEmitter(),{setHeader(){},writeHead(status){this.status=status},end(data){this.body=data}})
   await service.handle(req,res,'127.0.0.1:54321','test')
   return res
 }
 const origin='http://127.0.0.1:54321'
 assert.equal((await send(origin,'wrong')).status,403)
 assert.equal((await send('https://example.org','test')).status,403)
 assert.equal(calls,0)
 const res=await send(origin,'test')
 assert.equal(res.status,200)
 assert.deepEqual(JSON.parse(res.body),good)
 assert.equal(calls,1)
})

import {pacingOptions,agentStep} from '../tools/agentStep.mjs'
import {checkContext,checkDecision,guideRanges,guideDurationBounds,gapReasons,recoveryActions} from '../src/guideDecision.js'
test('C2: guideRanges 与 guideDurationBounds 为唯一边界来源，checkContext 拦截越界时长并放行合法短尾',()=>{
 assert.deepEqual(guideRanges,{
  wrist:{min:20,max:120,default:60},
  breath:{min:20,max:120,default:30},
  digits:{min:20,max:40,default:30},
  frame:{min:4,max:20,default:8}
 })
 assert.deepEqual(guideDurationBounds('wrist'),{min:20,max:120})
 assert.deepEqual(guideDurationBounds('breath'),{min:20,max:120})
 assert.deepEqual(guideDurationBounds('digits'),{min:20,max:40})
 assert.deepEqual(guideDurationBounds('frame'),{min:4,max:20})
 assert.deepEqual(guideDurationBounds('wrist',2),{min:8,max:40})
 assert.deepEqual(guideDurationBounds('wrist',6),{min:24,max:120})
 assert.equal(guideDurationBounds('unknown'),undefined)
 assert.equal(guideDurationBounds('wrist',7),undefined)

 const base={topic:'wrist',lang:'zh-CN',audience:'visitor',sources:2,edges:3,repair:'none'}
 // Initial tour (kinds empty): enforce topic bounds
 assert.ok(checkContext({...base,seconds:20,pending:['search_classics'],kinds:[]}))
 assert.ok(checkContext({...base,seconds:120,pending:['search_classics'],kinds:[]}))
 assert.throws(()=>checkContext({...base,seconds:19,pending:['search_classics'],kinds:[]}),/context/)
 assert.throws(()=>checkContext({...base,seconds:121,pending:['search_classics'],kinds:[]}),/context/)
 assert.throws(()=>checkContext({...base,topic:'digits',seconds:41,pending:['find_readings'],kinds:[]}),/context/)
 assert.throws(()=>checkContext({...base,topic:'frame',seconds:21,pending:['find_scene'],kinds:[]}),/context/)
 // Valid short tail (2-shot wrist at 12s): allowed when kinds present
 assert.ok(checkContext({...base,seconds:12,pending:[],kinds:['point','fork']}))
 assert.ok(checkContext({...base,seconds:8,pending:[],kinds:['point','fork']}))
 assert.ok(checkContext({...base,seconds:40,pending:[],kinds:['point','fork']}))
 assert.throws(()=>checkContext({...base,seconds:7,pending:[],kinds:['point','fork']}),/context/)
 assert.throws(()=>checkContext({...base,seconds:41,pending:[],kinds:['point','fork']}),/context/)
})
test('模型只需选择完整节奏，每个候选满足镜头上下限且总秒数准确',()=>{
 for(let n=1;n<=6;n++){
   const kinds=Array.from({length:n},(_,i)=>i===n-1?'fork':'frame')
   for(let seconds=4*n;seconds<=20*n;seconds++){
     const context={pending:[],kinds,seconds}
     const plans=pacingOptions(context)
     assert.ok(plans.length)
     for(const durations of plans)checkDecision(context,{durations,focus:'contrast'})
   }
 }
 assert.throws(()=>pacingOptions({kinds:['reading','reading'],seconds:60}),/timing/)
 assert.ok(pacingOptions({kinds:['route','point','point','fork'],seconds:60}).some(p=>p[3]===20))
})
test('编排阶段只接受已提供的节奏编号与合法重点，拒绝越权字段',async()=>{
 const context={topic:'wrist',audience:'visitor',lang:'en',seconds:60,sources:2,edges:3,
   kinds:['route','point','point','fork'],pending:[],repair:'none'}
 for(const data of [{...pick,pace:'constructor'},{...pick,pace:['P1']},{...pick,focus:'unknown'},{...pick,coordinates:[]},good]){
   const service=planner({DEEPSEEK_API_KEY:'fixture'},async()=>Response.json({choices:[{message:{content:JSON.stringify(data)}}]}))
   assert.ok((await service.step({provider:'deepseek',consent:true,context})).invalid)
 }
})

test('C5a: checkContext 保留 9 键正常形态并支持 11 键证据缺口恢复形态，严格拒绝非法值与私人字段',()=>{
 assert.deepEqual(gapReasons,['missing_classic','missing_relation','missing_scene','tool_error'])
 assert.deepEqual(recoveryActions,['recheck_edition','text_only','switch_topic','stop'])

 const base={topic:'wrist',lang:'zh-CN',seconds:60,audience:'visitor',pending:['search_classics'],sources:0,edges:0,kinds:[],repair:'none'}
 // Normal 9-key context remains valid
 assert.equal(Object.keys(checkContext(base)).length,9)
 assert.throws(()=>checkContext({...base,pending:[],kinds:[]}),/context/)
 assert.throws(()=>checkContext({...base,gap:undefined}),/context/)
 assert.throws(()=>checkContext({...base,allowed:['stop']}),/context/)

 // 11-key recovery context valid across all gapReasons and empty pending/kinds
 for(const gap of gapReasons){
   const ctx={...base,pending:[],kinds:[],gap,allowed:['recheck_edition','text_only','switch_topic','stop']}
   assert.equal(Object.keys(checkContext(ctx)).length,11)
 }
 assert.ok(checkContext({...base,gap:'missing_classic',allowed:['stop']}))

 // Illegal gap / allowed / duplicates / extra keys / private fields rejected
 const badGap={...base,gap:'missing_classic',allowed:['recheck_edition','stop']}
 for(const bad of [
   {...badGap,gap:'unknown_gap'},
   {...badGap,gap:''},
   {...badGap,allowed:[]},
   {...badGap,allowed:'stop'},
   {...badGap,allowed:['stop','stop']},
   {...badGap,allowed:['fabricate']},
   {...badGap,allowed:['recheck_edition','text_only','switch_topic','stop','stop']},
   {...badGap,extra:1},
   {...badGap,secret:'PRIVATE'},
   {...badGap,seconds:19},
   {...badGap,repair:'other'},
   {...badGap,sources:3}
 ]){
   assert.throws(()=>checkContext(bad),/context/)
 }
 // Valid short tail inside gap context
 assert.ok(checkContext({...base,seconds:12,pending:[],kinds:['point','fork'],gap:'missing_scene',allowed:['text_only','stop']}))
})

test('C5a: checkDecision 与 agentStep/planner 在缺口上下文下仅接受 allowed 内的单键 recovery',async()=>{
 const ctx={topic:'wrist',lang:'zh-CN',seconds:60,audience:'visitor',pending:['search_classics'],sources:1,edges:0,kinds:[],repair:'none',
   gap:'missing_classic',allowed:['text_only','switch_topic','stop']}
 assert.deepEqual(checkDecision(ctx,{recovery:'text_only'}),{recovery:'text_only'})
 assert.deepEqual(checkDecision(ctx,{recovery:'stop'}),{recovery:'stop'})
 for(const bad of [
   {recovery:'recheck_edition'}, // exhausted / not in allowed
   {recovery:'unknown'},
   {recovery:'stop',extra:true},
   {tools:['search_classics']},
   {durations:[15,15,15,15],focus:'overview'},
   null,
   'stop'
 ]){
   assert.throws(()=>checkDecision(ctx,bad),/action/)
 }

 // agentStep routes gap context with strict JSON schema enum & Chinese prompt
 let seenSpec
 const stepRes=await agentStep({context:ctx},async(_input,spec)=>{
   seenSpec=spec
   return {recovery:'text_only'}
 })
 assert.deepEqual(stepRes,{recovery:'text_only'})
 assert.deepEqual(seenSpec.format,{
   type:'object',
   properties:{recovery:{type:'string',enum:ctx.allowed}},
   required:['recovery'],
   additionalProperties:false
 })
 assert.match(seenSpec.messages[0].content,/recheck_edition/)
 assert.match(seenSpec.messages[0].content,/text_only/)
 assert.match(seenSpec.messages[0].content,/switch_topic/)
 assert.match(seenSpec.messages[0].content,/stop/)

 // Illegal model recovery output yields {invalid: 'action'}
 for(const bad of [{recovery:'recheck_edition'},{recovery:'hallucinate'},{tools:['search_classics']},{durations:[30,30],focus:'overview'},{recovery:'stop',note:'extra'}]){
   const service=planner({DEEPSEEK_API_KEY:'fixture'},async()=>Response.json({choices:[{message:{content:JSON.stringify(bad)}}]}))
   assert.deepEqual(await service.step({provider:'deepseek',consent:true,context:ctx}),{invalid:'action'})
 }

 // Valid planner roundtrip with no private field leakage
 const service=planner({DEEPSEEK_API_KEY:'fixture'},async(_,init)=>{
   assert.ok(!init.body.includes('PRIVATE'))
   return Response.json({choices:[{message:{content:JSON.stringify({recovery:'switch_topic'})}}]})
 })
 assert.deepEqual(await service.step({provider:'deepseek',consent:true,context:ctx}),{recovery:'switch_topic'})
 await assert.rejects(service.step({provider:'deepseek',consent:true,context:{...ctx,note:'PRIVATE'}}),/context/)
})
