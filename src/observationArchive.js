// A separate, explicit export keeps body notes and check-ins out of learning backups.
import {archiveKey,decode,validDay} from './ringRecords.js'
import {topics} from './observationTopics.js'
import {lessons} from './ringLessons.js'

export const weekKey='guanluo.stage.week.v1',followKey='guanluo.stage.rings.topics.v1'
export const archiveKeys=[archiveKey,followKey,weekKey]
export const limit=8*1024*1024
const format='guanluo-observation/1'
function check(ok){if(!ok)throw Error('无法识别这份观察档案，请检查文件和版本。')}
const object=o=>o!==null&&typeof o==='object'&&!Array.isArray(o)
function exact(o,keys){
 check(object(o)&&Object.keys(o).length===keys.length&&keys.every(k=>Object.hasOwn(o,k)))
}
export function checkedWeeks(plans){
 check(object(plans))
 for(const [key,p] of Object.entries(plans)){
   check(topics.some((_,i)=>String(i)===key))
   exact(p,['start','entries'])
   check(validDay(p.start)&&p.start>='1900-01-01'&&p.start<='9999-12-25'&&
     Array.isArray(p.entries)&&p.entries.length===7&&p.entries.every(v=>[null,0,1,2].includes(v)))
 }
 return plans
}
export function checkedFollows(ids){
 check(Array.isArray(ids)&&new Set(ids).size===ids.length&&ids.every(i=>Number.isInteger(i)&&lessons[i]))
 return ids
}
function checkedRows(rows,notes){
 check(Array.isArray(rows)&&rows.length<=10000)
 decode(JSON.stringify(rows))
 for(const r of rows){
   exact(r,['id','source','created','day','period','area','side','feeling','scene','level','duration','note','anchor'])
   check(/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(r.id)&&r.created>0&&r.created<=8640000000000000)
   check(r.day>='1900-01-01'&&(notes||r.note===''))
   if(r.anchor){
     exact(r.anchor,['model','triangle','weights'])
     check(/^[a-f0-9]{64}$/i.test(r.anchor.model)&&r.anchor.triangle<10000000)
   }
 }
 return rows
}
export const snapshot=store=>archiveKeys.map(k=>store.getItem(k))
const bytes=s=>new TextEncoder().encode(s).length
export function exportObservation(raw,notes=false){
 check(typeof notes==='boolean')
 const rows=checkedRows(decode(raw[0]),true)
 const follows=checkedFollows(JSON.parse(raw[1]??'[]')).map(i=>lessons[i].shape)
 const weeks=checkedWeeks(JSON.parse(raw[2]??'{}'))
 const plans=Object.fromEntries(Object.entries(weeks).map(([i,p])=>[topics[i].id,p]))
 const text=JSON.stringify({format,notes,records:rows.map(r=>({...r,note:notes?r.note:''})),follows,plans})
 check(bytes(text)<=limit)
 return text
}
export function parseObservation(text){
 check(typeof text==='string'&&bytes(text)<=limit)
 const data=JSON.parse(text)
 exact(data,['format','notes','records','follows','plans'])
 check(data.format===format&&typeof data.notes==='boolean'&&Array.isArray(data.follows)&&object(data.plans))
 // Use stable public IDs externally and reject stale/unknown keys before indexing.
 const records=checkedRows(data.records,data.notes)
 const follows=checkedFollows(data.follows.map(id=>lessons.findIndex(t=>t.shape===id)))
 const plans={}
 for(const [id,p] of Object.entries(data.plans)){
   const i=topics.findIndex(t=>t.id===id)
   check(i>=0)
   plans[i]=p
 }
 checkedWeeks(plans)
 return {records,follows,plans,notes:data.notes}
}
export function replaceObservation(store,before,text){
 const incoming=text===null?null:parseObservation(text)
 const raw=incoming?[incoming.records,incoming.follows,incoming.plans].map(v=>Object.keys(v).length?JSON.stringify(v):null):[null,null,null]
 if(snapshot(store).some((value,i)=>value!==before[i]))throw Error('记录已在其他窗口变化。请重新打开管理页核对。')
 const changes=raw.map((next,i)=>({key:archiveKeys[i],prev:before[i],next})).filter(c=>c.prev!==c.next)
 const delta=c=>(c.next?.length||0)-(c.prev?.length||0)
 const write=(k,v)=>v===null?store.removeItem(k):store.setItem(k,v)
 const done=[]
 try{
   for(const c of changes.sort((a,b)=>delta(a)-delta(b))){write(c.key,c.next);done.push(c)}
 }catch{
   let failed=false
   for(const c of done.reverse())try{write(c.key,c.prev)}catch{failed=true}
   throw Error(failed?'存储异常，未能完整回退。请核对三类记录。':'写入失败，原记录已保留。请检查浏览器存储空间。')
 }
}
