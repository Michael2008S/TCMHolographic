import {digest} from '../src/contentDigest.js'
import {exact,checked,reviewNeeds} from './field-study.mjs'

// A repeated entry is a prompt for a human check. These choices never
// populate review notes, change an approval or enable new public content.
const replay=['未测','在实机重开正常','重开遇阻','无法测量']
export const checks=[
 ['feedback','两人独立提出',['未核实','已确认至少两人','无法确认独立性']],
 ['source','原始资料',['未核对','可供评估','须补来源']],
 ['spatial','空间依据',['未核对','可供评估','须核对配准']],
 ['ios','iPhone 原场景',replay],['android','Android 原场景',replay]
]
const devices=[['ios','iPhone'],['android','Android']]

// Preserve only observations that still refer to the same item. A change
// to the contributing slots or the measured phone invalidates that check.
export function reviewRows(needs,previous=[],change={}){
 return needs.items.filter(item=>item.count>=2).map(({key})=>{
   const prior=previous.find(row=>row.key===key)
   const row={key}
   for(const [field] of checks)row[field]=prior?.[field]??0
   if(change.affected?.includes(key))row.feedback=0
   if(change.device)row[change.device]=0
   return row
 })
}
export function assessment(needs,rows){
 const blocked=[...needs.issues]
 for(const row of rows)for(const [key,label] of devices){
   if(row[key]===2)blocked.push(label+' 重开遇阻 · '+needs.items.find(i=>i.key===row.key).name)
 }
 const decisions=rows.map(row=>{
   if(blocked.length)return ['repair','先排查设备性能和重开问题，暂缓扩充。']
   if(row.feedback!==1)return ['observe','请先核实至少两位试用者独立提出同一需求。']
   if(row.source===2||row.spatial===2){
     const missing=[row.source===2&&'原始来源',row.spatial===2&&'空间配准'].filter(Boolean)
     return ['hold','暂缓扩充，先补充或核对'+missing.join('和')+'。']
   }
   if(needs.unknown.length)return ['measure','两类实机还有 '+needs.unknown.length+' 项待测，见设备清单。']
   const pending=checks.filter(([key])=>row[key]!==1).map(([,label])=>label)
   if(pending.length)return ['check','请继续核对'+pending.join('、')+'。']
   const action=row.key.startsWith('course:')?'评估这组目录对读':row.key.startsWith('motion:')?'评估是否补充定格讲解':'评估是否调整模型位置'
   return ['consider','可提交人工评估。请由相应专业人员'+action+'。']
 })
 const advice=blocked.length?'先处理设备问题，暂缓扩充镜头。'+blocked.join('、'):needs.advice
 return {decisions,advice}
}

const format='guanluo-field-review/1'
function requireValid(ok){
 if(!ok)throw Error('复查条目或匿名观察不匹配。')
}
function validate(study,rows,version,build){
 requireValid(['guanluo-study/2','guanluo-study/3','guanluo-study/4','guanluo-study/5','guanluo-study/6'].includes(study?.format))
 const expected=reviewRows(reviewNeeds(checked(study,version,build)))
 requireValid(Array.isArray(rows)&&rows.length>0&&rows.length===expected.length)
 const keys=new Set(expected.map(row=>row.key))
 for(const row of rows){
   requireValid(exact(row,expected[0])&&keys.delete(row.key))
   for(const [key,,choices] of checks){
     const value=row[key]
     requireValid(Number.isInteger(value)&&value>=0&&value<choices.length)
   }
 }
}

// Bind a single anonymous snapshot to its enumerated checks. Derived
// decisions, URLs, names, signatures and free text never enter the file.
export async function reviewFile(study,rows,version,build){
 validate(study,rows,version,build)
 const snapshot=JSON.parse(JSON.stringify({format,study,rows}))
 return {...snapshot,sha256:await digest(snapshot)}
}
export async function openStudy(value,version,build){
 if(value?.format!==format)return {study:checked(value,version,build),rows:[]}
 const {study,rows,sha256}=value
 requireValid(exact(value,{format,study,rows,sha256}))
 validate(study,rows,version,build)
 requireValid(sha256===await digest({format,study,rows}))
 return {study:checked(study,version,build),rows}
}
