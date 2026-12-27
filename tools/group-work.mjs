import {validate,states,contexts} from './functional-cases.mjs'
import {parseNotes,stages} from './review-notes.mjs'
import {openStudy} from './field-review.mjs'
import {phoneTasks} from './field-study.mjs'
import {pairStats} from './field-journey.mjs'

export const choices=new Map([
 ['','未核'],['checked','已对照'],['quote','退回 · 字句或标点'],['source','退回 · 出处不足'],
 ['language','退回 · 译名或语义'],['position','退回 · 模型或侧别'],['phase','退回 · 阶段或顺序'],
 ['limit','退回 · 讲稿或限定语'],['rights','退回 · 授权范围待确认'],['access','退回 · 材料无法打开']
])
const format='guanluo-group-checks/1'
const bad=()=>{throw Error('记录含未知字段、重复项或不兼容的版本。')}
const exact=(obj,keys)=>!!obj&&typeof obj==='object'&&!Array.isArray(obj)&&Object.keys(obj).length===keys.length&&keys.every(k=>Object.hasOwn(obj,k))
const origin=({version,build,digest})=>({version,build,digest})
const same=(a,b)=>a.version===b.version&&a.build===b.build&&a.digest===b.digest
function sequence(v){
 const match=typeof v==='string'&&/^([45])\.(0|[1-9]\d{0,3})\.(0|[1-9]\d{0,3})(?:-preview\.([1-9]\d{0,3}))?$/.exec(v)
 if(!match)bad()
 const [,major,minor,patch]=match.map(Number)
 if(major===4&&minor<14)bad()
 return ((major*10000+minor)*10000+patch)*10001+Number(match[4]??10000)
}
function checkOrigin(value,container){
 if(sequence(value.version)>sequence(container.version)||value.version.split('.')[0]!==container.version.split('.')[0]||typeof value.build!=='string'||!/^[0-9a-f]{10}$/.test(value.build)||
   typeof value.digest!=='string'||!/^[0-9a-f]{64}$/.test(value.digest)||value.build===container.build&&!same(value,container))bad()
}
export const keyFor=(group,facet)=>group.id+'/'+facet.key
export function blankWork(){
 return {records:new Map(),notes:new Map(),functional:null,observed:null,stale:new Map()}
}
export function mark(catalog,work,group,facet,choice){
 if(!choices.has(choice)||facet.absent||!group.facets.includes(facet)||!catalog.groups.includes(group))bad()
 const key=keyFor(group,facet)
 if(choice)work.records.set(key,{key,choice,stamp:facet.stamp,...origin(catalog)})
 else work.records.delete(key)
}
export function exportChecks(catalog,work){
 return {format,...origin(catalog),checks:[...work.records.values()]}
}
function readChecks(value,catalog,work){
 if(!exact(value,['format','version','build','digest','checks'])||!Array.isArray(value.checks)||value.checks.length>512)bad()
 checkOrigin(value,catalog)
 const allowed=new Map(catalog.groups.flatMap(g=>g.facets.map(f=>[keyFor(g,f),f])))
 const found=new Set(),stale=new Map(),additions=[],conflicts=[]
 let duplicate=0
 for(const item of value.checks){
   if(!exact(item,['key','choice','stamp','version','build','digest'])||!allowed.has(item.key)||found.has(item.key)||
     typeof item.stamp!=='string'||!/^[0-9a-f]{64}$/.test(item.stamp)||!item.choice||!choices.has(item.choice))bad()
   checkOrigin(item,value)
   found.add(item.key)
   const target=allowed.get(item.key)
   if(target.absent||item.stamp!==target.stamp){stale.set(item.key,item);continue}
   const current=work.records.get(item.key)
   if(!current)additions.push(item)
   else if(item.choice!==current.choice)conflicts.push(item)
   else duplicate++
 }
 return {type:'checks',additions,conflicts,stale,duplicate,
   description:'内容核对 · '+value.version+' / '+value.build+'　可补 '+additions.length+'　相同 '+duplicate+'　冲突 '+conflicts.length+'　材料已变 '+stale.size}
}
// Only non-identifying, denominator-aware summaries enter this workspace.
// The questionnaire has no group identifier, so never assign observations
// to an individual lesson or infer a pass from them.
function counts(study){
 const {pending,...tasks}=pairStats(study)
 const devices=Object.entries(study.phones).map(([os,data])=>[os,...['pairLink','pairSheet'].map(k=>phoneTasks.find(t=>t[0]===k)[2][data[k]])])
 return {tasks,devices,needsCheck:pending.length}
}
export async function prepare(raw,catalog,work,reviewKeys){
 if(typeof raw!=='string'||raw.length>8388608)bad()
 let value
 try{value=JSON.parse(raw)}catch{bad()}
 const {version,build,digest}=catalog
 if(value?.format===format)return readChecks(value,catalog,work)
 if(value?.format==='guanluo-functional/1'){
   const functional=validate(value,version,build)
   const n=catalog.groups.filter(g=>functional.results[g.id]).length
   return {type:'functional',functional,description:'替换功能表 · '+contexts[functional.context]+' · 本页已填写 '+n+' 组'}
 }
 if(value?.format==='guanluo-review-notes'){
   const notes=parseNotes(raw,digest,reviewKeys)
   const relevant=new Set(catalog.groups.flatMap(g=>g.keys))
   for(const key of notes.keys())if(!relevant.has(key))notes.delete(key)
   return {type:'notes',notes,description:'替换本页专业意见 · '+notes.size+' 条与本页有关。原文仅在本页可见。'}
 }
 if(value?.format==='guanluo-field-review/1'||/^guanluo-study\/[1-6]$/.test(value?.format)){
   const {study}=await openStudy(value,version,build)
   return {type:'observed',observed:counts(study),description:'替换匿名观察摘要 · 只看对读统计和两种手机的结果。'}
 }
 bad()
}
export function apply(work,next,replace=false){
 if(next.type==='checks'){
   work.stale=next.stale
   for(const item of next.additions)work.records.set(item.key,item)
   if(replace)for(const item of next.conflicts)work.records.set(item.key,item)
 }else if(['notes','observed','functional'].includes(next.type))work[next.type]=next[next.type]
 else bad()
}
export function groupStatus(group,work){
 const test=work.functional?.results[group.id]??0
 const notes=group.keys.flatMap(k=>work.notes.has(k)?[work.notes.get(k)]:[])
 const changes=notes.filter(n=>n.stage==='change'||n.stage==='source')
 const checks=group.facets.filter(f=>!f.absent).map(f=>{
   const key=keyFor(group,f),record=work.records.get(key),old=work.stale.get(key)
   return {key,label:f.label,status:choices.get(record?.choice??''),
     ...(record?{origin:origin(record)}:{}),
     ...(old?{outdated:{previous:choices.get(old.choice),origin:origin(old)}}:{})}
 })
 const returned=checks.filter(c=>c.origin&&c.status!==choices.get('checked')).length
 const reviewed=checks.filter(c=>c.status===choices.get('checked')).length
 return {id:group.id,title:group.title,test:states[test],unmeasured:test===0||test===3,tested:test===1||test===2,
   needsChanges:test===2||changes.length>0||returned>0,formalPending:group.pending,
   checks,reviewed,returned,unchecked:checks.length-reviewed-returned,
   stale:checks.filter(c=>c.outdated).length,notes:notes.map(n=>({key:n.key,stage:stages.get(n.stage)}))}
}
export function progress(catalog,work){
 return {format:'guanluo-group-summary/1',...origin(catalog),
   scope:'工作汇总，不能授予专业签核或分发许可。过期记录不计为当前结论。',
   context:contexts[work.functional?.context??0],observation:work.observed,groups:catalog.groups.map(g=>groupStatus(g,work))}
}
