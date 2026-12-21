import {channels,routeSide} from './routes.js'
import {sideAt} from './graphSide.js'
import {lessonRequest} from './lessonLanguage.js'
import {blockedDemo,spoken} from './navigation.js'
import {traditionalText} from './chineseScript.js'
import {exactTerm,namedPair,nodes,pathBetween,relationPhrase,relationTokens} from './graph.js'

// The point and the channel origin can be on opposite sides. Keep the
// actual reference for each, never a copy of the conversation transcript.
export function membershipSubjects(path){
 const r=channels[path?.id],p=r?.points[path?.point]
 if(!p||!(r.midline?path.side==='M':['L','R'].includes(path.side)))return
 const item=(id,side)=>({id,side})
 return [item(p.id,path.side),item(r.id,routeSide(r,path.side,path.point))]
}
// An explicit text lookup need not have moved the camera. Keep the
// matched point or channel, including its side, until the scene changes.
export function namedSubject(reply){
 const node=nodes.get(reply?.id)
 if(reply?.matched||!['经穴','经脉'].includes(node?.type))return
 return {id:node.id,side:sideAt(reply.anchor,node.id)}
}
const location={R:'右侧',L:'左侧',M:'正中'}
function nameOf({id,side},label=false){
 return (side==='M'&&!label?'':location[side])+nodes.get(id).name
}

// Resolve only a complete, non-clinical relation question. Eligibility
// for a full lesson is still decided by the normal lesson resolver.
export function focusQuestion(raw,focus,lang){
 if(!focus||typeof raw!=='string'||raw.length>120||/[<>\x00-\x1f]/.test(raw)||blockedDemo(raw))return
 const request=lessonRequest(raw)
 if(request&&(!request.linked||request.specific))return
 const phrase=request?.text||relationPhrase(spoken(raw))
 if(!request&&!phrase.endsWith('的关系'))return
 const parts=relationTokens(phrase.replace(/的关系$/,''))
 if(parts.length!==2)return
 const index=parts.findIndex(t=>['它','这个','这个穴位','这条经'].includes(t))
 if(index<0)return
 const other=exactTerm(parts[1-index])
 if(!['经穴','经脉','脏腑'].includes(nodes.get(other?.id)?.type))return
 const forced=({'这个穴位':'经穴','这条经':'经脉'})[parts[index]]
 if(forced&&focus.subjects.every(s=>nodes.get(s.id).type!==forced))return
 const choices=[]
 for(const subject of focus.subjects){
   if(forced&&nodes.get(subject.id).type!==forced)continue
   const words=parts.slice()
   words[index]=nameOf(subject)
   const pair=namedPair(words)
   if(!pair||!pathBetween(pair.id,pair.end).length)continue
   const query=(request?'用'+request.total+'秒讲解':'')+words.join('和')+'的关系'
   const label=nameOf(subject,true)
   choices.push({id:subject.id,label:lang==='zh-Hant'?traditionalText(label):label,query})
 }
 const selected=choices.find(c=>c.id===focus.selected)
 if(selected||choices.length===1)return {reference:(selected||choices[0]).query}
 const text=choices.length?'这里的「它」指刚才的穴位，还是所属经脉？':'无法按这些位置建立关系，请核对名称与侧别。'
 return {clarification:{text:lang==='zh-Hant'?traditionalText(text):text,choices}}
}
