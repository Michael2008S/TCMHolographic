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
export function evidenceLesson(version,defaults,problem,change,section,scope){
 const lesson=practice(version,defaults,(s,c)=>withEvidence(problem(s,c),c),(s,k,n,c)=>{
   if(Object.hasOwn(defaults,k)&&s[k]===n)return false
   return change(s,k,n,c)
 },section)
 // A closed, keyboard-accessible note keeps the reading conditions close
 // to the diagram, without giving a rule away before both choices are in.
 const render=lesson.render
 lesson.render=(s,c)=>{
   const view=render(s,c)
   if(view.waiting)return view
   const parts=typeof scope==='function'?scope(s):scope
   const headings=['说法归属','依据类型','成立条件','缺项处理']
   view.related='<details class="studyGroup"><summary>图中关系依据什么？</summary>'+
     parts.map((t,i)=>'<p><b>'+headings[i]+'</b>　'+t+'</p>').join('')+'</details>'+view.related
   return view
 }
 return lesson
}

// A fixed set of alternatives may have a different answer after a change
// of evidence. Keep the explanation attached to the option as it rotates.
export function judge(title,seed,choices,index){
 const at=i=>choices[(index+i)%3]
 return ask(title,seed+index,at(0),at(1),at(2))
}
