import {facetValues} from './group-dependencies.mjs'

const asset='src/wristBranch.js',scope='体表网格',key='LU-fork'
const facet=(g,id)=>g.facets.find(f=>f.key===id)
const row=(g,id,label)=>facet(g,id).rows.find(r=>r[0]===label)
const bad=()=>{throw Error('请检查模板字段、版本、出处和正文。')}
const exact=(v,keys)=>!!v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k))
export const fields=['en','zh-Hant','model','rights']
export function contribution(catalog){
 const g=catalog.groups.find(g=>g.id==='413-fingers')
 const {version,build,digest}=catalog
 const [id,line]=row(g,'quote',key),[,locator,url]=row(g,'source',key)
 const [,revision]=facet(g,'model').files.find(f=>f[0]===asset)
 const [,credit]=row(g,'rights',scope)
 return {format:'guanluo-contribution/1',version,build,digest,group:g.id,id,line,locator,url,
   asset,revision,scope,credit,
   proposed:{en:row(g,'en',key)[1],'zh-Hant':row(g,'zh-Hant',key)[1],model:'',rights:''}}
}
export function checkedContribution(text,catalog){
 if(typeof text!=='string'||text.length>16384||new TextEncoder().encode(text).length>16384)bad()
 const value=JSON.parse(text),out=contribution(catalog)
 if(!exact(value,Object.keys(out))||!exact(value.proposed,fields))bad()
 for(const k of Object.keys(out))if(k!=='proposed'&&value[k]!==out[k])bad()
 for(const id of fields){
   const v=value.proposed[id]
   if(typeof v!=='string'||v.length>500||/[<>\u0000-\u0008\u000b-\u001f\u007f\u202a-\u202e\u2066-\u2069]/.test(v)||
     (!v.trim()&&(id==='en'||id==='zh-Hant')))bad()
   out.proposed[id]=v.trim()
 }
 return out
}
export function example(catalog,field){
 const value=contribution(catalog)
 const choices={en:'From the wrist, follow the teal dashes toward the index finger. These marks are an editorial guide.',
   'zh-Hant':'由腕後沿青色虛線看向食指，虛線是編者的圖示。',
   model:'示例提议 · 调整腕后分支的虚线间距，需核对原图与两侧显示。',
   rights:'示例提议 · 补核体表网格截图放入离线读本的使用范围。'}
 if(!fields.includes(field))bad()
 value.proposed[field]=choices[field]
 return value
}
// Simulate a change to shared material everywhere that the exact asset or
// credit is used. The catalogue itself, files and signoffs remain immutable.
export function proposedGroup(group,value){
 const {proposed}=value
 return {...group,facets:group.facets.map(f=>{
   const {key:id}=f
   if(group.id===value.group&&['zh-Hant','en'].includes(id))
     return {...f,rows:f.rows.map(r=>r[0]===value.id?[r[0],proposed[id]]:r)}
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
