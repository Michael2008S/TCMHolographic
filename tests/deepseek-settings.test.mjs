import test from 'node:test'
import assert from 'node:assert/strict'
import {Readable} from 'node:stream'
import {EventEmitter} from 'node:events'
import {mkdtemp,readFile,rm} from 'node:fs/promises'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {deepseekSettings} from '../tools/deepseek-settings.mjs'
import {keyStore,systemVault} from '../tools/deepseek-store.mjs'
import {providerConfig} from '../tools/ai-provider.mjs'

const address='127.0.0.1:12345',token='test-session'
async function call(settings,body,headers={}){
 const raw=JSON.stringify(body)
 const req=Object.assign(Readable.from([raw]),{method:'POST',headers:{
   'content-type':'application/json','content-length':Buffer.byteLength(raw),origin:'http://'+address,'x-guanluo':token,...headers
 }})
 const res=Object.assign(new EventEmitter(),{
   writeHead(status,h){this.status=status;assert.equal(h['Cache-Control'],'no-store')},
   end(data){this.data=JSON.parse(data);assert(!data.includes('test-credential'))}
 })
 await settings.handle(req,res,address,token)
 return {status:res.status,...res.data}
}
test('DeepSeek 设置隔离、验证、更新、恢复与移除',async t=>{
 const dir=await mkdtemp(join(tmpdir(),'guanluo-ds-'))
 t.after(()=>rm(dir,{recursive:true,force:true}))
 const vault=new Map()
 let fail=false,calls=0
 const store=keyStore(dir,{name:'demo',async save(id,key){vault.set(id,key)},
   async load(r){return fail?'broken':vault.get(r.slot)},async remove(r){vault.delete(r.slot)}})
 const request=async(url,opts)=>{
  calls++
  assert.equal(opts.redirect,'error')
  const body=JSON.parse(opts.body)
  if(custom){
   assert.equal(url,'https://api.example.com/v1/chat/completions')
   assert.equal(body.model,'qwen-plus')
   assert(!('thinking' in body),'非 DeepSeek 模型不附带 thinking 字段')
  }else{
   assert.equal(url,'https://zhenze-huhehaote.cmecloud.cn/tokenplan/v1/chat/completions')
   assert.equal(body.model,'deepseek-v4.1-flash')
   assert.equal(body.thinking?.type,'disabled')
  }
  if(opts.headers.Authorization==='Bearer test-credential-bad')return new Response('test-credential-bad',{status:401})
  assert.equal(opts.headers.Authorization,'Bearer test-credential')
  return Response.json({choices:[{message:{content:JSON.stringify({shots:[{index:0,seconds:7},{index:1,seconds:9}]})}}]})
 }
 let custom=false
 const make=()=>deepseekSettings(store,{GUANLUO_OLLAMA_MODEL:'demo'},request)
 let settings=await make()
 const first={action:'save',key:'test-credential',model:'deepseek-v4.1-flash'}
 for(const bad of [{origin:'https://example.com'},{'x-guanluo':'bad'},{'content-type':'text/plain'},{'content-length':9999}])
   assert.equal((await call(settings,first,bad)).status,403)
 // 模型名可自定，但格式非法（含空格、中文、超长）或接口地址非法一律 400；留空则沿用已保存或默认模型。
 for(const model of ['bad model','模型','x'.repeat(129)])assert.equal((await call(settings,{...first,model})).status,400)
 for(const baseUrl of ['http://api.example.com/v1','https://user:pw@api.example.com/v1','https://api.example.com/v1?x=1','ftp://x','not a url'])
   assert.equal((await call(settings,{...first,baseUrl})).status,400)
 assert.equal((await call(settings,{...first,action:'test'})).status,403)
 assert.equal(calls,0)
 assert.equal((await call(settings,{...first,action:'test',consent:true})).ok,true)
 assert.equal(vault.size,0)
 assert.equal((await call(settings,first)).source,'device')
 assert.deepEqual(settings.plans.providers,['ollama','deepseek'])
 assert(!(await readFile(join(dir,'deepseek.json'),'utf8')).includes(first.key))
 settings=await make()
 assert.equal((await call(settings,{action:'status'})).model,first.model)
 assert.equal((await call(settings,{...first,action:'test',key:'test-credential-bad',consent:true})).error,'auth')
 assert.equal((await call(settings,{...first,action:'test',key:'',consent:true})).ok,true)
 fail=true
 assert.equal((await call(settings,{...first,key:'test-credential-new'})).error,'vault')
 fail=false
 assert.equal((await store.load()).key,first.key)
 assert.equal((await call(settings,{...first,key:'',model:'deepseek-v4.1-flash'})).model,'deepseek-v4.1-flash')
 assert.equal(vault.size,1)
 // 自定义模型名称与接口地址：测试走新地址，保存后重启仍能读回；留空密钥沿用已保存值。
 custom=true
 const customCfg={action:'test',key:'test-credential',model:'qwen-plus',baseUrl:'https://api.example.com/v1',consent:true}
 assert.equal((await call(settings,customCfg)).ok,true)
 assert.equal((await call(settings,{...customCfg,action:'save'})).model,'qwen-plus')
 assert.equal((await call(settings,{action:'status'})).baseUrl,'https://api.example.com/v1')
 assert.equal((await store.load()).baseUrl,'https://api.example.com/v1')
 settings=await make()
 assert.equal((await call(settings,{action:'status'})).model,'qwen-plus')
 assert.equal((await call(settings,{...customCfg,action:'save',key:''})).model,'qwen-plus')
 assert.equal((await store.load()).key,'test-credential')
 // 留空模型名沿用已保存值；留空接口地址恢复默认。
 assert.equal((await call(settings,{...customCfg,action:'save',model:'',baseUrl:''})).model,'qwen-plus')
 assert.equal((await call(settings,{action:'status'})).baseUrl,'https://zhenze-huhehaote.cmecloud.cn/tokenplan/v1')
 custom=false
 assert.equal((await call(settings,{action:'clear'})).source,'none')
 assert.equal(vault.size,0)
 assert.deepEqual((await make()).plans.providers,['ollama'])
 assert.equal(calls,4)
})
test('钥匙串命令不把密钥放入参数',async()=>{
 let encoded
 const key='test-credential'
 const vault=systemVault('darwin',async(file,args,input)=>{
   assert.equal(file,'/usr/bin/security')
   assert(!args.join(' ').includes(key))
   if(input)encoded=input.trim().split(' ').at(-1)
   else return encoded
 })
 await vault.save('test',key)
 assert.equal(await vault.load({slot:'test'}),key)
})

test('网页保存的模型名优先于环境变量 GUANLUO_AI_MODEL（.env.example 推荐设置的正是它）',async t=>{
 const dir=await mkdtemp(join(tmpdir(),'guanluo-ds-model-'))
 t.after(()=>rm(dir,{recursive:true,force:true}))
 const vault=new Map()
 const store=keyStore(dir,{name:'demo',async save(id,key){vault.set(id,key)},
   async load(r){return vault.get(r.slot)},async remove(r){vault.delete(r.slot)}})
 // 模拟 .env 里设置了 GUANLUO_AI_MODEL：网页保存的模型名不应被它盖掉
 const env={GUANLUO_AI_MODEL:'deepseek-v4.1-flash'}
 const settings=await deepseekSettings(store,env,async()=>{throw Error('offline')},{})
 const saved=await call(settings,{action:'save',model:'qwen-plus',key:'test-credential-1234',baseUrl:'https://api.example.com/v1'})
 assert.equal(saved.status,200)
 assert.equal(saved.model,'qwen-plus')
 // 实际生效配置（/consult 与分镜计划复用 cloudEnv）必须是网页保存值，而不是环境变量
 const live=providerConfig(settings.cloudEnv)
 assert.equal(live.model,'qwen-plus')
 assert.equal(live.bases[0],'https://api.example.com/v1')
})
