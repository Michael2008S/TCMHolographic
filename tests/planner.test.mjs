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
const localInput={...input,provider:'ollama'}
const gguf={name:'demo:latest',model:'demo:latest',details:{format:'gguf'},size:9e8}
test('Ollama 先列出本机模型，只调用固定回环地址的 JSON 聊天接口',async()=>{
 const calls=[]
 const service=planner({GUANLUO_OLLAMA_MODEL:'demo',DEEPSEEK_API_KEY:'other-key'},async(url,init)=>{
   calls.push(url)
   assert.equal(init.redirect,'error')
   if(url.endsWith('/tags'))return Response.json({models:[gguf]})
   assert(!init.headers.Authorization)
   const body=JSON.parse(init.body)
   assert.equal(body.format,'json')
   assert.equal(body.model,gguf.name)
   assert.equal(body.stream,false)
   return Response.json({message:{content:JSON.stringify({shots})}})
 })
 const result=await service.generate(localInput)
 assert.equal(result.length,3)
 assert.deepEqual(calls,['http://127.0.0.1:11434/api/tags','http://127.0.0.1:11434/api/chat'])
})
test('拒绝云端、未下载模型和无效返回，不自动改用 DeepSeek',async()=>{
 for(const model of ['demo:cloud','demo-cloud','http://localhost:123',''])assert.deepEqual(planner({GUANLUO_OLLAMA_MODEL:model}).providers,[])
 for(const data of [[],[{...gguf,remote_model:'cloud'}],[{...gguf,remote_host:'remote'}],[{...gguf,size:0}],[{...gguf,name:'another'}]]){
   const urls=[]
   await assert.rejects(planner({GUANLUO_OLLAMA_MODEL:'demo',DEEPSEEK_API_KEY:'test'},async u=>{
     urls.push(u);return Response.json({models:data})
   }).generate(localInput))
   assert.deepEqual(urls,['http://127.0.0.1:11434/api/tags'])
 }
 await assert.rejects(planner({GUANLUO_OLLAMA_MODEL:'demo'},async()=>Response.json({models:[gguf],message:{content:'text'}})).generate(localInput))
})
