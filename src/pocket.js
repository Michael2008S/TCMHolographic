import {nodes,adj,findNodes,opposite,pathBetween,graphTopics} from './graph.js'
import {normalize,parseQuery} from './knowledge.js'

// Local nearest-neighbour retrieval over curated paraphrases. Require shared
// character pairs and a margin over the next topic before using a fuzzy hit.
function grams(s){
 const a=new Set()
 for(let i=0;i<s.length-1;i++)a.add(s.slice(i,i+2))
 return a
}
const examples=Object.entries(graphTopics).map(([id,list])=>[id,list.map(t=>grams(normalize(t)))])
function nearest(text){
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
 const q=normalize(raw)
 const kind=parseQuery(raw).key
 if(kind==='safety'||/怎么办|推荐|能否吃|针法|几毫升|帮我看病|治病/.test(q))return {notice:'这里仅供图谱探索，不能判断个人病情、推荐用药或指导针刺。'}
 if(kind==='distribution')return {notice:'中药归经是传统理论，不能据此判断药物在体内的实际分布。'}
 const clean=q.replace(/^(请问|请|想了解|介绍一下|看看|展示|查看|讲讲|那|再说说)+/,'')
  .replace(/(之间|有什么|是什么|有哪些|有何|什么|的关系|关系|关联|联系|相连|如何连接|图谱|呢|吗|有关)/g,'').replace(/的$/,'')
 const parts=clean.split(/和|与|跟|到|→/)
 let id,end,matched=false
 if(parts.length===2){
  id=term(parts[0],prior)
  end=term(parts[1],prior)
  if(!parts[0])id=prior
  if(!id||!end||id===end)return {notice:'请写出两个不同的图谱名称，例如「中府与肺经有什么关系」。'}
 }else{
  id=term(clean.replace(/(属于哪条经|归哪条经|归哪几经|归哪一经|归经|归属|的表里|的起点|的终点|的支脉)$/,''),prior)
  if(!id){id=nearest(q);matched=!!id}
 }
 if(!nodes.has(id))return {notice:'暂未找到明确的图谱条目。试试「中府」「肺经」或「肺与大肠的关系」。'}
 let list=end?pathBetween(id,end):adj.get(id)
 if(!end){
  const intent=/表里/.test(q)?/表里/:/归属|属于哪|归哪|归经/.test(q)?/归属|归经/:/支脉/.test(q)?/支脉/:/起点/.test(q)?/起于|始于/:/终点/.test(q)?/止于/:null
  if(intent)list=list.filter(e=>intent.test(e.relation))
  list=list.slice(0,5)
 }
 if(!list.length)return {notice:'图谱没有可展示的对应路径，不能由此推断医疗结论。'}
 const name=k=>nodes.get(k).name
 const text=list.map(e=>name(e.from)+' · '+e.relation+' · '+name(e.to))
 return {id,end,matched,list,text,title:name(id)+(end?' 与 '+name(end):''),related:end?[end]:[...new Set(list.map(e=>opposite(e,id)))]}
}

export function setupPocket({openConcept,explore,graphEvidence,pause}){
 const $=id=>document.getElementById(id)
 const modal=$('pocket'),out=$('pocketAnswer'),input=$('pocketQuery')
 let prior
 const add=(host,tag,label,click)=>{
  const el=document.createElement(tag)
  el.textContent=label
  if(click)el.onclick=click
  host.append(el)
  return el
 }
 function show(q){
  const a=answer(q,prior)
  out.replaceChildren()
  input.value=''
  input.blur()
  if(a.notice){prior=null;add(out,'p',a.notice);return}
  prior=a.id
  add(out,'h3',(a.matched?'相近主题 · ':'')+a.title)
  for(const line of a.text)add(out,'p',line)
  add(out,'small','关系按资料原方向列出，路径不代表因果。')
  const row=add(out,'div','')
  add(row,'button','查看关系图',()=>{modal.close();explore(a.id,a.end)})
  const target=[a.id,a.end].find(k=>['channel','point'].includes(nodes.get(k)?.action?.[0]))
  if(target)add(row,'button','定位三维人体',()=>{modal.close();openConcept(target)})
  add(row,'button','逐条出处',()=>{
   const old=out.querySelector('section')
   if(old)return old.remove()
   const article=add(out,'section','')
   article.innerHTML=graphEvidence(a.list)
   article.scrollIntoView({block:'nearest'})
  })
  add(out,'p','继续探索')
  for(const id of a.related)add(out,'button',nodes.get(id).name,()=>show(nodes.get(id).name))
  input.placeholder='继续追问「它和…的关系」'
 }
 for(const q of ['中府属于哪条经','肺经的支脉','肺与大肠的关系'])add($('pocketExamples'),'button',q,()=>show(q))
 $('pocketForm').onsubmit=e=>{e.preventDefault();show(input.value)}
 $('pocketClear').onclick=()=>{prior=null;out.replaceChildren();input.value='';input.placeholder='输入概念或追问关系'}
 $('openPocket').onclick=()=>{pause();modal.showModal()}
 $('pocketClose').onclick=()=>modal.close()
}
