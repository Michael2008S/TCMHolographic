import {planner} from './planner.mjs'
import {keyStore} from './deepseek-store.mjs'

const models=['deepseek-flash','deepseek-v4-pro']
const validKey=k=>typeof k==='string'&&/^[\x21-\x7e]{8,512}$/.test(k)
export async function deepseekSettings(store=keyStore(),env=process.env,request=fetch){
 let saved=null,locked=false,busy=false
 try{
   const config=await store.load()
   if(config&&(!models.includes(config.model)||!validKey(config.key)))throw Error('config')
   saved=config
 }catch{locked=true}
 const build=c=>planner(c?{GUANLUO_OLLAMA_MODEL:env.GUANLUO_OLLAMA_MODEL,DEEPSEEK_API_KEY:c.key,GUANLUO_DEEPSEEK_MODEL:c.model}:env,request)
 let current=build(saved)
 const status=()=>({
   source:saved?'device':current.providers.includes('deepseek')?'env':'none',
   model:saved?.model||(models.includes(env.GUANLUO_DEEPSEEK_MODEL)?env.GUANLUO_DEEPSEEK_MODEL:models[0]),
   storage:store.name,locked,providers:current.providers
 })
 async function handle(req,res,address,token){
   const send=(code,data={})=>{
     if(res.destroyed)return
     res.writeHead(code,{'Content-Type':'application/json','Cache-Control':'no-store'})
     res.end(JSON.stringify(data))
   }
   const size=Number(req.headers['content-length'])
   if(req.method!=='POST'||req.headers.origin!=='http://'+address||req.headers['x-guanluo']!==token||
     req.headers['content-type']!=='application/json'||!(size>0&&size<=2048))return send(403)
   if(busy)return send(429,{error:'busy'})
   busy=true
   const abort=new AbortController()
   res.once('close',()=>abort.abort())
   try{
     let raw=''
     for await(const part of req)raw+=part
     const input=JSON.parse(raw)
     if(!input||typeof input!=='object'||Array.isArray(input))return send(400)
     const {action,model,key,consent}=input
     if(action==='status')return send(200,status())
     if(action==='clear'){
       try{await store.clear()}catch{return send(503,{error:'vault'})}
       saved=null;locked=false;current=build(null)
       return send(200,status())
     }
     if(!['test','save'].includes(action)||!models.includes(model)||typeof key!=='string')return send(400)
     const candidate={model,key:key.trim()||saved?.key}
     if(!validKey(candidate.key))return send(400,{error:'key'})
     if(action==='test'){
       if(consent!==true)return send(403)
       const signal=AbortSignal.any([abort.signal,AbortSignal.timeout(30000)])
       try{
         await build(candidate).generate({provider:'deepseek',consent:true,keys:['organ:lungs','route:LU']},signal)
         return send(200,{ok:true})
       }catch(e){
         const error=signal.aborted?'timeout':({401:'auth',402:'balance',403:'denied',429:'limit'})[e.status]||'provider'
         return send(502,{error})
       }
     }
     if(locked)return send(503,{error:'vault'})
     let warning
     try{warning=await store.save(candidate)}catch{return send(503,{error:'vault'})}
     saved=candidate;current=build(saved)
     return send(200,{...status(),warning})
   }catch{return send(400)}
   finally{busy=false}
 }
 return {handle,get plans(){return current}}
}
