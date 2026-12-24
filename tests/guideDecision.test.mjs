import test from 'node:test'
import assert from 'node:assert/strict'
import {parseTask} from '../src/guideTask.js'
import {runGuide} from '../src/guideRunner.js'
import {planner} from '../tools/planner.mjs'

const task={...parseTask('用60秒讲解右腕后两线'),hash:'PRIVATE',secret:'PRIVATE'}
const good={durations:[12,14,14,20],focus:'overview'}
test('模型可先选原文，再根据已得记录调其他工具，错误时长触发一次修正',async()=>{
 const history=[]
 const service=planner({DEEPSEEK_API_KEY:'fixture'},async(_,init)=>{
   const payload=JSON.parse(init.body)
   assert.ok(!init.body.includes('PRIVATE'))
   const x=JSON.parse(payload.messages[1].content)
   history.push(x)
   const data=x.sources===0?{tools:['search_classics']}:x.pending.length?{tools:x.pending}:
     x.repair==='timing'?good:{...good,durations:[4,4,4,4]}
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
   return Response.json({choices:[{message:{content:JSON.stringify(good)}}]})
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
