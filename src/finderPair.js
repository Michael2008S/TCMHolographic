import {pointCodeQuery} from './navigation.js'
export {pointCodeQuery}
import {lessonRequest} from './lessonLanguage.js'
import {normalize} from './knowledge.js'
import {simplifiedCommand} from './chineseScript.js'
import {anchorOf} from './graphSide.js'
import {relationPhrase,relationTokens,namedPair,exactTerm,nodes,pathBetween,condition,remedy} from './graph.js'
import {readingPath,spacedExamples} from './relationPath.js'
import {nodeText} from './relationLanguage.js'
import {routeName,endpointPlace} from './networkPaths.js'

// Preserve spaces between complete identifiers until after tokenisation.
// Never join pieces of a name or split an existing single entry.
function tokens(text){
 const raw=simplifiedCommand(text.normalize('NFKC')).trim().replace(/^(?:查看|显示|搜索|看看|查找|比较|对比)/,'')
 if(exactTerm(normalize(raw)))return
 const codes=raw.toLowerCase().replace(/(sj|du|ren|[a-z]{2})-?0*(?=\d)/g,(_,c)=>({sj:'te',du:'gv',ren:'cv'})[c]||c)
 const words=codes.split(/\s+and\s+|[\s,、]+/i).map(normalize)
 if(words.length===2&&words.every(exactTerm))return words
 const plain=relationPhrase(codes).replace(/的关系$/,'')
 const parts=relationTokens(plain)
 if(parts.length===2&&parts.every(exactTerm))return parts
}
export function shortPair(raw){
 if(typeof raw!=='string'||raw.length>80||/[<>\x00-\x1f]/.test(raw))return
 const parts=tokens(pointCodeQuery(raw))
 const pair=parts&&namedPair(parts)
 if(!pair||!['neighbors','spaced'].includes(readingPath(pair.id,pair.end)?.kind))return
 return parts.join('和')
}
export function finderPair(raw,section){
 if(!raw||raw.length>80||/[<>\x00-\x1f]/.test(raw))return
 if(/^(?:非相邻对读|同经非相邻对读|non-adjacent points)$/i.test(simplifiedCommand(raw.trim()))){
   return {matches:spacedExamples().flatMap(parts=>pairResult(parts.map(normalize),section).matches||[])}
 }
 const clean=pointCodeQuery(raw)
 const request=lessonRequest(clean)
 const parts=tokens(clean)||request&&!request.specific&&(request.linked||request.text===request.subject)&&tokens(request.text)
 if(!parts)return
 return pairResult(parts,section)
}
function pairResult(parts,section){
 const pair=namedPair(parts)
 if(!pair)return {issue:'请核对两个不同的名称和位置。'}
 const {id,end,side='L'}=pair
 const types=[id,end].map(k=>nodes.get(k).type)
 if(types.some(condition)&&types.some(remedy))return {blocked:true}
 const path=pathBetween(id,end)
 if(!path.length)return {issue:'没有可展示的关系路径。'}
 const group=section==='全部'?'知识':section
 if(!(group==='知识'||group==='穴位'&&types.includes('经穴')||group==='经脉'&&types.includes('经脉')))return {matches:[]}
 const lesson=readingPath(id,end),course=!!lesson
 const anchor={id:anchorOf(id,end),side}
 const english=[id,end].map(k=>{
   const label=nodeText(k,'en')||nodes.get(k).name
   const place=({L:'Left',R:'Right',M:'Midline'})[endpointPlace(anchor,k)]
   return (place?place+' · ':'')+label
 }).join(' ↔ ')
 const title=routeName({from:id,to:end,side})
 const detail=(lesson?.kind==='spaced'?'非相邻对读':'关系路径')+' · '+path.length+' 条依据'+(course?' · 可讲解或制卡':' · 逐条查阅 '+path.map(e=>e.id).join('、'))
 return {matches:[{rank:-1,kind:'network',section:group,key:id,end,side,title,detail,english,course,via:path.map(e=>e.id)}]}
}
