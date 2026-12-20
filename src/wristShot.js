// Only the existing Lung channel fork has a public bones variant. Free
// overlays added while asking a question never become part of a shot ID.
export const wristStep=s=>s?.kind==='fork'&&s.id==='LU'
export const withHandBones=(step,enabled)=>{
 if(!wristStep(step))return step
 const {hands,...plain}=step
 return enabled?{...plain,hands:true}:plain
}
export const publicStep=(step,extra)=>wristStep(step)&&extra?.includes('hands')?withHandBones(step,true):step
export const shotId=s=>s.id+(wristStep(s)&&s.hands===true?'.hands':'')
export function seriesSteps({steps,index},extra){
 return steps.map((step,i)=>i===index?publicStep(step,extra):step)
}

export function wristPlan(side,n,hands=false){
 const fork=withHandBones({kind:'fork',id:'LU',side},hands)
 const point=id=>({kind:'point',id,side})
 return [fork,{kind:'route',id:'LU',side},point('LU7'),point('LU10'),point('LU11')].slice(0,n-1).concat(fork)
}
