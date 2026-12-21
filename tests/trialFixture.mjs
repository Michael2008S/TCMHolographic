import {sheet,reviewNeeds,phoneTasks} from '../tools/field-study.mjs'
import {reviewFile,reviewRows,checks} from '../tools/field-review.mjs'

// Test-only values. Never write a populated study to release materials.
export function syntheticStudy(version,build,choices={motion:1,model:1}){
 const study=sheet(version,build)
 for(const p of study.people.slice(0,2))Object.assign(p,choices)
 for(const phone of Object.values(study.phones)){
   for(const [key,,options] of phoneTasks)phone[key]=options?1:key==='ms'?1900:60
 }
 return study
}
export async function syntheticReview(data,mutate){
 const rows=reviewRows(reviewNeeds(data))
 for(const row of rows)for(const [key] of checks)row[key]=1
 mutate?.(rows)
 return reviewFile(data,rows,data.version,data.build)
}
