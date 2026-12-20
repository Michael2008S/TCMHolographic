import {planner} from './planner.mjs'
import {keyStore} from './deepseek-store.mjs'
import {DEFAULT_BASE_URL,DEFAULT_FALLBACK_BASE_URL,DEFAULT_MODEL,normalizeModel,validModel} from './ai-provider.mjs'

const validKey=k=>typeof k==='string'&&/^[\x21-\x7e]{8,512}$/.test(k)
// 接口地址须为 https；本机回环地址允许 http，便于接入本地网关。禁止带用户名密码或查询串。
export function validBaseUrl(value){
 if(typeof value!=='string')return null
 let url
 try{url=new URL(value.trim())}catch{return null}
 const loopback=['localhost','127.0.0.1','[::1]'].includes(url.hostname)
 if(url.protocol!=='https:'&&!(url.protocol==='http:'&&loopback))return null
 if(url.username||url.password||url.search||url.hash)return null
 return url.href.replace(/\/+$/,'')
}
export async function deepseekSettings(store=keyStore(),env=process.env,request=fetch,options={}){
 let saved=null,locked=false,busy=false
 try{
  const config=await store.load()
  // 旧版记录只保存单一模型名，这里统一按「合法模型名 + 合法密钥」校验，不再限定具体型号。
  if(config&&(!validModel(config.model)||!validKey(config.key)))throw Error('config')
  saved=config
 }catch{locked=true}
 // 自定义接口地址：不带回退域名（用户指定的端点不应静默改投其它服务）。
 const build=c=>{
  const base=c?.baseUrl
  // 同时覆盖 GUANLUO_AI_MODEL：providerConfig 优先读它（.env.example 推荐的也是它），否则网页保存的模型名会被环境变量盖掉。
  return planner({...env,...(c?{DEEPSEEK_API_KEY:c.key,GUANLUO_DEEPSEEK_MODEL:c.model,GUANLUO_AI_MODEL:c.model}:{}),
    ...(base?{GUANLUO_AI_BASE_URL:base,GUANLUO_AI_FALLBACK_BASE_URL:''}:{})},request,c?undefined:options)
 }
 let current=build(saved)
 const effectiveBase=()=>saved?.baseUrl||env.GUANLUO_AI_BASE_URL?.trim()||env.GUANLUO_DEEPSEEK_BASE_URL?.trim()||env.DEEPSEEK_BASE_URL?.trim()||env.GUANLUO_ADVISOR_BASE_URL?.trim()||DEFAULT_BASE_URL
 const status=()=>({
  source:saved?'device':current.providers.includes('deepseek')?'env':'none',
  model:saved?.model||normalizeModel(env.GUANLUO_AI_MODEL??env.GUANLUO_DEEPSEEK_MODEL),
  baseUrl:effectiveBase(),defaultBaseUrl:DEFAULT_BASE_URL,fallbackBaseUrl:DEFAULT_FALLBACK_BASE_URL,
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
      // 配置已变：旧密钥的冷却状态不再适用，避免新配置被旧密钥的「额度耗尽」误伤。
      options.pool?.cooling?.clear?.()
      return send(200,status())
    }
    if(!['test','save'].includes(action))return send(400)
    // 模型名可自定；留空沿用已保存或默认的模型名。密钥可留空沿用已保存的密钥。
    const modelName=model===undefined||model===null||model===''?(saved?.model||DEFAULT_MODEL):normalizeModel(model,'')
    if(!validModel(modelName))return send(400,{error:'model'})
    if(key!==undefined&&typeof key!=='string')return send(400,{error:'key'})
    if(input.baseUrl!==undefined&&typeof input.baseUrl!=='string')return send(400,{error:'base'})
    // 留空表示恢复默认接口地址；否则必须是合法的 https（或本机 http）地址。
    const base=input.baseUrl?.trim()?validBaseUrl(input.baseUrl):''
    if(input.baseUrl?.trim()&&!base)return send(400,{error:'base'})
    const candidate={model:modelName,key:(key??'').trim()||saved?.key,baseUrl:base}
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
    // 配置已变：清掉旧密钥的冷却状态，让新密钥立即可用。
    options.pool?.cooling?.clear?.()
    return send(200,{...status(),warning})
   }catch{return send(400)}
   finally{busy=false}
 }
 // 当前生效的云端环境：网页保存的模型/密钥/地址优先，其次环境变量。供 /consult 等其它入口复用，避免各入口各自读 process.env 造成配置不一致。
 const cloudEnv=()=>({...env,...(saved?{DEEPSEEK_API_KEY:saved.key,GUANLUO_DEEPSEEK_MODEL:saved.model,GUANLUO_AI_MODEL:saved.model}:{}),
   ...(saved?.baseUrl?{GUANLUO_AI_BASE_URL:saved.baseUrl,GUANLUO_AI_FALLBACK_BASE_URL:''}:{})})
 return {handle,get plans(){return current},get cloudEnv(){return cloudEnv()}}
}
