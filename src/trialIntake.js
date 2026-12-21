import {reviewNeeds} from '../tools/field-study.mjs'
import {assessment,openStudy,reviewRows} from '../tools/field-review.mjs'

// Read the current-build worksheet only on explicit import. No participant
// slot, device measurement, arbitrary text or self-reported approval leaves
// this function. The digest checks file consistency, not human provenance.
export async function trialIntake(file,version,build){
 const {study,rows}=await openStudy(file,version,build)
 const needs=reviewNeeds(study)
 // A file may list the valid row keys in a different order.
 const ordered=reviewRows(needs,rows)
 const {decisions,advice}=assessment(needs,ordered)
 const items=ordered.map(({key},i)=>{
   const {kind,name,hash}=needs.items.find(item=>item.key===key)
   const [stage,reason]=decisions[i]
   return {kind,name,hash,stage,reason}
 })
 return {advice,items}
}
