import {routeIntent,displayText,blockedDemo,displaySubjects,forkIntent} from './navigation.js'
import {relationPhrase,nodes,adj,findNodes,opposite,pathBetween,permittedEdge,graphTopics,sources} from './graph.js'
import {normalize,parseQuery} from './knowledge.js'
import {topicText} from './chatKnowledge.js'

// Local nearest-neighbour retrieval over curated paraphrases. Require shared
// character pairs and a margin over the next topic before using a fuzzy hit.
function grams(s){
 const a=new Set()
 for(let i=0;i<s.length-1;i++)a.add(s.slice(i,i+2))
 return a
}
const examples=Object.entries(graphTopics).map(([id,list])=>[id,list.map(t=>grams(normalize(t)))])
export function nearestTopic(text){
 const query=grams(text)
 if(query.size<3)return
 const scores=examples.map(([id,list])=>[id,Math.max(...list.map(g=>{
  const common=[...query].filter(x=>g.has(x)).length
  return common/Math.sqrt(g.size*query.size)
 }))]).sort((a,b)=>b[1]-a[1])
 if(scores[0][1]>=.68&&scores[0][1]-scores[1][1]>.12)return scores[0][0]
}
function term(s,prior){
 if(/^(它|这个|这条经|这个穴位|上一个)$/.test(s))return prior
 const hits=findNodes(s)
 return hits.length===1?hits[0].id:undefined
}
export function answer(raw,prior){
 const intent=routeIntent(raw)
 const q=topicText(displayText(raw))
 const kind=parseQuery(q).key
 if(kind==='safety'||/怎么办|推荐|能否吃|针法|几毫升|帮我看病|治病/.test(q))return {notice:'这里仅供图谱探索，不能判断个人病情、推荐用药或指导针刺。'}
 if(kind==='distribution')return {notice:'中药归经是传统理论，不能据此判断药物在体内的实际分布。'}
 const fork=forkIntent(q)
 const clean=fork?'肺经':intent?intent.route.name:relationPhrase(q).replace(/^(请问|请|想了解|介绍一下|看看|展示|查看|讲讲|那|再说说)+/,'')
  .replace(/(之间|有什么|是什么|有哪些|有何|什么|的关系|关系|关联|联系|相连|如何连接|图谱|呢|吗|有关)/g,'').replace(/的$/,'')
 const selected=displaySubjects(raw)
 const parts=clean.split(/和|与|跟|到|→/)
 let id,end,matched=false
 if(selected.length&&selected.length<=2&&!intent){
   id=selected[0].id
   if(selected[1]&&selected[1].id!==id)end=selected[1].id
 }else if(parts.length===2){
  id=term(parts[0],prior)
  end=term(parts[1],prior)
  if(!parts[0])id=prior
  if(!id||!end||id===end)return {notice:'请写出两个不同的图谱名称，例如「中府与肺经有什么关系」。'}
 }else{
  id=term(clean.replace(/(属于哪条经|归哪条经|归哪几经|归哪一经|归经|归属|的表里|的起点|的终点|的支脉)$/,''),prior)
  if(!id){id=nearestTopic(q);matched=!!id}
 }
 if(!nodes.has(id))return {notice:'暂未找到明确的图谱条目。试试「中府」「肺经」或「肺与大肠的关系」。'}
 let list=end?pathBetween(id,end):adj.get(id)
 if(!end){
  const intent=/表里/.test(q)?/表里/:/归属|属于哪|归哪|归经/.test(q)?/归属|归经/:/支脉/.test(q)?/支脉/:/起点/.test(q)?/起于|始于/:/终点/.test(q)?/止于/:null
  if(fork)list=list.filter(e=>/支脉/.test(e.relation)||(!/支脉/.test(q)||q.includes('主线'))&&e.relation==='主线止于')
  else if(intent)list=list.filter(e=>intent.test(e.relation))
  list=list.slice(0,5)
 }
 if(!list.length)return {notice:'图谱没有可展示的对应路径，不能由此推断医疗结论。'}
 const name=k=>nodes.get(k).name
 const text=list.map(e=>name(e.from)+' · '+e.relation+' · '+name(e.to))
 return {id,end,matched,list,text,fork,routeText:intent?.play?intent.route.summary:'',title:name(id)+(end?' 与 '+name(end):''),related:end?[end]:[...new Set(list.map(e=>opposite(e,id)))]}
}

// Resolve references before searching, then summarize only the returned edges.
export function respond(raw,last){
 const q=normalize(raw)
 if(blockedDemo(raw))return answer(raw)
 if(!last||last.notice)return answer(raw)
 if(/^(换个说法|再讲一遍|简单说|说得简单点|再解释一下|为什么|有什么依据|出处呢)$/.test(q))return {...last,explain:true}
 const first=nodes.get(last.id),second=nodes.get(last.end)
 let focus=first
 if(/后者|第二个/.test(q)){
  if(!second)return {notice:'上一问没有第二个概念，请写出名称。'}
  focus=second
 }
 if(/这条经/.test(q)){
  const route=[first,second,...last.related.map(k=>nodes.get(k))].find(n=>n?.type==='经脉')
  if(route)focus=route
 }
 const text=q.replace(/^(那|再问一下|请问)/,'')
  .replace(/^(前者|后者|第一个|第二个|它|这条经|这个穴位|这个)/,focus.name)
  .replace(/^(支脉|起点|终点|表里)(呢)?$/,focus.name+'的$1')
  .replace(/^(与|和|跟)/,focus.name+'$1')
  .replace(/从哪里开始|从哪开始|从哪里出发/,'的起点')
  .replace(/在哪里结束|到哪里结束|到哪结束/,'的终点')
 return answer(text,focus.id)
}
export function summary(a){
 if(a.notice)return a.notice
 if(a.routeText&&!a.explain)return a.title+'。'+a.routeText+' 画面只演示已标注的体表段。'
 const name=id=>nodes.get(id).name
 const sentences=a.list.map(e=>{
  const x=name(e.from),y=name(e.to)
  if(e.relation==='支脉分出于')return x+'的支脉从'+y+'分出'
  if(e.relation==='支脉到达')return '这条支脉走向'+y
  if(e.relation==='主线止于')return x+'的主线止于'+y
  if(e.relation==='体内起于')return '按传统循行记载，'+x+'在体内起于'+y
  if(e.relation==='体表始于')return '图中'+x+'的体表段从'+y+'开始'
  if(e.relation==='组成含')return '资料列出的'+x+'组成中包括'+y
  if(e.relation==='属')return '传统经脉理论将'+x+'归属于'+y
  if(e.relation==='表里')return x+'与'+y+'在传统理论中互为表里'
  if(e.relation==='归属')return x+'是'+y+'的穴位'
  if(e.relation==='归经')return '传统归经资料将'+x+'与'+y+'关联'
  return x+'的「'+e.relation+'」关系指向'+y
 })
 const notes=[...new Set(a.list.map(e=>e.context).filter(Boolean))]
 if(a.explain)return '先看每条关系的起点和终点。'+a.list.map(e=>name(e.from)+'通过「'+e.relation+'」关联到'+name(e.to)).join('。')+'。'+(notes.length?'资料注记中提到，'+notes[0]:'这表示资料中的关联，不能直接推断因果。')
 return sentences.join('。')+'。'+(a.end&&a.list.length>1?'这是一条间接路径，不表示因果。':'')
}

// Extra concept hints for general consultation questions that do not name a
// graph node verbatim. They only choose starting nodes; BFS still decides facts.
const consultHints=[
 [/咳|喘|痰|咽|鼻|感冒|气短|呼吸/,['LU','肺','cough','lungQi','reverse','spread','sink']],
 [/失眠|睡不着|睡眠|多梦|入睡|心悸|心慌|焦虑/,['sleepless','heartSpleen','HT','palpitation']],
 [/胃|腹胀|反酸|嗳气|恶心|呕吐|食欲|消化|泛酸/,['ST','胃','stomachCase','gastricDown','reflux']],
 [/脾|腹泻|便溏|乏力|困倦|湿|拉肚子/,['SP','脾','transport','loose','stomachCase']],
 [/肝|情绪|烦躁|胁|抑郁|生气|易怒/,['LR','肝','liverCase','liverStasis']],
 [/肾|腰|耳鸣|畏寒|阳虚|怕冷|水肿/,['KI','肾','yangCase','heatLoss']],
 [/燥|干|秋冬|干燥|润/,['LU','肺','spread','sink']],
 [/归经|方剂|中药|药材|甘草|桔梗|茯苓|白术|薄荷|柴胡/,['LU','肺']]
]
const organSet=new Set(['肺','心','肝','脾','肾','胃','胆'])

export function bfsNeighborhood(start,{depth=2,limit=12}={}){
 if(!nodes.has(start))return []
 const remedy=t=>['中药材','古方'].includes(t)
 const condition=t=>['症状','疾病','证候','病机'].includes(t)
 const startType=nodes.get(start)?.type
 const out=[],seen=new Set([start]),queue=[[start,0]]
 for(const [current,d] of queue){
  if(d>=depth)continue
  const currentType=nodes.get(current)?.type
  if(d>0&&currentType==='症状')continue
  for(const edge of adj.get(current)||[]){
   if(out.length>=limit)return out
   if(!permittedEdge(edge))continue
   const next=opposite(edge,current)
   if(seen.has(next)||!nodes.has(next))continue
   const nextType=nodes.get(next).type
   if(remedy(startType)&&condition(nextType)||condition(startType)&&remedy(nextType))continue
   if(d>0&&(remedy(currentType)&&condition(nextType)||condition(currentType)&&remedy(nextType)))continue
   seen.add(next)
   out.push(edge)
   queue.push([next,d+1])
  }
 }
 return out
}

function nodeRef(id){
 const node=nodes.get(id)
 return node?{id:node.id,name:node.name,type:node.type}:null
}
function edgeRef(edge){
 const source=nodes.get(edge.from),target=nodes.get(edge.to)
 return {id:edge.id,from:edge.from,relation:edge.relation,to:edge.to,source:edge.source,context:edge.context||'',domain:edge.domain||'tcm',
  locator:sources[edge.source]?.locator||edge.source,fromName:source?.name||edge.from,toName:target?.name||edge.to}
}

function hintAnchors(question){
 const q=normalize(question)
 const ids=[]
 const push=id=>{if(nodes.has(id)&&!ids.includes(id))ids.push(id)}
 // Prefer explicit node names, longest first to avoid "肺" before "肺经".
 const named=[...nodes.values()].filter(node=>{
  const name=normalize(node.name)
  return (name.length>=2&&q.includes(name))||(name.length===1&&organSet.has(name)&&q.includes(name))
 }).sort((a,b)=>b.name.length-a.name.length)
 for(const node of named)push(node.id)
 const topic=nearestTopic(q)
 if(topic)push(topic)
 for(const [pattern,list] of consultHints)if(pattern.test(q))for(const id of list)push(id)
 return ids
}

// Retrieve grounded graph evidence for the advisor. Two named concepts use the
// existing BFS pathBetween; single/general concepts use a bounded BFS expansion
// that preserves the same edge-permission rules as the graph module.
// Extra seeds (user @-mentioned body parts) become anchors ahead of text matches.
export function consultEvidence(raw,prior,seeds=[]){
 const question=String(raw||'')
 const extra=[...new Set((Array.isArray(seeds)?seeds:[]).filter(id=>nodes.has(id)))].slice(0,4)
 const local=prior===undefined?respond(question):respond(question,prior)
 if(!local.notice){
  const anchors=[...extra,local.id,local.end].filter(Boolean).map(nodeRef).filter((ref,i,all)=>all.findIndex(a=>a.id===ref.id)===i)
  const list=[...local.list],ids=new Set(list.map(e=>e.id))
  let usedBfs=!!local.end
  // Each mentioned node also contributes its own neighbourhood.
  for(const id of extra)for(const edge of bfsNeighborhood(id,{depth:1,limit:6})){
   if(!ids.has(edge.id)&&list.length<12){ids.add(edge.id);list.push(edge)}
  }
  if(!local.end){
   for(const edge of bfsNeighborhood(local.id,{depth:2,limit:10})){
    if(ids.has(edge.id)||list.length>=12)continue
    ids.add(edge.id);list.push(edge)
   }
   usedBfs=true
  }
  return {matched:true,usedBfs,notice:'',anchors,edges:list.map(edgeRef),
   local:{id:local.id,end:local.end||null,title:local.title||'',text:local.text||[],fork:!!local.fork}}
 }
 const ids=[...extra,...hintAnchors(question)]
  .filter((id,i,all)=>all.indexOf(id)===i)
 if(!ids.length)return {matched:false,usedBfs:false,notice:local.notice||'',anchors:[],edges:[],local:null}
 const list=[],seen=new Set()
 let usedBfs=false
 if(ids.length>=2){
  usedBfs=true
  for(const edge of pathBetween(ids[0],ids[1])){
   if(seen.has(edge.id))continue
   seen.add(edge.id);list.push(edge)
  }
 }
 for(const id of ids.slice(0,3)){
  usedBfs=true
  for(const edge of bfsNeighborhood(id,{depth:2,limit:8})){
   if(seen.has(edge.id)||list.length>=12)continue
   seen.add(edge.id);list.push(edge)
  }
 }
 return {matched:true,usedBfs,notice:'',anchors:ids.slice(0,4).map(nodeRef).filter(Boolean),edges:list.map(edgeRef),
  local:null}
}
