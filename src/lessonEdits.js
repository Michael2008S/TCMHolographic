import {lessonRequest} from './lessonLanguage.js'
import {shortPair} from './finderPair.js'
export function editQuery(text,last,choices=[]){
 const q=text.trim()
 if(choices.length){
   const n=/^第([一二三四五六1-6])个?$/.exec(q)?.[1]
   if(n)return choices[Number(n||0)-1]||choices['一二三四五六'.indexOf(n)]
   if(/^(上叶|下叶|中叶|左肺上叶|左肺下叶|吸气末|呼气末)$/.test(q)){
     const rows=choices.filter(c=>c.label.includes(q))
     if(rows.length===1)return rows[0]
   }
 }
 if(!last)return
 if(/^换(?:到|成)左边$/.test(q)&&/右肺中叶/.test(last))
   return {query:last.replace('右肺中叶','左肺')}
 const request=lessonRequest(last)
 const pair=shortPair(request?.text||last)
 if(pair&&/^(倒过来讲|反过来讲|讲解它们的关系|把这两个都讲一下)$/.test(q)){
   const parts=pair.split('和')
   if(/^[倒反]/.test(q))parts.reverse()
   return {query:'用'+(request?.total||60)+'秒讲解'+parts.join('和')+'的关系'}
 }
 const seconds=q.match(/^改成(\d{2,3})秒$/)?.[1]
 if(seconds&&+seconds>=20&&+seconds<=180&&(request||pair)){
   return {query:'用'+seconds+'秒讲解'+(pair?pair+'的关系':request.subject)}
 }
 if(/^换成[吸呼]气末$/.test(q)&&last.match(/[吸呼]气末/g)?.length===1)
   return {query:last.replace(/[吸呼]气末/,q.slice(2))}
}
