import {names} from './timeAtlasStudyKit.js'
import {fu,special,officers} from './timeAtlasStudyFu.js'

// Lists use the names of the objects, never the titles of the offices.
export const lists=[names,fu,special.map(r=>r[0]),officers.map(r=>r[0])]
export const subjects=[...new Set(lists.flat()),'精室']
export function fromList(v,s){
 const pair=(name,left,right)=>({subjectNo:subjects.indexOf(name),left,right})
 if(v===13)return pair(names[s.organ],0,3)
 if(v===17){
   if(s.tab===0&&s.lens===1)return pair('三焦',1,3)
   if(s.tab===1)return pair(s.addendum?'精室':lists[2][s.item],2,1)
   if(s.tab===2){
     const item=lists[3][s.officer]
     return pair(item,3,names.includes(item)?0:1)
   }
 }
 if(v===49&&s.tab===0&&s.office)return pair(['肝','胆','心'][s.person],3,s.person===1?1:0)
 if(v===99&&s.tab===1)return pair('三焦',1,2)
}
