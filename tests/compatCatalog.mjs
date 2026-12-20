// Generate through the sender's own catalog and parser. A shot includes
// the original viewpoint and time. It never embeds test or user prose.
export function catalogRows({availableShots,shotKey,checkedPlan},{describeShare},t=.5){
 return availableShots().map(entry=>{
   const key=shotKey(entry)
   const steps=checkedPlan([key],[{index:0,seconds:10}])
   const {hash}=describeShare({kind:'projection',plan:{index:0,steps,t,extra:[]}})
   return {key,hash,entry}
 })
}
export const examples=[
 'shot/point/LU7/R/500','shot/fork/LU/R/840','shot/organ/lungs/front/500','shot/organ/colon/front/500',
 'shot/relation/G31/auto/500','shot/route/LU/auto/500','shot/route/LI/auto/500','shot/recap/G31/auto/500'
].map(k=>'#scene/1/'+k)
