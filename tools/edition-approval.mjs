// Release is an explicit editorial act. Review notes, global sign-offs and
// a successful dry run cannot authorize an edition. No signatory fields
// from here travel with a public package.
import {createHash} from 'node:crypto'
import {domains} from './review-work.mjs'
export const sha256=value=>createHash('sha256').update(value).digest('hex')
export const hashObject=value=>sha256(JSON.stringify(value))
const hash=v=>typeof v==='string'&&/^[0-9a-f]{64}$/.test(v)
const object=v=>v!==null&&typeof v==='object'&&!Array.isArray(v)
const exact=(v,fields)=>object(v)&&Object.keys(v).length===fields.length&&fields.every(k=>Object.hasOwn(v,k))
const requireValue=(ok,message)=>{if(!ok)throw Error(message)}
const cited=v=>typeof v==='string'&&v===v.trim()&&v.length>0&&v.length<=200&&!/[\u0000-\u001f\u007f]/.test(v)
const required=row=>Object.keys(domains).filter(role=>role!=='spatial'||row.roles.includes(role))
export function makePlan(report,keys,entries,dependencies,renderHash,version){
 requireValue(keys.length&&new Set(keys).size===keys.length&&hash(report.digest)&&hash(renderHash),'专题选择或内容摘要无效')
 const index=new Map(report.rows.map(r=>[r.key,r]))
 requireValue(index.size===report.rows.length&&keys.length===entries.length&&keys.every((key,i)=>entries[i].key===key),'专题选择与实际读本不一致')
 const active=new Set(),list=new Map()
 function visit(key){
   if(list.has(key))return
   requireValue(!active.has(key),'专题引用形成循环 '+key)
   active.add(key)
   const row=index.get(key)
   requireValue(row&&row.area!=='signoff'&&row.roles.length&&row.roles.every(k=>Object.hasOwn(domains,k)),'专题缺少登记依赖 '+key)
   const refs=[...new Set([...row.refs.map(id=>'graph/'+id),...dependencies(key)])].sort()
   for(const dep of refs)visit(dep)
   const {name,description,sources,details,contentReady}=row
   const roles=required(row)
   const fingerprint=hashObject({key,name,description,sources,details,roles,contentReady,refs:refs.map(id=>list.get(id).fingerprint)})
   list.set(key,{key,name,fingerprint,roles,dependencies:refs,contentReady:contentReady===true})
   active.delete(key)
 }
 for(const key of keys)visit(key)
 const subjects=[...list.values()]
 const content=hashObject(entries)
 const edition=hashObject({version,keys,content,renderHash,subjects,digest:report.digest})
 return {version,edition,digest:report.digest,keys,content,renderHash,subjects}
}
export function blankRecord(plan){
 return {format:'guanluo-edition-decisions',version:1,edition:plan.edition,digest:plan.digest,
   subjects:plan.subjects.map(({key,fingerprint,roles})=>({key,fingerprint,
     decisions:Object.fromEntries(roles.map(role=>[role,{decision:'pending',reviewer:'',date:'',reference:''}]))}))}
}
function validDecision(v,day){
 if(!exact(v,['decision','reviewer','date','reference'])||v.decision!=='approved'||!cited(v.reviewer)||!cited(v.reference))return false
 if(typeof v.date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(v.date)||v.date>day||!Number.isFinite(Date.parse(v.date)))return false
 return new Date(v.date).toISOString().slice(0,10)===v.date
}
export function auditRecord(plan,raw){
 const issues=plan.subjects.filter(s=>!s.contentReady).map(s=>s.key+' 的源内容尚未通过')
 if(raw==null)return {issues:[...issues,'尚未提交本版逐项签核文件']}
 requireValue(typeof raw==='string'&&Buffer.byteLength(raw)<=16*1024*1024,'逐项签核文件无效或过大')
 let record
 try{record=JSON.parse(raw)}catch{throw Error('逐项签核文件不是有效 JSON')}
 requireValue(exact(record,['format','version','edition','digest','subjects'])&&record.format==='guanluo-edition-decisions'&&record.version===1,'需要独立读本的逐项签核文件')
 requireValue(record.edition===plan.edition&&record.digest===plan.digest,'旧版或其他选集的签核不能沿用')
 requireValue(Array.isArray(record.subjects)&&record.subjects.length===plan.subjects.length,'签核范围与所选内容及依赖不一致')
 const byKey=new Map(record.subjects.map(s=>[s?.key,s]))
 const day=new Date().toISOString().slice(0,10)
 for(const {key,roles,fingerprint} of plan.subjects){
   const s=byKey.get(key)
   requireValue(exact(s,['key','fingerprint','decisions'])&&s.fingerprint===fingerprint&&exact(s.decisions,roles),'条目缺失、重复、内容改变或分工不完整 '+key)
   for(const role of roles)if(!validDecision(s.decisions[role],day))issues.push(key+' 缺少有效的'+domains[role]+'签核')
 }
 return {issues,recordHash:sha256(raw)}
}
export function authorize(plan,raw,register){
 const {issues,recordHash}=auditRecord(plan,raw)
 requireValue(!issues.length,issues.join('。'))
 requireValue(exact(register,['format','version','approved'])&&register.format==='guanluo-edition-register'&&register.version===1&&Array.isArray(register.approved),'独立读本登记表格式错误')
 const seen=new Set()
 for(const row of register.approved){
   requireValue(exact(row,['edition','recordHash'])&&hash(row.edition)&&hash(row.recordHash)&&!seen.has(row.edition),'登记表有重复或无效记录')
   seen.add(row.edition)
 }
 requireValue(register.approved.some(r=>r.edition===plan.edition&&r.recordHash===recordHash),'维护者尚未登记这份读本及对应凭据摘要')
 return true
}
