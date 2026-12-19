import {chat as flashChat} from './chat.mjs'
import {localChat,localName} from './ollama.mjs'
import {createProvider} from './ai-provider.mjs'
import {guideSpec,guideText} from '../src/guided.js'
import {shotSchema,fromSettings} from './shotSchema.mjs'
import {options,checkedPlan} from '../src/shotOptions.js'

const system='编排三维科普分镜。只输出 JSON 对象，如 {"shots":[{"index":0,"seconds":6,"view":"auto","axis":"z"}]}。依次保留所有 required 镜头，每个索引只能出现一次。可穿插紧密相关的可选镜头帮助理解，最多六个镜头。每镜 4 到 20 整秒，循行宜较长。观察视角 view 只选 auto、front、rear、side。剖面 axis 只选 x、y、z，分别为矢状、横断、冠状。不要写说明。'
function parseJson(text){
 const raw=String(text||'').trim().replace(/^```(?:json)?\s*/i,'').replace(/\s*```$/,'')
 return JSON.parse(raw)
}
export function planner(env=process.env,request=fetch,providerOptions={}){
 const ai=createProvider(env,request,providerOptions)
 const ollama=env.GUANLUO_OLLAMA_MODEL?.trim()
 const model=ai.config.model
 const providers=[]
 if(localName(ollama))providers.push('ollama')
 if(ai.config.enabled)providers.push('deepseek')
 async function run({provider,consent},{messages,format},signal){
   if(!providers.includes(provider)||consent!==true)throw Error('disabled')
   if(provider==='deepseek'){
     const data=await ai.complete(messages,{maxTokens:600,temperature:.6,responseFormat:{type:'json_object'},thinking:'disabled',signal})
     return parseJson(data.content)
   }
   if(provider==='ollama')return localChat(request,ollama,messages,format,signal)
 }
 async function guide(input,signal){
   const {refs}=input
   const picks=await run(input,guideSpec(refs),signal)
   guideText(refs,picks)
   return picks
 }
 async function generate(input,signal){
   const {keys,provider}=input,choices=options(keys)
   const spec=provider==='deepseek'?
     {messages:[{role:'system',content:system},{role:'user',content:JSON.stringify(choices)}]}:
     shotSchema(keys,choices)
   const data=await run(input,spec,signal)
   const shots=provider==='deepseek'?data.shots:fromSettings(spec.format,keys,data)
   checkedPlan(keys,shots)
   return shots.map(({index,seconds,view,axis})=>({index,seconds,view,axis}))
 }
 const sleepFlash=providers.includes('deepseek')&&['deepseek-flash','deepseek-v4.1-flash'].includes(model)
 let busy=false
 async function handle(req,res,address,token){
   res.setHeader('Cache-Control','no-store')
   const reject=status=>{res.writeHead(status);res.end()}
   const chat=req.url==='/chat'
   if(chat&&!sleepFlash)return reject(403)
   const len=Number(req.headers['content-length'])
   if(req.method!=='POST'||req.headers.origin!=='http://'+address||req.headers['x-guanluo']!==token||
      req.headers['content-type']!=='application/json'||!(len>0&&len<=(chat?12288:1024)))return reject(403)
   if(busy)return reject(429)
   busy=true
   const abort=new AbortController()
   res.once('close',()=>abort.abort())
   try{
     req.setEncoding('utf8')
     let raw=''
     for await(const part of req)raw+=part
     const job=AbortSignal.any([abort.signal,AbortSignal.timeout(chat?26000:30000)])
     const input=JSON.parse(raw)
     const result=chat?await flashChat(input,run,job):req.url==='/guide'?{picks:await guide(input,job)}:{shots:await generate(input,job)}
     res.writeHead(200,{'Content-Type':'application/json'})
     res.end(JSON.stringify(result))
   }catch{if(!res.destroyed)reject(502)}
   finally{busy=false}
 }
 return {providers,sleepFlash,generate,guide,handle,config:ai.config,status:ai.status}
}
