import {pathToFileURL} from 'node:url'
import {planner} from './planner.mjs'
import {loadEnv} from './load-env.mjs'
import {checkedPlan} from '../src/shotOptions.js'
import {guideText} from '../src/guided.js'

// No arguments = configuration status only. Never echo a provider response,
// environment variable, credential or original network error to the terminal.
export async function checkProvider(args=[],env=process.env,request=fetch,log=console.log){
 const service=planner(env,request)
 const [provider,flag]=args
 const valid=service.providers
 if(!args.length){
   for(const id of ['ollama','deepseek'])log(id+' · '+(valid.includes(id)?'已配置，未联网验证':'未启用或配置不完整'))
   log('未发送请求。实际测试使用固定图谱内容，详见 docs/projection.md。')
   return true
 }
 if(!['deepseek','ollama'].includes(provider)||args.length>2||provider==='ollama'&&flag){
   log('参数不正确。请查阅 docs/projection.md。');return false
 }
 if(provider==='deepseek'&&flag!=='--allow-billing'){
   log('未发出请求。DeepSeek 验证会发送两次固定样例，可能计费，需要明确添加 --allow-billing。');return false
 }
 if(!valid.includes(provider)){
   log('所选模型未启用。请核对本机环境变量和支持的模型名。');return false
 }
 const keys=['organ:lungs','route:LU'],refs=['R03','R04','R05']
 let current='三维分镜'
 try{
   const t=Date.now()
   const shots=await service.generate({provider,keys,consent:true},AbortSignal.timeout(30000))
   const plan=checkedPlan(keys,shots)
   log(provider+' · 分镜通过 · '+plan.length+' 镜 · '+(Date.now()-t)+' 毫秒')
   current='图谱导读'
   const t2=Date.now()
   const picks=await service.guide({provider,refs,consent:true},AbortSignal.timeout(30000))
   const result=guideText(refs,picks)
   log(provider+' · 导读通过 · '+result.lines.length+' 条引用 · '+(Date.now()-t2)+' 毫秒')
   return true
 }catch{
   log(provider+' · '+current+'未通过。请核对服务状态、模型名称、权限和结构化输出支持。')
   return false
 }
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 loadEnv()
 if(!await checkProvider(process.argv.slice(2)))process.exitCode=1
}
