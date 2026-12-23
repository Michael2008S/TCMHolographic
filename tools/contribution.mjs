import {facetValues} from './group-dependencies.mjs'

const scope='体表网格'
const subjects=[
 {group:'413-fingers',key:'LU-fork',asset:'src/wristBranch.js',gloss:'手太阴肺经 · 次指'},
 {group:'413-toes',key:'SP-surface',asset:'data/paths.json',gloss:'足太阴脾经 · 大指'},
 {group:'413-eyes',key:'BL-surface',asset:'data/paths.json',gloss:'bl-inner'},
 {group:'413-limits',key:'LU-deep',asset:'data/paths.json',gloss:'lu-text'}
]
const facet=(g,id)=>g.facets.find(f=>f.key===id)
const row=(g,id,label)=>facet(g,id).rows.find(r=>r[0]===label)
const bad=()=>{throw Error('请检查模板字段、版本、出处和正文。')}
const exact=(v,keys)=>!!v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k))
export const fields=['en','zh-Hant','model','rights','script','gloss','source']
export function contribution(catalog,group='413-fingers'){
 const subject=subjects.find(s=>s.group===group)
 if(!subject)bad()
 const {key,asset,gloss}=subject
 const g=catalog.groups.find(g=>g.id===group)
 const {version,build,digest}=catalog
 const [id,line]=row(g,'quote',key),[,locator,url]=row(g,'source',key)
 const [,revision]=facet(g,'model').files.find(f=>f[0]===asset)
 const [,credit]=row(g,'rights',scope)
 return {format:'guanluo-contribution/2',version,build,digest,group:g.id,id,line,locator,url,
   asset,revision,scope,credit,
   proposed:{en:row(g,'en',key)[1],'zh-Hant':row(g,'zh-Hant',key)[1],model:'',rights:'',script:row(g,'script',key)[1],gloss:row(g,'script',gloss)[1],source:''}}
}
export function checkedContribution(text,catalog){
 if(typeof text!=='string'||text.length>16384||new TextEncoder().encode(text).length>16384)bad()
 const value=JSON.parse(text),out=contribution(catalog,value?.group)
 if(!exact(value,Object.keys(out))||!exact(value.proposed,fields))bad()
 for(const k of Object.keys(out))if(k!=='proposed'&&value[k]!==out[k])bad()
 for(const id of fields){
   const v=value.proposed[id]
   if(typeof v!=='string'||v.length>500||/[<>\u0000-\u0008\u000b-\u001f\u007f\u202a-\u202e\u2066-\u2069]/.test(v)||
     (!v.trim()&&['en','zh-Hant','script','gloss'].includes(id)))bad()
   out.proposed[id]=v.trim()
 }
 return out
}
export function example(catalog,field,group){
 const value=contribution(catalog,group)
 const choices=value.group==='413-toes'?{
   script:'先看段名的“足”，再找图中的大脚趾。',gloss:'这里的“大指”从段名“足太阴”读作大脚趾。',source:'复核脾足太阴段开头与大指原字。',
   en:'Use the foot in the heading to identify the big toe.', 'zh-Hant':'從段名中的「足」看大腳趾。',
   model:'请核对足部路径在双侧图示中的起点。',rights:'请核对足部截图的署名和分发范围。'
 }:{script:'找腕后分出的虚线，再看食指一侧。',gloss:'对读“大指”，这里的“次指”指食指。',source:'复核腕后分支在整理稿中的起字。',
   en:'From the wrist, follow the teal dashes toward the index finger. These marks are an editorial guide.',
   'zh-Hant':'由腕後沿青色虛線看向食指，虛線是編者的圖示。',
   model:'示例提议 · 调整腕后分支的虚线间距，需核对原图与两侧显示。',
   rights:'示例提议 · 补核体表网格截图放入离线读本的使用范围。'}
 if(!fields.includes(field))bad()
 if(['413-eyes','413-limits'].includes(value.group)){
   const term=value.group==='413-eyes'?'內眥':'中焦'
   value.proposed[field]=({en:'Compare '+term+' with the words around it. Read the source before the diagram.',
     'zh-Hant':'先核對原句中的「'+term+'」，再看圖示範圍。',script:'回到段名，在原句中找“'+term+'”。',gloss:'先看“'+term+'”的上下文，再讨论图示的边界。',
     source:'核对整理稿字形。',model:'检查示意图有没有补画原文未指明的位置。',rights:'请复查体表图示的改编说明。'})[field]
 }else value.proposed[field]=choices[field]
 return value
}
// Simulate a change to shared material everywhere that the exact asset or
// credit is used. The catalogue itself, files and signoffs remain immutable.
export function proposedGroup(group,value){
 const {proposed,asset}=value
 const subject=subjects.find(s=>s.group===value.group)
 return {...group,facets:group.facets.map(f=>{
   const {key:id}=f
   if(group.id===value.group&&['zh-Hant','en'].includes(id))
     return {...f,rows:f.rows.map(r=>r[0]===value.id?[r[0],proposed[id]]:r)}
   if(group.id===value.group&&id==='script')
     return {...f,rows:f.rows.map(r=>r[0]===value.id?[r[0],proposed.script]:r[0]===subject.gloss?[r[0],proposed.gloss]:r)}
   if(group.id===value.group&&id==='source'&&proposed.source)
     return {...f,rows:[...f.rows,[value.id,proposed.source]]}
   const graphic=id==='model'&&proposed.model&&f.files.some(([name,d])=>name===asset&&d===value.revision)
   const license=id==='rights'&&proposed.rights&&f.rows.some(([name,c])=>name===scope&&c===value.credit)
   return graphic||license?{...f,rows:[...f.rows,[graphic?asset:scope,proposed[id]]]}:f
 })}
}
export function impact(text,catalog){
 const value=checkedContribution(text,catalog)
 const groups=catalog.groups.map(group=>{
   const proposed=proposedGroup(group,value)
   // Compare the full inputs to the same per-facet digest, with no assumption
   // that a changed translation invalidates its source or other languages.
   const left=facetValues(group,v=>v),right=facetValues(proposed,v=>v)
   const affected=[],same=[]
   for(const f of group.facets){
     if(f.absent)continue
     const out=JSON.stringify(left[f.key])===JSON.stringify(right[f.key])?same:affected
     out.push(f.key)
   }
   return {id:group.id,title:group.title,affected,same}
 })
 return {value,groups}
}

// A v1 record is one complete return. A v2 record links it to the next round. Both drafts
// must match the current catalogue before any editable fields are shown.
export function revision(text,catalog){
 if(typeof text!=='string'||new TextEncoder().encode(text).length>81920)bad()
 const raw=JSON.parse(text)
 if(raw?.format==='guanluo-revision/2'){
   if(!exact(raw,['format','previous','reason','before','after'])||raw.previous?.format!=='guanluo-revision/1')bad()
   const previous=revision(JSON.stringify(raw.previous),catalog).record
   const {previous:unused,...last}=raw
   const current=revision(JSON.stringify({...last,format:'guanluo-revision/1'}),catalog)
   if(!previous.after||JSON.stringify(previous.after)!==JSON.stringify(current.record.before))bad()
   return {value:current.value,record:{...current.record,format:raw.format,previous}}
 }
 if(raw?.format!=='guanluo-revision/1')return {value:checkedContribution(text,catalog)}
 if(!exact(raw,['format','reason','before','after']))bad()
 const {reason}=raw
 if(typeof reason!=='string'||!reason.trim()||reason.length>500||/[<>\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/.test(reason))bad()
 const check=v=>checkedContribution(JSON.stringify(v),catalog)
 const before=check(raw.before),after=raw.after===null?null:check(raw.after)
 if(after&&(before.group!==after.group||fields.every(k=>before.proposed[k]===after.proposed[k])))bad()
 const record={format:raw.format,reason:reason.trim(),before,after}
 return {value:after||before,record}
}

export function adoption(text,catalog,keys){
 const {value,record}=revision(text,catalog)
 if(!record?.after||!Array.isArray(keys)||!keys.length||new Set(keys).size!==keys.length)bad()
 const next=contribution(catalog,value.group)
 for(const k of keys){
   if(!fields.includes(k)||next.proposed[k]===value.proposed[k])bad()
   next.proposed[k]=value.proposed[k]
 }
 const {groups}=impact(JSON.stringify(next),catalog)
 return {format:'guanluo-adoption-preview/1',record,keys,value:next,recheck:groups.filter(g=>g.affected.length)}
}

// Authoritative rows and paths are rebuilt locally. A handoff is a work list,
// never executable source, approved material or a substitute for a new review.
export function handoff(preview,catalog){
 const plan=adoption(JSON.stringify(preview.record),catalog,preview.keys)
 if(JSON.stringify(plan)!==JSON.stringify(preview))bad()
 const {value,keys,record,recheck}=plan
 const base=contribution(catalog,value.group)
 const subject=subjects.find(s=>s.group===value.group)
 const files={en:'src/timeWords.js','zh-Hant':'src/readings.js',script:'src/readings.js',
   gloss:['413-eyes','413-limits'].includes(value.group)?'src/verseDigits.js':'src/readings.js',
   model:base.asset,rights:'THIRD_PARTY_NOTICES.md',source:'src/readings.js'}
 const changes=keys.map(key=>({
   key,file:files[key],row:key==='gloss'?subject.gloss:base.id,
   before:base.proposed[key],after:value.proposed[key],
   kind:['source','model','rights'].includes(key)?'review-request':'editorial'
 }))
 return {format:'guanluo-maintainer/1',version:catalog.version,build:catalog.build,digest:catalog.digest,
   group:value.group,record,keys,changes,recheck:recheck.map(({id,affected})=>({id,affected}))}
}
export function verifyHandoff(packet,old,current){
 const expected=handoff(adoption(JSON.stringify(packet.record),old,packet.keys),old)
 if(JSON.stringify(expected)!==JSON.stringify(packet)||!current.build||old.build===current.build)bad()
 const now=contribution(current,packet.group)
 return {build:current.build,from:old.build,
   fields:expected.changes.map(({key,kind,after})=>({key,
     status:kind==='review-request'?'manual':now.proposed[key]===after?'text-matches':'check-difference'})),
   recheck:expected.recheck.map(({id,affected})=>{
     const group=current.groups.find(g=>g.id===id)
     return {id,affected,state:group?'pending':'missing'}
   })}
}
