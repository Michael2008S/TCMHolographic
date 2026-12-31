import {roles} from './timeAtlasStudyRoles.js'
import {blood} from './timeAtlasStudyMaterial.js'

// Each main duty has one home in the organ lesson and in the teacher index.
export const duties=roles.flatMap((items,organ)=>items.map(([word],role)=>({organ,role,word})))
 .map((item,i)=>({...item,id:'F'+String(i+1).padStart(2,'0')}))

export function fromDuty(version,s){
 if(version===13&&s.part===0)return {organ:s.organ,role:s.role}
 if(version===16&&s.tab===2&&s.cell<5)return {organ:s.cell,role:roles[s.cell].length-1}
 if(version===14&&s.tab===2||version===47&&s.tab===0){
   const [, , , ,organ,role]=blood[s.job]
   return {organ,role}
 }
 if(version===101&&s.tab===0&&s.predicate===2)return {organ:1,role:0}
}
