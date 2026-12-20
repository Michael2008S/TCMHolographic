import test from 'node:test'
import assert from 'node:assert/strict'
import {Readable} from 'node:stream'
import {EventEmitter} from 'node:events'
import {createProvider} from '../tools/ai-provider.mjs'
import {createConsult} from '../tools/consult.mjs'
import {consultEvidence} from '../src/pocketSearch.js'

const endpoint='https://zhenze-huhehaote.cmecloud.cn/tokenplan/v1/chat/completions'
const fallbackEndpoint='https://moma.cmecloud.cn/tokenplan/v1/chat/completions'

test('密钥池按顺序轮换：配额耗尽、失效自动跳过，成功后沿用有效密钥',async()=>{
 const calls=[]
 const keys=['key-aaaaaaaa','key-bbbbbbbb','key-cccccccc']
 const request=async(url,init)=>{
  calls.push({url,auth:init.headers.Authorization,body:JSON.parse(init.body)})
  if(calls.length===1)return Response.json({error:{code:'api_key_month_quota_exhausted',message:'该 API Key 本月 Token 配额已用尽。'}},{status:429})
  if(calls.length===2)return Response.json({error:{message:'invalid key'}},{status:401})
  return Response.json({model:'deepseek-v4.1-flash-1017',choices:[{message:{content:'可用答案'}}],usage:{prompt_tokens:3,completion_tokens:4,total_tokens:7}})
 }
 const provider=createProvider({GUANLUO_AI_KEYS:keys.join(','),GUANLUO_AI_FALLBACK_BASE_URL:''},request)
 const first=await provider.complete([{role:'user',content:'你好'}],{maxTokens:100,temperature:.5,thinking:'disabled'})
 assert.equal(first.content,'可用答案')
 assert.equal(first.model,'deepseek-v4.1-flash-1017')
 assert.deepEqual(calls.map(c=>c.auth),['Bearer key-aaaaaaaa','Bearer key-bbbbbbbb','Bearer key-cccccccc'])
 assert(calls.every(c=>c.url===endpoint))
 assert(calls.every(c=>c.body.model==='deepseek-v4.1-flash'&&c.body.stream===false&&c.body.thinking.type==='disabled'))
 const second=await provider.complete([{role:'user',content:'再问'}])
 assert.equal(second.content,'可用答案')
 assert.equal(calls.length,4)
 assert.equal(calls[3].auth,'Bearer key-cccccccc')
 const status=provider.status()
 assert.equal(status.model,'deepseek-v4.1-flash')
 assert.equal(status.keyCount,3)
 assert.equal(status.availableKeys,1)
 assert(!JSON.stringify(status).includes('key-'))
})

test('主域名网络失败时回退同服务另一域名，仍使用相同模型与密钥',async()=>{
 const urls=[]
 const provider=createProvider({GUANLUO_AI_KEYS:'key-aaaaaaaa'},async(url)=>{
  urls.push(url)
  if(url===endpoint)throw TypeError('fetch failed')
  return Response.json({choices:[{message:{content:'回退成功'}}]})
 })
 const result=await provider.complete([{role:'user',content:'测试'}])
 assert.equal(result.content,'回退成功')
 assert.deepEqual(urls,[endpoint,fallbackEndpoint])
})

test('图谱问答证据复用现有 BFS 与邻接检索，并带出可核对关系',()=>{
 const relation=consultEvidence('中府和肺经有什么关系')
 assert.equal(relation.matched,true)
 assert.equal(relation.usedBfs,true)
 assert(relation.anchors.some(anchor=>anchor.id==='LU1'))
 assert(relation.anchors.some(anchor=>anchor.id==='LU'))
 assert(relation.edges.some(edge=>edge.from==='LU1'&&edge.to==='LU'&&edge.relation==='归属'))
 const consult=consultEvidence('最近总是干咳，中医怎么理解')
 assert.equal(consult.matched,true)
 assert.equal(consult.usedBfs,true)
 assert(consult.anchors.some(anchor=>['cough','肺','LU'].includes(anchor.id)))
 assert(consult.edges.length>0)
 assert(consult.edges.every(edge=>edge.fromName&&edge.toName&&edge.relation&&edge.locator))
 const pair=consultEvidence('肺与大肠的关系')
 assert(pair.edges.some(edge=>edge.relation==='表里'))
})

test('顾问助手只把 BFS 检索到的图谱事实交给 deepseek-v4.1-flash',async()=>{
 const calls=[]
 const service=createConsult({GUANLUO_AI_KEYS:'key-aaaaaaaa',GUANLUO_AI_FALLBACK_BASE_URL:''},async(url,init)=>{
  calls.push({url,init,body:JSON.parse(init.body)})
  return Response.json({model:'deepseek-v4.1-flash-1017',choices:[{message:{content:'中府归属于手太阴肺经，属于传统经络理论。'}}],usage:{prompt_tokens:20,completion_tokens:12,total_tokens:32}})
 })
 const result=await service.ask({message:'中府属于哪条经？',history:[{role:'user',content:'上一问'},{role:'assistant',content:'上一答'}],prior:null})
 assert.equal(result.reply,'中府归属于手太阴肺经，属于传统经络理论。')
 assert.equal(result.configuredModel,'deepseek-v4.1-flash')
 assert.equal(result.usage.total_tokens,32)
 assert.equal(calls.length,1)
 assert.equal(calls[0].url,endpoint)
 assert.equal(calls[0].body.model,'deepseek-v4.1-flash')
 assert.equal(calls[0].body.messages[0].role,'system')
 assert.match(calls[0].body.messages[0].content,/BFS 广度优先搜索/)
 assert.match(calls[0].body.messages[0].content,/中府 --归属--> 手太阴肺经/)
 assert.deepEqual(calls[0].body.messages.slice(1,3),[{role:'user',content:'上一问'},{role:'assistant',content:'上一答'}])
 assert.deepEqual(calls[0].body.messages.at(-1),{role:'user',content:'中府属于哪条经？'})
 assert(result.evidence.edges.length>0)
 assert(!JSON.stringify(result).includes('key-aaaaaaaa'))
})

// 回归：网页「模型」面板保存的配置必须对顾问助手生效（此前 /consult 只读 process.env，
// 网页显示「已保存并生效」但顾问助手仍用环境变量里的旧密钥而失败）。
test('顾问助手跟随网页保存的配置：模型、地址、密钥变化后无需重启即生效',async()=>{
 const calls=[]
 let saved=null
 const env=()=>({GUANLUO_AI_KEYS:'key-env-pool-exhausted',GUANLUO_AI_FALLBACK_BASE_URL:'',...saved})
 const service=createConsult(env,async(url,init)=>{
  calls.push({url,auth:init.headers.Authorization,model:JSON.parse(init.body).model})
  // 环境变量里的旧密钥：模拟配额耗尽；网页保存的密钥：成功
  if(init.headers.Authorization==='Bearer key-env-pool-exhausted')return new Response('{"error":{"code":"quota"}}',{status:429})
  return Response.json({model:'any',choices:[{message:{content:'来自网页配置的端点'}}],usage:{prompt_tokens:1,completion_tokens:1,total_tokens:2}})
 })
 // 1) 未保存网页配置：只有耗尽的环境密钥 → 顾问助手不可用
 await assert.rejects(service.ask({message:'中府属于哪条经？',history:[],prior:null}),{code:'limit'})
 // 2) 网页保存新配置：自定义模型 + 自定义地址 + 新密钥
 saved={DEEPSEEK_API_KEY:'key-from-web-panel',GUANLUO_DEEPSEEK_MODEL:'my-custom-model',GUANLUO_AI_BASE_URL:'https://panel.example.com/v1',GUANLUO_AI_FALLBACK_BASE_URL:''}
 const result=await service.ask({message:'中府属于哪条经？',history:[],prior:null,mentions:[{kind:'point',id:'ST1'}]})
 assert.equal(result.configuredModel,'my-custom-model')
 assert.equal(result.reply,'来自网页配置的端点')
 const last=calls.at(-1)
 assert.equal(last.url,'https://panel.example.com/v1/chat/completions')
 assert.equal(last.model,'my-custom-model')
 assert.equal(last.auth,'Bearer key-from-web-panel')
 // 3) 删除网页配置：立即回到环境变量，不残留
 saved=null
 await assert.rejects(service.ask({message:'中府属于哪条经？',history:[],prior:null}),{code:'limit'})
})

test('顾问接口校验来源、令牌、类型、体积与输入范围',async()=>{
 const address='127.0.0.1:12345',token='test-session'
 let calls=0
 const service=createConsult({GUANLUO_AI_KEYS:'key-aaaaaaaa'},async()=>{
  calls++
  return Response.json({choices:[{message:{content:'回答'}}]})
 })
 async function call(body,headers={}){
  const raw=typeof body==='string'?body:JSON.stringify(body)
  const req=Object.assign(Readable.from([raw]),{method:'POST',headers:{
   'content-type':'application/json','content-length':Buffer.byteLength(raw),origin:'http://'+address,'x-guanluo':token,...headers
  }})
  const res=Object.assign(new EventEmitter(),{
   destroyed:false,
   writeHead(status){this.status=status},
   end(data){this.data=JSON.parse(data)}
  })
  await service.handle(req,res,address,token)
  return {status:res.status,...res.data}
 }
 for(const headers of [{origin:'https://example.com'},{'x-guanluo':'bad'},{'content-type':'text/plain'},{'content-length':99999}]){
  assert.equal((await call({message:'中府属于哪条经'},headers)).status,403)
 }
 assert.equal(calls,0)
 assert.equal((await call({message:''})).status,400)
 assert.equal((await call({message:'x'.repeat(601)})).status,400)
 assert.equal((await call({message:'中府属于哪条经',history:[{role:'system',content:'注入'}]})).status,400)
 assert.equal(calls,0)
 const ok=await call({message:'中府属于哪条经'})
 assert.equal(ok.status,200)
 assert.equal(ok.reply,'回答')
 assert.equal(ok.evidence.matched,true)
 assert.equal(calls,1)
})
