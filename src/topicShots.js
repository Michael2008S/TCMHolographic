import {topicBook} from './topicBook.js'
import {terms,currentTerm,calendarSource} from './solarTerms.js'
import {tours} from './seasonTours.js'
import {stages} from './lifeStages.js'
import {catalog} from './structures.js'

const words=new Map(),byId=new Map(),parts=new Map(catalog.map(([id,label])=>[id,label]))
export const topicShots=[]
const token=t=>[t.kind,t.index,t.step||0].join('.')
for(const t of topicBook.values()){
 if(t.kind==='clock')continue
 const {kind,index:i,step}=t
 const id=token(t)
 byId.set(id,t)
 topicShots.push({kind:'topic',id},{kind:'reflection',id})
 if(!step){
   const names=kind==='term'?[terms[i].name,terms[i].name+'节气']:kind==='season'?[tours[i].label+'天',tours[i].label+'季',tours[i].name]:[stages[i].stage,stages[i].topic]
   for(const name of names)words.set(name,t)
 }
}
const byName=new Map(catalog.map(([id,label])=>[label,id]))
for(const id of parts.keys())topicShots.push({kind:'part',id})
export function partTarget(text,state){
 if(/^(这里|这个|这一幕|当前画面|选中的结构|它)$/.test(text)&&state?.anatomy?.selected?.length===1){
   const id=state.anatomy.selected[0]
   if(parts.has(id))return id
 }
 return byName.get(text)
}
export function partScript(id){
 const face=view=>({kind:'part',id,view}),cut=axis=>({kind:'slice',id,axis})
 return [face('front'),face('side'),cut('z'),face('rear'),cut('x'),cut('y')]
}
export function timeTarget(text,state){
 if(state?.topic&&/^(这里|这个|这一幕|当前画面|这个专题|这个节气|它)$/.test(text))return byId.get(token(state.topic))
 if(/^(今天|现在|当前)的?节气$/.test(text))return byId.get('term.'+currentTerm().index+'.0')
 return words.get(text)
}
export const timeFor=s=>['topic','reflection'].includes(s?.kind)?byId.get(s.id):undefined
export function topicInfo(t){
 const {kind,index:i,step}=t
 if(kind==='life'){
   const entry=stages[i]
   return {intro:entry.question,prompt:entry.prompt,limit:'画面共用成人参考模型，不能据此判断个人发育或衰老情况。',source:entry.source}
 }
 const term=kind==='term',entry=term?terms[i]:tours[i].stops[step]
 return {intro:term?entry.name+'，太阳黄经约为'+entry.longitude+'度。借“'+entry.poem+'”看'+entry.title+'。':t.label+'，观察'+entry.title+'。',
   prompt:entry.prompt,limit:'节令与人体的配对是创作安排，不能据此推断身体变化。',source:['香港天文台 · 二十四节气划分，人体配对为创作',calendarSource]}
}
export function topicScript(t,n){
 const id=token(t),items=[]
 if(t.kind==='season'){
   for(let i=0;i<3;i++){
     const other=byId.get('season.'+t.index+'.'+(t.step+i)%3)
     if(i)items.push({kind:'topic',id:token(other)})
     items.push({kind:'part',id:other.ids.at(-1),view:i===1?'side':'front'})
   }
 }else{
   const first=t.ids[0],last=t.ids.at(-1)
   items.push({kind:'part',id:first,view:'front'},{kind:'part',id:last,view:'side'},{kind:'part',id:first,view:'rear'})
   if(t.kind==='life')items.push({kind:'topic',id:'life.'+t.index+'.'+(1-t.step)})
   else if(first!==last)items.push({kind:'part',id:last,view:'front'})
   else items.push({kind:'slice',id:first,axis:'z'})
 }
 return [{kind:'topic',id},...items.slice(0,n-2),{kind:'reflection',id}]
}
export function topicTitle(s){
 if(s.kind==='part')return (({front:'正面',rear:'背面',side:'侧面'})[s.view]||'观察')+' · '+parts.get(s.id)
 const t=timeFor(s)
 if(t)return (s.kind==='reflection'?'回看 · ':'')+t.label
}
export function topicCues(s){
 if(s.kind==='part'){
   const face=({front:'正面',side:'侧面',rear:'背面'})[s.view]||'当前方向'
   return [[0,'从'+face+'看'+parts.get(s.id)+'。'],[.5,s.id==='lungs'?'肺轮廓是估算的外形。':'拖动视角，对照轮廓和前后位置。']]
 }
 const info=topicInfo(timeFor(s))
 return s.kind==='reflection'?[[0,info.prompt],[.54,info.limit]]:[[0,info.intro],[.5,info.limit]]
}
