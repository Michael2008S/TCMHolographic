import {themes} from '../src/themes.js'
import {topics} from '../src/observationTopics.js'
import {shotReviewKey} from '../src/shotEvidence.js'
import {hourReading} from '../src/hours.js'
import {makePlan} from './edition-approval.mjs'

// Only project-owned, named views can populate a release. A review ledger
// is never accepted as a user-editable template or serialized wholesale.
export const choices=new Map([
 ['qi',['symbol/qi','motion/qi-compare']],
 ...topics.map(t=>[t.id,['observation/'+t.id,...(t.quiz?['check/'+t.id]:[])]]),
 ...themes.map(t=>[t.id,['theme/'+t.id]])
])
const reading='reading/'+hourReading('HT').key
export function dependencies(key){
 if(key==='motion/qi-compare')return ['symbol/qi','motion/study-breath']
 if(key==='observation/noon')return [reading,'clock/HT','hour/HT','route/HT']
 if(key.startsWith('check/'))return ['observation/'+key.slice(6)]
 if(key.startsWith('theme/')){
   const topic=themes.find(t=>'theme/'+t.id===key)
   if(!topic||topic.id!=='lung-two-fingers')throw Error('专题依赖还未登记 '+key)
   return [...topic.steps.map(shotReviewKey),'route/LU','reading/LU-surface','reading/LU-fork','motion/wrist']
 }
 return []
}
export function publicSources(sources){
 return sources.map(({locator,url})=>{
   const parsed=new URL(url)
   if(!locator.trim()||parsed.protocol!=='https:'||parsed.username||parsed.password)throw Error('独立读本需要可核对的公开资料')
   return {locator,url}
 })
}
export function textEntry(key,index){
 const row=index.get(key)
 if(!row)throw Error('没有登记此内容 '+key)
 const {name,description,details,sources,area}=row
 const base={key,name,text:description,fields:[],sources:publicSources(sources)}
 if(!base.sources.length)throw Error('缺少公开出处 '+key)
 if(area==='theme'){
   const topic=themes.find(t=>'theme/'+t.id===key)
   const fields=topic.steps.map((step,i)=>{
     const shot=index.get(shotReviewKey(step))
     return ['第 '+(i+1)+' 镜 · '+shot.name,shot.description]
   })
   return {...base,fields}
 }
 if(key==='symbol/qi')return {...base,fields:details}
 if(key==='motion/qi-compare')return {...base,fields:details.filter(([k])=>k==='传统意象'||k==='现代解剖')}
 if(area==='observation'){
   const topic=topics.find(t=>'observation/'+t.id===key)
   // Leave all record options, links into the full atlas and navigation
   // instructions behind. Only the public text and its source excerpts.
   return {...base,text:topic.text,fields:topic.sources.map(s=>[s.label,s.text])}
 }
 if(area==='check'){
   const {quiz:q}=topics.find(t=>'check/'+t.id===key)
   const answers=q.choices.map(([,label])=>label)
   const correct=q.choices.findIndex(([id])=>id===q.answer)
   if(correct<0||answers.length<2)throw Error('理解题不完整 '+key)
   return {...base,quiz:{answers,correct,right:q.right,hint:q.hint}}
 }
 if(['card','reading','graph'].includes(area))return base
 throw Error('尚未登记为独立读本内容 '+key)
}
export function selectKeys(selection){
 if(!Array.isArray(selection)||!selection.length||selection.some(k=>typeof k!=='string'||!k||k.trim()!==k))throw Error('请选择一个或多个专题或已登记条目')
 const keys=selection.flatMap(key=>choices.get(key)??[key])
 if(new Set(keys).size!==keys.length)throw Error('不接受重复条目或重叠选集')
 return keys
}
export function prepareText(report,selection,renderHash,version){
 const keys=selectKeys(selection)
 const index=new Map(report.rows.map(r=>[r.key,r]))
 const entries=keys.map(key=>textEntry(key,index))
 return {entries,plan:makePlan(report,keys,entries,dependencies,renderHash,version)}
}
