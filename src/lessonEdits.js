import {nodes,namedPair,relationTokens} from './graph.js'
import {sideAt} from './graphSide.js'
import {blockedDemo} from './navigation.js'
import {simplifiedCommand} from './chineseScript.js'
import {lessonRequest} from './lessonLanguage.js'
import {shortPair} from './finderPair.js'
// Keep the actual endpoints. Inferring the second position by copying
// the first side would put LI20 on the wrong side of the crossing.
function pairPrompt(items,seconds){
 const names=items.map(({id,side})=>(side==='M'?'':side==='R'?'右侧':'左侧')+nodes.get(id).name)
 if(namedPair(names))return '用'+seconds+'秒讲解'+names.join('和')+'的关系'
}
export function confirmedPair(steps){
 const points=steps.filter(s=>s.kind==='point')
 if(points.length!==2||steps.filter(s=>s.kind==='belongs').length!==2)return
 return pairPrompt(points,steps.reduce((n,s)=>n+s.seconds,0))
}

// All clauses must be recognised. Never partially apply a compound
// instruction, or split a point name such as 耳和髎 on the character 和.
function revisePair(q,text,total){
 const pair=namedPair(relationTokens(text))
 if(!pair)return
 const a={id:pair.id,side:pair.side||'L'}
 const items=[a.id,pair.end].map(id=>({id,side:sideAt(a,id)}))
 const seen=new Set()
 const clauses=q.split(/(?:[，,、]|然后|并且|并|再)+/).map(c=>c.trim())
 for(const clause of clauses){
   let key
   const change=/^换(?:到|成)(左|右)(?:边|侧)$/.exec(clause)
   const duration=/^改成(\d{2,3})秒$/.exec(clause)
   if(change){
     if(items[0].side==='M')return {issue:'正中位置无需换侧。'}
     items[0].side=change[1]==='左'?'L':'R'
     items[1].side=sideAt(items[0],items[1].id)
     key='side'
   }else if(duration&&+duration[1]>=20&&+duration[1]<=180){
     total=+duration[1]
     key='time'
   }else if(/^(倒过来讲|反过来讲|反向讲解)$/.test(clause)){
     items.reverse();key='order'
   }else if(/^(讲解它们的关系|把这两个都讲一下)$/.test(clause))key='repeat'
   else return
   if(seen.has(key))return
   seen.add(key)
 }
 const query=pairPrompt(items,total)
 if(query)return {query}
}
export function editQuery(text,last,choices=[]){
 if(typeof text!=='string'||text.length>120||/[<>\x00-\x1f]/.test(text)||blockedDemo(text))return
 const q=simplifiedCommand(text.trim())
 if(choices.length){
   const n=/^第([一二三四五六1-6])个?$/.exec(q)?.[1]
   if(n)return choices[Number(n||0)-1]||choices['一二三四五六'.indexOf(n)]
   if(/^(上叶|下叶|中叶|左肺上叶|左肺下叶|吸气末|呼气末)$/.test(q)){
     const rows=choices.filter(c=>c.label.includes(q))
     if(rows.length===1)return rows[0]
   }
 }
 if(!last)return
 if(/^换(?:到|成)左边$/.test(q)&&/右肺中叶/.test(last))
   return {query:last.replace('右肺中叶','左肺')}
 const request=lessonRequest(last)
 const pair=shortPair(request?.text||last)
 if(pair)return revisePair(q,pair,request?.total||60)
 const seconds=q.match(/^改成(\d{2,3})秒$/)?.[1]
 if(seconds&&+seconds>=20&&+seconds<=180&&request){
   return {query:'用'+seconds+'秒讲解'+request.subject}
 }
 const next=/^(?:换成|换到|改为)([吸呼]气末|充盈|射血|等容)$/.exec(q)?.[1]
 const stages=/[吸呼]气末|充盈|射血|等容/g
 if(next&&last.match(stages)?.length===1)return {query:last.replace(stages,next)}
 const side=/^换(?:到|成)(左|右)(?:边|侧)$/.exec(q)?.[1]
 if(side&&request&&/^[左右](?:手?腕|肺[上下]叶)/.test(request.subject))
   return {query:'用'+request.total+'秒讲解'+side+request.subject.slice(1)}
}
