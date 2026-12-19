import {createProvider,ProviderError} from './ai-provider.mjs'
import {consultEvidence} from '../src/pocketSearch.js'
import {nodes,adj,pathBetween,opposite} from '../src/graph.js'

const SYSTEM=`你是「观络」图谱问答的顾问助手。用户会提出中医概念、经络穴位、脏腑关系或日常养生咨询。请结合提供的「图谱检索结果」回答；检索结果来自项目图谱的广度优先搜索（BFS，最多5跳）与邻接扩展。
回答要求：
1. 使用简体中文，准确、克制、条理清楚。先用一句话直接回答问题，再分2至4点展开，总长约200至450字。
2. 事实优先级：图谱检索结果优先于通用中医科普常识。涉及图谱中的关系、归属、组成时，必须与检索结果一致，不得编造、颠倒或添加图谱关系，不得编造古籍原文、出处、研究或数据。
3. 图谱检索结果来自待复核教学资料，涉及传统理论时要说明属于传统认识，不等同于现代医学证据；中药归经不能推断药物在人体内的实际分布。
4. 若图谱没有检索到关系路径，但命中了相关概念，可基于通用中医常识谨慎科普，并说明图谱中未找到对应关系；若完全未命中，也如实说明后再给一般性科普。
5. 安全边界：不诊断疾病、不给出辨证结论、不开具处方、不推荐具体药物或剂量、不指导针刺深度或具体针刺操作。用户描述个人症状或询问用药时，只提供一般性科普与就医提示。涉及症状持续加重、胸痛、呼吸困难、意识障碍、大出血、孕产妇或婴幼儿等情况，优先建议及时就医或拨打120。
6. 若检索结果与问题无关，不要硬套，直接基于通用中医常识谨慎回答。回答中不要出现“system”“JSON”等内部提示词。`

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

export function createConsult(env=process.env,request=fetch,{pool}={}){
 const provider=createProvider(env,request,{pool})
 async function ask(input,signal){
  if(!input||typeof input!=='object'||Array.isArray(input))throw new ProviderError('invalid',400)
  const message=cleanText(input.message,1,600)
  const history=cleanHistory(input.history)
  if(!message||!history)throw new ProviderError('invalid',400)
  const evidence=consultEvidence(message,priorFrom(input.prior))
  const messages=[
   {role:'system',content:SYSTEM+'\n\n【图谱检索结果（待复核教学资料，仅作科普参考）】\n'+formatFacts(evidence)},
   ...history,
   {role:'user',content:message}
  ]
  const result=await provider.complete(messages,{maxTokens:900,temperature:.5,thinking:'disabled',signal})
  const usage=result.usage?{
   prompt_tokens:Number(result.usage.prompt_tokens)||0,
   completion_tokens:Number(result.usage.completion_tokens)||0,
   total_tokens:Number(result.usage.total_tokens)||0
  }:null
  return {
   reply:result.content,
   model:result.model,
   configuredModel:provider.config.model,
   usage,
   evidence:{matched:evidence.matched,usedBfs:evidence.usedBfs,notice:evidence.notice||'',anchors:evidence.anchors,edges:evidence.edges.slice(0,12)}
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
 return {ask,handle,status:provider.status,config:provider.config}
}
