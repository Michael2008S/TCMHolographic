import {createProvider,ProviderError} from './ai-provider.mjs'
import {consultEvidence} from '../src/pocketSearch.js'
import {nodes,adj,pathBetween,opposite,permittedEdge} from '../src/graph.js'
import {mentionByKey,mentionNodeId,describeMention,mentionKinds} from '../src/bodyMentions.js'

const SYSTEM=`你是「观络」图谱问答的顾问助手。用户会提出中医概念、经络穴位、脏腑关系或日常养生咨询。请结合提供的「图谱检索结果」回答；检索结果来自项目图谱的广度优先搜索（BFS，最多5跳）与邻接扩展。
回答要求：
1. 使用简体中文，准确、克制、条理清楚。先用一句话直接回答问题，再分2至4点展开，总长约200至450字。
2. 事实优先级：图谱检索结果优先于通用中医科普常识。涉及图谱中的关系、归属、组成时，必须与检索结果一致，不得编造、颠倒或添加图谱关系，不得编造古籍原文、出处、研究或数据。
3. 图谱检索结果来自待复核教学资料，涉及传统理论时要说明属于传统认识，不等同于现代医学证据；中药归经不能推断药物在人体内的实际分布。
4. 若图谱没有检索到关系路径，但命中了相关概念，可基于通用中医常识谨慎科普，并说明图谱中未找到对应关系；若完全未命中，也如实说明后再给一般性科普。
5. 安全边界：不诊断疾病、不给出辨证结论、不开具处方、不推荐具体药物或剂量、不指导针刺深度或具体针刺操作。用户描述个人症状或询问用药时，只提供一般性科普与就医提示。涉及症状持续加重、胸痛、呼吸困难、意识障碍、大出血、孕产妇或婴幼儿等情况，优先建议及时就医或拨打120。
6. 若检索结果与问题无关，不要硬套，直接基于通用中医常识谨慎回答。回答中不要出现“system”“JSON”等内部提示词。
7. 若提供了「用户@提及的部位资料」，说明用户在三维人体上明确点选了这些部位。回答应围绕这些部位展开，优先引用其中列出的归属、顺序、表里等结构化事实；提及的解剖图层与传统脏腑概念含义不同，不可混用。用户只是在描述位置（例如“这里不舒服”），并不等于给出诊断依据。`

// 校验客户端提交的 @提及：只接受目录内 {kind,id}，最多 6 个，去重。
function cleanMentions(value){
 if(value===undefined)return []
 if(!Array.isArray(value))return null
 const seen=new Set(),result=[]
 for(const m of value.slice(0,12)){
  if(!m||typeof m!=='object')return null
  const kind=cleanText(m.kind,1,16),id=cleanText(m.id,1,16)
  if(!kind||!id||!mentionKinds[kind])return null
  const item=mentionByKey(kind,id)
  if(!item)return null
  const key=kind+':'+id
  if(seen.has(key))continue
  seen.add(key);result.push(item)
  if(result.length>=6)break
 }
 return result
}
// 把 @提及的结构化资料整理成 system 提示中的一段；只有图谱内节点会进入 BFS 检索种子。
function formatMentions(items){
 if(!items.length)return ''
 const lines=['【用户@提及的部位资料（来自本地图谱与目录，待复核，仅作科普参考）】']
 for(const item of items)for(const line of describeMention(item))lines.push('- '+line)
 return lines.join('\n')
}

function cleanText(value,min,max){
 if(typeof value!=='string')return null
 const text=value.trim()
 if(text.length<min||text.length>max)return null
 return text
}
function cleanHistory(value){
 if(value===undefined)return []
 if(!Array.isArray(value))return null
 const result=[]
 for(const item of value.slice(-10)){
  if(!item||typeof item!=='object'||!['user','assistant'].includes(item.role))return null
  const content=cleanText(item.content,1,2000)
  if(!content)return null
  result.push({role:item.role,content})
 }
 let total=result.reduce((sum,item)=>sum+item.content.length,0)
 while(result.length&&total>4000){
  total-=result[0].content.length
  result.shift()
 }
 return result
}
function priorFrom(value){
 if(!value||typeof value!=='object'||Array.isArray(value))return null
 const id=typeof value.id==='string'&&nodes.has(value.id)?value.id:undefined
 const end=typeof value.end==='string'&&nodes.has(value.end)?value.end:undefined
 if(!id)return null
 const list=end?pathBetween(id,end):(adj.get(id)||[]).slice(0,5)
 return {id,end,list,related:end?[end]:[...new Set(list.map(edge=>opposite(edge,id)))]}
}
export function formatFacts(evidence){
 const lines=[]
 if(evidence.anchors.length)lines.push('图谱命中概念：'+evidence.anchors.map(anchor=>anchor.name+'（'+anchor.type+'）').join('、'))
 if(evidence.local?.title)lines.push('本机解析：'+evidence.local.title+(evidence.local.text?.length?'；'+evidence.local.text.join('；'):''))
 if(evidence.usedBfs)lines.push('检索方式：图谱 BFS 广度优先搜索（最多5跳，已过滤禁用配对与症状中转）')
 if(evidence.edges.length){
  lines.push('检索到的关系（方向按资料原方向）：')
  for(const edge of evidence.edges.slice(0,14))lines.push('- '+edge.fromName+' --'+edge.relation+'--> '+edge.toName+'（来源 '+edge.source+(edge.context?'；'+edge.context:'')+'）')
 }else lines.push('图谱未检索到可展示的关系路径。')
 return lines.join('\n')
}

// env 可以是对象，也可以是「返回当前生效配置」的函数：网页保存/删除模型配置后，顾问助手无需重启即可切换。
export function createConsult(env=process.env,request=fetch,{pool}={}){
 const envOf=()=>typeof env==='function'?env():env
 // 按配置内容缓存 provider：网页保存/删除配置后 env 变化即重建；未变化时复用，冷却状态由共享的 pool 保留。
 let cachedKey,provider
 const current=()=>{
  const e=envOf()
  const key=JSON.stringify([e.DEEPSEEK_API_KEY??'',e.GUANLUO_DEEPSEEK_MODEL??'',e.GUANLUO_AI_KEYS??'',e.GUANLUO_AI_MODEL??'',e.GUANLUO_AI_BASE_URL??'',e.GUANLUO_AI_FALLBACK_BASE_URL??''])
  if(!provider||key!==cachedKey){provider=createProvider(e,request,{pool});cachedKey=key}
  return provider
 }
 async function ask(input,signal){
  if(!input||typeof input!=='object'||Array.isArray(input))throw new ProviderError('invalid',400)
   const message=cleanText(input.message,1,600)
   const history=cleanHistory(input.history)
   const mentions=cleanMentions(input.mentions)
   if(!message||!history||!mentions)throw new ProviderError('invalid',400)
   const evidence=consultEvidence(message,priorFrom(input.prior),mentions.map(mentionNodeId).filter(Boolean))
   const schema=formatMentions(mentions)
   const messages=[
   {role:'system',content:SYSTEM+'\n\n'+schema+(schema?'\n\n':'')+'【图谱检索结果（待复核教学资料，仅作科普参考）】\n'+formatFacts(evidence)},
   ...history,
   {role:'user',content:message}
   ]
  const result=await current().complete(messages,{maxTokens:900,temperature:.5,thinking:'disabled',signal})
  const usage=result.usage?{
   prompt_tokens:Number(result.usage.prompt_tokens)||0,
   completion_tokens:Number(result.usage.completion_tokens)||0,
   total_tokens:Number(result.usage.total_tokens)||0
  }:null
  return {
   reply:result.content,
   model:result.model,
   configuredModel:current().config.model,
   usage,
   evidence:{matched:evidence.matched,usedBfs:evidence.usedBfs,notice:evidence.notice||'',anchors:evidence.anchors,edges:evidence.edges.slice(0,12),
    mentions:mentions.map(item=>({kind:item.kind,id:item.id,name:item.name}))}
  }
 }
 let busy=false
 async function handle(req,res,address,token){
  const send=(code,data={})=>{
   if(res.destroyed)return
   res.writeHead(code,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'})
   res.end(JSON.stringify(data))
  }
  const size=Number(req.headers['content-length'])
  if(req.method!=='POST'||req.headers.origin!=='http://'+address||req.headers['x-guanluo']!==token||
    req.headers['content-type']!=='application/json'||!(size>0&&size<=16384))return send(403)
  if(busy)return send(429,{error:'busy'})
  busy=true
  const abort=new AbortController()
  res.once('close',()=>abort.abort())
  try{
   let raw=''
   for await(const part of req)raw+=part
   let input
   try{input=JSON.parse(raw)}catch{return send(400,{error:'invalid'})}
   if(!input||typeof input!=='object'||Array.isArray(input))return send(400,{error:'invalid'})
   const job=AbortSignal.any([abort.signal,AbortSignal.timeout(55_000)])
   try{
    const result=await ask(input,job)
    return send(200,result)
   }catch(error){
    if(abort.signal.aborted)return
    if(error instanceof ProviderError)return send(error.status,{error:error.code})
    return send(502,{error:'provider'})
   }
  }catch{if(!res.destroyed)send(400,{error:'invalid'})}
  finally{busy=false}
 }
 return {ask,handle,status:()=>current().status,get config(){return current().config}}
}
