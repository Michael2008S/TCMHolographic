import {blindSession} from './timeAtlasBlindLog.js'

// One notebook per open application. No text from a search, packet or
// source lesson, no clock, no identity and no storage outside this closure.
export const reviewVersions=[192,198,204,205,211,220,226,230,235,239,242,251]
export function reviewSession(findLesson){
 const blind=blindSession()
 const previous=new Map(),entries=new Map(),seen=new Set(),helped=new Set()
 const key=({topic,item,card})=>(topic*3+item)*3+card
 const example=({topic,item})=>topic*3+item
 let pending,here
 function visit(s,deal=false){
   const id=key(s)
   if(id===here)return
   here=id
   pending=deal&&!seen.has(example(s))?id:undefined
   seen.add(example(s))
 }
 function available(s){
   return [0,1,2].find(item=>!seen.has(example({...s,item})))
 }
 function record(s,errors){
   visit(s)
   const id=key(s),old=entries.get(id),hint=helped.has(id)
   const result={first:s.first,second:s.second,hint,errors}
   const entry=old??{first:result,fresh:pending===id,tries:0,helpedRight:0}
   pending=undefined
   if(hint&&!errors.length){
     entry.helpedRight++
     if(old&&old.first.errors.length)entry.corrected=true
   }
   entry.tries++
   entry.last=result
   entries.set(id,entry)
 }
 function summary(topic){
   const list=[...entries].filter(([k])=>Math.floor(k/9)===topic)
   const count=fn=>list.filter(([,r])=>fn(r)).length
   // A changed card or column layout is never a new underlying example.
   const tried=new Set(list.map(([k])=>Math.floor(k/3)))
   const viewed=[...seen].filter(k=>Math.floor(k/3)===topic)
   return {unanswered:viewed.filter(x=>!tried.has(x)).length,unseen:3-viewed.length,
     corrected:count(r=>r.corrected),attempted:list.length,independent:count(r=>!r.first.hint&&!r.first.errors.length),
     hinted:count(r=>r.helpedRight>0),fresh:count(r=>r.fresh),freshAlone:count(r=>r.fresh&&!r.first.hint&&!r.first.errors.length),
     freshHint:count(r=>r.fresh&&r.first.hint),retries:list.reduce((n,[,r])=>n+r.tries-1,0),
     choices:list.map(([k])=>({topic,item:Math.floor(k/3)%3,card:k%3}))}
 }
 // Retain only the editable numeric fields of designated source exercises.
 // Render their own wording again locally when the teacher opens a recap.
 function remember(version,s){
   if(!reviewVersions.includes(version)||!s.checked)return
   const l=findLesson?.(version)
   if(!l?.recall)return
   const note=Object.fromEntries(Object.keys(l.initial).filter(k=>Number.isInteger(s[k])).map(k=>[k,s[k]]))
   const item=previous.get(version)??{first:note}
   item.last=note
   previous.set(version,item)
 }
 function source(topic,c){
   const version=reviewVersions[topic],notes=previous.get(version)
   if(!notes)return
   const read=s=>{
     const {first,second,checked,...selection}=s
     return {version,selection,...findLesson(version).recall(s,c)}
   }
   return {first:read(notes.first),last:notes.first===notes.last?null:read(notes.last)}
 }
 function clear(){
   blind.clear()
   entries.clear();seen.clear();helped.clear();previous.clear()
   here=pending=undefined
 }
 return {blind,visit,available,record,summary,remember,source,clear,
   hint:s=>helped.add(key(s)),get:s=>entries.get(key(s)),offered:s=>pending===key(s)}
}
