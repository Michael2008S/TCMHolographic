export const DEFAULT_MODEL='deepseek-v4.1-flash'
export const DEFAULT_BASE_URL='https://zhenze-huhehaote.cmecloud.cn/tokenplan/v1'
export const DEFAULT_FALLBACK_BASE_URL='https://moma.cmecloud.cn/tokenplan/v1'
const ALLOWED_MODELS=[DEFAULT_MODEL]
const MAX_KEY_COUNT=64

export class ProviderError extends Error{
 constructor(code,status=502){super(code);this.name='ProviderError';this.code=code;this.status=status}
}
const validKey=k=>typeof k==='string'&&/^[\x21-\x7e]{1,512}$/.test(k)

export function parseKeys(value){
 const list=Array.isArray(value)?value:typeof value==='string'?value.split(/[\s,;]+/):[]
 const keys=[]
 for(const item of list){
  const key=typeof item==='string'?item.trim():''
  if(validKey(key)&&!keys.includes(key))keys.push(key)
  if(keys.length>=MAX_KEY_COUNT)break
 }
 return keys
}

export function providerConfig(env=process.env){
 const explicit=env.DEEPSEEK_API_KEY?.trim()
 const pool=env.GUANLUO_AI_KEYS??env.GUANLUO_DEEPSEEK_KEYS??env.GUANLUO_ADVISOR_KEYS??env.DEEPSEEK_API_KEYS??''
 const keys=explicit?parseKeys([explicit]):parseKeys(pool)
 const requested=env.GUANLUO_AI_MODEL?.trim()||env.GUANLUO_DEEPSEEK_MODEL?.trim()||env.GUANLUO_ADVISOR_MODEL?.trim()
 const model=ALLOWED_MODELS.includes(requested)?requested:DEFAULT_MODEL
 const primary=(env.GUANLUO_AI_BASE_URL??env.GUANLUO_DEEPSEEK_BASE_URL??env.DEEPSEEK_BASE_URL??env.GUANLUO_ADVISOR_BASE_URL)?.trim()||DEFAULT_BASE_URL
 const fallbackEnv=env.GUANLUO_AI_FALLBACK_BASE_URL??env.GUANLUO_ADVISOR_FALLBACK_BASE_URL
 const fallback=fallbackEnv===undefined?DEFAULT_FALLBACK_BASE_URL:fallbackEnv.trim()
 const bases=[...new Set([primary,fallback].map(url=>url.replace(/\/+$/,'')).filter(Boolean))]
 return {model,bases,keys,enabled:keys.length>0}
}

function quotaError(data){
 const code=String(data?.error?.code||'').toLowerCase()
 const message=String(data?.error?.message||'')
 return /quota|insufficient|exhaust|balance|billing/.test(code)||/配额|余额|用完|用尽|欠费|不足/.test(message)
}
function retryAfterQuota(){
 const now=new Date()
 const next=new Date(now.getFullYear(),now.getMonth()+1,1,0,0,0,0)
 return Math.max(3600_000,next.getTime()-now.getTime())
}

export function createProvider(env=process.env,request=fetch,{pool}={}){
 const config=providerConfig(env)
 const state=pool||{cooling:new Map(),cursor:0}
 if(!(state.cooling instanceof Map))state.cooling=new Map()
 if(!Number.isInteger(state.cursor))state.cursor=0
 const cooling=state.cooling
 function available(){
  const now=Date.now()
  return config.keys.map((_,index)=>index).filter(index=>(cooling.get(index)||0)<=now)
 }
 function cool(index,kind){
  cooling.set(index,Date.now()+(kind==='quota'?retryAfterQuota():30*60_000))
 }
 function status(){
  return {enabled:config.enabled&&config.bases.length>0,model:config.model,keyCount:config.keys.length,availableKeys:available().length,provider:config.bases.length?'openai-compatible':'none'}
 }
 async function complete(messages,{maxTokens=900,temperature=.6,responseFormat,signal,thinking}={}){
  if(!config.enabled)throw new ProviderError('unconfigured',503)
  if(!config.bases.length)throw new ProviderError('unconfigured',503)
  const now=Date.now()
  const order=[]
  for(let n=0;n<config.keys.length;n++){
   const index=(state.cursor+n)%config.keys.length
   if((cooling.get(index)||0)<=now)order.push(index)
  }
  if(!order.length)throw new ProviderError('limit',429)
  let lastCode='provider',lastStatus=502,networkAttempts=0
  for(const index of order){
   if(signal?.aborted)throw new ProviderError('timeout',502)
   let keyFailed=false,networkForThisKey=false
   for(const base of config.bases){
    if(signal?.aborted)throw new ProviderError('timeout',502)
    if(networkAttempts>=6)break
    const timeout=AbortSignal.timeout(45_000)
    const attemptSignal=signal?AbortSignal.any([signal,timeout]):timeout
    const body={model:config.model,messages,stream:false,max_tokens:maxTokens,temperature}
    if(responseFormat)body.response_format=responseFormat
    if(thinking)body.thinking={type:thinking}
    let response,data
    try{
     response=await request(base+'/chat/completions',{
      method:'POST',redirect:'error',signal:attemptSignal,
      headers:{'Content-Type':'application/json',Authorization:'Bearer '+config.keys[index]},
      body:JSON.stringify(body)
     })
     const raw=await response.text()
     try{data=raw?JSON.parse(raw):null}catch{data=null}
    }catch{
     if(signal?.aborted)throw new ProviderError('timeout',502)
     networkAttempts++;networkForThisKey=true
     lastCode=timeout.aborted?'timeout':'network';lastStatus=502
     continue
    }
    if(response.ok){
     const content=data?.choices?.[0]?.message?.content
     if(typeof content!=='string'||!content.trim()){lastCode='provider';lastStatus=502;continue}
     state.cursor=index
     return {content:content.trim(),model:typeof data.model==='string'?data.model:config.model,usage:data.usage&&typeof data.usage==='object'?data.usage:null}
    }
    if(response.status===401||response.status===403){
     cool(index,'auth');keyFailed=true;lastCode='auth';lastStatus=response.status;break
    }
    if(response.status===429||response.status===402||quotaError(data)){
     cool(index,'quota');keyFailed=true;lastCode='limit';lastStatus=response.status===402?402:429;break
    }
    if(response.status>=500||response.status===408){
     networkAttempts++;networkForThisKey=true;lastCode='provider';lastStatus=502;continue
    }
    throw new ProviderError('provider',response.status)
   }
   if(keyFailed)continue
   if(networkForThisKey&&networkAttempts>=6)break
  }
  throw new ProviderError(lastCode,lastStatus)
 }
 return {config,status,complete}
}
