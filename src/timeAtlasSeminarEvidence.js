import {practice,ask} from './timeAtlasSeminarPractice.js'

// 同一材料可能参与多种解释。按当前可见内容去重，先列直接材料，再由
// practice 补充教师行。综合卡显式指定本题所用的一段，避免整卡代作依据。
function withEvidence(p,c){
 const cards=new Set(),basis=new Set()
 for(const source of p.sources){
   const [id,bid]=Array.isArray(source)?source:[source,source.slice(1)]
   cards.add(id)
   basis.add(bid)
 }
 const rows=p.witnesses.map(key=>{
   if(Array.isArray(key))return key
   const [ref,label]=key.split(' '),[id,n]=ref.split('.')
   return [id,+n,'旁读 · '+(label||c.bookLessons.get(id).title+' · '+(+n+1))]
 })
 return {...p,rows,cards:[...cards],basis:[...basis]}
}

// Each lesson controls which conditions affect which answer. Merely
// examining another edge or returning to the active tab preserves both.
export function evidenceLesson(version,defaults,problem,change,section){
 return practice(version,defaults,(s,c)=>withEvidence(problem(s,c),c),(s,k,n,c)=>{
   if(Object.hasOwn(defaults,k)&&s[k]===n)return false
   return change(s,k,n,c)
 },section)
}

// A fixed set of alternatives may have a different answer after a change
// of evidence. Keep the explanation attached to the option as it rotates.
export function judge(title,seed,choices,index){
 const at=i=>choices[(index+i)%3]
 return ask(title,seed+index,at(0),at(1),at(2))
}
