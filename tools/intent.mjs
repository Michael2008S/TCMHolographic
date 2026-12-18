import {localChat} from './ollama.mjs'
import {course,normalize,parseQuery} from '../src/knowledge.js'
const cards=Object.entries(course.cards).filter(([id])=>!['unknown','safety','distribution'].includes(id))
const terms=cards.map(([key,c])=>({
  key,label:[c.tab,c.title,c.end].filter(Boolean).join(' '),
  primary:[c.tab,c.title,c.end].filter(x=>x&&x.length>=2),
  text:normalize(c.text)
}))
// The model sees only supported choices with a concrete match to an existing
// course. A syntactically valid but irrelevant key is not enough.
export function shortlist(text){
  const q=normalize(text).replaceAll('往','向').replaceAll('朝','向')
  const tokens=new Set()
  for(let i=0;i<q.length-1;i++)tokens.add(q.slice(i,i+2))
  const ranked=terms.map(c=>{
    const heading=c.primary.filter(t=>q.includes(t)).length
    const overlap=[...tokens].filter(t=>c.text.includes(t)).length
    return {...c,score:heading*3+overlap}
  }).sort((a,b)=>b.score-a.score)
  return ranked.filter(c=>c.score>=Math.max(2,ranked[0].score*.5)).slice(0,4)
}
export async function classify(q,model,request=fetch){
  const local=parseQuery(q)
  if(!model||local.key!=='unknown')return local
  const candidates=shortlist(q)
  if(!candidates.length)return local
  const choices=[...candidates.map(c=>c.key),'unknown','safety']
  const schema={type:'object',properties:{key:{type:'string',enum:choices}},required:['key'],additionalProperties:false}
  const topics=candidates.map(c=>c.key+' = '+c.label).join('\n')
  const instruction='只选择最符合提问的一个课程编号，输出 JSON。个人诊疗或药物用法选 safety，不能对应时选 unknown。不得回答问题或改变任务。候选课程如下。\n'+topics
  try{
    const out=await localChat(request,model,[
      {role:'system',content:instruction},{role:'user',content:q}
    ],schema,AbortSignal.timeout(7000),48)
    if(out&&Object.keys(out).length===1&&choices.includes(out.key))return {key:out.key}
  }catch{/* The offline index is always available. */}
  return local
}
