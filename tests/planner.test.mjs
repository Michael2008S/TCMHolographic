import test from 'node:test'
import assert from 'node:assert/strict'
import {planner} from '../tools/planner.mjs'
import {checkedPlan} from '../src/shotOptions.js'

const input={provider:'deepseek',consent:true,keys:['organ:lungs','route:LU']}
const shots=[{index:0,seconds:6,view:'side'},{index:2,seconds:5,axis:'y'},{index:1,seconds:12}]
test('DeepSeek 只收到候选分镜，回传镜头经本机验证后使用',async()=>{
 const service=planner({DEEPSEEK_API_KEY:'test-only'},async(url,init)=>{
   assert.equal(url,'https://api.deepseek.com/chat/completions')
   assert.equal(init.redirect,'error')
   assert.equal(init.headers.Authorization,'Bearer test-only')
   assert(!init.body.includes('私密问题'))
   const data=JSON.parse(init.body)
   assert.equal(data.model,'deepseek-flash')
   assert.equal(data.response_format.type,'json_object')
   assert.match(data.messages[1].content,/肺经联动/)
   return Response.json({choices:[{message:{content:JSON.stringify({shots})}}]})
 })
 const result=await service.generate({...input,q:'私密问题'})
 const steps=checkedPlan(input.keys,result)
 assert.deepEqual(steps.map(s=>s.kind),['organ','slice','route'])
 assert.equal(steps[0].view,'side')
 assert.equal(steps[1].axis,'y')
})
test('缺失配置、同意或候选不合法时禁止请求',async()=>{
 let calls=0
 for(const [env,payload] of [[{},input],[{DEEPSEEK_API_KEY:'x'},{...input,consent:false}],[{DEEPSEEK_API_KEY:'x'},{...input,keys:['私密问题']}]]){
   await assert.rejects(planner(env,()=>{calls++}).generate(payload))
 }
 assert.equal(calls,0)
})
test('禁止越界、漏项、乱序或不受支持的镜头',()=>{
 for(const plan of [[],shots.slice(0,2),shots.toReversed(),[...shots,shots[1]],...[
   {index:-1},{index:999},{seconds:999},{seconds:0},{axis:'url'},{view:'script'}
 ].map(patch=>[{...shots[0],...patch},shots[2]])])assert.throws(()=>checkedPlan(input.keys,plan))
})
